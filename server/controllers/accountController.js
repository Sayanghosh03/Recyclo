import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { lookupPincode } from 'india-post-pincode';
import User from '../models/User.js';
import Request, { AccountHistory } from '../models/Request.js';
import RememberedSession from '../models/RememberedSession.js';
import ProductReview from '../models/ProductReview.js';
import { isCheckoutAddress } from '../../shared/checkout.mjs';
import { indiaDate, pickupDate } from '../../shared/indiaDate.mjs';
import { verifyPassword } from '../services/passwordHash.js';
import { verifyFirebaseIdentity } from '../services/firebaseIdentity.js';
import { clearRememberedCookie } from '../services/rememberedSession.js';
import { enableFactor, newRecoveryCodes, setupFactor, verifyFactor } from '../services/secondFactor.js';
import accountProfile from '../utils/accountProfile.js';
import decodeWebpPhoto from '../utils/decodeWebpPhoto.js';

const string = value => typeof value === 'string' ? value.trim() : '';
function fail(message, status = 400) {
    throw Object.assign(new Error(message), { status });
}

const fields = 'reference type status createdAt updatedAt productName brandModel material quantity topic preferredDate preferredTime address pinCode relatedReference rescheduled message replies operations.estimatedPaise order.lines order.totalPaise order.shippingPaise order.shippingMethod order.discountPaise order.couponCode order.paymentMethod order.directUpi order.paidAt order.upiPaidAt';
function accountRecord({ operations, ...record }, active = true) {
    if (['valuation', 'quotation'].includes(record.type) && ['confirmed', 'completed'].includes(record.status)) {
        record.estimatedPaise = operations?.estimatedPaise;
    }
    if (record.type === 'contact') record.canReply = active && ['submitted', 'under_review', 'confirmed'].includes(record.status);
    return record;
}
function savedAddresses(user) {
    if (user.addresses?.length) return user.addresses;
    return user.address ? [{ ...user.deliveryContact, address: user.address, label: 'Home', _id: 'saved' }] : [];
}

export async function accountAddresses(req, res) {
    const user = await User.findById(req.user.id).select('addresses deliveryContact address').lean();
    if (!user) fail('Sign in again.', 401);
    res.set('Cache-Control', 'no-store').json({ addresses: savedAddresses(user) });
}

export async function accountData(req, res) {
    const customer = req.user.id;
    const match = { customer, type: { $in: ['valuation', 'order', 'pickup', 'contact', 'quotation'] } };
    const [user, live, history, devices] = await Promise.all([
        User.findById(customer).select('+secondFactor -profilePhoto').lean(),
        Request.find(match).select(fields).lean(),
        AccountHistory.find(match).select(fields).lean(),
        RememberedSession.find({ user: customer, scope: 'customer', expiresAt: { $gt: new Date() } })
            .select('device createdAt credentialVersion').sort('-createdAt').lean(),
    ]);
    if (!user) fail('Sign in again.', 401);
    const sessions = devices.filter(d => d.credentialVersion === (user.credentialVersion ?? 0)).map(d => ({
        id: d._id, device: d.device || 'Browser', date: d.createdAt || d._id.getTimestamp(), current: String(d._id) === req.user.sid,
    }));
    if (!req.user.sid) sessions.unshift({ current: true, device: 'This browser', date: new Date(req.user.iat * 1000) });
    const addresses = savedAddresses(user);
    res.set('Cache-Control', 'no-store').json({
        records: [...live.map(row => accountRecord(row)), ...history.map(row => accountRecord(row, false))]
            .sort((a, b) => b.createdAt - a.createdAt),
        addresses, methods: user.methods || [], transactions: user.transactions || [], preferences: user.preferences || {},
        sessions, events: (user.securityEvents || []).reverse(), passwordDate: user.passwordChangedAt || user.createdAt,
        password: !!user.passwordHash, twoStep: !!user.secondFactor,
    });
}

function editAddress(user, body) {
    if (!user.addresses.length && user.address) {
        user.addresses.push({ ...user.deliveryContact.toObject(), label: 'Home', address: user.address });
    }
    const index = body.id === 'saved' ? 0 : user.addresses.findIndex(a => String(a._id) === body.id);
    if (body.id && !user.addresses[index]) fail('Address not found.', 404);
    if (body.action === 'remove' && body.id) user.addresses.splice(index, 1);
    else if (body.action === 'default' && body.id) {
        const [chosen] = user.addresses.splice(index, 1);
        user.addresses.unshift(chosen);
    } else {
        const { label, name, email, phone, address, pinCode } = body;
        if (!['Home','Office','Other'].includes(label) || !isCheckoutAddress(body) || !lookupPincode(pinCode))
            fail('Check the address, contact details and Indian PIN code.');
        const values = { label, name, email, phone, address, pinCode };
        if (body.id) Object.assign(user.addresses[index], values);
        else if (user.addresses.length < 30) user.addresses.push(values);
        else fail('Remove an address before adding another.');
    }
    const first = user.addresses[0];
    user.address = first?.address || '';
    user.deliveryContact = first ? { name: first.name, email: first.email, phone: first.phone, pinCode: first.pinCode } : undefined;
}

function editMethod(user, body) {
    const existing = body.id && user.methods.id(string(body.id));
    if (body.id && !existing) fail('Payment method not found.', 404);
    if (existing && body.action === 'remove') return existing.deleteOne();
    const { kind, ending } = body;
    if (!['UPI','Visa','Mastercard','Bank Account'].includes(kind) || typeof ending !== 'string' ||
        !(kind === 'UPI' ? /^[a-zA-Z0-9._-]{1,5}\*{3}@[a-zA-Z]{2,24}$/ : /^\d{4}$/).test(ending))
        fail('Enter a masked UPI ID or the last four digits only.');
    if (existing) Object.assign(existing, { kind, ending });
    else if (user.methods.length < 15) user.methods.push({ kind, ending });
    else fail('Remove a method before adding another.');
}

export async function editAccount(req, res) {
    const user = await User.findOne({ _id: req.user.id, role: 'user' });
    if (!user) fail('Customer account required.', 403);
    const body = req.body ?? {};
    switch (req.params.section) {
        case 'profile': {
            const name = string(body.name);
            const mobile = string(body.mobile);
            if (!name || name.length > 160 || !/^\+?[0-9][0-9\s().-]{6,24}$/.test(mobile)) fail('Check your name and mobile number.');
            if (mobile !== user.mobile && !await verifyPassword(body.password, user.passwordHash)) fail('Confirm your current password to change your mobile number.');
            Object.assign(user, { name, mobile });
            if (user.accountType === 'business' && string(body.companyName)) user.companyName = string(body.companyName).slice(0, 160);
            break;
        }
        case 'profile-photo': {
            if (body.action === 'remove') {
                user.profilePhoto = undefined;
                break;
            }
            const photo = decodeWebpPhoto(body.photo);
            if (!photo) fail('Choose a valid profile photo and try again.');
            user.profilePhoto = 'data:image/webp;base64,' + photo.toString('base64');
            break;
        }
        case 'addresses': editAddress(user, body); break;
        case 'methods': editMethod(user, body); break;
        case 'preferences':
            if (!['orders','offers','pickups'].includes(body.key) || typeof body.value !== 'boolean') fail('Invalid preference.');
            user.set('preferences.' + body.key, body.value);
            break;
        default: fail('Unknown setting.', 404);
    }
    try { await user.save(); } catch (error) {
        if (error.code === 11000) fail('This mobile number is already registered.', 409);
        throw error;
    }
    res.set('Cache-Control', 'no-store').json({ user: accountProfile(user),
        ...(req.params.section === 'addresses' && { addresses: user.addresses }) });
}

export async function reschedule(req, res) {
    const { date, time } = req.body ?? {};
    const day = pickupDate(date, indiaDate(1));
    if (!day || !['10 AM – 1 PM', '2 PM – 5 PM'].includes(time)) fail('Choose a future pickup date and a time slot.');
    const match = { customer: req.user.id, type: 'pickup', reference: req.params.reference, status: { $in: ['submitted','confirmed','under_review'] } };
    const update = { preferredDate: day, preferredTime: time, rescheduled: true, status: 'submitted' };
    const result = await Request.updateOne(match, update);
    if (!result.matchedCount && !(await AccountHistory.updateOne(match, update)).matchedCount) fail('Pickup is unavailable.', 404);
    res.sendStatus(204);
}

export async function replyToTicket(req, res) {
    const body = string(req.body?.message);
    if (!mongoose.isObjectIdOrHexString(req.params.id) || !body || body.length > 1200) {
        fail('Enter a message of up to 1,200 characters.');
    }
    const ticket = await Request.findOneAndUpdate({
        _id: req.params.id, customer: req.user.id, type: 'contact',
        status: { $in: ['submitted', 'under_review', 'confirmed'] },
    }, {
        $push: { replies: { sender: 'customer', body, sentAt: new Date() } },
        $set: { status: 'submitted' },
    }, { returnDocument: 'after', runValidators: true }).select(fields).lean();
    if (!ticket) fail('This ticket is unavailable or closed. Refresh your tickets.', 404);
    res.set('Cache-Control', 'no-store').json({ record: accountRecord(ticket) });
}

export async function endSessions(req, res) {
    const id = req.params.id;
    if (id !== 'others' && (!mongoose.isObjectIdOrHexString(id) || req.user.sid === id)) fail('Select another device.');
    const match = { user: req.user.id, scope: 'customer' };
    if (id !== 'others') match._id = id;
    else if (req.user.sid) match._id = { $ne: req.user.sid };
    await RememberedSession.deleteMany(match);
    res.sendStatus(204);
}

export async function accountSecurity(req, res) {
    res.set('Cache-Control', 'no-store');
    const user = await User.findOne({ _id: req.user.id, role: 'user' }).select('+secondFactor +lastOtpStep +recoveryHashes');
    if (!user) fail('Customer account required.', 403);
    const { password, newPassword, confirmation, code, setup, idToken } = req.body ?? {};
    const { action } = req.params;
    if (user.passwordHash) {
        if (!await verifyPassword(password, user.passwordHash)) fail('Incorrect current password.', 403);
    } else if (action !== 'delete' || (await verifyFirebaseIdentity(idToken)).key !== user.firebaseIdentity) fail('Confirm your identity with Google.', 403);
    if ((action === 'delete') !== (req.method === 'DELETE')) fail('Invalid security action.');
    if (action === 'delete' && confirmation !== 'DELETE') fail('Type DELETE to confirm.');
    if (user.secondFactor && !await verifyFactor(user, code)) fail('Invalid or expired verification code.', 403);
    if (action === 'delete' && req.method === 'DELETE') {
        const owner = user._id;
        async function erase(session) {
            const removed = await User.deleteOne({ _id: owner, role: 'user', updatedAt: user.updatedAt }, { session });
            if (!removed.deletedCount) fail('Account details changed. Refresh and try again.', 409);
            await RememberedSession.deleteMany({ user: owner }, { session });
            await AccountHistory.deleteMany({ customer: owner }, { session });
            await ProductReview.deleteMany({ account: owner }, { session });
            await ProductReview.updateMany({ helpfulBy: owner }, [
                { $set: { helpfulBy: { $setDifference: ['$helpfulBy', [owner]] } } },
                { $set: { helpfulCount: { $size: '$helpfulBy' } } },
            ], { session, timestamps: false, updatePipeline: true });
            await Request.deleteMany({ businessReviewer: owner }, { session });
            await Request.updateMany({ customer: owner }, { $unset: { customer: 1 } }, { session, timestamps: false });
        }
        const hello = await mongoose.connection.db.command({ hello: 1 });
        if (hello.setName || hello.msg === 'isdbgrid') await mongoose.connection.transaction(erase);
        else await erase(null);
        clearRememberedCookie(req, res, 'customer');
        return res.json({ signOut: true });
    }
    let codes, title;
    if (action === 'password') {
        if (typeof newPassword !== 'string' || newPassword.length < 8 || Buffer.byteLength(newPassword) > 72 ||
            !/[a-z]/i.test(newPassword) || !/\d/.test(newPassword)) fail('Use 8 or more characters with a letter and number, within 72 bytes.');
        user.passwordHash = await bcrypt.hash(newPassword, 12);
        user.passwordChangedAt = new Date();
        title = 'Password changed';
    } else if (action === 'enable' && !user.secondFactor) {
        if (!setup) return res.json(await setupFactor(user));
        if (!enableFactor(user, setup, code)) fail('Invalid code or expired setup. Try again.');
        codes = newRecoveryCodes(user);
        title = 'Two-step verification enabled';
    } else if (action === 'disable' && user.secondFactor) {
        user.secondFactor = undefined;
        user.recoveryHashes = [];
        title = 'Two-step verification disabled';
    } else if (action === 'recovery' && user.secondFactor) {
        codes = newRecoveryCodes(user);
        title = 'Recovery codes replaced';
    } else fail('This security setting is unavailable.');
    user.securityEvents = [...user.securityEvents.slice(-19), { title, date: new Date() }];
    user.credentialVersion = (user.credentialVersion || 0) + 1;
    await user.save();
    await RememberedSession.deleteMany({ user: user._id });
    clearRememberedCookie(req, res, 'customer');
    res.json({ signOut: true, codes });
}

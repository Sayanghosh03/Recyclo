import RememberedSession from '../models/RememberedSession.js';
import { verifyFactor } from '../services/secondFactor.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { jwtSecret } from '../config/env.js';
import User from '../models/User.js';
import { verifyFirebaseIdentity } from '../services/firebaseIdentity.js';
import { verifyPassword } from '../services/passwordHash.js';
import { clearRememberedCookie, findRememberedSession, updateRememberedSession } from '../services/rememberedSession.js';
import accountProfile from '../utils/accountProfile.js';

const text = value => typeof value === 'string' ? value.trim() : '';

function createSession(user, sid, expiresIn = '7d') {
    const profile = accountProfile(user);
    const token = jwt.sign({
        sid, id: profile.id, name: profile.name, email: profile.email,
        role: profile.role, accountType: profile.accountType,
        credentialVersion: user.credentialVersion ?? 0,
    }, jwtSecret, { expiresIn });
    return { token, user: profile };
}

async function signInAccount(req, res, user, scope, status = 200) {
    const remember = req.body?.rememberMe === true;
    const session = await updateRememberedSession(req, res, scope, scope === 'customer' || remember ? user : null, remember);
    if (scope === 'customer') await User.updateOne({ _id: user._id }, { $push: {
        securityEvents: { $each: [{ title: 'Signed in on ' + session.device, date: new Date() }], $slice: -20 },
    } });
    return res.set('Cache-Control', 'no-store').status(status).json(createSession(user, session?._id));
}

export async function restoreRememberedSession(req, res, next) {
    const { scope } = req.params;
    if (scope !== 'customer' && scope !== 'admin') return res.sendStatus(404);
    res.set('Cache-Control', 'no-store');
    try {
        const remembered = await findRememberedSession(req, scope);
        const user = remembered && await User.findById(remembered.user).lean();
        const remaining = remembered && Math.floor((remembered.expiresAt.getTime() - Date.now()) / 1000);
        if (!user || remaining <= 0 || (scope === 'admin' && user.role !== 'admin') ||
            user.localAdmin || (user.credentialVersion ?? 0) !== remembered.credentialVersion) {
            clearRememberedCookie(req, res, scope);
            return res.status(401).json({ message: 'No active remembered session.' });
        }
        return res.json(createSession(user, remembered._id, Math.min(remaining, 7 * 24 * 60 * 60)));
    } catch (error) {
        return next(error);
    }
}

export async function forgetRememberedSession(req, res, next) {
    const { scope } = req.params;
    if (scope !== 'customer' && scope !== 'admin') return res.sendStatus(404);
    try {
        if (req.user?.sid) await RememberedSession.deleteOne({ _id: req.user.sid, user: req.user.id, scope });
        await updateRememberedSession(req, res, scope, null);
        return res.set('Cache-Control', 'no-store').sendStatus(204);
    } catch (error) {
        return next(error);
    }
}

function registration(body, identity = {}) {
    const accountType = body.accountType || 'individual';
    const firstName = text(body.firstName);
    const lastName = text(body.lastName);
    const email = text(identity.email || body.email).toLowerCase();
    const mobile = text(identity.mobile || body.mobile);
    const companyName = accountType === 'business' ? text(body.companyName) : '';
    if (!firstName || !lastName || firstName.length > 80 || lastName.length > 80 ||
        email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
        !/^\+?[0-9][0-9\s().-]{6,24}$/.test(mobile)) {
        return { error: 'Enter your name, a valid email address and a mobile number.' };
    }
    if (!['individual', 'business'].includes(accountType)) return { error: 'Choose a valid account type.' };
    if (accountType === 'business' && (!companyName || companyName.length > 160)) {
        return { error: 'Enter your company or association name.' };
    }
    if (!['on', 'accepted', true].includes(body.terms)) return { error: 'Accept the Terms and Conditions and Privacy Policy.' };
    return { fields: { name: `${firstName} ${lastName}`, email, mobile, accountType, companyName } };
}

function registrationError(error, res, next) {
    if (error.code === 11000) return res.status(409).json({ message: 'An account already uses this email address or mobile number.' });
    return next(error);
}

function passwordRegistration(adminOnly = false) {
    return async function registerAccount(req, res, next) {
        try {
            const { fields, error } = registration(req.body ?? {});
            if (error) return res.status(400).json({ message: error });
            const { password } = req.body;
            if (typeof password !== 'string' || password.length < 8 || Buffer.byteLength(password) > 72 ||
                !/[a-z]/i.test(password) || !/[0-9]/.test(password)) {
                return res.status(400).json({ message: 'Use at least 8 characters, including a letter and a number.' });
            }
            const user = await User.create({ ...fields, passwordHash: await bcrypt.hash(password, 12) });
            if (adminOnly) return res.status(201).json({ user: accountProfile(user) });
            return await signInAccount(req, res, user, 'customer', 201);
        } catch (error) {
            registrationError(error, res, next);
        }
    };
}

export const register = passwordRegistration();
export const createCustomer = passwordRegistration(true);

function passwordLogin(adminOnly = false) {
    return async function loginWithPassword(req, res, next) {
        try {
            const { identifier, email, password, accountType } = req.body ?? {};
            const value = text(identifier || email);
            const user = await User.findOne({ $or: [{ email: value.toLowerCase() }, { mobile: value }] }).select('+secondFactor +lastOtpStep +recoveryHashes');
            if (!user || user.localAdmin || !await verifyPassword(password, user.passwordHash)) {
                return res.status(401).json({ message: adminOnly ? 'Invalid administrator credentials.' : 'Invalid email, mobile number or password.' });
            }
            if (adminOnly && user.role !== 'admin') {
                return res.status(403).json({ message: 'An administrator account is required.' });
            }
            if (accountType && accountType !== (user.accountType || 'individual')) {
                return res.status(403).json({ message: 'Use the account type you selected when you registered.' });
            }
            if (user.secondFactor) {
                if (!req.body.code) return res.json({ needsCode: true });
                if (!await verifyFactor(user, req.body.code)) return res.status(401).json({ message: 'Invalid or expired verification code.' });
            }
            return await signInAccount(req, res, user, adminOnly ? 'admin' : 'customer');
        } catch (error) {
            next(error);
        }
    };
}

export const login = passwordLogin();
export const adminLogin = passwordLogin(true);

export async function providerLogin(req, res, next) {
    try {
        const identity = await verifyFirebaseIdentity(req.body.idToken);
        const user = await User.findOne({ firebaseIdentity: identity.key });
        if (user) return await signInAccount(req, res, user, 'customer');
        if (!req.body.firstName) return res.json({ needsProfile: true });

        const { fields, error } = registration(req.body, identity);
        if (error) return res.status(400).json({ message: error });
        const created = await User.create({ ...fields, firebaseIdentity: identity.key });
        return await signInAccount(req, res, created, 'customer', 201);
    } catch (error) {
        if (error.status) return res.status(error.status).json({ message: error.message });
        registrationError(error, res, next);
    }
}

import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { jwtSecret } from '../config/env.js';
import User from '../models/User.js';
import { verifyFirebaseIdentity } from '../services/firebaseIdentity.js';
import accountProfile from '../utils/accountProfile.js';

const text = value => typeof value === 'string' ? value.trim() : '';

function createSession(user) {
    const profile = accountProfile(user);
    const token = jwt.sign({
        id: profile.id, name: profile.name, email: profile.email,
        role: profile.role, accountType: profile.accountType,
    }, jwtSecret, { expiresIn: '7d' });
    return { token, user: profile };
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

export async function register(req, res, next) {
    try {
        const { fields, error } = registration(req.body);
        if (error) return res.status(400).json({ message: error });
        const { password } = req.body;
        if (typeof password !== 'string' || password.length < 8 || Buffer.byteLength(password) > 72 ||
            !/[a-z]/i.test(password) || !/[0-9]/.test(password)) {
            return res.status(400).json({ message: 'Use at least 8 characters, including a letter and a number.' });
        }
        const user = await User.create({ ...fields, passwordHash: await bcrypt.hash(password, 12) });
        res.status(201).json(createSession(user));
    } catch (error) {
        registrationError(error, res, next);
    }
}

export async function login(req, res, next) {
    try {
        const { identifier, email, password, accountType } = req.body;
        const value = text(identifier || email);
        const user = await User.findOne({ $or: [{ email: value.toLowerCase() }, { mobile: value }] });
        if (!user?.passwordHash || typeof password !== 'string' || !await bcrypt.compare(password, user.passwordHash)) {
            return res.status(401).json({ message: 'Invalid email, mobile number or password.' });
        }
        if (accountType && accountType !== (user.accountType || 'individual')) {
            return res.status(403).json({ message: 'Use the account type you selected when you registered.' });
        }
        res.json(createSession(user));
    } catch (error) {
        next(error);
    }
}

export async function providerLogin(req, res, next) {
    try {
        const identity = await verifyFirebaseIdentity(req.body.idToken);
        const user = await User.findOne({ firebaseIdentity: identity.key });
        if (user) return res.json(createSession(user));
        if (!req.body.firstName) return res.json({ needsProfile: true });

        const { fields, error } = registration(req.body, identity);
        if (error) return res.status(400).json({ message: error });
        const created = await User.create({ ...fields, firebaseIdentity: identity.key });
        res.status(201).json(createSession(created));
    } catch (error) {
        if (error.status) return res.status(error.status).json({ message: error.message });
        registrationError(error, res, next);
    }
}

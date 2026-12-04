/*import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { jwtSecret } from '../config/env.js';
import User from '../models/User.js';
import accountProfile from '../utils/accountProfile.js';

function createSession(user) {
    const profile = accountProfile(user);
    const token = jwt.sign({ id: profile.id, name: profile.name, email: profile.email, role: profile.role },
        jwtSecret, { expiresIn: '7d' });
    return { token, user: profile };
}

export async function register(req, res, next) {
    try {
        const { name, email, password } = req.body;
        if (!name || !email || !password || password.length < 8) {
            return res.status(400).json({ message: 'Name, email and a password of at least 8 characters are required.' });
        }
        const exists = await User.findOne({ email: email.toLowerCase().trim() });
        if (exists) return res.status(409).json({ message: 'An account already exists with this email.' });

        const passwordHash = await bcrypt.hash(password, 12);
        const user = await User.create({ name, email, passwordHash });
        res.status(201).json(createSession(user));
    } catch (error) {
        next(error);
    }
}

export async function login(req, res, next) {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ email: (email || '').toLowerCase().trim() });
        if (!user || !await bcrypt.compare(password || '', user.passwordHash)) {
            return res.status(401).json({ message: 'Invalid email or password.' });
        }
        res.json(createSession(user));
    } catch (error) {
        next(error);
    }
}
*/

import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { jwtSecret } from '../config/env.js';
import User from '../models/User.js';
import accountProfile from '../utils/accountProfile.js';

function createSession(user) {
    const profile = accountProfile(user);

    const token = jwt.sign({
        id: profile.id,
        name: profile.name,
        email: profile.email,
        role: profile.role,
        accountType: profile.accountType
    }, jwtSecret, { expiresIn: '7d' });

    return { token, user: profile };
}

export async function register(req, res, next) {
    try {
        const {
            firstName,
            lastName,
            email,
            mobile,
            password,
            accountType,
            companyName
        } = req.body;

        const name = `${firstName || ''} ${lastName || ''}`.trim();
        const selectedType = accountType || 'individual';

        if (!name || !email || !mobile || !password || password.length < 8) {
            return res.status(400).json({
                message: 'Please complete all required fields. Password must contain at least 8 characters.'
            });
        }

        if (!['individual', 'business'].includes(selectedType)) {
            return res.status(400).json({
                message: 'Please select a valid account type.'
            });
        }

        if (selectedType === 'business' && !companyName?.trim()) {
            return res.status(400).json({
                message: 'Company or Association Name is required.'
            });
        }

        const existingUser = await User.findOne({
            $or: [
                { email: email.toLowerCase().trim() },
                { mobile: mobile.trim() }
            ]
        });

        if (existingUser) {
            return res.status(409).json({
                message: 'An account already exists with this email or mobile number.'
            });
        }

        const passwordHash = await bcrypt.hash(password, 12);

        const user = await User.create({
            name,
            email,
            mobile,
            passwordHash,
            accountType: selectedType,
            companyName: selectedType === 'business' ? companyName.trim() : ''
        });

        res.status(201).json(createSession(user));
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                message: 'This email or mobile number is already registered.'
            });
        }
        next(error);
    }
}

export async function login(req, res, next) {
    try {
        const { identifier, email, password, accountType } = req.body;

        const loginValue = (identifier || email || '').trim();

        const user = await User.findOne({
            $or: [
                { email: loginValue.toLowerCase() },
                { mobile: loginValue }
            ]
        });

        if (!user || !await bcrypt.compare(password || '', user.passwordHash)) {
            return res.status(401).json({
                message: 'Invalid email/mobile number or password.'
            });
        }

        const savedType = user.accountType || 'individual';

        if (accountType && accountType !== savedType) {
            return res.status(403).json({
                message: `This account belongs to ${savedType === 'business' ? 'a Business Association' : 'an Individual Customer'}. Please select the correct account type.`
            });
        }

        res.json(createSession(user));
    } catch (error) {
        next(error);
    }
}


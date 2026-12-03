import bcrypt from 'bcryptjs';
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

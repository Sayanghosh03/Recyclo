import { createHash, randomBytes } from 'node:crypto';
import { clientOrigin } from '../config/env.js';
import RememberedSession from '../models/RememberedSession.js';

const day = 24 * 60 * 60 * 1000;
const sessionLifetimes = { customer: 30 * day, admin: 7 * day };
const cookieName = scope => `recyclo-remember-${scope}`;
const tokenDigest = token => createHash('sha256').update(token).digest('hex');

function cookieOptions(req) {
    return {
        path: '/api',
        httpOnly: true,
        sameSite: 'strict',
        secure: req.secure || process.env.NODE_ENV === 'production' || String(clientOrigin).startsWith('https://'),
    };
}

function cookieToken(req, scope) {
    const prefix = `${cookieName(scope)}=`;
    const cookie = req.headers.cookie?.split(';').map(value => value.trim()).find(value => value.startsWith(prefix));
    const token = cookie?.slice(prefix.length);
    return token && /^[A-Za-z0-9_-]{43}$/.test(token) ? token : null;
}

export function clearRememberedCookie(req, res, scope) {
    res.clearCookie(cookieName(scope), cookieOptions(req));
}

export async function updateRememberedSession(req, res, scope, user) {
    const previousToken = cookieToken(req, scope);
    if (previousToken) await RememberedSession.deleteOne({ digest: tokenDigest(previousToken), scope });
    if (!user) {
        clearRememberedCookie(req, res, scope);
        return;
    }

    const token = randomBytes(32).toString('base64url');
    const maxAge = sessionLifetimes[scope];
    await RememberedSession.create({
        digest: tokenDigest(token),
        user: user._id,
        scope,
        credentialVersion: user.credentialVersion ?? 0,
        expiresAt: new Date(Date.now() + maxAge),
    });
    res.cookie(cookieName(scope), token, { ...cookieOptions(req), maxAge });
}

export function findRememberedSession(req, scope) {
    const token = cookieToken(req, scope);
    if (!token) return null;
    return RememberedSession.findOne({ digest: tokenDigest(token), scope, expiresAt: { $gt: new Date() } }).lean();
}

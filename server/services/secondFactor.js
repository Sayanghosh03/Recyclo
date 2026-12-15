import { createCipheriv, createDecipheriv, createHash, randomBytes } from 'node:crypto';
import { Secret, TOTP } from 'otpauth';
import QRCode from 'qrcode';
import { jwtSecret } from '../config/env.js';
import User from '../models/User.js';

const key = createHash('sha256').update('otp:' + jwtSecret).digest();
const hash = code => createHash('sha256').update(code).digest('hex');

function encrypt(value) {
    const nonce = randomBytes(12);
    const cipher = createCipheriv('aes-256-gcm', key, nonce);
    const bytes = Buffer.concat([cipher.update(value), cipher.final()]);
    return Buffer.concat([nonce, cipher.getAuthTag(), bytes]).toString('base64url');
}

function decrypt(value) {
    const bytes = Buffer.from(value, 'base64url');
    const cipher = createDecipheriv('aes-256-gcm', key, bytes.subarray(0, 12));
    cipher.setAuthTag(bytes.subarray(12, 28));
    return JSON.parse(Buffer.concat([cipher.update(bytes.subarray(28)), cipher.final()]).toString());
}

export async function setupFactor(user) {
    const otp = new TOTP({ issuer: 'Recyclo', label: user.email, secret: new Secret({ size: 20 }) });
    return {
        qr: await QRCode.toDataURL(otp.toString()), secret: otp.secret.base32,
        setup: encrypt(JSON.stringify({ id: String(user._id), secret: otp.secret.base32, expiry: Date.now() + 600000 })),
    };
}

export function enableFactor(user, setup, code) {
    let data;
    try { data = decrypt(setup); } catch { return false; }
    if (data.id !== String(user._id) || data.expiry < Date.now() || typeof code !== 'string') return false;
    const otp = new TOTP({ secret: data.secret });
    const timestamp = Date.now();
    const offset = otp.validate({ token: code, window: 1, timestamp });
    if (offset === null) return false;
    user.secondFactor = encrypt(JSON.stringify({ secret: data.secret }));
    user.lastOtpStep = otp.counter({ timestamp }) + offset;
    return true;
}

export function newRecoveryCodes(user) {
    const codes = Array.from({ length: 8 }, () => randomBytes(8).toString('hex'));
    user.recoveryHashes = codes.map(hash);
    return codes;
}

export async function verifyFactor(user, code) {
    if (typeof code !== 'string' || code.length > 32) return false;
    const otp = new TOTP({ secret: decrypt(user.secondFactor).secret });
    const timestamp = Date.now();
    const offset = otp.validate({ token: code, window: 1, timestamp });
    const match = { _id: user._id, secondFactor: user.secondFactor };
    const result = offset === null
        ? await User.updateOne({ ...match, recoveryHashes: hash(code) }, { $pull: { recoveryHashes: hash(code) } }, { timestamps: false })
        : await User.updateOne({ ...match, lastOtpStep: { $lt: otp.counter({ timestamp }) + offset } }, { lastOtpStep: otp.counter({ timestamp }) + offset }, { timestamps: false });
    return result.modifiedCount === 1;
}

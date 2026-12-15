import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import bcrypt from 'bcryptjs';

const deriveKey = promisify(scrypt);
const saltLength = 16;
const keyLength = 32;
const scryptOptions = { N: 2 ** 15, r: 8, p: 3, maxmem: 64 * 1024 * 1024 };
const scryptPrefix = `scrypt:${scryptOptions.N}:${scryptOptions.r}:${scryptOptions.p}:`;

export async function hashAdminPassword(password) {
    const salt = randomBytes(saltLength);
    const key = await deriveKey(password, salt, keyLength, scryptOptions);
    return `${scryptPrefix}${salt.toString('hex')}:${key.toString('hex')}`;
}

export async function verifyPassword(password, storedHash) {
    if (typeof password !== 'string' || !storedHash) return false;
    if (!storedHash.startsWith(scryptPrefix)) return bcrypt.compare(password, storedHash);

    const [saltHex, keyHex, extra] = storedHash.slice(scryptPrefix.length).split(':');
    if (!saltHex || !keyHex || extra !== undefined) return false;
    const salt = Buffer.from(saltHex, 'hex');
    const expectedKey = Buffer.from(keyHex, 'hex');
    if (salt.length !== saltLength || expectedKey.length !== keyLength) return false;

    const key = await deriveKey(password, salt, keyLength, scryptOptions);
    return timingSafeEqual(key, expectedKey);
}

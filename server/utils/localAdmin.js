import { timingSafeEqual } from 'node:crypto';

const loopback = new Set(['localhost', '127.0.0.1', '::1', '[::1]', '::ffff:127.0.0.1']);
export const localAdminEmail = 'admin@recyclo.localhost';
const configuredEmail = () => process.env.ADMIN_DEV_EMAIL?.trim().toLowerCase();

export function allowsLocalAdmin(req) {
    if (process.env.NODE_ENV !== 'development' || process.env.ADMIN_DEV_LOGIN !== 'true' ||
        !configuredEmail() || !process.env.ADMIN_DEV_PASSWORD ||
        !loopback.has(req.socket.remoteAddress) || !loopback.has(req.hostname?.toLowerCase()) ||
        Object.keys(req.headers).some(name => name === 'forwarded' || name.startsWith('x-forwarded-'))) {
        return false;
    }
    if (!req.headers.origin) return true;
    try {
        const origin = new URL(req.headers.origin);
        return ['http:', 'https:'].includes(origin.protocol) && loopback.has(origin.hostname.toLowerCase());
    } catch {
        return false;
    }
}

export function matchesLocalAdmin(req, identifier, password) {
    if (typeof password !== 'string' || identifier.toLowerCase() !== configuredEmail() || !allowsLocalAdmin(req)) {
        return false;
    }
    const supplied = Buffer.from(password);
    const configured = Buffer.from(process.env.ADMIN_DEV_PASSWORD);
    return supplied.length === configured.length && timingSafeEqual(supplied, configured);
}

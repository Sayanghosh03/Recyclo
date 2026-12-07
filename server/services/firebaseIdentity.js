import jwt from 'jsonwebtoken';
import { firebaseProjectId } from '../config/env.js';

const certificateUrl = 'https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com';
const allowedProviders = new Set(['google.com', 'facebook.com', 'phone']);
let certificates = {};
let expiresAt = 0;
let certificateRequest;

function authError(status, message) {
    return Object.assign(new Error(message), { status });
}

async function certificateFor(kid) {
    if (Date.now() >= expiresAt) {
        certificateRequest ??= (async () => {
            try {
                const response = await fetch(certificateUrl, { signal: AbortSignal.timeout(5000) });
                if (!response.ok) throw new Error('Certificate request failed');
                certificates = await response.json();
                const seconds = Number(/max-age=(\d+)/.exec(response.headers.get('cache-control') || '')?.[1] || 60);
                expiresAt = Date.now() + seconds * 1000;
            } catch {
                throw authError(503, 'Provider sign-in is temporarily unavailable.');
            } finally {
                certificateRequest = null;
            }
        })();
        await certificateRequest;
    }
    return Object.hasOwn(certificates, kid) ? certificates[kid] : undefined;
}

export async function verifyFirebaseIdentity(token) {
    if (!firebaseProjectId) throw authError(503, 'Provider sign-in is unavailable. Use your email or phone and password.');
    const invalidSession = () => authError(401, 'Your provider session could not be verified. Please sign in again.');
    if (typeof token !== 'string' || token.length > 12000) throw invalidSession();
    const header = jwt.decode(token, { complete: true })?.header;
    if (header?.alg !== 'RS256' || typeof header.kid !== 'string') throw invalidSession();
    const certificate = await certificateFor(header.kid);
    if (!certificate) throw invalidSession();

    let claims;
    try {
        claims = jwt.verify(token, certificate, {
            algorithms: ['RS256'],
            issuer: `https://securetoken.google.com/${firebaseProjectId}`,
            audience: firebaseProjectId,
        });
    } catch {
        throw invalidSession();
    }

    const now = Math.floor(Date.now() / 1000);
    if (typeof claims.sub !== 'string' || !claims.sub || claims.sub.length > 128 ||
        !Number.isInteger(claims.exp) || !Number.isInteger(claims.iat) || claims.iat > now + 5 ||
        !Number.isInteger(claims.auth_time) || claims.auth_time > now + 5 || now - claims.auth_time > 600 ||
        !allowedProviders.has(claims.firebase?.sign_in_provider)) throw invalidSession();

    return {
        key: `${firebaseProjectId}:${claims.sub}`,
        email: claims.email_verified === true ? claims.email : undefined,
        mobile: claims.phone_number,
    };
}

import { useEffect, useState } from 'react';
import { fetchProfile, updateAddress } from '../../services/authService';

const customerKey = 'recyclo-customer-token';
const adminKey = 'recyclo-admin-token';
const legacyKey = 'recyclo-token';
const storageNames = ['sessionStorage', 'localStorage'];
const retryDelays = [500, 1500];

function accessStorage(name, operation) {
    try {
        return operation(window[name]);
    } catch {
        return null;
    }
}

function storedToken(key) {
    for (const storage of storageNames) {
        const token = accessStorage(storage, store => store.getItem(key));
        if (token) return { key, token, storage };
    }
    return null;
}

function clearStoredToken(key, token) {
    for (const storage of storageNames) {
        accessStorage(storage, store => {
            if (!token || store.getItem(key) === token) store.removeItem(key);
        });
    }
}

function saveToken(key, token, rememberMe) {
    clearStoredToken(key);
    const choices = rememberMe ? ['localStorage', 'sessionStorage'] : ['sessionStorage'];
    for (const storage of choices) {
        const saved = accessStorage(storage, store => {
            store.setItem(key, token);
            return true;
        });
        if (saved) return { key, token, storage };
    }
    return { key, token };
}

function readLegacyToken(admin) {
    const saved = storedToken(legacyKey);
    if (!saved) return null;
    try {
        // Use the claim to find older saved sessions. The API verifies the token and role.
        const claims = JSON.parse(atob(saved.token.split('.')[1].replaceAll('-', '+').replaceAll('_', '/')));
        return (claims.role === 'admin') === admin ? saved : null;
    } catch {
        return null;
    }
}

function sessionFrom(saved = null) {
    return { ...saved, token: saved?.token ?? null, user: null, checking: Boolean(saved) };
}

export default function useAccountSession(admin) {
    const key = admin ? adminKey : customerKey;
    const [session, setSession] = useState(() => sessionFrom(storedToken(key) || readLegacyToken(admin)));

    useEffect(() => {
        function syncSession(event) {
            if (event.key !== key && event.key !== null) return;
            const saved = sessionFrom(storedToken(key));
            setSession(current => saved.token === current.token ? current : saved);
        }

        function retrySession() {
            setSession(current => current.token && !current.user && !current.checking
                ? { ...current, checking: true } : current);
        }
        window.addEventListener('storage', syncSession);
        window.addEventListener('online', retrySession);
        window.addEventListener('focus', retrySession);

        return () => {
            window.removeEventListener('storage', syncSession);
            window.removeEventListener('online', retrySession);
            window.removeEventListener('focus', retrySession);
        };
    }, [key]);

    useEffect(() => {
        if (!session.checking) return;

        const controller = new AbortController();
        let retryTimer;

        function finish(next) {
            setSession(current => current === session ? { ...next, checking: false } : current);
        }

        async function restore(attempt = 0) {
            try {
                const { user } = await fetchProfile(session.token, controller.signal);
                if (controller.signal.aborted) return;
                if (!user?.id || (admin && user.role !== 'admin')) {
                    if (session.key === key) clearStoredToken(key, session.token);
                    finish(sessionFrom());
                    return;
                }

                let saved = session;
                if (session.key === legacyKey) {
                    const current = storedToken(key);
                    if (current && current.token !== session.token) {
                        setSession(active => active === session ? sessionFrom(current) : active);
                        return;
                    }
                    const migrated = current || saveToken(key, session.token, session.storage === 'localStorage');
                    if (migrated.storage) {
                        clearStoredToken(legacyKey, session.token);
                        saved = migrated;
                    }
                }
                finish({ ...saved, user });
            } catch (error) {
                if (controller.signal.aborted) return;
                if ([401, 403, 404].includes(error.status)) {
                    clearStoredToken(session.key, session.token);
                    finish(sessionFrom());
                } else if (attempt < retryDelays.length) {
                    retryTimer = window.setTimeout(() => restore(attempt + 1), retryDelays[attempt]);
                } else {
                    // Retain the saved session through temporary server or connection failures.
                    finish(session);
                }
            }
        }

        restore();
        return () => {
            controller.abort();
            window.clearTimeout(retryTimer);
        };
    }, [admin, key, session]);

    function signIn({ token, user, rememberMe = false }) {
        if (session.key === legacyKey) clearStoredToken(legacyKey, session.token);
        const saved = saveToken(key, token, rememberMe);
        setSession({ ...saved, user, checking: false });
    }

    function signOut() {
        clearStoredToken(key);
        if (session.key === legacyKey) clearStoredToken(legacyKey, session.token);
        setSession(sessionFrom());
    }

    async function saveAddress(details) {
        const { token } = session;
        const result = await updateAddress(token, details);

        setSession(current =>
            current.token === token
                ? { ...current, user: result.user }
                : current
        );
    }

    const accountId = session.user?.id;
    const shoppingScope = accountId ? `account:${accountId}` : 'guest';

    return {
        token: session.token,
        user: session.user,
        checking: session.checking,
        shoppingScope: session.checking || (session.user && !accountId) ? null : shoppingScope,
        signIn,
        signOut,
        saveAddress
    };
}

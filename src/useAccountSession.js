import { useEffect, useState } from 'react';
import { apiRequest } from './api';

const tokenKey = 'recyclo-token';

function sessionFromToken(token) {
    return { token, user: null, checking: Boolean(token) };
}

function readSession() {
    try {
        return sessionFromToken(localStorage.getItem(tokenKey));
    } catch {
        return sessionFromToken(null);
    }
}

export default function useAccountSession() {
    const [session, setSession] = useState(readSession);

    useEffect(() => {
        function syncSession(event) {
            if (event.storageArea !== localStorage || (event.key !== tokenKey && event.key !== null)) return;
            setSession(current => current.token === event.newValue ? current : sessionFromToken(event.newValue));
        }

        window.addEventListener('storage', syncSession);
        return () => window.removeEventListener('storage', syncSession);
    }, []);

    useEffect(() => {
        if (!session.checking) return;
        const controller = new AbortController();

        function finish(user) {
            if (controller.signal.aborted) return;
            setSession(current => current === session ? { ...session, user, checking: false } : current);
        }

        apiRequest('/auth/me', { signal: controller.signal, headers: { Authorization: 'Bearer ' + session.token } })
            .then(result => finish(result.user))
            .catch(() => finish(null));

        return () => controller.abort();
    }, [session]);

    function signIn({ token, user }) {
        try { localStorage.setItem(tokenKey, token); } catch { /* The account stays active in this tab. */ }
        setSession({ token, user, checking: false });
    }

    function signOut() {
        try {
            localStorage.removeItem(tokenKey);
            localStorage.removeItem('recyclo-user');
        } catch { /* Signing out still clears the account in this tab. */ }
        setSession(sessionFromToken(null));
    }

    async function saveAddress(address) {
        const { token } = session;
        const result = await apiRequest('/auth/address', {
            method: 'PUT',
            headers: { Authorization: 'Bearer ' + token },
            body: JSON.stringify({ address }),
        });
        setSession(current => current.token === token ? { ...current, user: result.user } : current);
    }

    return { user: session.user, checking: session.checking, signIn, signOut, saveAddress };
}

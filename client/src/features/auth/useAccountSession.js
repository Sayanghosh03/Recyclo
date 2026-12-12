import { useEffect, useState } from 'react';
import { fetchProfile, updateAddress } from '../../services/authService';

const tokenKey = 'recyclo-token';

function sessionFromToken(token) {
    return { token, user: null, checking: Boolean(token) };
}

function readSession() {
    try {
        const token =
            localStorage.getItem(tokenKey) ||
            sessionStorage.getItem(tokenKey);

        return sessionFromToken(token);
    } catch {
        return sessionFromToken(null);
    }
}

export default function useAccountSession() {
    const [session, setSession] = useState(readSession);

    useEffect(() => {
        function syncSession(event) {
            if (
                event.storageArea !== localStorage &&
                event.storageArea !== sessionStorage
            ) return;

            if (event.key !== tokenKey && event.key !== null) return;

            setSession(readSession());
        }

        window.addEventListener('storage', syncSession);

        return () => window.removeEventListener('storage', syncSession);
    }, []);

    useEffect(() => {
        if (!session.checking) return;

        const controller = new AbortController();

        function finish(user) {
            if (controller.signal.aborted) return;

            setSession(current =>
                current === session
                    ? { ...session, user, checking: false }
                    : current
            );
        }

        fetchProfile(session.token, controller.signal)
            .then(result => finish(result.user))
            .catch(() => finish(null));

        return () => controller.abort();
    }, [session]);

    function signIn({ token, user, rememberMe = true }) {
        try {
            localStorage.removeItem(tokenKey);
            sessionStorage.removeItem(tokenKey);

            if (rememberMe) {
                localStorage.setItem(tokenKey, token);
            } else {
                sessionStorage.setItem(tokenKey, token);
            }
        } catch {
            // The account remains active in this tab.
        }

        setSession({ token, user, checking: false });
    }

    function signOut() {
        try {
            localStorage.removeItem(tokenKey);
            sessionStorage.removeItem(tokenKey);
            localStorage.removeItem('recyclo-user');
        } catch {
            // Signing out still clears the account in this tab.
        }

        setSession(sessionFromToken(null));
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

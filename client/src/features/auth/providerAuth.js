import { initializeApp } from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js';
import {
    browserPopupRedirectResolver, GoogleAuthProvider, initializeAuth, inMemoryPersistence, signInWithPopup, signOut,
} from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js';

const app = initializeApp({
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
}, 'recyclo-auth');
const auth = initializeAuth(app, { persistence: inMemoryPersistence, popupRedirectResolver: browserPopupRedirectResolver });

const messages = {
    'auth/popup-blocked': 'Allow popups for this site and try again.',
    'auth/popup-closed-by-user': 'The sign-in window was closed.',
    'auth/account-exists-with-different-credential': 'Use the sign-in method you originally chose for this email address.',
    'auth/too-many-requests': 'Too many attempts. Please try again later.',
};

async function readIdentity(credential) {
    const { user } = credential;
    try {
        return {
            idToken: await user.getIdToken(),
            email: user.emailVerified ? user.email : undefined,
            phoneNumber: user.phoneNumber,
        };
    } finally {
        await signOut(auth);
    }
}

export async function signInWithGoogle() {
    try {
        return await readIdentity(await signInWithPopup(auth, new GoogleAuthProvider()));
    } catch (error) {
        throw new Error(messages[error.code] || 'Could not sign in with this provider. Please try again.');
    }
}

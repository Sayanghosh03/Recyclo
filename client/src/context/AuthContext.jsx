import { createContext, useContext } from 'react';
import useAccountSession from '../features/auth/useAccountSession';

const AuthContext = createContext(null);

export function AuthProvider({ children, admin = false }) {
    const session = useAccountSession(admin);
    return <AuthContext.Provider value={session}>{children}</AuthContext.Provider>;
}

export function useAuth() {
    return useContext(AuthContext);
}

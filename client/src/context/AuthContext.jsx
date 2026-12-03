import { createContext, useContext } from 'react';
import useAccountSession from '../features/auth/useAccountSession';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const session = useAccountSession();
    return <AuthContext.Provider value={session}>{children}</AuthContext.Provider>;
}

export function useAuth() {
    return useContext(AuthContext);
}

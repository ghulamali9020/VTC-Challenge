import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { apiService, User } from '../services/api';

interface AuthContextType {
    user: User | null;
    loading: boolean;
    logoutLoading: boolean;
    login: (email: string, password: string) => Promise<void>;
    logout: () => Promise<void>;
    register: (email: string, password: string) => Promise<string>;
    checkAuth: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};

interface AuthProviderProps {
    children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);
    const [logoutLoading, setLogoutLoading] = useState(false);

    const checkAuth = async () => {
        try {
            const response = await apiService.getCurrentUser();
            if (response.success && response.user) {
                setUser(response.user);
            } else {
                setUser(null);
            }
        } catch (error) {
            setUser(null);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        checkAuth();
    }, []);

    const login = async (email: string, password: string) => {
        const response = await apiService.login(email, password);
        if (response.success && response.user) {
            setUser(response.user);
        } else {
            throw new Error(response.message || 'Login failed');
        }
    };

    const logout = async () => {
        setLogoutLoading(true);
        try {
            await apiService.logout();
        } catch (error) {
            console.error('Logout error:', error);
        } finally {
            // Always clear user state, even if logout API call fails
            setUser(null);
            setLogoutLoading(false);
        }
    };

    const register = async (email: string, password: string): Promise<string> => {
        const response = await apiService.register(email, password);
        if (response.success) {
            return response.confirmationLink || '';
        } else {
            throw new Error(response.message || 'Registration failed');
        }
    };

    return (
        <AuthContext.Provider value={{ user, loading, logoutLoading, login, logout, register, checkAuth }}>
            {children}
        </AuthContext.Provider>
    );
};


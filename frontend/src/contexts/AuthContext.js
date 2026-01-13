'use client';

import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authAPI, hodAPI, adminAPI } from '@/lib/api';
import socketClient from '@/lib/socket';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    // Initialize auth state from localStorage
    useEffect(() => {
        const storedToken = localStorage.getItem('token');
        const storedUser = localStorage.getItem('user');

        if (storedToken && storedUser) {
            try {
                setToken(storedToken);
                setUser(JSON.parse(storedUser));
                // Initialize socket with token
                socketClient.initialize(storedToken);
            } catch (error) {
                console.error('Error parsing stored user:', error);
                localStorage.removeItem('token');
                localStorage.removeItem('user');
            }
        }
        setIsLoading(false);
    }, []);

    const login = useCallback(async (email, password, role = 'student') => {
        try {
            let response;

            switch (role) {
                case 'hod':
                    response = await hodAPI.login(email, password);
                    break;
                case 'admin':
                    response = await adminAPI.login(email, password);
                    break;
                default:
                    response = await authAPI.login(email, password);
            }

            if (response.success && response.token) {
                const userData = response.user;
                setToken(response.token);
                setUser(userData);

                localStorage.setItem('token', response.token);
                localStorage.setItem('user', JSON.stringify(userData));

                // Initialize socket with new token
                socketClient.initialize(response.token);

                return { success: true, user: userData };
            }

            return { success: false, message: response.message || 'Login failed' };
        } catch (error) {
            return { success: false, message: error.message || 'Login failed' };
        }
    }, []);

    const register = useCallback(async (userData) => {
        try {
            const response = await authAPI.register(userData);

            if (response.success && response.token) {
                setToken(response.token);
                setUser(response.user);

                localStorage.setItem('token', response.token);
                localStorage.setItem('user', JSON.stringify(response.user));

                // Initialize socket with new token
                socketClient.initialize(response.token);

                return { success: true, user: response.user };
            }

            return { success: false, message: response.message || 'Registration failed' };
        } catch (error) {
            return { success: false, message: error.message || 'Registration failed' };
        }
    }, []);

    const logout = useCallback(() => {
        setToken(null);
        setUser(null);
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        socketClient.disconnect();
    }, []);

    const refreshUser = useCallback(async () => {
        if (!token) return null;

        try {
            const response = await authAPI.getMe();
            if (response.success) {
                setUser(response.user);
                localStorage.setItem('user', JSON.stringify(response.user));
                return response.user;
            }
        } catch (error) {
            console.error('Error refreshing user:', error);
            logout();
        }
        return null;
    }, [token, logout]);

    const value = {
        user,
        token,
        isAuthenticated: !!token,
        isLoading,
        login,
        register,
        logout,
        refreshUser,
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}

export default AuthContext;

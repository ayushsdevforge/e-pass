'use client';

import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';

export default function AuthModal({ isOpen, onClose }) {
    const { login, register } = useAuth();
    const [activeTab, setActiveTab] = useState('login');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    // Form data
    const [loginData, setLoginData] = useState({ email: '', password: '' });
    const [registerData, setRegisterData] = useState({
        fullName: '',
        enrollmentNumber: '',
        email: '',
        password: '',
        confirmPassword: '',
    });

    const handleLoginSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);

        try {
            const result = await login(loginData.email, loginData.password, 'student');
            if (result.success) {
                onClose();
                setLoginData({ email: '', password: '' });
            } else {
                setError(result.message || 'Invalid credentials');
            }
        } catch (err) {
            setError(err.message || 'An error occurred');
        } finally {
            setIsLoading(false);
        }
    };

    const handleRegisterSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (registerData.password !== registerData.confirmPassword) {
            setError('Passwords do not match');
            return;
        }

        if (registerData.password.length < 6) {
            setError('Password must be at least 6 characters long');
            return;
        }

        setIsLoading(true);

        try {
            const result = await register({
                fullName: registerData.fullName,
                enrollmentNumber: registerData.enrollmentNumber,
                email: registerData.email,
                password: registerData.password,
                role: 'student',
            });

            if (result.success) {
                onClose();
                setRegisterData({
                    fullName: '',
                    enrollmentNumber: '',
                    email: '',
                    password: '',
                    confirmPassword: '',
                });
            } else {
                setError(result.message || 'Registration failed');
            }
        } catch (err) {
            setError(err.message || 'An error occurred');
        } finally {
            setIsLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm"
            onClick={(e) => e.target === e.currentTarget && onClose()}
        >
            <div className="bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl w-[90%] max-w-md p-8 relative animate-fadeIn">
                {/* Close Button */}
                <button
                    onClick={onClose}
                    className="absolute top-5 right-5 w-9 h-9 flex items-center justify-center rounded-full text-gray-500 hover:bg-gray-100 hover:text-gray-900 hover:rotate-90 transition-all"
                >
                    ×
                </button>

                {/* Tabs */}
                <div className="flex gap-6 mb-6">
                    <button
                        onClick={() => { setActiveTab('login'); setError(''); }}
                        className={`relative pb-2 font-semibold text-sm transition-colors ${activeTab === 'login' ? 'text-blue-500' : 'text-gray-500 hover:text-blue-500'
                            }`}
                    >
                        Sign In
                        <span className={`absolute bottom-0 left-0 h-0.5 bg-blue-500 transition-all ${activeTab === 'login' ? 'w-full' : 'w-0'
                            }`}></span>
                    </button>
                    <button
                        onClick={() => { setActiveTab('register'); setError(''); }}
                        className={`relative pb-2 font-semibold text-sm transition-colors ${activeTab === 'register' ? 'text-blue-500' : 'text-gray-500 hover:text-blue-500'
                            }`}
                    >
                        Create Account
                        <span className={`absolute bottom-0 left-0 h-0.5 bg-blue-500 transition-all ${activeTab === 'register' ? 'w-full' : 'w-0'
                            }`}></span>
                    </button>
                </div>

                {/* Login Form */}
                {activeTab === 'login' && (
                    <form onSubmit={handleLoginSubmit} className="space-y-5">
                        <div className="text-center mb-6">
                            <h3 className="text-xl font-bold text-gray-900">Welcome Back</h3>
                            <p className="text-gray-500 text-sm">Sign in to continue to your account</p>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Email Address</label>
                            <div className="relative">
                                <input
                                    type="email"
                                    value={loginData.email}
                                    onChange={(e) => setLoginData({ ...loginData, email: e.target.value })}
                                    placeholder="Enter your email"
                                    required
                                    className="w-full pl-11 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:border-yellow-400 focus:ring-2 focus:ring-yellow-100 outline-none transition-all"
                                />
                                <i className="fas fa-envelope absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"></i>
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Password</label>
                            <div className="relative">
                                <input
                                    type="password"
                                    value={loginData.password}
                                    onChange={(e) => setLoginData({ ...loginData, password: e.target.value })}
                                    placeholder="Enter your password"
                                    required
                                    className="w-full pl-11 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:border-yellow-400 focus:ring-2 focus:ring-yellow-100 outline-none transition-all"
                                />
                                <i className="fas fa-lock absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"></i>
                            </div>
                        </div>

                        {error && (
                            <div className="bg-red-50 text-red-600 px-4 py-3 rounded-lg text-sm border-l-4 border-red-500">
                                <i className="fas fa-exclamation-circle mr-2"></i>
                                {error}
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full py-3 bg-gradient-to-r from-yellow-400 to-yellow-500 text-black font-semibold rounded-xl shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all disabled:opacity-70 disabled:cursor-not-allowed"
                        >
                            {isLoading ? (
                                <span className="flex items-center justify-center gap-2">
                                    <i className="fas fa-spinner fa-spin"></i> Signing in...
                                </span>
                            ) : (
                                <span className="flex items-center justify-center gap-2">
                                    <i className="fas fa-sign-in-alt"></i> Sign In
                                </span>
                            )}
                        </button>

                        <p className="text-center text-gray-500 text-sm">
                            Don&apos;t have an account?{' '}
                            <button
                                type="button"
                                onClick={() => setActiveTab('register')}
                                className="text-blue-500 font-medium hover:underline"
                            >
                                Create one
                            </button>
                        </p>
                    </form>
                )}

                {/* Register Form */}
                {activeTab === 'register' && (
                    <form onSubmit={handleRegisterSubmit} className="space-y-4">
                        <div className="text-center mb-4">
                            <h3 className="text-xl font-bold text-gray-900">Create Account</h3>
                            <p className="text-gray-500 text-sm">Join our community today</p>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                            <div className="relative">
                                <input
                                    type="text"
                                    value={registerData.fullName}
                                    onChange={(e) => setRegisterData({ ...registerData, fullName: e.target.value })}
                                    placeholder="Enter your full name"
                                    required
                                    className="w-full pl-11 pr-4 py-2.5 border-2 border-gray-200 rounded-xl focus:border-yellow-400 focus:ring-2 focus:ring-yellow-100 outline-none transition-all"
                                />
                                <i className="fas fa-user absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"></i>
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Enrollment Number</label>
                            <div className="relative">
                                <input
                                    type="text"
                                    value={registerData.enrollmentNumber}
                                    onChange={(e) => setRegisterData({ ...registerData, enrollmentNumber: e.target.value })}
                                    placeholder="Enter your enrollment number"
                                    required
                                    className="w-full pl-11 pr-4 py-2.5 border-2 border-gray-200 rounded-xl focus:border-yellow-400 focus:ring-2 focus:ring-yellow-100 outline-none transition-all"
                                />
                                <i className="fas fa-id-card absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"></i>
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
                            <div className="relative">
                                <input
                                    type="email"
                                    value={registerData.email}
                                    onChange={(e) => setRegisterData({ ...registerData, email: e.target.value })}
                                    placeholder="Enter your email"
                                    required
                                    className="w-full pl-11 pr-4 py-2.5 border-2 border-gray-200 rounded-xl focus:border-yellow-400 focus:ring-2 focus:ring-yellow-100 outline-none transition-all"
                                />
                                <i className="fas fa-envelope absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"></i>
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
                            <div className="relative">
                                <input
                                    type="password"
                                    value={registerData.password}
                                    onChange={(e) => setRegisterData({ ...registerData, password: e.target.value })}
                                    placeholder="Create a password"
                                    required
                                    className="w-full pl-11 pr-4 py-2.5 border-2 border-gray-200 rounded-xl focus:border-yellow-400 focus:ring-2 focus:ring-yellow-100 outline-none transition-all"
                                />
                                <i className="fas fa-lock absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"></i>
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Confirm Password</label>
                            <div className="relative">
                                <input
                                    type="password"
                                    value={registerData.confirmPassword}
                                    onChange={(e) => setRegisterData({ ...registerData, confirmPassword: e.target.value })}
                                    placeholder="Confirm your password"
                                    required
                                    className="w-full pl-11 pr-4 py-2.5 border-2 border-gray-200 rounded-xl focus:border-yellow-400 focus:ring-2 focus:ring-yellow-100 outline-none transition-all"
                                />
                                <i className="fas fa-lock absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"></i>
                            </div>
                        </div>

                        {error && (
                            <div className="bg-red-50 text-red-600 px-4 py-3 rounded-lg text-sm border-l-4 border-red-500">
                                <i className="fas fa-exclamation-circle mr-2"></i>
                                {error}
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full py-3 bg-gradient-to-r from-yellow-400 to-yellow-500 text-black font-semibold rounded-xl shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all disabled:opacity-70 disabled:cursor-not-allowed"
                        >
                            {isLoading ? (
                                <span className="flex items-center justify-center gap-2">
                                    <i className="fas fa-spinner fa-spin"></i> Creating account...
                                </span>
                            ) : (
                                <span className="flex items-center justify-center gap-2">
                                    <i className="fas fa-user-plus"></i> Create Account
                                </span>
                            )}
                        </button>

                        <p className="text-center text-gray-500 text-sm">
                            Already have an account?{' '}
                            <button
                                type="button"
                                onClick={() => setActiveTab('login')}
                                className="text-blue-500 font-medium hover:underline"
                            >
                                Sign in
                            </button>
                        </p>
                    </form>
                )}
            </div>
        </div>
    );
}

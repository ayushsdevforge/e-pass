'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { tgAPI, authAPI } from '@/lib/api';
import socketClient from '@/lib/socket';

export default function TgDashboard() {
    const router = useRouter();
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [isLoginModalOpen, setIsLoginModalOpen] = useState(true);
    const [requests, setRequests] = useState([]);
    const [hods, setHods] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [loginData, setLoginData] = useState({ email: '', password: '' });
    const [loginError, setLoginError] = useState('');
    const [notification, setNotification] = useState(null);
    const [selectedHOD, setSelectedHOD] = useState('');
    const [autoRefresh, setAutoRefresh] = useState(true);

    // Change Password Modal State
    const [isChangePasswordModalOpen, setIsChangePasswordModalOpen] = useState(false);
    const [passwordData, setPasswordData] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
    });
    const [passwordError, setPasswordError] = useState('');
    const [passwordSuccess, setPasswordSuccess] = useState('');

    useEffect(() => {
        const token = localStorage.getItem('token');
        const user = localStorage.getItem('user');
        if (token && user) {
            try {
                const userData = JSON.parse(user);
                if (userData.role === 'tg') {
                    setIsAuthenticated(true);
                    setIsLoginModalOpen(false);
                    fetchRequests();
                    fetchHODs();
                    socketClient.initialize(token);
                }
            } catch (e) {
                console.error('Error parsing user data:', e);
            }
        }
    }, []);

    // Auto refresh
    useEffect(() => {
        if (!isAuthenticated || !autoRefresh) return;

        const interval = setInterval(() => {
            fetchRequests();
        }, 30000);

        return () => clearInterval(interval);
    }, [isAuthenticated, autoRefresh]);

    // Real-time updates
    useEffect(() => {
        if (!isAuthenticated) return;

        const handleStatusUpdate = () => {
            fetchRequests();
        };

        socketClient.onRequestStatusUpdate(handleStatusUpdate);

        return () => {
            socketClient.offRequestStatusUpdate(handleStatusUpdate);
        };
    }, [isAuthenticated]);

    const fetchRequests = async () => {
        try {
            setIsLoading(true);
            const response = await tgAPI.getRequests();
            if (response.success) {
                setRequests(response.requests || []);
            }
        } catch (error) {
            console.error('Error fetching requests:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const fetchHODs = async () => {
        try {
            const response = await tgAPI.getHODs();
            if (response.success) {
                setHods(response.hods || []);
                if (response.hods?.length > 0) {
                    setSelectedHOD(response.hods[0]._id);
                }
            }
        } catch (error) {
            console.error('Error fetching HODs:', error);
        }
    };

    const handleLogin = async (e) => {
        e.preventDefault();
        setLoginError('');
        setIsLoading(true);

        try {
            const response = await tgAPI.login(loginData.email, loginData.password);
            if (response.success) {
                localStorage.setItem('token', response.token);
                localStorage.setItem('user', JSON.stringify(response.user));
                setIsAuthenticated(true);
                setIsLoginModalOpen(false);
                fetchRequests();
                fetchHODs();
                socketClient.initialize(response.token);
            } else {
                setLoginError(response.message || 'Invalid credentials');
            }
        } catch (error) {
            setLoginError(error.message || 'Login failed');
        } finally {
            setIsLoading(false);
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        socketClient.disconnect();
        setIsAuthenticated(false);
        setIsLoginModalOpen(true);
    };

    const handleForward = async (requestId) => {
        if (!selectedHOD) {
            showNotification('Please select an HOD first', 'error');
            return;
        }

        try {
            setIsLoading(true);
            const response = await tgAPI.forwardRequest(requestId, selectedHOD);
            if (response.success) {
                showNotification('Request forwarded to HOD!', 'success');
                fetchRequests();
            }
        } catch (error) {
            showNotification(error.message || 'Failed to forward request', 'error');
        } finally {
            setIsLoading(false);
        }
    };

    const handleChangePassword = async (e) => {
        e.preventDefault();
        setPasswordError('');
        setPasswordSuccess('');

        if (passwordData.newPassword !== passwordData.confirmPassword) {
            setPasswordError('New passwords do not match');
            return;
        }

        if (passwordData.newPassword.length < 6) {
            setPasswordError('Password must be at least 6 characters');
            return;
        }

        try {
            const response = await authAPI.changePassword(
                passwordData.currentPassword,
                passwordData.newPassword
            );
            if (response.success) {
                setPasswordSuccess('Password changed successfully!');
                setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
                setTimeout(() => setIsChangePasswordModalOpen(false), 2000);
            } else {
                setPasswordError(response.message || 'Failed to change password');
            }
        } catch (error) {
            setPasswordError(error.message || 'Failed to change password');
        }
    };

    const showNotification = (message, type = 'success') => {
        setNotification({ message, type });
        setTimeout(() => setNotification(null), 4000);
    };

    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        return new Date(dateString).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'approved': return 'bg-green-100 text-green-800';
            case 'rejected': return 'bg-red-100 text-red-800';
            case 'forwarded': return 'bg-blue-100 text-blue-800';
            default: return 'bg-yellow-100 text-yellow-800';
        }
    };

    // Logo Component
    const Logo = () => (
        <svg width="160" height="40" viewBox="0 0 160 40" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect x="8" y="8" width="14" height="24" rx="4" fill="#111111" />
            <rect x="22" y="8" width="20" height="24" rx="4" fill="#FFD700" />
            <g fill="#111111">
                <path d="M46 11H62V16H53V19H60V23H53V26H62V31H46V11Z" />
                <rect x="63" y="20" width="9" height="3" />
                <path d="M73 11H86C88.7614 11 91 13.2386 91 16V18C91 20.7614 88.7614 23 86 23H79V31H73V11Z" />
                <path d="M80 18H85C85.5523 18 86 17.5523 86 17V16C86 15.4477 85.5523 15 85 15H80V18Z" fill="white" />
                <path d="M92 31L97 11H106L111 31H105L104 26H99L98 31H92Z" />
                <path d="M100 22H103L101.5 16L100 22Z" fill="white" />
            </g>
        </svg>
    );

    return (
        <div className="min-h-screen bg-gray-100">
            {/* Navbar */}
            <nav className="bg-white shadow-md fixed top-0 left-0 right-0 z-50">
                <div className="max-w-6xl mx-auto px-5 flex justify-between items-center h-16">
                    <Logo />
                    <div className="flex items-center gap-4">
                        <a href="/" className="text-gray-700 hover:text-gray-900 font-medium">Home</a>
                        {isAuthenticated && (
                            <>
                                <button
                                    onClick={() => setIsChangePasswordModalOpen(true)}
                                    className="flex items-center gap-2 px-4 py-2 border-2 border-gray-300 text-gray-700 rounded-full font-semibold text-sm hover:bg-gray-100 transition-all"
                                >
                                    <i className="fas fa-key"></i>
                                    Change Password
                                </button>
                                <button
                                    onClick={handleLogout}
                                    className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-yellow-400 to-yellow-500 text-black rounded-full font-semibold text-sm hover:shadow-lg transition-all"
                                >
                                    <i className="fas fa-sign-out-alt"></i>
                                    Log Out
                                </button>
                            </>
                        )}
                    </div>
                </div>
            </nav>

            {/* Hero Section (if not authenticated) */}
            {!isAuthenticated && (
                <section className="hero-gradient min-h-screen flex items-center justify-center pt-16">
                    <div className="hero-content text-center text-white animate-fadeInUp">
                        <h1 className="text-4xl md:text-5xl font-bold mb-4">TG Dashboard</h1>
                        <p className="text-lg text-white/80 mb-8">Please Login to access the TG dashboard Content</p>
                        <button
                            onClick={() => setIsLoginModalOpen(true)}
                            className="px-6 py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-full font-semibold hover:shadow-xl transition-all"
                        >
                            Sign In
                        </button>
                    </div>
                </section>
            )}

            {/* Main Content */}
            {isAuthenticated && (
                <main className="pt-24 pb-12 px-5">
                    <div className="max-w-6xl mx-auto">
                        {/* Dashboard Header */}
                        <div className="flex flex-wrap justify-between items-start gap-4 mb-8">
                            <h1 className="text-3xl font-bold text-gray-900">Gatepass Requests</h1>

                            {/* HOD Selection */}
                            <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-lg shadow-sm">
                                <label className="text-sm text-gray-600">Select HOD:</label>
                                <select
                                    value={selectedHOD}
                                    onChange={(e) => setSelectedHOD(e.target.value)}
                                    className="px-3 py-1 border border-gray-300 rounded-lg focus:border-yellow-400 outline-none"
                                >
                                    {hods.length === 0 ? (
                                        <option>Loading HODs...</option>
                                    ) : (
                                        hods.map((hod) => (
                                            <option key={hod._id} value={hod._id}>
                                                {hod.fullName}
                                            </option>
                                        ))
                                    )}
                                </select>
                            </div>
                        </div>

                        {/* Controls */}
                        <div className="flex flex-wrap gap-3 mb-6">
                            <button
                                onClick={fetchRequests}
                                className="flex items-center gap-2 px-4 py-2 bg-gray-600 text-white rounded-lg font-medium hover:bg-gray-700 transition-colors"
                            >
                                <i className="fas fa-sync-alt"></i>
                                Refresh
                            </button>

                            <label className="flex items-center gap-2 px-4 py-2 bg-white rounded-lg shadow-sm cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={autoRefresh}
                                    onChange={(e) => setAutoRefresh(e.target.checked)}
                                    className="w-4 h-4 text-yellow-500"
                                />
                                <span className="text-sm text-gray-700">
                                    <i className="fas fa-sync-alt mr-1"></i>
                                    Auto Refresh
                                </span>
                            </label>
                        </div>

                        {/* Requests Table */}
                        <div className="dashboard-section">
                            <div className="overflow-x-auto rounded-xl border border-gray-200 max-h-[500px] overflow-y-auto">
                                <table className="admin-table">
                                    <thead className="sticky top-0">
                                        <tr>
                                            <th>Student</th>
                                            <th>Enrollment</th>
                                            <th>Ticket ID</th>
                                            <th>Reason</th>
                                            <th>Status</th>
                                            <th>Action</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {isLoading ? (
                                            <tr>
                                                <td colSpan="6" className="text-center py-8">
                                                    <div className="spinner mx-auto"></div>
                                                </td>
                                            </tr>
                                        ) : requests.length === 0 ? (
                                            <tr>
                                                <td colSpan="6" className="text-center py-12">
                                                    <div className="text-center">
                                                        <i className="fas fa-ticket-alt text-5xl text-gray-300 mb-4"></i>
                                                        <h3 className="text-lg font-semibold text-gray-700 mb-2">No Active Requests</h3>
                                                        <p className="text-gray-500">New requests will appear here when submitted.</p>
                                                    </div>
                                                </td>
                                            </tr>
                                        ) : (
                                            requests.map((request) => (
                                                <tr key={request._id}>
                                                    <td className="font-medium text-gray-900">{request.student?.fullName}</td>
                                                    <td className="text-gray-600 font-mono">{request.student?.enrollmentNumber}</td>
                                                    <td className="text-gray-500 font-mono text-sm">{request.ticketId || 'N/A'}</td>
                                                    <td className="text-gray-600 max-w-xs truncate">{request.reason}</td>
                                                    <td>
                                                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(request.status)}`}>
                                                            {request.status?.charAt(0).toUpperCase() + request.status?.slice(1)}
                                                        </span>
                                                    </td>
                                                    <td>
                                                        {request.status === 'pending' ? (
                                                            <button
                                                                onClick={() => handleForward(request._id)}
                                                                disabled={isLoading}
                                                                className="flex items-center gap-1 px-4 py-2 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg text-sm font-medium hover:shadow-lg transition-all disabled:opacity-70"
                                                            >
                                                                <i className="fas fa-paper-plane"></i>
                                                                Forward
                                                            </button>
                                                        ) : (
                                                            <span className="text-gray-400 text-sm">
                                                                {request.status === 'forwarded' && 'Sent to HOD'}
                                                                {request.status === 'approved' && 'Approved'}
                                                                {request.status === 'rejected' && 'Rejected'}
                                                            </span>
                                                        )}
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </main>
            )}

            {/* Login Modal */}
            {isLoginModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
                    <div className="bg-white rounded-3xl shadow-2xl w-[90%] max-w-md p-8 relative animate-fadeIn">
                        <button
                            onClick={() => router.push('/')}
                            className="absolute top-5 right-5 w-9 h-9 flex items-center justify-center rounded-full text-gray-500 hover:bg-gray-100 transition-all"
                        >
                            ×
                        </button>

                        <form onSubmit={handleLogin} className="space-y-5">
                            <div className="text-center mb-6">
                                <h3 className="text-xl font-bold text-gray-900">TG Login</h3>
                                <p className="text-gray-500 text-sm">Sign in to access your dashboard</p>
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
                                        className="w-full pl-11 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:border-yellow-400 outline-none transition-all"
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
                                        className="w-full pl-11 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:border-yellow-400 outline-none transition-all"
                                    />
                                    <i className="fas fa-lock absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"></i>
                                </div>
                            </div>

                            {loginError && (
                                <div className="bg-red-50 text-red-600 px-4 py-3 rounded-lg text-sm border-l-4 border-red-500">
                                    {loginError}
                                </div>
                            )}

                            <button
                                type="submit"
                                disabled={isLoading}
                                className="w-full py-3 bg-gradient-to-r from-yellow-400 to-yellow-500 text-black font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all disabled:opacity-70"
                            >
                                {isLoading ? 'Signing in...' : 'Sign In'}
                            </button>
                        </form>
                    </div>
                </div>
            )}

            {/* Change Password Modal */}
            {isChangePasswordModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
                    <div className="bg-white rounded-3xl shadow-2xl w-[90%] max-w-md p-8 relative animate-fadeIn">
                        <button
                            onClick={() => setIsChangePasswordModalOpen(false)}
                            className="absolute top-5 right-5 w-9 h-9 flex items-center justify-center rounded-full text-gray-500 hover:bg-gray-100 transition-all"
                        >
                            ×
                        </button>

                        <form onSubmit={handleChangePassword} className="space-y-5">
                            <h2 className="text-xl font-bold text-gray-900 text-center">Change Password</h2>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Current Password</label>
                                <input
                                    type="password"
                                    value={passwordData.currentPassword}
                                    onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
                                    required
                                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-yellow-400 outline-none"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">New Password</label>
                                <input
                                    type="password"
                                    value={passwordData.newPassword}
                                    onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                                    required
                                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-yellow-400 outline-none"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Confirm New Password</label>
                                <input
                                    type="password"
                                    value={passwordData.confirmPassword}
                                    onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                                    required
                                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-yellow-400 outline-none"
                                />
                            </div>

                            {passwordError && (
                                <div className="bg-red-50 text-red-600 px-4 py-3 rounded-lg text-sm border-l-4 border-red-500">
                                    {passwordError}
                                </div>
                            )}

                            {passwordSuccess && (
                                <div className="bg-green-50 text-green-600 px-4 py-3 rounded-lg text-sm border-l-4 border-green-500">
                                    {passwordSuccess}
                                </div>
                            )}

                            <button
                                type="submit"
                                className="w-full py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all"
                            >
                                Change Password
                            </button>
                        </form>
                    </div>
                </div>
            )}

            {/* Notification Toast */}
            {notification && (
                <div className={`toast toast-${notification.type}`}>
                    <i className={`fas ${notification.type === 'success' ? 'fa-check-circle' :
                            notification.type === 'error' ? 'fa-exclamation-circle' :
                                'fa-info-circle'
                        } mr-2`}></i>
                    {notification.message}
                </div>
            )}
        </div>
    );
}

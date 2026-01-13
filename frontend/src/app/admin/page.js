'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { adminAPI } from '@/lib/api';

export default function AdminDashboard() {
    const router = useRouter();
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [isLoginModalOpen, setIsLoginModalOpen] = useState(true);
    const [users, setUsers] = useState([]);
    const [stats, setStats] = useState({ totalHODs: 0, totalTGs: 0, totalStudents: 0 });
    const [roleFilter, setRoleFilter] = useState('all');
    const [isLoading, setIsLoading] = useState(false);
    const [loginData, setLoginData] = useState({ email: '', password: '' });
    const [loginError, setLoginError] = useState('');

    // Add/Edit User Modal State
    const [isAddUserModalOpen, setIsAddUserModalOpen] = useState(false);
    const [isEditUserModalOpen, setIsEditUserModalOpen] = useState(false);
    const [editingUser, setEditingUser] = useState(null);
    const [userFormData, setUserFormData] = useState({
        fullName: '',
        email: '',
        password: '',
        role: '',
        status: 'active',
    });
    const [formError, setFormError] = useState('');

    // Check if already logged in
    useEffect(() => {
        const token = localStorage.getItem('token');
        const user = localStorage.getItem('user');
        if (token && user) {
            try {
                const userData = JSON.parse(user);
                if (userData.role === 'admin') {
                    setIsAuthenticated(true);
                    setIsLoginModalOpen(false);
                    fetchUsers();
                }
            } catch (e) {
                console.error('Error parsing user data:', e);
            }
        }
    }, []);

    const fetchUsers = async () => {
        try {
            setIsLoading(true);
            const response = await adminAPI.getUsers();
            if (response.success) {
                setUsers(response.users || []);
                calculateStats(response.users || []);
            }
        } catch (error) {
            console.error('Error fetching users:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const calculateStats = (usersList) => {
        const totalHODs = usersList.filter(u => u.role === 'hod').length;
        const totalTGs = usersList.filter(u => u.role === 'tg').length;
        const totalStudents = usersList.filter(u => u.role === 'student').length;
        setStats({ totalHODs, totalTGs, totalStudents });
    };

    const handleLogin = async (e) => {
        e.preventDefault();
        setLoginError('');
        setIsLoading(true);

        try {
            const response = await adminAPI.login(loginData.email, loginData.password);
            if (response.success) {
                localStorage.setItem('token', response.token);
                localStorage.setItem('user', JSON.stringify(response.user));
                setIsAuthenticated(true);
                setIsLoginModalOpen(false);
                fetchUsers();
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
        setIsAuthenticated(false);
        setIsLoginModalOpen(true);
        router.push('/admin');
    };

    const handleAddUser = async (e) => {
        e.preventDefault();
        setFormError('');
        setIsLoading(true);

        try {
            const response = await adminAPI.addUser(userFormData);
            if (response.success) {
                setIsAddUserModalOpen(false);
                setUserFormData({ fullName: '', email: '', password: '', role: '', status: 'active' });
                fetchUsers();
            } else {
                setFormError(response.message || 'Failed to add user');
            }
        } catch (error) {
            setFormError(error.message || 'Failed to add user');
        } finally {
            setIsLoading(false);
        }
    };

    const handleEditUser = async (e) => {
        e.preventDefault();
        setFormError('');
        setIsLoading(true);

        try {
            const response = await adminAPI.updateUser(editingUser._id, userFormData);
            if (response.success) {
                setIsEditUserModalOpen(false);
                setEditingUser(null);
                setUserFormData({ fullName: '', email: '', password: '', role: '', status: 'active' });
                fetchUsers();
            } else {
                setFormError(response.message || 'Failed to update user');
            }
        } catch (error) {
            setFormError(error.message || 'Failed to update user');
        } finally {
            setIsLoading(false);
        }
    };

    const handleDeleteUser = async (userId) => {
        if (!confirm('Are you sure you want to delete this user?')) return;

        try {
            const response = await adminAPI.deleteUser(userId);
            if (response.success) {
                fetchUsers();
            }
        } catch (error) {
            console.error('Error deleting user:', error);
        }
    };

    const openEditModal = (user) => {
        setEditingUser(user);
        setUserFormData({
            fullName: user.fullName,
            email: user.email,
            password: '',
            role: user.role,
            status: user.status,
        });
        setIsEditUserModalOpen(true);
    };

    const filteredUsers = roleFilter === 'all'
        ? users
        : users.filter(u => u.role === roleFilter);

    // Logo Component
    const Logo = () => (
        <svg width="140" height="40" viewBox="0 0 140 40" fill="none" xmlns="http://www.w3.org/2000/svg">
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
                        {isAuthenticated ? (
                            <button
                                onClick={handleLogout}
                                className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-yellow-400 to-yellow-500 text-black rounded-full font-semibold text-sm hover:shadow-lg transition-all"
                            >
                                <i className="fas fa-sign-out-alt"></i>
                                Log Out
                            </button>
                        ) : (
                            <button
                                onClick={() => setIsLoginModalOpen(true)}
                                className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-full font-semibold text-sm hover:shadow-lg transition-all"
                            >
                                <i className="fas fa-user"></i>
                                Sign In
                            </button>
                        )}
                    </div>
                </div>
            </nav>

            {/* Main Content */}
            {isAuthenticated && (
                <main className="pt-24 pb-12 px-5">
                    <div className="max-w-6xl mx-auto">
                        {/* Dashboard Header */}
                        <div className="mb-8">
                            <h1 className="text-3xl font-bold text-gray-900 mb-6">Admin Dashboard</h1>

                            {/* Stats Cards */}
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                <div className="stat-card bg-white rounded-xl p-6 shadow-md flex items-center gap-4 transition-all">
                                    <div className="w-14 h-14 rounded-full bg-blue-100 flex items-center justify-center">
                                        <i className="fas fa-user-tie text-2xl text-blue-600"></i>
                                    </div>
                                    <div>
                                        <h3 className="text-gray-500 text-sm font-medium">Total HODs</h3>
                                        <p className="text-3xl font-bold text-gray-900">{stats.totalHODs}</p>
                                    </div>
                                </div>

                                <div className="stat-card bg-white rounded-xl p-6 shadow-md flex items-center gap-4 transition-all">
                                    <div className="w-14 h-14 rounded-full bg-green-100 flex items-center justify-center">
                                        <i className="fas fa-chalkboard-teacher text-2xl text-green-600"></i>
                                    </div>
                                    <div>
                                        <h3 className="text-gray-500 text-sm font-medium">Total TGs</h3>
                                        <p className="text-3xl font-bold text-gray-900">{stats.totalTGs}</p>
                                    </div>
                                </div>

                                <div className="stat-card bg-white rounded-xl p-6 shadow-md flex items-center gap-4 transition-all">
                                    <div className="w-14 h-14 rounded-full bg-purple-100 flex items-center justify-center">
                                        <i className="fas fa-user-graduate text-2xl text-purple-600"></i>
                                    </div>
                                    <div>
                                        <h3 className="text-gray-500 text-sm font-medium">Total Students</h3>
                                        <p className="text-3xl font-bold text-gray-900">{stats.totalStudents}</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* User Management Section */}
                        <div className="dashboard-section">
                            <div className="flex flex-wrap justify-between items-center gap-4 mb-6">
                                <h2 className="text-xl font-bold text-gray-900">User Management</h2>
                                <div className="flex flex-wrap items-center gap-4">
                                    <div className="flex items-center gap-2">
                                        <label className="text-sm text-gray-600">Filter by Role:</label>
                                        <select
                                            value={roleFilter}
                                            onChange={(e) => setRoleFilter(e.target.value)}
                                            className="px-3 py-2 border border-gray-300 rounded-lg focus:border-yellow-400 outline-none"
                                        >
                                            <option value="all">All Users</option>
                                            <option value="hod">HODs</option>
                                            <option value="tg">TGs</option>
                                            <option value="student">Students</option>
                                        </select>
                                    </div>
                                    <button
                                        onClick={() => setIsAddUserModalOpen(true)}
                                        className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg font-semibold text-sm hover:shadow-lg transition-all"
                                    >
                                        <i className="fas fa-user-plus"></i>
                                        Add User
                                    </button>
                                </div>
                            </div>

                            {/* Users Table */}
                            <div className="overflow-x-auto rounded-xl border border-gray-200">
                                <table className="admin-table">
                                    <thead>
                                        <tr>
                                            <th>Name</th>
                                            <th>Email</th>
                                            <th>Role</th>
                                            <th>Status</th>
                                            <th>Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {isLoading ? (
                                            <tr>
                                                <td colSpan="5" className="text-center py-8">
                                                    <div className="spinner mx-auto"></div>
                                                </td>
                                            </tr>
                                        ) : filteredUsers.length === 0 ? (
                                            <tr>
                                                <td colSpan="5" className="text-center py-8 text-gray-500">
                                                    No users found
                                                </td>
                                            </tr>
                                        ) : (
                                            filteredUsers.map((user) => (
                                                <tr key={user._id}>
                                                    <td className="font-medium text-gray-900">{user.fullName}</td>
                                                    <td className="text-gray-600">{user.email}</td>
                                                    <td>
                                                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${user.role === 'hod' ? 'bg-blue-100 text-blue-800' :
                                                                user.role === 'tg' ? 'bg-green-100 text-green-800' :
                                                                    user.role === 'admin' ? 'bg-red-100 text-red-800' :
                                                                        'bg-purple-100 text-purple-800'
                                                            }`}>
                                                            {user.role?.toUpperCase()}
                                                        </span>
                                                    </td>
                                                    <td>
                                                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${user.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                                                            }`}>
                                                            {user.status?.charAt(0).toUpperCase() + user.status?.slice(1)}
                                                        </span>
                                                    </td>
                                                    <td>
                                                        <div className="flex gap-2">
                                                            <button
                                                                onClick={() => openEditModal(user)}
                                                                className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                                                title="Edit"
                                                            >
                                                                <i className="fas fa-edit"></i>
                                                            </button>
                                                            {user.role !== 'admin' && (
                                                                <button
                                                                    onClick={() => handleDeleteUser(user._id)}
                                                                    className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                                                    title="Delete"
                                                                >
                                                                    <i className="fas fa-trash"></i>
                                                                </button>
                                                            )}
                                                        </div>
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
                                <h3 className="text-xl font-bold text-gray-900">Admin Dashboard</h3>
                                <p className="text-gray-500 text-sm">Sign in to access administrative controls</p>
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

            {/* Add User Modal */}
            {isAddUserModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
                    <div className="bg-white rounded-3xl shadow-2xl w-[90%] max-w-md p-8 relative animate-fadeIn">
                        <button
                            onClick={() => setIsAddUserModalOpen(false)}
                            className="absolute top-5 right-5 w-9 h-9 flex items-center justify-center rounded-full text-gray-500 hover:bg-gray-100 transition-all"
                        >
                            ×
                        </button>

                        <form onSubmit={handleAddUser} className="space-y-4">
                            <h2 className="text-xl font-bold text-gray-900 text-center mb-4">Add New User</h2>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                                <input
                                    type="text"
                                    value={userFormData.fullName}
                                    onChange={(e) => setUserFormData({ ...userFormData, fullName: e.target.value })}
                                    required
                                    className="w-full px-4 py-2.5 border-2 border-gray-200 rounded-xl focus:border-yellow-400 outline-none"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                                <input
                                    type="email"
                                    value={userFormData.email}
                                    onChange={(e) => setUserFormData({ ...userFormData, email: e.target.value })}
                                    required
                                    className="w-full px-4 py-2.5 border-2 border-gray-200 rounded-xl focus:border-yellow-400 outline-none"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Role</label>
                                <select
                                    value={userFormData.role}
                                    onChange={(e) => setUserFormData({ ...userFormData, role: e.target.value })}
                                    required
                                    className="w-full px-4 py-2.5 border-2 border-gray-200 rounded-xl focus:border-yellow-400 outline-none"
                                >
                                    <option value="">Select Role</option>
                                    <option value="student">Student</option>
                                    <option value="tg">TG</option>
                                    <option value="hod">HOD</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
                                <input
                                    type="password"
                                    value={userFormData.password}
                                    onChange={(e) => setUserFormData({ ...userFormData, password: e.target.value })}
                                    required
                                    className="w-full px-4 py-2.5 border-2 border-gray-200 rounded-xl focus:border-yellow-400 outline-none"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                                <select
                                    value={userFormData.status}
                                    onChange={(e) => setUserFormData({ ...userFormData, status: e.target.value })}
                                    className="w-full px-4 py-2.5 border-2 border-gray-200 rounded-xl focus:border-yellow-400 outline-none"
                                >
                                    <option value="active">Active</option>
                                    <option value="inactive">Inactive</option>
                                </select>
                            </div>

                            {formError && (
                                <div className="bg-red-50 text-red-600 px-4 py-3 rounded-lg text-sm border-l-4 border-red-500">
                                    {formError}
                                </div>
                            )}

                            <button
                                type="submit"
                                disabled={isLoading}
                                className="w-full py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all disabled:opacity-70"
                            >
                                {isLoading ? 'Adding...' : 'Add User'}
                            </button>
                        </form>
                    </div>
                </div>
            )}

            {/* Edit User Modal */}
            {isEditUserModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
                    <div className="bg-white rounded-3xl shadow-2xl w-[90%] max-w-md p-8 relative animate-fadeIn">
                        <button
                            onClick={() => { setIsEditUserModalOpen(false); setEditingUser(null); }}
                            className="absolute top-5 right-5 w-9 h-9 flex items-center justify-center rounded-full text-gray-500 hover:bg-gray-100 transition-all"
                        >
                            ×
                        </button>

                        <form onSubmit={handleEditUser} className="space-y-4">
                            <h2 className="text-xl font-bold text-gray-900 text-center mb-4">Edit User</h2>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                                <input
                                    type="text"
                                    value={userFormData.fullName}
                                    onChange={(e) => setUserFormData({ ...userFormData, fullName: e.target.value })}
                                    required
                                    className="w-full px-4 py-2.5 border-2 border-gray-200 rounded-xl focus:border-yellow-400 outline-none"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                                <input
                                    type="email"
                                    value={userFormData.email}
                                    onChange={(e) => setUserFormData({ ...userFormData, email: e.target.value })}
                                    required
                                    className="w-full px-4 py-2.5 border-2 border-gray-200 rounded-xl focus:border-yellow-400 outline-none"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Role</label>
                                <select
                                    value={userFormData.role}
                                    onChange={(e) => setUserFormData({ ...userFormData, role: e.target.value })}
                                    required
                                    className="w-full px-4 py-2.5 border-2 border-gray-200 rounded-xl focus:border-yellow-400 outline-none"
                                >
                                    <option value="student">Student</option>
                                    <option value="tg">TG</option>
                                    <option value="hod">HOD</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">New Password (optional)</label>
                                <input
                                    type="password"
                                    value={userFormData.password}
                                    onChange={(e) => setUserFormData({ ...userFormData, password: e.target.value })}
                                    placeholder="Leave blank to keep current password"
                                    className="w-full px-4 py-2.5 border-2 border-gray-200 rounded-xl focus:border-yellow-400 outline-none"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                                <select
                                    value={userFormData.status}
                                    onChange={(e) => setUserFormData({ ...userFormData, status: e.target.value })}
                                    className="w-full px-4 py-2.5 border-2 border-gray-200 rounded-xl focus:border-yellow-400 outline-none"
                                >
                                    <option value="active">Active</option>
                                    <option value="inactive">Inactive</option>
                                </select>
                            </div>

                            {formError && (
                                <div className="bg-red-50 text-red-600 px-4 py-3 rounded-lg text-sm border-l-4 border-red-500">
                                    {formError}
                                </div>
                            )}

                            <button
                                type="submit"
                                disabled={isLoading}
                                className="w-full py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all disabled:opacity-70"
                            >
                                {isLoading ? 'Saving...' : 'Save Changes'}
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

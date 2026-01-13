'use client';

import { useState, useEffect, useCallback } from 'react';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import AuthModal from '@/components/auth/AuthModal';
import GatepassModal from '@/components/gatepass/GatepassModal';
import RequestsModal from '@/components/gatepass/RequestsModal';
import { useAuth } from '@/contexts/AuthContext';
import socketClient from '@/lib/socket';

export default function Home() {
    const { user, isAuthenticated, isLoading } = useAuth();
    const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
    const [isGatepassModalOpen, setIsGatepassModalOpen] = useState(false);
    const [isRequestsModalOpen, setIsRequestsModalOpen] = useState(false);
    const [notification, setNotification] = useState(null);

    useEffect(() => {
        if (!isAuthenticated) return;

        const handleStatusUpdate = (data) => {
            showNotification(`Request status updated to: ${data.status}`, 'info');
        };

        socketClient.onRequestStatusUpdate(handleStatusUpdate);

        return () => {
            socketClient.offRequestStatusUpdate(handleStatusUpdate);
        };
    }, [isAuthenticated]);

    const showNotification = (message, type = 'success') => {
        setNotification({ message, type });
        setTimeout(() => setNotification(null), 4000);
    };

    const handleSignInClick = () => {
        setIsAuthModalOpen(true);
    };

    const handleMyRequestsClick = useCallback(() => {
        if (!isAuthenticated) {
            showNotification('Please log in to view your requests', 'error');
            setIsAuthModalOpen(true);
            return;
        }
        setIsRequestsModalOpen(true);
    }, [isAuthenticated]);

    const handleRequestGatepass = () => {
        if (!isAuthenticated) {
            showNotification('Please log in to request a gatepass', 'error');
            setIsAuthModalOpen(true);
            return;
        }
        setIsGatepassModalOpen(true);
    };

    const handleGatepassSuccess = () => {
        showNotification('Gatepass request submitted successfully!', 'success');
    };

    const howItWorksSteps = [
        {
            step: 1,
            icon: 'fa-user-plus',
            title: 'Register & Login',
            description: 'Create your student account and login to access the system.',
        },
        {
            step: 2,
            icon: 'fa-file-alt',
            title: 'Submit Request',
            description: 'Fill the form with your reason and select your TG.',
        },
        {
            step: 3,
            icon: 'fa-paper-plane',
            title: 'TG Review',
            description: 'Your TG reviews and forwards to HOD for approval.',
        },
        {
            step: 4,
            icon: 'fa-check-circle',
            title: 'Get Approved',
            description: 'HOD approves and you receive a unique gatepass token.',
        },
    ];

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-900">
                <div className="text-center">
                    <div className="spinner mx-auto mb-4"></div>
                    <p className="text-white text-lg">Loading...</p>
                </div>
            </div>
        );
    }

    return (
        <>
            <Navbar
                onSignInClick={handleSignInClick}
                onMyRequestsClick={handleMyRequestsClick}
            />

            {/* Hero Section - Dark Theme */}
            <section className="bg-gray-900 min-h-screen flex items-center justify-center pt-16">
                <div className="max-w-3xl mx-auto px-5 text-center">
                    <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-6 leading-tight">
                        A powerful solution to request a gatepass.
                    </h1>

                    <p className="text-lg md:text-xl text-gray-400 mb-10 leading-relaxed max-w-2xl mx-auto">
                        Organize, collaborate, and track gatepass requests easily with our streamlined platform.
                    </p>

                    <div className="flex flex-wrap gap-4 justify-center">
                        <button
                            onClick={handleMyRequestsClick}
                            className="flex items-center gap-2 px-6 py-3 bg-white/10 border border-white/20 text-white rounded-lg font-medium hover:bg-white/20 transition-colors"
                        >
                            <i className="fas fa-ticket-alt"></i>
                            My Requests
                        </button>

                        <button
                            onClick={handleRequestGatepass}
                            className="flex items-center gap-2 px-6 py-3 bg-yellow-500 text-black rounded-lg font-semibold hover:bg-yellow-400 transition-colors"
                        >
                            <i className="fas fa-door-open"></i>
                            Request Gatepass
                        </button>
                    </div>

                    {isAuthenticated && user && (
                        <div className="mt-10 p-4 bg-white/5 border border-white/10 rounded-xl inline-block">
                            <p className="text-gray-300">
                                Welcome, <span className="font-semibold text-yellow-400">{user.fullName || user.name}</span>
                                {user.enrollmentNumber && (
                                    <span className="text-gray-500 ml-2">({user.enrollmentNumber})</span>
                                )}
                            </p>
                        </div>
                    )}
                </div>
            </section>

            {/* How It Works Section - Dark Theme */}
            <section className="py-20 bg-gray-800">
                <div className="max-w-5xl mx-auto px-5">
                    <div className="text-center mb-14">
                        <h2 className="text-3xl font-bold text-white mb-3">
                            How It Works
                        </h2>
                        <p className="text-gray-400 max-w-xl mx-auto">
                            Simple steps to get your gatepass approved
                        </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                        {howItWorksSteps.map((item) => (
                            <div
                                key={item.step}
                                className="bg-gray-900 rounded-xl p-6 border border-gray-700"
                            >
                                <div className="flex items-center gap-3 mb-4">
                                    <div className="w-10 h-10 rounded-lg bg-yellow-500/20 flex items-center justify-center">
                                        <i className={`fas ${item.icon} text-yellow-400`}></i>
                                    </div>
                                    <span className="text-gray-500 text-sm font-medium">Step {item.step}</span>
                                </div>
                                <h3 className="text-lg font-semibold text-white mb-2">{item.title}</h3>
                                <p className="text-gray-400 text-sm leading-relaxed">{item.description}</p>
                            </div>
                        ))}
                    </div>

                    <div className="text-center mt-12">
                        <button
                            onClick={handleRequestGatepass}
                            className="inline-flex items-center gap-2 px-6 py-3 bg-yellow-500 text-black rounded-lg font-semibold hover:bg-yellow-400 transition-colors"
                        >
                            Get Started
                            <i className="fas fa-arrow-right"></i>
                        </button>
                    </div>
                </div>
            </section>

            {/* Features Section - Dark Theme */}
            <section className="py-20 bg-gray-900 border-t border-gray-800">
                <div className="max-w-5xl mx-auto px-5">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        <div className="text-center">
                            <div className="w-12 h-12 mx-auto mb-4 rounded-lg bg-blue-500/20 flex items-center justify-center">
                                <i className="fas fa-bolt text-blue-400"></i>
                            </div>
                            <h3 className="text-lg font-semibold text-white mb-2">Fast Processing</h3>
                            <p className="text-gray-500 text-sm">Get approved in minutes with streamlined workflow.</p>
                        </div>

                        <div className="text-center">
                            <div className="w-12 h-12 mx-auto mb-4 rounded-lg bg-green-500/20 flex items-center justify-center">
                                <i className="fas fa-bell text-green-400"></i>
                            </div>
                            <h3 className="text-lg font-semibold text-white mb-2">Real-time Updates</h3>
                            <p className="text-gray-500 text-sm">Track status with instant notifications.</p>
                        </div>

                        <div className="text-center">
                            <div className="w-12 h-12 mx-auto mb-4 rounded-lg bg-purple-500/20 flex items-center justify-center">
                                <i className="fas fa-shield-alt text-purple-400"></i>
                            </div>
                            <h3 className="text-lg font-semibold text-white mb-2">Secure Tokens</h3>
                            <p className="text-gray-500 text-sm">Time-limited tokens for campus security.</p>
                        </div>
                    </div>
                </div>
            </section>

            <Footer />

            {/* Modals */}
            <AuthModal
                isOpen={isAuthModalOpen}
                onClose={() => setIsAuthModalOpen(false)}
            />

            <GatepassModal
                isOpen={isGatepassModalOpen}
                onClose={() => setIsGatepassModalOpen(false)}
                onSuccess={handleGatepassSuccess}
            />

            <RequestsModal
                isOpen={isRequestsModalOpen}
                onClose={() => setIsRequestsModalOpen(false)}
            />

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
        </>
    );
}

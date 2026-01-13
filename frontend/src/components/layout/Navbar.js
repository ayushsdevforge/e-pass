'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';

export default function Navbar({ onSignInClick, onMyRequestsClick }) {
    const { user, isAuthenticated, logout } = useAuth();
    const [isScrolled, setIsScrolled] = useState(false);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [lastScrollY, setLastScrollY] = useState(0);
    const [isHidden, setIsHidden] = useState(false);

    useEffect(() => {
        const handleScroll = () => {
            const currentScrollY = window.scrollY;

            if (currentScrollY > lastScrollY && currentScrollY > 100) {
                setIsHidden(true);
            } else {
                setIsHidden(false);
            }

            setIsScrolled(currentScrollY > 50);
            setLastScrollY(currentScrollY);
        };

        window.addEventListener('scroll', handleScroll, { passive: true });
        return () => window.removeEventListener('scroll', handleScroll);
    }, [lastScrollY]);

    const handleLogout = () => {
        logout();
        setIsMobileMenuOpen(false);
    };

    const Logo = () => (
        <svg width="140" height="36" viewBox="0 0 160 40" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect x="8" y="8" width="14" height="24" rx="4" fill="#111111" />
            <rect x="22" y="8" width="20" height="24" rx="4" fill="#FFD700" />
            <g fill="#111111">
                <path d="M46 11H62V16H53V19H60V23H53V26H62V31H46V11Z" />
                <rect x="63" y="20" width="9" height="3" />
                <path d="M73 11H86C88.7614 11 91 13.2386 91 16V18C91 20.7614 88.7614 23 86 23H79V31H73V11Z" />
                <path d="M80 18H85C85.5523 18 86 17.5523 86 17V16C86 15.4477 85.5523 15 85 15H80V18Z" fill="white" />
                <path d="M92 31L97 11H106L111 31H105L104 26H99L98 31H92Z" />
                <path d="M100 22H103L101.5 16L100 22Z" fill="white" />
                <path d="M113 12V16C113 18.2091 114.791 20 117 20H123C124.105 20 125 20.8954 125 22V27C125 29.2091 123.209 31 121 31H113V26H120C120.552 26 121 25.5523 121 25V24C121 23.4477 120.552 23 120 23H114C111.791 23 110 21.2091 110 19V14C110 12.3431 111.343 11 113 11H125V16H115C113.895 16 113 15.1046 113 14V12Z" />
                <path d="M128 12V16C128 18.2091 129.791 20 132 20H138C139.105 20 140 20.8954 140 22V27C140 29.2091 138.209 31 136 31H128V26H135C135.552 26 136 25.5523 136 25V24C136 23.4477 135.552 23 135 23H129C126.791 23 125 21.2091 125 19V14C125 12.3431 126.343 11 128 11H140V16H130C128.895 16 128 15.1046 128 14V12Z" />
            </g>
        </svg>
    );

    const navLinks = [
        { href: '/', label: 'Home', icon: 'fa-home' },
        { href: '/tg', label: 'TG', icon: 'fa-chalkboard-teacher' },
        { href: '/hod', label: 'HOD', icon: 'fa-user-tie' },
        { href: '/admin', label: 'Admin', icon: 'fa-user-shield' },
    ];

    return (
        <nav
            className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${isHidden ? '-translate-y-full' : 'translate-y-0'
                } ${isScrolled
                    ? 'bg-white/95 backdrop-blur-lg shadow-lg border-b border-yellow-200'
                    : 'bg-white shadow-md'
                }`}
        >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-center h-16">
                    {/* Logo */}
                    <div className="flex-shrink-0">
                        <Link href="/" className="block py-2 hover:opacity-80 transition-opacity">
                            <Logo />
                        </Link>
                    </div>

                    {/* Desktop Navigation */}
                    <div className="hidden lg:flex items-center gap-1">
                        {/* Main Nav Links */}
                        {navLinks.map((link) => (
                            <Link
                                key={link.href}
                                href={link.href}
                                className="flex items-center gap-2 px-4 py-2 text-gray-700 font-medium hover:text-yellow-600 hover:bg-yellow-50 rounded-lg transition-all"
                            >
                                <i className={`fas ${link.icon} text-sm`}></i>
                                {link.label}
                            </Link>
                        ))}

                        {/* Divider */}
                        <div className="w-px h-6 bg-gray-200 mx-3"></div>

                        {/* Auth Actions */}
                        {isAuthenticated ? (
                            <>
                                {user?.role === 'student' && onMyRequestsClick && (
                                    <button
                                        onClick={onMyRequestsClick}
                                        className="flex items-center gap-2 px-4 py-2 text-blue-600 font-medium hover:bg-blue-50 rounded-lg transition-all"
                                    >
                                        <i className="fas fa-ticket-alt"></i>
                                        My Requests
                                    </button>
                                )}

                                {/* User Badge */}
                                <div className="flex items-center gap-2 px-3 py-1.5 bg-gradient-to-r from-gray-50 to-gray-100 rounded-full border border-gray-200">
                                    <div className="w-7 h-7 rounded-full bg-gradient-to-br from-yellow-400 to-yellow-500 flex items-center justify-center text-black font-bold text-xs shadow-sm">
                                        {(user?.fullName || user?.name || 'U').charAt(0).toUpperCase()}
                                    </div>
                                    <span className="text-sm font-medium text-gray-700 max-w-[80px] truncate">
                                        {user?.fullName?.split(' ')[0] || user?.name}
                                    </span>
                                </div>

                                <button
                                    onClick={handleLogout}
                                    className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-red-500 to-red-600 text-white rounded-full font-semibold text-sm shadow-md hover:shadow-lg hover:-translate-y-0.5 transition-all"
                                >
                                    <i className="fas fa-sign-out-alt"></i>
                                    Log Out
                                </button>
                            </>
                        ) : (
                            <button
                                onClick={onSignInClick}
                                className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-yellow-400 to-yellow-500 text-black rounded-full font-semibold text-sm shadow-md hover:shadow-lg hover:-translate-y-0.5 transition-all"
                            >
                                <i className="fas fa-user"></i>
                                Sign In
                            </button>
                        )}
                    </div>

                    {/* Mobile Menu Button */}
                    <button
                        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                        className="lg:hidden p-2 rounded-lg hover:bg-gray-100 focus:outline-none transition-colors"
                    >
                        <div className="w-6 flex flex-col gap-1.5">
                            <span className={`block h-0.5 bg-gray-600 rounded-full transition-all ${isMobileMenuOpen ? 'rotate-45 translate-y-2' : ''}`}></span>
                            <span className={`block h-0.5 bg-gray-600 rounded-full transition-all ${isMobileMenuOpen ? 'opacity-0' : ''}`}></span>
                            <span className={`block h-0.5 bg-gray-600 rounded-full transition-all ${isMobileMenuOpen ? '-rotate-45 -translate-y-2' : ''}`}></span>
                        </div>
                    </button>
                </div>
            </div>

            {/* Mobile Menu */}
            <div
                className={`lg:hidden fixed top-16 left-0 right-0 bg-white border-t border-gray-100 shadow-xl transition-all duration-300 overflow-hidden ${isMobileMenuOpen ? 'max-h-screen opacity-100' : 'max-h-0 opacity-0'
                    }`}
            >
                <div className="px-4 py-4 space-y-1">
                    {/* User info if logged in */}
                    {isAuthenticated && user && (
                        <div className="flex items-center gap-3 px-4 py-3 bg-gradient-to-r from-gray-50 to-gray-100 rounded-xl mb-4">
                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-yellow-400 to-yellow-500 flex items-center justify-center text-black font-bold">
                                {(user?.fullName || user?.name || 'U').charAt(0).toUpperCase()}
                            </div>
                            <div>
                                <p className="font-semibold text-gray-900">{user?.fullName || user?.name}</p>
                                <p className="text-xs text-gray-500 capitalize">{user?.role}</p>
                            </div>
                        </div>
                    )}

                    {/* Nav Links */}
                    {navLinks.map((link) => (
                        <Link
                            key={link.href}
                            href={link.href}
                            className="flex items-center gap-3 px-4 py-3 text-gray-700 font-medium hover:bg-yellow-50 hover:text-yellow-600 rounded-xl transition-colors"
                            onClick={() => setIsMobileMenuOpen(false)}
                        >
                            <i className={`fas ${link.icon} w-5 text-gray-500`}></i>
                            {link.label}
                        </Link>
                    ))}

                    {/* Auth Actions */}
                    <div className="border-t border-gray-100 pt-4 mt-3 space-y-2">
                        {isAuthenticated ? (
                            <>
                                {user?.role === 'student' && onMyRequestsClick && (
                                    <button
                                        onClick={() => {
                                            onMyRequestsClick();
                                            setIsMobileMenuOpen(false);
                                        }}
                                        className="w-full flex items-center gap-3 px-4 py-3 text-blue-600 font-medium hover:bg-blue-50 rounded-xl transition-colors"
                                    >
                                        <i className="fas fa-ticket-alt w-5"></i>
                                        My Requests
                                    </button>
                                )}
                                <button
                                    onClick={handleLogout}
                                    className="w-full flex items-center justify-center gap-2 py-3 bg-gradient-to-r from-red-500 to-red-600 text-white rounded-xl font-semibold"
                                >
                                    <i className="fas fa-sign-out-alt"></i>
                                    Log Out
                                </button>
                            </>
                        ) : (
                            <button
                                onClick={() => {
                                    onSignInClick?.();
                                    setIsMobileMenuOpen(false);
                                }}
                                className="w-full flex items-center justify-center gap-2 py-3 bg-gradient-to-r from-yellow-400 to-yellow-500 text-black rounded-xl font-semibold"
                            >
                                <i className="fas fa-user"></i>
                                Sign In
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </nav>
    );
}

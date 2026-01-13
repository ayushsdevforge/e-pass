'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { gatepassAPI } from '@/lib/api';

export default function GatepassModal({ isOpen, onClose, onSuccess }) {
    const { user } = useAuth();
    const [tgs, setTgs] = useState([]);
    const [selectedTG, setSelectedTG] = useState('');
    const [reason, setReason] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const [isFetchingTGs, setIsFetchingTGs] = useState(true);

    // Fetch TGs on mount
    useEffect(() => {
        const fetchTGs = async () => {
            try {
                setIsFetchingTGs(true);
                const response = await gatepassAPI.getTGs();
                if (response.success) {
                    setTgs(response.tgs || []);
                }
            } catch (err) {
                console.error('Error fetching TGs:', err);
            } finally {
                setIsFetchingTGs(false);
            }
        };

        if (isOpen) {
            fetchTGs();
        }
    }, [isOpen]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (!selectedTG) {
            setError('Please select a TG');
            return;
        }

        if (!reason.trim()) {
            setError('Please provide a reason for the gatepass');
            return;
        }

        setIsLoading(true);

        try {
            const response = await gatepassAPI.createRequest(reason, selectedTG);
            if (response.success) {
                onSuccess?.();
                onClose();
                setReason('');
                setSelectedTG('');
            } else {
                setError(response.message || 'Failed to submit request');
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

                <form onSubmit={handleSubmit} className="space-y-5">
                    <h2 className="text-2xl font-bold text-gray-900 text-center">Request Gatepass</h2>

                    {/* Name - Read Only */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Full Name</label>
                        <div className="relative">
                            <input
                                type="text"
                                value={user?.fullName || user?.name || ''}
                                readOnly
                                className="w-full pl-11 pr-4 py-3 border-2 border-gray-200 rounded-xl bg-gray-50 text-gray-600 cursor-not-allowed"
                            />
                            <i className="fas fa-user absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"></i>
                        </div>
                    </div>

                    {/* Enrollment Number - Read Only */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Enrollment Number</label>
                        <div className="relative">
                            <input
                                type="text"
                                value={user?.enrollmentNumber || ''}
                                readOnly
                                className="w-full pl-11 pr-4 py-3 border-2 border-gray-200 rounded-xl bg-gray-50 text-gray-600 cursor-not-allowed"
                            />
                            <i className="fas fa-id-card absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"></i>
                        </div>
                    </div>

                    {/* Reason */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Reason for Gatepass</label>
                        <div className="relative">
                            <input
                                type="text"
                                value={reason}
                                onChange={(e) => setReason(e.target.value)}
                                placeholder="Enter reason for gatepass"
                                required
                                className="w-full pl-11 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:border-yellow-400 focus:ring-2 focus:ring-yellow-100 outline-none transition-all"
                            />
                            <i className="fas fa-comment-dots absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"></i>
                        </div>
                    </div>

                    {/* Select TG */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Select TG</label>
                        <select
                            value={selectedTG}
                            onChange={(e) => setSelectedTG(e.target.value)}
                            required
                            className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-yellow-400 focus:ring-2 focus:ring-yellow-100 outline-none transition-all"
                        >
                            <option value="">
                                {isFetchingTGs ? 'Loading TGs...' : 'Select TG'}
                            </option>
                            {tgs.map((tg) => (
                                <option key={tg._id} value={tg.email}>
                                    {tg.fullName}
                                </option>
                            ))}
                        </select>
                    </div>

                    {error && (
                        <div className="bg-red-50 text-red-600 px-4 py-3 rounded-lg text-sm border-l-4 border-red-500">
                            <i className="fas fa-exclamation-circle mr-2"></i>
                            {error}
                        </div>
                    )}

                    {/* Actions */}
                    <div className="flex gap-3 pt-2">
                        <button
                            type="submit"
                            disabled={isLoading}
                            className="flex-1 py-3 bg-gradient-to-r from-yellow-400 to-yellow-500 text-black font-semibold rounded-xl shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all disabled:opacity-70 disabled:cursor-not-allowed"
                        >
                            {isLoading ? (
                                <span className="flex items-center justify-center gap-2">
                                    <i className="fas fa-spinner fa-spin"></i> Submitting...
                                </span>
                            ) : (
                                'Submit Request'
                            )}
                        </button>
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-6 py-3 bg-gray-200 text-gray-700 font-semibold rounded-xl hover:bg-gray-300 transition-all"
                        >
                            Cancel
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

'use client';

import { useState, useEffect } from 'react';
import { studentAPI } from '@/lib/api';

export default function RequestsModal({ isOpen, onClose }) {
    const [requests, setRequests] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchRequests = async () => {
            if (!isOpen) return;

            setIsLoading(true);
            setError('');

            try {
                const response = await studentAPI.getRequests();
                if (response.success) {
                    setRequests(response.requests || []);
                } else {
                    setError(response.message || 'Failed to fetch requests');
                }
            } catch (err) {
                setError(err.message || 'An error occurred');
            } finally {
                setIsLoading(false);
            }
        };

        fetchRequests();
    }, [isOpen]);

    const getStatusColor = (status) => {
        switch (status) {
            case 'approved':
                return 'bg-green-100 text-green-800 border-green-200';
            case 'rejected':
                return 'bg-red-100 text-red-800 border-red-200';
            case 'forwarded':
                return 'bg-blue-100 text-blue-800 border-blue-200';
            case 'pending':
            default:
                return 'bg-yellow-100 text-yellow-800 border-yellow-200';
        }
    };

    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    if (!isOpen) return null;

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
            onClick={(e) => e.target === e.currentTarget && onClose()}
        >
            <div className="bg-white rounded-3xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden animate-fadeIn">
                {/* Header */}
                <div className="bg-gradient-to-r from-gray-900 to-gray-800 text-white px-6 py-5 flex justify-between items-center">
                    <h2 className="text-xl font-bold flex items-center gap-2">
                        <i className="fas fa-ticket-alt"></i>
                        My Gatepass Requests
                    </h2>
                    <button
                        onClick={onClose}
                        className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-white/20 transition-colors"
                    >
                        <i className="fas fa-times"></i>
                    </button>
                </div>

                {/* Content */}
                <div className="p-6 overflow-y-auto max-h-[calc(90vh-80px)]">
                    {isLoading ? (
                        <div className="flex flex-col items-center justify-center py-12">
                            <i className="fas fa-spinner fa-spin text-4xl text-yellow-500 mb-4"></i>
                            <p className="text-gray-500">Loading your requests...</p>
                        </div>
                    ) : error ? (
                        <div className="bg-red-50 text-red-600 px-4 py-3 rounded-lg text-center">
                            <i className="fas fa-exclamation-circle mr-2"></i>
                            {error}
                        </div>
                    ) : requests.length === 0 ? (
                        <div className="text-center py-12">
                            <i className="fas fa-inbox text-6xl text-gray-300 mb-4"></i>
                            <p className="text-gray-500 text-lg">No gatepass requests found</p>
                            <p className="text-gray-400 text-sm mt-2">
                                Submit a new request to get started
                            </p>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {requests.map((request) => (
                                <div
                                    key={request._id}
                                    className="bg-gray-50 rounded-xl p-5 border border-gray-200 hover:shadow-md transition-shadow"
                                >
                                    <div className="flex flex-wrap justify-between items-start gap-4">
                                        {/* Left side - Request details */}
                                        <div className="space-y-2">
                                            <div className="flex items-center gap-3">
                                                <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${getStatusColor(request.status)}`}>
                                                    {request.status?.charAt(0).toUpperCase() + request.status?.slice(1)}
                                                </span>
                                                {request.ticketId && (
                                                    <span className="text-xs text-gray-500 font-mono">
                                                        #{request.ticketId}
                                                    </span>
                                                )}
                                            </div>
                                            <p className="text-gray-900 font-medium">{request.reason}</p>
                                            <p className="text-gray-500 text-sm">
                                                <i className="fas fa-user-tie mr-1"></i>
                                                TG: {request.tg?.fullName || 'N/A'}
                                            </p>
                                        </div>

                                        {/* Right side - Date and token */}
                                        <div className="text-right space-y-2">
                                            <p className="text-gray-500 text-sm">
                                                <i className="fas fa-clock mr-1"></i>
                                                {formatDate(request.createdAt)}
                                            </p>

                                            {request.status === 'approved' && request.gatepassToken && (
                                                <div className="bg-green-50 border border-green-200 rounded-lg px-4 py-2">
                                                    <p className="text-xs text-green-600 mb-1">Gatepass Token</p>
                                                    <p className="text-2xl font-bold text-green-700 font-mono tracking-wider">
                                                        {request.gatepassToken}
                                                    </p>
                                                    {request.gatepassTokenExpiry && (
                                                        <p className="text-xs text-green-500 mt-1">
                                                            Expires: {formatDate(request.gatepassTokenExpiry)}
                                                        </p>
                                                    )}
                                                </div>
                                            )}

                                            {request.status === 'rejected' && (
                                                <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-2">
                                                    <p className="text-xs text-red-600">
                                                        <i className="fas fa-times-circle mr-1"></i>
                                                        Request was rejected
                                                    </p>
                                                </div>
                                            )}

                                            {request.status === 'forwarded' && (
                                                <div className="bg-blue-50 border border-blue-200 rounded-lg px-4 py-2">
                                                    <p className="text-xs text-blue-600">
                                                        <i className="fas fa-paper-plane mr-1"></i>
                                                        Forwarded to HOD
                                                    </p>
                                                </div>
                                            )}

                                            {request.status === 'pending' && (
                                                <div className="bg-yellow-50 border border-yellow-200 rounded-lg px-4 py-2">
                                                    <p className="text-xs text-yellow-600">
                                                        <i className="fas fa-hourglass-half mr-1"></i>
                                                        Awaiting TG review
                                                    </p>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

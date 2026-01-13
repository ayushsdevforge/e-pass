// Socket.IO client for real-time updates
import { io } from 'socket.io-client';

const SOCKET_URL = process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:5001';

let socket = null;

export const initializeSocket = (token) => {
    if (socket) {
        socket.disconnect();
    }

    socket = io(SOCKET_URL, {
        auth: { token },
        transports: ['websocket', 'polling'],
    });

    socket.on('connect', () => {
        console.log('Socket connected:', socket.id);
    });

    socket.on('disconnect', () => {
        console.log('Socket disconnected');
    });

    socket.on('connect_error', (error) => {
        console.error('Socket connection error:', error.message);
    });

    return socket;
};

export const getSocket = () => socket;

export const disconnectSocket = () => {
    if (socket) {
        socket.disconnect();
        socket = null;
    }
};

// Event listeners
export const onRequestStatusUpdate = (callback) => {
    if (socket) {
        socket.on('requestStatusUpdate', callback);
    }
};

export const onTokenGenerated = (callback) => {
    if (socket) {
        socket.on('token-generated', callback);
    }
};

export const offRequestStatusUpdate = (callback) => {
    if (socket) {
        socket.off('requestStatusUpdate', callback);
    }
};

export const offTokenGenerated = (callback) => {
    if (socket) {
        socket.off('token-generated', callback);
    }
};

export default {
    initialize: initializeSocket,
    get: getSocket,
    disconnect: disconnectSocket,
    onRequestStatusUpdate,
    onTokenGenerated,
    offRequestStatusUpdate,
    offTokenGenerated,
};

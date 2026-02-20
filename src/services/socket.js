/**
 * Socket.io Client Service
 * ========================
 * Manages real-time connection to the backend Socket.io server.
 * Handles authentication, reconnection, and event routing.
 *
 * Usage:
 *   import socketClient from "@/services/socket";
 *   socketClient.connect(token, userType);
 *   socketClient.on("new_message", handler);
 *   socketClient.disconnect();
 */

import { io } from "socket.io-client";

const SOCKET_URL =
    process.env.NEXT_PUBLIC_SOCKET_URL ||
    process.env.NEXT_PUBLIC_BACKEND_URL?.replace("/api/v1", "") ||
    "http://localhost:5000";

class SocketClient {
    constructor() {
        this.socket = null;
        this.listeners = new Map(); // event -> Set<callback>
        this._connected = false;
    }

    /**
     * Connect to Socket.io server
     * @param {string} token - JWT access token
     * @param {string} userType - USER | SHOP | BANK | ADMIN
     */
    connect(token, userType) {
        if (this.socket?.connected) return;

        this.socket = io(SOCKET_URL, {
            auth: { token },
            query: { type: userType },
            transports: ["websocket", "polling"],
            reconnection: true,
            reconnectionAttempts: 10,
            reconnectionDelay: 1000,
            reconnectionDelayMax: 5000,
        });

        this.socket.on("connect", () => {
            this._connected = true;
            console.log("[Socket] Connected:", this.socket.id);
        });

        this.socket.on("disconnect", (reason) => {
            this._connected = false;
            console.log("[Socket] Disconnected:", reason);
        });

        this.socket.on("connect_error", (err) => {
            console.warn("[Socket] Connection error:", err.message);
        });

        // Re-attach all registered listeners
        this.listeners.forEach((callbacks, event) => {
            callbacks.forEach((cb) => {
                this.socket.on(event, cb);
            });
        });
    }

    /**
     * Disconnect from the server
     */
    disconnect() {
        if (this.socket) {
            this.socket.disconnect();
            this.socket = null;
            this._connected = false;
        }
    }

    /**
     * Register an event listener (persists across reconnects)
     * @param {string} event
     * @param {Function} callback
     */
    on(event, callback) {
        if (!this.listeners.has(event)) {
            this.listeners.set(event, new Set());
        }
        this.listeners.get(event).add(callback);
        this.socket?.on(event, callback);
    }

    /**
     * Remove an event listener
     * @param {string} event
     * @param {Function} callback
     */
    off(event, callback) {
        this.listeners.get(event)?.delete(callback);
        this.socket?.off(event, callback);
    }

    /**
     * Emit an event to the server
     * @param {string} event
     * @param {*} data
     */
    emit(event, data) {
        this.socket?.emit(event, data);
    }

    /**
     * Join a Socket.io room (e.g. for conversation)
     * @param {string} room
     */
    joinRoom(room) {
        this.socket?.emit("join_room", room);
    }

    /**
     * Leave a Socket.io room
     * @param {string} room
     */
    leaveRoom(room) {
        this.socket?.emit("leave_room", room);
    }

    /**
     * Check if currently connected
     */
    get isConnected() {
        return this._connected && this.socket?.connected;
    }

    /**
     * Update auth token (for after refresh)
     * @param {string} newToken
     */
    updateToken(newToken) {
        if (this.socket) {
            this.socket.auth = { token: newToken };
            if (!this.socket.connected) {
                this.socket.connect();
            }
        }
    }
}

// Singleton
const socketClient = new SocketClient();
export default socketClient;

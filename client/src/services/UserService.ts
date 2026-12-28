import type { User } from '../types/User';

const API_URL = 'http://localhost:3000/users';

function readTokenExpiry(token: string) {
    try {
        const payload = token.split('.')[1];
        if (!payload) {
            return null;
        }
        const normalized = payload.replace(/-/g, '+').replace(/_/g, '/');
        const decoded = JSON.parse(atob(normalized)) as { exp?: number };
        return decoded.exp ?? null;
    } catch {
        return null;
    }
}

export function clearAuth() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('role');
}

export function getValidToken() {
    const token = localStorage.getItem('token');
    if (!token) {
        return null;
    }
    const expiry = readTokenExpiry(token);
    if (!expiry || expiry * 1000 <= Date.now()) {
        clearAuth();
        return null;
    }
    return token;
}

export function isLoggedIn() {
    return Boolean(getValidToken());
}

export const registerUser = async (user: User): Promise<User> => {
    const response = await fetch(`${API_URL}/register`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(user)
    });
    const data = await response.json();
    if (!response.ok) {
        throw new Error(data.error ?? 'Failed to register user');
    }
    return data;
}

export const loginUser = async (user: User): Promise<{ user: User; token: string; error?: string; message?: string }> => {
    const response = await fetch(`${API_URL}/login`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(user)
    });
    const data = await response.json();
    if (!response.ok) {
        throw new Error(data.error ?? 'Login failed');
    }
    return data;
}

export const logoutUser = async (): Promise<void> => {
    clearAuth();
}

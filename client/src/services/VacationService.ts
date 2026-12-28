import type { Vacation } from '../types/Vacation';
import { clearAuth, getValidToken } from './UserService';

const API_URL = 'http://localhost:3000/vacations';

function authHeaders() {
    return {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${getValidToken() ?? ''}`,
    };
}

export const getVacations = async (): Promise<Vacation[]> => {
    const token = getValidToken();
    const response = await fetch(`${API_URL}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    });
    const data = await response.json();
    if (!response.ok || !Array.isArray(data)) {
        throw new Error(data.error ?? 'Failed to load vacations');
    }
    return data.map((vacation) => ({
        ...vacation,
        likes: Number(vacation.likes ?? 0),
        likedByUser: Boolean(vacation.likedByUser),
    }));
}

export const likeVacation = async (id: number): Promise<{ likes: number; likedByUser: boolean }> => {
    const response = await fetch(`${API_URL}/${id}/like`, {
        method: 'POST',
        headers: authHeaders(),
    });
    const data = await response.json();
    if (response.status === 401) {
        clearAuth();
        window.dispatchEvent(new Event('auth-changed'));
        throw new Error('Please log in again');
    }
    if (!response.ok) {
        throw new Error(data.error ?? 'Failed to like vacation');
    }
    return {
        likes: Number(data.likes ?? 0),
        likedByUser: Boolean(data.likedByUser),
    };
}

export const getVacation = async (id: number): Promise<Vacation> => {
    const response = await fetch(`${API_URL}/${id}`);
    const data = await response.json();
    if (!response.ok) {
        throw new Error(data.error ?? 'Failed to load vacation');
    }
    return Array.isArray(data) ? data[0] : data;
}

export const createVacation = async (vacation: Vacation): Promise<Vacation> => {
    const response = await fetch(`${API_URL}`, {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify(vacation)
    });
    const data = await response.json();
    if (!response.ok) {
        throw new Error(data.error ?? 'Failed to create vacation');
    }
    return Array.isArray(data) ? data[0] : data;
}

export const updateVacation = async (vacation: Vacation): Promise<Vacation> => {
    const response = await fetch(`${API_URL}/${vacation.id}`, {
        method: 'PUT',
        headers: authHeaders(),
        body: JSON.stringify(vacation)
    });
    const data = await response.json();
    if (!response.ok) {
        throw new Error(data.error ?? 'Vacation not updated');
    }
    return data;
}

export const deleteVacation = async (id: number): Promise<void> => {
    const response = await fetch(`${API_URL}/${id}`, {
        method: 'DELETE',
        headers: authHeaders(),
    });
    const data = await response.json();
    if (!response.ok) {
        throw new Error(data.error ?? 'Vacation not deleted');
    }
    return data;
}
import { useState } from 'react';
import { loginUser } from '../services/UserService';
import type { User } from '../types/User';
import { useNavigate } from 'react-router-dom';

function isValidEmail(email: string) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export const Login = () => {
    const navigate = useNavigate();
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);
    const [user, setUser] = useState<User>({
        id: 0,
        firstName: '',
        lastName: '',
        email: '',
        password: '',
        role: ''
    });
    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const email = user.email.trim();
        if (!email || !user.password) {
            setError('All fields are required');
            return;
        }
        if (!isValidEmail(email)) {
            setError('Enter a valid email address');
            return;
        }
        if (user.password.length < 4) {
            setError('Password must be at least 4 characters');
            return;
        }
        try {
            setError(null);
            setSuccess(null);
            const response = await loginUser({ ...user, email });
            if (!response.token) {
                throw new Error(response.error ?? 'Login failed');
            }
            localStorage.setItem('token', response.token);
            localStorage.setItem('user', JSON.stringify(response.user));
            localStorage.setItem('role', response.user.role);
            window.dispatchEvent(new Event('auth-changed'));
            setSuccess('Login successful');
            navigate('/vacations');
        } catch (error) {
            console.error('Error logging in user:', error);
            setError(error instanceof Error ? error.message : 'Login failed');
        }
    }
    return (
        <div className="page">
            <h1>Login</h1>
            <form className="auth-form" onSubmit={handleSubmit}>
                <input
                    type="email"
                    placeholder="Email"
                    value={user.email}
                    onChange={(e) => setUser({ ...user, email: e.target.value })}
                    required
                />
                <input
                    type="password"
                    placeholder="Password"
                    value={user.password}
                    onChange={(e) => setUser({ ...user, password: e.target.value })}
                    minLength={4}
                    required
                />
                <button type="submit">Login</button>
            </form>
            {error && <p className="form-error">{error}</p>}
            {success && <p className="form-success">{success}</p>}
        </div>
    )
}

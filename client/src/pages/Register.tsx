import { useState } from 'react';
import { loginUser, registerUser } from '../services/UserService';
import type { User } from '../types/User';
import { useNavigate } from 'react-router-dom';

function isValidEmail(email: string) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export const Register = () => {
    const navigate = useNavigate();
    const [error, setError] = useState<string | null>(null);
    const [user, setUser] = useState<User>({
        id: 0,
        firstName: '',
        lastName: '',
        email: '',
        password: '',
        role: 'user'
    });
    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const email = user.email.trim();
        if (!user.firstName.trim() || !user.lastName.trim() || !email || !user.password) {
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
        if (user.role !== 'user' && user.role !== 'admin') {
            setError('Choose user or admin');
            return;
        }
        try {
            setError(null);
            const newUser = await registerUser({ ...user, email, role: user.role });
            if (!newUser.id) {
                throw new Error('Failed to register user');
            }
            const response = await loginUser({ ...user, email, role: user.role });
            if (!response.token) {
                throw new Error(response.error ?? 'Login failed');
            }
            localStorage.setItem('token', response.token);
            localStorage.setItem('user', JSON.stringify(response.user));
            localStorage.setItem('role', response.user.role);
            window.dispatchEvent(new Event('auth-changed'));
            navigate('/vacations');
        } catch (error) {
            console.error('Error registering user:', error);
            setError(error instanceof Error ? error.message : 'Failed to register user');
        }
    }
    return (
        <div className="page">
            <h1>Register</h1>
            <form className="auth-form" onSubmit={handleSubmit}>
                <input
                    type="text"
                    placeholder="First Name"
                    value={user.firstName}
                    onChange={(e) => setUser({ ...user, firstName: e.target.value })}
                    required
                />
                <input
                    type="text"
                    placeholder="Last Name"
                    value={user.lastName}
                    onChange={(e) => setUser({ ...user, lastName: e.target.value })}
                    required
                />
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
                <label className="auth-role">
                    Role
                    <select
                        value={user.role}
                        onChange={(e) => setUser({ ...user, role: e.target.value })}
                        required
                    >
                        <option value="user">User</option>
                        <option value="admin">Admin</option>
                    </select>
                </label>
                <button type="submit">Register</button>
            </form>
            {error && <p className="form-error">{error}</p>}
        </div>
    )
}

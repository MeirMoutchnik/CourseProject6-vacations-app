import { useEffect, useState, type MouseEvent } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { isLoggedIn, logoutUser } from '../services/UserService';

function getUserName() {
    try {
        const stored = localStorage.getItem('user');
        if (!stored) {
            return '';
        }
        const user = JSON.parse(stored) as { firstName?: string; lastName?: string };
        return `${user.firstName ?? ''} ${user.lastName ?? ''}`.trim();
    } catch {
        return '';
    }
}

function getAuthState() {
    const loggedIn = isLoggedIn();
    return {
        isLoggedIn: loggedIn,
        isAdmin: loggedIn && localStorage.getItem('role') === 'admin',
        userName: loggedIn ? getUserName() : '',
    };
}

export const NavBar = () => {
    const navigate = useNavigate();
    const [auth, setAuth] = useState(getAuthState);

    useEffect(() => {
        const syncAuth = () => setAuth(getAuthState());
        window.addEventListener('auth-changed', syncAuth);
        return () => window.removeEventListener('auth-changed', syncAuth);
    }, []);

    const handleLogout = async () => {
        await logoutUser();
        window.dispatchEvent(new Event('auth-changed'));
        navigate('/login');
    }

    const tabClass = ({ isActive }: { isActive: boolean }) => isActive ? 'active' : undefined;

    const requireLogin = (event: MouseEvent<HTMLAnchorElement>) => {
        if (!isLoggedIn()) {
            event.preventDefault();
            navigate('/login');
        }
    }

    const requireAdmin = (event: MouseEvent<HTMLAnchorElement>) => {
        if (!isLoggedIn() || localStorage.getItem('role') !== 'admin') {
            event.preventDefault();
            navigate('/login');
        }
    }

    return (
        <nav className="site-nav">
            {auth.isLoggedIn && auth.userName && (
                <p className="nav-user-name">{auth.userName}</p>
            )}
            <div className="nav-tabs">
                <NavLink to="/vacations" className={tabClass} onClick={requireLogin}>Vacations</NavLink>
                <NavLink to="/about" className={tabClass}>About</NavLink>
                <NavLink to="/management" className={tabClass} onClick={requireAdmin}>Management</NavLink>
                <NavLink to="/report" className={tabClass} onClick={requireAdmin}>Report</NavLink>
                <NavLink to="/ai-recomendations" className={tabClass} onClick={requireLogin}>AI Recomendations</NavLink>
                <NavLink to="/ask-ai" className={tabClass} onClick={requireLogin}>Ask AI</NavLink>
                {!auth.isLoggedIn && <NavLink to="/login" className={tabClass}>Login</NavLink>}
                {!auth.isLoggedIn && <NavLink to="/register" className={tabClass}>Register</NavLink>}
            </div>
            {auth.isLoggedIn && <button className="logout-button" onClick={handleLogout}>Logout</button>}
        </nav>
    )
}

import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { isLoggedIn } from '../services/UserService';

export const AdminRoute = ({ children }: { children: ReactNode }) => {
    const role = localStorage.getItem('role');

    if (!isLoggedIn() || role !== 'admin') {
        return <Navigate to="/login" replace />;
    }

    return children;
};

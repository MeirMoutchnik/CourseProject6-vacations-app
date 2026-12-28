import { Routes, Route } from 'react-router-dom';
import { Vacations } from './pages/Vacations';
import { Management } from './pages/Management';
import { AddVacation } from './pages/AddVacation';
import { EditVacation } from './pages/EditVacation';
import { Report } from './pages/Report';
import { AIRecomendations } from './pages/AIRecomendations';
import { AskAI } from './pages/AskAI';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { About } from './pages/About';
import { NavBar } from './components/NavBar';
import { AdminRoute } from './components/AdminRoute';
import { ProtectedRoute } from './components/ProtectedRoute';

export default function App() {
    return (
        <div className="app-shell">
            <div className="side-scene side-scene-left" aria-hidden="true" />
            <div className="side-scene side-scene-right" aria-hidden="true" />
            <NavBar />
            <main className="site-main">
            <Routes>
                <Route
                    path="/"
                    element={
                        <ProtectedRoute>
                            <Vacations />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/vacations"
                    element={
                        <ProtectedRoute>
                            <Vacations />
                        </ProtectedRoute>
                    }
                />
                <Route path="/about" element={<About />} />
                <Route
                    path="/management"
                    element={
                        <AdminRoute>
                            <Management />
                        </AdminRoute>
                    }
                />
                <Route
                    path="/add-vacation"
                    element={
                        <AdminRoute>
                            <AddVacation />
                        </AdminRoute>
                    }
                />
                <Route
                    path="/edit-vacation/:id"
                    element={
                        <AdminRoute>
                            <EditVacation />
                        </AdminRoute>
                    }
                />
                <Route
                    path="/report"
                    element={
                        <AdminRoute>
                            <Report />
                        </AdminRoute>
                    }
                />
                <Route
                    path="/ai-recomendations"
                    element={
                        <ProtectedRoute>
                            <AIRecomendations />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/ask-ai"
                    element={
                        <ProtectedRoute>
                            <AskAI />
                        </ProtectedRoute>
                    }
                />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
            </Routes>
            </main>
        </div>
    )
}

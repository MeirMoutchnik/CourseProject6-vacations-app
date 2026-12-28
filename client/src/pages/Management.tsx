import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card } from '../components/Card';
import { VacationGrid } from '../components/VacationGrid';
import { deleteVacation, getVacations } from '../services/VacationService';
import type { Vacation } from '../types/Vacation';

const PAGE_SIZE = 9;

export const Management = () => {
    const navigate = useNavigate();
    const [vacations, setVacations] = useState<Vacation[]>([]);
    const [page, setPage] = useState(1);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const loadVacations = async () => {
            try {
                const data = await getVacations();
                const sortedVacations = [...data].sort(
                    (a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime()
                );
                setVacations(sortedVacations);
            } catch (err) {
                console.error(err);
                setError('Failed to load vacations');
            } finally {
                setLoading(false);
            }
        };

        loadVacations();
    }, []);

    const totalPages = Math.max(1, Math.ceil(vacations.length / PAGE_SIZE));
    const currentPage = Math.min(page, totalPages);
    const pageVacations = vacations.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

    const handleDelete = async (id: number) => {
        if (!window.confirm('Delete this vacation?')) {
            return;
        }
        try {
            await deleteVacation(id);
            setVacations((current) => current.filter((vacation) => vacation.id !== id));
        } catch (err) {
            console.error(err);
            setError(err instanceof Error ? err.message : 'Failed to delete vacation');
        }
    };

    return (
        <div className="page">
            <div className="management-header">
                <h1>Management</h1>
                <button type="button" onClick={() => navigate('/add-vacation')}>
                    Add vacation
                </button>
            </div>
            {loading && <p>Loading vacations...</p>}
            {error && <p className="form-error">{error}</p>}
            {!loading && !error && vacations.length === 0 && <p>No vacations found.</p>}
            <VacationGrid>
                {pageVacations.map((vacation) => (
                    <Card
                        key={vacation.id}
                        vacation={vacation}
                        showLikes={false}
                        onEdit={(id) => navigate(`/edit-vacation/${id}`)}
                        onDelete={handleDelete}
                    />
                ))}
            </VacationGrid>
            {!loading && vacations.length > 0 && (
                <div className="pagination">
                    <button type="button" onClick={() => setPage(currentPage - 1)} disabled={currentPage === 1}>
                        Previous
                    </button>
                    <span>
                        Page {currentPage} of {totalPages}
                    </span>
                    <button type="button" onClick={() => setPage(currentPage + 1)} disabled={currentPage === totalPages}>
                        Next
                    </button>
                </div>
            )}
        </div>
    );
};

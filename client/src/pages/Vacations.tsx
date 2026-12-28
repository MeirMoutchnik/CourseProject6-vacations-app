import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card } from '../components/Card';
import { VacationGrid } from '../components/VacationGrid';
import { getVacations, likeVacation } from '../services/VacationService';
import { isLoggedIn } from '../services/UserService';
import type { Vacation } from '../types/Vacation';

const PAGE_SIZE = 9;

type VacationFilter = 'all' | 'liked' | 'ongoing' | 'upcoming';

export const Vacations = () => {
    const navigate = useNavigate();
    const [vacations, setVacations] = useState<Vacation[]>([]);
    const [filter, setFilter] = useState<VacationFilter>('all');
    const [page, setPage] = useState(1);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const loadVacations = async () => {
            try {
                const data = await getVacations();
                if (!Array.isArray(data)) {
                    throw new Error('Failed to load vacations');
                }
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

    const handleLike = async (id: number) => {
        if (!isLoggedIn()) {
            navigate('/login');
            return;
        }
        try {
            setError(null);
            const result = await likeVacation(id);
            setVacations((current) =>
                current.map((vacation) =>
                    vacation.id === id ? { ...vacation, ...result } : vacation
                )
            );
        } catch (err) {
            console.error(err);
            if (err instanceof Error && err.message === 'Please log in again') {
                navigate('/login');
                return;
            }
            setError('Failed to like vacation');
        }
    };

    const now = new Date();
    const filteredVacations = vacations.filter((vacation) => {
        const startDate = new Date(vacation.startDate);
        const endDate = new Date(vacation.endDate);
        if (filter === 'liked') {
            return vacation.likedByUser;
        }
        if (filter === 'ongoing') {
            return startDate <= now && endDate >= now;
        }
        if (filter === 'upcoming') {
            return startDate > now;
        }
        return true;
    });

    const applyFilter = (nextFilter: VacationFilter) => {
        setFilter(nextFilter);
        setPage(1);
    };

    const totalPages = Math.max(1, Math.ceil(filteredVacations.length / PAGE_SIZE));
    const currentPage = Math.min(page, totalPages);
    const pageVacations = filteredVacations.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

    return (
        <div className="page">
            <h1>Vacations</h1>
            <div className="vacation-filters">
                <button type="button" className={filter === 'all' ? 'active' : ''} onClick={() => applyFilter('all')}>
                    All vacations
                </button>
                <button type="button" className={filter === 'liked' ? 'active' : ''} onClick={() => applyFilter('liked')}>
                    Liked vacations
                </button>
                <button type="button" className={filter === 'ongoing' ? 'active' : ''} onClick={() => applyFilter('ongoing')}>
                    Ongoing
                </button>
                <button type="button" className={filter === 'upcoming' ? 'active' : ''} onClick={() => applyFilter('upcoming')}>
                    Upcoming
                </button>
            </div>
            {loading && <p>Loading vacations...</p>}
            {error && <p className="form-error">{error}</p>}
            {!loading && !error && filteredVacations.length === 0 && <p>No vacations found.</p>}
            <VacationGrid>
                {pageVacations.map((vacation) => (
                    <Card key={vacation.id} vacation={vacation} onLike={handleLike} />
                ))}
            </VacationGrid>
            {!loading && filteredVacations.length > 0 && (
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

import { useEffect, useState } from 'react';
import { getVacations } from '../services/VacationService';
import type { Vacation } from '../types/Vacation';

function csvCell(value: string | number) {
    const text = String(value);
    if (/[",\n]/.test(text)) {
        return `"${text.replace(/"/g, '""')}"`;
    }
    return text;
}

export const Report = () => {
    const [vacations, setVacations] = useState<Vacation[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const loadVacations = async () => {
            try {
                const data = await getVacations();
                const sortedVacations = [...data].sort((a, b) => a.destination.localeCompare(b.destination));
                setVacations(sortedVacations);
            } catch (err) {
                console.error(err);
                setError('Failed to load report');
            } finally {
                setLoading(false);
            }
        };

        loadVacations();
    }, []);

    const maxLikes = Math.max(1, ...vacations.map((vacation) => vacation.likes));
    const yTicks = Array.from({ length: maxLikes + 1 }, (_, index) => maxLikes - index);
    const plotHeight = Math.max(280, maxLikes * 56);

    const downloadCsv = () => {
        const rows = [
            ['Destination', 'Likes'],
            ...vacations.map((vacation) => [vacation.destination, vacation.likes]),
        ];
        const csv = rows.map((row) => row.map(csvCell).join(',')).join('\n');
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'vacations-likes.csv';
        link.click();
        URL.revokeObjectURL(url);
    };

    return (
        <div className="page">
            <div className="report-header">
                <h1>Report</h1>
                <button type="button" onClick={downloadCsv} disabled={loading || vacations.length === 0}>
                    Download CSV
                </button>
            </div>
            {loading && <p>Loading report...</p>}
            {error && <p className="form-error">{error}</p>}
            {!loading && !error && vacations.length === 0 && <p>No vacations found.</p>}
            {!loading && !error && vacations.length > 0 && (
                <div className="likes-chart" role="img" aria-label="Likes for each vacation">
                    <div className="likes-chart-y-wrap">
                        <span className="likes-chart-y-label">Likes</span>
                        <div className="likes-chart-y" style={{ height: plotHeight }}>
                            {yTicks.map((tick) => (
                                <span
                                    key={tick}
                                    style={{ top: `${((maxLikes - tick) / maxLikes) * 100}%` }}
                                >
                                    {tick}
                                </span>
                            ))}
                        </div>
                    </div>
                    <div className="likes-chart-plot">
                        <div className="likes-chart-y-spacer" aria-hidden="true">Likes</div>
                        <div className="likes-chart-bars" style={{ height: plotHeight }}>
                            {yTicks.map((tick) => (
                                <span
                                    key={tick}
                                    className={tick === 0 ? 'likes-chart-gridline baseline' : 'likes-chart-gridline'}
                                    style={{ top: `${((maxLikes - tick) / maxLikes) * 100}%` }}
                                />
                            ))}
                            {vacations.map((vacation) => (
                                <div key={vacation.id} className="likes-chart-column">
                                    <span
                                        className="likes-chart-value"
                                        style={{ bottom: `calc(${(vacation.likes / maxLikes) * 100}% + 4px)` }}
                                    >
                                        {vacation.likes}
                                    </span>
                                    <div
                                        className="likes-chart-pillar"
                                        style={{ height: `${(vacation.likes / maxLikes) * 100}%` }}
                                        title={`${vacation.destination}: ${vacation.likes} likes`}
                                    />
                                </div>
                            ))}
                        </div>
                        <div className="likes-chart-x">
                            {vacations.map((vacation) => (
                                <span key={vacation.id} className="likes-chart-x-label">
                                    {vacation.destination}
                                </span>
                            ))}
                        </div>
                        <p className="likes-chart-x-title">Vacations</p>
                    </div>
                </div>
            )}
        </div>
    );
};

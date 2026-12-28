import { useState, type FormEvent } from 'react';
import { getRecommendation, type RecommendationResult } from '../services/RecommendationService';

export const AIRecomendations = () => {
    const [destination, setDestination] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [recommendation, setRecommendation] = useState<RecommendationResult | null>(null);

    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setError(null);
        setRecommendation(null);

        if (!destination.trim()) {
            setError('Please enter a destination');
            return;
        }

        try {
            setLoading(true);
            const result = await getRecommendation(destination);
            setRecommendation(result);
        } catch (err) {
            console.error(err);
            setError(err instanceof Error ? err.message : 'Failed to get recommendation');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="page">
            <h1>AI Recommendations</h1>
            <form className="recommendation-form" onSubmit={handleSubmit}>
                <input
                    type="text"
                    placeholder="Destination"
                    value={destination}
                    onChange={(e) => setDestination(e.target.value)}
                />
                <button type="submit" disabled={loading}>
                    {loading ? 'Getting recommendation...' : 'Get Recommendation'}
                </button>
            </form>
            {error && <p className="form-error">{error}</p>}
            {recommendation && (
                <div className="recommendation-result">
                    <h2>Recommendation for {recommendation.destination}</h2>
                    <p>{recommendation.message}</p>
                </div>
            )}
        </div>
    );
};

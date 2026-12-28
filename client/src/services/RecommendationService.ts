import { getVacations } from './VacationService';
import type { Vacation } from '../types/Vacation';

export interface RecommendationResult {
    destination: string;
    message: string;
    vacation: Vacation | null;
}

function formatDate(value: string) {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
        return value;
    }
    return date.toLocaleDateString();
}

function normalize(value: string) {
    return value.trim().toLowerCase();
}

export const getRecommendation = async (destination: string): Promise<RecommendationResult> => {
    const query = destination.trim();
    if (!query) {
        throw new Error('Please enter a destination');
    }

    const vacations = await getVacations();
    const matches = vacations.filter((vacation) =>
        normalize(vacation.destination).includes(normalize(query))
    );

    if (matches.length > 0) {
        const vacation = [...matches].sort(
            (a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime()
        )[0];
        return {
            destination: query,
            vacation,
            message: `We recommend ${vacation.destination}. ${vacation.description} The trip runs from ${formatDate(vacation.startDate)} to ${formatDate(vacation.endDate)} and costs $${Number(vacation.price)}.`,
        };
    }

    const upcoming = vacations
        .filter((vacation) => new Date(vacation.startDate) > new Date())
        .sort((a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime())[0];

    if (upcoming) {
        return {
            destination: query,
            vacation: upcoming,
            message: `We do not have a vacation for ${query} yet. A good alternative is ${upcoming.destination}: ${upcoming.description} It starts on ${formatDate(upcoming.startDate)} and costs $${Number(upcoming.price)}.`,
        };
    }

    return {
        destination: query,
        vacation: null,
        message: `We do not have a vacation recommendation for ${query} right now.`,
    };
};

import { useEffect, useState, type FormEvent } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { getVacation, updateVacation } from '../services/VacationService';
import type { Vacation } from '../types/Vacation';

function toDateInput(value: string) {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
        return '';
    }
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function todayInput() {
    const date = new Date();
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export const EditVacation = () => {
    const navigate = useNavigate();
    const { id } = useParams();
    const today = todayInput();
    const [vacation, setVacation] = useState<Vacation | null>(null);
    const [originalImage, setOriginalImage] = useState('');
    const [priceInput, setPriceInput] = useState('');
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const loadVacation = async () => {
            if (!id) {
                setError('Vacation not found');
                return;
            }
            try {
                const data = await getVacation(Number(id));
                if (!data?.id) {
                    setError('Vacation not found');
                    return;
                }
                const price = Number(data.price);
                setOriginalImage(data.image);
                setPriceInput(Number.isNaN(price) ? '' : String(price));
                setVacation({
                    ...data,
                    startDate: toDateInput(data.startDate),
                    endDate: toDateInput(data.endDate),
                    price,
                    likes: Number(data.likes ?? 0),
                    likedByUser: Boolean(data.likedByUser),
                });
            } catch (err) {
                console.error(err);
                setError('Failed to load vacation');
            }
        };

        loadVacation();
    }, [id]);

    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!vacation) {
            return;
        }
        if (
            !vacation.destination.trim() ||
            !vacation.description.trim() ||
            !vacation.startDate ||
            !vacation.endDate ||
            !priceInput
        ) {
            setError('All fields except image are required');
            return;
        }
        if (vacation.price < 0 || vacation.price > 10000) {
            setError('Price must be between $0 and $10000');
            return;
        }
        if (vacation.startDate < today || vacation.endDate < today) {
            setError('Dates cannot be in the past');
            return;
        }
        if (vacation.endDate < vacation.startDate) {
            setError('End date cannot be earlier than start date');
            return;
        }
        try {
            setError(null);
            await updateVacation({
                ...vacation,
                image: vacation.image.trim() || originalImage,
            });
            navigate('/management');
        } catch (err) {
            console.error(err);
            setError(err instanceof Error ? err.message : 'Failed to update vacation');
        }
    };

    if (!vacation) {
        return (
            <div className="page">
                <h1>Edit vacation</h1>
                {error ? <p className="form-error">{error}</p> : <p>Loading vacation...</p>}
            </div>
        );
    }

    return (
        <div className="page">
            <h1>Edit vacation</h1>
            <form className="vacation-form" onSubmit={handleSubmit}>
                <input
                    type="text"
                    placeholder="Destination"
                    value={vacation.destination}
                    onChange={(e) => setVacation({ ...vacation, destination: e.target.value })}
                    required
                />
                <textarea
                    placeholder="Description"
                    value={vacation.description}
                    onChange={(e) => setVacation({ ...vacation, description: e.target.value })}
                    required
                />
                <input
                    type="date"
                    min={today}
                    value={vacation.startDate}
                    onChange={(e) => {
                        const startDate = e.target.value;
                        if (startDate && startDate < today) {
                            return;
                        }
                        setVacation({
                            ...vacation,
                            startDate,
                            endDate: vacation.endDate && startDate && vacation.endDate < startDate ? '' : vacation.endDate,
                        });
                    }}
                    required
                />
                <input
                    type="date"
                    min={vacation.startDate && vacation.startDate > today ? vacation.startDate : today}
                    value={vacation.endDate}
                    onChange={(e) => {
                        const endDate = e.target.value;
                        const earliestEndDate = vacation.startDate && vacation.startDate > today ? vacation.startDate : today;
                        if (endDate && endDate < earliestEndDate) {
                            return;
                        }
                        setVacation({ ...vacation, endDate });
                    }}
                    required
                />
                <input
                    type="text"
                    inputMode="decimal"
                    placeholder="$ Price"
                    value={priceInput ? `$${priceInput}` : ''}
                    onChange={(e) => {
                        const amount = e.target.value.replace(/[^0-9.]/g, '');
                        if (!amount) {
                            setPriceInput('');
                            setVacation({ ...vacation, price: 0 });
                            return;
                        }
                        const price = Number(amount);
                        if (Number.isNaN(price) || price < 0) {
                            return;
                        }
                        if (price > 10000) {
                            setPriceInput('10000');
                            setVacation({ ...vacation, price: 10000 });
                            return;
                        }
                        setPriceInput(amount);
                        setVacation({ ...vacation, price });
                    }}
                    required
                />
                <input
                    type="text"
                    placeholder="Image URL"
                    value={vacation.image}
                    onChange={(e) => setVacation({ ...vacation, image: e.target.value })}
                />
                <div className="form-actions">
                    <button type="submit">Update vacation</button>
                    <button type="button" className="cancel-button" onClick={() => navigate('/management')}>
                        Cancel
                    </button>
                </div>
            </form>
            {error && <p className="form-error">{error}</p>}
        </div>
    );
};

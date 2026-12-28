import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { createVacation } from '../services/VacationService';
import type { Vacation } from '../types/Vacation';

const emptyVacation: Vacation = {
    id: 0,
    destination: '',
    description: '',
    startDate: '',
    endDate: '',
    price: 0,
    image: '',
    likes: 0,
    likedByUser: false,
};

function todayInput() {
    const date = new Date();
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export const AddVacation = () => {
    const navigate = useNavigate();
    const today = todayInput();
    const [vacation, setVacation] = useState<Vacation>(emptyVacation);
    const [priceInput, setPriceInput] = useState('');
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (
            !vacation.destination.trim() ||
            !vacation.description.trim() ||
            !vacation.startDate ||
            !vacation.endDate ||
            !vacation.image.trim() ||
            !priceInput
        ) {
            setError('All fields are required');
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
            await createVacation(vacation);
            navigate('/management');
        } catch (err) {
            console.error(err);
            setError(err instanceof Error ? err.message : 'Failed to create vacation');
        }
    };

    return (
        <div className="page">
            <h1>Add vacation</h1>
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
                    min={vacation.startDate || today}
                    value={vacation.endDate}
                    onChange={(e) => {
                        const endDate = e.target.value;
                        const earliestEndDate = vacation.startDate || today;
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
                    required
                />
                <div className="form-actions">
                    <button type="submit">Add Vacation</button>
                    <button type="button" className="cancel-button" onClick={() => navigate('/management')}>
                        Cancel
                    </button>
                </div>
            </form>
            {error && <p className="form-error">{error}</p>}
        </div>
    );
};

import { useState, type FormEvent } from 'react';

const CHAT_URL = 'http://localhost:4000/chat';

export const AskAI = () => {
    const [question, setQuestion] = useState('');
    const [answer, setAnswer] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
    const [lastId, setLastId] = useState<string | null>(null);

    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const trimmed = question.trim();
        if (!trimmed) {
            setError('Please enter a question');
            return;
        }

        try {
            setLoading(true);
            setError(null);
            const response = await fetch(CHAT_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ question: trimmed, lastId })
            });
            const data = await response.json();
            if (!response.ok) {
                throw new Error(data.error ?? 'Failed to get an answer');
            }
            setAnswer(data.answer);
            setLastId(data.lastId ?? null);
        } catch (err) {
            console.error(err);
            setError(err instanceof Error ? err.message : 'Failed to get an answer');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="page">
            <h1>Ask me anything about our vacations</h1>
            <form className="ask-ai-form" onSubmit={handleSubmit}>
                <label htmlFor="question">Question</label>
                <textarea
                    id="question"
                    value={question}
                    onChange={(e) => setQuestion(e.target.value)}
                    rows={5}
                />
                <button type="submit" disabled={loading}>
                    {loading ? 'Asking...' : 'Ask'}
                </button>
            </form>
            {error && <p className="form-error">{error}</p>}
            {answer && <p className="ask-ai-answer">{answer}</p>}
        </div>
    );
};

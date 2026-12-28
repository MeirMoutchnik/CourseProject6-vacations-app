import type { Vacation } from '../types/Vacation';

interface CardProps {
    vacation: Vacation;
    onLike?: (id: number) => void;
    onEdit?: (id: number) => void;
    onDelete?: (id: number) => void;
    showLikes?: boolean;
}

function formatDate(value: string) {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
        return value;
    }
    return date.toLocaleDateString();
}

export const Card = ({ vacation, onLike, onEdit, onDelete, showLikes = true }: CardProps) => {
    return (
        <article className="vacation-card">
            <img src={vacation.image} alt={vacation.destination} />
            <div className="vacation-card-body">
                <h2>{vacation.destination}</h2>
                <p>{vacation.description}</p>
                <p>
                    {formatDate(vacation.startDate)} – {formatDate(vacation.endDate)}
                </p>
                <p className="vacation-card-price">${Number(vacation.price)}</p>
                {showLikes && onLike && (
                    vacation.likedByUser ? (
                        <div className="like-status">
                            <span className="liked-heart" aria-label="Liked">♥</span>
                            <span>{vacation.likes}</span>
                            <button
                                type="button"
                                className="like-button liked"
                                onClick={() => onLike(vacation.id)}
                            >
                                Dislike
                            </button>
                        </div>
                    ) : (
                        <button
                            type="button"
                            className="like-button"
                            onClick={() => onLike(vacation.id)}
                        >
                            Like · {vacation.likes}
                        </button>
                    )
                )}
                {(onEdit || onDelete) && (
                    <div className="card-actions">
                        {onEdit && (
                            <button type="button" onClick={() => onEdit(vacation.id)}>
                                Edit
                            </button>
                        )}
                        {onDelete && (
                            <button type="button" className="delete-button" onClick={() => onDelete(vacation.id)}>
                                Delete
                            </button>
                        )}
                    </div>
                )}
            </div>
        </article>
    );
};

import { Children, type ReactNode } from 'react';

const CARDS_PER_ROW = 3;

export const VacationGrid = ({ children }: { children: ReactNode }) => {
    const cards = Children.toArray(children);
    const rows: ReactNode[][] = [];

    for (let index = 0; index < cards.length; index += CARDS_PER_ROW) {
        rows.push(cards.slice(index, index + CARDS_PER_ROW));
    }

    return (
        <div className="vacation-grid">
            {rows.map((row, rowIndex) => (
                <div className="vacation-row" key={rowIndex}>
                    {row}
                </div>
            ))}
        </div>
    );
};

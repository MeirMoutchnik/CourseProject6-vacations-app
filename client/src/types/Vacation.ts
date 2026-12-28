export interface Vacation {
    id: number;
    destination: string;
    startDate: string;
    endDate: string;
    price: number;
    description: string;
    image: string;
    likes: number;
    likedByUser: boolean;
}
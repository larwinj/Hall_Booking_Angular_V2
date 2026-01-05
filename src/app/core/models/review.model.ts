export interface Review {
    id: number;
    user_id: number;
    room_id: number;
    booking_id: number;
    rating: number;
    comment: string | null;
    created_at: string;
    updated_at: string | null;
}

export interface ReviewCreate {
    booking_id: number;
    room_id: number;
    rating: number;
    comment?: string;
}

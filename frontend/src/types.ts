export type EventItem = {
  id: number; code: string; name: string; venue: string; category: string;
  dateTime: string; ticketPrice: number; seatsAvailable: number;
};

export type BookingItem = {
  id: number; tickets: number; totalPrice: number; createdAt: string;
  status: "CONFIRMED" | "CANCELLED"; event: EventItem;
};

import { EventItem } from "../types";

export type EventPayload = {
  code: string; name: string; venue: string; category: string;
  dateTime: string; ticketPrice: number; seatsAvailable: number;
};

export function EventForm(_props: { initial?: EventItem; onSubmit: (values: EventPayload) => void; onCancel?: () => void }) {
  return null;
}

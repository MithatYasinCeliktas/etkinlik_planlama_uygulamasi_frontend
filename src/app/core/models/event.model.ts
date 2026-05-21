/** Backend eventStatus enum ile birebir uyumlu */
export enum EventStatus {
  YAYINDA = 'YAYINDA',
  YAYIN_DURDURULDU = 'YAYIN_DURDURULDU',
  ARSIVLENDI = 'ARSIVLENDI',
}

export interface Event {
  id: number;
  title: string;
  date: string;
  time: string;
  location: string;
  description: string;
  category: string;
  status: EventStatus;
  ownerFullName?: string;
  participantCount?: number;
}

export interface EventCreateRequest {
  title: string;
  date: string;
  time: string;
  location: string;
  description: string;
  category: string;
}

export interface EventUpdateRequest extends EventCreateRequest {
  id: number;
  status?: EventStatus;
}

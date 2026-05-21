import { Injectable, inject, signal, computed } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map, tap } from 'rxjs';
import {
  Event,
  PaginatedResponse,
  EventStatus,
  EventCreateRequest,
  EventUpdateRequest,
} from '../models';
import { environment } from '../../../environments/environment';
import {
  formatDateForApi,
  formatTimeForApi,
  formatTimeForInput,
} from '../utils/event-date.util';

@Injectable({ providedIn: 'root' })
export class EventService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiBaseUrl}/events`;

  private readonly eventsSignal = signal<Event[]>([]);
  readonly events = computed(() => this.eventsSignal());

  getEvents(
    page = 0,
    size = 10,
    search?: string
  ): Observable<PaginatedResponse<Event>> {
    let params = new HttpParams().set('page', page).set('size', size);
    if (search?.trim()) {
      params = params.set('search', search);
    }
    return this.http
      .get<PaginatedResponse<Event>>(this.apiUrl, { params })
      .pipe(tap((res) => this.eventsSignal.set(res.content)));
  }

  getMyEvents(): Observable<Event[]> {
    return this.http.get<Event[]>(`${this.apiUrl}/me`);
  }

  getEventById(id: number): Observable<Event> {
    return this.http.get<Event>(`${this.apiUrl}/${id}`);
  }

  createEvent(event: EventCreateRequest): Observable<Event> {
    const body = this.normalizeCreatePayload(event);
    return this.http.post<Event>(this.apiUrl, body).pipe(
      tap((newEvent) =>
        this.eventsSignal.update((events) => [newEvent, ...events])
      )
    );
  }

  updateEvent(event: EventUpdateRequest): Observable<Event> {
    const body = this.normalizeUpdatePayload(event);
    return this.http.put<Event>(this.apiUrl, body).pipe(
      tap((updated) =>
        this.eventsSignal.update((events) =>
          events.map((e) => (e.id === updated.id ? updated : e))
        )
      )
    );
  }

  deleteEvent(id: number): Observable<void> {
    return this.http
      .delete(`${this.apiUrl}/${id}`, { responseType: 'text' })
      .pipe(
        map(() => undefined),
        tap(() =>
          this.eventsSignal.update((events) => events.filter((e) => e.id !== id))
        )
      );
  }

  updateEventStatus(event: Event, status: EventStatus): Observable<Event> {
    const payload: EventUpdateRequest = {
      id: event.id,
      title: event.title,
      date: formatDateForApi(event.date),
      time: formatTimeForApi(formatTimeForInput(event.time)),
      location: event.location,
      description: event.description ?? '',
      category: event.category,
      status,
    };
    return this.updateEvent(payload);
  }

  private normalizeCreatePayload(event: EventCreateRequest): EventCreateRequest {
    return {
      ...event,
      date: formatDateForApi(event.date),
      time: formatTimeForApi(event.time),
      description: event.description ?? '',
    };
  }

  private normalizeUpdatePayload(event: EventUpdateRequest): EventUpdateRequest {
    return {
      ...event,
      date: formatDateForApi(event.date),
      time: formatTimeForApi(event.time),
      description: event.description ?? '',
    };
  }
}

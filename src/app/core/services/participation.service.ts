import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { Event } from '../models';
import { environment } from '../../../environments/environment';

interface JoinedStatusResponse {
  joined: boolean;
}

@Injectable({ providedIn: 'root' })
export class ParticipationService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiBaseUrl}/participations`;

  getMyJoinedEvents(): Observable<Event[]> {
    return this.http.get<Event[]>(`${this.apiUrl}/my`);
  }

  checkJoined(eventId: number): Observable<boolean> {
    return this.http
      .get<JoinedStatusResponse>(`${this.apiUrl}/${eventId}/joined`)
      .pipe(map((res) => res.joined));
  }

  joinEvent(eventId: number): Observable<string> {
    return this.http.post(`${this.apiUrl}/${eventId}/join`, null, {
      responseType: 'text',
    });
  }

  leaveEvent(eventId: number): Observable<string> {
    return this.http.delete(`${this.apiUrl}/${eventId}/leave`, {
      responseType: 'text',
    });
  }

  getParticipants(eventId: number): Observable<string[]> {
    return this.http.get<string[]>(`${this.apiUrl}/${eventId}/participants`);
  }
}

import { Component, inject, OnInit, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { ParticipationService } from '../../../core/services/participation.service';
import { Event } from '../../../core/models';
import { formatTimeForInput } from '../../../core/utils/event-date.util';
import { extractApiErrorMessage } from '../../../core/utils/http-error.util';

@Component({
  selector: 'app-my-joined-events',
  standalone: true,
  imports: [DatePipe, RouterLink],
  templateUrl: './my-joined-events.component.html',
})
export class MyJoinedEventsComponent implements OnInit {
  private readonly participationService = inject(ParticipationService);

  readonly events = signal<Event[]>([]);
  readonly loading = signal(false);
  readonly actionLoadingId = signal<number | null>(null);
  readonly actionError = signal<string | null>(null);

  ngOnInit(): void {
    this.loadEvents();
  }

  loadEvents(): void {
    this.loading.set(true);
    this.actionError.set(null);
    this.participationService.getMyJoinedEvents().subscribe({
      next: (data) => {
        this.events.set(data);
        this.loading.set(false);
      },
      error: (err: HttpErrorResponse) => {
        this.loading.set(false);
        this.actionError.set(extractApiErrorMessage(err));
      },
    });
  }

  leaveEvent(eventId: number): void {
    if (!confirm('Bu etkinlik kaydınızı silmek istediğinize emin misiniz?')) {
      return;
    }
    this.actionLoadingId.set(eventId);
    this.actionError.set(null);
    this.participationService.leaveEvent(eventId).subscribe({
      next: () => {
        this.actionLoadingId.set(null);
        this.loadEvents();
      },
      error: (err: HttpErrorResponse) => {
        this.actionLoadingId.set(null);
        this.actionError.set(extractApiErrorMessage(err));
      },
    });
  }

  displayTime(time: string): string {
    return formatTimeForInput(time);
  }
}

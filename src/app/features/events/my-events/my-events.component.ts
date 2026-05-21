import { Component, inject, OnInit, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { EventService } from '../../../core/services/event.service';
import { ParticipationService } from '../../../core/services/participation.service';
import { Event, EventStatus } from '../../../core/models';
import { formatTimeForInput } from '../../../core/utils/event-date.util';
import { extractApiErrorMessage } from '../../../core/utils/http-error.util';

@Component({
  selector: 'app-my-events',
  standalone: true,
  imports: [DatePipe, RouterLink],
  templateUrl: './my-events.component.html',
})
export class MyEventsComponent implements OnInit {
  private readonly eventService = inject(EventService);
  private readonly participationService = inject(ParticipationService);

  readonly events = signal<Event[]>([]);
  readonly loading = signal(false);
  readonly actionError = signal<string | null>(null);
  readonly participants = signal<string[]>([]);
  readonly participantsLoading = signal(false);
  readonly selectedEventTitle = signal('');
  readonly EventStatus = EventStatus;

  ngOnInit(): void {
    this.loadEvents();
  }

  loadEvents(): void {
    this.loading.set(true);
    this.actionError.set(null);
    this.eventService.getMyEvents().subscribe({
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

  deleteEvent(id: number): void {
    if (!confirm('Bu etkinliği silmek istediğinize emin misiniz?')) {
      return;
    }
    this.actionError.set(null);
    this.eventService.deleteEvent(id).subscribe({
      next: () => this.loadEvents(),
      error: (err: HttpErrorResponse) =>
        this.actionError.set(extractApiErrorMessage(err)),
    });
  }

  changeStatus(event: Event, status: EventStatus): void {
    this.actionError.set(null);
    this.eventService.updateEventStatus(event, status).subscribe({
      next: () => this.loadEvents(),
      error: (err: HttpErrorResponse) =>
        this.actionError.set(extractApiErrorMessage(err)),
    });
  }

  openParticipants(event: Event): void {
    this.selectedEventTitle.set(event.title);
    this.participantsLoading.set(true);
    this.participants.set([]);
    this.participationService.getParticipants(event.id).subscribe({
      next: (list) => {
        this.participants.set(list);
        this.participantsLoading.set(false);
      },
      error: (err: HttpErrorResponse) => {
        this.participantsLoading.set(false);
        this.actionError.set(extractApiErrorMessage(err));
      },
    });
  }

  displayTime(time: string): string {
    return formatTimeForInput(time);
  }

  statusLabel(status: EventStatus): string {
    switch (status) {
      case EventStatus.YAYINDA:
        return 'Yayında';
      case EventStatus.YAYIN_DURDURULDU:
        return 'Yayın Durduruldu';
      case EventStatus.ARSIVLENDI:
        return 'Arşivlendi';
      default:
        return status;
    }
  }
}

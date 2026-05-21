import { Component, inject, OnInit, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { EventService } from '../../../core/services/event.service';
import { AuthService } from '../../../core/services/auth.service';
import { ParticipationService } from '../../../core/services/participation.service';
import { Event } from '../../../core/models';
import { formatTimeForInput } from '../../../core/utils/event-date.util';
import { extractApiErrorMessage } from '../../../core/utils/http-error.util';

@Component({
  selector: 'app-event-detail',
  standalone: true,
  imports: [DatePipe],
  templateUrl: './event-detail.component.html',
})
export class EventDetailComponent implements OnInit {
  readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly eventService = inject(EventService);
  private readonly authService = inject(AuthService);
  private readonly participationService = inject(ParticipationService);

  readonly event = signal<Event | null>(null);
  readonly loading = signal(true);
  readonly actionLoading = signal(false);
  readonly isJoined = signal(false);
  readonly participantCount = signal(0);
  readonly actionError = signal<string | null>(null);
  readonly isAuthenticated = this.authService.isAuthenticated;

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.loadEvent(+id);
    } else {
      void this.router.navigate(['/events']);
    }
  }

  loadEvent(id: number): void {
    this.loading.set(true);
    this.actionError.set(null);
    this.eventService.getEventById(id).subscribe({
      next: (data) => {
        this.event.set(data);
        this.loadParticipantCount(id);
        if (this.isAuthenticated()) {
          this.checkJoinedStatus(id);
        } else {
          this.loading.set(false);
        }
      },
      error: () => {
        this.loading.set(false);
        void this.router.navigate(['/events']);
      },
    });
  }

  checkJoinedStatus(eventId: number): void {
    this.participationService.checkJoined(eventId).subscribe({
      next: (joined) => {
        this.isJoined.set(joined);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  loadParticipantCount(eventId: number): void {
    this.participationService.getParticipants(eventId).subscribe({
      next: (list) => this.participantCount.set(list.length),
    });
  }

  toggleParticipation(): void {
    if (!this.isAuthenticated()) {
      void this.router.navigate(['/login']);
      return;
    }
    const current = this.event();
    if (!current) return;

    this.actionLoading.set(true);
    this.actionError.set(null);

    if (this.isJoined()) {
      this.participationService.leaveEvent(current.id).subscribe({
        next: () => {
          this.isJoined.set(false);
          this.participantCount.update((c) => Math.max(0, c - 1));
          this.actionLoading.set(false);
        },
        error: (err: HttpErrorResponse) => {
          this.actionLoading.set(false);
          this.actionError.set(extractApiErrorMessage(err));
        },
      });
    } else {
      this.participationService.joinEvent(current.id).subscribe({
        next: () => {
          this.isJoined.set(true);
          this.participantCount.update((c) => c + 1);
          this.actionLoading.set(false);
        },
        error: (err: HttpErrorResponse) => {
          this.actionLoading.set(false);
          this.actionError.set(extractApiErrorMessage(err));
        },
      });
    }
  }

  displayTime(time: string): string {
    return formatTimeForInput(time);
  }
}

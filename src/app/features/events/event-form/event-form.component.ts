import { Component, inject, OnInit, signal } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { EventService } from '../../../core/services/event.service';
import { EventCreateRequest, EventStatus, EventUpdateRequest } from '../../../core/models';
import { formatDateForInput, formatTimeForInput } from '../../../core/utils/event-date.util';
import { extractApiErrorMessage } from '../../../core/utils/http-error.util';

function futureDateValidator(control: AbstractControl): ValidationErrors | null {
  const value = control.value as string;
  if (!value) return null;
  const selected = new Date(value);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return selected > today ? null : { pastDate: true };
}

@Component({
  selector: 'app-event-form',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './event-form.component.html',
})
export class EventFormComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly eventService = inject(EventService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  readonly isEditMode = signal(false);
  readonly eventId = signal<number | null>(null);
  readonly loading = signal(false);
  readonly formError = signal<string | null>(null);
  readonly EventStatus = EventStatus;

  readonly eventForm = this.fb.nonNullable.group({
    title: ['', Validators.required],
    date: ['', Validators.required],
    time: ['', Validators.required],
    location: ['', Validators.required],
    description: [''],
    category: ['', Validators.required],
    status: [EventStatus.YAYINDA],
  });

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEditMode.set(true);
      this.eventId.set(+id);
      this.configureDateValidators();
      this.loadEvent(+id);
    } else {
      this.configureDateValidators();
    }
  }

  private configureDateValidators(): void {
    const dateControl = this.eventForm.controls.date;
    if (this.isEditMode()) {
      dateControl.setValidators([Validators.required]);
    } else {
      dateControl.setValidators([Validators.required, futureDateValidator]);
    }
    dateControl.updateValueAndValidity();
  }

  loadEvent(id: number): void {
    this.loading.set(true);
    this.eventService.getEventById(id).subscribe({
      next: (event) => {
        this.eventForm.patchValue({
          title: event.title,
          date: formatDateForInput(event.date),
          time: formatTimeForInput(event.time),
          location: event.location,
          description: event.description ?? '',
          category: event.category,
          status: event.status,
        });
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        void this.router.navigate(['/events/my-events']);
      },
    });
  }

  onSubmit(): void {
    this.formError.set(null);
    if (this.eventForm.invalid) {
      this.eventForm.markAllAsTouched();
      this.formError.set('Lütfen zorunlu alanları kontrol edin.');
      return;
    }

    this.loading.set(true);
    const raw = this.eventForm.getRawValue();

    if (this.isEditMode() && this.eventId()) {
      const payload: EventUpdateRequest = {
        id: this.eventId()!,
        title: raw.title,
        date: raw.date,
        time: raw.time,
        location: raw.location,
        description: raw.description,
        category: raw.category,
        status: raw.status,
      };
      this.eventService.updateEvent(payload).subscribe({
        next: () => void this.router.navigate(['/events/my-events']),
        error: (err: HttpErrorResponse) => this.handleError(err),
      });
    } else {
      const payload: EventCreateRequest = {
        title: raw.title,
        date: raw.date,
        time: raw.time,
        location: raw.location,
        description: raw.description,
        category: raw.category,
      };
      this.eventService.createEvent(payload).subscribe({
        next: () => void this.router.navigate(['/events/my-events']),
        error: (err: HttpErrorResponse) => this.handleError(err),
      });
    }
  }

  private handleError(err: HttpErrorResponse): void {
    this.loading.set(false);
    this.formError.set(extractApiErrorMessage(err));
  }
}

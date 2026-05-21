import { Component, inject, OnInit, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { debounceTime, distinctUntilChanged } from 'rxjs';
import { EventService } from '../../../core/services/event.service';
import { PaginatedResponse, Event } from '../../../core/models';
import { formatTimeForInput } from '../../../core/utils/event-date.util';

@Component({
  selector: 'app-event-list',
  standalone: true,
  imports: [DatePipe, RouterLink, ReactiveFormsModule],
  templateUrl: './event-list.component.html',
})
export class EventListComponent implements OnInit {
  private readonly eventService = inject(EventService);

  readonly paginatedData = signal<PaginatedResponse<Event> | null>(null);
  readonly loading = signal(false);
  readonly searchControl = new FormControl('', { nonNullable: true });

  ngOnInit(): void {
    this.loadEvents(0);
    this.searchControl.valueChanges
      .pipe(debounceTime(400), distinctUntilChanged())
      .subscribe((term) => this.loadEvents(0, term));
  }

  loadEvents(page: number, search?: string): void {
    this.loading.set(true);
    const term =
      search !== undefined ? search : this.searchControl.value || undefined;

    this.eventService.getEvents(page, 9, term).subscribe({
      next: (data) => {
        this.paginatedData.set(this.filterBySearch(data, term));
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  /** Backend arama yoksa mevcut sayfada istemci tarafı filtre */
  private filterBySearch(
    data: PaginatedResponse<Event>,
    search?: string
  ): PaginatedResponse<Event> {
    if (!search?.trim()) {
      return data;
    }
    const q = search.trim().toLowerCase();
    const filtered = data.content.filter(
      (e) =>
        e.title.toLowerCase().includes(q) ||
        e.category.toLowerCase().includes(q) ||
        e.location.toLowerCase().includes(q)
    );
    return { ...data, content: filtered };
  }

  changePage(page: number): void {
    const data = this.paginatedData();
    if (data && page >= 0 && page < data.totalPages) {
      this.loadEvents(page);
    }
  }

  displayTime(time: string): string {
    return formatTimeForInput(time);
  }

  getPagesArray(totalPages: number): number[] {
    return Array.from({ length: totalPages }, (_, i) => i);
  }
}

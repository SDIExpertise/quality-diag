import { Component, inject, signal, OnInit, OnDestroy } from '@angular/core'
import { CommonModule } from '@angular/common'
import { Router } from '@angular/router'
import { ReactiveFormsModule, FormControl } from '@angular/forms'
import { LucideAngularModule, CalendarCheck, ChevronLeft, ChevronRight, Search } from 'lucide-angular'
import { ApiService } from '../../core/services/api.service'
import { BookingAdminDto, PageResponse } from '../../core/models/api.models'
import { catchError, of, Subject, takeUntil } from 'rxjs'

@Component({
  selector: 'app-bookings-list',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, LucideAngularModule],
  template: `
    <div class="page">
      <div class="page-header">
        <div>
          <h2 class="page-title">Réservations</h2>
          <p class="page-sub">Gestion des réservations de diagnostics</p>
        </div>
      </div>

      <!-- Filters -->
      <div class="filters-bar">
        <select [formControl]="statusFilter" class="filter-select">
          <option value="">Tous les statuts</option>
          <option value="CONFIRMED">Confirmé</option>
          <option value="TO_RESCHEDULE">À reprogrammer</option>
          <option value="CANCELLED">Annulé</option>
          <option value="COMPLETED">Terminé</option>
        </select>
        <input type="date" [formControl]="fromFilter" class="filter-select" placeholder="Du" />
        <input type="date" [formControl]="toFilter" class="filter-select" placeholder="Au" />
        <button class="btn-secondary" (click)="applyFilters()">
          <lucide-angular [img]="SearchIcon" size="16"></lucide-angular>
          Filtrer
        </button>
      </div>

      <!-- Loading -->
      <div class="loading-bar" *ngIf="loading()"></div>

      <!-- Error -->
      <div class="error-msg" *ngIf="error()">{{ error() }}</div>

      <!-- Table -->
      <div class="table-card">
        <div class="table-wrapper">
          <table class="data-table">
            <thead>
              <tr>
                <th>Référence</th>
                <th>Client</th>
                <th>Date / Heure</th>
                <th>Diagnostics</th>
                <th>Montant</th>
                <th>Statut</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <!-- Skeleton -->
              <ng-container *ngIf="loading() && bookings().length === 0">
                <tr class="skeleton-row" *ngFor="let i of [1,2,3]">
                  <td><div class="skel-line"></div></td>
                  <td><div class="skel-line"></div></td>
                  <td><div class="skel-line skel-short"></div></td>
                  <td><div class="skel-line"></div></td>
                  <td><div class="skel-line skel-short"></div></td>
                  <td><div class="skel-line skel-short"></div></td>
                  <td><div class="skel-line skel-short"></div></td>
                </tr>
              </ng-container>

              <tr
                *ngFor="let booking of bookings()"
                class="clickable-row"
                (click)="navigateToDetail(booking.bookingId)"
              >
                <td class="cell-bold">{{ booking.reference }}</td>
                <td>
                  <div class="cell-bold">{{ booking.customerName }}</div>
                  <div class="cell-muted" style="font-size:12px">{{ booking.customerEmail }}</div>
                </td>
                <td class="cell-nowrap">
                  <div>{{ formatDate(booking.slotDate) }}</div>
                  <div class="cell-muted" style="font-size:12px">{{ booking.slotStart }} – {{ booking.slotEnd }}</div>
                </td>
                <td>
                  <div class="diag-chips">
                    <span class="diag-chip" *ngFor="let d of booking.diagnostics">{{ d }}</span>
                  </div>
                </td>
                <td class="cell-nowrap">{{ formatAmount(booking.totalEurCents) }}</td>
                <td>
                  <span class="badge" [class]="bookingBadgeClass(booking.status)">
                    {{ bookingStatusLabel(booking.status) }}
                  </span>
                </td>
                <td (click)="$event.stopPropagation()">
                  <button class="action-btn" title="Voir le détail" (click)="navigateToDetail(booking.bookingId)">
                    <lucide-angular [img]="CalendarCheckIcon" size="15"></lucide-angular>
                  </button>
                </td>
              </tr>

              <tr *ngIf="bookings().length === 0 && !loading()">
                <td colspan="7" class="empty-row">
                  <div class="empty-state">
                    <lucide-angular [img]="CalendarCheckIcon" size="32" color="#9ca3af"></lucide-angular>
                    <p>Aucune réservation trouvée</p>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Pagination -->
        <div class="pagination" *ngIf="totalPages() > 1">
          <button class="page-btn" [disabled]="currentPage() === 0" (click)="prevPage()">
            <lucide-angular [img]="ChevLeftIcon" size="16"></lucide-angular>
          </button>
          <span class="page-info">Page {{ currentPage() + 1 }} / {{ totalPages() }}</span>
          <button class="page-btn" [disabled]="currentPage() >= totalPages() - 1" (click)="nextPage()">
            <lucide-angular [img]="ChevRightIcon" size="16"></lucide-angular>
          </button>
        </div>
      </div>
    </div>
  `,
  styleUrl: './bookings-list.component.scss'
})
export class BookingsListComponent implements OnInit, OnDestroy {
  private apiService = inject(ApiService)
  private router = inject(Router)
  private destroy$ = new Subject<void>()

  CalendarCheckIcon = CalendarCheck
  ChevLeftIcon = ChevronLeft
  ChevRightIcon = ChevronRight
  SearchIcon = Search

  loading = signal(false)
  error = signal<string | null>(null)
  bookings = signal<BookingAdminDto[]>([])
  currentPage = signal(0)
  totalPages = signal(0)
  pageSize = 20

  statusFilter = new FormControl('')
  fromFilter = new FormControl('')
  toFilter = new FormControl('')

  ngOnInit(): void {
    this.loadBookings()
  }

  ngOnDestroy(): void {
    this.destroy$.next()
    this.destroy$.complete()
  }

  applyFilters(): void {
    this.currentPage.set(0)
    this.loadBookings()
  }

  private loadBookings(): void {
    this.loading.set(true)
    this.error.set(null)

    const params: Record<string, string> = {
      page: String(this.currentPage()),
      size: String(this.pageSize),
    }
    if (this.statusFilter.value) params['status'] = this.statusFilter.value
    if (this.fromFilter.value) params['from'] = this.fromFilter.value
    if (this.toFilter.value) params['to'] = this.toFilter.value

    this.apiService.get<PageResponse<BookingAdminDto>>('/v1/admin/bookings', params).pipe(
      catchError(() => of({ success: false, data: null as unknown as PageResponse<BookingAdminDto>, message: 'Erreur lors du chargement' }))
    ).subscribe(res => {
      this.loading.set(false)
      if (res.success && res.data) {
        this.bookings.set(res.data.content ?? [])
        this.totalPages.set(res.data.totalPages ?? 0)
      } else {
        this.bookings.set([])
        if (!res.success) this.error.set('Impossible de charger les réservations.')
      }
    })
  }

  prevPage(): void {
    if (this.currentPage() > 0) {
      this.currentPage.update(p => p - 1)
      this.loadBookings()
    }
  }

  nextPage(): void {
    if (this.currentPage() < this.totalPages() - 1) {
      this.currentPage.update(p => p + 1)
      this.loadBookings()
    }
  }

  navigateToDetail(id: string): void {
    this.router.navigate(['/bookings', id])
  }

  formatDate(dateStr: string): string {
    if (!dateStr) return '-'
    try {
      return new Date(dateStr).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' })
    } catch { return '-' }
  }

  formatAmount(cents: number): string {
    return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(cents / 100)
  }

  bookingBadgeClass(status: string): string {
    const map: Record<string, string> = {
      CONFIRMED: 'badge-confirmed',
      TO_RESCHEDULE: 'badge-to_reschedule',
      CANCELLED: 'badge-cancelled',
      COMPLETED: 'badge-completed',
    }
    return map[status] ?? 'badge-pending'
  }

  bookingStatusLabel(status: string): string {
    const map: Record<string, string> = {
      CONFIRMED: 'Confirmé',
      TO_RESCHEDULE: 'À reprogrammer',
      CANCELLED: 'Annulé',
      COMPLETED: 'Terminé',
    }
    return map[status] ?? status
  }
}

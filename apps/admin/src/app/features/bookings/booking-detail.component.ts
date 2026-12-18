import { Component, inject, signal, OnInit } from '@angular/core'
import { CommonModule } from '@angular/common'
import { ActivatedRoute, RouterLink } from '@angular/router'
import { FormsModule } from '@angular/forms'
import { LucideAngularModule, ArrowLeft, CalendarCheck, User, FileText, Save, ChevronDown } from 'lucide-angular'
import { ApiService } from '../../core/services/api.service'
import { BookingAdminDto } from '../../core/models/api.models'
import { catchError, of } from 'rxjs'

type AllowedTransition = { label: string; value: string }

const TRANSITIONS: Record<string, AllowedTransition[]> = {
  CONFIRMED: [
    { label: 'À reprogrammer', value: 'TO_RESCHEDULE' },
    { label: 'Annuler', value: 'CANCELLED' },
  ],
  TO_RESCHEDULE: [
    { label: 'Confirmer', value: 'CONFIRMED' },
  ],
}

@Component({
  selector: 'app-booking-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule, LucideAngularModule],
  template: `
    <div class="page">
      <!-- Back -->
      <a routerLink="/bookings" class="back-link">
        <lucide-angular [img]="ArrowLeftIcon" size="16"></lucide-angular>
        Retour aux réservations
      </a>

      <!-- Loading -->
      <div class="loading-bar" *ngIf="loading()"></div>
      <div class="error-msg" *ngIf="error()">{{ error() }}</div>

      <ng-container *ngIf="booking() as b">
        <!-- Header -->
        <div class="detail-header">
          <div class="detail-header-left">
            <h2 class="page-title">Réservation {{ b.reference }}</h2>
            <span class="badge" [class]="badgeClass(b.status)">{{ statusLabel(b.status) }}</span>
          </div>
          <div class="status-change" *ngIf="availableTransitions().length > 0">
            <label class="form-label">Modifier le statut</label>
            <div class="status-select-row">
              <select class="filter-select" [(ngModel)]="selectedTransition">
                <option value="">Choisir...</option>
                <option *ngFor="let t of availableTransitions()" [value]="t.value">{{ t.label }}</option>
              </select>
              <button class="btn-primary" [disabled]="!selectedTransition || savingStatus()" (click)="changeStatus()">
                <lucide-angular [img]="ChevDownIcon" size="16"></lucide-angular>
                Appliquer
              </button>
            </div>
            <div class="success-msg" *ngIf="statusSuccess()">Statut mis à jour.</div>
            <div class="error-msg" *ngIf="statusError()">{{ statusError() }}</div>
          </div>
        </div>

        <!-- Two columns -->
        <div class="detail-grid">
          <!-- Left: Créneau + Diagnostics -->
          <div class="detail-col">
            <div class="detail-card">
              <h3 class="card-title">
                <lucide-angular [img]="CalendarCheckIcon" size="16"></lucide-angular>
                Créneau
              </h3>
              <div class="info-list">
                <div class="info-row">
                  <span class="info-label">Date</span>
                  <span class="info-val">{{ formatDate(b.slotDate) }}</span>
                </div>
                <div class="info-row">
                  <span class="info-label">Horaire</span>
                  <span class="info-val">{{ b.slotStart }} – {{ b.slotEnd }}</span>
                </div>
                <div class="info-row" *ngIf="b.assignedDiagnosticianName">
                  <span class="info-label">Diagnostiqueur</span>
                  <span class="info-val">{{ b.assignedDiagnosticianName }}</span>
                </div>
              </div>
            </div>

            <div class="detail-card">
              <h3 class="card-title">
                <lucide-angular [img]="FileTextIcon" size="16"></lucide-angular>
                Diagnostics &amp; Montant
              </h3>
              <div class="diag-list">
                <span class="diag-chip" *ngFor="let d of b.diagnostics">{{ d }}</span>
              </div>
              <div class="amount-row">
                <span class="amount-label">Total TTC</span>
                <span class="amount-val">{{ formatAmount(b.totalEurCents) }}</span>
              </div>
            </div>
          </div>

          <!-- Right: Client + Notes -->
          <div class="detail-col">
            <div class="detail-card">
              <h3 class="card-title">
                <lucide-angular [img]="UserIcon" size="16"></lucide-angular>
                Client
              </h3>
              <div class="info-list">
                <div class="info-row">
                  <span class="info-label">Nom</span>
                  <span class="info-val cell-bold">{{ b.customerName }}</span>
                </div>
                <div class="info-row">
                  <span class="info-label">Email</span>
                  <span class="info-val"><a [href]="'mailto:' + b.customerEmail">{{ b.customerEmail }}</a></span>
                </div>
                <div class="info-row">
                  <span class="info-label">Téléphone</span>
                  <span class="info-val">{{ b.customerPhone || '-' }}</span>
                </div>
              </div>
            </div>

            <div class="detail-card">
              <h3 class="card-title">
                <lucide-angular [img]="FileTextIcon" size="16"></lucide-angular>
                Notes internes
              </h3>
              <textarea
                class="form-textarea"
                rows="5"
                placeholder="Notes internes..."
                [(ngModel)]="notesValue"
              ></textarea>
              <div class="notes-actions">
                <button class="btn-primary" [disabled]="savingNotes()" (click)="saveNotes()">
                  <lucide-angular [img]="SaveIcon" size="16"></lucide-angular>
                  Enregistrer
                </button>
                <div class="success-msg" *ngIf="notesSuccess()">Notes enregistrées.</div>
                <div class="error-msg" *ngIf="notesError()">{{ notesError() }}</div>
              </div>
            </div>
          </div>
        </div>
      </ng-container>
    </div>
  `,
  styleUrl: './booking-detail.component.scss'
})
export class BookingDetailComponent implements OnInit {
  private apiService = inject(ApiService)
  private route = inject(ActivatedRoute)

  ArrowLeftIcon = ArrowLeft
  CalendarCheckIcon = CalendarCheck
  UserIcon = User
  FileTextIcon = FileText
  SaveIcon = Save
  ChevDownIcon = ChevronDown

  loading = signal(false)
  error = signal<string | null>(null)
  booking = signal<BookingAdminDto | null>(null)

  selectedTransition = ''
  notesValue = ''

  savingStatus = signal(false)
  statusSuccess = signal(false)
  statusError = signal<string | null>(null)

  savingNotes = signal(false)
  notesSuccess = signal(false)
  notesError = signal<string | null>(null)

  availableTransitions = signal<AllowedTransition[]>([])

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id') ?? ''
    this.loadBooking(id)
  }

  private loadBooking(id: string): void {
    this.loading.set(true)
    this.error.set(null)

    this.apiService.get<BookingAdminDto>(`/v1/admin/bookings/${id}`).pipe(
      catchError(() => of({ success: false, data: null as unknown as BookingAdminDto, message: 'Erreur' }))
    ).subscribe(res => {
      this.loading.set(false)
      if (res.success && res.data) {
        this.booking.set(res.data)
        this.notesValue = res.data.internalNotes ?? ''
        this.availableTransitions.set(TRANSITIONS[res.data.status] ?? [])
      } else {
        this.error.set('Impossible de charger la réservation.')
      }
    })
  }

  changeStatus(): void {
    const b = this.booking()
    if (!b || !this.selectedTransition) return
    if (!confirm(`Passer la réservation au statut "${this.selectedTransition}" ?`)) return

    this.savingStatus.set(true)
    this.statusSuccess.set(false)
    this.statusError.set(null)

    this.apiService.patch<BookingAdminDto>(`/v1/admin/bookings/${b.bookingId}/status`, { status: this.selectedTransition }).pipe(
      catchError(() => of({ success: false, data: null as unknown as BookingAdminDto, message: 'Erreur' }))
    ).subscribe(res => {
      this.savingStatus.set(false)
      if (res.success && res.data) {
        this.booking.set(res.data)
        this.availableTransitions.set(TRANSITIONS[res.data.status] ?? [])
        this.selectedTransition = ''
        this.statusSuccess.set(true)
        setTimeout(() => this.statusSuccess.set(false), 3000)
      } else {
        this.statusError.set('Erreur lors de la mise à jour du statut.')
      }
    })
  }

  saveNotes(): void {
    const b = this.booking()
    if (!b) return

    this.savingNotes.set(true)
    this.notesSuccess.set(false)
    this.notesError.set(null)

    this.apiService.patch<BookingAdminDto>(`/v1/admin/bookings/${b.bookingId}/notes`, { notes: this.notesValue }).pipe(
      catchError(() => of({ success: false, data: null as unknown as BookingAdminDto, message: 'Erreur' }))
    ).subscribe(res => {
      this.savingNotes.set(false)
      if (res.success) {
        this.notesSuccess.set(true)
        setTimeout(() => this.notesSuccess.set(false), 3000)
      } else {
        this.notesError.set('Erreur lors de l\'enregistrement des notes.')
      }
    })
  }

  badgeClass(status: string): string {
    const map: Record<string, string> = {
      CONFIRMED: 'badge-confirmed',
      TO_RESCHEDULE: 'badge-to_reschedule',
      CANCELLED: 'badge-cancelled',
      COMPLETED: 'badge-completed',
    }
    return map[status] ?? 'badge-pending'
  }

  statusLabel(status: string): string {
    const map: Record<string, string> = {
      CONFIRMED: 'Confirmé',
      TO_RESCHEDULE: 'À reprogrammer',
      CANCELLED: 'Annulé',
      COMPLETED: 'Terminé',
    }
    return map[status] ?? status
  }

  formatDate(dateStr: string): string {
    if (!dateStr) return '-'
    try {
      return new Date(dateStr).toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' })
    } catch { return '-' }
  }

  formatAmount(cents: number): string {
    return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(cents / 100)
  }
}

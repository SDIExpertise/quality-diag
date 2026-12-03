import { Component, inject, signal, computed, OnInit } from '@angular/core'
import { CommonModule } from '@angular/common'
import { RouterLink } from '@angular/router'
import { LucideAngularModule, ChevronLeft, ChevronRight, Plus, X } from 'lucide-angular'
import { ApiService } from '../../core/services/api.service'
import { AppointmentDto, PageResponse } from '../../core/models/api.models'
import { catchError, of } from 'rxjs'

@Component({
  selector: 'app-appointments-calendar',
  standalone: true,
  imports: [CommonModule, RouterLink, LucideAngularModule],
  template: `
    <div class="page">
      <div class="page-header">
        <div>
          <h2 class="page-title">Rendez-vous</h2>
          <p class="page-sub">Calendrier des interventions</p>
        </div>
        <a routerLink="/appointments/new" class="btn-primary">
          <lucide-angular [img]="PlusIcon" size="16"></lucide-angular>
          Nouveau RDV
        </a>
      </div>

      <div class="calendar-layout">
        <!-- Calendar -->
        <div class="calendar-card">
          <div class="cal-nav">
            <button class="nav-btn" (click)="prevMonth()">
              <lucide-angular [img]="ChevLeftIcon" size="18"></lucide-angular>
            </button>
            <h3 class="cal-month">{{ currentMonthLabel() }}</h3>
            <button class="nav-btn" (click)="nextMonth()">
              <lucide-angular [img]="ChevRightIcon" size="18"></lucide-angular>
            </button>
          </div>

          <div class="cal-grid">
            <div class="cal-day-header" *ngFor="let d of dayHeaders">{{ d }}</div>
            <div
              *ngFor="let day of calendarDays()"
              class="cal-day"
              [class.other-month]="!day.currentMonth"
              [class.today]="day.isToday"
              [class.selected]="day.date === selectedDate()"
              (click)="selectDay(day.date)"
            >
              <span class="day-num">{{ day.day }}</span>
              <div class="day-dots">
                <span
                  *ngFor="let apt of getAppointmentsForDay(day.date)"
                  class="dot"
                  [class]="'dot-' + apt.status.toLowerCase()"
                ></span>
              </div>
            </div>
          </div>
        </div>

        <!-- Day sidebar -->
        <div class="day-sidebar">
          <h3 class="sidebar-title">{{ selectedDateLabel() }}</h3>
          <div class="loading-bar" *ngIf="loading()"></div>

          <div class="empty-state" *ngIf="dayAppointments().length === 0 && !loading()">
            <p>Aucun RDV ce jour</p>
          </div>

          <div class="apt-list">
            <div
              *ngFor="let apt of dayAppointments()"
              class="apt-card"
              (click)="showDetail(apt)"
            >
              <div class="apt-time-col">
                <div class="apt-time">{{ formatTime(apt.scheduledAt) }}</div>
                <div class="apt-dur">{{ apt.durationMinutes }}min</div>
              </div>
              <div class="apt-body">
                <div class="apt-name">{{ apt.customer.firstName }} {{ apt.customer.lastName }}</div>
                <div class="apt-loc">{{ apt.city }}</div>
                <span class="badge" [class]="'badge-' + apt.status.toLowerCase()">{{ apt.status }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Modal detail -->
      <div class="modal-overlay" *ngIf="selectedApt()" (click)="closeDetail()">
        <div class="modal-card" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <h3 class="modal-title">Détail RDV</h3>
            <button class="close-btn" (click)="closeDetail()">
              <lucide-angular [img]="XIcon" size="16"></lucide-angular>
            </button>
          </div>
          <div class="modal-body" *ngIf="selectedApt()">
            <div class="detail-row"><span>Client</span> <strong>{{ selectedApt()!.customer.firstName }} {{ selectedApt()!.customer.lastName }}</strong></div>
            <div class="detail-row"><span>Date</span> <strong>{{ formatDateTime(selectedApt()!.scheduledAt) }}</strong></div>
            <div class="detail-row"><span>Durée</span> <strong>{{ selectedApt()!.durationMinutes }} min</strong></div>
            <div class="detail-row"><span>Ville</span> <strong>{{ selectedApt()!.city }}</strong></div>
            <div class="detail-row"><span>Statut</span>
              <span class="badge" [class]="'badge-' + selectedApt()!.status.toLowerCase()">{{ selectedApt()!.status }}</span>
            </div>
            <div class="detail-row" *ngIf="selectedApt()!.diagnostician">
              <span>Diagnostiqueur</span>
              <strong>{{ selectedApt()!.diagnostician!.firstName }} {{ selectedApt()!.diagnostician!.lastName }}</strong>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styleUrl: './appointments-calendar.component.scss'
})
export class AppointmentsCalendarComponent implements OnInit {
  private apiService = inject(ApiService)

  PlusIcon = Plus
  ChevLeftIcon = ChevronLeft
  ChevRightIcon = ChevronRight
  XIcon = X

  dayHeaders = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim']

  loading = signal(false)
  appointments = signal<AppointmentDto[]>([])
  currentDate = signal(new Date())
  selectedDate = signal<string>(new Date().toISOString().split('T')[0])
  selectedApt = signal<AppointmentDto | null>(null)

  currentMonthLabel = computed(() => {
    return this.currentDate().toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })
  })

  selectedDateLabel = computed(() => {
    return new Date(this.selectedDate() + 'T00:00:00').toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })
  })

  dayAppointments = computed(() => {
    return this.appointments().filter(a => a.scheduledAt?.startsWith(this.selectedDate()))
  })

  calendarDays = computed(() => {
    const d = this.currentDate()
    const year = d.getFullYear()
    const month = d.getMonth()
    const firstDay = new Date(year, month, 1)
    const lastDay = new Date(year, month + 1, 0)
    const today = new Date().toISOString().split('T')[0]

    // Monday-based week
    let startDow = firstDay.getDay() - 1
    if (startDow < 0) startDow = 6

    const days: { date: string; day: number; currentMonth: boolean; isToday: boolean }[] = []

    for (let i = startDow - 1; i >= 0; i--) {
      const pd = new Date(year, month, -i)
      days.push({ date: pd.toISOString().split('T')[0], day: pd.getDate(), currentMonth: false, isToday: false })
    }

    for (let i = 1; i <= lastDay.getDate(); i++) {
      const nd = new Date(year, month, i)
      const ds = nd.toISOString().split('T')[0]
      days.push({ date: ds, day: i, currentMonth: true, isToday: ds === today })
    }

    const remaining = 42 - days.length
    for (let i = 1; i <= remaining; i++) {
      const nd = new Date(year, month + 1, i)
      days.push({ date: nd.toISOString().split('T')[0], day: nd.getDate(), currentMonth: false, isToday: false })
    }

    return days
  })

  ngOnInit(): void {
    this.loadAppointments()
  }

  private loadAppointments(): void {
    this.loading.set(true)
    const d = this.currentDate()
    const year = d.getFullYear()
    const month = String(d.getMonth() + 1).padStart(2, '0')

    this.apiService.get<PageResponse<AppointmentDto>>('/appointments', {
      month: `${year}-${month}`, size: '100'
    }).pipe(catchError(() => of(null))).subscribe(res => {
      this.loading.set(false)
      if (res?.success) this.appointments.set((res.data as any)?.content ?? [])
    })
  }

  prevMonth(): void {
    const d = this.currentDate()
    this.currentDate.set(new Date(d.getFullYear(), d.getMonth() - 1, 1))
    this.loadAppointments()
  }

  nextMonth(): void {
    const d = this.currentDate()
    this.currentDate.set(new Date(d.getFullYear(), d.getMonth() + 1, 1))
    this.loadAppointments()
  }

  selectDay(date: string): void {
    this.selectedDate.set(date)
  }

  getAppointmentsForDay(date: string): AppointmentDto[] {
    return this.appointments().filter(a => a.scheduledAt?.startsWith(date))
  }

  showDetail(apt: AppointmentDto): void {
    this.selectedApt.set(apt)
  }

  closeDetail(): void {
    this.selectedApt.set(null)
  }

  formatTime(dt: string): string {
    if (!dt) return ''
    try { return new Date(dt).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }) }
    catch { return '' }
  }

  formatDateTime(dt: string): string {
    if (!dt) return ''
    try { return new Date(dt).toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) }
    catch { return '' }
  }
}

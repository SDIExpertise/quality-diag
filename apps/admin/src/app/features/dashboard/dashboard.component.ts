import { Component, inject, signal, OnInit, AfterViewInit, ElementRef, ViewChild } from '@angular/core'
import { CommonModule } from '@angular/common'
import { RouterLink } from '@angular/router'
import { LucideAngularModule, Users, FileText, CheckCircle, Calendar, Wrench, FileCheck, CreditCard, TrendingUp, TrendingDown, Minus, ArrowRight, CalendarCheck, Clock, BriefcaseBusiness } from 'lucide-angular'
import { ApiService } from '../../core/services/api.service'
import { DashboardStatsDto, ProspectDto, AppointmentDto, PageResponse } from '../../core/models/api.models'
import { catchError, of } from 'rxjs'
import { Chart, registerables } from 'chart.js'

Chart.register(...registerables)

interface KpiCard {
  label: string
  value: number | string
  icon: any
  color: string
  bg: string
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, LucideAngularModule],
  template: `
    <div class="dashboard">
      <div class="dashboard-header">
        <div>
          <h2 class="section-title">Tableau de bord</h2>
          <p class="section-sub">Vue d'ensemble de l'activité Quality'Diag</p>
        </div>
      </div>

      <!-- KPI Cards -->
      <div class="kpi-grid" *ngIf="!loading(); else skeleton">
        <div class="kpi-card" *ngFor="let card of kpiCards()">
          <div class="kpi-icon" [style.background]="card.bg">
            <lucide-angular [img]="card.icon" size="20" [style.color]="card.color"></lucide-angular>
          </div>
          <div class="kpi-info">
            <div class="kpi-value">{{ card.value }}</div>
            <div class="kpi-label">{{ card.label }}</div>
          </div>
        </div>
      </div>

      <ng-template #skeleton>
        <div class="kpi-grid">
          <div class="kpi-card skeleton-card" *ngFor="let i of [1,2,3,4,5,6,7,8]">
            <div class="skeleton-icon"></div>
            <div class="skeleton-info">
              <div class="skeleton-line skeleton-value"></div>
              <div class="skeleton-line skeleton-label"></div>
            </div>
          </div>
        </div>
      </ng-template>

      <!-- Charts + Recent -->
      <div class="dashboard-grid">
        <div class="chart-card">
          <h3 class="card-title">Activité mensuelle</h3>
          <div class="chart-wrapper">
            <canvas #activityChart></canvas>
          </div>
        </div>

        <div class="side-card">
          <div class="card-header">
            <h3 class="card-title">Prochains RDV</h3>
            <a routerLink="/appointments" class="card-link">
              Voir tous <lucide-angular [img]="ArrowRightIcon" size="14"></lucide-angular>
            </a>
          </div>

          <div class="empty-state" *ngIf="upcomingAppointments().length === 0 && !loading()">
            <lucide-angular [img]="CalendarIcon" size="32" color="#9ca3af"></lucide-angular>
            <p>Aucun rendez-vous à venir</p>
          </div>

          <div class="appointment-list">
            <div class="appointment-item" *ngFor="let apt of upcomingAppointments()">
              <div class="apt-time">
                <div class="apt-date">{{ formatDate(apt.scheduledAt) }}</div>
                <div class="apt-hour">{{ formatTime(apt.scheduledAt) }}</div>
              </div>
              <div class="apt-info">
                <div class="apt-name">{{ apt.customer.firstName }} {{ apt.customer.lastName }}</div>
                <div class="apt-city">{{ apt.city }}</div>
              </div>
              <span class="apt-status" [class]="'status-' + apt.status.toLowerCase()">
                {{ apt.status }}
              </span>
            </div>
          </div>
        </div>
      </div>

      <!-- Recent Prospects -->
      <div class="table-card">
        <div class="card-header">
          <h3 class="card-title">Dernières demandes</h3>
          <a routerLink="/prospects" class="card-link">
            Voir tous <lucide-angular [img]="ArrowRightIcon" size="14"></lucide-angular>
          </a>
        </div>

        <div class="empty-state" *ngIf="recentProspects().length === 0 && !loading()">
          <lucide-angular [img]="UsersIcon" size="32" color="#9ca3af"></lucide-angular>
          <p>Aucune demande récente</p>
        </div>

        <div class="table-wrapper" *ngIf="recentProspects().length > 0">
          <table class="data-table">
            <thead>
              <tr>
                <th>Nom</th>
                <th>Email</th>
                <th>Source</th>
                <th>Statut</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let prospect of recentProspects()">
                <td class="cell-name">{{ prospect.firstName }} {{ prospect.lastName }}</td>
                <td class="cell-email">{{ prospect.email }}</td>
                <td>{{ prospect.source }}</td>
                <td>
                  <span class="badge" [class]="'badge-' + prospect.status.toLowerCase()">
                    {{ prospect.status }}
                  </span>
                </td>
                <td class="cell-date">{{ formatDate(prospect.createdAt) }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `,
  styleUrl: './dashboard.component.scss'
})
export class DashboardComponent implements OnInit, AfterViewInit {
  @ViewChild('activityChart') chartCanvas!: ElementRef<HTMLCanvasElement>

  private apiService = inject(ApiService)

  loading = signal(true)
  stats = signal<DashboardStatsDto | null>(null)
  recentProspects = signal<ProspectDto[]>([])
  upcomingAppointments = signal<AppointmentDto[]>([])

  ArrowRightIcon = ArrowRight
  CalendarIcon = Calendar
  UsersIcon = Users

  private chart: Chart | null = null

  kpiCards = () => {
    const s = this.stats()
    if (!s) return []
    return [
      { label: 'Nouveaux prospects (30j)', value: s.newProspectsCount, icon: Users, color: '#1769AA', bg: '#dbeafe' },
      { label: 'Devis en attente', value: s.pendingQuotesCount, icon: FileText, color: '#d97706', bg: '#fef3c7' },
      { label: 'Devis acceptés', value: s.acceptedQuotesCount, icon: CheckCircle, color: '#059669', bg: '#d1fae5' },
      { label: 'RDV à venir', value: s.upcomingAppointmentsCount, icon: Calendar, color: '#7c3aed', bg: '#ede9fe' },
      { label: 'Interventions réalisées (30j)', value: s.completedInterventionsCount, icon: Wrench, color: '#0891b2', bg: '#cffafe' },
      { label: 'Rapports en attente', value: s.pendingReportsCount, icon: FileCheck, color: '#dc2626', bg: '#fee2e2' },
      { label: 'Factures impayées', value: s.unpaidInvoicesCount, icon: CreditCard, color: '#ea580c', bg: '#ffedd5' },
      { label: 'Total impayé', value: this.formatCurrency(s.unpaidInvoicesTotal), icon: TrendingUp, color: '#10243A', bg: '#f1f5f9' },
      ...(s.confirmedBookingsCount !== undefined ? [{ label: 'Réservations confirmées', value: s.confirmedBookingsCount, icon: CalendarCheck, color: '#059669', bg: '#d1fae5' }] : []),
      ...(s.todayBookingsCount !== undefined ? [{ label: "Réservations aujourd'hui", value: s.todayBookingsCount, icon: Clock, color: '#0891b2', bg: '#cffafe' }] : []),
      ...(s.pendingLeadsCount !== undefined ? [{ label: 'Leads en attente', value: s.pendingLeadsCount, icon: BriefcaseBusiness, color: '#d97706', bg: '#fef3c7' }] : []),
    ] as KpiCard[]
  }

  ngOnInit(): void {
    this.loadData()
  }

  ngAfterViewInit(): void {
    this.initChart()
  }

  private loadData(): void {
    this.loading.set(true)

    this.apiService.get<DashboardStatsDto>('/dashboard/stats').pipe(
      catchError(() => of({ success: false, data: null as any, message: '' }))
    ).subscribe(res => {
      if (res.success) this.stats.set(res.data)
      this.loading.set(false)
    })

    this.apiService.get<PageResponse<ProspectDto>>('/prospects', { size: '5', sort: 'createdAt,desc' }).pipe(
      catchError(() => of({ success: false, data: null as any, message: '' }))
    ).subscribe(res => {
      if (res.success && res.data?.content) {
        this.recentProspects.set(res.data.content)
      }
    })

    this.apiService.get<PageResponse<AppointmentDto>>('/appointments', { size: '3', upcoming: 'true' }).pipe(
      catchError(() => of({ success: false, data: null as any, message: '' }))
    ).subscribe(res => {
      if (res.success && res.data?.content) {
        this.upcomingAppointments.set(res.data.content)
      }
    })
  }

  private initChart(): void {
    if (!this.chartCanvas) return
    const ctx = this.chartCanvas.nativeElement.getContext('2d')
    if (!ctx) return

    const months = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Jun', 'Jul', 'Aoû', 'Sep', 'Oct', 'Nov', 'Déc']

    this.chart = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: months,
        datasets: [
          {
            label: 'Prospects',
            data: Array(12).fill(0),
            backgroundColor: 'rgba(23, 105, 170, 0.7)',
            borderRadius: 4,
          },
          {
            label: 'Interventions',
            data: Array(12).fill(0),
            backgroundColor: 'rgba(33, 184, 168, 0.7)',
            borderRadius: 4,
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { position: 'top' }
        },
        scales: {
          y: {
            beginAtZero: true,
            ticks: { stepSize: 1 }
          }
        }
      }
    })
  }

  formatDate(dateStr: string): string {
    if (!dateStr) return '-'
    try {
      return new Date(dateStr).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' })
    } catch {
      return '-'
    }
  }

  formatTime(dateStr: string): string {
    if (!dateStr) return ''
    try {
      return new Date(dateStr).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
    } catch {
      return ''
    }
  }

  formatCurrency(value: number): string {
    if (!value && value !== 0) return '-'
    return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(value)
  }
}

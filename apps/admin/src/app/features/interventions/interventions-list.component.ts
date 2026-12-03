import { Component, inject, signal, OnInit, OnDestroy } from '@angular/core'
import { CommonModule } from '@angular/common'
import { RouterLink } from '@angular/router'
import { ReactiveFormsModule, FormControl } from '@angular/forms'
import { LucideAngularModule, Eye, ChevronLeft, ChevronRight, Wrench } from 'lucide-angular'
import { ApiService } from '../../core/services/api.service'
import { InterventionDto, PageResponse } from '../../core/models/api.models'
import { catchError, of, Subject, takeUntil } from 'rxjs'

@Component({
  selector: 'app-interventions-list',
  standalone: true,
  imports: [CommonModule, RouterLink, ReactiveFormsModule, LucideAngularModule],
  template: `
    <div class="page">
      <div class="page-header">
        <div>
          <h2 class="page-title">Interventions</h2>
          <p class="page-sub">Suivi des interventions terrain</p>
        </div>
      </div>

      <div class="filters-bar">
        <select [formControl]="statusFilter" class="filter-select">
          <option value="">Tous les statuts</option>
          <option value="SCHEDULED">Planifiée</option>
          <option value="IN_PROGRESS">En cours</option>
          <option value="COMPLETED">Terminée</option>
          <option value="CANCELLED">Annulée</option>
        </select>
      </div>

      <div class="loading-bar" *ngIf="loading()"></div>

      <div class="table-card">
        <div class="table-wrapper">
          <table class="data-table">
            <thead>
              <tr>
                <th>Client</th>
                <th>Diagnostiqueur</th>
                <th>Statut</th>
                <th>Date planifiée</th>
                <th>Ville</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let item of interventions()">
                <td class="cell-bold">{{ item.customer.firstName }} {{ item.customer.lastName }}</td>
                <td>{{ item.diagnostician ? (item.diagnostician.firstName + ' ' + item.diagnostician.lastName) : '-' }}</td>
                <td>
                  <span class="badge" [class]="'badge-' + item.status.toLowerCase()">{{ statusLabel(item.status) }}</span>
                </td>
                <td class="cell-muted">{{ item.scheduledAt ? formatDate(item.scheduledAt) : '-' }}</td>
                <td>{{ item.city }}</td>
                <td>
                  <div class="actions">
                    <a [routerLink]="'/interventions/' + item.id" class="action-btn" title="Voir">
                      <lucide-angular [img]="EyeIcon" size="15"></lucide-angular>
                    </a>
                  </div>
                </td>
              </tr>
              <tr *ngIf="interventions().length === 0 && !loading()">
                <td colspan="6" class="empty-row">
                  <div class="empty-state">
                    <lucide-angular [img]="WrenchIcon" size="32" color="#9ca3af"></lucide-angular>
                    <p>Aucune intervention trouvée</p>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="pagination" *ngIf="totalPages() > 1">
          <button class="page-btn" [disabled]="currentPage() === 0" (click)="prevPage()">
            <lucide-angular [img]="ChevLeftIcon" size="16"></lucide-angular>
          </button>
          <span class="page-info">{{ currentPage() + 1 }} / {{ totalPages() }}</span>
          <button class="page-btn" [disabled]="currentPage() >= totalPages() - 1" (click)="nextPage()">
            <lucide-angular [img]="ChevRightIcon" size="16"></lucide-angular>
          </button>
        </div>
      </div>
    </div>
  `,
  styleUrl: './interventions-list.component.scss'
})
export class InterventionsListComponent implements OnInit, OnDestroy {
  private apiService = inject(ApiService)
  private destroy$ = new Subject<void>()

  EyeIcon = Eye
  WrenchIcon = Wrench
  ChevLeftIcon = ChevronLeft
  ChevRightIcon = ChevronRight

  loading = signal(false)
  interventions = signal<InterventionDto[]>([])
  currentPage = signal(0)
  totalPages = signal(0)
  statusFilter = new FormControl('')

  ngOnInit(): void {
    this.load()
    this.statusFilter.valueChanges.pipe(takeUntil(this.destroy$)).subscribe(() => { this.currentPage.set(0); this.load() })
  }

  ngOnDestroy(): void { this.destroy$.next(); this.destroy$.complete() }

  private load(): void {
    this.loading.set(true)
    const params: Record<string, string> = { page: String(this.currentPage()), size: '10', sort: 'createdAt,desc' }
    if (this.statusFilter.value) params['status'] = this.statusFilter.value
    this.apiService.get<PageResponse<InterventionDto>>('/interventions', params).pipe(
      catchError(() => of({ success: false, data: null as any, message: '' }))
    ).subscribe(res => {
      this.loading.set(false)
      if (res.success && res.data) { this.interventions.set(res.data.content ?? []); this.totalPages.set(res.data.totalPages ?? 0) }
      else this.interventions.set([])
    })
  }

  prevPage(): void { if (this.currentPage() > 0) { this.currentPage.update(p => p - 1); this.load() } }
  nextPage(): void { if (this.currentPage() < this.totalPages() - 1) { this.currentPage.update(p => p + 1); this.load() } }

  statusLabel(s: string): string {
    const map: Record<string, string> = { SCHEDULED: 'Planifiée', IN_PROGRESS: 'En cours', COMPLETED: 'Terminée', CANCELLED: 'Annulée' }
    return map[s] ?? s
  }

  formatDate(d: string): string {
    if (!d) return '-'
    try { return new Date(d).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' }) }
    catch { return '-' }
  }
}

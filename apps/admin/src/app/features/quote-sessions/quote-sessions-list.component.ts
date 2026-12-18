import { Component, inject, signal, OnInit, OnDestroy } from '@angular/core'
import { CommonModule } from '@angular/common'
import { Router } from '@angular/router'
import { ReactiveFormsModule, FormControl } from '@angular/forms'
import { LucideAngularModule, FileQuestion, ChevronLeft, ChevronRight, ExternalLink } from 'lucide-angular'
import { ApiService } from '../../core/services/api.service'
import { QuoteSessionAdminDto, PageResponse } from '../../core/models/api.models'
import { catchError, of, Subject, takeUntil } from 'rxjs'

@Component({
  selector: 'app-quote-sessions-list',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, LucideAngularModule],
  template: `
    <div class="page">
      <div class="page-header">
        <div>
          <h2 class="page-title">Demandes de devis</h2>
          <p class="page-sub">Sessions de devis en ligne</p>
        </div>
      </div>

      <!-- Filters -->
      <div class="filters-bar">
        <select [formControl]="statusFilter" class="filter-select">
          <option value="">Tous les statuts</option>
          <option value="IN_PROGRESS">En cours</option>
          <option value="QUALIFIED">Qualifié</option>
          <option value="CONVERTED">Converti</option>
          <option value="EXPIRED">Expiré</option>
        </select>
      </div>

      <div class="loading-bar" *ngIf="loading()"></div>
      <div class="error-msg" *ngIf="error()">{{ error() }}</div>

      <!-- Table -->
      <div class="table-card">
        <div class="table-wrapper">
          <table class="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Type projet</th>
                <th>Statut</th>
                <th>Étape</th>
                <th>Diagnostics</th>
                <th>Date</th>
                <th>Lien</th>
              </tr>
            </thead>
            <tbody>
              <tr
                *ngFor="let qs of sessions()"
                class="clickable-row"
                (click)="navigateToDetail(qs.id)"
              >
                <td class="cell-mono">{{ shortId(qs.id) }}</td>
                <td>{{ qs.projectType || '-' }}</td>
                <td>
                  <span class="badge" [class]="sessionBadgeClass(qs.status)">{{ sessionStatusLabel(qs.status) }}</span>
                </td>
                <td class="cell-muted">{{ qs.currentStep || '-' }}</td>
                <td>
                  <div class="diag-chips">
                    <span class="diag-chip" *ngFor="let slug of (qs.selectedDiagSlugs ?? [])">{{ slug }}</span>
                    <span class="cell-muted" *ngIf="!qs.selectedDiagSlugs || qs.selectedDiagSlugs.length === 0">-</span>
                  </div>
                </td>
                <td class="cell-nowrap">{{ formatDate(qs.createdAt) }}</td>
                <td (click)="$event.stopPropagation()">
                  <button class="action-btn" (click)="navigateToDetail(qs.id)" title="Voir détail">
                    <lucide-angular [img]="ExternalLinkIcon" size="15"></lucide-angular>
                  </button>
                </td>
              </tr>

              <tr *ngIf="sessions().length === 0 && !loading()">
                <td colspan="7" class="empty-row">
                  <div class="empty-state">
                    <lucide-angular [img]="FileQuestionIcon" size="32" color="#9ca3af"></lucide-angular>
                    <p>Aucune session trouvée</p>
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
  styleUrl: './quote-sessions-list.component.scss'
})
export class QuoteSessionsListComponent implements OnInit, OnDestroy {
  private apiService = inject(ApiService)
  private router = inject(Router)
  private destroy$ = new Subject<void>()

  FileQuestionIcon = FileQuestion
  ChevLeftIcon = ChevronLeft
  ChevRightIcon = ChevronRight
  ExternalLinkIcon = ExternalLink

  loading = signal(false)
  error = signal<string | null>(null)
  sessions = signal<QuoteSessionAdminDto[]>([])
  currentPage = signal(0)
  totalPages = signal(0)
  pageSize = 20

  statusFilter = new FormControl('')

  ngOnInit(): void {
    this.loadSessions()

    this.statusFilter.valueChanges.pipe(takeUntil(this.destroy$)).subscribe(() => {
      this.currentPage.set(0)
      this.loadSessions()
    })
  }

  ngOnDestroy(): void {
    this.destroy$.next()
    this.destroy$.complete()
  }

  private loadSessions(): void {
    this.loading.set(true)
    this.error.set(null)

    const params: Record<string, string> = {
      page: String(this.currentPage()),
      size: String(this.pageSize),
    }
    if (this.statusFilter.value) params['status'] = this.statusFilter.value

    this.apiService.get<PageResponse<QuoteSessionAdminDto>>('/v1/admin/quote-sessions', params).pipe(
      catchError(() => of({ success: false, data: null as unknown as PageResponse<QuoteSessionAdminDto>, message: '' }))
    ).subscribe(res => {
      this.loading.set(false)
      if (res.success && res.data) {
        this.sessions.set(res.data.content ?? [])
        this.totalPages.set(res.data.totalPages ?? 0)
      } else {
        this.sessions.set([])
        if (!res.success) this.error.set('Impossible de charger les sessions.')
      }
    })
  }

  prevPage(): void {
    if (this.currentPage() > 0) {
      this.currentPage.update(p => p - 1)
      this.loadSessions()
    }
  }

  nextPage(): void {
    if (this.currentPage() < this.totalPages() - 1) {
      this.currentPage.update(p => p + 1)
      this.loadSessions()
    }
  }

  navigateToDetail(id: string): void {
    this.router.navigate(['/quote-sessions', id])
  }

  shortId(id: string): string {
    return id.substring(0, 8)
  }

  sessionBadgeClass(status: string): string {
    const map: Record<string, string> = {
      IN_PROGRESS: 'badge-in_progress',
      QUALIFIED: 'badge-sent',
      CONVERTED: 'badge-confirmed',
      EXPIRED: 'badge-lost',
    }
    return map[status] ?? 'badge-pending'
  }

  sessionStatusLabel(status: string): string {
    const map: Record<string, string> = {
      IN_PROGRESS: 'En cours',
      QUALIFIED: 'Qualifié',
      CONVERTED: 'Converti',
      EXPIRED: 'Expiré',
    }
    return map[status] ?? status
  }

  formatDate(dateStr: string): string {
    if (!dateStr) return '-'
    try {
      return new Date(dateStr).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' })
    } catch { return '-' }
  }
}

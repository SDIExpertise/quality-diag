import { Component, inject, signal, OnInit, OnDestroy } from '@angular/core'
import { CommonModule } from '@angular/common'
import { RouterLink } from '@angular/router'
import { ReactiveFormsModule, FormControl } from '@angular/forms'
import { LucideAngularModule, Plus, Search, Eye, Edit, Trash2, ChevronLeft, ChevronRight } from 'lucide-angular'
import { ApiService } from '../../core/services/api.service'
import { ProspectDto, PageResponse } from '../../core/models/api.models'
import { catchError, of, Subject, takeUntil, debounceTime, distinctUntilChanged } from 'rxjs'

@Component({
  selector: 'app-prospects-list',
  standalone: true,
  imports: [CommonModule, RouterLink, ReactiveFormsModule, LucideAngularModule],
  template: `
    <div class="page">
      <div class="page-header">
        <div>
          <h2 class="page-title">Prospects</h2>
          <p class="page-sub">Gestion des demandes entrantes</p>
        </div>
        <a routerLink="/prospects/new" class="btn-primary">
          <lucide-angular [img]="PlusIcon" size="16"></lucide-angular>
          Nouveau prospect
        </a>
      </div>

      <!-- Filters -->
      <div class="filters-bar">
        <div class="search-wrapper">
          <lucide-angular [img]="SearchIcon" size="16" class="search-icon"></lucide-angular>
          <input
            type="text"
            [formControl]="searchControl"
            placeholder="Rechercher un prospect..."
            class="search-input"
          />
        </div>
        <select [formControl]="statusFilter" class="filter-select">
          <option value="">Tous les statuts</option>
          <option value="NEW">Nouveau</option>
          <option value="CONTACTED">Contacté</option>
          <option value="CONVERTED">Converti</option>
          <option value="LOST">Perdu</option>
        </select>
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
                <th>Nom</th>
                <th>Email</th>
                <th>Téléphone</th>
                <th>Source</th>
                <th>Statut</th>
                <th>Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let prospect of prospects()">
                <td class="cell-bold">{{ prospect.firstName }} {{ prospect.lastName }}</td>
                <td class="cell-muted">{{ prospect.email }}</td>
                <td>{{ prospect.phone || '-' }}</td>
                <td>{{ prospect.source }}</td>
                <td>
                  <span class="badge" [class]="'badge-' + prospect.status.toLowerCase()">
                    {{ statusLabel(prospect.status) }}
                  </span>
                </td>
                <td class="cell-muted cell-nowrap">{{ formatDate(prospect.createdAt) }}</td>
                <td>
                  <div class="actions">
                    <a [routerLink]="'/prospects/' + prospect.id" class="action-btn" title="Voir">
                      <lucide-angular [img]="EyeIcon" size="15"></lucide-angular>
                    </a>
                    <a [routerLink]="'/prospects/' + prospect.id + '/edit'" class="action-btn" title="Modifier">
                      <lucide-angular [img]="EditIcon" size="15"></lucide-angular>
                    </a>
                    <button class="action-btn action-danger" (click)="deleteProspect(prospect)" title="Supprimer">
                      <lucide-angular [img]="TrashIcon" size="15"></lucide-angular>
                    </button>
                  </div>
                </td>
              </tr>
              <tr *ngIf="prospects().length === 0 && !loading()">
                <td colspan="7" class="empty-row">
                  <div class="empty-state">
                    <lucide-angular [img]="SearchIcon" size="32" color="#9ca3af"></lucide-angular>
                    <p>Aucun prospect trouvé</p>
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
          <span class="page-info">{{ currentPage() + 1 }} / {{ totalPages() }}</span>
          <button class="page-btn" [disabled]="currentPage() >= totalPages() - 1" (click)="nextPage()">
            <lucide-angular [img]="ChevRightIcon" size="16"></lucide-angular>
          </button>
        </div>
      </div>
    </div>
  `,
  styleUrl: './prospects-list.component.scss'
})
export class ProspectsListComponent implements OnInit, OnDestroy {
  private apiService = inject(ApiService)
  private destroy$ = new Subject<void>()

  PlusIcon = Plus
  SearchIcon = Search
  EyeIcon = Eye
  EditIcon = Edit
  TrashIcon = Trash2
  ChevLeftIcon = ChevronLeft
  ChevRightIcon = ChevronRight

  loading = signal(false)
  error = signal<string | null>(null)
  prospects = signal<ProspectDto[]>([])
  currentPage = signal(0)
  totalPages = signal(0)
  pageSize = 10

  searchControl = new FormControl('')
  statusFilter = new FormControl('')

  ngOnInit(): void {
    this.loadProspects()

    this.searchControl.valueChanges.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      takeUntil(this.destroy$)
    ).subscribe(() => {
      this.currentPage.set(0)
      this.loadProspects()
    })

    this.statusFilter.valueChanges.pipe(
      takeUntil(this.destroy$)
    ).subscribe(() => {
      this.currentPage.set(0)
      this.loadProspects()
    })
  }

  ngOnDestroy(): void {
    this.destroy$.next()
    this.destroy$.complete()
  }

  private loadProspects(): void {
    this.loading.set(true)
    this.error.set(null)

    const params: Record<string, string> = {
      page: String(this.currentPage()),
      size: String(this.pageSize),
      sort: 'createdAt,desc',
    }
    if (this.searchControl.value) params['search'] = this.searchControl.value
    if (this.statusFilter.value) params['status'] = this.statusFilter.value

    this.apiService.get<PageResponse<ProspectDto>>('/prospects', params).pipe(
      catchError(() => of({ success: false, data: null as any, message: 'Erreur lors du chargement' }))
    ).subscribe(res => {
      this.loading.set(false)
      if (res.success && res.data) {
        this.prospects.set(res.data.content ?? [])
        this.totalPages.set(res.data.totalPages ?? 0)
      } else {
        this.prospects.set([])
      }
    })
  }

  prevPage(): void {
    if (this.currentPage() > 0) {
      this.currentPage.update(p => p - 1)
      this.loadProspects()
    }
  }

  nextPage(): void {
    if (this.currentPage() < this.totalPages() - 1) {
      this.currentPage.update(p => p + 1)
      this.loadProspects()
    }
  }

  deleteProspect(prospect: ProspectDto): void {
    if (!confirm(`Supprimer ${prospect.firstName} ${prospect.lastName} ?`)) return

    this.apiService.delete(`/prospects/${prospect.id}`).pipe(
      catchError(() => of(null))
    ).subscribe(() => {
      this.loadProspects()
    })
  }

  statusLabel(status: string): string {
    const map: Record<string, string> = {
      NEW: 'Nouveau', CONTACTED: 'Contacté', CONVERTED: 'Converti', LOST: 'Perdu'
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

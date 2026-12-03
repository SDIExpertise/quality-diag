import { Component, inject, signal, OnInit, OnDestroy } from '@angular/core'
import { CommonModule } from '@angular/common'
import { RouterLink } from '@angular/router'
import { ReactiveFormsModule, FormControl } from '@angular/forms'
import { LucideAngularModule, Plus, Search, Eye, Edit, Trash2, ChevronLeft, ChevronRight } from 'lucide-angular'
import { ApiService } from '../../core/services/api.service'
import { CustomerDto, PageResponse } from '../../core/models/api.models'
import { catchError, of, Subject, takeUntil, debounceTime, distinctUntilChanged } from 'rxjs'

@Component({
  selector: 'app-customers-list',
  standalone: true,
  imports: [CommonModule, RouterLink, ReactiveFormsModule, LucideAngularModule],
  template: `
    <div class="page">
      <div class="page-header">
        <div>
          <h2 class="page-title">Clients</h2>
          <p class="page-sub">Gestion du portefeuille clients</p>
        </div>
        <a routerLink="/customers/new" class="btn-primary">
          <lucide-angular [img]="PlusIcon" size="16"></lucide-angular>
          Nouveau client
        </a>
      </div>

      <div class="filters-bar">
        <div class="search-wrapper">
          <lucide-angular [img]="SearchIcon" size="16" class="search-icon"></lucide-angular>
          <input type="text" [formControl]="searchControl" placeholder="Rechercher un client..." class="search-input">
        </div>
        <select [formControl]="typeFilter" class="filter-select">
          <option value="">Tous les types</option>
          <option value="INDIVIDUAL">Particulier</option>
          <option value="PROFESSIONAL">Professionnel</option>
          <option value="AGENCY">Agence</option>
        </select>
      </div>

      <div class="loading-bar" *ngIf="loading()"></div>
      <div class="error-msg" *ngIf="error()">{{ error() }}</div>

      <div class="table-card">
        <div class="table-wrapper">
          <table class="data-table">
            <thead>
              <tr>
                <th>Nom / Société</th>
                <th>Email</th>
                <th>Type</th>
                <th>Ville</th>
                <th>Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let customer of customers()">
                <td class="cell-bold">
                  {{ customer.company || (customer.firstName + ' ' + customer.lastName) }}
                </td>
                <td class="cell-muted">{{ customer.email }}</td>
                <td>{{ typeLabel(customer.type) }}</td>
                <td>{{ customer.city }}</td>
                <td class="cell-muted cell-nowrap">{{ formatDate(customer.createdAt) }}</td>
                <td>
                  <div class="actions">
                    <a [routerLink]="'/customers/' + customer.id" class="action-btn" title="Voir">
                      <lucide-angular [img]="EyeIcon" size="15"></lucide-angular>
                    </a>
                    <a [routerLink]="'/customers/' + customer.id + '/edit'" class="action-btn" title="Modifier">
                      <lucide-angular [img]="EditIcon" size="15"></lucide-angular>
                    </a>
                    <button class="action-btn action-danger" (click)="deleteCustomer(customer)" title="Supprimer">
                      <lucide-angular [img]="TrashIcon" size="15"></lucide-angular>
                    </button>
                  </div>
                </td>
              </tr>
              <tr *ngIf="customers().length === 0 && !loading()">
                <td colspan="6" class="empty-row">
                  <div class="empty-state">
                    <lucide-angular [img]="SearchIcon" size="32" color="#9ca3af"></lucide-angular>
                    <p>Aucun client trouvé</p>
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
  styleUrl: './customers-list.component.scss'
})
export class CustomersListComponent implements OnInit, OnDestroy {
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
  customers = signal<CustomerDto[]>([])
  currentPage = signal(0)
  totalPages = signal(0)
  pageSize = 10

  searchControl = new FormControl('')
  typeFilter = new FormControl('')

  ngOnInit(): void {
    this.loadCustomers()
    this.searchControl.valueChanges.pipe(debounceTime(300), distinctUntilChanged(), takeUntil(this.destroy$))
      .subscribe(() => { this.currentPage.set(0); this.loadCustomers() })
    this.typeFilter.valueChanges.pipe(takeUntil(this.destroy$))
      .subscribe(() => { this.currentPage.set(0); this.loadCustomers() })
  }

  ngOnDestroy(): void {
    this.destroy$.next()
    this.destroy$.complete()
  }

  private loadCustomers(): void {
    this.loading.set(true)
    const params: Record<string, string> = { page: String(this.currentPage()), size: String(this.pageSize), sort: 'createdAt,desc' }
    if (this.searchControl.value) params['search'] = this.searchControl.value
    if (this.typeFilter.value) params['type'] = this.typeFilter.value

    this.apiService.get<PageResponse<CustomerDto>>('/customers', params).pipe(
      catchError(() => of({ success: false, data: null as any, message: '' }))
    ).subscribe(res => {
      this.loading.set(false)
      if (res.success && res.data) {
        this.customers.set(res.data.content ?? [])
        this.totalPages.set(res.data.totalPages ?? 0)
      } else {
        this.customers.set([])
      }
    })
  }

  prevPage(): void { if (this.currentPage() > 0) { this.currentPage.update(p => p - 1); this.loadCustomers() } }
  nextPage(): void { if (this.currentPage() < this.totalPages() - 1) { this.currentPage.update(p => p + 1); this.loadCustomers() } }

  deleteCustomer(c: CustomerDto): void {
    if (!confirm(`Supprimer ${c.firstName} ${c.lastName} ?`)) return
    this.apiService.delete(`/customers/${c.id}`).pipe(catchError(() => of(null))).subscribe(() => this.loadCustomers())
  }

  typeLabel(type: string): string {
    const map: Record<string, string> = { INDIVIDUAL: 'Particulier', PROFESSIONAL: 'Professionnel', AGENCY: 'Agence' }
    return map[type] ?? type
  }

  formatDate(d: string): string {
    if (!d) return '-'
    try { return new Date(d).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' }) }
    catch { return '-' }
  }
}

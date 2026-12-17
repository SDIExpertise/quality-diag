import { Component, inject, signal, OnInit, OnDestroy } from '@angular/core'
import { CommonModule } from '@angular/common'
import { RouterLink } from '@angular/router'
import { ReactiveFormsModule, FormControl } from '@angular/forms'
import { LucideAngularModule, Eye, ChevronLeft, ChevronRight, CreditCard, Plus } from 'lucide-angular'
import { ApiService } from '../../core/services/api.service'
import { InvoiceDto, PageResponse } from '../../core/models/api.models'
import { catchError, of, Subject, takeUntil } from 'rxjs'

@Component({
  selector: 'app-invoices-list',
  standalone: true,
  imports: [CommonModule, RouterLink, ReactiveFormsModule, LucideAngularModule],
  template: `
    <div class="page">
      <div class="page-header">
        <div>
          <h2 class="page-title">Factures</h2>
          <p class="page-sub">Gestion de la facturation</p>
        </div>
        <a routerLink="/invoices/new" class="btn-primary">
          <lucide-angular [img]="PlusIcon" size="16"></lucide-angular>
          Nouvelle facture
        </a>
      </div>

      <div class="filters-bar">
        <select [formControl]="statusFilter" class="filter-select">
          <option value="">Tous les statuts</option>
          <option value="DRAFT">Brouillon</option>
          <option value="SENT">Envoyée</option>
          <option value="PAID">Payée</option>
          <option value="UNPAID">Impayée</option>
          <option value="OVERDUE">En retard</option>
        </select>
      </div>

      <div class="loading-bar" *ngIf="loading()"></div>

      <div class="table-card">
        <div class="table-wrapper">
          <table class="data-table">
            <thead>
              <tr>
                <th>N° Facture</th>
                <th>Client</th>
                <th>Montant</th>
                <th>Payé</th>
                <th>Statut</th>
                <th>Échéance</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let inv of invoices()">
                <td class="cell-bold">{{ inv.number }}</td>
                <td>{{ inv.customerName || '-' }}</td>
                <td class="cell-bold">{{ formatCurrency(inv.total) }}</td>
                <td>{{ formatCurrency(inv.paidAmount) }}</td>
                <td>
                  <span class="badge" [class]="'badge-' + inv.status.toLowerCase()">{{ statusLabel(inv.status) }}</span>
                </td>
                <td class="cell-muted">{{ inv.dueDate ? formatDate(inv.dueDate) : '-' }}</td>
                <td>
                  <div class="actions">
                    <a [routerLink]="'/invoices/' + inv.id" class="action-btn" title="Voir">
                      <lucide-angular [img]="EyeIcon" size="15"></lucide-angular>
                    </a>
                  </div>
                </td>
              </tr>
              <tr *ngIf="invoices().length === 0 && !loading()">
                <td colspan="7" class="empty-row">
                  <div class="empty-state">
                    <lucide-angular [img]="CreditCardIcon" size="32" color="#9ca3af"></lucide-angular>
                    <p>Aucune facture trouvée</p>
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
  styleUrl: './invoices-list.component.scss'
})
export class InvoicesListComponent implements OnInit, OnDestroy {
  private apiService = inject(ApiService)
  private destroy$ = new Subject<void>()

  EyeIcon = Eye
  CreditCardIcon = CreditCard
  ChevLeftIcon = ChevronLeft
  ChevRightIcon = ChevronRight
  PlusIcon = Plus

  loading = signal(false)
  invoices = signal<InvoiceDto[]>([])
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
    this.apiService.get<PageResponse<InvoiceDto>>('/invoices', params).pipe(
      catchError(() => of({ success: false, data: null as any, message: '' }))
    ).subscribe(res => {
      this.loading.set(false)
      if (res.success && res.data) { this.invoices.set(res.data.content ?? []); this.totalPages.set(res.data.totalPages ?? 0) }
      else this.invoices.set([])
    })
  }

  prevPage(): void { if (this.currentPage() > 0) { this.currentPage.update(p => p - 1); this.load() } }
  nextPage(): void { if (this.currentPage() < this.totalPages() - 1) { this.currentPage.update(p => p + 1); this.load() } }

  statusLabel(s: string): string {
    const map: Record<string, string> = { DRAFT: 'Brouillon', SENT: 'Envoyée', PAID: 'Payée', UNPAID: 'Impayée', OVERDUE: 'En retard' }
    return map[s] ?? s
  }

  formatDate(d: string): string {
    if (!d) return '-'
    try { return new Date(d).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' }) }
    catch { return '-' }
  }

  formatCurrency(v: number): string {
    return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(v ?? 0)
  }
}

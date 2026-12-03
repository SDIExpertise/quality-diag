import { Component, inject, signal, OnInit, OnDestroy } from '@angular/core'
import { CommonModule } from '@angular/common'
import { RouterLink } from '@angular/router'
import { ReactiveFormsModule, FormControl } from '@angular/forms'
import { LucideAngularModule, Plus, Eye, Send, Wrench, ChevronLeft, ChevronRight } from 'lucide-angular'
import { ApiService } from '../../core/services/api.service'
import { QuoteDto, PageResponse } from '../../core/models/api.models'
import { catchError, of, Subject, takeUntil } from 'rxjs'

@Component({
  selector: 'app-quotes-list',
  standalone: true,
  imports: [CommonModule, RouterLink, ReactiveFormsModule, LucideAngularModule],
  template: `
    <div class="page">
      <div class="page-header">
        <div>
          <h2 class="page-title">Devis</h2>
          <p class="page-sub">Gestion des devis et propositions commerciales</p>
        </div>
        <a routerLink="/quotes/new" class="btn-primary">
          <lucide-angular [img]="PlusIcon" size="16"></lucide-angular>
          Nouveau devis
        </a>
      </div>

      <div class="filters-bar">
        <select [formControl]="statusFilter" class="filter-select">
          <option value="">Tous les statuts</option>
          <option value="DRAFT">Brouillon</option>
          <option value="PENDING">En attente</option>
          <option value="SENT">Envoyé</option>
          <option value="ACCEPTED">Accepté</option>
          <option value="REFUSED">Refusé</option>
        </select>
      </div>

      <div class="loading-bar" *ngIf="loading()"></div>

      <div class="table-card">
        <div class="table-wrapper">
          <table class="data-table">
            <thead>
              <tr>
                <th>N° Devis</th>
                <th>Client</th>
                <th>Montant</th>
                <th>Statut</th>
                <th>Date</th>
                <th>Validité</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let quote of quotes()">
                <td class="cell-bold">{{ quote.number }}</td>
                <td>{{ quote.customer.firstName }} {{ quote.customer.lastName }}</td>
                <td class="cell-bold">{{ formatCurrency(quote.total) }}</td>
                <td>
                  <span class="badge" [class]="'badge-' + quote.status.toLowerCase()">
                    {{ statusLabel(quote.status) }}
                  </span>
                </td>
                <td class="cell-muted cell-nowrap">{{ formatDate(quote.createdAt) }}</td>
                <td class="cell-muted cell-nowrap">{{ quote.validUntil ? formatDate(quote.validUntil) : '-' }}</td>
                <td>
                  <div class="actions">
                    <a [routerLink]="'/quotes/' + quote.id" class="action-btn" title="Voir">
                      <lucide-angular [img]="EyeIcon" size="15"></lucide-angular>
                    </a>
                    <button
                      *ngIf="quote.status === 'DRAFT' || quote.status === 'PENDING'"
                      class="action-btn"
                      title="Envoyer"
                      (click)="sendQuote(quote)"
                    >
                      <lucide-angular [img]="SendIcon" size="15"></lucide-angular>
                    </button>
                    <button
                      *ngIf="quote.status === 'ACCEPTED'"
                      class="action-btn"
                      title="Transformer en intervention"
                      (click)="convertToIntervention(quote)"
                    >
                      <lucide-angular [img]="WrenchIcon" size="15"></lucide-angular>
                    </button>
                  </div>
                </td>
              </tr>
              <tr *ngIf="quotes().length === 0 && !loading()">
                <td colspan="7" class="empty-row">
                  <div class="empty-state">
                    <lucide-angular [img]="PlusIcon" size="32" color="#9ca3af"></lucide-angular>
                    <p>Aucun devis trouvé</p>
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
  styleUrl: './quotes-list.component.scss'
})
export class QuotesListComponent implements OnInit, OnDestroy {
  private apiService = inject(ApiService)
  private destroy$ = new Subject<void>()

  PlusIcon = Plus
  EyeIcon = Eye
  SendIcon = Send
  WrenchIcon = Wrench
  ChevLeftIcon = ChevronLeft
  ChevRightIcon = ChevronRight

  loading = signal(false)
  quotes = signal<QuoteDto[]>([])
  currentPage = signal(0)
  totalPages = signal(0)
  statusFilter = new FormControl('')

  ngOnInit(): void {
    this.loadQuotes()
    this.statusFilter.valueChanges.pipe(takeUntil(this.destroy$)).subscribe(() => {
      this.currentPage.set(0)
      this.loadQuotes()
    })
  }

  ngOnDestroy(): void {
    this.destroy$.next()
    this.destroy$.complete()
  }

  private loadQuotes(): void {
    this.loading.set(true)
    const params: Record<string, string> = { page: String(this.currentPage()), size: '10', sort: 'createdAt,desc' }
    if (this.statusFilter.value) params['status'] = this.statusFilter.value

    this.apiService.get<PageResponse<QuoteDto>>('/quotes', params).pipe(
      catchError(() => of({ success: false, data: null as any, message: '' }))
    ).subscribe(res => {
      this.loading.set(false)
      if (res.success && res.data) {
        this.quotes.set(res.data.content ?? [])
        this.totalPages.set(res.data.totalPages ?? 0)
      } else {
        this.quotes.set([])
      }
    })
  }

  prevPage(): void { if (this.currentPage() > 0) { this.currentPage.update(p => p - 1); this.loadQuotes() } }
  nextPage(): void { if (this.currentPage() < this.totalPages() - 1) { this.currentPage.update(p => p + 1); this.loadQuotes() } }

  sendQuote(quote: QuoteDto): void {
    this.apiService.post(`/quotes/${quote.id}/send`, {}).pipe(catchError(() => of(null))).subscribe(() => this.loadQuotes())
  }

  convertToIntervention(quote: QuoteDto): void {
    if (!confirm('Transformer ce devis en intervention ?')) return
    this.apiService.post(`/quotes/${quote.id}/convert`, {}).pipe(catchError(() => of(null))).subscribe(() => this.loadQuotes())
  }

  statusLabel(s: string): string {
    const map: Record<string, string> = { DRAFT: 'Brouillon', PENDING: 'En attente', SENT: 'Envoyé', ACCEPTED: 'Accepté', REFUSED: 'Refusé' }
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

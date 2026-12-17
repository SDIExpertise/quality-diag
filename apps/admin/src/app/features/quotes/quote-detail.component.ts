import { Component, inject, signal, OnInit, OnDestroy } from '@angular/core'
import { CommonModule } from '@angular/common'
import { RouterLink, ActivatedRoute, Router } from '@angular/router'
import { LucideAngularModule, ArrowLeft, Send, Check, X, Wrench, FileText } from 'lucide-angular'
import { ApiService } from '../../core/services/api.service'
import { QuoteDto } from '../../core/models/api.models'
import { catchError, of, Subject, takeUntil } from 'rxjs'

@Component({
  selector: 'app-quote-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, LucideAngularModule],
  template: `
    <div class="page">
      <div class="page-header">
        <div class="header-left" style="display: flex; align-items: center; gap: 12px;">
          <a routerLink="/quotes" style="display: flex; align-items: center; gap: 6px; color: #64748b; text-decoration: none; font-size: 14px;">
            <lucide-angular [img]="ArrowLeftIcon" size="16"></lucide-angular>
            Retour
          </a>
          <h2 class="page-title" style="margin: 0;" *ngIf="quote()">{{ quote()!.number }}</h2>
        </div>
        <span class="badge" *ngIf="quote()" [class]="'badge-' + quote()!.status.toLowerCase()" style="font-size: 13px; padding: 5px 14px;">
          {{ statusLabel(quote()?.status) }}
        </span>
      </div>

      <div class="loading-bar" *ngIf="loading()"></div>
      <div class="error-msg" *ngIf="error()">{{ error() }}</div>

      <div class="detail-layout" *ngIf="quote()">
        <!-- Main column -->
        <div style="display: flex; flex-direction: column; gap: 20px;">

          <!-- Actions -->
          <div class="detail-card" *ngIf="hasActions()">
            <div class="detail-card-body">
              <div class="action-row">
                <button class="btn-action btn-send" *ngIf="canSend()" (click)="send()">
                  <lucide-angular [img]="SendIcon" size="15"></lucide-angular>
                  Envoyer au client
                </button>
                <button class="btn-action btn-accept" *ngIf="canAccept()" (click)="accept()">
                  <lucide-angular [img]="CheckIcon" size="15"></lucide-angular>
                  Marquer comme accepté
                </button>
                <button class="btn-action btn-refuse" *ngIf="canRefuse()" (click)="refuse()">
                  <lucide-angular [img]="XIcon" size="15"></lucide-angular>
                  Refusé
                </button>
                <button class="btn-action btn-convert" *ngIf="canConvert()" (click)="convert()">
                  <lucide-angular [img]="WrenchIcon" size="15"></lucide-angular>
                  Convertir en intervention
                </button>
              </div>
            </div>
          </div>

          <!-- Lines -->
          <div class="detail-card">
            <div class="detail-card-header">
              <h3 class="detail-card-title">Prestations</h3>
            </div>
            <div class="table-wrapper">
              <table class="lines-table">
                <thead>
                  <tr>
                    <th>Description</th>
                    <th class="text-right">Qté</th>
                    <th class="text-right">P.U. HT</th>
                    <th class="text-right">TVA</th>
                    <th class="text-right">Total HT</th>
                  </tr>
                </thead>
                <tbody>
                  <tr *ngFor="let line of quote()!.lines">
                    <td>{{ line.description }}</td>
                    <td class="text-right">{{ line.quantity }}</td>
                    <td class="text-right">{{ formatCurrency(line.unitPrice) }}</td>
                    <td class="text-right">{{ line.vatRate }}%</td>
                    <td class="text-right cell-bold">{{ formatCurrency(line.total) }}</td>
                  </tr>
                  <tr *ngIf="!quote()!.lines || quote()!.lines!.length === 0">
                    <td colspan="5" class="empty-row">
                      <div class="empty-state" style="padding: 24px;">
                        <p>Aucune prestation</p>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
            <div class="totals">
              <div class="total-row">
                <span>Sous-total HT</span>
                <span>{{ formatCurrency(quote()!.subtotal) }}</span>
              </div>
              <div class="total-row" *ngIf="(quote()!.discountPercent ?? 0) > 0">
                <span>Remise ({{ quote()!.discountPercent }}%)</span>
                <span>- {{ formatCurrency(quote()!.discountAmount) }}</span>
              </div>
              <div class="total-row">
                <span>TVA (20%)</span>
                <span>{{ formatCurrency(quote()!.vatAmount) }}</span>
              </div>
              <div class="total-row total-main">
                <span>Total TTC</span>
                <span>{{ formatCurrency(quote()!.total) }}</span>
              </div>
            </div>
          </div>

          <!-- Notes -->
          <div class="detail-card" *ngIf="quote()!.notes">
            <div class="detail-card-header">
              <h3 class="detail-card-title">Notes</h3>
            </div>
            <div class="detail-card-body">
              <p style="font-size: 14px; color: #374151; margin: 0; white-space: pre-wrap;">{{ quote()!.notes }}</p>
            </div>
          </div>
        </div>

        <!-- Sidebar -->
        <div style="display: flex; flex-direction: column; gap: 20px;">
          <!-- Client info -->
          <div class="detail-card">
            <div class="detail-card-header">
              <h3 class="detail-card-title">Client</h3>
            </div>
            <div class="detail-card-body">
              <div style="display: flex; flex-direction: column; gap: 10px;">
                <div class="info-item">
                  <span class="info-label">Nom</span>
                  <span class="info-value">{{ quote()!.customerName || '-' }}</span>
                </div>
                <div class="info-item">
                  <span class="info-label">Email</span>
                  <span class="info-value" style="font-size: 13px;">{{ quote()!.customerEmail || '-' }}</span>
                </div>
              </div>
            </div>
          </div>

          <!-- Devis info -->
          <div class="detail-card">
            <div class="detail-card-header">
              <h3 class="detail-card-title">Informations</h3>
            </div>
            <div class="detail-card-body">
              <div style="display: flex; flex-direction: column; gap: 12px;">
                <div class="info-item">
                  <span class="info-label">Créé le</span>
                  <span class="info-value">{{ formatDate(quote()!.createdAt) }}</span>
                </div>
                <div class="info-item" *ngIf="quote()!.validUntil">
                  <span class="info-label">Valide jusqu'au</span>
                  <span class="info-value">{{ formatDate(quote()!.validUntil) }}</span>
                </div>
                <div class="info-item" *ngIf="quote()!.sentAt">
                  <span class="info-label">Envoyé le</span>
                  <span class="info-value">{{ formatDate(quote()!.sentAt) }}</span>
                </div>
                <div class="info-item" *ngIf="quote()!.acceptedAt">
                  <span class="info-label">Accepté le</span>
                  <span class="info-value">{{ formatDate(quote()!.acceptedAt) }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styleUrl: './quote-detail.component.scss'
})
export class QuoteDetailComponent implements OnInit, OnDestroy {
  private apiService = inject(ApiService)
  private route = inject(ActivatedRoute)
  private router = inject(Router)
  private destroy$ = new Subject<void>()

  ArrowLeftIcon = ArrowLeft
  SendIcon = Send
  CheckIcon = Check
  XIcon = X
  WrenchIcon = Wrench
  FileTextIcon = FileText

  loading = signal(false)
  error = signal<string | null>(null)
  quote = signal<QuoteDto | null>(null)

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id')
    if (id) this.load(id)
  }

  ngOnDestroy(): void { this.destroy$.next(); this.destroy$.complete() }

  private load(id: string): void {
    this.loading.set(true)
    this.apiService.get<QuoteDto>(`/quotes/${id}`).pipe(
      catchError(() => of({ success: false, data: null as any, message: 'Erreur de chargement' })),
      takeUntil(this.destroy$)
    ).subscribe(res => {
      this.loading.set(false)
      if (res.success) this.quote.set(res.data)
      else this.error.set(res.message)
    })
  }

  canSend(): boolean { return ['DRAFT', 'PENDING'].includes(this.quote()?.status ?? '') }
  canAccept(): boolean { return this.quote()?.status === 'SENT' }
  canRefuse(): boolean { return this.quote()?.status === 'SENT' }
  canConvert(): boolean { return this.quote()?.status === 'ACCEPTED' }
  hasActions(): boolean { return this.canSend() || this.canAccept() || this.canRefuse() || this.canConvert() }

  send(): void {
    const id = this.quote()?.id
    if (!id) return
    this.apiService.post(`/quotes/${id}/send`, {}).pipe(catchError(() => of(null))).subscribe(() => this.load(id))
  }

  accept(): void {
    const id = this.quote()?.id
    if (!id) return
    this.apiService.post(`/quotes/${id}/accept`, {}).pipe(catchError(() => of(null))).subscribe(() => this.load(id))
  }

  refuse(): void {
    const id = this.quote()?.id
    if (!id || !confirm('Marquer ce devis comme refusé ?')) return
    this.apiService.post(`/quotes/${id}/refuse`, {}).pipe(catchError(() => of(null))).subscribe(() => this.load(id))
  }

  convert(): void {
    const id = this.quote()?.id
    if (!id || !confirm('Convertir ce devis en intervention ?')) return
    this.apiService.post(`/quotes/${id}/convert`, {}).pipe(catchError(() => of(null))).subscribe(() => this.router.navigate(['/interventions']))
  }

  statusLabel(s?: string): string {
    const map: Record<string, string> = { DRAFT: 'Brouillon', PENDING: 'En attente', SENT: 'Envoyé', ACCEPTED: 'Accepté', REFUSED: 'Refusé', CONVERTED: 'Converti' }
    return map[s ?? ''] ?? (s ?? '')
  }

  formatDate(d?: string): string {
    if (!d) return '-'
    try { return new Date(d).toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' }) }
    catch { return '-' }
  }

  formatCurrency(v?: number): string {
    return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(v ?? 0)
  }
}

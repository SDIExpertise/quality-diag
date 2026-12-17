import { Component, inject, signal, OnInit, OnDestroy } from '@angular/core'
import { CommonModule } from '@angular/common'
import { RouterLink, ActivatedRoute } from '@angular/router'
import { ReactiveFormsModule, FormGroup, FormControl, Validators } from '@angular/forms'
import { LucideAngularModule, ArrowLeft, Send, CreditCard, X, Plus } from 'lucide-angular'
import { ApiService } from '../../core/services/api.service'
import { InvoiceDto } from '../../core/models/api.models'
import { catchError, of, Subject, takeUntil } from 'rxjs'

@Component({
  selector: 'app-invoice-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, ReactiveFormsModule, LucideAngularModule],
  template: `
    <div class="page">
      <div class="page-header">
        <div class="header-left" style="display: flex; align-items: center; gap: 12px;">
          <a routerLink="/invoices" style="display: flex; align-items: center; gap: 6px; color: #64748b; text-decoration: none; font-size: 14px;">
            <lucide-angular [img]="ArrowLeftIcon" size="16"></lucide-angular>
            Retour
          </a>
          <h2 class="page-title" style="margin: 0;" *ngIf="invoice()">{{ invoice()!.number }}</h2>
        </div>
        <span class="badge" *ngIf="invoice()" [class]="'badge-' + invoice()!.status.toLowerCase()" style="font-size: 13px; padding: 5px 14px;">
          {{ statusLabel(invoice()?.status) }}
        </span>
      </div>

      <div class="loading-bar" *ngIf="loading()"></div>
      <div class="error-msg" *ngIf="error()">{{ error() }}</div>

      <div class="detail-layout" *ngIf="invoice()">
        <!-- Main column -->
        <div style="display: flex; flex-direction: column; gap: 20px;">

          <!-- Actions -->
          <div class="detail-card" *ngIf="invoice()!.status === 'DRAFT' || invoice()!.status === 'SENT'">
            <div class="detail-card-body">
              <div class="action-row">
                <button class="btn-action btn-send" *ngIf="invoice()!.status === 'DRAFT'" (click)="sendInvoice()">
                  <lucide-angular [img]="SendIcon" size="15"></lucide-angular>
                  Envoyer au client
                </button>
                <button class="btn-action btn-pay" *ngIf="invoice()!.status !== 'PAID'" (click)="showPaymentModal.set(true)">
                  <lucide-angular [img]="PlusIcon" size="15"></lucide-angular>
                  Enregistrer un paiement
                </button>
              </div>
            </div>
          </div>

          <!-- Lines -->
          <div class="detail-card">
            <div class="detail-card-header">
              <h3 class="detail-card-title">Lignes de facturation</h3>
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
                  <tr *ngFor="let line of invoice()!.lines">
                    <td>{{ line.description }}</td>
                    <td class="text-right">{{ line.quantity }}</td>
                    <td class="text-right">{{ formatCurrency(line.unitPrice) }}</td>
                    <td class="text-right">{{ line.vatRate }}%</td>
                    <td class="text-right cell-bold">{{ formatCurrency(line.total) }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <div class="totals">
              <div class="total-row"><span>Sous-total HT</span><span>{{ formatCurrency(invoice()!.subtotal) }}</span></div>
              <div class="total-row"><span>TVA (20%)</span><span>{{ formatCurrency(invoice()!.vatAmount) }}</span></div>
              <div class="total-row total-main"><span>Total TTC</span><span>{{ formatCurrency(invoice()!.total) }}</span></div>
              <div class="total-row" style="color: #16a34a;" *ngIf="(invoice()!.paidAmount ?? 0) > 0">
                <span>Déjà payé</span><span>{{ formatCurrency(invoice()!.paidAmount) }}</span>
              </div>
              <div class="total-row total-remaining" *ngIf="remaining() > 0">
                <span>Reste à payer</span><span>{{ formatCurrency(remaining()) }}</span>
              </div>
            </div>
          </div>

          <!-- Payments -->
          <div class="detail-card" *ngIf="(invoice()!.payments?.length ?? 0) > 0">
            <div class="detail-card-header">
              <h3 class="detail-card-title">Historique des paiements</h3>
            </div>
            <div class="detail-card-body">
              <div class="payment-row" *ngFor="let p of invoice()!.payments">
                <div>
                  <div style="font-size: 14px; font-weight: 500; color: #263445;">{{ formatCurrency(p.amount) }}</div>
                  <div style="font-size: 12px; color: #64748b;">{{ formatDate(p.paidAt) }}{{ p.reference ? ' · ' + p.reference : '' }}</div>
                </div>
                <span class="payment-method">{{ methodLabel(p.method) }}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Sidebar -->
        <div style="display: flex; flex-direction: column; gap: 20px;">
          <div class="detail-card">
            <div class="detail-card-header"><h3 class="detail-card-title">Client</h3></div>
            <div class="detail-card-body">
              <div style="display: flex; flex-direction: column; gap: 10px;">
                <div class="info-item"><span class="info-label">Nom</span><span class="info-value">{{ invoice()!.customerName || '-' }}</span></div>
                <div class="info-item"><span class="info-label">Email</span><span class="info-value" style="font-size: 13px;">{{ invoice()!.customerEmail || '-' }}</span></div>
              </div>
            </div>
          </div>
          <div class="detail-card">
            <div class="detail-card-header"><h3 class="detail-card-title">Informations</h3></div>
            <div class="detail-card-body">
              <div style="display: flex; flex-direction: column; gap: 12px;">
                <div class="info-item"><span class="info-label">Créée le</span><span class="info-value">{{ formatDate(invoice()!.createdAt) }}</span></div>
                <div class="info-item" *ngIf="invoice()!.dueDate"><span class="info-label">Échéance</span><span class="info-value">{{ formatDate(invoice()!.dueDate) }}</span></div>
                <div class="info-item" *ngIf="invoice()!.sentAt"><span class="info-label">Envoyée le</span><span class="info-value">{{ formatDate(invoice()!.sentAt) }}</span></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Payment modal -->
    <div class="modal-overlay" *ngIf="showPaymentModal()" (click)="showPaymentModal.set(false)">
      <div class="modal" (click)="$event.stopPropagation()">
        <div class="modal-header">
          <h3 class="modal-title">Enregistrer un paiement</h3>
          <button class="close-btn" (click)="showPaymentModal.set(false)"><lucide-angular [img]="XIcon" size="16"></lucide-angular></button>
        </div>
        <form [formGroup]="paymentForm" (ngSubmit)="addPayment()">
          <div class="form-grid">
            <div class="form-field">
              <label class="form-label">Montant <span class="required">*</span></label>
              <input type="number" formControlName="amount" class="form-input" [placeholder]="formatCurrency(remaining())" step="0.01" />
            </div>
            <div class="form-field">
              <label class="form-label">Mode de paiement</label>
              <select formControlName="method" class="form-select">
                <option value="BANK_TRANSFER">Virement</option>
                <option value="CREDIT_CARD">Carte bancaire</option>
                <option value="CASH">Espèces</option>
                <option value="CHEQUE">Chèque</option>
              </select>
            </div>
            <div class="form-field full-width">
              <label class="form-label">Référence (optionnel)</label>
              <input type="text" formControlName="reference" class="form-input" placeholder="N° de transaction..." />
            </div>
          </div>
          <div class="form-actions" style="margin-top: 16px;">
            <button type="button" class="btn-secondary" (click)="showPaymentModal.set(false)">Annuler</button>
            <button type="submit" class="btn-primary" [disabled]="paymentForm.invalid">Enregistrer</button>
          </div>
        </form>
      </div>
    </div>
  `,
  styleUrl: './invoice-detail.component.scss'
})
export class InvoiceDetailComponent implements OnInit, OnDestroy {
  private apiService = inject(ApiService)
  private route = inject(ActivatedRoute)
  private destroy$ = new Subject<void>()

  ArrowLeftIcon = ArrowLeft
  SendIcon = Send
  CreditCardIcon = CreditCard
  XIcon = X
  PlusIcon = Plus

  loading = signal(false)
  error = signal<string | null>(null)
  invoice = signal<InvoiceDto | null>(null)
  showPaymentModal = signal(false)

  paymentForm = new FormGroup({
    amount: new FormControl<number | null>(null, [Validators.required, Validators.min(0.01)]),
    method: new FormControl('BANK_TRANSFER'),
    reference: new FormControl(''),
  })

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id')
    if (id) this.load(id)
  }

  ngOnDestroy(): void { this.destroy$.next(); this.destroy$.complete() }

  private load(id: string): void {
    this.loading.set(true)
    this.apiService.get<InvoiceDto>(`/invoices/${id}`).pipe(
      catchError(() => of({ success: false, data: null as any, message: 'Erreur de chargement' })),
      takeUntil(this.destroy$)
    ).subscribe(res => {
      this.loading.set(false)
      if (res.success) this.invoice.set(res.data)
      else this.error.set(res.message)
    })
  }

  remaining(): number {
    const inv = this.invoice()
    if (!inv) return 0
    return Math.max(0, (inv.total ?? 0) - (inv.paidAmount ?? 0))
  }

  sendInvoice(): void {
    const id = this.invoice()?.id
    if (!id) return
    this.apiService.post(`/invoices/${id}/send`, {}).pipe(catchError(() => of(null))).subscribe(() => this.load(id))
  }

  addPayment(): void {
    if (this.paymentForm.invalid) return
    const id = this.invoice()?.id
    if (!id) return
    const val = this.paymentForm.value
    this.apiService.post(`/invoices/${id}/payment`, { amount: val.amount, method: val.method, reference: val.reference || null })
      .pipe(catchError(() => of({ success: false, data: null as any, message: '' })))
      .subscribe(res => {
        if (res.success) {
          this.showPaymentModal.set(false)
          this.paymentForm.reset({ method: 'BANK_TRANSFER' })
          this.load(id)
        }
      })
  }

  statusLabel(s?: string): string {
    const map: Record<string, string> = { DRAFT: 'Brouillon', SENT: 'Envoyée', PAID: 'Payée', UNPAID: 'Impayée', OVERDUE: 'En retard', PARTIAL: 'Partiellement payée' }
    return map[s ?? ''] ?? (s ?? '')
  }

  methodLabel(m: string): string {
    const map: Record<string, string> = { BANK_TRANSFER: 'Virement', CREDIT_CARD: 'Carte', CASH: 'Espèces', CHEQUE: 'Chèque' }
    return map[m] ?? m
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

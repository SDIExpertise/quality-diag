import { Component, inject, signal, OnDestroy } from '@angular/core'
import { CommonModule } from '@angular/common'
import { RouterLink, Router } from '@angular/router'
import { ReactiveFormsModule, FormsModule, FormControl, FormGroup, Validators } from '@angular/forms'
import { LucideAngularModule, ArrowLeft, Plus, Trash2 } from 'lucide-angular'
import { ApiService } from '../../core/services/api.service'
import { CustomerDto } from '../../core/models/api.models'
import { catchError, of, Subject, debounceTime, distinctUntilChanged, takeUntil } from 'rxjs'

interface LineItem {
  description: string
  quantity: number
  unitPrice: number
  vatRate: number
}

@Component({
  selector: 'app-invoice-form',
  standalone: true,
  imports: [CommonModule, RouterLink, ReactiveFormsModule, FormsModule, LucideAngularModule],
  template: `
    <div class="page">
      <div class="page-header">
        <div style="display: flex; align-items: center; gap: 12px;">
          <a routerLink="/invoices" style="display: flex; align-items: center; gap: 6px; color: #64748b; text-decoration: none; font-size: 14px;">
            <lucide-angular [img]="ArrowLeftIcon" size="16"></lucide-angular>
            Retour
          </a>
          <h2 class="page-title" style="margin: 0;">Nouvelle facture</h2>
        </div>
      </div>

      <div class="error-msg" *ngIf="error()">{{ error() }}</div>

      <div style="display: flex; flex-direction: column; gap: 20px; max-width: 860px;">

        <!-- Client selection -->
        <div class="form-card">
          <h3 style="margin: 0 0 16px; font-size: 15px; font-weight: 600; color: #263445;">Client</h3>
          <div class="form-field autocomplete-wrapper">
            <label class="form-label">Rechercher un client <span class="required">*</span></label>
            <input type="text" [formControl]="customerSearch" class="form-input" placeholder="Nom, email..." />
            <div class="autocomplete-list" *ngIf="customerResults().length > 0 && !selectedCustomer()">
              <button *ngFor="let c of customerResults()" class="autocomplete-item" (click)="selectCustomer(c)">
                {{ c.firstName }} {{ c.lastName }} — {{ c.email }}
              </button>
            </div>
          </div>
          <div class="selected-badge" *ngIf="selectedCustomer()">
            Client : <strong>{{ selectedCustomer()!.firstName }} {{ selectedCustomer()!.lastName }}</strong>
            <button (click)="clearCustomer()" style="margin-left: 8px; background: none; border: none; cursor: pointer; color: #065f46; font-size: 12px;">Changer</button>
          </div>
        </div>

        <!-- Lines -->
        <div class="lines-section">
          <div class="lines-header">
            <h3 class="lines-title">Prestations</h3>
            <button type="button" class="btn-primary" style="font-size: 13px; padding: 7px 14px;" (click)="addLine()">
              <lucide-angular [img]="PlusIcon" size="15"></lucide-angular>
              Ajouter une ligne
            </button>
          </div>
          <div class="line-col-label">
            <span>Description</span>
            <span>Qté</span>
            <span>P.U. HT</span>
            <span>TVA %</span>
            <span></span>
          </div>
          <div class="line-row" *ngFor="let line of lines(); let i = index">
            <input type="text" [(ngModel)]="lines()[i].description" class="form-input" placeholder="Description..." style="margin: 0;" />
            <input type="number" [(ngModel)]="lines()[i].quantity" class="form-input" min="1" style="margin: 0;" (ngModelChange)="calcTotal()" />
            <input type="number" [(ngModel)]="lines()[i].unitPrice" class="form-input" step="0.01" min="0" style="margin: 0;" placeholder="0.00" (ngModelChange)="calcTotal()" />
            <input type="number" [(ngModel)]="lines()[i].vatRate" class="form-input" step="0.5" min="0" max="100" style="margin: 0;" placeholder="20" (ngModelChange)="calcTotal()" />
            <button class="remove-line-btn" (click)="removeLine(i)">
              <lucide-angular [img]="TrashIcon" size="14"></lucide-angular>
            </button>
          </div>
          <div style="padding: 20px; color: #9ca3af; font-size: 14px; text-align: center;" *ngIf="lines().length === 0">
            Aucune prestation. Cliquez sur "Ajouter une ligne".
          </div>
          <div class="summary-bar" *ngIf="lines().length > 0">
            <span>Total TTC estimé :</span>
            <span>{{ formatCurrency(totalTTC()) }}</span>
          </div>
        </div>

        <!-- Options -->
        <div class="form-card">
          <h3 style="margin: 0 0 16px; font-size: 15px; font-weight: 600; color: #263445;">Options</h3>
          <div class="form-grid">
            <div class="form-field">
              <label class="form-label">Date d'échéance</label>
              <input type="date" [formControl]="dueDateControl" class="form-input" />
            </div>
            <div class="form-field full-width">
              <label class="form-label">Notes</label>
              <textarea [formControl]="notesControl" class="form-textarea" rows="3" placeholder="Notes internes..."></textarea>
            </div>
          </div>
        </div>

        <!-- Submit -->
        <div class="form-actions">
          <a routerLink="/invoices" class="btn-secondary">Annuler</a>
          <button type="button" class="btn-primary" [disabled]="!canSubmit() || saving()" (click)="submit()">
            {{ saving() ? 'Création...' : 'Créer la facture' }}
          </button>
        </div>
      </div>
    </div>
  `,
  styleUrl: './invoice-form.component.scss'
})
export class InvoiceFormComponent implements OnDestroy {
  private apiService = inject(ApiService)
  private router = inject(Router)
  private destroy$ = new Subject<void>()

  ArrowLeftIcon = ArrowLeft
  PlusIcon = Plus
  TrashIcon = Trash2

  error = signal<string | null>(null)
  saving = signal(false)
  customerResults = signal<CustomerDto[]>([])
  selectedCustomer = signal<CustomerDto | null>(null)
  lines = signal<LineItem[]>([])
  totalTTC = signal(0)

  customerSearch = new FormControl('')
  dueDateControl = new FormControl('')
  notesControl = new FormControl('')

  constructor() {
    this.customerSearch.valueChanges.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      takeUntil(this.destroy$)
    ).subscribe(val => {
      if (!val || val.length < 2 || this.selectedCustomer()) return
      this.apiService.get<any>('/customers', { search: val, size: '5' }).pipe(
        catchError(() => of({ success: false, data: null }))
      ).subscribe(res => {
        if (res.success && res.data?.content) this.customerResults.set(res.data.content)
      })
    })
  }

  ngOnDestroy(): void { this.destroy$.next(); this.destroy$.complete() }

  selectCustomer(c: CustomerDto): void {
    this.selectedCustomer.set(c)
    this.customerResults.set([])
  }

  clearCustomer(): void {
    this.selectedCustomer.set(null)
    this.customerSearch.setValue('')
  }

  addLine(): void {
    this.lines.update(l => [...l, { description: '', quantity: 1, unitPrice: 0, vatRate: 20 }])
  }

  removeLine(i: number): void {
    this.lines.update(l => l.filter((_, idx) => idx !== i))
    this.calcTotal()
  }

  calcTotal(): void {
    const total = this.lines().reduce((sum, l) => {
      const ht = l.unitPrice * l.quantity
      const tva = ht * (l.vatRate / 100)
      return sum + ht + tva
    }, 0)
    this.totalTTC.set(total)
  }

  canSubmit(): boolean {
    return !!this.selectedCustomer() && this.lines().length > 0 && this.lines().every(l => l.description && l.unitPrice > 0)
  }

  submit(): void {
    const customer = this.selectedCustomer()
    if (!customer) return
    this.saving.set(true)
    const body = {
      customerId: customer.id,
      dueDate: this.dueDateControl.value || null,
      notes: this.notesControl.value || null,
      lines: this.lines().map(l => ({
        description: l.description,
        quantity: l.quantity,
        unitPrice: l.unitPrice,
        vatRate: l.vatRate
      }))
    }
    this.apiService.post<any>('/invoices', body).pipe(
      catchError(() => of({ success: false, data: null, message: 'Erreur lors de la création' }))
    ).subscribe(res => {
      this.saving.set(false)
      if (res.success) this.router.navigate(['/invoices', res.data.id])
      else this.error.set(res.message)
    })
  }

  formatCurrency(v: number): string {
    return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(v)
  }
}

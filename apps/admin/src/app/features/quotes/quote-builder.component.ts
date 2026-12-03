import { Component, inject, signal, computed } from '@angular/core'
import { CommonModule } from '@angular/common'
import { ReactiveFormsModule, FormBuilder, Validators, FormArray } from '@angular/forms'
import { RouterLink, Router } from '@angular/router'
import { LucideAngularModule, ArrowLeft, Plus, Trash2, ChevronRight, ChevronLeft, Check } from 'lucide-angular'
import { ApiService } from '../../core/services/api.service'
import { CustomerDto, PropertyDto, DiagnosticTypeDto } from '../../core/models/api.models'
import { catchError, of, debounceTime, distinctUntilChanged } from 'rxjs'
import { FormControl } from '@angular/forms'

interface LineItem {
  diagnosticId: string
  name: string
  price: number
  qty: number
}

@Component({
  selector: 'app-quote-builder',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, LucideAngularModule],
  template: `
    <div class="page">
      <div class="page-header">
        <div class="header-left">
          <a routerLink="/quotes" class="back-link">
            <lucide-angular [img]="ArrowLeftIcon" size="16"></lucide-angular>
            Retour aux devis
          </a>
          <h2 class="page-title">Nouveau devis</h2>
        </div>
      </div>

      <!-- Stepper -->
      <div class="stepper">
        <div class="step" [class.active]="step() === 1" [class.done]="step() > 1">
          <div class="step-num">{{ step() > 1 ? '✓' : '1' }}</div>
          <span class="step-label">Client & Bien</span>
        </div>
        <div class="step-line"></div>
        <div class="step" [class.active]="step() === 2" [class.done]="step() > 2">
          <div class="step-num">{{ step() > 2 ? '✓' : '2' }}</div>
          <span class="step-label">Diagnostics</span>
        </div>
        <div class="step-line"></div>
        <div class="step" [class.active]="step() === 3">
          <div class="step-num">3</div>
          <span class="step-label">Récapitulatif</span>
        </div>
      </div>

      <!-- Step 1: Client + bien -->
      <div class="form-card" *ngIf="step() === 1">
        <h3 class="step-title">Sélection du client et du bien</h3>
        <div class="form-field">
          <label class="form-label">Rechercher un client</label>
          <input type="text" [formControl]="customerSearch" class="form-input" placeholder="Nom, email...">
          <div class="autocomplete-list" *ngIf="customerResults().length > 0">
            <button
              *ngFor="let c of customerResults()"
              class="autocomplete-item"
              (click)="selectCustomer(c)"
            >
              {{ c.firstName }} {{ c.lastName }} — {{ c.email }}
            </button>
          </div>
          <div class="selected-badge" *ngIf="selectedCustomer()">
            Client sélectionné : <strong>{{ selectedCustomer()!.firstName }} {{ selectedCustomer()!.lastName }}</strong>
          </div>
        </div>

        <div class="form-field" *ngIf="selectedCustomer()">
          <label class="form-label">Bien associé (optionnel)</label>
          <select [formControl]="propertyControl" class="form-select">
            <option value="">Aucun bien sélectionné</option>
            <option *ngFor="let p of properties()" [value]="p.id">{{ p.addressLine1 }}, {{ p.city }}</option>
          </select>
        </div>

        <div class="form-actions step-actions">
          <button class="btn-primary" (click)="nextStep()" [disabled]="!selectedCustomer()">
            Continuer
            <lucide-angular [img]="ChevRightIcon" size="16"></lucide-angular>
          </button>
        </div>
      </div>

      <!-- Step 2: Diagnostics -->
      <div class="form-card" *ngIf="step() === 2">
        <h3 class="step-title">Ajout des diagnostics</h3>

        <div class="diag-select">
          <select [formControl]="diagSelect" class="form-select">
            <option value="">Ajouter un diagnostic...</option>
            <option *ngFor="let d of diagnosticTypes()" [value]="d.id">{{ d.name }} — {{ formatCurrency(d.basePrice ?? 0) }}</option>
          </select>
          <button class="btn-primary" (click)="addDiagnostic()" [disabled]="!diagSelect.value">
            <lucide-angular [img]="PlusIcon" size="16"></lucide-angular>
            Ajouter
          </button>
        </div>

        <div class="line-items" *ngIf="lineItems().length > 0">
          <table class="items-table">
            <thead>
              <tr>
                <th>Diagnostic</th>
                <th>Prix unitaire</th>
                <th>Qté</th>
                <th>Total</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let item of lineItems(); let i = index">
                <td>{{ item.name }}</td>
                <td>{{ formatCurrency(item.price) }}</td>
                <td>{{ item.qty }}</td>
                <td>{{ formatCurrency(item.price * item.qty) }}</td>
                <td>
                  <button class="action-btn action-danger" (click)="removeItem(i)">
                    <lucide-angular [img]="TrashIcon" size="14"></lucide-angular>
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="empty-state" *ngIf="lineItems().length === 0">
          <p>Aucun diagnostic ajouté</p>
        </div>

        <div class="form-actions step-actions">
          <button class="btn-secondary" (click)="prevStep()">
            <lucide-angular [img]="ChevLeftIcon" size="16"></lucide-angular>
            Retour
          </button>
          <button class="btn-primary" (click)="nextStep()" [disabled]="lineItems().length === 0">
            Continuer
            <lucide-angular [img]="ChevRightIcon" size="16"></lucide-angular>
          </button>
        </div>
      </div>

      <!-- Step 3: Summary -->
      <div class="form-card" *ngIf="step() === 3">
        <h3 class="step-title">Récapitulatif</h3>

        <div class="summary-section">
          <div class="summary-row">
            <span class="summary-label">Client</span>
            <span>{{ selectedCustomer()?.firstName }} {{ selectedCustomer()?.lastName }}</span>
          </div>
          <div class="summary-row">
            <span class="summary-label">Nombre de diagnostics</span>
            <span>{{ lineItems().length }}</span>
          </div>
          <div class="summary-row">
            <span class="summary-label">Sous-total</span>
            <span>{{ formatCurrency(subtotal()) }}</span>
          </div>
        </div>

        <div class="form-field">
          <label class="form-label">Remise (€)</label>
          <input type="number" [formControl]="discountControl" class="form-input" min="0" [max]="subtotal()">
        </div>

        <div class="form-field">
          <label class="form-label">Notes</label>
          <textarea [formControl]="notesControl" class="form-textarea" placeholder="Conditions particulières, remarques..."></textarea>
        </div>

        <div class="total-row">
          <span class="total-label">Total TTC</span>
          <span class="total-value">{{ formatCurrency(total()) }}</span>
        </div>

        <div class="form-actions step-actions">
          <button class="btn-secondary" (click)="prevStep()">
            <lucide-angular [img]="ChevLeftIcon" size="16"></lucide-angular>
            Retour
          </button>
          <button class="btn-primary" (click)="generateQuote()" [disabled]="loading()">
            <lucide-angular [img]="CheckIcon" size="16"></lucide-angular>
            {{ loading() ? 'Génération...' : 'Générer le devis' }}
          </button>
        </div>
      </div>
    </div>
  `,
  styleUrl: './quote-builder.component.scss'
})
export class QuoteBuilderComponent {
  private apiService = inject(ApiService)
  private router = inject(Router)

  ArrowLeftIcon = ArrowLeft
  PlusIcon = Plus
  TrashIcon = Trash2
  ChevRightIcon = ChevronRight
  ChevLeftIcon = ChevronLeft
  CheckIcon = Check

  step = signal(1)
  loading = signal(false)

  customerSearch = new FormControl('')
  propertyControl = new FormControl('')
  diagSelect = new FormControl('')
  discountControl = new FormControl(0)
  notesControl = new FormControl('')

  customerResults = signal<CustomerDto[]>([])
  selectedCustomer = signal<CustomerDto | null>(null)
  properties = signal<PropertyDto[]>([])
  diagnosticTypes = signal<DiagnosticTypeDto[]>([])
  lineItems = signal<LineItem[]>([])

  subtotal = computed(() => this.lineItems().reduce((sum, i) => sum + i.price * i.qty, 0))
  total = computed(() => Math.max(0, this.subtotal() - (this.discountControl.value ?? 0)))

  constructor() {
    this.customerSearch.valueChanges.pipe(debounceTime(300), distinctUntilChanged()).subscribe(val => {
      if (val && val.length >= 2) this.searchCustomers(val)
      else this.customerResults.set([])
    })

    this.loadDiagnosticTypes()
  }

  private searchCustomers(query: string): void {
    this.apiService.get<{ content: CustomerDto[] }>('/customers', { search: query, size: '5' }).pipe(
      catchError(() => of(null))
    ).subscribe(res => {
      if (res?.success) this.customerResults.set((res.data as any)?.content ?? [])
    })
  }

  private loadDiagnosticTypes(): void {
    this.apiService.get<{ content: DiagnosticTypeDto[] }>('/diagnostic-types', { active: 'true' }).pipe(
      catchError(() => of(null))
    ).subscribe(res => {
      if (res?.success) this.diagnosticTypes.set((res.data as any)?.content ?? [])
    })
  }

  selectCustomer(c: CustomerDto): void {
    this.selectedCustomer.set(c)
    this.customerResults.set([])
    this.customerSearch.setValue(`${c.firstName} ${c.lastName}`, { emitEvent: false })
    this.loadProperties(c.id)
  }

  private loadProperties(customerId: string): void {
    this.apiService.get<PropertyDto[]>(`/customers/${customerId}/properties`).pipe(
      catchError(() => of(null))
    ).subscribe(res => {
      if (res?.success) this.properties.set(Array.isArray(res.data) ? res.data : [])
    })
  }

  addDiagnostic(): void {
    const id = this.diagSelect.value
    if (!id) return
    const diag = this.diagnosticTypes().find(d => d.id === id)
    if (!diag) return
    this.lineItems.update(items => [...items, { diagnosticId: diag.id, name: diag.name, price: diag.basePrice ?? 0, qty: 1 }])
    this.diagSelect.reset()
  }

  removeItem(i: number): void {
    this.lineItems.update(items => items.filter((_, idx) => idx !== i))
  }

  nextStep(): void {
    this.step.update(s => s + 1)
  }

  prevStep(): void {
    this.step.update(s => s - 1)
  }

  generateQuote(): void {
    this.loading.set(true)
    const payload = {
      customerId: this.selectedCustomer()?.id,
      propertyId: this.propertyControl.value || null,
      items: this.lineItems(),
      discount: this.discountControl.value ?? 0,
      notes: this.notesControl.value,
    }
    this.apiService.post('/quotes', payload).pipe(
      catchError(() => of(null))
    ).subscribe(res => {
      this.loading.set(false)
      if (res) this.router.navigate(['/quotes'])
    })
  }

  formatCurrency(v: number): string {
    return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(v)
  }
}

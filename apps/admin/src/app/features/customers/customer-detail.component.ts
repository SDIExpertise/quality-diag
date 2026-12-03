import { Component, inject, signal, OnInit } from '@angular/core'
import { CommonModule } from '@angular/common'
import { RouterLink, ActivatedRoute } from '@angular/router'
import { LucideAngularModule, ArrowLeft, Edit, Home, FileText, Wrench, CreditCard } from 'lucide-angular'
import { ApiService } from '../../core/services/api.service'
import { CustomerDto } from '../../core/models/api.models'
import { catchError, of } from 'rxjs'

type Tab = 'infos' | 'properties' | 'quotes' | 'interventions' | 'invoices'

@Component({
  selector: 'app-customer-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, LucideAngularModule],
  template: `
    <div class="page">
      <div class="page-header">
        <div class="header-left">
          <a routerLink="/customers" class="back-link">
            <lucide-angular [img]="ArrowLeftIcon" size="16"></lucide-angular>
            Retour aux clients
          </a>
          <h2 class="page-title" *ngIf="customer()">
            {{ customer()!.company || (customer()!.firstName + ' ' + customer()!.lastName) }}
          </h2>
        </div>
        <a *ngIf="customer()" [routerLink]="'/customers/' + customer()!.id + '/edit'" class="btn-secondary">
          <lucide-angular [img]="EditIcon" size="16"></lucide-angular>
          Modifier
        </a>
      </div>

      <div class="loading-bar" *ngIf="loading()"></div>

      <div *ngIf="customer() && !loading()">
        <!-- Tabs -->
        <div class="tabs">
          <button class="tab-btn" [class.active]="activeTab() === 'infos'" (click)="setTab('infos')">
            Informations
          </button>
          <button class="tab-btn" [class.active]="activeTab() === 'properties'" (click)="setTab('properties')">
            <lucide-angular [img]="HomeIcon" size="14"></lucide-angular>
            Biens
          </button>
          <button class="tab-btn" [class.active]="activeTab() === 'quotes'" (click)="setTab('quotes')">
            <lucide-angular [img]="FileTextIcon" size="14"></lucide-angular>
            Devis
          </button>
          <button class="tab-btn" [class.active]="activeTab() === 'interventions'" (click)="setTab('interventions')">
            <lucide-angular [img]="WrenchIcon" size="14"></lucide-angular>
            Interventions
          </button>
          <button class="tab-btn" [class.active]="activeTab() === 'invoices'" (click)="setTab('invoices')">
            <lucide-angular [img]="CreditCardIcon" size="14"></lucide-angular>
            Factures
          </button>
        </div>

        <!-- Infos tab -->
        <div class="tab-content" *ngIf="activeTab() === 'infos'">
          <div class="info-card">
            <div class="info-grid">
              <div class="info-item">
                <div class="info-label">Email</div>
                <div class="info-value">{{ customer()!.email }}</div>
              </div>
              <div class="info-item">
                <div class="info-label">Téléphone</div>
                <div class="info-value">{{ customer()!.phone || '-' }}</div>
              </div>
              <div class="info-item">
                <div class="info-label">Type</div>
                <div class="info-value">{{ customer()!.type }}</div>
              </div>
              <div class="info-item">
                <div class="info-label">Ville</div>
                <div class="info-value">{{ customer()!.city }}</div>
              </div>
              <div class="info-item">
                <div class="info-label">Code postal</div>
                <div class="info-value">{{ customer()!.postalCode }}</div>
              </div>
              <div class="info-item">
                <div class="info-label">Date de création</div>
                <div class="info-value">{{ formatDate(customer()!.createdAt) }}</div>
              </div>
            </div>
          </div>
        </div>

        <!-- Other tabs placeholder -->
        <div class="tab-content" *ngIf="activeTab() !== 'infos'">
          <div class="info-card">
            <div class="empty-state">
              <p>Section en cours de développement</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styleUrl: './customer-detail.component.scss'
})
export class CustomerDetailComponent implements OnInit {
  private apiService = inject(ApiService)
  private route = inject(ActivatedRoute)

  ArrowLeftIcon = ArrowLeft
  EditIcon = Edit
  HomeIcon = Home
  FileTextIcon = FileText
  WrenchIcon = Wrench
  CreditCardIcon = CreditCard

  loading = signal(false)
  customer = signal<CustomerDto | null>(null)
  activeTab = signal<Tab>('infos')

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id')
    if (id) {
      this.loading.set(true)
      this.apiService.get<CustomerDto>(`/customers/${id}`).pipe(catchError(() => of(null))).subscribe(res => {
        this.loading.set(false)
        if (res?.success) this.customer.set(res.data)
      })
    }
  }

  setTab(tab: Tab): void {
    this.activeTab.set(tab)
  }

  formatDate(d: string): string {
    if (!d) return '-'
    try { return new Date(d).toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' }) }
    catch { return '-' }
  }
}

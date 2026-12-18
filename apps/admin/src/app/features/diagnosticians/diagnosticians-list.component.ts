import { Component, inject, signal, OnInit } from '@angular/core'
import { CommonModule } from '@angular/common'
import { RouterLink } from '@angular/router'
import { FormsModule } from '@angular/forms'
import { LucideAngularModule, Plus, Edit, X, Check } from 'lucide-angular'
import { ApiService } from '../../core/services/api.service'
import { DiagnosticianDto } from '../../core/models/api.models'
import { catchError, of } from 'rxjs'

interface CreateDiagnosticianForm {
  fullName: string
  email: string
  phone: string
  certifications: string
}

@Component({
  selector: 'app-diagnosticians-list',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule, LucideAngularModule],
  template: `
    <div class="page">
      <div class="page-header">
        <div>
          <h2 class="page-title">Diagnostiqueurs</h2>
          <p class="page-sub">Gestion des diagnostiqueurs terrain</p>
        </div>
        <button class="btn-primary" (click)="toggleCreatePanel()">
          <lucide-angular [img]="PlusIcon" size="16"></lucide-angular>
          Nouveau diagnostiqueur
        </button>
      </div>

      <!-- Loading -->
      <div class="loading-bar" *ngIf="loading()"></div>
      <div class="error-msg" *ngIf="error()">{{ error() }}</div>

      <!-- Inline Create Panel -->
      <div class="create-panel" *ngIf="showCreatePanel()">
        <div class="panel-header">
          <h3 class="panel-title">Nouveau diagnostiqueur</h3>
          <button class="icon-btn" (click)="toggleCreatePanel()">
            <lucide-angular [img]="XIcon" size="18"></lucide-angular>
          </button>
        </div>
        <div class="form-grid">
          <div class="form-field">
            <label class="form-label">Nom complet <span class="required">*</span></label>
            <input class="form-input" type="text" [(ngModel)]="createForm.fullName" placeholder="Jean Dupont" />
          </div>
          <div class="form-field">
            <label class="form-label">Email <span class="required">*</span></label>
            <input class="form-input" type="email" [(ngModel)]="createForm.email" placeholder="jean@example.com" />
          </div>
          <div class="form-field">
            <label class="form-label">Téléphone</label>
            <input class="form-input" type="tel" [(ngModel)]="createForm.phone" placeholder="06 00 00 00 00" />
          </div>
          <div class="form-field">
            <label class="form-label">Certifications (séparées par une virgule)</label>
            <input class="form-input" type="text" [(ngModel)]="createForm.certifications" placeholder="DPE, Amiante, Plomb" />
          </div>
        </div>
        <div class="panel-actions">
          <button class="btn-secondary" (click)="toggleCreatePanel()">Annuler</button>
          <button class="btn-primary" [disabled]="creating()" (click)="submitCreate()">
            <lucide-angular [img]="CheckIcon" size="16"></lucide-angular>
            Créer
          </button>
        </div>
        <div class="success-msg" *ngIf="createSuccess()">Diagnostiqueur créé avec succès.</div>
        <div class="error-msg" *ngIf="createError()">{{ createError() }}</div>
      </div>

      <!-- Table -->
      <div class="table-card">
        <div class="table-wrapper">
          <table class="data-table">
            <thead>
              <tr>
                <th>Nom</th>
                <th>Email</th>
                <th>Téléphone</th>
                <th>Certifications</th>
                <th>Actif</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let diag of diagnosticians()">
                <td class="cell-bold">{{ diag.fullName }}</td>
                <td class="cell-muted">{{ diag.email }}</td>
                <td>{{ diag.phone || '-' }}</td>
                <td>
                  <div class="cert-chips">
                    <span class="cert-chip" *ngFor="let c of diag.certifications">{{ c }}</span>
                    <span class="cell-muted" *ngIf="diag.certifications.length === 0">-</span>
                  </div>
                </td>
                <td>
                  <span class="badge" [class]="diag.isActive ? 'badge-confirmed' : 'badge-lost'">
                    {{ diag.isActive ? 'Actif' : 'Inactif' }}
                  </span>
                </td>
                <td>
                  <a [routerLink]="'/diagnosticians/' + diag.id" class="action-btn" title="Modifier">
                    <lucide-angular [img]="EditIcon" size="15"></lucide-angular>
                  </a>
                </td>
              </tr>
              <tr *ngIf="diagnosticians().length === 0 && !loading()">
                <td colspan="6" class="empty-row">
                  <div class="empty-state">
                    <p>Aucun diagnostiqueur enregistré</p>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `,
  styleUrl: './diagnosticians-list.component.scss'
})
export class DiagnosticiansListComponent implements OnInit {
  private apiService = inject(ApiService)

  PlusIcon = Plus
  EditIcon = Edit
  XIcon = X
  CheckIcon = Check

  loading = signal(false)
  error = signal<string | null>(null)
  diagnosticians = signal<DiagnosticianDto[]>([])

  showCreatePanel = signal(false)
  creating = signal(false)
  createSuccess = signal(false)
  createError = signal<string | null>(null)

  createForm: CreateDiagnosticianForm = {
    fullName: '',
    email: '',
    phone: '',
    certifications: '',
  }

  ngOnInit(): void {
    this.loadDiagnosticians()
  }

  private loadDiagnosticians(): void {
    this.loading.set(true)
    this.error.set(null)

    this.apiService.get<DiagnosticianDto[]>('/v1/admin/diagnosticians').pipe(
      catchError(() => of({ success: false, data: null as unknown as DiagnosticianDto[], message: 'Erreur' }))
    ).subscribe(res => {
      this.loading.set(false)
      if (res.success && res.data) {
        this.diagnosticians.set(res.data)
      } else {
        this.error.set('Impossible de charger les diagnostiqueurs.')
      }
    })
  }

  toggleCreatePanel(): void {
    this.showCreatePanel.update(v => !v)
    this.createSuccess.set(false)
    this.createError.set(null)
    if (!this.showCreatePanel()) {
      this.createForm = { fullName: '', email: '', phone: '', certifications: '' }
    }
  }

  submitCreate(): void {
    if (!this.createForm.fullName || !this.createForm.email) {
      this.createError.set('Nom et email sont obligatoires.')
      return
    }

    this.creating.set(true)
    this.createSuccess.set(false)
    this.createError.set(null)

    const certifications = this.createForm.certifications
      ? this.createForm.certifications.split(',').map(c => c.trim()).filter(c => c.length > 0)
      : []

    const body = {
      fullName: this.createForm.fullName,
      email: this.createForm.email,
      phone: this.createForm.phone,
      certifications,
    }

    this.apiService.post<DiagnosticianDto>('/v1/admin/diagnosticians', body).pipe(
      catchError(() => of({ success: false, data: null as unknown as DiagnosticianDto, message: 'Erreur' }))
    ).subscribe(res => {
      this.creating.set(false)
      if (res.success && res.data) {
        this.diagnosticians.update(list => [...list, res.data])
        this.createSuccess.set(true)
        this.createForm = { fullName: '', email: '', phone: '', certifications: '' }
        setTimeout(() => {
          this.showCreatePanel.set(false)
          this.createSuccess.set(false)
        }, 2000)
      } else {
        this.createError.set('Erreur lors de la création.')
      }
    })
  }
}

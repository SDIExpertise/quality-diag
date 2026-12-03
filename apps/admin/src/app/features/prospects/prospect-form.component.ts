import { Component, inject, signal, OnInit } from '@angular/core'
import { CommonModule } from '@angular/common'
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms'
import { Router, ActivatedRoute, RouterLink } from '@angular/router'
import { LucideAngularModule, ArrowLeft, Save } from 'lucide-angular'
import { ApiService } from '../../core/services/api.service'
import { ProspectDto } from '../../core/models/api.models'
import { catchError, of } from 'rxjs'

@Component({
  selector: 'app-prospect-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, LucideAngularModule],
  template: `
    <div class="page">
      <div class="page-header">
        <div class="header-left">
          <a routerLink="/prospects" class="back-link">
            <lucide-angular [img]="ArrowLeftIcon" size="16"></lucide-angular>
            Retour
          </a>
          <h2 class="page-title">{{ isEdit() ? 'Modifier le prospect' : 'Nouveau prospect' }}</h2>
        </div>
      </div>

      <div class="form-card" *ngIf="!loadingData()">
        <form [formGroup]="form" (ngSubmit)="onSubmit()">
          <div class="form-grid">
            <div class="form-field">
              <label class="form-label">Prénom <span class="required">*</span></label>
              <input type="text" formControlName="firstName" class="form-input" [class.invalid]="isInvalid('firstName')" placeholder="Jean">
              <span class="field-error" *ngIf="isInvalid('firstName')">Le prénom est requis</span>
            </div>
            <div class="form-field">
              <label class="form-label">Nom <span class="required">*</span></label>
              <input type="text" formControlName="lastName" class="form-input" [class.invalid]="isInvalid('lastName')" placeholder="Dupont">
              <span class="field-error" *ngIf="isInvalid('lastName')">Le nom est requis</span>
            </div>
            <div class="form-field">
              <label class="form-label">Email <span class="required">*</span></label>
              <input type="email" formControlName="email" class="form-input" [class.invalid]="isInvalid('email')" placeholder="jean.dupont@example.com">
              <span class="field-error" *ngIf="isInvalid('email')">Email invalide</span>
            </div>
            <div class="form-field">
              <label class="form-label">Téléphone</label>
              <input type="tel" formControlName="phone" class="form-input" placeholder="06 00 00 00 00">
            </div>
            <div class="form-field">
              <label class="form-label">Source</label>
              <select formControlName="source" class="form-select">
                <option value="">Sélectionner une source</option>
                <option value="WEBSITE">Site web</option>
                <option value="PHONE">Appel téléphonique</option>
                <option value="REFERRAL">Recommandation</option>
                <option value="EMAIL">Email</option>
                <option value="OTHER">Autre</option>
              </select>
            </div>
            <div class="form-field">
              <label class="form-label">Statut</label>
              <select formControlName="status" class="form-select">
                <option value="NEW">Nouveau</option>
                <option value="CONTACTED">Contacté</option>
                <option value="CONVERTED">Converti</option>
                <option value="LOST">Perdu</option>
              </select>
            </div>
            <div class="form-field full-width">
              <label class="form-label">Commentaire</label>
              <textarea formControlName="comment" class="form-textarea" placeholder="Notes internes..."></textarea>
            </div>
          </div>

          <div class="error-banner" *ngIf="error()">{{ error() }}</div>

          <div class="form-actions">
            <button type="submit" class="btn-primary" [disabled]="loading()">
              <lucide-angular [img]="SaveIcon" size="16"></lucide-angular>
              {{ loading() ? 'Enregistrement...' : 'Enregistrer' }}
            </button>
            <a routerLink="/prospects" class="btn-secondary">Annuler</a>
          </div>
        </form>
      </div>

      <div class="loading-bar" *ngIf="loadingData()"></div>
    </div>
  `,
  styleUrl: './prospect-form.component.scss'
})
export class ProspectFormComponent implements OnInit {
  private fb = inject(FormBuilder)
  private apiService = inject(ApiService)
  private router = inject(Router)
  private route = inject(ActivatedRoute)

  ArrowLeftIcon = ArrowLeft
  SaveIcon = Save

  loading = signal(false)
  loadingData = signal(false)
  error = signal<string | null>(null)
  isEdit = signal(false)
  prospectId = signal<string | null>(null)

  form = this.fb.group({
    firstName: ['', Validators.required],
    lastName: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    phone: [''],
    source: [''],
    status: ['NEW'],
    comment: [''],
  })

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id')
    if (id && id !== 'new') {
      this.isEdit.set(true)
      this.prospectId.set(id)
      this.loadProspect(id)
    }
  }

  private loadProspect(id: string): void {
    this.loadingData.set(true)
    this.apiService.get<ProspectDto>(`/prospects/${id}`).pipe(
      catchError(() => of(null))
    ).subscribe(res => {
      this.loadingData.set(false)
      if (res?.success) {
        this.form.patchValue(res.data as any)
      }
    })
  }

  isInvalid(field: string): boolean {
    const c = this.form.get(field)
    return !!(c && c.invalid && c.touched)
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched()
      return
    }

    this.loading.set(true)
    this.error.set(null)

    const id = this.prospectId()
    const req = id
      ? this.apiService.put(`/prospects/${id}`, this.form.value)
      : this.apiService.post('/prospects', this.form.value)

    req.pipe(catchError(err => {
      this.loading.set(false)
      this.error.set('Erreur lors de l\'enregistrement')
      return of(null)
    })).subscribe(res => {
      this.loading.set(false)
      if (res) {
        this.router.navigate(['/prospects'])
      }
    })
  }
}

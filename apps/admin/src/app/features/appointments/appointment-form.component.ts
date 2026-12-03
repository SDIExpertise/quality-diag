import { Component, inject, signal, OnInit } from '@angular/core'
import { CommonModule } from '@angular/common'
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms'
import { Router, ActivatedRoute, RouterLink } from '@angular/router'
import { LucideAngularModule, ArrowLeft, Save } from 'lucide-angular'
import { ApiService } from '../../core/services/api.service'
import { AppointmentDto } from '../../core/models/api.models'
import { catchError, of } from 'rxjs'

@Component({
  selector: 'app-appointment-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, LucideAngularModule],
  template: `
    <div class="page">
      <div class="page-header">
        <div class="header-left">
          <a routerLink="/appointments" class="back-link">
            <lucide-angular [img]="ArrowLeftIcon" size="16"></lucide-angular>
            Retour au calendrier
          </a>
          <h2 class="page-title">{{ isEdit() ? 'Modifier le RDV' : 'Nouveau rendez-vous' }}</h2>
        </div>
      </div>

      <div class="form-card">
        <form [formGroup]="form" (ngSubmit)="onSubmit()">
          <div class="form-grid">
            <div class="form-field">
              <label class="form-label">ID Client <span class="required">*</span></label>
              <input type="text" formControlName="customerId" class="form-input" [class.invalid]="isInvalid('customerId')" placeholder="UUID du client">
              <span class="field-error" *ngIf="isInvalid('customerId')">Client requis</span>
            </div>
            <div class="form-field">
              <label class="form-label">Diagnostiqueur</label>
              <input type="text" formControlName="diagnosticianId" class="form-input" placeholder="UUID du diagnostiqueur">
            </div>
            <div class="form-field">
              <label class="form-label">Date et heure <span class="required">*</span></label>
              <input type="datetime-local" formControlName="scheduledAt" class="form-input" [class.invalid]="isInvalid('scheduledAt')">
              <span class="field-error" *ngIf="isInvalid('scheduledAt')">Date requise</span>
            </div>
            <div class="form-field">
              <label class="form-label">Durée (minutes)</label>
              <input type="number" formControlName="durationMinutes" class="form-input" min="15" step="15">
            </div>
            <div class="form-field">
              <label class="form-label">Ville <span class="required">*</span></label>
              <input type="text" formControlName="city" class="form-input" [class.invalid]="isInvalid('city')" placeholder="Paris">
              <span class="field-error" *ngIf="isInvalid('city')">Ville requise</span>
            </div>
            <div class="form-field">
              <label class="form-label">Statut</label>
              <select formControlName="status" class="form-select">
                <option value="SCHEDULED">Planifié</option>
                <option value="CONFIRMED">Confirmé</option>
                <option value="COMPLETED">Terminé</option>
                <option value="CANCELLED">Annulé</option>
              </select>
            </div>
            <div class="form-field full-width">
              <label class="form-label">Instructions</label>
              <textarea formControlName="instructions" class="form-textarea" placeholder="Instructions particulières..."></textarea>
            </div>
          </div>

          <div class="error-banner" *ngIf="error()">{{ error() }}</div>

          <div class="form-actions">
            <button type="submit" class="btn-primary" [disabled]="loading()">
              <lucide-angular [img]="SaveIcon" size="16"></lucide-angular>
              {{ loading() ? 'Enregistrement...' : 'Enregistrer' }}
            </button>
            <a routerLink="/appointments" class="btn-secondary">Annuler</a>
          </div>
        </form>
      </div>
    </div>
  `,
  styleUrl: './appointment-form.component.scss'
})
export class AppointmentFormComponent implements OnInit {
  private fb = inject(FormBuilder)
  private apiService = inject(ApiService)
  private router = inject(Router)
  private route = inject(ActivatedRoute)

  ArrowLeftIcon = ArrowLeft
  SaveIcon = Save

  loading = signal(false)
  error = signal<string | null>(null)
  isEdit = signal(false)

  form = this.fb.group({
    customerId: ['', Validators.required],
    diagnosticianId: [''],
    scheduledAt: ['', Validators.required],
    durationMinutes: [60],
    city: ['', Validators.required],
    status: ['SCHEDULED'],
    instructions: [''],
  })

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id')
    if (id && id !== 'new') {
      this.isEdit.set(true)
      this.apiService.get<AppointmentDto>(`/appointments/${id}`).pipe(catchError(() => of(null))).subscribe(res => {
        if (res?.success) this.form.patchValue(res.data as any)
      })
    }
  }

  isInvalid(field: string): boolean {
    const c = this.form.get(field)
    return !!(c && c.invalid && c.touched)
  }

  onSubmit(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return }
    this.loading.set(true)
    this.error.set(null)
    const id = this.route.snapshot.paramMap.get('id')
    const req = id && id !== 'new'
      ? this.apiService.put(`/appointments/${id}`, this.form.value)
      : this.apiService.post('/appointments', this.form.value)

    req.pipe(catchError(() => { this.loading.set(false); this.error.set('Erreur lors de l\'enregistrement'); return of(null) }))
      .subscribe(res => {
        this.loading.set(false)
        if (res) this.router.navigate(['/appointments'])
      })
  }
}

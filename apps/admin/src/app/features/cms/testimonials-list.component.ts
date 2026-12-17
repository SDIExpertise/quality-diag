import { Component, inject, signal, OnInit, OnDestroy } from '@angular/core'
import { CommonModule } from '@angular/common'
import { ReactiveFormsModule, FormGroup, FormControl, Validators } from '@angular/forms'
import { LucideAngularModule, Plus, Edit, Trash2, Star, X } from 'lucide-angular'
import { ApiService } from '../../core/services/api.service'
import { TestimonialDto } from '../../core/models/api.models'
import { catchError, of, Subject, takeUntil } from 'rxjs'

@Component({
  selector: 'app-testimonials-list',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, LucideAngularModule],
  template: `
    <div class="page">
      <div class="page-header">
        <div>
          <h2 class="page-title">Témoignages</h2>
          <p class="page-sub">Avis clients affichés sur le site</p>
        </div>
        <button class="btn-primary" (click)="openModal()">
          <lucide-angular [img]="PlusIcon" size="16"></lucide-angular>
          Nouveau témoignage
        </button>
      </div>

      <div class="loading-bar" *ngIf="loading()"></div>
      <div class="error-msg" *ngIf="error()">{{ error() }}</div>

      <div class="table-card">
        <div class="table-wrapper">
          <table class="data-table">
            <thead>
              <tr>
                <th>Auteur</th>
                <th>Rôle</th>
                <th>Note</th>
                <th>Extrait</th>
                <th>Publié</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let t of testimonials()">
                <td class="cell-bold">{{ t.authorName }}</td>
                <td class="cell-muted">{{ t.authorRole || '-' }}</td>
                <td><span class="stars">{{ starsDisplay(t.rating) }}</span></td>
                <td class="cell-muted" style="max-width: 200px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">{{ t.content }}</td>
                <td>
                  <button class="toggle-btn" [class.on]="t.isPublished" [class.off]="!t.isPublished" (click)="togglePublished(t)">
                    {{ t.isPublished ? 'Oui' : 'Non' }}
                  </button>
                </td>
                <td>
                  <div class="actions">
                    <button class="action-btn" (click)="openModal(t)" title="Modifier">
                      <lucide-angular [img]="EditIcon" size="15"></lucide-angular>
                    </button>
                    <button class="action-btn action-danger" (click)="deleteTestimonial(t)" title="Supprimer">
                      <lucide-angular [img]="TrashIcon" size="15"></lucide-angular>
                    </button>
                  </div>
                </td>
              </tr>
              <tr *ngIf="testimonials().length === 0 && !loading()">
                <td colspan="6" class="empty-row">
                  <div class="empty-state">
                    <lucide-angular [img]="StarIcon" size="32" color="#9ca3af"></lucide-angular>
                    <p>Aucun témoignage ajouté</p>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <div class="modal-overlay" *ngIf="showModal()" (click)="closeModal()">
      <div class="modal" (click)="$event.stopPropagation()">
        <div class="modal-header">
          <h3 class="modal-title">{{ editingId() ? 'Modifier le témoignage' : 'Nouveau témoignage' }}</h3>
          <button class="close-btn" (click)="closeModal()">
            <lucide-angular [img]="XIcon" size="16"></lucide-angular>
          </button>
        </div>
        <form [formGroup]="form" (ngSubmit)="save()">
          <div class="form-grid">
            <div class="form-field">
              <label class="form-label">Nom de l'auteur <span class="required">*</span></label>
              <input type="text" formControlName="authorName" class="form-input" placeholder="Prénom Nom" />
            </div>
            <div class="form-field">
              <label class="form-label">Rôle / Profil</label>
              <input type="text" formControlName="authorRole" class="form-input" placeholder="Propriétaire, Agence..." />
            </div>
            <div class="form-field full-width">
              <label class="form-label">Témoignage <span class="required">*</span></label>
              <textarea formControlName="content" class="form-textarea" rows="4" placeholder="Contenu du témoignage..."></textarea>
            </div>
            <div class="form-field">
              <label class="form-label">Note (1-5)</label>
              <select formControlName="rating" class="form-select">
                <option [value]="5">★★★★★ (5)</option>
                <option [value]="4">★★★★☆ (4)</option>
                <option [value]="3">★★★☆☆ (3)</option>
                <option [value]="2">★★☆☆☆ (2)</option>
                <option [value]="1">★☆☆☆☆ (1)</option>
              </select>
            </div>
            <div class="form-field">
              <label class="form-label">Source</label>
              <input type="text" formControlName="source" class="form-input" placeholder="Google, Formulaire..." />
            </div>
            <div class="form-field">
              <label class="form-label">Ordre d'affichage</label>
              <input type="number" formControlName="sortOrder" class="form-input" placeholder="0" />
            </div>
            <div class="form-field full-width">
              <label class="form-label" style="display: flex; align-items: center; gap: 10px; cursor: pointer;">
                <input type="checkbox" formControlName="isPublished" />
                Publié sur le site
              </label>
            </div>
          </div>
          <div class="form-actions" style="margin-top: 20px;">
            <button type="button" class="btn-secondary" (click)="closeModal()">Annuler</button>
            <button type="submit" class="btn-primary" [disabled]="saving() || form.invalid">
              {{ saving() ? 'Enregistrement...' : 'Enregistrer' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  `,
  styleUrl: './testimonials-list.component.scss'
})
export class TestimonialsListComponent implements OnInit, OnDestroy {
  private apiService = inject(ApiService)
  private destroy$ = new Subject<void>()

  PlusIcon = Plus
  EditIcon = Edit
  TrashIcon = Trash2
  StarIcon = Star
  XIcon = X

  loading = signal(false)
  saving = signal(false)
  error = signal<string | null>(null)
  testimonials = signal<TestimonialDto[]>([])
  showModal = signal(false)
  editingId = signal<string | null>(null)

  form = new FormGroup({
    authorName: new FormControl('', Validators.required),
    authorRole: new FormControl(''),
    content: new FormControl('', Validators.required),
    rating: new FormControl(5),
    source: new FormControl(''),
    sortOrder: new FormControl(0),
    isPublished: new FormControl(false),
  })

  ngOnInit(): void { this.load() }
  ngOnDestroy(): void { this.destroy$.next(); this.destroy$.complete() }

  private load(): void {
    this.loading.set(true)
    this.error.set(null)
    this.apiService.get<TestimonialDto[]>('/cms/admin/testimonials').pipe(
      catchError(() => of({ success: false, data: [] as TestimonialDto[], message: 'Erreur de chargement' })),
      takeUntil(this.destroy$)
    ).subscribe(res => {
      this.loading.set(false)
      this.testimonials.set(res.success ? res.data : [])
      if (!res.success) this.error.set(res.message)
    })
  }

  openModal(t?: TestimonialDto): void {
    this.form.reset({ authorName: '', authorRole: '', content: '', rating: 5, source: '', sortOrder: 0, isPublished: false })
    if (t) {
      this.editingId.set(t.id ?? null)
      this.form.patchValue({
        authorName: t.authorName,
        authorRole: t.authorRole || '',
        content: t.content,
        rating: t.rating ?? 5,
        source: t.source || '',
        sortOrder: t.sortOrder,
        isPublished: t.isPublished
      })
    } else {
      this.editingId.set(null)
    }
    this.showModal.set(true)
  }

  closeModal(): void { this.showModal.set(false) }

  save(): void {
    if (this.form.invalid) return
    this.saving.set(true)
    const val = this.form.value as TestimonialDto
    const id = this.editingId()
    const req = id
      ? this.apiService.put<TestimonialDto>(`/cms/admin/testimonials/${id}`, val)
      : this.apiService.post<TestimonialDto>('/cms/admin/testimonials', val)
    req.pipe(
      catchError(() => of({ success: false, data: null as any, message: 'Erreur lors de l\'enregistrement' })),
      takeUntil(this.destroy$)
    ).subscribe(res => {
      this.saving.set(false)
      if (res.success) { this.closeModal(); this.load() }
      else this.error.set(res.message)
    })
  }

  togglePublished(t: TestimonialDto): void {
    this.apiService.put<TestimonialDto>(`/cms/admin/testimonials/${t.id}`, { ...t, isPublished: !t.isPublished }).pipe(
      catchError(() => of(null)),
      takeUntil(this.destroy$)
    ).subscribe(() => this.load())
  }

  deleteTestimonial(t: TestimonialDto): void {
    if (!confirm(`Supprimer le témoignage de "${t.authorName}" ?`)) return
    this.apiService.delete(`/cms/admin/testimonials/${t.id}`).pipe(
      catchError(() => of(null)),
      takeUntil(this.destroy$)
    ).subscribe(() => this.load())
  }

  starsDisplay(rating?: number): string {
    if (!rating) return '-'
    return '★'.repeat(rating) + '☆'.repeat(5 - rating)
  }
}

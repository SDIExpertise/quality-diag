import { Component, inject, signal, OnInit, OnDestroy } from '@angular/core'
import { CommonModule } from '@angular/common'
import { ReactiveFormsModule, FormGroup, FormControl, Validators } from '@angular/forms'
import { LucideAngularModule, Plus, Edit, Trash2, HelpCircle, X } from 'lucide-angular'
import { ApiService } from '../../core/services/api.service'
import { FaqDto } from '../../core/models/api.models'
import { catchError, of, Subject, takeUntil } from 'rxjs'

@Component({
  selector: 'app-faq-list',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, LucideAngularModule],
  template: `
    <div class="page">
      <div class="page-header">
        <div>
          <h2 class="page-title">FAQ</h2>
          <p class="page-sub">Questions fréquentes affichées sur le site</p>
        </div>
        <button class="btn-primary" (click)="openModal()">
          <lucide-angular [img]="PlusIcon" size="16"></lucide-angular>
          Nouvelle question
        </button>
      </div>

      <div class="loading-bar" *ngIf="loading()"></div>
      <div class="error-msg" *ngIf="error()">{{ error() }}</div>

      <div class="table-card">
        <div class="table-wrapper">
          <table class="data-table">
            <thead>
              <tr>
                <th>Question</th>
                <th>Catégorie</th>
                <th>Ordre</th>
                <th>Publié</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let faq of faqs()">
                <td class="cell-bold" style="max-width: 320px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">{{ faq.question }}</td>
                <td>{{ faq.category || '-' }}</td>
                <td>{{ faq.sortOrder }}</td>
                <td>
                  <button class="toggle-btn" [class.on]="faq.isPublished" [class.off]="!faq.isPublished" (click)="togglePublished(faq)">
                    {{ faq.isPublished ? 'Oui' : 'Non' }}
                  </button>
                </td>
                <td>
                  <div class="actions">
                    <button class="action-btn" (click)="openModal(faq)" title="Modifier">
                      <lucide-angular [img]="EditIcon" size="15"></lucide-angular>
                    </button>
                    <button class="action-btn action-danger" (click)="deleteFaq(faq)" title="Supprimer">
                      <lucide-angular [img]="TrashIcon" size="15"></lucide-angular>
                    </button>
                  </div>
                </td>
              </tr>
              <tr *ngIf="faqs().length === 0 && !loading()">
                <td colspan="5" class="empty-row">
                  <div class="empty-state">
                    <lucide-angular [img]="HelpIcon" size="32" color="#9ca3af"></lucide-angular>
                    <p>Aucune question ajoutée</p>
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
          <h3 class="modal-title">{{ editingId() ? 'Modifier la question' : 'Nouvelle question' }}</h3>
          <button class="close-btn" (click)="closeModal()">
            <lucide-angular [img]="XIcon" size="16"></lucide-angular>
          </button>
        </div>
        <form [formGroup]="form" (ngSubmit)="save()">
          <div class="form-grid">
            <div class="form-field full-width">
              <label class="form-label">Question <span class="required">*</span></label>
              <input type="text" formControlName="question" class="form-input" placeholder="La question..." />
            </div>
            <div class="form-field full-width">
              <label class="form-label">Réponse <span class="required">*</span></label>
              <textarea formControlName="answer" class="form-textarea" rows="4" placeholder="La réponse..."></textarea>
            </div>
            <div class="form-field">
              <label class="form-label">Catégorie</label>
              <input type="text" formControlName="category" class="form-input" placeholder="ex: DPE, Général..." />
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
  styleUrl: './faq-list.component.scss'
})
export class FaqListComponent implements OnInit, OnDestroy {
  private apiService = inject(ApiService)
  private destroy$ = new Subject<void>()

  PlusIcon = Plus
  EditIcon = Edit
  TrashIcon = Trash2
  HelpIcon = HelpCircle
  XIcon = X

  loading = signal(false)
  saving = signal(false)
  error = signal<string | null>(null)
  faqs = signal<FaqDto[]>([])
  showModal = signal(false)
  editingId = signal<string | null>(null)

  form = new FormGroup({
    question: new FormControl('', Validators.required),
    answer: new FormControl('', Validators.required),
    category: new FormControl(''),
    sortOrder: new FormControl(0),
    isPublished: new FormControl(true),
  })

  ngOnInit(): void { this.load() }
  ngOnDestroy(): void { this.destroy$.next(); this.destroy$.complete() }

  private load(): void {
    this.loading.set(true)
    this.error.set(null)
    this.apiService.get<FaqDto[]>('/cms/admin/faqs').pipe(
      catchError(() => of({ success: false, data: [] as FaqDto[], message: 'Erreur de chargement' })),
      takeUntil(this.destroy$)
    ).subscribe(res => {
      this.loading.set(false)
      this.faqs.set(res.success ? res.data : [])
      if (!res.success) this.error.set(res.message)
    })
  }

  openModal(faq?: FaqDto): void {
    this.form.reset({ question: '', answer: '', category: '', sortOrder: 0, isPublished: true })
    if (faq) {
      this.editingId.set(faq.id ?? null)
      this.form.patchValue({
        question: faq.question,
        answer: faq.answer,
        category: faq.category || '',
        sortOrder: faq.sortOrder,
        isPublished: faq.isPublished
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
    const val = this.form.value as FaqDto
    const id = this.editingId()
    const req = id
      ? this.apiService.put<FaqDto>(`/cms/admin/faqs/${id}`, val)
      : this.apiService.post<FaqDto>('/cms/admin/faqs', val)
    req.pipe(
      catchError(() => of({ success: false, data: null as any, message: 'Erreur lors de l\'enregistrement' })),
      takeUntil(this.destroy$)
    ).subscribe(res => {
      this.saving.set(false)
      if (res.success) { this.closeModal(); this.load() }
      else this.error.set(res.message)
    })
  }

  togglePublished(faq: FaqDto): void {
    const updated = { ...faq, isPublished: !faq.isPublished }
    this.apiService.put<FaqDto>(`/cms/admin/faqs/${faq.id}`, updated).pipe(
      catchError(() => of(null)),
      takeUntil(this.destroy$)
    ).subscribe(() => this.load())
  }

  deleteFaq(faq: FaqDto): void {
    if (!confirm('Supprimer cette question ?')) return
    this.apiService.delete(`/cms/admin/faqs/${faq.id}`).pipe(
      catchError(() => of(null)),
      takeUntil(this.destroy$)
    ).subscribe(() => this.load())
  }
}

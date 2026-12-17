import { Component, inject, signal, OnInit, OnDestroy } from '@angular/core'
import { CommonModule } from '@angular/common'
import { ReactiveFormsModule, FormGroup, FormControl, Validators } from '@angular/forms'
import { LucideAngularModule, Plus, Edit, Trash2, Newspaper, X } from 'lucide-angular'
import { ApiService } from '../../core/services/api.service'
import { ArticleDto, PageStatus } from '../../core/models/api.models'
import { catchError, of, Subject, takeUntil } from 'rxjs'

@Component({
  selector: 'app-articles-list',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, LucideAngularModule],
  template: `
    <div class="page">
      <div class="page-header">
        <div>
          <h2 class="page-title">Articles & Conseils</h2>
          <p class="page-sub">Gérez vos articles de blog et conseils</p>
        </div>
        <button class="btn-primary" (click)="openModal()">
          <lucide-angular [img]="PlusIcon" size="16"></lucide-angular>
          Nouvel article
        </button>
      </div>

      <div class="loading-bar" *ngIf="loading()"></div>
      <div class="error-msg" *ngIf="error()">{{ error() }}</div>

      <div class="table-card">
        <div class="table-wrapper">
          <table class="data-table">
            <thead>
              <tr>
                <th>Titre</th>
                <th>Slug</th>
                <th>Statut</th>
                <th>Publié le</th>
                <th>Modifié</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let article of articles()">
                <td class="cell-bold">{{ article.title }}</td>
                <td class="cell-muted">/conseils/{{ article.slug }}</td>
                <td>
                  <span class="badge" [class]="'badge-' + (article.status | lowercase)">
                    {{ statusLabel(article.status) }}
                  </span>
                </td>
                <td class="cell-muted cell-nowrap">{{ formatDate(article.publishedAt) }}</td>
                <td class="cell-muted cell-nowrap">{{ formatDate(article.updatedAt) }}</td>
                <td>
                  <div class="actions">
                    <button class="action-btn" (click)="openModal(article)" title="Modifier">
                      <lucide-angular [img]="EditIcon" size="15"></lucide-angular>
                    </button>
                    <button class="action-btn action-danger" (click)="deleteArticle(article)" title="Supprimer">
                      <lucide-angular [img]="TrashIcon" size="15"></lucide-angular>
                    </button>
                  </div>
                </td>
              </tr>
              <tr *ngIf="articles().length === 0 && !loading()">
                <td colspan="6" class="empty-row">
                  <div class="empty-state">
                    <lucide-angular [img]="NewspaperIcon" size="32" color="#9ca3af"></lucide-angular>
                    <p>Aucun article créé</p>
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
          <h3 class="modal-title">{{ editingId() ? 'Modifier l\'article' : 'Nouvel article' }}</h3>
          <button class="close-btn" (click)="closeModal()">
            <lucide-angular [img]="XIcon" size="16"></lucide-angular>
          </button>
        </div>
        <form [formGroup]="form" (ngSubmit)="save()">
          <div class="form-grid">
            <div class="form-field full-width">
              <label class="form-label">Titre <span class="required">*</span></label>
              <input type="text" formControlName="title" class="form-input" placeholder="Titre de l'article" (input)="autoSlug()" />
            </div>
            <div class="form-field full-width">
              <label class="form-label">Slug <span class="required">*</span></label>
              <input type="text" formControlName="slug" class="form-input" placeholder="url-de-l-article" />
            </div>
            <div class="form-field">
              <label class="form-label">Statut</label>
              <select formControlName="status" class="form-select">
                <option value="DRAFT">Brouillon</option>
                <option value="PUBLISHED">Publié</option>
                <option value="ARCHIVED">Archivé</option>
              </select>
            </div>
            <div class="form-field">
              <label class="form-label">Image de couverture (URL)</label>
              <input type="text" formControlName="coverImageUrl" class="form-input" placeholder="https://..." />
            </div>
            <div class="form-field full-width">
              <label class="form-label">Extrait</label>
              <textarea formControlName="excerpt" class="form-textarea" rows="2" placeholder="Résumé de l'article..."></textarea>
            </div>
            <div class="form-field full-width">
              <label class="form-label">Contenu</label>
              <textarea formControlName="content" class="form-textarea" rows="10" placeholder="Contenu de l'article..."></textarea>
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
  styleUrl: './articles-list.component.scss'
})
export class ArticlesListComponent implements OnInit, OnDestroy {
  private apiService = inject(ApiService)
  private destroy$ = new Subject<void>()

  PlusIcon = Plus
  EditIcon = Edit
  TrashIcon = Trash2
  NewspaperIcon = Newspaper
  XIcon = X

  loading = signal(false)
  saving = signal(false)
  error = signal<string | null>(null)
  articles = signal<ArticleDto[]>([])
  showModal = signal(false)
  editingId = signal<string | null>(null)

  form = new FormGroup({
    title: new FormControl('', Validators.required),
    slug: new FormControl('', Validators.required),
    status: new FormControl<PageStatus>('DRAFT'),
    excerpt: new FormControl(''),
    content: new FormControl(''),
    coverImageUrl: new FormControl(''),
  })

  ngOnInit(): void { this.load() }
  ngOnDestroy(): void { this.destroy$.next(); this.destroy$.complete() }

  private load(): void {
    this.loading.set(true)
    this.error.set(null)
    this.apiService.get<ArticleDto[]>('/cms/admin/articles').pipe(
      catchError(() => of({ success: false, data: [] as ArticleDto[], message: 'Erreur de chargement' })),
      takeUntil(this.destroy$)
    ).subscribe(res => {
      this.loading.set(false)
      this.articles.set(res.success ? res.data : [])
      if (!res.success) this.error.set(res.message)
    })
  }

  openModal(article?: ArticleDto): void {
    this.form.reset({ title: '', slug: '', status: 'DRAFT', excerpt: '', content: '', coverImageUrl: '' })
    if (article) {
      this.editingId.set(article.id ?? null)
      this.form.patchValue({
        title: article.title,
        slug: article.slug,
        status: article.status,
        excerpt: article.excerpt || '',
        content: article.content || '',
        coverImageUrl: article.coverImageUrl || ''
      })
    } else {
      this.editingId.set(null)
    }
    this.showModal.set(true)
  }

  closeModal(): void { this.showModal.set(false) }

  autoSlug(): void {
    if (this.editingId()) return
    const title = this.form.get('title')?.value ?? ''
    const slug = title.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
    this.form.get('slug')?.setValue(slug, { emitEvent: false })
  }

  save(): void {
    if (this.form.invalid) return
    this.saving.set(true)
    const val = this.form.value as ArticleDto
    const id = this.editingId()
    const req = id
      ? this.apiService.put<ArticleDto>(`/cms/admin/articles/${id}`, val)
      : this.apiService.post<ArticleDto>('/cms/admin/articles', val)
    req.pipe(
      catchError(() => of({ success: false, data: null as any, message: 'Erreur lors de l\'enregistrement' })),
      takeUntil(this.destroy$)
    ).subscribe(res => {
      this.saving.set(false)
      if (res.success) { this.closeModal(); this.load() }
      else this.error.set(res.message)
    })
  }

  deleteArticle(article: ArticleDto): void {
    if (!confirm(`Supprimer "${article.title}" ?`)) return
    this.apiService.delete(`/cms/admin/articles/${article.id}`).pipe(
      catchError(() => of(null)),
      takeUntil(this.destroy$)
    ).subscribe(() => this.load())
  }

  statusLabel(status: string): string {
    const map: Record<string, string> = { DRAFT: 'Brouillon', PUBLISHED: 'Publié', ARCHIVED: 'Archivé' }
    return map[status] ?? status
  }

  formatDate(d?: string): string {
    if (!d) return '-'
    try { return new Date(d).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' }) }
    catch { return '-' }
  }
}

import { Component, inject, signal, OnInit, OnDestroy } from '@angular/core'
import { CommonModule } from '@angular/common'
import { ReactiveFormsModule, FormGroup, FormControl, Validators } from '@angular/forms'
import { LucideAngularModule, Plus, Edit, Trash2, FileText, X } from 'lucide-angular'
import { ApiService } from '../../core/services/api.service'
import { CmsPageDto, PageStatus } from '../../core/models/api.models'
import { catchError, of, Subject, takeUntil } from 'rxjs'

@Component({
  selector: 'app-cms-pages-list',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, LucideAngularModule],
  template: `
    <div class="page">
      <div class="page-header">
        <div>
          <h2 class="page-title">Pages du site</h2>
          <p class="page-sub">Gérez le contenu des pages de votre site</p>
        </div>
        <button class="btn-primary" (click)="openModal()">
          <lucide-angular [img]="PlusIcon" size="16"></lucide-angular>
          Nouvelle page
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
                <th>Type</th>
                <th>Statut</th>
                <th>Modifié</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let page of pages()">
                <td class="cell-bold">{{ page.title }}</td>
                <td class="cell-muted">/{{ page.slug }}</td>
                <td>{{ page.pageType || 'generic' }}</td>
                <td>
                  <span class="badge" [class]="'badge-' + (page.status | lowercase)">
                    {{ statusLabel(page.status) }}
                  </span>
                </td>
                <td class="cell-muted cell-nowrap">{{ formatDate(page.updatedAt) }}</td>
                <td>
                  <div class="actions">
                    <button class="action-btn" (click)="openModal(page)" title="Modifier">
                      <lucide-angular [img]="EditIcon" size="15"></lucide-angular>
                    </button>
                    <button class="action-btn action-danger" (click)="deletePage(page)" title="Supprimer">
                      <lucide-angular [img]="TrashIcon" size="15"></lucide-angular>
                    </button>
                  </div>
                </td>
              </tr>
              <tr *ngIf="pages().length === 0 && !loading()">
                <td colspan="6" class="empty-row">
                  <div class="empty-state">
                    <lucide-angular [img]="FileTextIcon" size="32" color="#9ca3af"></lucide-angular>
                    <p>Aucune page créée</p>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- Modal -->
    <div class="modal-overlay" *ngIf="showModal()" (click)="closeModal()">
      <div class="modal" (click)="$event.stopPropagation()">
        <div class="modal-header">
          <h3 class="modal-title">{{ editingId() ? 'Modifier la page' : 'Nouvelle page' }}</h3>
          <button class="close-btn" (click)="closeModal()">
            <lucide-angular [img]="XIcon" size="16"></lucide-angular>
          </button>
        </div>
        <form [formGroup]="form" (ngSubmit)="save()">
          <div class="form-grid">
            <div class="form-field full-width">
              <label class="form-label">Titre <span class="required">*</span></label>
              <input type="text" formControlName="title" class="form-input" placeholder="Titre de la page"
                [class.invalid]="form.get('title')?.invalid && form.get('title')?.touched"
                (input)="autoSlug()" />
            </div>
            <div class="form-field full-width">
              <label class="form-label">Slug <span class="required">*</span></label>
              <input type="text" formControlName="slug" class="form-input" placeholder="url-de-la-page"
                [class.invalid]="form.get('slug')?.invalid && form.get('slug')?.touched" />
              <span class="field-error" *ngIf="form.get('slug')?.invalid && form.get('slug')?.touched">Slug requis</span>
            </div>
            <div class="form-field">
              <label class="form-label">Type</label>
              <select formControlName="pageType" class="form-select">
                <option value="generic">Générique</option>
                <option value="diagnostic">Diagnostic</option>
                <option value="city">Ville (SEO local)</option>
                <option value="legal">Légal</option>
              </select>
            </div>
            <div class="form-field">
              <label class="form-label">Statut</label>
              <select formControlName="status" class="form-select">
                <option value="DRAFT">Brouillon</option>
                <option value="PUBLISHED">Publié</option>
                <option value="ARCHIVED">Archivé</option>
              </select>
            </div>
            <div class="form-field full-width">
              <label class="form-label">Extrait</label>
              <textarea formControlName="excerpt" class="form-textarea" rows="2" placeholder="Courte description..."></textarea>
            </div>
            <div class="form-field full-width">
              <label class="form-label">Contenu</label>
              <textarea formControlName="content" class="form-textarea" rows="8" placeholder="Contenu de la page..."></textarea>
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
  styleUrl: './cms-pages-list.component.scss'
})
export class CmsPagesListComponent implements OnInit, OnDestroy {
  private apiService = inject(ApiService)
  private destroy$ = new Subject<void>()

  PlusIcon = Plus
  EditIcon = Edit
  TrashIcon = Trash2
  FileTextIcon = FileText
  XIcon = X

  loading = signal(false)
  saving = signal(false)
  error = signal<string | null>(null)
  pages = signal<CmsPageDto[]>([])
  showModal = signal(false)
  editingId = signal<string | null>(null)

  form = new FormGroup({
    title: new FormControl('', Validators.required),
    slug: new FormControl('', Validators.required),
    pageType: new FormControl('generic'),
    status: new FormControl<PageStatus>('DRAFT'),
    excerpt: new FormControl(''),
    content: new FormControl(''),
  })

  ngOnInit(): void { this.load() }
  ngOnDestroy(): void { this.destroy$.next(); this.destroy$.complete() }

  private load(): void {
    this.loading.set(true)
    this.error.set(null)
    this.apiService.get<CmsPageDto[]>('/cms/admin/pages').pipe(
      catchError(() => of({ success: false, data: [] as CmsPageDto[], message: 'Erreur de chargement' })),
      takeUntil(this.destroy$)
    ).subscribe(res => {
      this.loading.set(false)
      this.pages.set(res.success ? res.data : [])
      if (!res.success) this.error.set(res.message)
    })
  }

  openModal(page?: CmsPageDto): void {
    this.form.reset({ title: '', slug: '', pageType: 'generic', status: 'DRAFT', excerpt: '', content: '' })
    if (page) {
      this.editingId.set(page.id ?? null)
      this.form.patchValue({
        title: page.title,
        slug: page.slug,
        pageType: page.pageType || 'generic',
        status: page.status,
        excerpt: page.excerpt || '',
        content: page.content || ''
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
    const val = this.form.value as CmsPageDto
    const id = this.editingId()
    const req = id
      ? this.apiService.put<CmsPageDto>(`/cms/admin/pages/${id}`, val)
      : this.apiService.post<CmsPageDto>('/cms/admin/pages', val)
    req.pipe(
      catchError(() => of({ success: false, data: null as any, message: 'Erreur lors de l\'enregistrement' })),
      takeUntil(this.destroy$)
    ).subscribe(res => {
      this.saving.set(false)
      if (res.success) { this.closeModal(); this.load() }
      else this.error.set(res.message)
    })
  }

  deletePage(page: CmsPageDto): void {
    if (!confirm(`Supprimer la page "${page.title}" ?`)) return
    this.apiService.delete(`/cms/admin/pages/${page.id}`).pipe(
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

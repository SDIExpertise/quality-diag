import { Component, inject, signal, OnInit, OnDestroy } from '@angular/core'
import { CommonModule } from '@angular/common'
import { ReactiveFormsModule, FormGroup, FormControl, Validators } from '@angular/forms'
import { LucideAngularModule, Plus, Edit, Trash2, MapPin, X } from 'lucide-angular'
import { ApiService } from '../../core/services/api.service'
import { CityDto } from '../../core/models/api.models'
import { catchError, of, Subject, takeUntil } from 'rxjs'

@Component({
  selector: 'app-cities-list',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, LucideAngularModule],
  template: `
    <div class="page">
      <div class="page-header">
        <div>
          <h2 class="page-title">Villes & Zone d'intervention</h2>
          <p class="page-sub">Pages locales SEO pour chaque ville desservie</p>
        </div>
        <button class="btn-primary" (click)="openModal()">
          <lucide-angular [img]="PlusIcon" size="16"></lucide-angular>
          Ajouter une ville
        </button>
      </div>

      <div class="loading-bar" *ngIf="loading()"></div>
      <div class="error-msg" *ngIf="error()">{{ error() }}</div>

      <div class="table-card">
        <div class="table-wrapper">
          <table class="data-table">
            <thead>
              <tr>
                <th>Ville</th>
                <th>Slug</th>
                <th>CP</th>
                <th>Département</th>
                <th>Actif</th>
                <th>Ordre</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let city of cities()">
                <td class="cell-bold">{{ city.name }}</td>
                <td class="cell-muted">/diagnostics/{{ city.slug }}</td>
                <td>{{ city.postalCode || '-' }}</td>
                <td class="cell-muted">{{ city.department || '-' }}</td>
                <td>
                  <button class="toggle-btn" [class.on]="city.isActive" [class.off]="!city.isActive" (click)="toggleActive(city)">
                    {{ city.isActive ? 'Oui' : 'Non' }}
                  </button>
                </td>
                <td>{{ city.sortOrder }}</td>
                <td>
                  <div class="actions">
                    <button class="action-btn" (click)="openModal(city)" title="Modifier">
                      <lucide-angular [img]="EditIcon" size="15"></lucide-angular>
                    </button>
                    <button class="action-btn action-danger" (click)="deleteCity(city)" title="Supprimer">
                      <lucide-angular [img]="TrashIcon" size="15"></lucide-angular>
                    </button>
                  </div>
                </td>
              </tr>
              <tr *ngIf="cities().length === 0 && !loading()">
                <td colspan="7" class="empty-row">
                  <div class="empty-state">
                    <lucide-angular [img]="MapPinIcon" size="32" color="#9ca3af"></lucide-angular>
                    <p>Aucune ville configurée</p>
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
          <h3 class="modal-title">{{ editingId() ? 'Modifier la ville' : 'Ajouter une ville' }}</h3>
          <button class="close-btn" (click)="closeModal()">
            <lucide-angular [img]="XIcon" size="16"></lucide-angular>
          </button>
        </div>
        <form [formGroup]="form" (ngSubmit)="save()">
          <div class="form-grid">
            <div class="form-field">
              <label class="form-label">Nom de la ville <span class="required">*</span></label>
              <input type="text" formControlName="name" class="form-input" placeholder="Serris" (input)="autoSlug()" />
            </div>
            <div class="form-field">
              <label class="form-label">Slug <span class="required">*</span></label>
              <input type="text" formControlName="slug" class="form-input" placeholder="serris" />
            </div>
            <div class="form-field">
              <label class="form-label">Code postal</label>
              <input type="text" formControlName="postalCode" class="form-input" placeholder="77700" />
            </div>
            <div class="form-field">
              <label class="form-label">Département</label>
              <input type="text" formControlName="department" class="form-input" placeholder="Seine-et-Marne (77)" />
            </div>
            <div class="form-field">
              <label class="form-label">Ordre d'affichage</label>
              <input type="number" formControlName="sortOrder" class="form-input" placeholder="0" />
            </div>
            <div class="form-field full-width">
              <label class="form-label" style="display: flex; align-items: center; gap: 10px; cursor: pointer;">
                <input type="checkbox" formControlName="isActive" />
                Page active (visible sur le site)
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
  styleUrl: './cities-list.component.scss'
})
export class CitiesListComponent implements OnInit, OnDestroy {
  private apiService = inject(ApiService)
  private destroy$ = new Subject<void>()

  PlusIcon = Plus
  EditIcon = Edit
  TrashIcon = Trash2
  MapPinIcon = MapPin
  XIcon = X

  loading = signal(false)
  saving = signal(false)
  error = signal<string | null>(null)
  cities = signal<CityDto[]>([])
  showModal = signal(false)
  editingId = signal<string | null>(null)

  form = new FormGroup({
    name: new FormControl('', Validators.required),
    slug: new FormControl('', Validators.required),
    postalCode: new FormControl(''),
    department: new FormControl(''),
    sortOrder: new FormControl(0),
    isActive: new FormControl(true),
  })

  ngOnInit(): void { this.load() }
  ngOnDestroy(): void { this.destroy$.next(); this.destroy$.complete() }

  private load(): void {
    this.loading.set(true)
    this.error.set(null)
    this.apiService.get<CityDto[]>('/cms/admin/cities').pipe(
      catchError(() => of({ success: false, data: [] as CityDto[], message: 'Erreur de chargement' })),
      takeUntil(this.destroy$)
    ).subscribe(res => {
      this.loading.set(false)
      this.cities.set(res.success ? res.data : [])
      if (!res.success) this.error.set(res.message)
    })
  }

  openModal(city?: CityDto): void {
    this.form.reset({ name: '', slug: '', postalCode: '', department: '', sortOrder: 0, isActive: true })
    if (city) {
      this.editingId.set(city.id ?? null)
      this.form.patchValue({
        name: city.name,
        slug: city.slug,
        postalCode: city.postalCode || '',
        department: city.department || '',
        sortOrder: city.sortOrder,
        isActive: city.isActive
      })
    } else {
      this.editingId.set(null)
    }
    this.showModal.set(true)
  }

  closeModal(): void { this.showModal.set(false) }

  autoSlug(): void {
    if (this.editingId()) return
    const name = this.form.get('name')?.value ?? ''
    const slug = name.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
    this.form.get('slug')?.setValue(slug, { emitEvent: false })
  }

  save(): void {
    if (this.form.invalid) return
    this.saving.set(true)
    const val = this.form.value as CityDto
    const id = this.editingId()
    const req = id
      ? this.apiService.put<CityDto>(`/cms/admin/cities/${id}`, val)
      : this.apiService.post<CityDto>('/cms/admin/cities', val)
    req.pipe(
      catchError(() => of({ success: false, data: null as any, message: 'Erreur lors de l\'enregistrement' })),
      takeUntil(this.destroy$)
    ).subscribe(res => {
      this.saving.set(false)
      if (res.success) { this.closeModal(); this.load() }
      else this.error.set(res.message)
    })
  }

  toggleActive(city: CityDto): void {
    this.apiService.put<CityDto>(`/cms/admin/cities/${city.id}`, { ...city, isActive: !city.isActive }).pipe(
      catchError(() => of(null)),
      takeUntil(this.destroy$)
    ).subscribe(() => this.load())
  }

  deleteCity(city: CityDto): void {
    if (!confirm(`Supprimer la ville "${city.name}" ?`)) return
    this.apiService.delete(`/cms/admin/cities/${city.id}`).pipe(
      catchError(() => of(null)),
      takeUntil(this.destroy$)
    ).subscribe(() => this.load())
  }
}

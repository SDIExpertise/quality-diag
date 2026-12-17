import { Component, inject, signal, OnInit, OnDestroy } from '@angular/core'
import { CommonModule } from '@angular/common'
import { ReactiveFormsModule, FormControl, FormGroup, Validators } from '@angular/forms'
import {
  LucideAngularModule, Settings, Users, Stethoscope,
  Save, Edit2, Check, X, ToggleLeft, ToggleRight, Plus, Trash2
} from 'lucide-angular'
import { ApiService } from '../../core/services/api.service'
import { SettingDto, UserDto, DiagnosticTypeDto } from '../../core/models/api.models'
import { catchError, of, Subject, takeUntil } from 'rxjs'

type Tab = 'general' | 'users' | 'diagnostics'

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, LucideAngularModule],
  template: `
    <div class="page">
      <div class="page-header">
        <div>
          <h2 class="page-title">Paramètres</h2>
          <p class="page-sub">Configuration de l'application</p>
        </div>
      </div>

      <!-- Tabs -->
      <div class="tabs-bar">
        <button class="tab-btn" [class.active]="activeTab() === 'general'" (click)="setTab('general')">
          <lucide-angular [img]="SettingsIcon" size="15"></lucide-angular>
          Général
        </button>
        <button class="tab-btn" [class.active]="activeTab() === 'users'" (click)="setTab('users')">
          <lucide-angular [img]="UsersIcon" size="15"></lucide-angular>
          Utilisateurs
        </button>
        <button class="tab-btn" [class.active]="activeTab() === 'diagnostics'" (click)="setTab('diagnostics')">
          <lucide-angular [img]="DiagIcon" size="15"></lucide-angular>
          Types de diagnostics
        </button>
      </div>

      <div class="loading-bar" *ngIf="loading()"></div>

      <!-- General settings tab -->
      <div *ngIf="activeTab() === 'general'">
        <div class="table-card">
          <div class="tab-section-header">
            <h3 class="tab-section-title">Paramètres généraux</h3>
            <p class="tab-section-sub">Configurez les informations de l'entreprise et les options de l'application.</p>
          </div>
          <table class="data-table" *ngIf="settings().length > 0">
            <thead>
              <tr>
                <th>Clé</th>
                <th>Description</th>
                <th>Valeur</th>
                <th>Visibilité</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let s of settings()">
                <td class="cell-bold cell-nowrap">{{ s.key }}</td>
                <td class="cell-muted">{{ s.description || '-' }}</td>
                <td>
                  <div *ngIf="editingKey() !== s.key">
                    <span class="setting-value">{{ s.value || '-' }}</span>
                  </div>
                  <div *ngIf="editingKey() === s.key" class="edit-value-row">
                    <input [formControl]="editValueControl" class="form-input inline-input" (keydown.enter)="saveSettingEdit(s.key)" (keydown.escape)="cancelEdit()">
                  </div>
                </td>
                <td>
                  <span class="badge" [class]="s.isPublic ? 'badge-accepted' : 'badge-draft'">
                    {{ s.isPublic ? 'Public' : 'Privé' }}
                  </span>
                </td>
                <td>
                  <div class="actions" *ngIf="editingKey() !== s.key">
                    <button class="action-btn" title="Modifier" (click)="startEdit(s)">
                      <lucide-angular [img]="EditIcon" size="14"></lucide-angular>
                    </button>
                  </div>
                  <div class="actions" *ngIf="editingKey() === s.key">
                    <button class="action-btn action-success" title="Enregistrer" (click)="saveSettingEdit(s.key)">
                      <lucide-angular [img]="CheckIcon" size="14"></lucide-angular>
                    </button>
                    <button class="action-btn action-danger" title="Annuler" (click)="cancelEdit()">
                      <lucide-angular [img]="XIcon" size="14"></lucide-angular>
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
          <div class="empty-state" *ngIf="settings().length === 0 && !loading()">
            <lucide-angular [img]="SettingsIcon" size="32" color="#9ca3af"></lucide-angular>
            <p>Aucun paramètre configuré</p>
          </div>
        </div>
      </div>

      <!-- Users tab -->
      <div *ngIf="activeTab() === 'users'">
        <div class="table-card">
          <div class="tab-section-header">
            <h3 class="tab-section-title">Gestion des utilisateurs</h3>
            <p class="tab-section-sub">Gérez les accès et les rôles des membres de l'équipe.</p>
          </div>
          <div class="table-wrapper">
            <table class="data-table" *ngIf="users().length > 0">
              <thead>
                <tr>
                  <th>Utilisateur</th>
                  <th>Email</th>
                  <th>Rôle</th>
                  <th>Dernière connexion</th>
                  <th>Statut</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let u of users()">
                  <td class="cell-bold">{{ u.firstName }} {{ u.lastName }}</td>
                  <td class="cell-muted">{{ u.email }}</td>
                  <td>
                    <span class="badge badge-role" [class]="'role-' + (u.role || 'unknown').toLowerCase()">
                      {{ roleLabel(u.role) }}
                    </span>
                  </td>
                  <td class="cell-muted">{{ u.lastLoginAt ? formatDate(u.lastLoginAt) : 'Jamais' }}</td>
                  <td>
                    <span class="badge" [class]="u.isActive ? 'badge-accepted' : 'badge-refused'">
                      {{ u.isActive ? 'Actif' : 'Inactif' }}
                    </span>
                  </td>
                  <td>
                    <div class="actions">
                      <button class="action-btn" [title]="u.isActive ? 'Désactiver' : 'Activer'" (click)="toggleUserActive(u)">
                        <lucide-angular [img]="u.isActive ? ToggleRightIcon : ToggleLeftIcon" size="16"></lucide-angular>
                      </button>
                      <button class="action-btn" title="Modifier" (click)="openUserEdit(u)">
                        <lucide-angular [img]="EditIcon" size="14"></lucide-angular>
                      </button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <div class="empty-state" *ngIf="users().length === 0 && !loading()">
            <lucide-angular [img]="UsersIcon" size="32" color="#9ca3af"></lucide-angular>
            <p>Aucun utilisateur trouvé</p>
          </div>
        </div>
      </div>

      <!-- Diagnostics tab -->
      <div *ngIf="activeTab() === 'diagnostics'">
        <div class="table-card">
          <div class="tab-section-header">
            <div class="tab-section-actions">
              <div>
                <h3 class="tab-section-title">Types de diagnostics</h3>
                <p class="tab-section-sub">Gérez le catalogue des prestations proposées.</p>
              </div>
              <button class="btn-primary" (click)="openDiagCreate()">
                <lucide-angular [img]="PlusIcon" size="15"></lucide-angular>
                Nouveau type
              </button>
            </div>
          </div>
          <div class="table-wrapper">
            <table class="data-table" *ngIf="diagnosticTypes().length > 0">
              <thead>
                <tr>
                  <th>Nom</th>
                  <th>Catégorie</th>
                  <th>Durée</th>
                  <th>Ordre</th>
                  <th>Statut</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let d of diagnosticTypes()">
                  <td>
                    <div class="cell-bold">{{ d.name }}</div>
                    <div class="cell-muted" style="font-size:12px">{{ d.slug }}</div>
                  </td>
                  <td class="cell-muted">{{ categoryLabel(d.category) }}</td>
                  <td class="cell-muted">{{ d.durationMinutes ? d.durationMinutes + ' min' : '-' }}</td>
                  <td class="cell-muted">{{ d.sortOrder }}</td>
                  <td>
                    <span class="badge" [class]="d.isActive ? 'badge-accepted' : 'badge-draft'">
                      {{ d.isActive ? 'Actif' : 'Inactif' }}
                    </span>
                  </td>
                  <td>
                    <div class="actions">
                      <button class="action-btn" [title]="d.isActive ? 'Désactiver' : 'Activer'" (click)="toggleDiagActive(d)">
                        <lucide-angular [img]="d.isActive ? ToggleRightIcon : ToggleLeftIcon" size="16"></lucide-angular>
                      </button>
                      <button class="action-btn" title="Modifier" (click)="openDiagEdit(d)">
                        <lucide-angular [img]="EditIcon" size="14"></lucide-angular>
                      </button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <div class="empty-state" *ngIf="diagnosticTypes().length === 0 && !loading()">
            <lucide-angular [img]="DiagIcon" size="32" color="#9ca3af"></lucide-angular>
            <p>Aucun type de diagnostic configuré</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal: Edit User -->
    <div class="modal-overlay" *ngIf="userModalOpen()" (click)="closeUserModal()">
      <div class="modal-box" (click)="$event.stopPropagation()">
        <div class="modal-header">
          <h3 class="modal-title">Modifier l'utilisateur</h3>
          <button class="modal-close" (click)="closeUserModal()">
            <lucide-angular [img]="XIcon" size="18"></lucide-angular>
          </button>
        </div>
        <form [formGroup]="userForm" (ngSubmit)="saveUser()" class="modal-body">
          <div class="form-grid">
            <div class="form-field">
              <label class="form-label">Prénom</label>
              <input formControlName="firstName" class="form-input" type="text">
            </div>
            <div class="form-field">
              <label class="form-label">Nom</label>
              <input formControlName="lastName" class="form-input" type="text">
            </div>
            <div class="form-field">
              <label class="form-label">Téléphone</label>
              <input formControlName="phone" class="form-input" type="tel">
            </div>
            <div class="form-field">
              <label class="form-label">Rôle</label>
              <select formControlName="role" class="form-select">
                <option value="SUPER_ADMIN">Super Admin</option>
                <option value="ADMIN">Admin</option>
                <option value="COMMERCIAL">Commercial</option>
                <option value="SECRETAIRE">Secrétaire</option>
                <option value="DIAGNOSTIQUEUR">Diagnostiqueur</option>
                <option value="COMPTA">Comptabilité</option>
              </select>
            </div>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn-secondary" (click)="closeUserModal()">Annuler</button>
            <button type="submit" class="btn-primary" [disabled]="userForm.invalid || saving()">
              {{ saving() ? 'Enregistrement...' : 'Enregistrer' }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- Modal: Create/Edit Diagnostic Type -->
    <div class="modal-overlay" *ngIf="diagModalOpen()" (click)="closeDiagModal()">
      <div class="modal-box modal-box-lg" (click)="$event.stopPropagation()">
        <div class="modal-header">
          <h3 class="modal-title">{{ editingDiag() ? 'Modifier le diagnostic' : 'Nouveau type de diagnostic' }}</h3>
          <button class="modal-close" (click)="closeDiagModal()">
            <lucide-angular [img]="XIcon" size="18"></lucide-angular>
          </button>
        </div>
        <form [formGroup]="diagForm" (ngSubmit)="saveDiag()" class="modal-body">
          <div class="form-grid">
            <div class="form-field">
              <label class="form-label">Nom <span class="required">*</span></label>
              <input formControlName="name" class="form-input" type="text" (input)="onDiagNameInput()">
            </div>
            <div class="form-field">
              <label class="form-label">Slug <span class="required">*</span></label>
              <input formControlName="slug" class="form-input" type="text">
            </div>
            <div class="form-field">
              <label class="form-label">Catégorie <span class="required">*</span></label>
              <select formControlName="category" class="form-select">
                <option value="DPE">DPE</option>
                <option value="AMIANTE">Amiante</option>
                <option value="PLOMB">Plomb</option>
                <option value="ELECTRICITE">Électricité</option>
                <option value="GAZ">Gaz</option>
                <option value="TERMITES">Termites</option>
                <option value="ERPT">ERPT</option>
                <option value="ASSAINISSEMENT">Assainissement</option>
                <option value="AUTRE">Autre</option>
              </select>
            </div>
            <div class="form-field">
              <label class="form-label">Durée (minutes)</label>
              <input formControlName="durationMinutes" class="form-input" type="number" min="0">
            </div>
            <div class="form-field full-width">
              <label class="form-label">Description</label>
              <textarea formControlName="description" class="form-textarea" rows="3"></textarea>
            </div>
            <div class="form-field full-width">
              <label class="form-label">Base légale</label>
              <input formControlName="legalBasis" class="form-input" type="text" placeholder="Ex: Loi Carrez, Décret n°...">
            </div>
            <div class="form-field">
              <label class="form-label">Ordre d'affichage</label>
              <input formControlName="sortOrder" class="form-input" type="number" min="0">
            </div>
            <div class="form-field">
              <label class="form-label">Statut</label>
              <select formControlName="isActive" class="form-select">
                <option [value]="true">Actif</option>
                <option [value]="false">Inactif</option>
              </select>
            </div>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn-secondary" (click)="closeDiagModal()">Annuler</button>
            <button type="submit" class="btn-primary" [disabled]="diagForm.invalid || saving()">
              {{ saving() ? 'Enregistrement...' : (editingDiag() ? 'Mettre à jour' : 'Créer') }}
            </button>
          </div>
        </form>
      </div>
    </div>
  `,
  styleUrl: './settings.component.scss'
})
export class SettingsComponent implements OnInit, OnDestroy {
  private apiService = inject(ApiService)
  private destroy$ = new Subject<void>()

  SettingsIcon = Settings
  UsersIcon = Users
  DiagIcon = Stethoscope
  SaveIcon = Save
  EditIcon = Edit2
  CheckIcon = Check
  XIcon = X
  ToggleLeftIcon = ToggleLeft
  ToggleRightIcon = ToggleRight
  PlusIcon = Plus
  TrashIcon = Trash2

  activeTab = signal<Tab>('general')
  loading = signal(false)
  saving = signal(false)

  settings = signal<SettingDto[]>([])
  users = signal<UserDto[]>([])
  diagnosticTypes = signal<DiagnosticTypeDto[]>([])

  editingKey = signal<string | null>(null)
  editValueControl = new FormControl('')

  userModalOpen = signal(false)
  editingUserId = signal<string | null>(null)
  userForm = new FormGroup({
    firstName: new FormControl('', Validators.required),
    lastName: new FormControl('', Validators.required),
    phone: new FormControl(''),
    role: new FormControl('', Validators.required)
  })

  diagModalOpen = signal(false)
  editingDiag = signal<DiagnosticTypeDto | null>(null)
  diagForm = new FormGroup({
    name: new FormControl('', Validators.required),
    slug: new FormControl('', Validators.required),
    category: new FormControl('', Validators.required),
    description: new FormControl(''),
    legalBasis: new FormControl(''),
    durationMinutes: new FormControl<number | null>(null),
    sortOrder: new FormControl(0),
    isActive: new FormControl(true)
  })

  ngOnInit(): void {
    this.loadSettings()
  }

  ngOnDestroy(): void { this.destroy$.next(); this.destroy$.complete() }

  setTab(tab: Tab): void {
    this.activeTab.set(tab)
    if (tab === 'general' && this.settings().length === 0) this.loadSettings()
    if (tab === 'users' && this.users().length === 0) this.loadUsers()
    if (tab === 'diagnostics' && this.diagnosticTypes().length === 0) this.loadDiagnosticTypes()
  }

  // === Settings ===

  private loadSettings(): void {
    this.loading.set(true)
    this.apiService.get<SettingDto[]>('/settings').pipe(
      catchError(() => of(null)),
      takeUntil(this.destroy$)
    ).subscribe(res => {
      this.loading.set(false)
      if (res?.success && res.data) this.settings.set(res.data)
    })
  }

  startEdit(s: SettingDto): void {
    this.editingKey.set(s.key)
    this.editValueControl.setValue(s.value || '')
  }

  cancelEdit(): void {
    this.editingKey.set(null)
    this.editValueControl.setValue('')
  }

  saveSettingEdit(key: string): void {
    const value = this.editValueControl.value ?? ''
    this.apiService.put<SettingDto>(`/settings/${key}`, { value }).pipe(
      catchError(() => of(null)),
      takeUntil(this.destroy$)
    ).subscribe(res => {
      if (res?.success && res.data) {
        this.settings.update(list => list.map(s => s.key === key ? res.data : s))
      }
      this.editingKey.set(null)
    })
  }

  // === Users ===

  private loadUsers(): void {
    this.loading.set(true)
    this.apiService.get<UserDto[]>('/users').pipe(
      catchError(() => of(null)),
      takeUntil(this.destroy$)
    ).subscribe(res => {
      this.loading.set(false)
      if (res?.success && res.data) this.users.set(res.data)
    })
  }

  openUserEdit(u: UserDto): void {
    this.editingUserId.set(u.id)
    this.userForm.setValue({
      firstName: u.firstName || '',
      lastName: u.lastName || '',
      phone: u.phone || '',
      role: u.role || ''
    })
    this.userModalOpen.set(true)
  }

  closeUserModal(): void {
    this.userModalOpen.set(false)
    this.editingUserId.set(null)
  }

  saveUser(): void {
    if (this.userForm.invalid) return
    const id = this.editingUserId()
    if (!id) return
    this.saving.set(true)
    this.apiService.put<UserDto>(`/users/${id}`, this.userForm.value).pipe(
      catchError(() => of(null)),
      takeUntil(this.destroy$)
    ).subscribe(res => {
      this.saving.set(false)
      if (res?.success && res.data) {
        this.users.update(list => list.map(u => u.id === id ? res.data : u))
        this.closeUserModal()
      }
    })
  }

  toggleUserActive(u: UserDto): void {
    this.apiService.post<UserDto>(`/users/${u.id}/toggle-active`, {}).pipe(
      catchError(() => of(null)),
      takeUntil(this.destroy$)
    ).subscribe(res => {
      if (res?.success && res.data) {
        this.users.update(list => list.map(item => item.id === u.id ? res.data : item))
      }
    })
  }

  // === Diagnostic Types ===

  private loadDiagnosticTypes(): void {
    this.loading.set(true)
    this.apiService.get<DiagnosticTypeDto[]>('/diagnostics/types').pipe(
      catchError(() => of(null)),
      takeUntil(this.destroy$)
    ).subscribe(res => {
      this.loading.set(false)
      if (res?.success && res.data) this.diagnosticTypes.set(res.data)
    })
  }

  openDiagCreate(): void {
    this.editingDiag.set(null)
    this.diagForm.reset({ sortOrder: 0, isActive: true })
    this.diagModalOpen.set(true)
  }

  openDiagEdit(d: DiagnosticTypeDto): void {
    this.editingDiag.set(d)
    this.diagForm.setValue({
      name: d.name || '',
      slug: d.slug || '',
      category: d.category || '',
      description: d.description || '',
      legalBasis: d.legalBasis || '',
      durationMinutes: d.durationMinutes ?? null,
      sortOrder: d.sortOrder ?? 0,
      isActive: d.isActive
    })
    this.diagModalOpen.set(true)
  }

  closeDiagModal(): void {
    this.diagModalOpen.set(false)
    this.editingDiag.set(null)
  }

  onDiagNameInput(): void {
    if (!this.editingDiag()) {
      const name = this.diagForm.get('name')?.value || ''
      this.diagForm.get('slug')?.setValue(this.slugify(name), { emitEvent: false })
    }
  }

  saveDiag(): void {
    if (this.diagForm.invalid) return
    this.saving.set(true)
    const payload = this.diagForm.value
    const existing = this.editingDiag()
    const req$ = existing
      ? this.apiService.put<DiagnosticTypeDto>(`/diagnostics/types/${existing.id}`, payload)
      : this.apiService.post<DiagnosticTypeDto>('/diagnostics/types', payload)
    req$.pipe(catchError(() => of(null)), takeUntil(this.destroy$)).subscribe(res => {
      this.saving.set(false)
      if (res?.success && res.data) {
        if (existing) {
          this.diagnosticTypes.update(list => list.map(d => d.id === existing.id ? res.data : d))
        } else {
          this.diagnosticTypes.update(list => [...list, res.data])
        }
        this.closeDiagModal()
      }
    })
  }

  toggleDiagActive(d: DiagnosticTypeDto): void {
    const payload = { ...d, isActive: !d.isActive }
    this.apiService.put<DiagnosticTypeDto>(`/diagnostics/types/${d.id}`, payload).pipe(
      catchError(() => of(null)),
      takeUntil(this.destroy$)
    ).subscribe(res => {
      if (res?.success && res.data) {
        this.diagnosticTypes.update(list => list.map(item => item.id === d.id ? res.data : item))
      }
    })
  }

  // === Helpers ===

  roleLabel(role: string): string {
    const map: Record<string, string> = {
      SUPER_ADMIN: 'Super Admin', ADMIN: 'Admin', COMMERCIAL: 'Commercial',
      SECRETAIRE: 'Secrétaire', DIAGNOSTIQUEUR: 'Diagnostiqueur', COMPTA: 'Compta'
    }
    return map[role] ?? role
  }

  categoryLabel(cat: string): string {
    const map: Record<string, string> = {
      DPE: 'DPE', AMIANTE: 'Amiante', PLOMB: 'Plomb', ELECTRICITE: 'Électricité',
      GAZ: 'Gaz', TERMITES: 'Termites', ERPT: 'ERPT', ASSAINISSEMENT: 'Assainissement', AUTRE: 'Autre'
    }
    return map[cat] ?? cat
  }

  formatDate(d: string): string {
    if (!d) return '-'
    try { return new Date(d).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' }) }
    catch { return '-' }
  }

  private slugify(text: string): string {
    return text.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
      .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
  }
}

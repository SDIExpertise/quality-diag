import { Component, inject, signal, computed, OnInit, OnDestroy } from '@angular/core'
import { CommonModule } from '@angular/common'
import { ReactiveFormsModule, FormControl, FormGroup, Validators } from '@angular/forms'
import {
  LucideAngularModule, Grid, Package, Zap, Droplets,
  Edit2, Check, X, Plus, Trash2, ToggleLeft, ToggleRight, ChevronDown
} from 'lucide-angular'
import { ApiService } from '../../core/services/api.service'
import {
  DiagnosticTypeDto,
  AreaDto,
  PropertyCategoryDto,
  DiagnosticAreaPriceDto,
  PackDto,
  DpeStandalonePriceDto,
  AssainissementStandalonePriceDto
} from '../../core/models/api.models'
import { catchError, forkJoin, of, Subject, takeUntil } from 'rxjs'

type CatalogueTab = 'grid' | 'packs' | 'dpe' | 'ass'

@Component({
  selector: 'app-catalogue',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, LucideAngularModule],
  template: `
    <div class="page">
      <div class="page-header">
        <div>
          <h2 class="page-title">Catalogue & Tarifs</h2>
          <p class="page-sub">Grille de prix, packs et tarifs standalone</p>
        </div>
      </div>

      <!-- Tabs -->
      <div class="tabs-bar">
        <button class="tab-btn" [class.active]="activeTab() === 'grid'" (click)="setTab('grid')">
          <lucide-angular [img]="GridIcon" size="15"></lucide-angular>
          Grille de prix
        </button>
        <button class="tab-btn" [class.active]="activeTab() === 'packs'" (click)="setTab('packs')">
          <lucide-angular [img]="PackageIcon" size="15"></lucide-angular>
          Packs
        </button>
        <button class="tab-btn" [class.active]="activeTab() === 'dpe'" (click)="setTab('dpe')">
          <lucide-angular [img]="ZapIcon" size="15"></lucide-angular>
          DPE seul
        </button>
        <button class="tab-btn" [class.active]="activeTab() === 'ass'" (click)="setTab('ass')">
          <lucide-angular [img]="DropletsIcon" size="15"></lucide-angular>
          Assainissement seul
        </button>
      </div>

      <div class="loading-bar" *ngIf="loading()"></div>

      <!-- ========== GRILLE DE PRIX ========== -->
      <div *ngIf="activeTab() === 'grid'">
        <div class="table-card">
          <div class="tab-section-header">
            <h3 class="tab-section-title">Grille de prix</h3>
            <p class="tab-section-sub">Cliquez sur une cellule pour modifier le prix. Appuyez sur Entrée pour enregistrer.</p>
          </div>
          <div class="table-wrapper" style="overflow-x: auto;" *ngIf="gridDiagnosticTypes().length > 0">
            <table class="data-table price-grid-table">
              <thead>
                <!-- Category header row -->
                <tr>
                  <th class="diag-name" rowspan="2">Diagnostic</th>
                  <ng-container *ngFor="let cat of propertyCategories()">
                    <th
                      class="cat-header"
                      [attr.colspan]="areasForCategory(cat.alias).length"
                    >{{ cat.name }}</th>
                  </ng-container>
                </tr>
                <!-- Area code header row -->
                <tr>
                  <ng-container *ngFor="let cat of propertyCategories()">
                    <th class="area-header" *ngFor="let area of areasForCategory(cat.alias)">
                      {{ area.code }}
                    </th>
                  </ng-container>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let diag of gridDiagnosticTypes()">
                  <td class="diag-name">
                    <div class="cell-bold">{{ diag.name }}</div>
                    <div class="diag-code">{{ diag.slug }}</div>
                  </td>
                  <ng-container *ngFor="let cat of propertyCategories()">
                    <td
                      *ngFor="let area of areasForCategory(cat.alias)"
                      class="price-cell"
                      [class.editing]="editingCell() === diag.id + '_' + area.id"
                      (click)="startCellEdit(diag.id, area.id)"
                    >
                      <ng-container *ngIf="editingCell() !== diag.id + '_' + area.id">
                        <span *ngIf="getCellPrice(diag.id, area.id) !== null; else noPrice">
                          {{ formatCents(getCellPrice(diag.id, area.id)!) }}
                        </span>
                        <ng-template #noPrice>
                          <span class="no-price">-</span>
                        </ng-template>
                      </ng-container>
                      <ng-container *ngIf="editingCell() === diag.id + '_' + area.id">
                        <input
                          [formControl]="editCellControl"
                          type="number"
                          step="0.01"
                          min="0"
                          (keydown.enter)="saveCellEdit(diag.id, area.id)"
                          (keydown.escape)="cancelCellEdit()"
                          (blur)="saveCellEdit(diag.id, area.id)"
                          (click)="$event.stopPropagation()"
                        >
                      </ng-container>
                    </td>
                  </ng-container>
                </tr>
              </tbody>
            </table>
          </div>
          <div class="empty-state" *ngIf="gridDiagnosticTypes().length === 0 && !loading()">
            <lucide-angular [img]="GridIcon" size="32" color="#9ca3af"></lucide-angular>
            <p>Aucune donnée de tarification trouvée</p>
          </div>
        </div>
      </div>

      <!-- ========== PACKS ========== -->
      <div *ngIf="activeTab() === 'packs'">
        <div class="table-card">
          <div class="tab-section-header">
            <div class="tab-section-actions">
              <div>
                <h3 class="tab-section-title">Packs de diagnostics</h3>
                <p class="tab-section-sub">Regroupements de prestations proposés à la réservation.</p>
              </div>
              <button class="btn-primary" (click)="openPackCreate()">
                <lucide-angular [img]="PlusIcon" size="15"></lucide-angular>
                Nouveau pack
              </button>
            </div>
          </div>
          <div class="table-wrapper">
            <table class="data-table" *ngIf="packs().length > 0">
              <thead>
                <tr>
                  <th>Nom</th>
                  <th>Slug</th>
                  <th>Diagnostics</th>
                  <th>Ordre</th>
                  <th>Statut</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let p of packs()">
                  <td class="cell-bold">{{ p.name }}</td>
                  <td class="cell-muted">{{ p.slug }}</td>
                  <td class="cell-muted">{{ p.diagnosticTypeIds.length }} diagnostic(s)</td>
                  <td class="cell-muted">{{ p.sortOrder }}</td>
                  <td>
                    <span class="badge" [class]="p.isActive ? 'badge-accepted' : 'badge-draft'">
                      {{ p.isActive ? 'Actif' : 'Inactif' }}
                    </span>
                  </td>
                  <td>
                    <div class="actions">
                      <button class="action-btn" title="Modifier" (click)="openPackEdit(p)">
                        <lucide-angular [img]="EditIcon" size="14"></lucide-angular>
                      </button>
                      <button class="action-btn action-danger" title="Supprimer" (click)="deletePack(p)">
                        <lucide-angular [img]="TrashIcon" size="14"></lucide-angular>
                      </button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <div class="empty-state" *ngIf="packs().length === 0 && !loading()">
            <lucide-angular [img]="PackageIcon" size="32" color="#9ca3af"></lucide-angular>
            <p>Aucun pack configuré</p>
          </div>
        </div>
      </div>

      <!-- ========== DPE SEUL ========== -->
      <div *ngIf="activeTab() === 'dpe'">
        <div class="table-card">
          <div class="tab-section-header">
            <h3 class="tab-section-title">Tarifs DPE seul</h3>
            <p class="tab-section-sub">Prix par tranche de surface pour le DPE standalone. Cliquez sur un prix pour le modifier.</p>
          </div>
          <div class="table-wrapper">
            <table class="data-table" *ngIf="dpePrices().length > 0">
              <thead>
                <tr>
                  <th>Libellé</th>
                  <th>Surface min (m²)</th>
                  <th>Surface max (m²)</th>
                  <th>Prix TTC</th>
                  <th>Statut</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let p of dpePrices()">
                  <td class="cell-bold">{{ p.label }}</td>
                  <td class="cell-muted">{{ p.minAreaSqm }}</td>
                  <td class="cell-muted">{{ p.maxAreaSqm ?? '∞' }}</td>
                  <td>
                    <div
                      class="price-cell"
                      [class.editing]="editingCell() === 'dpe_' + p.id"
                      (click)="startDpePriceEdit(p)"
                    >
                      <span *ngIf="editingCell() !== 'dpe_' + p.id">{{ formatCents(p.priceCents) }}</span>
                      <div *ngIf="editingCell() === 'dpe_' + p.id" class="edit-value-row">
                        <input
                          [formControl]="editCellControl"
                          class="form-input inline-input"
                          type="number"
                          step="0.01"
                          min="0"
                          (keydown.enter)="saveDpePriceEdit(p)"
                          (keydown.escape)="cancelCellEdit()"
                          (click)="$event.stopPropagation()"
                        >
                        <button class="action-btn action-success" (click)="saveDpePriceEdit(p); $event.stopPropagation()">
                          <lucide-angular [img]="CheckIcon" size="14"></lucide-angular>
                        </button>
                        <button class="action-btn action-danger" (click)="cancelCellEdit(); $event.stopPropagation()">
                          <lucide-angular [img]="XIcon" size="14"></lucide-angular>
                        </button>
                      </div>
                    </div>
                  </td>
                  <td>
                    <span class="badge" [class]="p.isActive ? 'badge-accepted' : 'badge-draft'">
                      {{ p.isActive ? 'Actif' : 'Inactif' }}
                    </span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <div class="empty-state" *ngIf="dpePrices().length === 0 && !loading()">
            <lucide-angular [img]="ZapIcon" size="32" color="#9ca3af"></lucide-angular>
            <p>Aucun tarif DPE seul configuré</p>
          </div>
        </div>
      </div>

      <!-- ========== ASSAINISSEMENT SEUL ========== -->
      <div *ngIf="activeTab() === 'ass'">
        <div class="table-card">
          <div class="tab-section-header">
            <h3 class="tab-section-title">Tarifs Assainissement seul</h3>
            <p class="tab-section-sub">Prix par type de bien et tranche de surface. Cliquez sur un prix pour le modifier.</p>
          </div>
          <div class="table-wrapper">
            <table class="data-table" *ngIf="assPrices().length > 0">
              <thead>
                <tr>
                  <th>Libellé</th>
                  <th>Type de bien</th>
                  <th>Surface min (m²)</th>
                  <th>Surface max (m²)</th>
                  <th>Prix TTC</th>
                  <th>Statut</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let p of assPrices()">
                  <td class="cell-bold">{{ p.label }}</td>
                  <td class="cell-muted">{{ p.propertyAlias }}</td>
                  <td class="cell-muted">{{ p.minAreaSqm }}</td>
                  <td class="cell-muted">{{ p.maxAreaSqm ?? '∞' }}</td>
                  <td>
                    <div
                      class="price-cell"
                      [class.editing]="editingCell() === 'ass_' + p.id"
                      (click)="startAssPriceEdit(p)"
                    >
                      <span *ngIf="editingCell() !== 'ass_' + p.id">{{ formatCents(p.priceCents) }}</span>
                      <div *ngIf="editingCell() === 'ass_' + p.id" class="edit-value-row">
                        <input
                          [formControl]="editCellControl"
                          class="form-input inline-input"
                          type="number"
                          step="0.01"
                          min="0"
                          (keydown.enter)="saveAssPriceEdit(p)"
                          (keydown.escape)="cancelCellEdit()"
                          (click)="$event.stopPropagation()"
                        >
                        <button class="action-btn action-success" (click)="saveAssPriceEdit(p); $event.stopPropagation()">
                          <lucide-angular [img]="CheckIcon" size="14"></lucide-angular>
                        </button>
                        <button class="action-btn action-danger" (click)="cancelCellEdit(); $event.stopPropagation()">
                          <lucide-angular [img]="XIcon" size="14"></lucide-angular>
                        </button>
                      </div>
                    </div>
                  </td>
                  <td>
                    <span class="badge" [class]="p.isActive ? 'badge-accepted' : 'badge-draft'">
                      {{ p.isActive ? 'Actif' : 'Inactif' }}
                    </span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <div class="empty-state" *ngIf="assPrices().length === 0 && !loading()">
            <lucide-angular [img]="DropletsIcon" size="32" color="#9ca3af"></lucide-angular>
            <p>Aucun tarif assainissement configuré</p>
          </div>
        </div>
      </div>
    </div>

    <!-- ========== MODAL: Pack Create/Edit ========== -->
    <div class="modal-overlay" *ngIf="packModalOpen()" (click)="closePackModal()">
      <div class="modal-box modal-box-lg" (click)="$event.stopPropagation()">
        <div class="modal-header">
          <h3 class="modal-title">{{ editingPack() ? 'Modifier le pack' : 'Nouveau pack' }}</h3>
          <button class="modal-close" (click)="closePackModal()">
            <lucide-angular [img]="XIcon" size="18"></lucide-angular>
          </button>
        </div>
        <form [formGroup]="packForm" (ngSubmit)="savePack()" class="modal-body">
          <div class="form-grid">
            <div class="form-field">
              <label class="form-label">Nom <span class="required">*</span></label>
              <input formControlName="name" class="form-input" type="text" (input)="onPackNameInput()">
            </div>
            <div class="form-field">
              <label class="form-label">Slug <span class="required">*</span></label>
              <input formControlName="slug" class="form-input" type="text">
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
            <div class="form-field full-width">
              <label class="form-label">Diagnostics inclus</label>
              <div class="pack-diag-list">
                <div class="pack-diag-item" *ngFor="let d of diagnosticTypes()">
                  <input
                    type="checkbox"
                    [id]="'diag_' + d.id"
                    [checked]="selectedDiagIds.has(d.id)"
                    (change)="toggleDiagSelection(d.id)"
                  >
                  <label [for]="'diag_' + d.id">{{ d.name }}</label>
                  <span class="diag-code-badge">{{ d.slug }}</span>
                </div>
                <div *ngIf="diagnosticTypes().length === 0" class="cell-muted" style="padding: 8px; font-size: 13px;">
                  Chargement des diagnostics...
                </div>
              </div>
            </div>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn-secondary" (click)="closePackModal()">Annuler</button>
            <button type="submit" class="btn-primary" [disabled]="packForm.invalid || saving()">
              {{ saving() ? 'Enregistrement...' : (editingPack() ? 'Mettre à jour' : 'Créer') }}
            </button>
          </div>
        </form>
      </div>
    </div>
  `,
  styleUrl: './catalogue.component.scss'
})
export class CatalogueComponent implements OnInit, OnDestroy {
  private apiService = inject(ApiService)
  private destroy$ = new Subject<void>()

  GridIcon = Grid
  PackageIcon = Package
  ZapIcon = Zap
  DropletsIcon = Droplets
  EditIcon = Edit2
  CheckIcon = Check
  XIcon = X
  PlusIcon = Plus
  TrashIcon = Trash2
  ToggleLeftIcon = ToggleLeft
  ToggleRightIcon = ToggleRight
  ChevronDownIcon = ChevronDown

  // --- State ---
  activeTab = signal<CatalogueTab>('grid')
  loading = signal(false)
  saving = signal(false)

  diagnosticTypes = signal<DiagnosticTypeDto[]>([])
  areas = signal<AreaDto[]>([])
  propertyCategories = signal<PropertyCategoryDto[]>([])
  prices = signal<DiagnosticAreaPriceDto[]>([])
  packs = signal<PackDto[]>([])
  dpePrices = signal<DpeStandalonePriceDto[]>([])
  assPrices = signal<AssainissementStandalonePriceDto[]>([])

  // Inline editing
  editingCell = signal<string | null>(null)
  editCellControl = new FormControl('')

  // Pack modal
  packModalOpen = signal(false)
  editingPack = signal<PackDto | null>(null)
  selectedDiagIds = new Set<string>()
  packForm = new FormGroup({
    name: new FormControl('', Validators.required),
    slug: new FormControl('', Validators.required),
    sortOrder: new FormControl(0),
    isActive: new FormControl(true)
  })

  // --- Computed ---

  priceMap = computed<Map<string, number>>(() => {
    const map = new Map<string, number>()
    for (const p of this.prices()) {
      map.set(`${p.diagnosticTypeId}_${p.areaId}`, p.priceCents)
    }
    return map
  })

  priceIdMap = computed<Map<string, string>>(() => {
    const map = new Map<string, string>()
    for (const p of this.prices()) {
      map.set(`${p.diagnosticTypeId}_${p.areaId}`, p.id)
    }
    return map
  })

  // Only show diagnostic types that appear in the price table
  gridDiagnosticTypes = computed<DiagnosticTypeDto[]>(() => {
    const diagIdsInPrices = new Set(this.prices().map(p => p.diagnosticTypeId))
    return this.diagnosticTypes().filter(d => diagIdsInPrices.has(d.id))
  })

  // --- Lifecycle ---

  ngOnInit(): void {
    this.loadGridData()
  }

  ngOnDestroy(): void {
    this.destroy$.next()
    this.destroy$.complete()
  }

  // --- Tab management ---

  setTab(tab: CatalogueTab): void {
    this.activeTab.set(tab)
    this.cancelCellEdit()
    if (tab === 'grid') this.loadGridData()
    else if (tab === 'packs') this.loadPacksData()
    else if (tab === 'dpe') this.loadDpePrices()
    else if (tab === 'ass') this.loadAssPrices()
  }

  // --- Grid loading ---

  private loadGridData(): void {
    this.loading.set(true)
    forkJoin({
      types: this.apiService.get<DiagnosticTypeDto[]>('/diagnostics/types').pipe(catchError(() => of(null))),
      areas: this.apiService.get<AreaDto[]>('/catalogue/areas').pipe(catchError(() => of(null))),
      cats: this.apiService.get<PropertyCategoryDto[]>('/catalogue/property-categories').pipe(catchError(() => of(null))),
      prices: this.apiService.get<DiagnosticAreaPriceDto[]>('/catalogue/diagnostic-prices').pipe(catchError(() => of(null))),
    }).pipe(takeUntil(this.destroy$)).subscribe(({ types, areas, cats, prices }) => {
      this.loading.set(false)
      if (types?.success && types.data) this.diagnosticTypes.set(types.data)
      if (areas?.success && areas.data) this.areas.set(areas.data)
      if (cats?.success && cats.data) this.propertyCategories.set(cats.data)
      if (prices?.success && prices.data) this.prices.set(prices.data)
    })
  }

  // --- Packs loading ---

  private loadPacksData(): void {
    this.loading.set(true)
    forkJoin({
      packs: this.apiService.get<PackDto[]>('/catalogue/packs').pipe(catchError(() => of(null))),
      types: this.apiService.get<DiagnosticTypeDto[]>('/diagnostics/types').pipe(catchError(() => of(null))),
    }).pipe(takeUntil(this.destroy$)).subscribe(({ packs, types }) => {
      this.loading.set(false)
      if (packs?.success && packs.data) this.packs.set(packs.data)
      if (types?.success && types.data) this.diagnosticTypes.set(types.data)
    })
  }

  // --- DPE loading ---

  private loadDpePrices(): void {
    this.loading.set(true)
    this.apiService.get<DpeStandalonePriceDto[]>('/catalogue/dpe-prices').pipe(
      catchError(() => of(null)),
      takeUntil(this.destroy$)
    ).subscribe(res => {
      this.loading.set(false)
      if (res?.success && res.data) this.dpePrices.set(res.data)
    })
  }

  // --- Assainissement loading ---

  private loadAssPrices(): void {
    this.loading.set(true)
    this.apiService.get<AssainissementStandalonePriceDto[]>('/catalogue/assainissement-prices').pipe(
      catchError(() => of(null)),
      takeUntil(this.destroy$)
    ).subscribe(res => {
      this.loading.set(false)
      if (res?.success && res.data) this.assPrices.set(res.data)
    })
  }

  // --- Grid helpers ---

  areasForCategory(alias: string): AreaDto[] {
    return this.areas()
      .filter(a => a.propertyCategoryAlias === alias)
      .sort((a, b) => a.sortOrder - b.sortOrder)
  }

  getCellPrice(diagId: string, areaId: string): number | null {
    const val = this.priceMap().get(`${diagId}_${areaId}`)
    return val !== undefined ? val : null
  }

  formatCents(cents: number): string {
    return (cents / 100).toFixed(2) + ' €'
  }

  // --- Grid inline editing ---

  startCellEdit(diagId: string, areaId: string): void {
    const key = `${diagId}_${areaId}`
    const current = this.getCellPrice(diagId, areaId)
    this.editingCell.set(key)
    this.editCellControl.setValue(current !== null ? (current / 100).toFixed(2) : '')
  }

  cancelCellEdit(): void {
    this.editingCell.set(null)
    this.editCellControl.setValue('')
  }

  saveCellEdit(diagId: string, areaId: string): void {
    const val = parseFloat(this.editCellControl.value ?? '')
    if (isNaN(val) || val < 0) {
      this.cancelCellEdit()
      return
    }
    const priceCents = Math.round(val * 100)
    const priceId = this.priceIdMap().get(`${diagId}_${areaId}`)
    if (!priceId) {
      this.cancelCellEdit()
      return
    }
    this.cancelCellEdit()
    this.apiService.put<DiagnosticAreaPriceDto>(
      `/catalogue/diagnostic-prices/${priceId}`,
      { priceCents }
    ).pipe(
      catchError(() => of(null)),
      takeUntil(this.destroy$)
    ).subscribe(res => {
      if (res?.success && res.data) {
        this.prices.update(list => list.map(p => p.id === priceId ? res.data : p))
      }
    })
  }

  // --- DPE inline editing ---

  startDpePriceEdit(p: DpeStandalonePriceDto): void {
    this.editingCell.set(`dpe_${p.id}`)
    this.editCellControl.setValue((p.priceCents / 100).toFixed(2))
  }

  saveDpePriceEdit(p: DpeStandalonePriceDto): void {
    const val = parseFloat(this.editCellControl.value ?? '')
    if (isNaN(val) || val < 0) {
      this.cancelCellEdit()
      return
    }
    const priceCents = Math.round(val * 100)
    this.cancelCellEdit()
    this.apiService.put<DpeStandalonePriceDto>(
      `/catalogue/dpe-prices/${p.id}`,
      { ...p, priceCents }
    ).pipe(
      catchError(() => of(null)),
      takeUntil(this.destroy$)
    ).subscribe(res => {
      if (res?.success && res.data) {
        this.dpePrices.update(list => list.map(item => item.id === p.id ? res.data : item))
      }
    })
  }

  // --- Assainissement inline editing ---

  startAssPriceEdit(p: AssainissementStandalonePriceDto): void {
    this.editingCell.set(`ass_${p.id}`)
    this.editCellControl.setValue((p.priceCents / 100).toFixed(2))
  }

  saveAssPriceEdit(p: AssainissementStandalonePriceDto): void {
    const val = parseFloat(this.editCellControl.value ?? '')
    if (isNaN(val) || val < 0) {
      this.cancelCellEdit()
      return
    }
    const priceCents = Math.round(val * 100)
    this.cancelCellEdit()
    this.apiService.put<AssainissementStandalonePriceDto>(
      `/catalogue/assainissement-prices/${p.id}`,
      { ...p, priceCents }
    ).pipe(
      catchError(() => of(null)),
      takeUntil(this.destroy$)
    ).subscribe(res => {
      if (res?.success && res.data) {
        this.assPrices.update(list => list.map(item => item.id === p.id ? res.data : item))
      }
    })
  }

  // --- Pack modal ---

  openPackCreate(): void {
    this.editingPack.set(null)
    this.selectedDiagIds.clear()
    this.packForm.reset({ sortOrder: 0, isActive: true })
    this.packModalOpen.set(true)
  }

  openPackEdit(p: PackDto): void {
    this.editingPack.set(p)
    this.selectedDiagIds.clear()
    for (const id of p.diagnosticTypeIds) {
      this.selectedDiagIds.add(id)
    }
    this.packForm.setValue({
      name: p.name,
      slug: p.slug,
      sortOrder: p.sortOrder,
      isActive: p.isActive
    })
    this.packModalOpen.set(true)
  }

  closePackModal(): void {
    this.packModalOpen.set(false)
    this.editingPack.set(null)
    this.selectedDiagIds.clear()
  }

  onPackNameInput(): void {
    if (!this.editingPack()) {
      const name = this.packForm.get('name')?.value || ''
      this.packForm.get('slug')?.setValue(this.slugify(name), { emitEvent: false })
    }
  }

  toggleDiagSelection(id: string): void {
    if (this.selectedDiagIds.has(id)) {
      this.selectedDiagIds.delete(id)
    } else {
      this.selectedDiagIds.add(id)
    }
  }

  savePack(): void {
    if (this.packForm.invalid) return
    this.saving.set(true)
    const payload: Omit<PackDto, 'id' | 'createdAt'> = {
      name: this.packForm.value.name ?? '',
      slug: this.packForm.value.slug ?? '',
      sortOrder: this.packForm.value.sortOrder ?? 0,
      isActive: this.packForm.value.isActive ?? true,
      diagnosticTypeIds: Array.from(this.selectedDiagIds)
    }
    const existing = this.editingPack()
    const req$ = existing?.id
      ? this.apiService.put<PackDto>(`/catalogue/packs/${existing.id}`, payload)
      : this.apiService.post<PackDto>('/catalogue/packs', payload)

    req$.pipe(catchError(() => of(null)), takeUntil(this.destroy$)).subscribe(res => {
      this.saving.set(false)
      if (res?.success && res.data) {
        if (existing?.id) {
          this.packs.update(list => list.map(p => p.id === existing.id ? res.data : p))
        } else {
          this.packs.update(list => [...list, res.data])
        }
        this.closePackModal()
      }
    })
  }

  deletePack(p: PackDto): void {
    if (!confirm('Supprimer ce pack ?')) return
    this.apiService.delete<void>(`/catalogue/packs/${p.id}`).pipe(
      catchError(() => of(null)),
      takeUntil(this.destroy$)
    ).subscribe(res => {
      if (res?.success) {
        this.packs.update(list => list.filter(item => item.id !== p.id))
      }
    })
  }

  // --- Helpers ---

  private slugify(text: string): string {
    return text.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
      .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
  }
}

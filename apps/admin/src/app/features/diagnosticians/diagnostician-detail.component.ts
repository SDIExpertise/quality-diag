import { Component, inject, signal, OnInit } from '@angular/core'
import { CommonModule } from '@angular/common'
import { ActivatedRoute, RouterLink } from '@angular/router'
import { FormsModule } from '@angular/forms'
import { LucideAngularModule, ArrowLeft, Save, Plus, Trash2 } from 'lucide-angular'
import { ApiService } from '../../core/services/api.service'
import { DiagnosticianDto, AvailabilityRuleDto, BlockedSlotDto } from '../../core/models/api.models'
import { catchError, of } from 'rxjs'

const DAY_LABELS: Record<number, string> = {
  1: 'Lundi', 2: 'Mardi', 3: 'Mercredi', 4: 'Jeudi', 5: 'Vendredi', 6: 'Samedi', 7: 'Dimanche'
}

interface RuleForm {
  dayOfWeek: number
  startTime: string
  endTime: string
  slotDurationMinutes: number
}

interface BlockForm {
  date: string
  startTime: string
  endTime: string
  reason: string
  isFullDay: boolean
}

@Component({
  selector: 'app-diagnostician-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule, LucideAngularModule],
  template: `
    <div class="page">
      <a routerLink="/diagnosticians" class="back-link">
        <lucide-angular [img]="ArrowLeftIcon" size="16"></lucide-angular>
        Retour aux diagnostiqueurs
      </a>

      <div class="loading-bar" *ngIf="loading()"></div>
      <div class="error-msg" *ngIf="error()">{{ error() }}</div>

      <ng-container *ngIf="diag() as d">
        <!-- Main edit form -->
        <div class="detail-card">
          <h3 class="card-title">Informations</h3>
          <div class="form-grid">
            <div class="form-field">
              <label class="form-label">Nom complet</label>
              <input class="form-input" type="text" [(ngModel)]="editForm.fullName" />
            </div>
            <div class="form-field">
              <label class="form-label">Email</label>
              <input class="form-input" type="email" [(ngModel)]="editForm.email" />
            </div>
            <div class="form-field">
              <label class="form-label">Téléphone</label>
              <input class="form-input" type="tel" [(ngModel)]="editForm.phone" />
            </div>
            <div class="form-field">
              <label class="form-label">Certifications (séparées par virgule)</label>
              <input class="form-input" type="text" [(ngModel)]="editForm.certifications" />
            </div>
            <div class="form-field">
              <label class="form-label">Actif</label>
              <select class="form-select" [(ngModel)]="editForm.isActive">
                <option [ngValue]="true">Oui</option>
                <option [ngValue]="false">Non</option>
              </select>
            </div>
          </div>
          <div class="form-actions">
            <button class="btn-primary" [disabled]="savingInfo()" (click)="saveInfo()">
              <lucide-angular [img]="SaveIcon" size="16"></lucide-angular>
              Enregistrer
            </button>
            <span class="success-msg" *ngIf="infoSuccess()">Enregistré.</span>
            <span class="error-msg-inline" *ngIf="infoError()">{{ infoError() }}</span>
          </div>
        </div>

        <!-- Availability rules -->
        <div class="detail-card">
          <h3 class="card-title">Horaires de disponibilité</h3>
          <div class="table-wrapper" *ngIf="rules().length > 0">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Jour</th>
                  <th>Début</th>
                  <th>Fin</th>
                  <th>Durée créneau</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let rule of rules()">
                  <td>{{ dayLabel(rule.dayOfWeek) }}</td>
                  <td>{{ rule.startTime }}</td>
                  <td>{{ rule.endTime }}</td>
                  <td>{{ rule.slotDurationMinutes }} min</td>
                  <td>
                    <button class="action-btn action-danger" (click)="deleteRule(rule.id)" title="Supprimer">
                      <lucide-angular [img]="TrashIcon" size="15"></lucide-angular>
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <p class="empty-hint" *ngIf="rules().length === 0">Aucune règle de disponibilité.</p>

          <!-- Add rule form -->
          <div class="sub-form">
            <h4 class="sub-form-title">Ajouter une règle</h4>
            <div class="sub-form-grid">
              <div class="form-field">
                <label class="form-label">Jour</label>
                <select class="form-select" [(ngModel)]="ruleForm.dayOfWeek">
                  <option [value]="1">Lundi</option>
                  <option [value]="2">Mardi</option>
                  <option [value]="3">Mercredi</option>
                  <option [value]="4">Jeudi</option>
                  <option [value]="5">Vendredi</option>
                  <option [value]="6">Samedi</option>
                  <option [value]="7">Dimanche</option>
                </select>
              </div>
              <div class="form-field">
                <label class="form-label">Début</label>
                <input class="form-input" type="time" [(ngModel)]="ruleForm.startTime" />
              </div>
              <div class="form-field">
                <label class="form-label">Fin</label>
                <input class="form-input" type="time" [(ngModel)]="ruleForm.endTime" />
              </div>
              <div class="form-field">
                <label class="form-label">Durée (min)</label>
                <select class="form-select" [(ngModel)]="ruleForm.slotDurationMinutes">
                  <option [value]="60">60 min</option>
                  <option [value]="90">90 min</option>
                  <option [value]="120">120 min</option>
                  <option [value]="180">180 min</option>
                </select>
              </div>
            </div>
            <div class="form-actions">
              <button class="btn-primary" [disabled]="addingRule()" (click)="addRule()">
                <lucide-angular [img]="PlusIcon" size="16"></lucide-angular>
                Ajouter
              </button>
              <span class="error-msg-inline" *ngIf="ruleError()">{{ ruleError() }}</span>
            </div>
          </div>
        </div>

        <!-- Blocked slots -->
        <div class="detail-card">
          <h3 class="card-title">Blocages</h3>
          <div class="table-wrapper" *ngIf="blocks().length > 0">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Horaire</th>
                  <th>Motif</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let block of blocks()">
                  <td>{{ formatDate(block.date) }}</td>
                  <td>{{ block.isFullDay ? 'Journée entière' : (block.startTime + ' – ' + block.endTime) }}</td>
                  <td class="cell-muted">{{ block.reason || '-' }}</td>
                  <td>
                    <button class="action-btn action-danger" (click)="deleteBlock(block.id)" title="Supprimer">
                      <lucide-angular [img]="TrashIcon" size="15"></lucide-angular>
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <p class="empty-hint" *ngIf="blocks().length === 0">Aucun blocage enregistré.</p>

          <!-- Add block form -->
          <div class="sub-form">
            <h4 class="sub-form-title">Ajouter un blocage</h4>
            <div class="sub-form-grid">
              <div class="form-field">
                <label class="form-label">Date</label>
                <input class="form-input" type="date" [(ngModel)]="blockForm.date" />
              </div>
              <div class="form-field">
                <label class="form-label">Journée entière</label>
                <select class="form-select" [(ngModel)]="blockForm.isFullDay">
                  <option [ngValue]="true">Oui</option>
                  <option [ngValue]="false">Non</option>
                </select>
              </div>
              <ng-container *ngIf="!blockForm.isFullDay">
                <div class="form-field">
                  <label class="form-label">Début</label>
                  <input class="form-input" type="time" [(ngModel)]="blockForm.startTime" />
                </div>
                <div class="form-field">
                  <label class="form-label">Fin</label>
                  <input class="form-input" type="time" [(ngModel)]="blockForm.endTime" />
                </div>
              </ng-container>
              <div class="form-field">
                <label class="form-label">Motif</label>
                <input class="form-input" type="text" [(ngModel)]="blockForm.reason" placeholder="Congés, maladie..." />
              </div>
            </div>
            <div class="form-actions">
              <button class="btn-primary" [disabled]="addingBlock()" (click)="addBlock()">
                <lucide-angular [img]="PlusIcon" size="16"></lucide-angular>
                Ajouter
              </button>
              <span class="error-msg-inline" *ngIf="blockError()">{{ blockError() }}</span>
            </div>
          </div>
        </div>
      </ng-container>
    </div>
  `,
  styleUrl: './diagnostician-detail.component.scss'
})
export class DiagnosticianDetailComponent implements OnInit {
  private apiService = inject(ApiService)
  private route = inject(ActivatedRoute)

  ArrowLeftIcon = ArrowLeft
  SaveIcon = Save
  PlusIcon = Plus
  TrashIcon = Trash2

  loading = signal(false)
  error = signal<string | null>(null)
  diag = signal<DiagnosticianDto | null>(null)
  rules = signal<AvailabilityRuleDto[]>([])
  blocks = signal<BlockedSlotDto[]>([])

  editForm = { fullName: '', email: '', phone: '', certifications: '', isActive: true }
  ruleForm: RuleForm = { dayOfWeek: 1, startTime: '08:00', endTime: '18:00', slotDurationMinutes: 60 }
  blockForm: BlockForm = { date: '', startTime: '', endTime: '', reason: '', isFullDay: true }

  savingInfo = signal(false)
  infoSuccess = signal(false)
  infoError = signal<string | null>(null)

  addingRule = signal(false)
  ruleError = signal<string | null>(null)

  addingBlock = signal(false)
  blockError = signal<string | null>(null)

  private diagId = ''

  ngOnInit(): void {
    this.diagId = this.route.snapshot.paramMap.get('id') ?? ''
    this.loadDiag()
  }

  private loadDiag(): void {
    this.loading.set(true)
    this.error.set(null)

    this.apiService.get<DiagnosticianDto>(`/v1/admin/diagnosticians/${this.diagId}`).pipe(
      catchError(() => of({ success: false, data: null as unknown as DiagnosticianDto, message: '' }))
    ).subscribe(res => {
      this.loading.set(false)
      if (res.success && res.data) {
        this.diag.set(res.data)
        this.editForm = {
          fullName: res.data.fullName,
          email: res.data.email,
          phone: res.data.phone,
          certifications: res.data.certifications.join(', '),
          isActive: res.data.isActive,
        }
        const d = res.data as DiagnosticianDto & {
          availabilityRules?: AvailabilityRuleDto[]
          blockedSlots?: BlockedSlotDto[]
        }
        this.rules.set(d.availabilityRules ?? [])
        this.blocks.set(d.blockedSlots ?? [])
      } else {
        this.error.set('Impossible de charger le diagnostiqueur.')
      }
    })
  }

  saveInfo(): void {
    this.savingInfo.set(true)
    this.infoSuccess.set(false)
    this.infoError.set(null)

    const certifications = this.editForm.certifications
      ? this.editForm.certifications.split(',').map(c => c.trim()).filter(c => c.length > 0)
      : []

    const body = {
      fullName: this.editForm.fullName,
      email: this.editForm.email,
      phone: this.editForm.phone,
      certifications,
      isActive: this.editForm.isActive,
    }

    this.apiService.put<DiagnosticianDto>(`/v1/admin/diagnosticians/${this.diagId}`, body).pipe(
      catchError(() => of({ success: false, data: null as unknown as DiagnosticianDto, message: '' }))
    ).subscribe(res => {
      this.savingInfo.set(false)
      if (res.success && res.data) {
        this.diag.set(res.data)
        this.infoSuccess.set(true)
        setTimeout(() => this.infoSuccess.set(false), 3000)
      } else {
        this.infoError.set('Erreur lors de l\'enregistrement.')
      }
    })
  }

  addRule(): void {
    this.addingRule.set(true)
    this.ruleError.set(null)

    this.apiService.post<AvailabilityRuleDto>(`/v1/admin/diagnosticians/${this.diagId}/availability-rules`, this.ruleForm).pipe(
      catchError(() => of({ success: false, data: null as unknown as AvailabilityRuleDto, message: '' }))
    ).subscribe(res => {
      this.addingRule.set(false)
      if (res.success && res.data) {
        this.rules.update(list => [...list, res.data])
        this.ruleForm = { dayOfWeek: 1, startTime: '08:00', endTime: '18:00', slotDurationMinutes: 60 }
      } else {
        this.ruleError.set('Erreur lors de l\'ajout.')
      }
    })
  }

  deleteRule(ruleId: string): void {
    if (!confirm('Supprimer cette règle ?')) return

    this.apiService.delete(`/v1/admin/diagnosticians/${this.diagId}/availability-rules/${ruleId}`).pipe(
      catchError(() => of(null))
    ).subscribe(() => {
      this.rules.update(list => list.filter(r => r.id !== ruleId))
    })
  }

  addBlock(): void {
    if (!this.blockForm.date) {
      this.blockError.set('La date est obligatoire.')
      return
    }
    this.addingBlock.set(true)
    this.blockError.set(null)

    const body: Record<string, unknown> = {
      date: this.blockForm.date,
      isFullDay: this.blockForm.isFullDay,
      reason: this.blockForm.reason || undefined,
    }
    if (!this.blockForm.isFullDay) {
      body['startTime'] = this.blockForm.startTime
      body['endTime'] = this.blockForm.endTime
    }

    this.apiService.post<BlockedSlotDto>(`/v1/admin/diagnosticians/${this.diagId}/blocked-slots`, body).pipe(
      catchError(() => of({ success: false, data: null as unknown as BlockedSlotDto, message: '' }))
    ).subscribe(res => {
      this.addingBlock.set(false)
      if (res.success && res.data) {
        this.blocks.update(list => [...list, res.data])
        this.blockForm = { date: '', startTime: '', endTime: '', reason: '', isFullDay: true }
      } else {
        this.blockError.set('Erreur lors de l\'ajout.')
      }
    })
  }

  deleteBlock(slotId: string): void {
    if (!confirm('Supprimer ce blocage ?')) return

    this.apiService.delete(`/v1/admin/diagnosticians/${this.diagId}/blocked-slots/${slotId}`).pipe(
      catchError(() => of(null))
    ).subscribe(() => {
      this.blocks.update(list => list.filter(b => b.id !== slotId))
    })
  }

  dayLabel(day: number): string {
    return DAY_LABELS[day] ?? String(day)
  }

  formatDate(dateStr: string): string {
    if (!dateStr) return '-'
    try {
      return new Date(dateStr).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' })
    } catch { return '-' }
  }
}

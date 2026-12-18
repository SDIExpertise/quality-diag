import { Component, inject, signal, OnInit, OnDestroy } from '@angular/core'
import { CommonModule } from '@angular/common'
import { ReactiveFormsModule, FormControl, FormsModule } from '@angular/forms'
import { LucideAngularModule, Briefcase, ChevronLeft, ChevronRight, ChevronDown, ChevronUp, Save } from 'lucide-angular'
import { ApiService } from '../../core/services/api.service'
import { LeadDto, PageResponse } from '../../core/models/api.models'
import { catchError, of, Subject, takeUntil } from 'rxjs'

@Component({
  selector: 'app-leads-list',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule, LucideAngularModule],
  template: `
    <div class="page">
      <div class="page-header">
        <div>
          <h2 class="page-title">Leads Pro</h2>
          <p class="page-sub">Demandes de professionnels</p>
        </div>
      </div>

      <!-- Filters -->
      <div class="filters-bar">
        <select [formControl]="statusFilter" class="filter-select">
          <option value="">Tous les statuts</option>
          <option value="NEW">Nouveau</option>
          <option value="CONTACTED">Contacté</option>
          <option value="QUALIFIED">Qualifié</option>
          <option value="LOST">Perdu</option>
        </select>
      </div>

      <div class="loading-bar" *ngIf="loading()"></div>
      <div class="error-msg" *ngIf="error()">{{ error() }}</div>

      <!-- Table -->
      <div class="table-card">
        <div class="table-wrapper">
          <table class="data-table">
            <thead>
              <tr>
                <th>Nom</th>
                <th>Société</th>
                <th>Email</th>
                <th>Téléphone</th>
                <th>Message</th>
                <th>Statut</th>
                <th>Date</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              <ng-container *ngFor="let lead of leads()">
                <tr class="clickable-row" (click)="toggleExpand(lead.id)">
                  <td class="cell-bold">{{ lead.contactName }}</td>
                  <td class="cell-muted">{{ lead.companyName || '-' }}</td>
                  <td class="cell-muted">{{ lead.email }}</td>
                  <td>{{ lead.phone || '-' }}</td>
                  <td class="cell-muted">{{ truncate(lead.message, 80) }}</td>
                  <td>
                    <span class="badge" [class]="leadBadgeClass(lead.status)">
                      {{ leadStatusLabel(lead.status) }}
                    </span>
                  </td>
                  <td class="cell-nowrap">{{ formatDate(lead.createdAt) }}</td>
                  <td>
                    <lucide-angular
                      [img]="expandedLeadId() === lead.id ? ChevUpIcon : ChevDownIcon"
                      size="16"
                      color="#64748b"
                    ></lucide-angular>
                  </td>
                </tr>
                <!-- Expanded row -->
                <tr *ngIf="expandedLeadId() === lead.id" class="expand-row">
                  <td colspan="8">
                    <div class="expand-panel">
                      <div class="expand-left">
                        <p class="expand-label">Message complet</p>
                        <p class="expand-message">{{ lead.message || 'Aucun message.' }}</p>
                      </div>
                      <div class="expand-right">
                        <div class="form-field">
                          <label class="form-label">Statut</label>
                          <select class="form-select" [(ngModel)]="editStatus">
                            <option value="NEW">Nouveau</option>
                            <option value="CONTACTED">Contacté</option>
                            <option value="QUALIFIED">Qualifié</option>
                            <option value="LOST">Perdu</option>
                          </select>
                        </div>
                        <div class="form-field">
                          <label class="form-label">Notes</label>
                          <textarea class="form-textarea" rows="3" [(ngModel)]="editNotes"></textarea>
                        </div>
                        <div class="expand-actions">
                          <button class="btn-primary" [disabled]="savingLead()" (click)="saveLead(lead.id); $event.stopPropagation()">
                            <lucide-angular [img]="SaveIcon" size="16"></lucide-angular>
                            Enregistrer
                          </button>
                          <span class="success-msg" *ngIf="saveSuccess()">Enregistré.</span>
                          <span class="error-msg-inline" *ngIf="saveError()">{{ saveError() }}</span>
                        </div>
                      </div>
                    </div>
                  </td>
                </tr>
              </ng-container>

              <tr *ngIf="leads().length === 0 && !loading()">
                <td colspan="8" class="empty-row">
                  <div class="empty-state">
                    <lucide-angular [img]="BriefcaseIcon" size="32" color="#9ca3af"></lucide-angular>
                    <p>Aucun lead trouvé</p>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Pagination -->
        <div class="pagination" *ngIf="totalPages() > 1">
          <button class="page-btn" [disabled]="currentPage() === 0" (click)="prevPage()">
            <lucide-angular [img]="ChevLeftIcon" size="16"></lucide-angular>
          </button>
          <span class="page-info">Page {{ currentPage() + 1 }} / {{ totalPages() }}</span>
          <button class="page-btn" [disabled]="currentPage() >= totalPages() - 1" (click)="nextPage()">
            <lucide-angular [img]="ChevRightIcon" size="16"></lucide-angular>
          </button>
        </div>
      </div>
    </div>
  `,
  styleUrl: './leads-list.component.scss'
})
export class LeadsListComponent implements OnInit, OnDestroy {
  private apiService = inject(ApiService)
  private destroy$ = new Subject<void>()

  BriefcaseIcon = Briefcase
  ChevLeftIcon = ChevronLeft
  ChevRightIcon = ChevronRight
  ChevDownIcon = ChevronDown
  ChevUpIcon = ChevronUp
  SaveIcon = Save

  loading = signal(false)
  error = signal<string | null>(null)
  leads = signal<LeadDto[]>([])
  currentPage = signal(0)
  totalPages = signal(0)
  pageSize = 20

  statusFilter = new FormControl('')

  expandedLeadId = signal<string | null>(null)
  editStatus = ''
  editNotes = ''

  savingLead = signal(false)
  saveSuccess = signal(false)
  saveError = signal<string | null>(null)

  ngOnInit(): void {
    this.loadLeads()

    this.statusFilter.valueChanges.pipe(takeUntil(this.destroy$)).subscribe(() => {
      this.currentPage.set(0)
      this.loadLeads()
    })
  }

  ngOnDestroy(): void {
    this.destroy$.next()
    this.destroy$.complete()
  }

  private loadLeads(): void {
    this.loading.set(true)
    this.error.set(null)

    const params: Record<string, string> = {
      page: String(this.currentPage()),
      size: String(this.pageSize),
    }
    if (this.statusFilter.value) params['status'] = this.statusFilter.value

    this.apiService.get<PageResponse<LeadDto>>('/v1/admin/leads', params).pipe(
      catchError(() => of({ success: false, data: null as unknown as PageResponse<LeadDto>, message: '' }))
    ).subscribe(res => {
      this.loading.set(false)
      if (res.success && res.data) {
        this.leads.set(res.data.content ?? [])
        this.totalPages.set(res.data.totalPages ?? 0)
      } else {
        this.leads.set([])
        if (!res.success) this.error.set('Impossible de charger les leads.')
      }
    })
  }

  prevPage(): void {
    if (this.currentPage() > 0) {
      this.currentPage.update(p => p - 1)
      this.loadLeads()
    }
  }

  nextPage(): void {
    if (this.currentPage() < this.totalPages() - 1) {
      this.currentPage.update(p => p + 1)
      this.loadLeads()
    }
  }

  toggleExpand(leadId: string): void {
    if (this.expandedLeadId() === leadId) {
      this.expandedLeadId.set(null)
      return
    }
    const lead = this.leads().find(l => l.id === leadId)
    if (lead) {
      this.editStatus = lead.status
      this.editNotes = lead.notes ?? ''
    }
    this.expandedLeadId.set(leadId)
    this.saveSuccess.set(false)
    this.saveError.set(null)
  }

  saveLead(leadId: string): void {
    this.savingLead.set(true)
    this.saveSuccess.set(false)
    this.saveError.set(null)

    this.apiService.patch<LeadDto>(`/v1/admin/leads/${leadId}`, { status: this.editStatus, notes: this.editNotes }).pipe(
      catchError(() => of({ success: false, data: null as unknown as LeadDto, message: '' }))
    ).subscribe(res => {
      this.savingLead.set(false)
      if (res.success && res.data) {
        this.leads.update(list => list.map(l => l.id === leadId ? res.data : l))
        this.saveSuccess.set(true)
        setTimeout(() => this.saveSuccess.set(false), 3000)
      } else {
        this.saveError.set('Erreur lors de l\'enregistrement.')
      }
    })
  }

  truncate(text: string | undefined, maxLen: number): string {
    if (!text) return '-'
    return text.length > maxLen ? text.substring(0, maxLen) + '…' : text
  }

  leadBadgeClass(status: string): string {
    const map: Record<string, string> = {
      NEW: 'badge-new',
      CONTACTED: 'badge-contacted',
      QUALIFIED: 'badge-confirmed',
      LOST: 'badge-lost',
    }
    return map[status] ?? 'badge-pending'
  }

  leadStatusLabel(status: string): string {
    const map: Record<string, string> = {
      NEW: 'Nouveau',
      CONTACTED: 'Contacté',
      QUALIFIED: 'Qualifié',
      LOST: 'Perdu',
    }
    return map[status] ?? status
  }

  formatDate(dateStr: string): string {
    if (!dateStr) return '-'
    try {
      return new Date(dateStr).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' })
    } catch { return '-' }
  }
}

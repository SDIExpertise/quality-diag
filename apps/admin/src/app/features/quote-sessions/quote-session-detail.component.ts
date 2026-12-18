import { Component, inject, signal, OnInit } from '@angular/core'
import { CommonModule } from '@angular/common'
import { ActivatedRoute, RouterLink } from '@angular/router'
import { LucideAngularModule, ArrowLeft, FileQuestion } from 'lucide-angular'
import { ApiService } from '../../core/services/api.service'
import { QuoteSessionAdminDto } from '../../core/models/api.models'
import { catchError, of } from 'rxjs'

@Component({
  selector: 'app-quote-session-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, LucideAngularModule],
  template: `
    <div class="page">
      <a routerLink="/quote-sessions" class="back-link">
        <lucide-angular [img]="ArrowLeftIcon" size="16"></lucide-angular>
        Retour aux demandes
      </a>

      <div class="loading-bar" *ngIf="loading()"></div>
      <div class="error-msg" *ngIf="error()">{{ error() }}</div>

      <ng-container *ngIf="session() as s">
        <div class="page-header">
          <div>
            <h2 class="page-title">Session {{ shortId(s.id) }}</h2>
            <p class="page-sub">{{ s.projectType }} — créée le {{ formatDate(s.createdAt) }}</p>
          </div>
          <span class="badge" [class]="sessionBadgeClass(s.status)">{{ sessionStatusLabel(s.status) }}</span>
        </div>

        <div class="detail-grid">
          <!-- Infos générales -->
          <div class="detail-card">
            <h3 class="card-title">Informations générales</h3>
            <div class="info-list">
              <div class="info-row">
                <span class="info-label">ID complet</span>
                <span class="info-val" style="font-family: monospace; font-size: 12px">{{ s.id }}</span>
              </div>
              <div class="info-row">
                <span class="info-label">Token public</span>
                <span class="info-val" style="font-family: monospace; font-size: 12px">{{ s.publicToken }}</span>
              </div>
              <div class="info-row">
                <span class="info-label">Type de projet</span>
                <span class="info-val">{{ s.projectType }}</span>
              </div>
              <div class="info-row">
                <span class="info-label">Statut</span>
                <span class="badge" [class]="sessionBadgeClass(s.status)">{{ sessionStatusLabel(s.status) }}</span>
              </div>
              <div class="info-row">
                <span class="info-label">Étape courante</span>
                <span class="info-val">{{ s.currentStep || '-' }}</span>
              </div>
              <div class="info-row">
                <span class="info-label">Commune ID</span>
                <span class="info-val">{{ s.communeId || '-' }}</span>
              </div>
              <div class="info-row">
                <span class="info-label">Expire le</span>
                <span class="info-val">{{ s.expiresAt ? formatDate(s.expiresAt) : '-' }}</span>
              </div>
              <div class="info-row">
                <span class="info-label">Créée le</span>
                <span class="info-val">{{ formatDate(s.createdAt) }}</span>
              </div>
            </div>
          </div>

          <!-- Diagnostics sélectionnés -->
          <div class="detail-card">
            <h3 class="card-title">Diagnostics sélectionnés</h3>
            <div class="diag-chips" *ngIf="s.selectedDiagSlugs && s.selectedDiagSlugs.length > 0">
              <span class="diag-chip" *ngFor="let slug of s.selectedDiagSlugs">{{ slug }}</span>
            </div>
            <p class="cell-muted" *ngIf="!s.selectedDiagSlugs || s.selectedDiagSlugs.length === 0">Aucun diagnostic sélectionné.</p>

            <!-- Estimate total if available -->
            <ng-container *ngIf="s.estimateSnapshot">
              <div style="margin-top: 16px; padding-top: 16px; border-top: 1px solid #f3f4f6;">
                <h4 style="font-size: 14px; font-weight: 600; margin: 0 0 8px; color: #263445">Estimation</h4>
                <p class="cell-muted" style="font-size: 13px;">Total : {{ estimateTotal(s.estimateSnapshot) }}</p>
              </div>
            </ng-container>
          </div>

          <!-- Contact Details -->
          <div class="detail-card" *ngIf="s.contactDetails && objectKeys(s.contactDetails).length > 0">
            <h3 class="card-title">Coordonnées</h3>
            <table class="def-table">
              <tbody>
                <tr *ngFor="let key of objectKeys(s.contactDetails)">
                  <td>{{ key }}</td>
                  <td>{{ stringify(s.contactDetails[key]) }}</td>
                </tr>
              </tbody>
            </table>
          </div>

          <!-- Property Details -->
          <div class="detail-card" *ngIf="s.propertyDetails && objectKeys(s.propertyDetails).length > 0">
            <h3 class="card-title">Détails du bien</h3>
            <table class="def-table">
              <tbody>
                <tr *ngFor="let key of objectKeys(s.propertyDetails)">
                  <td>{{ key }}</td>
                  <td>{{ stringify(s.propertyDetails[key]) }}</td>
                </tr>
              </tbody>
            </table>
          </div>

          <!-- Estimate snapshot raw -->
          <div class="detail-card full-width" *ngIf="s.estimateSnapshot">
            <h3 class="card-title">Snapshot devis (JSON)</h3>
            <pre class="json-block">{{ prettyJson(s.estimateSnapshot) }}</pre>
          </div>
        </div>
      </ng-container>
    </div>
  `,
  styleUrl: './quote-session-detail.component.scss'
})
export class QuoteSessionDetailComponent implements OnInit {
  private apiService = inject(ApiService)
  private route = inject(ActivatedRoute)

  ArrowLeftIcon = ArrowLeft
  FileQuestionIcon = FileQuestion

  loading = signal(false)
  error = signal<string | null>(null)
  session = signal<QuoteSessionAdminDto | null>(null)

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id') ?? ''
    this.loadSession(id)
  }

  private loadSession(id: string): void {
    this.loading.set(true)
    this.error.set(null)

    this.apiService.get<QuoteSessionAdminDto>(`/v1/admin/quote-sessions/${id}`).pipe(
      catchError(() => of({ success: false, data: null as unknown as QuoteSessionAdminDto, message: '' }))
    ).subscribe(res => {
      this.loading.set(false)
      if (res.success && res.data) {
        this.session.set(res.data)
      } else {
        this.error.set('Impossible de charger la session.')
      }
    })
  }

  shortId(id: string): string {
    return id.substring(0, 8)
  }

  sessionBadgeClass(status: string): string {
    const map: Record<string, string> = {
      IN_PROGRESS: 'badge-in_progress',
      QUALIFIED: 'badge-sent',
      CONVERTED: 'badge-confirmed',
      EXPIRED: 'badge-lost',
    }
    return map[status] ?? 'badge-pending'
  }

  sessionStatusLabel(status: string): string {
    const map: Record<string, string> = {
      IN_PROGRESS: 'En cours',
      QUALIFIED: 'Qualifié',
      CONVERTED: 'Converti',
      EXPIRED: 'Expiré',
    }
    return map[status] ?? status
  }

  objectKeys(obj: Record<string, unknown>): string[] {
    return Object.keys(obj)
  }

  stringify(val: unknown): string {
    if (val === null || val === undefined) return '-'
    if (typeof val === 'object') return JSON.stringify(val)
    return String(val)
  }

  prettyJson(obj: Record<string, unknown>): string {
    return JSON.stringify(obj, null, 2)
  }

  estimateTotal(snapshot: Record<string, unknown>): string {
    const total = snapshot['total'] ?? snapshot['totalEurCents'] ?? snapshot['totalCents']
    if (typeof total === 'number') {
      const divisor = 'totalEurCents' in snapshot || 'totalCents' in snapshot ? 100 : 1
      return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format((total as number) / divisor)
    }
    return '-'
  }

  formatDate(dateStr: string): string {
    if (!dateStr) return '-'
    try {
      return new Date(dateStr).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' })
    } catch { return '-' }
  }
}

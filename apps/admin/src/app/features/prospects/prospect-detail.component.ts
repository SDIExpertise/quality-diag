import { Component, inject, signal, OnInit } from '@angular/core'
import { CommonModule } from '@angular/common'
import { RouterLink, ActivatedRoute } from '@angular/router'
import { ReactiveFormsModule, FormControl, Validators } from '@angular/forms'
import { LucideAngularModule, ArrowLeft, Edit, UserCheck, MessageSquare, Clock } from 'lucide-angular'
import { ApiService } from '../../core/services/api.service'
import { ProspectDto } from '../../core/models/api.models'
import { catchError, of } from 'rxjs'

@Component({
  selector: 'app-prospect-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, ReactiveFormsModule, LucideAngularModule],
  template: `
    <div class="page">
      <div class="page-header">
        <div class="header-left">
          <a routerLink="/prospects" class="back-link">
            <lucide-angular [img]="ArrowLeftIcon" size="16"></lucide-angular>
            Retour aux prospects
          </a>
          <div class="title-row" *ngIf="prospect()">
            <h2 class="page-title">{{ prospect()!.firstName }} {{ prospect()!.lastName }}</h2>
            <span class="badge" [class]="'badge-' + prospect()!.status.toLowerCase()">
              {{ statusLabel(prospect()!.status) }}
            </span>
          </div>
        </div>
        <div class="header-actions" *ngIf="prospect()">
          <a [routerLink]="'/prospects/' + prospect()!.id + '/edit'" class="btn-secondary">
            <lucide-angular [img]="EditIcon" size="16"></lucide-angular>
            Modifier
          </a>
          <button class="btn-primary" (click)="convertToCustomer()">
            <lucide-angular [img]="UserCheckIcon" size="16"></lucide-angular>
            Convertir en client
          </button>
        </div>
      </div>

      <div class="loading-bar" *ngIf="loading()"></div>

      <div class="detail-grid" *ngIf="prospect() && !loading()">
        <!-- Info card -->
        <div class="info-card">
          <h3 class="card-title">Informations</h3>
          <div class="info-grid">
            <div class="info-item">
              <div class="info-label">Email</div>
              <div class="info-value">{{ prospect()!.email }}</div>
            </div>
            <div class="info-item">
              <div class="info-label">Téléphone</div>
              <div class="info-value">{{ prospect()!.phone || '-' }}</div>
            </div>
            <div class="info-item">
              <div class="info-label">Source</div>
              <div class="info-value">{{ prospect()!.source || '-' }}</div>
            </div>
            <div class="info-item">
              <div class="info-label">Assigné à</div>
              <div class="info-value">
                {{ prospect()!.assignedTo ? prospect()!.assignedTo!.firstName + ' ' + prospect()!.assignedTo!.lastName : 'Non assigné' }}
              </div>
            </div>
            <div class="info-item">
              <div class="info-label">Date de création</div>
              <div class="info-value">{{ formatDate(prospect()!.createdAt) }}</div>
            </div>
          </div>
        </div>

        <!-- Timeline / comments -->
        <div class="timeline-card">
          <h3 class="card-title">Historique</h3>
          <div class="empty-timeline" *ngIf="!loading()">
            <lucide-angular [img]="ClockIcon" size="28" color="#9ca3af"></lucide-angular>
            <p>Aucun événement enregistré</p>
          </div>

          <!-- Add comment -->
          <div class="add-comment">
            <h4 class="comment-title">
              <lucide-angular [img]="MessageIcon" size="16"></lucide-angular>
              Ajouter un commentaire
            </h4>
            <textarea [formControl]="commentControl" class="form-textarea" placeholder="Votre commentaire..."></textarea>
            <button class="btn-primary btn-sm" (click)="addComment()" [disabled]="!commentControl.value">
              Enregistrer
            </button>
          </div>
        </div>
      </div>
    </div>
  `,
  styleUrl: './prospect-detail.component.scss'
})
export class ProspectDetailComponent implements OnInit {
  private apiService = inject(ApiService)
  private route = inject(ActivatedRoute)

  ArrowLeftIcon = ArrowLeft
  EditIcon = Edit
  UserCheckIcon = UserCheck
  MessageIcon = MessageSquare
  ClockIcon = Clock

  loading = signal(false)
  prospect = signal<ProspectDto | null>(null)
  commentControl = new FormControl('')

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id')
    if (id) this.loadProspect(id)
  }

  private loadProspect(id: string): void {
    this.loading.set(true)
    this.apiService.get<ProspectDto>(`/prospects/${id}`).pipe(
      catchError(() => of(null))
    ).subscribe(res => {
      this.loading.set(false)
      if (res?.success) this.prospect.set(res.data)
    })
  }

  convertToCustomer(): void {
    const p = this.prospect()
    if (!p) return
    if (!confirm('Convertir ce prospect en client ?')) return

    this.apiService.post(`/prospects/${p.id}/convert`, {}).pipe(
      catchError(() => of(null))
    ).subscribe()
  }

  addComment(): void {
    // POST comment to API (placeholder)
    this.commentControl.reset()
  }

  statusLabel(status: string): string {
    const map: Record<string, string> = {
      NEW: 'Nouveau', CONTACTED: 'Contacté', CONVERTED: 'Converti', LOST: 'Perdu'
    }
    return map[status] ?? status
  }

  formatDate(dateStr: string): string {
    if (!dateStr) return '-'
    try {
      return new Date(dateStr).toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' })
    } catch { return '-' }
  }
}

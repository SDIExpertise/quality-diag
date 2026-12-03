import { Component, inject, signal, computed, OnInit } from '@angular/core'
import { CommonModule } from '@angular/common'
import { LucideAngularModule, Bell, Check } from 'lucide-angular'
import { ApiService } from '../../core/services/api.service'
import { NotificationDto, PageResponse } from '../../core/models/api.models'
import { catchError, of } from 'rxjs'

@Component({
  selector: 'app-notifications',
  standalone: true,
  imports: [CommonModule, LucideAngularModule],
  template: `
    <div class="page">
      <div class="page-header">
        <div>
          <h2 class="page-title">Notifications</h2>
          <p class="page-sub">Centre de notifications</p>
        </div>
        <button class="btn-secondary" (click)="markAllRead()" *ngIf="hasUnread()">
          <lucide-angular [img]="CheckIcon" size="16"></lucide-angular>
          Tout marquer comme lu
        </button>
      </div>

      <div class="loading-bar" *ngIf="loading()"></div>

      <div class="notif-list">
        <div
          *ngFor="let n of notifications()"
          class="notif-card"
          [class.unread]="!n.isRead"
          (click)="markRead(n)"
        >
          <div class="notif-icon">
            <lucide-angular [img]="BellIcon" size="18" [color]="n.isRead ? '#9ca3af' : '#1769AA'"></lucide-angular>
          </div>
          <div class="notif-body">
            <div class="notif-title">{{ n.title }}</div>
            <div class="notif-text">{{ n.body }}</div>
            <div class="notif-date">{{ formatDate(n.createdAt) }}</div>
          </div>
          <div class="notif-dot" *ngIf="!n.isRead"></div>
        </div>

        <div class="empty-state" *ngIf="notifications().length === 0 && !loading()">
          <lucide-angular [img]="BellIcon" size="32" color="#9ca3af"></lucide-angular>
          <p>Aucune notification</p>
        </div>
      </div>
    </div>
  `,
  styleUrl: './notifications.component.scss'
})
export class NotificationsComponent implements OnInit {
  private apiService = inject(ApiService)

  BellIcon = Bell
  CheckIcon = Check

  loading = signal(false)
  notifications = signal<NotificationDto[]>([])
  hasUnread = computed(() => this.notifications().some(n => !n.isRead))

  ngOnInit(): void {
    this.loading.set(true)
    this.apiService.get<PageResponse<NotificationDto>>('/notifications', { size: '50' }).pipe(
      catchError(() => of(null))
    ).subscribe(res => {
      this.loading.set(false)
      if (res?.success) this.notifications.set((res.data as any)?.content ?? [])
    })
  }

  markRead(n: NotificationDto): void {
    if (n.isRead) return
    this.apiService.patch(`/notifications/${n.id}/read`).pipe(catchError(() => of(null))).subscribe()
    this.notifications.update(list => list.map(item => item.id === n.id ? { ...item, isRead: true } : item))
  }

  markAllRead(): void {
    this.apiService.post('/notifications/read-all', {}).pipe(catchError(() => of(null))).subscribe()
    this.notifications.update(list => list.map(n => ({ ...n, isRead: true })))
  }

  formatDate(d: string): string {
    if (!d) return ''
    try { return new Date(d).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) }
    catch { return '' }
  }
}

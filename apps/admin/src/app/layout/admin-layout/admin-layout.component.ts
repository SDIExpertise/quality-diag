import { Component, inject, signal, computed, HostListener } from '@angular/core'
import { Router, RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router'
import { CommonModule } from '@angular/common'
import { LucideAngularModule, LayoutDashboard, Users, Building2, FileText, Calendar, Wrench, FileCheck, CreditCard, Bell, Settings, Menu, X, ChevronDown, LogOut, User, Briefcase, Home, HelpCircle, Newspaper, AlertCircle, Star, MapPin, CalendarCheck, HardHat, BriefcaseBusiness, FileQuestion, Tag } from 'lucide-angular'
import { AuthService } from '../../core/services/auth.service'

interface NavItem {
  label: string
  icon: any
  route?: string
  badge?: number
  roles?: string[]
}

interface NavSection {
  title: string
  items: NavItem[]
}

@Component({
  selector: 'app-admin-layout',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive, LucideAngularModule],
  template: `
    <div class="layout" [class.sidebar-collapsed]="sidebarCollapsed()">
      <!-- Sidebar -->
      <aside class="sidebar">
        <div class="sidebar-header">
          <div class="logo">
            <span class="logo-icon">QD</span>
            <span class="logo-text" *ngIf="!sidebarCollapsed()">Quality'Diag</span>
          </div>
          <button class="sidebar-toggle" (click)="toggleSidebar()">
            <lucide-angular [img]="sidebarCollapsed() ? MenuIcon : XIcon" size="20" color="white"></lucide-angular>
          </button>
        </div>

        <nav class="sidebar-nav">
          <ng-container *ngFor="let section of navSections">
            <div class="nav-section" *ngIf="isSectionVisible(section)">
              <div class="nav-section-title" *ngIf="!sidebarCollapsed()">{{ section.title }}</div>
              <ng-container *ngFor="let item of section.items">
                <a
                  *ngIf="isItemVisible(item)"
                  [routerLink]="item.route"
                  routerLinkActive="active"
                  [routerLinkActiveOptions]="{ exact: item.route === '/dashboard' }"
                  class="nav-item"
                  [title]="sidebarCollapsed() ? item.label : ''"
                >
                  <lucide-angular [img]="item.icon" size="18" class="nav-icon"></lucide-angular>
                  <span class="nav-label" *ngIf="!sidebarCollapsed()">{{ item.label }}</span>
                  <span class="nav-badge" *ngIf="item.badge && item.badge > 0 && !sidebarCollapsed()">{{ item.badge }}</span>
                </a>
              </ng-container>
            </div>
          </ng-container>
        </nav>
      </aside>

      <!-- Main content -->
      <div class="main-wrapper">
        <!-- Topbar -->
        <header class="topbar">
          <div class="topbar-left">
            <button class="mobile-toggle" (click)="toggleSidebar()">
              <lucide-angular [img]="MenuIcon" size="20"></lucide-angular>
            </button>
            <h1 class="page-title">{{ currentPageTitle() }}</h1>
          </div>
          <div class="topbar-right">
            <button class="topbar-btn" [routerLink]="'/notifications'" title="Notifications">
              <lucide-angular [img]="BellIcon" size="20"></lucide-angular>
              <span class="notif-dot" *ngIf="hasNotifications()"></span>
            </button>
            <div class="user-menu" (click)="toggleUserMenu()">
              <div class="user-avatar">
                {{ userInitials() }}
              </div>
              <span class="user-name" *ngIf="!isMobile()">{{ userName() }}</span>
              <lucide-angular [img]="ChevDownIcon" size="16"></lucide-angular>
              <div class="user-dropdown" *ngIf="userMenuOpen()">
                <div class="dropdown-header">
                  <div class="dropdown-name">{{ userName() }}</div>
                  <div class="dropdown-role">{{ userRole() }}</div>
                </div>
                <button class="dropdown-item" (click)="logout()">
                  <lucide-angular [img]="LogOutIcon" size="16"></lucide-angular>
                  Se déconnecter
                </button>
              </div>
            </div>
          </div>
        </header>

        <!-- Content -->
        <main class="content">
          <router-outlet></router-outlet>
        </main>
      </div>

      <!-- Mobile overlay -->
      <div class="mobile-overlay" *ngIf="!sidebarCollapsed() && isMobile()" (click)="toggleSidebar()"></div>
    </div>
  `,
  styleUrl: './admin-layout.component.scss'
})
export class AdminLayoutComponent {
  private authService = inject(AuthService)
  private router = inject(Router)

  MenuIcon = Menu
  XIcon = X
  BellIcon = Bell
  ChevDownIcon = ChevronDown
  LogOutIcon = LogOut
  TagIcon = Tag

  sidebarCollapsed = signal(false)
  userMenuOpen = signal(false)
  hasNotifications = signal(false)
  isMobile = signal(window.innerWidth < 768)

  @HostListener('window:resize')
  onResize() {
    this.isMobile.set(window.innerWidth < 768)
    if (window.innerWidth < 768) {
      this.sidebarCollapsed.set(true)
    }
  }

  navSections: NavSection[] = [
    {
      title: 'Vue d\'ensemble',
      items: [
        { label: 'Tableau de bord', icon: LayoutDashboard, route: '/dashboard' }
      ]
    },
    {
      title: 'CRM',
      items: [
        { label: 'Prospects', icon: Users, route: '/prospects' },
        { label: 'Clients', icon: Building2, route: '/customers' },
        { label: 'Biens', icon: Home, route: '/properties' },
      ]
    },
    {
      title: 'Commercial',
      items: [
        { label: 'Devis', icon: FileText, route: '/quotes' },
        { label: 'Factures', icon: CreditCard, route: '/invoices' },
      ]
    },
    {
      title: 'Tunnel de vente',
      items: [
        { label: 'Demandes devis', icon: FileQuestion, route: '/quote-sessions' },
        { label: 'Leads Pro', icon: BriefcaseBusiness, route: '/leads' },
      ]
    },
    {
      title: 'Catalogue',
      items: [
        { label: 'Tarifs & Packs', icon: Tag, route: '/catalogue' }
      ]
    },
    {
      title: 'Terrain',
      items: [
        { label: 'Réservations', icon: CalendarCheck, route: '/bookings' },
        { label: 'Diagnostiqueurs', icon: HardHat, route: '/diagnosticians' },
        { label: 'Rendez-vous', icon: Calendar, route: '/appointments' },
        { label: 'Interventions', icon: Wrench, route: '/interventions' },
        { label: 'Rapports', icon: FileCheck, route: '/reports' },
      ]
    },
    {
      title: 'Contenu',
      items: [
        { label: 'Pages', icon: FileText, route: '/pages' },
        { label: 'Articles', icon: Newspaper, route: '/articles' },
        { label: 'FAQ', icon: HelpCircle, route: '/faq' },
        { label: 'Témoignages', icon: Star, route: '/testimonials' },
        { label: 'Villes SEO', icon: MapPin, route: '/cities' },
      ]
    },
    {
      title: 'Admin',
      items: [
        { label: 'Utilisateurs', icon: User, route: '/users', roles: ['SUPER_ADMIN', 'ADMIN'] },
        { label: 'Paramètres', icon: Settings, route: '/settings', roles: ['SUPER_ADMIN', 'ADMIN'] },
      ]
    }
  ]

  currentPageTitle = computed(() => {
    const url = this.router.url
    const map: Record<string, string> = {
      '/dashboard': 'Tableau de bord',
      '/prospects': 'Prospects',
      '/customers': 'Clients',
      '/quotes': 'Devis',
      '/invoices': 'Factures',
      '/appointments': 'Rendez-vous',
      '/interventions': 'Interventions',
      '/notifications': 'Notifications',
      '/settings': 'Paramètres',
      '/pages': 'Pages du site',
      '/articles': 'Articles & Conseils',
      '/faq': 'FAQ',
      '/testimonials': 'Témoignages',
      '/cities': 'Villes SEO',
      '/bookings': 'Réservations',
      '/diagnosticians': 'Diagnostiqueurs',
      '/leads': 'Leads Professionnels',
      '/quote-sessions': 'Demandes de devis',
      '/catalogue': 'Catalogue & Tarifs',
    }
    for (const [path, title] of Object.entries(map)) {
      if (url.startsWith(path)) return title
    }
    return 'Quality\'Diag'
  })

  userInitials = computed(() => {
    const user = this.authService.getCurrentUser()
    if (!user) return 'QD'
    return `${user.firstName.charAt(0)}${user.lastName.charAt(0)}`.toUpperCase()
  })

  userName = computed(() => {
    const user = this.authService.getCurrentUser()
    if (!user) return ''
    return `${user.firstName} ${user.lastName}`
  })

  userRole = computed(() => {
    return this.authService.getCurrentUser()?.role ?? ''
  })

  isSectionVisible(section: NavSection): boolean {
    return section.items.some(item => this.isItemVisible(item))
  }

  isItemVisible(item: NavItem): boolean {
    if (!item.roles || item.roles.length === 0) return true
    const user = this.authService.getCurrentUser()
    if (!user) return false
    return item.roles.includes(user.role)
  }

  toggleSidebar(): void {
    this.sidebarCollapsed.update(v => !v)
  }

  toggleUserMenu(): void {
    this.userMenuOpen.update(v => !v)
  }

  logout(): void {
    this.authService.logout()
  }
}

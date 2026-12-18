import { Routes } from '@angular/router'
import { LoginComponent } from './features/auth/login/login.component'
import { AdminLayoutComponent } from './layout/admin-layout/admin-layout.component'
import { authGuard } from './core/guards/auth.guard'

export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  {
    path: '',
    component: AdminLayoutComponent,
    canActivate: [authGuard],
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      {
        path: 'dashboard',
        loadComponent: () => import('./features/dashboard/dashboard.component').then(m => m.DashboardComponent)
      },
      {
        path: 'prospects',
        loadComponent: () => import('./features/prospects/prospects-list.component').then(m => m.ProspectsListComponent)
      },
      {
        path: 'prospects/new',
        loadComponent: () => import('./features/prospects/prospect-form.component').then(m => m.ProspectFormComponent)
      },
      {
        path: 'prospects/:id',
        loadComponent: () => import('./features/prospects/prospect-detail.component').then(m => m.ProspectDetailComponent)
      },
      {
        path: 'prospects/:id/edit',
        loadComponent: () => import('./features/prospects/prospect-form.component').then(m => m.ProspectFormComponent)
      },
      {
        path: 'customers',
        loadComponent: () => import('./features/customers/customers-list.component').then(m => m.CustomersListComponent)
      },
      {
        path: 'customers/:id',
        loadComponent: () => import('./features/customers/customer-detail.component').then(m => m.CustomerDetailComponent)
      },
      {
        path: 'quotes',
        loadComponent: () => import('./features/quotes/quotes-list.component').then(m => m.QuotesListComponent)
      },
      {
        path: 'quotes/new',
        loadComponent: () => import('./features/quotes/quote-builder.component').then(m => m.QuoteBuilderComponent)
      },
      {
        path: 'quotes/:id',
        loadComponent: () => import('./features/quotes/quote-detail.component').then(m => m.QuoteDetailComponent)
      },
      {
        path: 'appointments',
        loadComponent: () => import('./features/appointments/appointments-calendar.component').then(m => m.AppointmentsCalendarComponent)
      },
      {
        path: 'appointments/new',
        loadComponent: () => import('./features/appointments/appointment-form.component').then(m => m.AppointmentFormComponent)
      },
      {
        path: 'appointments/:id',
        loadComponent: () => import('./features/appointments/appointment-form.component').then(m => m.AppointmentFormComponent)
      },
      {
        path: 'interventions',
        loadComponent: () => import('./features/interventions/interventions-list.component').then(m => m.InterventionsListComponent)
      },
      {
        path: 'invoices',
        loadComponent: () => import('./features/invoices/invoices-list.component').then(m => m.InvoicesListComponent)
      },
      {
        path: 'invoices/new',
        loadComponent: () => import('./features/invoices/invoice-form.component').then(m => m.InvoiceFormComponent)
      },
      {
        path: 'invoices/:id',
        loadComponent: () => import('./features/invoices/invoice-detail.component').then(m => m.InvoiceDetailComponent)
      },
      {
        path: 'notifications',
        loadComponent: () => import('./features/notifications/notifications.component').then(m => m.NotificationsComponent)
      },
      {
        path: 'settings',
        loadComponent: () => import('./features/settings/settings.component').then(m => m.SettingsComponent)
      },
      {
        path: 'pages',
        loadComponent: () => import('./features/cms/cms-pages-list.component').then(m => m.CmsPagesListComponent)
      },
      {
        path: 'articles',
        loadComponent: () => import('./features/cms/articles-list.component').then(m => m.ArticlesListComponent)
      },
      {
        path: 'faq',
        loadComponent: () => import('./features/cms/faq-list.component').then(m => m.FaqListComponent)
      },
      {
        path: 'testimonials',
        loadComponent: () => import('./features/cms/testimonials-list.component').then(m => m.TestimonialsListComponent)
      },
      {
        path: 'cities',
        loadComponent: () => import('./features/cms/cities-list.component').then(m => m.CitiesListComponent)
      },
      {
        path: 'bookings',
        loadComponent: () => import('./features/bookings/bookings-list.component').then(m => m.BookingsListComponent)
      },
      {
        path: 'bookings/:id',
        loadComponent: () => import('./features/bookings/booking-detail.component').then(m => m.BookingDetailComponent)
      },
      {
        path: 'diagnosticians',
        loadComponent: () => import('./features/diagnosticians/diagnosticians-list.component').then(m => m.DiagnosticiansListComponent)
      },
      {
        path: 'diagnosticians/:id',
        loadComponent: () => import('./features/diagnosticians/diagnostician-detail.component').then(m => m.DiagnosticianDetailComponent)
      },
      {
        path: 'leads',
        loadComponent: () => import('./features/leads/leads-list.component').then(m => m.LeadsListComponent)
      },
      {
        path: 'quote-sessions',
        loadComponent: () => import('./features/quote-sessions/quote-sessions-list.component').then(m => m.QuoteSessionsListComponent)
      },
      {
        path: 'quote-sessions/:id',
        loadComponent: () => import('./features/quote-sessions/quote-session-detail.component').then(m => m.QuoteSessionDetailComponent)
      },
      {
        path: 'catalogue',
        loadComponent: () => import('./features/catalogue/catalogue.component').then(m => m.CatalogueComponent)
      },
    ]
  },
  { path: '**', redirectTo: '' }
]

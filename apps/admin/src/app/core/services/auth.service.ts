import { Injectable, inject, signal, computed } from '@angular/core'
import { HttpClient } from '@angular/common/http'
import { Router } from '@angular/router'
import { tap, catchError } from 'rxjs/operators'
import { Observable, throwError } from 'rxjs'
import { environment } from '../../../environments/environment'
import { UserDto } from '../models/api.models'

interface LoginResponse {
  success: boolean
  data: {
    accessToken: string
    refreshToken: string
    user: UserDto
  }
  message: string
}

interface RefreshResponse {
  success: boolean
  data: {
    accessToken: string
    refreshToken: string
  }
  message: string
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly TOKEN_KEY = 'qd_access_token'
  private readonly REFRESH_KEY = 'qd_refresh_token'

  private http = inject(HttpClient)
  private router = inject(Router)

  private currentUser = signal<UserDto | null>(null)

  isLoggedIn = computed(() => this.currentUser() !== null)
  hasRole = (role: string) => computed(() => this.currentUser()?.role === role)

  constructor() {
    const token = this.getToken()
    if (token) {
      const stored = localStorage.getItem('qd_user')
      if (stored) {
        try {
          this.currentUser.set(JSON.parse(stored))
        } catch {
          this.clearTokens()
        }
      }
    }
  }

  login(email: string, password: string): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${environment.apiUrl}/auth/login`, { email, password }).pipe(
      tap(res => {
        if (res.success) {
          localStorage.setItem(this.TOKEN_KEY, res.data.accessToken)
          localStorage.setItem(this.REFRESH_KEY, res.data.refreshToken)
          localStorage.setItem('qd_user', JSON.stringify(res.data.user))
          this.currentUser.set(res.data.user)
        }
      }),
      catchError(err => throwError(() => err))
    )
  }

  logout(): void {
    this.clearTokens()
    this.currentUser.set(null)
    this.router.navigate(['/login'])
  }

  refreshToken(): Observable<RefreshResponse> {
    const refreshToken = localStorage.getItem(this.REFRESH_KEY)
    return this.http.post<RefreshResponse>(`${environment.apiUrl}/auth/refresh`, { refreshToken }).pipe(
      tap(res => {
        if (res.success) {
          localStorage.setItem(this.TOKEN_KEY, res.data.accessToken)
          localStorage.setItem(this.REFRESH_KEY, res.data.refreshToken)
        }
      }),
      catchError(err => {
        this.logout()
        return throwError(() => err)
      })
    )
  }

  getToken(): string | null {
    return localStorage.getItem(this.TOKEN_KEY)
  }

  getCurrentUser(): UserDto | null {
    return this.currentUser()
  }

  private clearTokens(): void {
    localStorage.removeItem(this.TOKEN_KEY)
    localStorage.removeItem(this.REFRESH_KEY)
    localStorage.removeItem('qd_user')
  }
}

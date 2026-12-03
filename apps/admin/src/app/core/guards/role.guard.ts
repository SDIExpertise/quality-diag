import { CanActivateFn, Router } from '@angular/router'
import { inject } from '@angular/core'
import { AuthService } from '../services/auth.service'

export const roleGuard: CanActivateFn = (route, _state) => {
  const authService = inject(AuthService)
  const router = inject(Router)

  const requiredRoles: string[] = route.data?.['roles'] ?? []
  const user = authService.getCurrentUser()

  if (!user) {
    return router.createUrlTree(['/login'])
  }

  if (requiredRoles.length === 0 || requiredRoles.includes(user.role)) {
    return true
  }

  return router.createUrlTree(['/dashboard'])
}

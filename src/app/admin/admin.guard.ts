import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AdminService } from './admin.service';

export const adminGuard: CanActivateFn = async () => {
  const admin = inject(AdminService);
  const router = inject(Router);
  if (!admin.configured) {
    return router.createUrlTree(['/admin/connexion'], { queryParams: { setup: 'required' } });
  }
  return (await admin.getSession()) !== null
    ? true
    : router.createUrlTree(['/admin/connexion']);
};

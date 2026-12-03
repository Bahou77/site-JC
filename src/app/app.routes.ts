import { Routes } from '@angular/router';
import { HomeComponent } from './pages/home.component';
import { ServicesComponent } from './pages/services.component';
import { ContactComponent } from './pages/contact.component';
import { PrivacyComponent } from './pages/privacy.component';
import { LegalComponent } from './pages/legal.component';
import { adminGuard } from './admin/admin.guard';

export const routes: Routes = [
  { path: '', component: HomeComponent, title: 'JCB Multiservices — Terrassement, agricole et travaux extérieurs à Agen' },
  { path: 'services', component: ServicesComponent, title: 'Tous nos services — JCB Multiservices à Agen' },
  { path: 'contact', component: ContactComponent, title: 'Devis et contact — JCB Multiservices à Agen' },
  { path: 'confidentialite', component: PrivacyComponent, title: 'Confidentialité — JCB Élagage Abattage Multiservices' },
  { path: 'mentions-legales', component: LegalComponent, title: 'Mentions légales — JCB Élagage Abattage Multiservices' },
  { path: 'admin/connexion', loadComponent: () => import('./admin/login.component').then((m) => m.AdminLoginComponent), title: 'Connexion — Back-office JCB' },
  { path: 'admin', loadComponent: () => import('./admin/admin.component').then((m) => m.AdminComponent), canActivate: [adminGuard], title: 'Back-office — JCB Multiservices' },
  { path: '**', redirectTo: '' }
];

import { Routes } from '@angular/router';
import { HomeComponent } from './pages/home.component';
import { ServicesComponent } from './pages/services.component';
import { ContactComponent } from './pages/contact.component';
import { PrivacyComponent } from './pages/privacy.component';
import { LegalComponent } from './pages/legal.component';

export const routes: Routes = [
  { path: '', component: HomeComponent, title: 'JCB Élagage Abattage Multiservices — Agen et alentours' },
  { path: 'services', component: ServicesComponent, title: 'Nos services — JCB Élagage Abattage Multiservices' },
  { path: 'contact', component: ContactComponent, title: 'Devis et contact — JCB Élagage Abattage Multiservices' },
  { path: 'confidentialite', component: PrivacyComponent, title: 'Confidentialité — JCB Élagage Abattage Multiservices' },
  { path: 'mentions-legales', component: LegalComponent, title: 'Mentions légales — JCB Élagage Abattage Multiservices' },
  { path: '**', redirectTo: '' }
];

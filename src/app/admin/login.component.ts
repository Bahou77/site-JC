import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AdminService } from './admin.service';

@Component({
  selector: 'app-admin-login',
  standalone: true,
  imports: [FormsModule],
  template: `
    <section class=\"admin-login\">
      <div class=\"admin-login-card\">
        <p class=\"admin-kicker\">JCB · Espace privé</p>
        <h1>Connexion</h1>
        @if (!admin.configured) {
          <p class=\"admin-alert\">Supabase n’est pas encore configuré. Renseignez les clés publiques dans <code>public/admin-config.js</code>, puis redéployez le site.</p>
        } @else {
          <form (ngSubmit)=\"login()\" #form=\"ngForm\">
            <label>Email<input type=\"email\" name=\"email\" autocomplete=\"username\" required [(ngModel)]=\"email\"></label>
            <label>Mot de passe<input type=\"password\" name=\"password\" autocomplete=\"current-password\" required [(ngModel)]=\"password\"></label>
            <button class=\"admin-primary\" type=\"submit\" [disabled]=\"form.invalid || loading\">{{ loading ? 'Connexion…' : 'Se connecter' }}</button>
            @if (error) { <p class=\"admin-error\" role=\"alert\">{{ error }}</p> }
          </form>
        }
        <a class=\"admin-back\" href=\"/\">← Retour au site</a>
      </div>
    </section>
  `
})
export class AdminLoginComponent {
  email = '';
  password = '';
  loading = false;
  error = '';

  constructor(readonly admin: AdminService, private readonly router: Router) {}

  async login(): Promise<void> {
    this.loading = true;
    this.error = '';
    try {
      await this.admin.signIn(this.email, this.password);
      await this.router.navigate(['/admin']);
    } catch {
      this.error = 'Email ou mot de passe incorrect.';
    } finally {
      this.loading = false;
    }
  }
}

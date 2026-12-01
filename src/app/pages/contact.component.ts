import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CONTACT, SERVICES } from '../data';

type FormStatus = 'idle' | 'submitting' | 'success' | 'error';

const EMPTY_REQUEST = { name: '', phone: '', email: '', town: '', service: '', details: '', consent: false, botField: '' };

@Component({
  selector: 'app-contact',
  standalone: true,
  imports: [FormsModule],
  template: `
    <section class="page-head">
      <div class="wrap">
        <p class="tag tag-dark">Devis et contact</p>
        <h1 class="big">Parlons de<br>votre chantier.</h1>
      </div>
    </section>

    <section class="contact">
      <div class="wrap contact-in">
        <aside class="contact-card">
          <p class="hero-card-label">Le plus rapide : appelez</p>
          <a class="hero-card-phone" [href]="c.phoneLink">{{ c.phoneDisplay }}</a>
          <hr>
          <ul>
            <li><span>Email</span><a [href]="'mailto:' + c.email">{{ c.email }}</a></li>
            <li><span>Zone</span>{{ c.zone }}</li>
          </ul>
        </aside>

        <form class="form" name="contact" method="POST" data-netlify="true" #f="ngForm" (ngSubmit)="submit()">
          <input type="hidden" name="form-name" value="contact">
          <p class="hp" aria-hidden="true">
            <label>Ne pas remplir <input type="text" name="bot-field" tabindex="-1" autocomplete="off" [(ngModel)]="request.botField"></label>
          </p>

          <div class="row">
            <label><span>Nom *</span><input type="text" name="name" autocomplete="name" required [(ngModel)]="request.name"></label>
            <label><span>Téléphone *</span><input type="tel" name="phone" autocomplete="tel" required [(ngModel)]="request.phone"></label>
          </div>
          <div class="row">
            <label><span>Email</span><input type="email" name="email" autocomplete="email" [(ngModel)]="request.email"></label>
            <label><span>Commune</span><input type="text" name="town" autocomplete="address-level2" [(ngModel)]="request.town"></label>
          </div>
          <label>
            <span>Type de travaux</span>
            <select name="service" [(ngModel)]="request.service">
              <option value="">Choisir…</option>
              @for (s of services; track s.id) {
                <option [value]="s.title">{{ s.title }}</option>
              }
              <option value="Autre">Autre</option>
            </select>
          </label>
          <label>
            <span>Votre projet *</span>
            <textarea name="details" rows="5" required placeholder="Nombre d’arbres, hauteur, accès, surface à traiter…" [(ngModel)]="request.details"></textarea>
          </label>
          <label class="consent">
            <input type="checkbox" name="consent" required [(ngModel)]="request.consent">
            <span>J’accepte que mes informations soient utilisées pour répondre à ma demande. *</span>
          </label>
          <p class="form-note">Les données envoyées servent uniquement au traitement de cette demande.</p>

          <button class="btn btn-dark" type="submit" [disabled]="f.invalid || status === 'submitting'">
            {{ status === 'submitting' ? 'Envoi en cours…' : 'Envoyer ma demande' }}
          </button>

          <p class="msg ok" role="status" [hidden]="status !== 'success'">Merci ! Votre demande est bien envoyée, nous vous recontactons dès que possible.</p>
          <p class="msg ko" role="alert" [hidden]="status !== 'error'">{{ errorMessage }}</p>
        </form>
      </div>
    </section>
  `
})
export class ContactComponent {
  readonly c = CONTACT;
  readonly services = SERVICES;
  request = { ...EMPTY_REQUEST };
  status: FormStatus = 'idle';
  errorMessage = '';

  async submit(): Promise<void> {
    if (this.status === 'submitting') {
      return;
    }

    if (['localhost', '127.0.0.1', '::1'].includes(window.location.hostname)) {
      this.errorMessage = 'Le formulaire sera actif après le déploiement du site sur Netlify.';
      this.status = 'error';
      return;
    }

    this.status = 'submitting';
    this.errorMessage = '';

    const body = new URLSearchParams({
      'form-name': 'contact',
      'bot-field': this.request.botField,
      name: this.request.name,
      phone: this.request.phone,
      email: this.request.email,
      town: this.request.town,
      service: this.request.service,
      details: this.request.details,
      consent: this.request.consent ? 'accepté' : ''
    });

    try {
      const response = await fetch('/netlify-forms/contact.html', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: body.toString()
      });

      if (!response.ok) {
        throw new Error(`Netlify Forms submission failed with status ${response.status}.`);
      }

      this.status = 'success';
      this.request = { ...EMPTY_REQUEST };
    } catch (error) {
      console.error('Unable to submit the contact form to Netlify Forms.', error);
      this.errorMessage = `Une erreur est survenue. Appelez-nous directement au ${CONTACT.phoneDisplay}.`;
      this.status = 'error';
    }
  }
}

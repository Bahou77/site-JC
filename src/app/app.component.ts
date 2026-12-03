import { Component } from '@angular/core';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { HostListener } from '@angular/core';
import { filter } from 'rxjs';
import { CONTACT } from './data';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <a class="skip" href="#contenu">Aller au contenu</a>

    @if (!isAdmin) {
    <header class="topbar" [class.is-stuck]="stuck">
      <div class="wrap topbar-in">
        <a class="logo" routerLink="/" aria-label="JCB Élagage Abattage Multiservices, accueil">
          <span class="logo-box">JCB</span>
          <span class="logo-sub">Multiservices<br>Terrassement<br>Travaux extérieurs</span>
        </a>

        <nav id="nav" class="nav" [class.open]="menuOpen" aria-label="Navigation principale">
          <a routerLink="/" routerLinkActive="on" [routerLinkActiveOptions]="{ exact: true }">Accueil</a>
          <a routerLink="/services" routerLinkActive="on">Services</a>
          <a routerLink="/" fragment="realisations">Réalisations</a>
          <a routerLink="/contact" routerLinkActive="on">Devis</a>
          <a class="nav-phone" [href]="c.phoneLink">{{ c.phoneDisplay }}</a>
        </nav>

        <button class="burger" type="button" (click)="menuOpen = !menuOpen" [attr.aria-expanded]="menuOpen" aria-controls="nav" aria-label="Menu">
          <span></span><span></span>
        </button>
      </div>
    </header>
    }

    <main id="contenu"><router-outlet /></main>

    @if (!isAdmin) {
    <footer class="foot">
      <div class="wrap foot-in">
        <div>
          <p class="foot-logo">JCB</p>
          <p>Multiservices · Terrains · Extérieurs<br>{{ c.zone }}</p>
        </div>
        <div>
          <p class="foot-title">Contact</p>
          <p><a [href]="c.phoneLink">{{ c.phoneDisplay }}</a><br><a [href]="'mailto:' + c.email">{{ c.email }}</a></p>
        </div>
        <div>
          <p class="foot-title">Navigation</p>
          <p><a routerLink="/services">Services</a><br><a routerLink="/contact">Demander un devis</a><br><a routerLink="/mentions-legales">Mentions légales</a><br><a routerLink="/confidentialite">Confidentialité</a></p>
        </div>
      </div>
      <p class="wrap foot-copy">© {{ year }} JCB Élagage Abattage Multiservices · <a routerLink="/mentions-legales">Mentions légales</a> · <a routerLink="/confidentialite">Données personnelles</a></p>
    </footer>

    <a class="fab" [href]="c.phoneLink" [attr.aria-label]="'Appeler le ' + c.phoneDisplay">Appeler</a>
    }
  `
})
export class AppComponent {
  readonly c = CONTACT;
  readonly year = new Date().getFullYear();
  menuOpen = false;
  stuck = false;
  isAdmin = false;

  constructor(router: Router) {
    router.events.pipe(filter((e) => e instanceof NavigationEnd)).subscribe((event) => {
      this.menuOpen = false;
      this.isAdmin = event.urlAfterRedirects.startsWith('/admin');
    });
  }

  @HostListener('window:scroll')
  onScroll(): void {
    this.stuck = window.scrollY > 10;
  }
}

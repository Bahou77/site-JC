import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CONTACT, SERVICES } from '../data';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [RouterLink],
  template: `
    <section class="hero">
      <div class="wrap hero-in">
        <div class="hero-copy">
          <p class="tag">Agen · Lot-et-Garonne</p>
          <h1>
            <span>Arbres.</span>
            <span>Terre.</span>
            <span>Chantiers.</span>
          </h1>
          <p class="hero-text">
            JCB Élagage Abattage Multiservices s’occupe de vos arbres et de votre terrain, du
            premier coup de tronçonneuse jusqu’au dernier coup de pelle.
          </p>
          <div class="btns">
            <a class="btn btn-dark" routerLink="/contact">Demander un devis</a>
            <a class="btn btn-line" routerLink="/services">Voir les services</a>
          </div>
        </div>

        <aside class="hero-card" aria-label="Contact direct">
          <p class="hero-card-label">Un projet ? Appelez directement</p>
          <a class="hero-card-phone" [href]="c.phoneLink">{{ c.phoneDisplay }}</a>
          <hr>
          <ul>
            <li><span>Zone</span>{{ c.zone }}</li>
            <li><span>Email</span><a [href]="'mailto:' + c.email">{{ c.email }}</a></li>
          </ul>
        </aside>
      </div>
    </section>

    <div class="ticker" aria-hidden="true">
      <div class="ticker-track">
        @for (group of [1, 2]; track group) {
          <div class="ticker-group">
            <span>Élagage</span><i>✱</i><span>Abattage</span><i>✱</i><span>Dessouchage</span><i>✱</i>
            <span>Agricole</span><i>✱</i><span>Terrassement</span><i>✱</i><span>Piscine</span><i>✱</i>
          </div>
        }
      </div>
    </div>

    <section class="block">
      <div class="wrap">
        <h2 class="big">Deux métiers,<br>un seul interlocuteur.</h2>

        <div class="poles">
          <article class="pole pole-dark">
            <p class="pole-n">L’arbre</p>
            <ul>
              @for (s of arbre; track s.id) {
                <li>
                  <a [routerLink]="['/services']" [fragment]="s.id">
                    <span>{{ s.title }}</span><em>{{ s.summary }}</em>
                  </a>
                </li>
              }
            </ul>
          </article>

          <article class="pole pole-light">
            <p class="pole-n">La terre</p>
            <ul>
              @for (s of terre; track s.id) {
                <li>
                  <a [routerLink]="['/services']" [fragment]="s.id">
                    <span>{{ s.title }}</span><em>{{ s.summary }}</em>
                  </a>
                </li>
              }
            </ul>
          </article>
        </div>
      </div>
    </section>

    <section class="block block-cream">
      <div class="wrap">
        <p class="tag tag-dark">Votre chantier en 4 temps</p>
        <ol class="flow">
          <li><b>01</b><h3>Un appel ou un message</h3><p>Vous décrivez vos travaux.</p></li>
          <li><b>02</b><h3>L’étude</h3><p>On cerne le chantier, sur place si besoin.</p></li>
          <li><b>03</b><h3>Le devis</h3><p>Une proposition claire avant de commencer.</p></li>
          <li><b>04</b><h3>Les travaux</h3><p>Réalisés avec soin, chantier laissé net.</p></li>
        </ol>
      </div>
    </section>

    <section class="cta">
      <div class="wrap cta-in">
        <h2>Un arbre à abattre ?<br>Un terrain à préparer ?</h2>
        <div class="btns">
          <a class="btn btn-dark" routerLink="/contact">Demander un devis</a>
          <a class="btn btn-line" [href]="c.phoneLink">{{ c.phoneDisplay }}</a>
        </div>
      </div>
    </section>
  `
})
export class HomeComponent {
  readonly c = CONTACT;
  readonly arbre = SERVICES.filter((s) => s.group === 'arbre');
  readonly terre = SERVICES.filter((s) => s.group === 'terre');
}

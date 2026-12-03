import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SERVICES } from '../data';

@Component({
  selector: 'app-services',
  standalone: true,
  imports: [RouterLink],
  template: `
    <section class="page-head">
      <div class="wrap">
        <p class="tag tag-dark">Nos services</p>
        <h1 class="big">Tous vos travaux extérieurs.</h1>
        <p class="page-lead">Terrassement, travaux agricoles, piscine, débarras et entretien des arbres : JCB réunit plusieurs métiers pour simplifier vos projets autour d’Agen.</p>
      </div>
    </section>

    <section class="svc-list">
      @for (s of services; track s.id) {
        <article class="svc" [id]="s.id">
          <div class="wrap svc-in">
            <p class="svc-n">{{ s.number }}</p>
            <div class="svc-main">
              <h2>{{ s.title }}</h2>
              <p class="svc-sum">{{ s.summary }}</p>
              <p>{{ s.details }}</p>
            </div>
            <ul class="svc-points">
              @for (p of s.points; track p) {
                <li>{{ p }}</li>
              }
            </ul>
          </div>
        </article>
      }
    </section>

    <section class="cta">
      <div class="wrap cta-in">
        <h2>Parlez-nous<br>de votre projet.</h2>
        <div class="btns">
          <a class="btn btn-dark" routerLink="/contact">Demander un devis</a>
        </div>
      </div>
    </section>
  `
})
export class ServicesComponent {
  readonly services = SERVICES;
}

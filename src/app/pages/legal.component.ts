import { Component } from '@angular/core';
import { CONTACT } from '../data';

@Component({
  selector: 'app-legal',
  standalone: true,
  template: `
    <section class="page-head">
      <div class="wrap">
        <p class="tag tag-dark">Informations</p>
        <h1 class="big">Mentions légales.</h1>
      </div>
    </section>

    <section class="legal">
      <div class="wrap legal-in">
        <section>
          <h2>Éditeur du site</h2>
          <p>
            {{ c.legalName }}<br>
            {{ c.legalStatus }}<br>
            {{ c.address }}<br>
            SIRET : {{ c.siret }}
          </p>
          <p>
            Téléphone : <a [href]="c.phoneLink">{{ c.phoneDisplay }}</a><br>
            Email : <a [href]="'mailto:' + c.email">{{ c.email }}</a>
          </p>
        </section>

        <section>
          <h2>Directeur de la publication</h2>
          <p>{{ c.publisher }}</p>
        </section>

        <section>
          <h2>Hébergement</h2>
          <p>
            Le site est hébergé par Netlify, Inc., 512 2nd Street, Suite 200,
            San Francisco, CA 94107, États-Unis.
          </p>
        </section>

        <section>
          <h2>Propriété intellectuelle</h2>
          <p>
            Les textes et éléments graphiques présentés sur ce site ne peuvent être reproduits sans
            l’autorisation préalable de {{ c.legalName }}.
          </p>
        </section>
      </div>
    </section>
  `
})
export class LegalComponent {
  readonly c = CONTACT;
}

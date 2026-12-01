import { Component } from '@angular/core';

@Component({
  selector: 'app-privacy',
  standalone: true,
  template: `
    <section class="page-head">
      <div class="wrap">
        <p class="tag tag-dark">Vos données</p>
        <h1 class="big">Confidentialité.</h1>
      </div>
    </section>

    <section class="legal">
      <div class="wrap legal-in">
        <section>
          <h2>Responsable du traitement</h2>
          <p>
            JCB Élagage Abattage Multiservices traite les informations envoyées depuis ce site afin
            de répondre aux demandes de renseignements et de devis.
          </p>
          <p>
            Contact : <a href="mailto:jean-cyril-bonnet@orange.fr">jean-cyril-bonnet&#64;orange.fr</a>
            ou <a href="tel:+33678354017">06 78 35 40 17</a>.
          </p>
        </section>

        <section>
          <h2>Données collectées</h2>
          <p>
            Le formulaire peut collecter votre nom, téléphone, email, commune, type de travaux et
            le détail de votre projet. Ces données ne sont utilisées que pour étudier votre demande,
            vous recontacter et préparer un devis.
          </p>
        </section>

        <section>
          <h2>Hébergement du formulaire</h2>
          <p>
            Le site est hébergé sur Netlify. Les messages du formulaire sont également reçus et
            conservés dans l’espace Netlify Forms associé au site.
          </p>
        </section>

        <section>
          <h2>Vos droits</h2>
          <p>
            Vous pouvez demander l’accès, la rectification ou la suppression des informations qui
            vous concernent en écrivant à
            <a href="mailto:jean-cyril-bonnet@orange.fr">jean-cyril-bonnet&#64;orange.fr</a>.
          </p>
        </section>

        <section>
          <h2>Cookies</h2>
          <p>
            Ce site n’utilise pas de cookie publicitaire ni d’outil de mesure d’audience. Aucune
            bannière de consentement n’est donc nécessaire pour ces usages.
          </p>
        </section>
      </div>
    </section>
  `
})
export class PrivacyComponent {}

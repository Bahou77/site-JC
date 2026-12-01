import { Component, HostListener } from '@angular/core';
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

    <section class="gallery-section" id="realisations">
      <div class="wrap">
        <p class="tag tag-dark">Nos réalisations</p>
        <h2 class="big">Le travail,<br>en images.</h2>

        <div class="gallery-grid">
          @for (photo of photos; track photo.src; let index = $index) {
            <button class="gallery-item" type="button" (click)="openPhoto(index)" [attr.aria-label]="'Agrandir : ' + photo.alt">
              <img [src]="photo.src" [alt]="photo.alt" [loading]="index < 2 ? 'eager' : 'lazy'">
              <span>{{ photo.title }}</span>
            </button>
          }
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

    @if (selectedPhoto !== null) {
      <div class="lightbox" role="dialog" aria-modal="true" [attr.aria-label]="photos[selectedPhoto].alt" (click)="closePhoto()">
        <button class="lightbox-close" type="button" aria-label="Fermer la photo" (click)="closePhoto()">×</button>
        <button class="lightbox-arrow lightbox-prev" type="button" aria-label="Photo précédente" (click)="$event.stopPropagation(); showPrevious()">‹</button>
        <figure (click)="$event.stopPropagation()">
          <img [src]="photos[selectedPhoto].src" [alt]="photos[selectedPhoto].alt">
          <figcaption>{{ photos[selectedPhoto].title }} · {{ selectedPhoto + 1 }} / {{ photos.length }}</figcaption>
        </figure>
        <button class="lightbox-arrow lightbox-next" type="button" aria-label="Photo suivante" (click)="$event.stopPropagation(); showNext()">›</button>
      </div>
    }
  `
})
export class HomeComponent {
  readonly c = CONTACT;
  readonly arbre = SERVICES.filter((s) => s.group === 'arbre');
  readonly terre = SERVICES.filter((s) => s.group === 'terre');
  readonly photos = [
    { src: '/gallery/chantier-2.webp', title: 'Débroussaillage et préparation de terrain', alt: 'Engin de chantier nettoyant un terrain envahi par les branches' },
    { src: '/gallery/chantier-8.webp', title: 'Travaux de terrassement', alt: 'Engin effectuant des travaux de terrassement' },
    { src: '/gallery/chantier-4.webp', title: 'Dessouchage', alt: 'Souche et copeaux après un dessouchage' },
    { src: '/gallery/chantier-1.webp', title: 'Installation de piscine', alt: 'Mise en place d’une piscine dans un terrain préparé' },
    { src: '/gallery/piscine-01.webp', title: 'Piscine terminée', alt: 'Piscine terminée avec terrasse et jardin' },
    { src: '/gallery/chantier-5.webp', title: 'Préparation de sol', alt: 'Sol préparé avec géotextile et matériaux drainants' },
    { src: '/gallery/chantier-7.webp', title: 'Élagage', alt: 'Arbre élagué au-dessus de massifs et d’un bâtiment' },
    { src: '/gallery/chantier-6.webp', title: 'Aménagement extérieur', alt: 'Aménagement d’un accès extérieur en bord de parc' },
    { src: '/gallery/chantier-3.webp', title: 'Équipement de piscine', alt: 'Système de filtration et équipements d’une piscine' }
  ];
  selectedPhoto: number | null = null;

  openPhoto(index: number): void {
    this.selectedPhoto = index;
    document.body.classList.add('lightbox-open');
  }

  closePhoto(): void {
    this.selectedPhoto = null;
    document.body.classList.remove('lightbox-open');
  }

  showPrevious(): void {
    if (this.selectedPhoto !== null) {
      this.selectedPhoto = (this.selectedPhoto - 1 + this.photos.length) % this.photos.length;
    }
  }

  showNext(): void {
    if (this.selectedPhoto !== null) {
      this.selectedPhoto = (this.selectedPhoto + 1) % this.photos.length;
    }
  }

  @HostListener('document:keydown', ['$event'])
  handleKey(event: KeyboardEvent): void {
    if (this.selectedPhoto === null) {
      return;
    }
    if (event.key === 'Escape') {
      this.closePhoto();
    } else if (event.key === 'ArrowLeft') {
      this.showPrevious();
    } else if (event.key === 'ArrowRight') {
      this.showNext();
    }
  }
}

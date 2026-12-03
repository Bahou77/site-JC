import { Component, HostListener } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CONTACT, SERVICES } from '../data';

type GalleryCategory = 'toutes' | 'piscines' | 'terrassement' | 'arbres' | 'exterieurs';

interface GalleryPhoto {
  src: string;
  title: string;
  alt: string;
  category: Exclude<GalleryCategory, 'toutes'>;
}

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
            <span>Multiservices.</span>
            <span>Terrains.</span>
            <span>Extérieurs.</span>
          </h1>
          <p class="hero-text">
            JCB accompagne vos travaux extérieurs de la préparation du terrain aux aménagements :
            terrassement, travaux agricoles, piscine, débarras et valorisation de matériel, élagage,
            abattage et dessouchage.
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
            <span>Multiservices</span><i>✱</i><span>Terrassement</span><i>✱</i><span>Piscine</span><i>✱</i>
            <span>Agricole</span><i>✱</i><span>Débarras et valorisation de matériel</span><i>✱</i>
          </div>
        }
      </div>
    </div>

    <section class="block">
      <div class="wrap">
        <h2 class="big">Plusieurs travaux,<br>un seul interlocuteur.</h2>

        <div class="poles">
          <article class="pole pole-dark">
            <p class="pole-n">Terrains & projets</p>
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

          <article class="pole pole-light">
            <p class="pole-n">Arbres & extérieur</p>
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
        </div>
      </div>
    </section>

    <section class="gallery-section" id="realisations">
      <div class="wrap">
        <p class="tag tag-dark">Nos réalisations</p>
        <h2 class="big">Le travail,<br>en images.</h2>

        <div class="gallery-filters" aria-label="Filtrer les réalisations">
          @for (filter of filters; track filter.id) {
            <button
              type="button"
              [class.active]="activeCategory === filter.id"
              [attr.aria-pressed]="activeCategory === filter.id"
              (click)="setCategory(filter.id)"
            >{{ filter.label }}</button>
          }
        </div>
        <p class="gallery-count">{{ visiblePhotos.length }} photo{{ visiblePhotos.length > 1 ? 's' : '' }}</p>

        <div class="gallery-grid">
          @for (photo of visiblePhotos; track photo.src; let index = $index) {
            <button class="gallery-item" type="button" (click)="openPhoto(photo)" [attr.aria-label]="'Agrandir : ' + photo.alt">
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
        <h2>Un terrain à préparer ?<br>Un extérieur à aménager ?</h2>
        <div class="btns">
          <a class="btn btn-dark" routerLink="/contact">Demander un devis</a>
          <a class="btn btn-line" [href]="c.phoneLink">{{ c.phoneDisplay }}</a>
        </div>
      </div>
    </section>

    @if (selectedPhoto !== null) {
      <div class="lightbox" role="dialog" aria-modal="true" [attr.aria-label]="selectedPhoto.alt" (click)="closePhoto()">
        <button class="lightbox-close" type="button" aria-label="Fermer la photo" (click)="closePhoto()">×</button>
        <button class="lightbox-arrow lightbox-prev" type="button" aria-label="Photo précédente" (click)="$event.stopPropagation(); showPrevious()">‹</button>
        <figure (click)="$event.stopPropagation()">
          <img [src]="selectedPhoto.src" [alt]="selectedPhoto.alt">
          <figcaption>{{ selectedPhoto.title }} · {{ currentPhotoNumber }} / {{ visiblePhotos.length }}</figcaption>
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
  readonly filters: { id: GalleryCategory; label: string }[] = [
    { id: 'toutes', label: 'Toutes' },
    { id: 'piscines', label: 'Piscines' },
    { id: 'terrassement', label: 'Terrassement' },
    { id: 'arbres', label: 'Arbres & élagage' },
    { id: 'exterieurs', label: 'Extérieurs' }
  ];
  readonly photos: GalleryPhoto[] = [
    { src: '/gallery/chantier-2.webp', title: 'Débroussaillage et préparation de terrain', alt: 'Engin nettoyant un terrain envahi par les branches', category: 'terrassement' },
    { src: '/gallery/chantier-8.webp', title: 'Travaux de terrassement', alt: 'Engin effectuant des travaux de terrassement', category: 'terrassement' },
    { src: '/gallery/chantier-4.webp', title: 'Dessouchage', alt: 'Souche et copeaux après un dessouchage', category: 'arbres' },
    { src: '/gallery/chantier-1.webp', title: 'Installation de piscine', alt: 'Mise en place d’une piscine dans un terrain préparé', category: 'piscines' },
    { src: '/gallery/piscine-01.webp', title: 'Piscine terminée', alt: 'Piscine terminée avec terrasse et jardin', category: 'piscines' },
    { src: '/gallery/chantier-5.webp', title: 'Préparation de sol', alt: 'Sol préparé avec géotextile et matériaux drainants', category: 'exterieurs' },
    { src: '/gallery/chantier-7.webp', title: 'Élagage', alt: 'Arbre élagué au-dessus de massifs et d’un bâtiment', category: 'arbres' },
    { src: '/gallery/chantier-6.webp', title: 'Aménagement extérieur', alt: 'Aménagement d’un accès extérieur en bord de parc', category: 'exterieurs' },
    { src: '/gallery/chantier-3.webp', title: 'Équipement de piscine', alt: 'Système de filtration et équipements d’une piscine', category: 'piscines' },
    ...Array.from({ length: 16 }, (_, index) => ({
      src: `/gallery/new/piscine-${String(index + 1).padStart(2, '0')}.jpg`,
      title: index < 5 ? 'Installation de piscine' : index < 10 ? 'Aménagement autour de piscine' : 'Équipements et finition de piscine',
      alt: index < 5 ? 'Travaux de terrassement pour l’installation d’une piscine' : index < 10 ? 'Aménagement et finitions autour d’une piscine' : 'Équipements techniques d’une piscine',
      category: 'piscines' as const
    })),
    ...Array.from({ length: 3 }, (_, index) => ({
      src: `/gallery/new/terrassement-${String(index + 1).padStart(2, '0')}.jpg`,
      title: index === 2 ? 'Tranchée et réseaux' : 'Terrassement',
      alt: index === 2 ? 'Tranchée préparée pour le passage de réseaux' : 'Terrassement avec réseau enterré',
      category: 'terrassement' as const
    })),
    ...Array.from({ length: 10 }, (_, index) => ({
      src: `/gallery/new/arbres-${String(index + 1).padStart(2, '0')}.jpg`,
      title: index < 2 ? 'Abattage et dessouchage' : 'Élagage et entretien des arbres',
      alt: index < 2 ? 'Arbre abattu et travaux de dessouchage' : 'Travaux d’élagage réalisés avec une nacelle',
      category: 'arbres' as const
    }))
  ];
  activeCategory: GalleryCategory = 'toutes';
  selectedPhoto: GalleryPhoto | null = null;

  get visiblePhotos(): GalleryPhoto[] {
    return this.activeCategory === 'toutes'
      ? this.photos
      : this.photos.filter((photo) => photo.category === this.activeCategory);
  }

  get currentPhotoNumber(): number {
    return this.selectedPhoto === null ? 0 : this.visiblePhotos.indexOf(this.selectedPhoto) + 1;
  }

  setCategory(category: GalleryCategory): void {
    this.activeCategory = category;
  }

  openPhoto(photo: GalleryPhoto): void {
    this.selectedPhoto = photo;
    document.body.classList.add('lightbox-open');
  }

  closePhoto(): void {
    this.selectedPhoto = null;
    document.body.classList.remove('lightbox-open');
  }

  showPrevious(): void {
    if (this.selectedPhoto !== null) {
      const index = this.visiblePhotos.indexOf(this.selectedPhoto);
      this.selectedPhoto = this.visiblePhotos[(index - 1 + this.visiblePhotos.length) % this.visiblePhotos.length];
    }
  }

  showNext(): void {
    if (this.selectedPhoto !== null) {
      const index = this.visiblePhotos.indexOf(this.selectedPhoto);
      this.selectedPhoto = this.visiblePhotos[(index + 1) % this.visiblePhotos.length];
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

export interface Service {
  id: string;
  number: string;
  title: string;
  group: 'arbre' | 'terre';
  summary: string;
  details: string;
  points: string[];
}

export const CONTACT = {
  legalName: 'JCB Élagage Abattage Multiservices',
  legalStatus: 'Micro-entreprise',
  address: '986 Rte des Bois, 47470 Dondas',
  publisher: 'Jean-Cyril Bonnet',
  phoneDisplay: '06 78 35 40 17',
  phoneLink: 'tel:+33678354017',
  email: 'jean-cyril-bonnet@orange.fr',
  zone: 'Agen et alentours'
};

export const SERVICES: Service[] = [
  {
    id: 'elagage',
    number: '01',
    title: 'Élagage',
    group: 'arbre',
    summary: 'Tailler pour garder des arbres sains et sûrs.',
    details: 'Un arbre bien taillé vit plus longtemps, laisse passer la lumière et ne menace ni votre toiture, ni vos voisins, ni vos câbles.',
    points: ['Taille et allègement', 'Dégagement de toiture et de lignes', 'Entretien régulier']
  },
  {
    id: 'abattage',
    number: '02',
    title: 'Abattage',
    group: 'arbre',
    summary: 'Faire tomber l’arbre qui doit partir, en sécurité.',
    details: 'Arbre malade, dangereux ou trop proche d’une construction : l’abattage se prépare et se conduit avec méthode, y compris quand l’accès est difficile.',
    points: ['Arbres dangereux ou malades', 'Abattage en espace restreint', 'Évacuation sur demande']
  },
  {
    id: 'dessouchage',
    number: '03',
    title: 'Dessouchage',
    group: 'arbre',
    summary: 'Supprimer la souche, récupérer le terrain.',
    details: 'Une fois l’arbre coupé, la souche reste. On la retire pour libérer l’espace et préparer ce qui vient ensuite : pelouse, construction, plantation.',
    points: ['Souches après abattage', 'Terrain remis en état', 'Préparation d’aménagements']
  },
  {
    id: 'agricole',
    number: '04',
    title: 'Prestations agricoles',
    group: 'terre',
    summary: 'Tous travaux agricoles, selon vos besoins.',
    details: 'Exploitants et propriétaires de terres : une prestation sur mesure pour vos travaux, sans avoir à investir dans le matériel.',
    points: ['Travaux sur demande', 'Particuliers et exploitants', 'Devis selon le chantier']
  },
  {
    id: 'terrassement',
    number: '05',
    title: 'Terrassement',
    group: 'terre',
    summary: 'Préparer le terrain avant de construire.',
    details: 'Nivellement, tranchées, plateformes : la base de tout bon chantier se joue dans la terre.',
    points: ['Nivellement et plateformes', 'Tranchées', 'Préparation avant construction']
  },
  {
    id: 'piscine',
    number: '06',
    title: 'Installation de piscine',
    group: 'terre',
    summary: 'De la fouille à la mise en place de votre bassin.',
    details: 'Le terrassement et l’installation de votre piscine pris en charge par un seul intervenant.',
    points: ['Fouille et terrassement', 'Mise en place du bassin', 'Un seul interlocuteur']
  }
];

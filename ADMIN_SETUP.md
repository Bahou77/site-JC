# Configuration du back-office JCB

## 1. Créer Supabase

1. Créer un projet Supabase.
2. Ouvrir **SQL Editor** puis exécuter le fichier `supabase/schema.sql`.
3. Dans **Authentication > Providers > Email**, désactiver les inscriptions publiques.
4. Créer les deux utilisateurs dans **Authentication > Users**.
5. Pour chaque utilisateur, récupérer son identifiant UUID puis exécuter :

```sql
insert into public.app_admins (user_id, full_name)
values ('UUID_UTILISATEUR', 'Nom du compte');
```

## 2. Connecter le front-end

Dans Supabase, ouvrir **Project Settings > API**. Renseigner dans `public/admin-config.js` :

```js
window.__JCB_CONFIG__ = {
  supabaseUrl: 'https://VOTRE-PROJET.supabase.co',
  supabaseAnonKey: 'CLE_ANON_PUBLIQUE'
};
```

La clé publique `anon` peut être publiée. Ne jamais placer la clé `service_role` dans ce fichier.

## 3. Connecter les formulaires Netlify

Dans Netlify, ouvrir **Site configuration > Environment variables** et ajouter :

- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`

La clé `service_role` reste uniquement dans Netlify, jamais dans le navigateur ou GitHub.

## 4. Configurer l’envoi des devis et factures

Dans Resend, vérifier le domaine utilisé comme expéditeur, créer une clé API, puis ajouter dans Netlify :

- `RESEND_API_KEY`
- `RESEND_FROM_EMAIL` (exemple : `documents@votre-domaine.fr`)

Le bouton **Envoyer** génère le PDF et le joint automatiquement. Le compte connecté doit figurer dans `app_admins`.

## 5. Finaliser les informations légales

Dans `/admin`, ouvrir **Paramètres** et renseigner :

- SIRET
- régime et taux de TVA
- conditions de paiement
- coordonnées bancaires si souhaitées

Tant que le SIRET et le régime de TVA ne sont pas confirmés, les PDF doivent être considérés comme des brouillons.

## Accès

- Site public : `/`
- Back-office : `/admin`

Les demandes du formulaire Netlify sont automatiquement ajoutées à l’onglet **Demandes**.

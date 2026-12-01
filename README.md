# PAGE237 — version de préparation

Plateforme web PAGE237 (React, Vite, TypeScript et Supabase).

## État de préparation

Cette copie contient des corrections de sécurité préliminaires :
- un compte professionnel ne reçoit plus automatiquement le rôle ADMIN ;
- les paiements Mobile Money simulés sont désactivés ;
- aucun paiement ne doit être marqué comme réussi sans confirmation vérifiable du prestataire.

**Important : cette version n'est pas encore déclarée prête pour la production.** Les politiques RLS et Storage Supabase doivent être testées avec les vrais parcours. Les utilisateurs et documents Firebase existants ne sont pas importés automatiquement. Les paiements réels nécessitent un compte marchand, une intégration serveur et des webhooks vérifiés.

## Installation locale

Prérequis : Node.js 22 ou version compatible.

```bash
npm install
npm run build
```

Pour le serveur intégré Express/Vite en développement :

```bash
npx tsx server.ts
```

## Aperçu local avec Django

Django sert le build React/Vite et expose les endpoints Python PAGE237. Il ne remplace pas Supabase pour les comptes et les données.

```bash
npm run build
python manage.py runserver 127.0.0.1:8000
```

Ouvre ensuite `http://127.0.0.1:8000`. Pour utiliser l'authentification Supabase, configure `VITE_SUPABASE_URL` et `VITE_SUPABASE_PUBLISHABLE_KEY` dans `.env.local` **avant** de construire le frontend.

## Déploiement sur Vercel

Le dépôt comprend `vercel.json` pour construire le frontend Vite et Vercel détecte le point d'entrée Django (`manage.py`) pour les pages et les routes `/api/`. Dans les variables d'environnement Vercel, configure :

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_PUBLISHABLE_KEY` (clé publique seulement)
- `DJANGO_SECRET_KEY` (secret aléatoire, différent de la clé locale)
- `DJANGO_DEBUG=false`
- `DJANGO_ALLOWED_HOSTS=.vercel.app` (ajoute le domaine personnalisé plus tard, si nécessaire)

Ne publie pas `.env.local`. Les données persistantes et les fichiers utilisateurs doivent rester dans Supabase ; le système de fichiers des fonctions Vercel n'est pas un stockage durable.

## Variables et secrets

- Ne jamais publier `.env`, `.env.local`, clés privées ou secrets de prestataire.
- `.env.example` est un modèle uniquement.
- La clé Supabase publique (`publishable`/`anon`) peut être utilisée dans le navigateur uniquement avec RLS activé. La clé `service_role` ne doit jamais être exposée dans le frontend.
- Ne placez jamais une clé Gemini privée dans le code frontend.

## Paiements

L'endpoint `/api/momo/initiate` renvoie volontairement `503 UNAVAILABLE` jusqu'à l'intégration d'un fournisseur réel avec vérification serveur et confirmation de paiement. Ne réactivez pas de statut `COMPLETED` simulé.

## Tests disponibles

```bash
node --test tests/business-logic.test.mjs
```

La réussite des tests unitaires ne remplace pas les tests d'intégration Supabase, d'authentification OTP, de réservation, de messagerie et de paiement.

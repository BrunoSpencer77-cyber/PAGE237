# PAGE237 — version de préparation

Plateforme web PAGE237 (React, Vite, TypeScript et Firebase).

## État de préparation

Cette copie contient des corrections de sécurité préliminaires :
- un compte professionnel ne reçoit plus automatiquement le rôle ADMIN ;
- les paiements Mobile Money simulés sont désactivés ;
- aucun paiement ne doit être marqué comme réussi sans confirmation vérifiable du prestataire.

**Important : cette version n'est pas encore déclarée prête pour la production.** Le backend Express/Python doit être adapté et testé sur l'hébergeur choisi. Les règles Firestore doivent être testées avec les vrais parcours de l'application. Les paiements réels nécessitent un compte marchand et les identifiants officiels d'un prestataire.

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

## Variables et secrets

- Ne jamais publier `.env`, `.env.local`, clés privées ou secrets de prestataire.
- `.env.example` est un modèle uniquement.
- La configuration Firebase côté navigateur n'est pas une clé d'administration ; la sécurité dépend notamment des règles Firestore, des règles Storage et des restrictions des clés/API.
- Ne placez jamais une clé Gemini privée dans le code frontend.

## Paiements

L'endpoint `/api/momo/initiate` renvoie volontairement `503 UNAVAILABLE` jusqu'à l'intégration d'un fournisseur réel avec vérification serveur et confirmation de paiement. Ne réactivez pas de statut `COMPLETED` simulé.

## Tests disponibles

```bash
node --test tests/business-logic.test.mjs
```

La réussite de ces tests unitaires ne remplace pas les tests d'intégration Firebase, d'authentification, de réservation, de messagerie et de paiement.

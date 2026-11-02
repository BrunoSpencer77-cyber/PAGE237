# PAGE237 — contrôle avant mise en production

- [x] Bloquer l'attribution automatique du rôle ADMIN lors de l'inscription d'une entreprise.
- [x] Désactiver la simulation de paiement Mobile Money.
- [x] Refuser l'activation payante d'un badge sans réponse de paiement confirmée.
- [x] Retirer l'archive ZIP imbriquée du dossier public.
- [x] Tests métier existants : 4/4 réussis avec Node.js.
- [ ] Installer toutes les dépendances et exécuter `npm run build` (installation non terminée dans l'environnement de préparation).
- [ ] Adapter les routes Express/Python à l'environnement Vercel ou choisir un hébergement backend compatible.
- [ ] Auditer et tester toutes les règles Firestore avec Firebase Emulator et les parcours réels.
- [ ] Auditer Firebase Storage, authentification, autorisations et protection anti-abus.
- [ ] Configurer un prestataire Mobile Money marchand et vérifier les callbacks/webhooks côté serveur.
- [ ] Tester les réservations, conversations, avis, factures et tableaux de bord avec des comptes distincts.
- [ ] Configurer domaine, HTTPS, sauvegardes, journalisation et surveillance.

Ne pas traiter cette liste comme terminée tant que les cases restantes ne sont pas validées.

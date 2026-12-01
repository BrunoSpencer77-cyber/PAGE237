# PAGE237 — contrôle avant mise en production

- [x] Bloquer l'attribution automatique du rôle ADMIN lors de l'inscription d'une entreprise.
- [x] Désactiver la simulation de paiement Mobile Money.
- [x] Refuser l'activation payante d'un badge sans réponse de paiement confirmée.
- [x] Retirer l'archive ZIP imbriquée du dossier public.
- [x] Tests métier existants : 4/4 réussis avec Node.js.
- [x] Exécuter `npm run build` : le build Vite réussit localement (avertissement non bloquant sur la taille des bundles de carte).
- [x] Ajouter le build Vite et le point d'entrée Django à la configuration Vercel ; garder les clés de production dans les variables d'environnement.
- [ ] Connecter le dépôt à Vercel, renseigner les variables d'environnement et vérifier le frontend ainsi que les routes API après déploiement.
- [ ] Auditer et tester toutes les règles Firestore avec Firebase Emulator et les parcours réels.
- [ ] Auditer Firebase Storage, authentification, autorisations et protection anti-abus.
- [ ] Configurer un prestataire Mobile Money marchand et vérifier les callbacks/webhooks côté serveur.
- [ ] Tester les réservations, conversations, avis, factures et tableaux de bord avec des comptes distincts.
- [ ] Configurer domaine, HTTPS, sauvegardes, journalisation et surveillance.

Ne pas traiter cette liste comme terminée tant que les cases restantes ne sont pas validées.

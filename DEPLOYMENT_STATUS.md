# PAGE237 — contrôle avant mise en production

- [x] Bloquer l'attribution automatique du rôle ADMIN lors de l'inscription d'une entreprise.
- [x] Désactiver la simulation de paiement Mobile Money.
- [x] Refuser l'activation payante d'un badge sans réponse de paiement confirmée.
- [x] Retirer l'archive ZIP imbriquée du dossier public.
- [x] Tests métier existants : 4/4 réussis avec Node.js.
- [x] Déployer l'interface Vite sur Vercel avec `VITE_SUPABASE_URL` et `VITE_SUPABASE_PUBLISHABLE_KEY` en variables d'environnement.
- [x] Vérifier le chargement de la page d'accueil en Production : https://page-237.vercel.app/.
- [ ] Déployer et valider séparément les routes Django/API ; le déploiement Vite actuel sert le frontend.
- [ ] Auditer et tester toutes les règles Firestore avec Firebase Emulator et les parcours réels.
- [ ] Auditer Firebase Storage, authentification, autorisations et protection anti-abus.
- [ ] Configurer un prestataire Mobile Money marchand et vérifier les callbacks/webhooks côté serveur.
- [ ] Tester les réservations, conversations, avis, factures et tableaux de bord avec des comptes distincts.
- [ ] Configurer domaine, HTTPS, sauvegardes, journalisation et surveillance.

Ne pas traiter cette liste comme terminée tant que les cases restantes ne sont pas validées.

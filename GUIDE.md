# Mise en route Supabase (connexion + messagerie)

## 1. Créer la base
1. Sur https://supabase.com : **New project** (note le mot de passe de la base).
2. Menu **SQL Editor → New query** : colle tout le contenu du fichier `schema.sql` à la racine du dépôt → **Run**.
   Le script crée les profils, entreprises, services, réservations, devis, avis, messagerie, paiements, tableaux de bord, règles RLS et buckets Storage.

## 2. Brancher le site
1. **Project Settings → API Keys** : copie l'**URL** du projet et la clé **publishable** (ou « anon »).
2. À la racine du projet, crée le fichier `.env.local` (voir `.env.example`) :
   ```
   VITE_SUPABASE_URL="https://xxxx.supabase.co"
   VITE_SUPABASE_PUBLISHABLE_KEY="sb_publishable_..."
   ```
   Ne mets JAMAIS la clé `service_role` dans ce fichier. Vérifie que `.env.local` est dans `.gitignore`.
3. Relance `npm run dev`.

## 3. Autoriser les adresses du site
**Authentication → URL Configuration**
- *Site URL* : l'adresse de ton site en production (ou `http://localhost:3000` en test).
- *Redirect URLs* : ajoute `http://localhost:3000`, `http://localhost:5173` et l'adresse de production.
  (Sans ça, le retour depuis Google / le lien de confirmation par email échouera.)

## 4. OTP par email
Dans **Authentication → Sign In / Providers**, active **Email**. Dans **Authentication → Emails → Templates**, modifie les modèles **Magic Link** et **Confirm signup** pour afficher le code à usage unique, par exemple :
```
<h2>Votre code PAGE_237</h2>
<p>Saisissez ce code : <strong>{{ .Token }}</strong></p>
```
Le modèle doit contenir `{{ .Token }}` pour envoyer un code plutôt qu'un lien de connexion.

Pour la production, configure un serveur d'envoi dans **Authentication → Emails → SMTP Settings** et règle les quotas d'envoi/CAPTCHA dans les paramètres Auth.

## 5. OTP par WhatsApp
1. Dans **Authentication → Sign In / Providers → Phone**, active l'authentification par téléphone.
2. Configure Twilio (ou Twilio Verify) comme fournisseur et renseigne les identifiants dans les paramètres Auth de Supabase, jamais dans `.env.local` ni dans le frontend.
3. Configure un expéditeur WhatsApp Twilio et les modèles/approbations WhatsApp nécessaires. Dans l'application, le choix **WhatsApp** envoie l'OTP via le canal WhatsApp de Supabase.
4. Saisis le numéro au format international, par exemple `+2376XXXXXXXX`.

Sans fournisseur téléphone et expéditeur WhatsApp Twilio configurés, le code d'envoi WhatsApp est présent mais l'envoi réel échouera.

## 6. Google (optionnel)
**Authentication → Sign In / Providers → Google** : colle le *Client ID* et le *Client Secret*
créés dans Google Cloud Console (Identifiants → ID client OAuth, type « Application Web »),
et ajoute dans Google l'URL de rappel affichée par Supabase.
Apple : même page, mais demande un compte Apple Developer payant.

## 7. Ton compte Super Admin
Crée ton compte avec l'email `brunospencer77@gmail.com` (email confirmé), puis, UNE fois, dans le SQL Editor :
```sql
update public.profiles set role = 'SUPER_ADMIN' where email = 'brunospencer77@gmail.com';
```

## 8. Limites de migration
Le SQL prépare les tables et règles Supabase; il ne copie pas les comptes, documents ou fichiers de Firebase. Il faut les importer séparément côté serveur. Les données de démonstration et plusieurs tableaux de bord restent encore alimentés par l'état local de l'application.

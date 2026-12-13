# Consensus Club — Version Multi-Membres Supabase (v2.0)

## Etape 1 : Base de donnees Supabase
1. Creez un projet gratuit sur https://supabase.com
2. Ouvrez **SQL Editor** -> **New query**, collez le contenu du fichier `supabase_schema.sql` et cliquez sur **Run**.
3. Dans **Authentication -> Providers -> Email**, decochez **Confirm email** si vous voulez que vos 2 amis puissent se connecter immediatement apres inscription sans attendre un email de confirmation.
4. Recuperez dans **Project Settings -> API** :
   - `Project URL`
   - `anon public key`

## Etape 2 : Code d'invitation Prive
Dans `app/page.js` (ligne 11), personnalisez `const CLUB_INVITE_CODE = 'BETA-CLUB-2026';` pour vos amis.

## Etape 3 : Deploiement sur Vercel
1. Remplacez les fichiers de votre depot GitHub par le contenu de cette archive.
2. Sur Vercel, allez dans **Settings -> Environment Variables** et ajoutez :
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
3. Cliquez sur **Redeploy** dans l'onglet Deployments de Vercel.

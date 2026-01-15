# Configuration du Dashboard Freelances

## Prérequis

- Node.js 18+
- pnpm (ou npm/yarn)
- MongoDB (local ou Atlas)
- Compte Cloudinary
- Compte Cloudflare Turnstile

## Installation

1. Installer les dépendances :
```bash
pnpm install
```

2. Générer le client Prisma :
```bash
pnpm db:generate
```

3. Configurer les variables d'environnement :
```bash
cp .env.example .env
```

4. Remplir le fichier `.env` avec vos clés :
- `DATABASE_URL` : URL de connexion MongoDB
- `NEXTAUTH_SECRET` : Générer avec `openssl rand -base64 32`
- `CLOUDINARY_*` : Clés depuis votre compte Cloudinary
- `TURNSTILE_*` : Clés depuis Cloudflare Turnstile

5. Initialiser la base de données :
```bash
pnpm db:push
```

6. Lancer le serveur de développement :
```bash
pnpm dev
```

## Structure

- `/register` : Inscription étape 1 (données personnelles)
- `/register/photo` : Inscription étape 2 (photo de profil)
- `/login` : Connexion
- `/dashboard` : Dashboard principal
- `/dashboard/account` : Mon compte
- `/dashboard/business` : Mon business (TJM)
- `/dashboard/skills` : Mes skills (à venir)
- `/dashboard/offers` : Mes offres (à venir)
- `/dashboard/support` : Support (à venir)

## Fonctionnalités

- Inscription en 2 étapes avec validation
- Upload et crop de photo de profil avec compression WebP
- Protection Turnstile contre les bots
- Connexion avec NextAuth.js
- Dashboard avec sidebar et navigation
- Gestion du profil et changement de mot de passe
- Gestion du TJM HT

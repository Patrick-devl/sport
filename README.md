# MasseLoc 💪

Application web fullstack mobile-first (PWA) en **Next.js (App Router)** pour guider une prise de masse musculaire de **50 kg → 65 kg** (1m65) avec un **petit budget**, adaptée à **Yopougon (Abidjan, Côte d'Ivoire)**.

## Stack technique
- **Framework** : Next.js 15 (App Router, TypeScript)
- **Backend intégré** : Route Handlers (`src/app/api/...`)
- **Base de données & ORM** : PostgreSQL (Neon) + Prisma ORM
- **Validation** : Zod
- **UI & Graphiques** : Tailwind CSS, Lucide Icons, Recharts
- **PWA** : `public/manifest.json` + icône SVG

## Démarrage rapide

### 1. Installer les dépendances
```bash
npm install
```

### 2. Configurer l'environnement
Copier `.env.example` vers `.env.local` (déjà pré-rempli si lié via `neon init`) et renseigner `DATABASE_URL` et `DATABASE_URL_UNPOOLED`.

### 3. Créer les tables (migration)
```bash
npx prisma migrate dev --name init
```
*(Ou `npx prisma db push` pour synchroniser directement le schéma sur Neon.)*

### 4. Insérer les données initiales (seed)
```bash
npx prisma db seed
```

### 5. Lancer l'application en développement
```bash
npm run dev
```

Ouvre ensuite `http://localhost:3000` (sur mobile ou en mode responsive).

## Pages
- `/` (**Accueil**) : Progression globale `50 kg → 65 kg`, calories, protéines et budget du jour.
- `/repas` (**Repas**) : Catalogue local filtrable par catégorie, ajout rapide `+1`, repas du jour, modal d'ajout d'aliment personnalisé.
- `/training` (**Training**) : Programme Full Body poids du corps, dernière performance enregistrée, chronomètre de repos `60s / 90s / 120s` avec bip sonore.
- `/poids` (**Poids**) : Courbe Recharts, formulaire de pesée (met à jour `User.currentWeight`) et historique.

## API Route Handlers
- `GET /api/dashboard`
- `GET, POST /api/weights`
- `GET, POST /api/foods`
- `GET, POST /api/meals` & `DELETE /api/meals/[id]`
- `GET, POST /api/workouts`

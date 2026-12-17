# Yazid Ichemrahen

Site de Yazid Ichemrahen, avec contenu éditorial FR/EN dans **Prismic**, catalogue et click & collect via **Snipcart**, contact via **Mailjet** et réservations via **Zenchef**.

Le socle technique suit `riad` et `bda-front` : Next.js 16.3.5, React 19.3, TypeScript strict, Tailwind CSS 4, Bun, ESLint, Prettier, Husky et Conventional Commits. Prismic reste le CMS : les modèles, identifiants des slices, traductions, previews et Slice Machine sont conservés.

## Démarrer

Node.js 24 (`.nvmrc`) et Bun 1.3.x sont nécessaires.

```sh
bun install --frozen-lockfile
cp .env.example .env # seulement si aucun environnement local n'existe
bun run dev
```

Le site écoute sur `http://localhost:3000` et Slice Machine sur `http://localhost:9999`. `bun run next:dev` lance uniquement Next.js. Le dépôt Prismic par défaut est `yazid` ; `SNIPCART_KEY` est la clé publique à renseigner pour le panier. Les secrets Mailjet et Snipcart restent côté serveur.

## Qualité

```sh
bun run validate             # lint, types, tests unitaires et intégration
bun run prettier:check
bun run test:deploy          # intégrité, retour arrière et transfert SSH simulés
bun run test:e2e             # build puis Chromium sur les pages Prismic
bun run test:e2e:visual      # références desktop/mobile (après build)
```

Installer Chromium une fois avec `bunx playwright install chromium`. Les tests ne passent aucune commande réelle ni n'envoient d'email. Les tests navigateur utilisent le contenu Prismic publié ; les modifications éditoriales peuvent nécessiter une mise à jour volontaire des références.

## Structure

- `app/[lang]/` : routes publiques, paramètres asynchrones Next.js, métadonnées.
- `components/slices/` : slices Prismic avec leurs modèles, mocks et captures Slice Machine.
- `components/features/` : produits et panier ; `components/layout/` : navigation et pied de page.
- `components/common/` et `components/ui/` : rendus Prismic et contrôles partagés.
- `lib/prismic/` : client, résolveurs et chargement partagé des pages CMS.
- `lib/snipcart/`, `lib/hooks/` : frontière SDK et abonnements ; `lib/actions/` : Mailjet côté serveur.
- `types/` : contrats métier ; `styles/globals.css` : thème historique et styles Snipcart.
- `customtypes/`, `prismicio-types.d.ts`, `slicemachine.config.json` : contrats CMS conservés.

## Production

`https://yazid-ichemrahen.com` → reverse proxy de l'hôte → `127.0.0.1:3002` → Next.js dans Docker sur `3000`.

La livraison reprend celle du riad sur le serveur `10.3.34.55`, via le bastion S4all. Le projet Compose `yazid-production`, l'image `yazid-front` et le dossier `/srv/docker-compose/yazid-prod` sont propres à Yazid. Bun installe les dépendances et construit le site ; Node.js 24 exécute le serveur standalone de production.

Une release GitHub stable publiée lance la CI, construit et teste l'image, puis livre cette même image avec vérification d'intégrité et retour arrière si le contrôle de santé échoue. Un lancement manuel de la CI ne déploie pas.

Voir [Déploiement](docs/deployment.md), [Tests](docs/testing.md) et [Revue frontend](docs/frontend-review.md).

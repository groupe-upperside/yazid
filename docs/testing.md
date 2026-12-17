# Tests

`bun run validate` lance ESLint, les types générés par Next.js, TypeScript strict et Jest. Les tests couvrent notamment les fenêtres de retrait, les quantités, les stocks, la conservation des champs de panier, le nettoyage des abonnements et le contrat Mailjet. Les appels Mailjet sont simulés.

`bun run test:deploy` utilise des exécutables Docker/SSH factices pour vérifier les livraisons, les identifiants d'images Docker classiques et containerd, les archives corrompues, l'isolation du projet Yazid, les fichiers d'environnement privés et le retour à la release précédente. Ces tests ne contactent aucun serveur.

`bun run test:e2e` construit le site, puis démarre Next.js sur `3103`. Playwright visite les pages Prismic FR/EN, contrôle les médias, le consentement et les textes/liens de référence enregistrés avant migration dans `tests/fixtures/public-content.json`. Le navigateur bloque les scripts tiers de paiement, analytics et réservation ; les stocks sont simulés. Le contenu Prismic est lu sans modification. La presse n'a actuellement pas de document anglais publié ; les tests de contenu presse utilisent donc le français.

`bun run test:e2e:visual` vérifie six vues desktop/mobile : accueil, catalogue, panier. Les animations CSS et les minuteries des carrousels sont figées. Les captures utilisent Chromium, le fuseau Europe/Paris et le contenu CMS publié. Installer le navigateur avec `bunx playwright install chromium`.

Après une modification éditoriale ou visuelle intentionnelle, examiner les différences avant de régénérer les références :

```sh
bun run build
bunx playwright test --config playwright.visual.config.ts --update-snapshots
```

Le contenu de référence ne doit être modifié que pour refléter un changement éditorial approuvé. Les captures historiques de Slice Machine restent dans chaque dossier de slice et ne sont pas les références de régression Playwright.

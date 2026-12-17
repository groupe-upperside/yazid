# Revue frontend

## Mutualisations réalisées

- Pages Prismic composées uniquement de slices : chargement, métadonnées et rendu communs, avec déduplication par requête via `React.cache`.
- Rendu des paragraphes et listes éditoriaux dans `ContentRichText` ; les différences de style restent des paramètres explicites.
- Paires d'images décalées et lecteur vidéo partagés entre les variantes responsive.
- Carte produit séparée de la composition de la grille ; type produit commun au catalogue et à la modale.
- Contrôle de quantité partagé entre panier déroulant, panier principal et modale produit.
- Abonnement au store Snipcart centralisé avec nettoyage au démontage et après chargement différé du SDK.
- Mise à jour des champs personnalisés du panier commune au calendrier et aux créneaux, en conservant les autres champs.
- Types du SDK Snipcart et des commandes GA4 explicites, à la place des `any` et suppressions TypeScript.

## Corrections associées

- Paramètres de routes et du simulateur attendus avec `await` pour Next.js 16.
- Revalidation Prismic adaptée à Next.js 16 en conservant l'invalidation immédiate.
- Préchargement statique des offres d'emploi basé sur `job_offer` ; l'ancien code interrogeait `contact`.
- Variables serveur Mailjet lues au moment de l'envoi, permettant un build sans identifiants privés.
- Quantité conservée pour les produits dont Snipcart autorise les commandes au-delà du stock.
- Requêtes de stock en échec traitées comme des erreurs et identifiants encodés dans l'URL, côté navigateur comme dans l'appel serveur à Snipcart.
- Accès aux polices locales exclu du proxy de langue.
- Échelle typographique, hauteurs de ligne héritées et largeurs maximales historiques préservées lors du passage à Tailwind 4.

Les slices conservent leurs identifiants et modèles Prismic. Les mises en page distinctes (presse, offres d'emploi, checkout) gardent leur composition propre. Aucun deuxième CMS, moteur de traduction, framework de formulaires ou couche générique de paiement n'a été ajouté.

## Points restants corrigés après revue

- Consentement cookies lu avec `useSyncExternalStore` : aucun état initial recopié dans un effet, aucun chargement analytics avant hydratation ou consentement, choix fonctionnel lorsque le stockage navigateur est indisponible et synchronisation entre onglets.
- Une session de modale est montée à l'ouverture avec une clé par produit ; le changement de variante réinitialise galerie et quantité dans le gestionnaire d'interaction, sans effets de synchronisation ni perte de focus.
- Quantité initiale dérivée du panier, y compris lorsque le SDK arrive après l'ouverture. Une saisie manuelle résiste aux notifications sans rapport du panier ; la quantité reste bornée au stock, et un stock inférieur au minimum requis empêche l'ajout.
- Verrouillage du défilement limité à la durée d'ouverture, avec restauration de la valeur précédente.
- Aucun avertissement masqué et aucune règle ESLint désactivée pour ces corrections.

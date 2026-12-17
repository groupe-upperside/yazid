# Livraison S4all

## Cible

| Élément | Valeur |
| --- | --- |
| Domaine | `yazid-ichemrahen.com` |
| Serveur | `10.3.34.55`, même hôte que le riad |
| Bastion | `212.106.125.38:3615` |
| Reverse proxy | `127.0.0.1:3002` |
| Port interne | `3000` |
| Projet Docker Compose | `yazid-production` |
| Image | `yazid-front` |
| Racine des releases | `/srv/docker-compose/yazid-prod` |

La configuration Nginx est fournie dans `.github/actions/deployment/nginx.conf`. Le serveur doit disposer des certificats TLS pour ce domaine, du reverse proxy correspondant, de Docker avec Compose v2 et des outils `bash`, `curl`, `flock`, `sha256sum`. Le compte SSH doit pouvoir utiliser Docker et écrire dans la racine des releases. La préparation de ces ressources et la configuration DNS/TLS ne sont pas exécutées par la CI.

## Paramètres GitHub

Variables du dépôt :

- `NEXT_PUBLIC_PRISMIC_ENVIRONMENT` : `yazid` par défaut.
- `SNIPCART_KEY` : clé **publique** Snipcart, visible dans le HTML et nécessaire au build.
- Facultatifs : `SECURE4ALL_BASTION_IP`, `SECURE4ALL_BASTION_PORT`, `SECURE4ALL_BASTION_USER`, `YAZID_PRODUCTION_USER`.

Secrets de l'environnement `Production` :

- `APP_MAILJET_KEY`, `APP_MAILJET_SECRET`.
- `SNIPCART_SECRET_KEY` : clé privée du compte Snipcart correspondant à la clé publique.
- `SLICE_SIMULATOR_SECRET` : protège le simulateur en production ; inutile en développement local.
- `SECURE4ALL_SSH_PRIVATE_KEY`, `SECURE4ALL_KNOWN_HOSTS` : clé SSH et empreintes vérifiées du bastion et de `10.3.34.55`.

L'action `define_env` génère un `.env` de build contenant uniquement le dépôt Prismic et la clé publique Snipcart. Les identifiants privés sont écrits dans un fichier temporaire en mode `0600`, envoyé au serveur séparément de l'artefact public. `.dockerignore` exclut tous les environnements privés. Les pages et métadonnées restent alimentées par Prismic ; aucune exportation du CMS n'est nécessaire.

## Procédure

1. Configurer les variables et secrets GitHub, le DNS et le reverse proxy.
2. Lancer **Actions → CI → Run workflow** sur la branche à livrer. Cette opération valide les tests navigateur, les références visuelles et le conteneur, sans activer de release sur le serveur.
3. Publier une release GitHub stable pour lancer le workflow de production.
4. Vérifier `https://yazid-ichemrahen.com/api/health`, une page FR/EN, le panier et les previews Prismic.

Le job Docker archive l'image testée, son identifiant, son manifeste, la configuration Compose et les paramètres publics dans un artefact signé par sommes SHA-256. Le serveur vérifie l'archive, charge l'image, contrôle son identité et sa santé, puis met à jour le lien `current`. Les paramètres publics utilisés par Compose viennent de l'artefact vérifié. En cas d'échec après activation, la release précédente est relancée ; au premier déploiement, seul le service Yazid est arrêté.

Le déploiement n'exécute ni `docker system prune`, ni suppression de volumes, ni commande sur le projet `riad-production`. Les anciennes releases restent disponibles pour un retour arrière.

## Construction locale

```sh
docker compose --project-name yazid-production --env-file .env -f docker-compose.production.yml build
docker compose --project-name yazid-production --env-file .env -f docker-compose.production.yml up -d
curl --fail http://127.0.0.1:3002/api/health
```

Renseigner toutes les variables privées de `.env` pour ce lancement. Le build seul ne nécessite aucun secret Mailjet ou Snipcart privé. Les textes et images Prismic doivent être accessibles depuis le runner ou la machine de build.

## Prismic

Slice Machine conserve les mêmes `customtypes/` et modèles de slices. Leur chemin local est maintenant `components/slices/`. Les previews restent sur `/api/preview` et `/api/exit-preview`, et le webhook éditorial reste sur `/api/revalidate` avec le tag `prismic`. Vérifier dans Prismic que les URLs de preview et de webhook désignent le domaine public utilisé.

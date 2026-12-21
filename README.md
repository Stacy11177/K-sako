# Kézako

Cinq jeux quotidiens en français pour deviner l'anime, le personnage ou le manga du jour, façon Wordle.

**Site : https://stacy11177.github.io/K-sako/**

| Mode | Principe |
| --- | --- |
| Classique | Comparer année, épisodes, studio, genres, public, source et cadre |
| Personnage | Comparer genre, cheveux, rôle, anime, affiliation et première apparition |
| Emoji | 4 emojis révélés un par un, 6 essais |
| Citation | Une réplique courte, 6 essais |
| Manga | Comparer auteur, magazine, année, tomes et statut |
| Illimité | Parties au hasard, hors statistiques |
| Archives | Jours passés, hors statistiques |

## Lancer le site

Il faut [Node.js](https://nodejs.org) 22.18 ou plus récent.

```bash
npm install
npm run dev        # http://localhost:3000
```

| Commande | Rôle |
| --- | --- |
| `npm test` | Tests : comparaison, calendrier, recherche, statistiques, données |
| `npm run typecheck` | Vérification des types |
| `npm run build` | Export statique dans `out/` |
| `npm run preview` | Sert `out/` sous `/K-sako/`, comme en ligne |

## Déploiement

Chaque push sur `main` lance `.github/workflows/deploy.yml` : tests, build, puis publication sur GitHub Pages.

À faire une seule fois : **Settings → Pages → Build and deployment → Source : GitHub Actions**. Avec un compte GitHub gratuit, le dépôt doit être public pour utiliser Pages.

Si le dépôt change de nom, ou si le site passe sur son propre domaine, modifier `basePath` dans `next.config.ts` et `origine` dans `src/config.ts`.

## Mettre à jour les données

```
data/titres-fr.json          titres français et alias (à modifier à la main)
data/sources/*.json          fiches rédigées à la main (complements.json complète les ajouts AniList)
data/faciles.json            titres grand public, réserve du niveau Facile
data/exclusions.json         titres d'AniList à garder hors du jeu
data/inclusions.json         suites, films et classiques à ajouter quand même
data/anilist-cache/*.json    réponses d'AniList, créées par le script
data/a-completer.json        ce qu'AniList ne sait pas dire (créé par le script)
src/data/*.json              fichiers générés, à ne pas modifier
```

**Corriger ou ajouter une fiche** : modifier `data/sources/` et `data/titres-fr.json`, puis :

```bash
npm run data       # reconstruit src/data/ et le calendrier, en signalant les erreurs
npm test
```

**Actualiser depuis AniList** (quelques fois par an suffisent) :

```bash
npm run data:anilist               # remplit le cache s'il est vide
npm run data:anilist -- --refresh  # refait les requêtes (--refresh=mangas pour une seule liste)
npm run data:magazines             # magazines des mangas, depuis Kitsu
npm run data
```

Le script espace ses requêtes et ne garde que les champs utiles au jeu.

- **Il manque un anime ?** Ajouter son titre japonais (romaji) et son année dans `recherches`, dans `data/inclusions.json`, puis relancer `npm run data:anilist` et `npm run data`. Pour une suite ou un film déjà en cache, son identifiant AniList dans `animes` ou `films` suffit.
- **Il manque un manga ?** AniList ne donne pas le magazine : il vient de Kitsu, ou de `mangas` dans `data/inclusions.json` (identifiant AniList et magazine).
- **Emojis** : sans 4 emojis rédigés dans `data/sources/complements.json`, un animé ajouté reste absent du mode Emoji.
- **Personnages** : AniList ne fournit ni couleur de cheveux ni affiliation. Les manquants sont listés dans `data/a-completer.json` ; ils entrent dans le jeu une fois complétés dans `data/sources/`.
- **`"aVerifier"`** dans `data/sources/mangas.json` : série terminée dont le nombre de tomes n'est pas confirmé. Elle reste hors du jeu tant que `tomes` est vide.

### Niveaux

Chaque mode a une réponse par jour et par niveau. Facile : titres de `data/faciles.json`. Moyen et Difficile : tranches de popularité. Essais, indices et tranches se règlent dans `src/lib/niveaux.ts`.

### Calendrier

`npm run data:calendar` garantit 365 jours d'avance. Les jours passés, le jour même et le lendemain ne changent jamais. À relancer au moins une fois par an ; sinon le calendrier repart du début.

Une réponse ne revient qu'une fois toute la base du mode épuisée. Pour 365 jours sans répétition, un mode doit donc avoir au moins 365 entrées : la commande affiche où en est chacun. Aujourd'hui, seul le mode Citation est en dessous (109 citations).

## Réglages

Tout est dans `src/config.ts` : éditeur, e-mail de contact, publicité et bannière de consentement.

Avant d'activer la publicité :

1. Renseigner `editeur` : l'anonymat des mentions légales n'est prévu que pour un site non professionnel.
2. Activer `consentement`, brancher la régie dans `src/components/EmplacementPub.tsx` et mettre à jour la page Confidentialité.
3. Relire les [conditions de l'API AniList](https://docs.anilist.co/guide/terms-of-use) sur l'usage commercial.

Sous `github.io/K-sako/`, les moteurs de recherche ne lisent pas `robots.txt` (ils le cherchent à la racine du domaine). Déclarer `sitemap.xml` dans la Google Search Console, ou utiliser un domaine à soi.

## Compteur de visites

Créer un site sur [goatcounter.com](https://www.goatcounter.com), puis mettre son code dans `compteur` (`src/config.ts`). Pages vues et parties terminées, sans cookie. Vide = désactivé.

## Droits

Site de fans, non affilié aux ayants droit. Ne pas ajouter de capture d'épisode, de musique ni de logo officiel ; garder des citations courtes, toujours attribuées ; n'afficher une jaquette qu'après une bonne réponse, en petit.

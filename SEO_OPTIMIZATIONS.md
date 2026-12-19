# Référencement de Dosalga au Mexique

## État observé le 19 décembre 2026 avant publication

La production servait 10 adresses dans le sitemap. Aucune ne menait aux produits ou aux catégories. Le HTML de l’accueil comportait deux liens canoniques et aucun lien vers une fiche. La fiche 39710 déclarait une adresse contenant le texte littéral `[id]`. Ces observations HTTP ne permettent pas de connaître le classement, le trafic ou le nombre de pages indexées par Google.

## Adresses de référence

Le domaine canonique est `https://www.dosalga.online`. Les aperçus de développement restent exclus de l’indexation et indiquent ce domaine dans leurs métadonnées.

| Page | Espagnol du Mexique | Anglais pour le Mexique |
| --- | --- | --- |
| Accueil | `/` | `/en` |
| Catalogue | `/shop` | `/en/shop` |
| Exemple de catégorie | `/shop/chamarras-para-mujer` | `/en/shop/womens-jackets` |
| Exemple de produit | `/shop/product/39710` | `/en/shop/product/39710` |
| Exemple de politique | `/es/shipping-policy` | `/en/shipping-policy` |

Les deux versions se référencent par `hreflang`. L’espagnol est la version par défaut. Les filtres en photo comportent des liens vers les catégories. Chaque page de résultats possède son adresse canonique, par exemple `/shop/chamarras-para-mujer?page=2`. Le bouton de chargement progressif conserve un lien vers la page suivante. Voir les recommandations de Google sur la [pagination des boutiques](https://developers.google.com/search/docs/specialty/ecommerce/pagination-and-incremental-page-loading).

## Publication et catalogue

- Le serveur lit le catalogue Railway de la boutique MX. Les catégories proviennent des produits approuvés et visibles. Les textes adaptés au Mexique se trouvent dans `src/lib/productCopyMx.js` et les adresses des catégories dans `src/lib/storeSeo.mjs`.
- La fiche inclut son prix en MXN, sa disponibilité, son fil d’Ariane et les [données structurées de produit](https://developers.google.com/search/docs/appearance/structured-data/product). Les variations et les tableaux de tailles restent sur la fiche.
- Une fiche indisponible dans le catalogue public répond 404. Une panne de la base doit renvoyer 503 afin de distinguer un incident temporaire d’un retrait.
- `/sitemap.xml` interroge le catalogue à travers une réécriture Next.js. Éviter tout fichier concurrent dans `public/sitemap.xml`. Le script `scripts/generate-sitemap.sh` affiche un instantané sur la sortie standard.

## Contrôles de livraison

Exécuter les contrôles sur une instance connectée au catalogue avec Node 22.

```sh
node scripts/verify-store-seo.mjs https://dosalga-git-dev-olivier-steineur.vercel.app
```

La vérification lit le HTML sans JavaScript, les liens des catégories, le sitemap, les deux versions d’un produit et le statut d’un identifiant invalide. Les tests unitaires sont dans `tests/storeSeo.test.mjs`.

## Suivi après mise en ligne

1. Vérifier la même commande sur le domaine public et inspecter la réponse de `/robots.txt`. Soumettre le sitemap de production dans la propriété Search Console correspondant au domaine.
2. Inspecter l’accueil, une catégorie, sa deuxième page et une fiche disponible. Comparer l’adresse canonique déclarée et celle que Google sélectionne. Vérifier le prix dans le [test des résultats enrichis](https://search.google.com/test/rich-results).
3. Dans Search Console, filtrer sur le Mexique et distinguer les recherches de marque des recherches génériques. Suivre les impressions, les clics, le taux de clics et la position par type de page et par appareil. Comparer 28 jours complets avant et après la publication et, si possible, la même période de l’année précédente pour tenir compte de Noël.
4. Prioriser la révision des fiches encore partiellement en anglais selon leurs impressions au Mexique. Contrôler aussi les photos manquantes et les écarts entre le nombre de produits publics et les URL découvertes, explorées ou indexées.

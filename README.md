# VIBRATTO Clothing — boutique en ligne

Boutique de prêt-à-porter homme (vestes, pantalons, t-shirts, baskets, casquettes) en React + Vite.
Prix en dinars algériens, livraison 58 wilayas, paiement à la livraison.

## Pages

| URL | Page |
|---|---|
| `/` | Accueil (hero, catégories, nouveautés, une section par catégorie) |
| `/boutique` | Toute la collection, recherche et tri |
| `/categorie/:slug` | `vestes`, `pantalons`, `t-shirts`, `baskets`, `casquettes` |
| `/produit/:slug` | Fiche produit (couleur, taille, quantité, ajout au panier) |
| `/panier` | Panier |
| `/checkout` | Commande (wilaya, commune, domicile ou stop desk) |
| `/commande/:id` | Confirmation |
| `/contact` | Contact, livraison & paiement, guide des tailles |

## Lancer en local

```bash
npm install
npm run dev
```

## Mettre en ligne

`npm run build` produit `dist/` (avec `404.html` pour que les liens directs fonctionnent sur GitHub Pages),
publié sur la branche `gh-pages`.

## À remplacer avant l'ouverture

- **Photos** : `src/data/products.js` utilise des photos Unsplash provisoires. Remplacez `images` par vos photos.
- **Coordonnées** : `STORE` dans `src/lib/shop.js` (téléphone, e-mail, réseaux sociaux).
- **Tarifs de livraison** : `shippingFee` dans `src/lib/shop.js` (valeurs provisoires).

## Commandes et messages (pour le futur admin)

Les commandes sont enregistrées dans le navigateur sous `vibratto.orders`, les messages de contact sous
`vibratto.messages`. Le format est documenté au-dessus de `saveOrder` dans `src/lib/shop.js` :
il suffira de remplacer ces deux fonctions par un appel à l'API de l'admin.

## Logo

`npm run logo -- assets/logo-source.png public/brand` régénère les versions détourées du logo
(`vibratto-logo.png`, `vibratto-logo-sign.png` pour les fonds sombres, `vibratto-logo-light.png`).

## Effet glace

`src/vendor/` contient le GlassSurface (NStore) et la barre de navigation en verre liquide, utilisés tels quels.

## Référencement Google

`npm run build` lit le catalogue Firestore et génère dans `dist/` :

- une vraie page HTML (réponse 200) pour l'accueil, la boutique, le contact, chaque catégorie et **chaque produit**,
  avec titre, description, mots-clés, adresse officielle (canonical), carte de partage (Open Graph) et
  données structurées schema.org (`ClothingStore`, `Product` avec prix en DZD et stock, fil d'Ariane) ;
- les photos produits en fichiers `/img/produit/<slug>-<n>.webp` (Google Images) ;
- `sitemap.xml` (avec photos et dates) et `robots.txt`.

Les textes et mots-clés des catégories sont dans `CATEGORY_SEO` de `scripts/postbuild.mjs`.
L'action GitHub `.github/workflows/deploy.yml` reconstruit et publie le site à chaque push et chaque nuit,
pour que les nouveaux produits soient ajoutés au sitemap sans rien faire.

// GitHub Pages (domaine vibratto.store) : chaque URL profonde (/produit/...) tombe sur 404.html,
// copie de index.html : l'application React lit l'URL et affiche la bonne page.
// Les pages fixes ont en plus leur propre copie, pour répondre « 200 » (et non 404) à Google.
import { copyFileSync, mkdirSync, writeFileSync } from 'node:fs';
copyFileSync('dist/index.html', 'dist/404.html');
writeFileSync('dist/.nojekyll', '');
const pages = ['boutique', 'contact', 'panier', 'checkout', 'admin',
  'categorie/vestes', 'categorie/pantalons', 'categorie/t-shirts', 'categorie/baskets', 'categorie/casquettes'];
// « boutique.html » : GitHub Pages sert /boutique sans ajouter de « / » à la fin.
for (const p of pages) {
  if (p.includes('/')) mkdirSync(`dist/${p.slice(0, p.lastIndexOf('/'))}`, { recursive: true });
  copyFileSync('dist/index.html', `dist/${p}.html`);
}
console.log(`404.html, .nojekyll et ${pages.length} pages fixes prêts`);

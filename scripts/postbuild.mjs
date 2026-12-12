// GitHub Pages (domaine vibratto.store) : chaque URL profonde (/produit/...) tombe sur 404.html,
// copie de index.html : l'application React lit l'URL et affiche la bonne page.
// Les pages fixes ont en plus leur propre copie, pour répondre « 200 » (et non 404) à Google.
import { copyFileSync, mkdirSync, writeFileSync } from 'node:fs';
copyFileSync('dist/index.html', 'dist/404.html');
writeFileSync('dist/.nojekyll', '');
const pages = ['boutique', 'contact', 'panier', 'checkout', 'admin',
  'categorie/vestes', 'categorie/pantalons', 'categorie/t-shirts', 'categorie/baskets', 'categorie/casquettes'];
for (const p of pages) {
  mkdirSync(`dist/${p}`, { recursive: true });
  copyFileSync('dist/index.html', `dist/${p}/index.html`);
}
console.log(`404.html, .nojekyll et ${pages.length} pages fixes prêts`);

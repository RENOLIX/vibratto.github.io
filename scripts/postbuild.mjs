// GitHub Pages : chaque URL profonde (/produit/..., /categorie/...) tombe sur 404.html,
// qui est une copie de index.html : l'application React lit l'URL et affiche la bonne page.
import { copyFileSync, writeFileSync } from 'node:fs';
copyFileSync('dist/index.html', 'dist/404.html');
writeFileSync('dist/.nojekyll', '');
console.log('404.html et .nojekyll prêts');

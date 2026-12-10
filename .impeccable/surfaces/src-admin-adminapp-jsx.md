---
version: 1
slug: "src-admin-adminapp-jsx"
primary_target: "src/admin/AdminApp.jsx"
related_targets: ["src/admin"]
---

Scope: back-office /admin (connexion, tableau de bord, produits, stock, commandes, catégories, livraison, équipe). Mode: Operate. Users: le gérant de la boutique et ses employés, autant sur téléphone (en boutique, lumière du jour) que sur PC. Rôles : admin = tout ; employé = produits, stock, commandes. Données Firebase (Auth e-mail + mot de passe, Firestore ; photos compressées en WebP dans Firestore, plan gratuit).

## Direction contract

THESIS: L'arrière-boutique de la vitrine. Le catalogue se gère en regardant les pièces : une grille de photos accrochées comme sur les cimaises de la boutique, le stock écrit sur chaque photo, et la fiche qui s'ouvre en panneau latéral sans quitter la vitrine. Refuse le tableau de bord SaaS générique (cartes KPI arrondies, sidebar bleue, icônes colorées).
OWN-WORLD: monde du site conservé : craie #f3f2ee en fond, blanc pour les panneaux, encre #141414, graphite #0f0f10 pour le rail de navigation (le mur de la boutique) avec le logo clair, filets #dddbd5 1px, argent #a9abae. Jost pour toute l'interface, Marcellus seulement pour le titre de page. Une seule couleur d'action : l'encre (boutons pleins noirs) ; les statuts de commande en teintes sourdes (ardoise, ambre, vert sauge, brique) en pastille avec libellé. Angles vifs sur les photos, rayon 10px sur les contrôles. Chiffres tabulaires partout.
STORY: le gérant se connecte, voit ce qui attend (nouvelles commandes, ruptures), ajoute une pièce avec photos prises au téléphone, ajuste le stock par taille, traite les commandes statut par statut, règle catégories, tarifs des 58 wilayas et équipe.
FIRST VIEWPORT: PC : rail graphite 248px à gauche (logo, 7 entrées, compte en bas) ; en haut du contenu, titre Marcellus « Produits », recherche, filtres catégorie et marque, bouton noir « Ajouter un produit » à droite ; dessous, grille de photos 4:5 (4 à 5 colonnes) avec marque, nom, prix et stock total sur chaque carte, pastille « Rupture » ou « Stock bas ». Téléphone : barre du haut avec titre et bouton +, grille 2 colonnes, menu en tiroir graphite. Le panneau d'édition glisse de la droite (plein écran sur téléphone).
FORM: vitrine photos, position 6 de ma liste ; seed:8c21a42158a726b1
FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

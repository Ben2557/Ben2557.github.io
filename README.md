# Portfolio de Benjamin BRUAT

En ligne : https://ben2557.github.io

Site statique en HTML, CSS et JavaScript, sans dépendance ni étape de compilation.

- une page HTML par onglet, `index.html` étant l'accueil ; l'onglet Projets regroupe `projets.html` (professionnels et études) et `projets-personnels.html`
- `projet-*.html` : une page détaillée par projet, avec un schéma à explorer
- `style.css` : mise en forme, avec les couleurs des modes clair et sombre en tête de fichier
- les PDF et les sites externes s'ouvrent dans un nouvel onglet : ajouter `target="_blank" rel="noopener"` et `<span class="sr"> (nouvel onglet)</span>` à chaque nouveau lien
- `site.js` : bouton clair/sombre, menus, schémas à explorer et animations (jouées trois fois, coupées si le visiteur demande moins d'animations)
- `mentions-legales.html`, `404.html` (page d'erreur, adresses absolues), `sitemap.xml` et `robots.txt` (à compléter à chaque nouvelle page)
- `assets/images/` : photos, icône et image d'aperçu
- `assets/videos/` : vidéo du tube mobile
- `assets/docs/` : documents PDF, informations sensibles masquées ; `couvertures/` contient une page de chaque PDF, en image

La barre du haut et le pied de page sont répétés dans chaque page : une modification doit être reportée dans tous les fichiers HTML.

Pour le voir en local, ouvrir `index.html` dans un navigateur.

## Crédits

- `assets/images/parrot-disco.jpg` : Maurizio Pesce, CC BY 2.0, via Wikimedia Commons
- `assets/images/dji-mini-3.jpg` : ZLEA, CC BY-SA 4.0, via Wikimedia Commons
- `assets/images/silent-hunter-3.jpg` et `silent-hunter-4-gold.jpg` : jaquettes © Ubisoft
- Contours des cartes : IGN, Admin Express, Licence ouverte

## Aperçu des liens

Les balises `og:url` et `og:image` de chaque page contiennent `https://ben2557.github.io/`. À modifier si le site est publié à une autre adresse.

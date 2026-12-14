# Prosjektsiden

Karusellen på [khhashi.github.io/Khhashi/projects](https://khhashi.github.io/Khhashi/projects/), laget med Next.js og TypeScript.

## Endre prosjektene

Prosjektene står i `app/projects.ts`, og bildene i `app/images/`.

## Kjør lokalt

```bash
cd site
npm install
npm run dev
```

Åpne <http://localhost:3000/Khhashi/projects/>.

## Publisering

Siden eksporteres som statiske filer. Når endringer i `site/` kommer til `main`, bygger GitHub Actions siden og legger den i `projects/`, som GitHub Pages viser. Du kan også gjøre det selv med `npm run publish-site`.

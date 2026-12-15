# Quiz – Naturen jobber

Åpne `index.html` med Live Server for å prøve quizen. Trykk **Start quiz** for å vise første spørsmål.

## Bygg inn quizen

Legg inn dette på vertssiden der quizen skal vises.

```html
<script src="https://naturen-jobber-quiz.felleseggedosis.workers.dev/embed.js"></script>
```

Skriptet legger inn en iframe med startknappen og tilpasser høyden når innholdet endrer seg.

### Åpne quizen over hele siden

Bruk dette skriptet på vertssiden for fullskjermsvisning. **Start quiz** ligger i den innbygde iframen. **Tilbake** lukker quizen, og du kan fortsette der du slapp ved å åpne den igjen.

```html
<script src="https://naturen-jobber-quiz.felleseggedosis.workers.dev/embed-overlay.js"></script>
```

### Bygg inn med bare iframe

Hvis vertssiden bare tillater iframe-kode, kan du bruke quizadressen direkte og angi høyden i innbyggingen.

```html
<iframe
    src="https://naturen-jobber-quiz.felleseggedosis.workers.dev/"
    title="Naturen jobber – quiz"
    style="display: block; width: 100%; height: 740px; border: 0;"
></iframe>
```

## Publiser en oppdatering

Kjør `npx wrangler deploy` fra prosjektmappen med tilgang til Eggedosis sin Cloudflare-konto. `wrangler.toml` definerer Worker-navnet, og `.assetsignore` velger hvilke filer som publiseres.

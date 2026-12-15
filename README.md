# Naturen jobber Quiz

Naturen jobber is a responsive quiz designed to be embedded in another website. Visitors can take the quiz directly on the page or open it in a full-screen overlay. The current questions are sample content for testing the quiz flow.

[Try the quiz preview](https://naturen-jobber-quiz.felleseggedosis.workers.dev/)

## Embed the quiz

### Full-screen overlay

Place this code where the start banner should appear. Visitors can open the quiz, return to the page and pick up where they left off.

```html
<script src="https://naturen-jobber-quiz.felleseggedosis.workers.dev/embed-overlay.js"></script>
```

### In-page quiz

Use this code to display the quiz within a section of the page. The embed adjusts its height as visitors move through the quiz.

```html
<script src="https://naturen-jobber-quiz.felleseggedosis.workers.dev/embed.js"></script>
```

### Plain iframe

If the website accepts iframe code only, use this version and adjust the height to fit the page.

```html
<iframe
    src="https://naturen-jobber-quiz.felleseggedosis.workers.dev/"
    title="Naturen jobber – quiz"
    style="display: block; width: 100%; height: 740px; border: 0;"
></iframe>
```

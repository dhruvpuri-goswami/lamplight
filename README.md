# Lamplight

Write by lighthouse light. Every page you finish floats out to sea as a paper lantern, and any page can be saved as a PDF.

**[Open Lamplight](https://dhruvpuri-goswami.github.io/lamplight/)**

[![A striped lighthouse at dusk with paper lanterns floating on the sea](preview.png)](https://dhruvpuri-goswami.github.io/lamplight/)

Made by [Dhruvpuri Goswami](https://github.com/dhruvpuri-goswami).

## What you can do

- Write journals, notes, essays and letters. The lamp throws sparks as you type, and each word plays its own note.
- Open a page by clicking its lantern. The colour shows the type of page.
- Drag to look around, scroll to zoom, and click the sea, the sky or the boat.
- Switch between dusk, clear night, rain and snow.
- Search your pages, and watch the matching lanterns stay lit.
- Download one page or all of them as a PDF, on four kinds of paper.

Start a line with `#` for a heading, `-` for a bullet, `[ ]` or `[x]` for a task, or `>` for a quote.

## Your writing stays with you

There is no server and no account. Pages are saved in your browser's local storage, so they don't sync between devices, and clearing your site data deletes them. Download a PDF of anything you want to keep.

Fonts and libraries load from Google Fonts and cdnjs.

## Run it

There is no build step. From this folder:

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Page structure and styles |
| `scene.js` | The lighthouse, sea, weather and lanterns |
| `app.js` | Writing, sound, saving and search |
| `pdf.js` | Page layout, preview and PDF export |

## Credits

Built with [Claude Code](https://claude.com/claude-code), [three.js](https://threejs.org) and [jsPDF](https://github.com/parallax/jsPDF). The first version was inspired by [a reel by @anshmehra.in](https://www.instagram.com/reel/DhRvnBNuxUN/).

## License

[MIT](LICENSE)

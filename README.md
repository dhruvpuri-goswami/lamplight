# Lamplight

A vintage typewriter for journals, notes, essays and letters. You type at a 3D desk at night, and finished pages fold themselves into an archive.

**[Open Lamplight](https://dhruvpuri-goswami.github.io/lamplight/)**

[![The Lamplight desk](preview.png)](https://dhruvpuri-goswami.github.io/lamplight/)

## What it does

- A moving sheet, uneven ink, key clacks and a margin bell
- A searchable archive you can filter by type
- PDF download of one page or the whole archive, on typewriter, essay or notebook paper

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
| `scene.js` | The 3D desk and its animations |
| `app.js` | Typing, sound, saving and the archive |
| `pdf.js` | Page layout, preview and PDF export |

## Credits

Inspired by [a reel by @anshmehra.in](https://www.instagram.com/reel/DhRvnBNuxUN/). The code and artwork here are original. Built with [Claude Code](https://claude.com/claude-code).

Uses [three.js](https://threejs.org), [jsPDF](https://github.com/parallax/jsPDF), and the Special Elite, Courier Prime, EB Garamond and Kalam fonts.

## License

[MIT](LICENSE)

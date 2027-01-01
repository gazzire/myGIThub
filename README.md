![myGIThub](capa-mygithub-animado.gif)

# myGIThub

[![Ler em Português](https://img.shields.io/badge/Ler_em-Portugu%C3%AAs-2ea44f)](README.pt-BR.md)

Your GitHub library, shown as books.

<p align="center">
  <a href="https://gazzire.github.io/myGIThub/">
    <img src="https://img.shields.io/badge/OPEN_MY_LIBRARY-e50914?style=for-the-badge" alt="Open my library" width="460">
  </a>
</p>

Each person enters their own GitHub username, with no password and no key, and sees their public repositories as books on a dark shelf, with a featured book, rows and colored covers. You can search, save favorites on your own device and open each book on GitHub.

## How to use

1. Open the app page.
2. Type your GitHub username.
3. Tap Enter my library.
4. Tap a book to see its details, save it as a favorite or open it on GitHub.

Next time on the same device the library opens by itself. To change, tap Switch user. The site starts in English and has a button for Portuguese.

Favorites stay on each person's device, separated by username. Nothing is sent to a server of ours: the reading is done directly from the public side of GitHub.

If the name has no public repositories, the page says which name was used and stays on the entry screen.

With no connection, or when GitHub asks for a pause, the notice shows in the chosen language.

On phones, the search box has its own full-width row.

The book details scroll when they do not fit on screen.

On phones, the name on the cover is smaller so it does not break mid-word.

## Files

- `index.html`: the page.
- `estilo.css`: the dark bookshelf look.
- `aplicativo.js`: sign in by username, repository reading, favorites, search, details and languages.

## Tests

```
node --test test_entrada.mjs test_idioma.mjs
python -m unittest test_estilo
```

## License

MIT. See [LICENSE](LICENSE).

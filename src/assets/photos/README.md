# Photos (optional)

Put your own photos here, for example `photos/together.jpg`.

To use one on a Safety Hub card, import it in `src/SafetyHub.jsx` and set the card's `img`:

    import myPhoto from './assets/photos/together.jpg';
    { img: myPhoto, title: '...', caption: '...' }

If a card has no `img`, it shows one of the SVG illustrations instead.

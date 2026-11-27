# joyboy

Personal portfolio of **joyboy**, video editor: a calm medieval lo-fi village in pixel art.
Scrolling the page makes the wandering bard walk the street; each stop is a part of the portfolio.

## Run locally

```sh
python3 -m http.server 8090
```

Open http://localhost:8090 (a server is needed: the canvas reads the sprites and the video).
Add `?p=0..1` to jump to a point of the walk while developing (e.g. `?p=0.73` = quest board), and `?lang=en` / `?lang=pt` to force a language.



## Structure

- `index.html` – page and the HTML panels (copy is in Portuguese, it's what visitors read)
- `style.css` – panels, timeline, modals
- `main.js` – the scene: parallax layers, the bard, lights, fireflies, timeline, cuts, razor cursor, render bar, synthesised lo-fi
- `assets/` – pixel art made with PixelLab (original character "o andarilho joyboy", id `6a273ff2-1f38-4fc3-b910-ac4bf3fdefe0`), the Shaco x Ezreal opening and three thumbnails

## Stops (world x in `main.js` → `STATIONS`)

1. Tavern – intro, lute toggles the lo-fi
2. Street theatre – the opening plays on the cloth; click opens it with sound + YouTube link
3. Library – the three videos with YouTube links and the channels
4. Quest board – what every edit goes through
5. Render campfire – render bar, then e-mail and the platform link

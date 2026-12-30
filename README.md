# LittleRed's World

### ▶ [Try it in your browser](https://schievelbein.github.io/littlered-world/)

It opens with one click. Best on a computer or tablet; the first load takes a few seconds.

A small dragon who lives his own life in a 3D valley, made as a living background for a touch screen. He walks, swims, flies, burns the odd bush, collects treasure, chases thieves and sleeps in his cave at night. Your icons and gauges float on top.

![The valley with the demo screen around it](docs/screenshot-valley.jpg)

It runs in a normal web browser, with no game engine and no downloads at run time. Everything except the dragon model is made in code: the landscape, trees, animals, weather, fire, water and sounds.

**The code was written by Claude (Anthropic's AI model), working in conversation with the owner of a home tablet.** How that went, and what we learned, is in [docs/HOW-IT-WAS-MADE.md](docs/HOW-IT-WAS-MADE.md).

## Run it yourself

You need [Python](https://www.python.org/) or any other simple web server. Opening `index.html` directly from disk does not work, because browsers block loading the model that way.

```
git clone https://github.com/Schievelbein/littlered-world.git
cd littlered-world
python3 -m http.server 8000
```

Then open <http://localhost:8000>. Click once so the browser allows sound.

- Click the world next to the dragon: a list of 18 commands opens.
- Click the dragon: his diary opens.
- Drag to look around, scroll to zoom.
- Leave it alone: he finds something to do.

The icons, status lights and gauges are examples with made-up values. Change them in `demo-portal.js`.

## What happens in the valley

| | |
|---|---|
| **The dragon** | Rests by the fire, drinks, dances, swims, flies over the mountains, hops to the lighthouse island |
| **His hoard** | Finds treasure, carries it to the cave and counts it. A crow and a raccoon try to steal it |
| **Neighbors** | Bunnies he can befriend with presents, squirrels, deer, elk, a bear, beavers, fish, birds, a shark fin |
| **Weather** | Snow, rain and thunderstorms, by season. Snow settles and melts |
| **Time** | Follows the real clock: sunrise, evening light, stars, the real phase of the moon |
| **Holidays** | A calendar of US holidays decorates the valley |
| **Status** | The lighthouse color and the size of the campfire can show the state of a real computer |

There are also a few surprises. They are not listed here on purpose.

## The dragon in this repository

![The stand-in dragon](docs/screenshot-dragon.jpg)

The real LittleRed is based on a drawing by a friend, so his model is **not** included. The dragon here is a simple stand-in made for this project. It has the same skeleton and the same movements. To use your own model, see [docs/YOUR-OWN-DRAGON.md](docs/YOUR-OWN-DRAGON.md).

## Changing things

```
npm install
npm run build     # src/ becomes dist/lrd-world.js
npm start         # serves the folder on port 8000
```

Each part of the world is one file in `src/`, called a pack. A pack is a function that receives the world `W` and adds to it.

| File | What it does |
|---|---|
| `world.js` | The core: ground, lake, cave, camera, daylight, and the "brain" that picks what he does next |
| `packs.js`, `foliage.js`, `forest.js`, `mouth.js` | Campfire, cave life, trees, grass, flowers, the cave entrance |
| `water.js`, `clouds.js`, `weather.js`, `fire.js` | Waterfall and swimming, clouds, weather, flames and smoke |
| `flight.js` | Flying, with a camera that switches between watching him and seeing what he sees |
| `critters.js`, `animals.js`, `squirrels.js` | The neighbors |
| `hoard.js` | Treasure, thieves, gifts and his memory |
| `night.js`, `holidays.js` | Night sky, status lights, holiday calendar |
| `sound.js` | Every sound, made with the Web Audio API |

A new action is short. This one makes him walk to a spot and roar:

```js
export function hello(W) {
  W.acts.hello = {
    name: "Hello", say: "Saying hello", len: 4,
    goal: () => [2, 6],                 // where he walks first
    begin: () => W.clip("Roar"),        // when he gets there
    run: (dt, t) => {},                 // every frame
  };
}
```

Add it to the list in `src/main.js`, build, and he will do it from time to time. In the browser's console you can start it with `document.querySelector("iframe").contentWindow.LRW.start("hello")`.

## Connecting it to something real

`demo-host.js` stands in for a small server. To use a real one, answer these addresses and remove that script:

| Address | Purpose |
|---|---|
| `GET /local/life`, `POST /local/life` | His memory, one JSON object. Refuse a save whose `rev` is not higher than the stored one |
| `GET /local/diary` | `{ "pages": [{ "date", "title", "text", "foot" }] }` |
| `POST /clientlog` | One line of text for your log |

From the page around the world, `LRW.status({ ok: "green", gpu: 40 })` sets the lighthouse and the campfire. `ok` can be `green`, `amber`, `red` or `gray`. `LRW.room("away")` keeps him quiet when nobody is there.

For your own birthday, set `window.LRW_BIRTHDAY = 1224` (month and day) before the world loads.

## What it needs

It was built for a tablet from 2019 with built-in graphics, where it runs at a steady 30 pictures per second. Most computers from the last ten years should be fine. If a device gets warm, that is the first thing to watch.

## License

[MIT](LICENSE) for everything in this repository. It uses [three.js](https://threejs.org/), see [THIRD-PARTY.md](THIRD-PARTY.md). "LittleRed" as a character and his original artwork are not part of this license.

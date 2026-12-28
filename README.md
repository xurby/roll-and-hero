# Roll & Hero

An FL game with side quests, invasions, modifiers, cards and reward rounds.

**[Download the latest release (Windows, Linux and browser)](https://github.com/xurby/roll-and-hero/releases/latest)**

![Roll & Hero in its 8-bit style: the board between the Settings menu and Game settings with its quick settings, with the snowy night landscape behind them](docs/screenshot.png)

## Features

### The Game
- **Roll and watch:** roll the die and watch the video on the space you land on. Get videos from the [round packs](#round-packs).
- **Checkpoints:** spaces 1, 25, 50, 75 and 100 play their own videos.
- **Boss rounds:** a boss video plays before checkpoints 25, 50, 75 and 100. Lose to a boss and you go back to the last checkpoint. Without boss videos, the hardest round you haven't landed on this run plays.
- **Invasions:** a short clip can interrupt your video, which then continues where it stopped. They can also come between rolls.
- **Creatures:** a fairy, a ghost and the section demons move on the board between turns. The fairy gives a rare card, the ghost makes you play a round you skipped, and a section demon steals a card or invades you.
- **Scrambled and Tilted boards:** the Scrambled board shuffles the numbers, except the checkpoints. The Tilted board turns the route the way the Tilted Die card does.
- **Modifiers:** speed-ups, slow-downs, bursts, captions and video cuts during a round. One of the video cuts, Instant Replay, repeats the fastest part of the video a few times in a row.
- **Rewards:** win the run for a reward video, then **keep playing** or start a new run.
- **Records:** your best runs are kept.

### The Board
![The 3D board in the 8-bit style with the hero on space 6, ladders, chests, wells, towers and skulls on it, and four cards in the hand below: Fly Swatter, Chopsticks, Monkey's Paw and Precise Die](docs/board-cards.png)

The board can be flat or **3D**. In 3D each row sits a step higher than the last, climbing to 100, and the camera follows your hero, who jumps from space to space. The objects on it move: chests shake, tower flags wave, altar candles flicker and fountains run. With **Boss rounds** on, a boss sits on each boss checkpoint, in a different color for each one. Turn it on in **Colors & background → Style → 3D board**, or load the **3D** menu preset. **Board animations** in the same place turns the moving objects off on either board.

- **Ladders:** climb 1 or 2 rows. You watch every video on the way.
- **Chests:** open one for a random card or an invasion.
- **Merchants:** pick 1 of 2 cards and watch one extra video to get it.
- **Traveling Merchant:** she can appear after a round.
- **Wells:** add 10 seconds to your rest, with a chance of falling to the row below.
- **Letters:** choose 1 of up to 3 side quests you haven't done this run.
- **Altars:** play 4 random rounds to take any card in the game.
- **Holy fountains:** remove a card that lasts the run, for a price.
- **Cursed spaces:** land on one and pick a curse for that round.
- **Towers and side quests:** finish a quest video to get its reward item.

Hover over a space to see what's on it and which videos can play there.

To build your own map, turn on **Game settings → Mapping → Mapper mode** before a run and click a space to add or remove objects. Save the map in a game preset to share it.

### Customization
- **Your videos:** name them by number (`42.mp4` plays on space 42), or let the game place them. Zip files work too.
- **Favorites:** heart videos to see them more often, or give them a thumbs-down to see them less. To see your list, click the heart or thumbs-down in the menu under **Videos → Other options**.
- **Characters:** companions talk to you between rolls. The game comes with one for each part of the board. Add your own pictures and lines, and choose who speaks after checkpoints.
- **Look:** 8-bit or smooth style, a flat or 3D board, a pixel-art landscape, a painted background or your own picture, and your own colors.
- **Fonts:** pick the text and title fonts, or use your own font file.
- **Board music:** built-in tracks or a folder of your own music.
- **Video size:** fullscreen, or fitted to the window. The button next to the video volume switches to fullscreen during a video, and Esc leaves it. The ↑ and ↓ keys change the video volume.
- **Devices:** a `.funscript` with the same name as a video drives a device connected through [Intiface Central](https://intiface.com/central/).
- **Sounds:** a volume for each sound.
- **Presets:** save your setups with a description and share them.
- **Christmas decorations:** in December the board has lights and the title a hat. Click the lights to remove them.

### Quality of Life
- **Even volume:** quiet and loud videos play at the same level.
- **Continue a run:** pick up from your last checkpoint or the space you left.
- **Auto roll:** when the rest time runs out, the game picks for you and rolls.
- **Strict rest:** an option where the time you spend picking a card comes off your next rest.
- **Locked settings during a run:** Game settings lock once you roll. **Finish this run** ends it early without adding it to your records.
- **Save backup:** keep your progress and settings in one file.
- **Error messages:** if a video can't play, the game says why and offers another one.

## Change the look

<table>
  <tr>
    <td width="50%"><img src="docs/looks-picture.jpg" alt="The smooth style with an anime picture behind a see-through board"><br><sub><b>Your own picture</b> behind a see-through board, in the smooth style</sub></td>
    <td width="50%"><img src="docs/looks-forest.jpg" alt="The 8-bit style in the pixel-art pine forest"><br><sub><b>8-bit style</b> in the pine forest. The background changes as you climb.</sub></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/looks-autumn.jpg" alt="The Autumn preset: golden and rust spaces, with the landscape repainted to match"><br><sub><b>The Autumn preset</b>: the board colors also tint the landscape</sub></td>
    <td width="50%"><img src="docs/looks-classic.jpg" alt="The Classic colors on a plain dark page"><br><sub><b>Classic colors</b> on a plain dark page</sub></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/looks-3d.jpg" alt="The 3D board in the 8-bit pine forest, with the hero on space 26 and four cards in the hand"><br><sub><b>3D board</b> in the pine forest. Each row sits a step higher, and the camera follows your hero.</sub></td>
  </tr>
</table>

What you can change:
- **Style:** 8-bit or smooth.
- **24 colors**, each with its own opacity.
- **Backgrounds:** 8 pixel-art landscapes, 4 painted pictures or your own pictures, one for each part of the board if you like.
- **Background effects:** shooting stars, fireflies and snow.
- **The board:** flat or 3D, snow, ladder styles, space colors and board animations.
- **Presets:** 5 built-in looks, plus your own.

## Share your game settings

Export your game settings as a file so other people can play with them.

A game preset holds the rules: modifiers, invasions, cards, map objects, checkpoints and auto roll.

- **FL Classic**, **Normal** and **Boss** come with the app.
- Make your own in **Game settings** with **Save new**.
- Share it with **Export** (a file) or **Copy** (text).
- Others load it with **Import** or **Paste**.
- Shared files are safe to load: the game doesn't go online or open links inside them.

## Download

Download the apps from the [Releases](https://github.com/xurby/roll-and-hero/releases/latest) page. The latest version is [v1.14.0](https://github.com/xurby/roll-and-hero/releases/tag/v1.14.0):

- **Windows:** [`RollAndHero-Windows.7z`](https://github.com/xurby/roll-and-hero/releases/latest/download/RollAndHero-Windows.7z). On an up-to-date Windows 11, right-click it → **Extract All**. On Windows 10 (or if that option is missing), open it with [7-Zip](https://www.7-zip.org/). Then run `roll-and-hero.exe` in the extracted folder. Windows may say "Windows protected your PC" because the app isn't signed. Click **More info → Run anyway**.
- **Linux:** [`RollAndHero-Linux.tar.xz`](https://github.com/xurby/roll-and-hero/releases/latest/download/RollAndHero-Linux.tar.xz). Extract it (`tar -xf RollAndHero-Linux.tar.xz`) and run `./start-roll-and-hero.sh`.
- **Browser:** [`RollAndHero-Browser.html`](https://github.com/xurby/roll-and-hero/releases/latest/download/RollAndHero-Browser.html). It needs no install. Open it in Chrome or Edge, which can remember your video folders between visits.

### Round packs

Videos you can play with the game.

**Compiled for this version:**

- **CG rounds:** [Google Drive](https://drive.google.com/file/d/1aUYTkqo0jp7jQbZGWfXP519l4tzs9E0q/view?usp=sharing) (recommended) · [MEGA](https://mega.nz/folder/Wo4EwKrD#5-isy_VDgJ9W0qvbqLqFFg) · [Pixeldrain](https://pixeldrain.com/l/JgniXdeu)
- **3D rounds:** [Pixeldrain](https://pixeldrain.com/l/zd6mRZca) (recommended) · [MEGA](https://mega.nz/folder/H1xHlRwI#3dQ5StyiFi8oqOSSaPAv6w)
- **Bliss rounds** (with a beat bar): [Pixeldrain](https://pixeldrain.com/l/4PHssvqt)
- **Heaven rounds** (no beat bar): [Pixeldrain](https://pixeldrain.com/l/Aon6wpFC)
- **Auxiliary rounds:** invasions, boss rounds, merchant rounds, checkpoints and rewards. [MEGA](https://mega.nz/folder/ToQRlAKC#GoI_WaqJzZOqRXsX3sxjOg) (recommended) · [Google Drive](https://drive.google.com/file/d/1ueCMtKYQZU9Nm2oitz_8Yy-ZIN7xz2mb/view?usp=sharing) · [Pixeldrain](https://pixeldrain.com/u/tQsHWE9S)
- **Invasions:** [Pixeldrain](https://pixeldrain.com/l/vZFSoXSK) · [MEGA](https://mega.nz/folder/UgFDkB5Z#Gd90UykJJO0T6PmWOV38aQ)

**Rounds only:**

- **Original FL:** [MEGA 1](https://mega.nz/folder/ckNSjADD#sh8KuJGzKGlYgKDv25kiFQ) · [MEGA 2](https://mega.nz/folder/EpNkjY7I#yNNrmuaoK_YlZq5weeuePA)
- **Alternate rounds:** [MEGA](https://mega.nz/folder/wNByCbRK#z5B7Z82RTQvUIe64I_0Q8w)
- **Remaster rounds:** [Google Drive 1](https://drive.google.com/file/d/1ff7Qhi4UWLVla5XFiw-gTgjAyRrdc9IB/view) · [Google Drive 2](https://drive.google.com/file/d/1CECGmg8cVzXQeah5vAoiPzJY0-sveMhx/view)
- **Side quests:** [MEGA](https://mega.nz/folder/lwNUkCbY#6YiD7RwGKwmqKBKCP1vs3Q/folder/ZxF13Sab)

## Getting started

1. Open the **cog** menu and add your video folders under **Videos**. The desktop app remembers them.

   <img src="docs/adding-folder.gif" width="300" alt="Adding a folder of videos under Videos in the cog menu, then choosing how its videos are sorted">

2. Choose how the game plays in **Game settings**, or load one of its presets.
3. Press **Roll dice** (or `R`).

Keys: `R` roll · `Z` accept · `X` decline · `1`–`9` items · `Space` I lost (or I win! during a reward video).

The **How to play** button and the **?** buttons in the menus explain the rest.

## Ready-made packs

You can share the game and its videos as one folder. Put the app and the video folders in the same folder (or the app one level down), and add a `roll-and-hero-pack.json` next to the app that says which folder is what:

```json
{
  "id": "my-pack",
  "version": 1,
  "characters": ["Characters"],
  "numbered": ["Numbered"],
  "unnumbered": [{ "name": "Rounds", "folders": ["Rounds/Easy", "Rounds/Hard"], "sortBy": "length" }],
  "checkpoints": ["Checkpoints"],
  "invasion": ["Invasions"],
  "merchant": "Merchant",
  "reward": "Rewards",
  "sidequests": "Side quests"
}
```

Paths are relative to the folder that holds the `.json`, and every entry is optional. `sortBy` is `length`, `bpm` or `mix` (with `mixWeight` from 0 = BPM only to 100 = length only). The first time the app starts from the pack, it adds all of these folders. Raise `version` to set it up again. A pack keeps its own settings, separate from any other copy of the game on the same PC.

## Project layout

| Path | What it is |
|---|---|
| `index.html` | The whole game: one self-contained page (HTML, CSS and JavaScript, fonts included) |
| `main.js` | The desktop app's window (Electron): the folder dialog, reading picked folders by path, and ready-made packs |
| `preload.js` | Lets the page go fullscreen while a video plays, pick several folders at once, and read them |
| `assets/` | App icons |
| `packaging/` | The Linux launcher and the README files that go inside the downloads |
| `scripts/build.sh` | Builds both apps into `releases/` (ignored by git; the builds go on the Releases page) |
| `scripts/pack7z.py` | Packs the Windows app into a small `.7z` |
| `test/` | Tests for the game rules (`npm test`) |
| `.github/workflows/build.yml` | Builds the apps on GitHub and attaches them to releases |

## Development

You need [Node.js](https://nodejs.org/) 20 or newer, and Python 3 with `py7zr` (`pip install py7zr`) to build the apps.

```sh
npm install        # once
npm start          # run the desktop app from the source
npm test           # run the tests
npm run build      # build releases/RollAndHero-Windows.7z and releases/RollAndHero-Linux.tar.xz
```

`npm run build` runs `scripts/build.sh`, so it needs a shell with `tar` and `xz`: Linux, macOS or WSL. Both apps can be built from any of these, and building the Windows app doesn't need Wine. Packing takes a few minutes because it uses the strongest compression.

**Download size:** the apps are packed as `.7z` and `.tar.xz`, unused Electron files are left out, and Electron is pinned to one version. Builds go on the Releases page, not in git.

To change the game, edit `index.html` and open it in a browser to test it. There is no build step.

**Tests:** the game rules that don't touch the page are in the `<script id="rh-logic">` block. `npm test` checks them, that every script parses, and that the save backup covers every setting. GitHub Actions runs the tests before each build.

## Releases

GitHub Actions builds both apps on every push to `main` and keeps them as a downloadable artifact on the workflow run. To publish a release, push a version tag:

```sh
git tag v1.0.0
git push origin v1.0.0
```

The workflow then builds the apps again and attaches `RollAndHero-Windows.7z`, `RollAndHero-Linux.tar.xz` and `RollAndHero-Browser.html` to a GitHub Release for that tag.

## License

[MIT](LICENSE). The fonts embedded in `index.html` (Press Start 2P, Tiny5, Jacquard 12, Jersey 10, Fraunces, IBM Plex Sans and IBM Plex Mono) are under the SIL Open Font License.

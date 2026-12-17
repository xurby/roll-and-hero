# Roll & Hero

An FL game with side quests, invasions, modifiers, cards and reward rounds.

**[Download the latest release (Windows, Linux and browser)](https://github.com/xurby/roll-and-hero/releases/latest)**

![Roll & Hero in its 8-bit style: the board, the Sources & Display menu and Game settings, with the night landscape behind them](docs/screenshot.png)

## Features

### The Game
- **Roll and watch:** roll the die and watch the video on the space you land on. Use the new rounds and the original FL rounds from the [round packs](#round-packs), plus side quests, invasions and, if you want, merchant rounds.
- **Checkpoints:** spaces 1, 25, 50, 75 and 100 play their own videos.
- **Cards:** every 25 spaces you pick 1 of 3 cards, such as Fly Swatter, Hand Slipped, Magic Watch, Golden Ticket, Magpie and 0-9 Dice. Some are used once and others last the whole run. A game preset can also give you **starting cards** for every run.
- **Heroes:** knights with their own powers.
- **Checkpoint gates:** when you reach a checkpoint, a gate opens onto its video.
- **Invasions:** a short clip can interrupt your video at any time. Then your video continues from where it stopped. With **Invasions between rolls** on, one can also play while you wait between rolls.
- **Modifiers:** speed-ups, slow-downs, bursts and captions during a round.
- **Rewards:** win the run and a reward video plays. Then you can **keep playing** around the board in the same run, or start a new one.
- **Records:** the game keeps your best Between Checkpoints, Longest Run and Watch Time.

### The Board
- **Ladders:** climb 1 or 2 rows. You watch every video on the way.
- **Chests:** open one for a random card or an invasion.
- **Merchants:** pick 1 of 2 cards and watch one extra video to get it.
- **Traveling Merchant:** she can appear after a round.
- **Wells:** rest for 10 seconds, with a chance of falling to the row below.
- **Letters:** choose 1 of up to 3 side quests you haven't done this run.
- **Altars:** play 4 random rounds to take any card in the game.
- **Holy fountains:** in the top half of the board. Remove a card that lasts the run, for 3 other cards or one round.
- **Cursed spaces:** marked with a skull. When you land on one, pick a curse for that round: double invasions or double modifiers.
- **Towers and side quests:** finish a quest video to get its reward item.

Hover over a space to see what's on it and which videos can play there.

To build your own map, go to **Game settings → Mapping** and turn on **Mapper mode** before a run. Click a space to place or remove chests, merchants, wells, letters, altars, holy fountains, cursed spaces and ladders. **Lock map** keeps the map, and **Save map layout** stores it in a game preset so you can share it.

### Customization
- **Your videos:** name them by number (`42.mp4` plays on space 42), let the game place them across the board, or drag them onto spaces. Zip files work too.
- **Favorites:** mark videos with a heart and set how often they come up, from never to 10 times as often.
- **Characters:** a companion appears and talks to you between rolls, at checkpoints and after an invasion. Use the animated Demon or add your own pictures and lines. Animated GIFs play too.
- **Look:** the 8-bit style or the smooth one, a pixel-art landscape (meadow, forest, rocks, a tower, the moon and snow) or your own picture, and colors for each part of the page. Presets such as Nightfall and Autumn are included.
- **Fonts:** choose the font for the text and the one for the titles: 8-bit fonts (Tiny5, Press Start 2P, Jacquard 12), smooth ones (Fraunces, IBM Plex Sans, IBM Plex Mono), or a font file of your own (`.ttf`, `.otf`, `.woff` or `.woff2`).
- **Board music:** a track for each part of the board and one for before the run starts, or a folder of your own music.
- **Video size:** fullscreen, or **Adaptive size**, which fits the video to the window and keeps **I lost** on screen.
- **Devices:** add a `.funscript` with the same name as a video (`42.funscript`), and a device connected through [Intiface Central](https://intiface.com/central/) moves with it.
- **Sounds:** separate volumes for the dice, cards, alarms, character voices and more.
- **Presets:** save your setups, switch between them, and share them as a file or as text.

### Quality of Life
- **Even volume:** quiet and loud videos play at the same level.
- **Continue a run:** start again from your last checkpoint or from the exact space you left. Rest between rolls, or let the game roll for you.
- **Auto roll:** every pop-up shows a rest-time bar. When it runs out, the game picks for you and rolls.
- **Locked settings during a run:** after your first roll, Game settings, presets and your hero are locked until the run ends. **Finish this run** ends the run early, and it isn't added to your records.
- **Save backup:** save your unlocks, records and settings to one file and restore them on any PC.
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
</table>

What you can change:
- **Style:** 8-bit (pixel fonts, thick borders, a pixel die) or smooth.
- **24 colors**, each with its own opacity: the four parts of the board, the special spaces, every map object, the page and the text.
- **Backgrounds:** 8 pixel-art landscapes or your own picture, or a different picture for each part of the board that fades in at checkpoints 25, 50 and 75.
- **Background effects:** shooting stars, fireflies, drifting seeds and falling snow.
- **The board:** snow from any row, rope or wooden ladders, spaces colored by their objects, and an option to tint the board with the color of your current section.
- **Presets:** Default, Mountain, Classic, Nightfall and Autumn are included, and you can save your own.

## Share your game settings

Export your game settings as a file so other people can play with them.

A game preset holds the rules of the game: how often captions, speed changes, video cuts and invasions come up, which cards are in the deck and which ones you start with, how many chests, merchants, ladders, wells, letters, altars, holy fountains and cursed spaces are on the board, checkpoints, auto roll, the Ludopath Demon and the Traveling Merchant.

- **FL Classic**, **Casual** and **Normal** come with the app.
- Make your own in **Game settings**: type a name and press **Save new**, or **Save into** the preset you have loaded. Turn on **Save map layout** to also save where the map objects are.
- Share it with **Export** (a file) or the **Copy** icon (as text), at the top of the presets. The **?** next to them lists what a preset saves.
- Others load it with **Import** or the **Paste** icon. Your repeating captions are included. Intro video clips are files on your PC, so they aren't included.
- Shared presets and save backups are safe to load. The game doesn't go online, so it won't open a link inside a file, and names in a file are shown as plain text.

## Download

Download the apps from the [Releases](https://github.com/xurby/roll-and-hero/releases/latest) page. The latest version is [v1.9.2](https://github.com/xurby/roll-and-hero/releases/tag/v1.9.2):

- **Windows:** [`RollAndHero-Windows.7z`](https://github.com/xurby/roll-and-hero/releases/latest/download/RollAndHero-Windows.7z). On an up-to-date Windows 11, right-click it → **Extract All**. On Windows 10 (or if that option is missing), open it with [7-Zip](https://www.7-zip.org/). Then run `roll-and-hero.exe` in the extracted folder. Windows may say "Windows protected your PC" because the app isn't signed. Click **More info → Run anyway**.
- **Linux:** [`RollAndHero-Linux.tar.xz`](https://github.com/xurby/roll-and-hero/releases/latest/download/RollAndHero-Linux.tar.xz). Extract it (`tar -xf RollAndHero-Linux.tar.xz`) and run `./start-roll-and-hero.sh`.
- **Browser:** [`RollAndHero-Browser.html`](https://github.com/xurby/roll-and-hero/releases/latest/download/RollAndHero-Browser.html). It needs no install. Open it in Chrome or Edge, which can remember your video folders between visits.

### Round packs

Videos you can play with the game:

- **Original FL:** [MEGA 1](https://mega.nz/folder/ckNSjADD#sh8KuJGzKGlYgKDv25kiFQ) · [MEGA 2](https://mega.nz/folder/EpNkjY7I#yNNrmuaoK_YlZq5weeuePA)
- **Alternate rounds:** [MEGA](https://mega.nz/folder/wNByCbRK#z5B7Z82RTQvUIe64I_0Q8w)
- **Remaster rounds:** [Google Drive 1](https://drive.google.com/file/d/1ff7Qhi4UWLVla5XFiw-gTgjAyRrdc9IB/view) · [Google Drive 2](https://drive.google.com/file/d/1CECGmg8cVzXQeah5vAoiPzJY0-sveMhx/view)
- **Side quests:** [MEGA](https://mega.nz/folder/lwNUkCbY#6YiD7RwGKwmqKBKCP1vs3Q/folder/ZxF13Sab)
- **Full game, CG and 3D rounds (older version set-up):** [MEGA](https://mega.nz/folder/GhBn0TJb#jSIPZ2lrn5DU5f4zkKJzYA)
- **3D rounds only:** [Pixeldrain](https://pixeldrain.com/l/rcvRLaCy)
- **CG rounds only (older version set-up):** [Google Drive](https://drive.google.com/file/d/1qX4wRHJTSZjLQu1_0K5euZ1ew-tPVNxD/view?usp=sharing)

> **Note:** the full-game MEGA pack and the Google Drive pack come with an older version of the game. For the newest version, download the app [above](#download) and play the pack's rounds in it.

## Getting started

1. Open the **cog** menu and add your video folders under **Videos and characters**. In the desktop app, **Select folders…** opens the Windows folder dialog so you can pick several folders at once (Ctrl or Shift + click), and **Add every folder inside a folder…** adds all the folders inside one (for example a `Rounds` folder). Folders picked this way open again by themselves the next time you start the app.
2. Choose how the game plays in **Game settings**, or load one of its presets.
3. Press **Roll dice** (or `R`).

Keys: `R` roll · `Z` accept · `X` decline · `1`–`5` items · `Space` I lost (or I win! during a reward video).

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

**Download size:** the Windows app is packed as `.7z` and the Linux app as `.tar.xz`, which are much smaller than `.zip` and `.tar.gz`. The Windows app also leaves out WebGPU's shader compiler (`dxcompiler.dll`, `dxil.dll`), which the game doesn't use, and keeps only the English and Spanish menus. Electron is pinned to one version, because newer ones can be bigger. The `releases/` folder is ignored by git, and builds go on the Releases page (see below) so they don't add to the repository's size.

To change the game, edit `index.html` and open it in a browser to test it. There is no build step.

**Tests:** the game rules that don't touch the page (space numbers from file names, sorting by length and BPM, subtitles, the die and its cards and heroes, shorter rounds, the Chopsticks bonus, holy fountain spaces, cards that stack, the save backup file, the error messages and video check, and funscripts) are in their own `<script id="rh-logic">` block at the top of the game's code. `npm test` loads that block in Node and checks it. It also checks that every script in `index.html` parses and that the save backup includes every setting the game saves. GitHub Actions runs the tests before each build.

## Releases

GitHub Actions builds both apps on every push to `main` and keeps them as a downloadable artifact on the workflow run. To publish a release, push a version tag:

```sh
git tag v1.0.0
git push origin v1.0.0
```

The workflow then builds the apps again and attaches `RollAndHero-Windows.7z`, `RollAndHero-Linux.tar.xz` and `RollAndHero-Browser.html` to a GitHub Release for that tag.

## License

[MIT](LICENSE). The fonts embedded in `index.html` (Press Start 2P, Tiny5, Jacquard 12, Jersey 10, Fraunces, IBM Plex Sans and IBM Plex Mono) are under the SIL Open Font License.

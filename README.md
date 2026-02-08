# 2048 Game

A mobile-friendly 2048 puzzle game with undo support and smooth animations. Based on [Gabriele Cirulli's 2048](https://github.com/gabrielecirulli/2048).

## Features

- **Undo** – Revert your last move with the back arrow button (↶). Tiles animate backward smoothly.
- **Mobile support** – Swipe to move, play on any device.
- **Clean score** – Score updates without +4/+8 popups.
- **Smooth transitions** – Animated board updates for undo and restart.

## How to Play

- **Keyboard:** Arrow keys (↑↓←→), or W/A/S/D
- **Mobile:** Swipe in any direction
- **Goal:** Combine tiles to reach 2048. Two tiles with the same number merge when they touch.
- **Undo:** Click the ↶ button to undo your last move.

## Run Locally

1. Clone the repo:
   ```bash
   git clone https://github.com/Ahrorbro/2024-game-.git
   cd 2024-game-
   ```

2. Serve the files (e.g. with Python):
   ```bash
   python3 -m http.server 8000
   ```

3. Open `http://localhost:8000` in your browser.

### Run on Mobile

1. Find your computer's IP (`ipconfig getifaddr en0` on Mac).
2. Start the server with `python3 -m http.server 8000 --bind 0.0.0.0`
3. On your phone (same Wi‑Fi), open `http://YOUR_IP:8000`.

## License

MIT License (see [LICENSE.txt](LICENSE.txt))

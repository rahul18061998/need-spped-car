# 🏍️ Highway Rider — Bike Race Game

A fast-paced 2D bike racing game built with pure HTML5, CSS, and JavaScript. Dodge incoming traffic, collect coins, and survive as long as you can!

## 🎮 Play the Game

**[▶️ Play Live Demo](https://YOUR-USERNAME.github.io/bike-race-game/)**

*(Replace `YOUR-USERNAME` with your GitHub username after deploying)*

## ✨ Features

- 🏍️ **Smooth bike racing** with realistic lane switching
- 🚗 **Dodge traffic** — Cars and trucks coming at you
- 🪙 **Collect coins** for bonus score
- ⚡ **Progressive difficulty** — Speed increases as you score
- 🏆 **Best score tracking** with localStorage
- 📱 **Touch controls** for mobile (swipe or buttons)
- ⌨️ **Keyboard controls** for desktop
- 🎨 **Pixel-art style** graphics drawn entirely with Canvas
- ⏸️ **Pause & Resume** anytime
- 💥 **Crash effects** with particle animations

## 🎯 How to Play

### Desktop Controls
- **← Left Arrow** or **A** — Move bike left
- **→ Right Arrow** or **D** — Move bike right
- **Space** or **P** — Pause/Resume

### Mobile Controls
- **Swipe left/right** on game area
- Or tap the **on-screen buttons**

### Goal
- Avoid hitting other vehicles
- Collect golden coins for bonus points (+50 each)
- Survive as long as possible — speed increases over time!
- Beat your best score

## 🛠️ Tech Stack

- **HTML5 Canvas** — All graphics rendered with vanilla canvas
- **Vanilla JavaScript** — No frameworks, no dependencies
- **CSS3** — Modern styling with gradients and animations
- **localStorage** — Persistent best score tracking

## 📁 Project Structure

```
bike-race-game/
├── index.html      # Main HTML file with game UI
├── style.css       # Styling for HUD, overlays, and buttons
├── game.js         # Complete game logic and rendering
└── README.md       # This file
```

## 🚀 How to Run Locally

### Option 1: Direct Open
1. Download or clone this repo
2. Open `index.html` in any modern browser
3. Click **START RACE** and play!

### Option 2: Local Server (Recommended)
```bash
# Using Python 3
python3 -m http.server 8000

# Using Node.js
npx serve

# Then open http://localhost:8000
```

## 🌐 Deploy to GitHub Pages (Free Hosting)

### Step 1: Create GitHub Repository
1. Go to [github.com/new](https://github.com/new)
2. Repository name: `bike-race-game`
3. Make it **Public**
4. Click **Create repository**

### Step 2: Upload Files
**Option A — Via Web (Easy):**
1. Click **"uploading an existing file"**
2. Drag and drop: `index.html`, `style.css`, `game.js`, `README.md`
3. Click **Commit changes**

**Option B — Via Git:**
```bash
git init
git add .
git commit -m "Initial commit - Bike Race Game"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/bike-race-game.git
git push -u origin main
```

### Step 3: Enable GitHub Pages
1. Go to repo → **Settings** → **Pages**
2. Source: **Deploy from a branch**
3. Branch: **main** → Folder: **/ (root)**
4. Click **Save**
5. Wait 1-2 minutes
6. Your game will be live at: `https://YOUR-USERNAME.github.io/bike-race-game/`

## 🎨 Customization Ideas

Want to enhance the game? Try these:

- 🏁 Add power-ups (shield, speed boost, magnet for coins)
- 🌃 Add day/night cycle background changes
- 🏆 Add achievements system
- 🎵 Add sound effects and background music (use Web Audio API)
- 🎨 Add bike skins/customization
- 🌧️ Add weather effects (rain, fog)
- 🚓 Add police chase mode
- 📊 Add leaderboard with backend

## 🐛 Known Issues / Roadmap

- [ ] Add sound effects (engine, crash, coin pickup)
- [ ] Add bike upgrade system
- [ ] Add more enemy vehicle types (bus, motorcycle)
- [ ] Add boss levels every 1000 score

## 📜 License

MIT License — Free to use, modify, and distribute.

## 🤝 Contributing

Pull requests welcome! For major changes, please open an issue first.

## 👤 Author

Built with ❤️ as a fun browser game project.

---

**Enjoy the race! 🏁🏍️💨**

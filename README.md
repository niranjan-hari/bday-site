# A Little World for Prabha ❤️

A personal, dark-romantic multi-page birthday website created with love by **Niranjan (Balu)** for **Prabha (Kunja / Papu)** — celebrating their story since **30 September 2022**.

Built purely with **HTML5, CSS3, and Vanilla JavaScript** (zero frameworks, zero paid APIs, mobile-first and responsive).

---

## Story Chapters

1. **`index.html`** — *The Sealed Love Letter*: Dark cinematic opening with a CSS crimson envelope, heart-shaped wax seal, multi-stage opening animation, text reveal, and first-interaction music unlock.
2. **`memories.html`** — *Our Memories*: Asymmetric scrapbook photo gallery with Polaroid & editorial frames, 12 personal photo placeholders, graceful missing-image cards, and a touch/keyboard lightbox.
3. **`reasons.html`** — *Reasons I Love You*: 18 original interactive flip-cards, opened-note progress counter, heart burst animations, and a random surprise spotlight button.
4. **`letter.html`** — *A Letter From Balu*: Heirloom warm parchment letter surrounded by dark velvet aesthetics, handwritten script typography, gentle unfolding animation, instant-read & replay buttons.
5. **`birthday.html`** — *Birthday Celebration*: Animated display typography, CSS-illustrated two-tier cake with flickering candles, interactive candle-blowing + smoke + fireworks/confetti wish sequence, and a **live dynamic relationship counter** calculating exact Years, Months, and Days since **30 September 2022**.
6. **`videos.html`** — *Our Video Memories*: Cinematic video gallery with 4 personal video placeholders, play/pause & fullscreen controls, and automatic music pause while a video plays.
7. **`surprise.html`** — *The Final Surprise*: Emotional closing chapter with glowing heart centerpiece, link back to memories, and a button to launch the **Special Exit Surprise overlay** anytime.

Plus across every page:
- **Persistent floating music player** (stays playing seamlessly across chapter navigation when served over HTTP/HTTPS or GitHub Pages).
- **Special Exit Surprise overlay** ("Wait, my Papu...") — triggers politely once per session on tab return after inactivity (≥ 20s) or gentle desktop exit-intent after exploring, and never traps browser navigation. Clicking **"Sending you the biggest hug ❤️"** launches a full-screen floating hearts celebration!

---

## Folder Structure

```text
Prabha-Birthday-Website/
├── index.html
├── memories.html
├── reasons.html
├── letter.html
├── birthday.html
├── videos.html
├── surprise.html
├── css/
│   ├── style.css          # Core design system & components
│   ├── animations.css     # Keyframes, scroll reveals & reduced motion
│   └── responsive.css     # Mobile & tablet refinements
├── js/
│   ├── media-config.js    # EDIT captions, dates, titles & reasons here!
│   ├── animations.js      # Ambient particles, cursor glow, fireworks & heart bursts
│   ├── music.js           # Persistent background music player
│   ├── counter.js         # Dynamic Years / Months / Days counter from 30 Sep 2022
│   ├── gallery.js         # Scrapbook gallery, lightbox & video cards
│   ├── surprise.js        # Exit surprise overlay & hug heart cascade
│   ├── navigation.js      # Chapter bar, mobile drawer & seamless transitions
│   └── main.js            # Page initializers
├── assets/
│   ├── images/memories/   # Add memory-01.jpg ... memory-12.jpg
│   ├── videos/            # Add memory-video-01.mp4 ... memory-video-04.mp4
│   └── music/             # Add our-song.mp3
└── README.md
```

---

## How to Add Your Personal Photos, Videos & Music

No HTML editing is required!

### 1. Photos (`assets/images/memories/`)
Add up to 12 photos with these exact filenames:
```text
assets/images/memories/memory-01.jpg
assets/images/memories/memory-02.jpg
...
assets/images/memories/memory-12.jpg
```
*Tip:* Keep images in `.jpg` format and under ~2 MB each so the site feels instant on Prabha's phone.

### 2. Videos (`assets/videos/`)
Add up to 4 videos in MP4 format:
```text
assets/videos/memory-video-01.mp4
assets/videos/memory-video-02.mp4
assets/videos/memory-video-03.mp4
assets/videos/memory-video-04.mp4
```

### 3. Background Music (`assets/music/`)
Add your song as:
```text
assets/music/our-song.mp3
```

### 4. Edit Captions, Notes & Reasons
Open **`js/media-config.js`** in any text editor. All photo titles, captions, video captions, song title, and the 18 reasons are neatly listed in plain JavaScript objects.

---

## Running Locally

You can double-click `index.html` to preview right away. For the **best experience** (so music plays continuously across pages without reloading):

### Option A — VS Code Live Server
1. Open this folder in VS Code.
2. Install the **Live Server** extension.
3. Right-click `index.html` → **Open with Live Server**.

### Option B — Python Built-in Server
```bash
python -m http.server 8000
```
Then open `http://localhost:8000` in your browser.

---

## Deploying to GitHub Pages (Free!)

1. Create a new repository on GitHub (for example, `for-prabha`).
2. Add your photos, videos, and `our-song.mp3` inside the `assets/` folders.
   *(Note: keep individual files under GitHub's 100 MB limit — ideally under 25 MB for videos.)*
3. Push all project files to the `main` branch:
   ```bash
   git init
   git add .
   git commit -m "A little world for Prabha ❤️"
   git branch -M main
   git remote add origin https://github.com/YOUR-USERNAME/for-prabha.git
   git push -u origin main
   ```
4. On GitHub, go to **Settings → Pages**.
5. Under **Build and deployment**, select **Deploy from a branch** → Branch **`main`** → Folder **`/ (root)`** → **Save**.
6. Wait ~1–2 minutes and your private birthday link will be live at:
   `https://YOUR-USERNAME.github.io/for-prabha/`

*(If you want the website link kept personal/unindexed, consider a non-obvious repository name, or host privately via Netlify/Cloudflare Pages with a password.)*

---

## Built With Love
For Prabha (Kunja / Papu) · From Niranjan (Balu) · **Since 30 September 2022** ❤️

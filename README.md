# 🇦🇪 UAE Slides — Spatial Interactive Presentation

An interactive, canvas-based spatial presentation web application detailing the culture, history, and development of the **United Arab Emirates (UAE)**. Built with HTML5, CSS3, and modern Vanilla JavaScript, featuring smooth camera path navigation, dynamic local content editing, and multi-media Lightbox integration.

---

## 🌟 Key Features

* **Spatial Canvas & Camera Engine:** Smooth 2D camera transitions ($9600 \times 5800\text{ px}$ world coordinate system) with curved SVG path navigation between slide nodes.
* **Interactive Dock Bar:** Glassmorphism bottom navigation bar for instant slide jumping, progress tracking, and slide overview.
* **Overview & References Flow:** Starts with a clean overview map of the entire presentation canvas and seamlessly ends with an offset References panel.
* **Multi-Media Image Gallery:** Supports 1–4+ images per slide card with automatic grid layout adaptation (Cover, Contain, Fill).
* **Smart Lightbox Zoom & Source Detection:** Click any image in viewing mode for enlarged preview with auto-detected web source links (`Source: domain.com ↗`).
* **Live In-Browser Edit Mode:** Dynamic text and image editing backed by `localStorage` persistence without requiring a backend server.
* **Typing-Cursor Free Viewing:** Interactive elements disable editing text cursors and highlighting during presentation viewing.

---

## 📁 Repository Structure

```text
.
├── Image/
│   └── Base.svg         # SVG background canvas illustration
├── css/
│   └── style.css        # Core glassmorphism dock, layout, & presentation styles
├── data/
│   └── slides.json      # Slide data content and node path coordinates
├── js/
│   └── app.js           # Spatial camera engine, DOM builder, & interaction logic
├── .gitignore           # Git ignore configurations
├── index.html           # Main HTML entry point
└── README.md            # Project documentation
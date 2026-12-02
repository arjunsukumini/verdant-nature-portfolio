# Verdant — Animated Nature Portfolio

A clean, fluid static website about nature featuring multi-layer parallax, ambient particle physics, live atmosphere mood transitions, and 3D interactive cards—published on **GitHub Pages**.

**Live Demo:** [https://arjunsukumini.github.io/verdant-nature-portfolio/](https://arjunsukumini.github.io/verdant-nature-portfolio/)

## Highlights

- **Live Atmosphere Switcher (`Dawn` / `Golden` / `Twilight`)**: Smoothly morphs the entire color palette, hero sky gradient, mountain ridges, and ambient particle tint via CSS custom properties.
- **Multi-Layer Hero SVG Parallax**: Pointer- and scroll-reactive depth layers paired with breathing sun halos, drifting mist, gliding birds, and swaying pines.
- **Ambient Pollen & Breeze Canvas**: Lightweight HTML5 `<canvas>` particle system that drifts upward and gently reacts to cursor movement.
- **3D Tilt Biome Cards & Animated Filters**: Perspective tilt with dynamic specular light sheen, zoom-on-hover artwork, and staggered filter transitions.
- **Masked Typography & Staggered Scroll Reveals**: Clip-path headline reveal on load, IntersectionObserver blur-to-sharp reveals, count-up metrics, magnetic buttons, and spring-animated modal choreography.
- **Accessible by Default**: Full keyboard support and `prefers-reduced-motion` fallbacks.

## Project Structure

```text
.
├── assets/
│   ├── biome-forest.svg
│   ├── biome-mountains.svg
│   ├── biome-waters.svg
│   ├── favicon.svg
│   └── hero-nature.svg
├── css/
│   └── styles.css
├── js/
│   └── main.js
├── index.html
├── .gitignore
└── README.md
```

## Run Locally

```bash
python -m http.server 8080
```

Then visit `http://localhost:8080`.

# Satyansh Acharya — Portfolio

Personal portfolio built as one scroll journey through a Japanese night:

1. **Liquid cursor reveal.** Move over the portrait to stir a liquid mask that uncovers a vermilion screen-print version (WebGL shader + a 2D canvas mask).
2. **Particle disintegration.** Scrolling blows the portrait apart into ~30k particles that drift away like petals while ink spreads across the page.
3. **Torii flyover.** A scroll-driven camera flies through a corridor of torii gates (Fushimi Inari style). About, Skills, Experience and Education appear along the way.
4. **Cylinder carousel.** Projects sit on a rotating cylinder you can drag. Each card's pattern (asanoha, seigaiha, kikkō…) is drawn in code.

## Stack

Next.js 16 (App Router) · React 19 · TypeScript · Three.js · Lenis · Fontsource (Shippori Mincho B1, Inter Tight, JetBrains Mono)

## Run it

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build
```

## Where things live

```
src/
├── app/
│   ├── layout.tsx      # fonts, metadata
│   ├── page.tsx        # section order
│   └── globals.css     # all styles
├── components/
│   ├── Hero.tsx        # liquid reveal + particle dissolve (shaders inside)
│   ├── Flyover.tsx     # torii corridor scene + chapter overlays
│   ├── Carousel.tsx    # project cylinder + card/pattern drawing
│   ├── Contact.tsx
│   ├── Nav.tsx
│   └── SmoothScroll.tsx
├── data/content.ts     # ← edit text, skills and projects here
└── lib/util.ts
public/portrait.webp    # cut-out portrait used by the hero
```

Content (about text, skills, experience, projects, links) is all in `src/data/content.ts`.

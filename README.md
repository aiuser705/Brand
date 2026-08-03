# Interactive Outfit Showroom Component

A high-performance, interactive digital fashion runway and outfit showroom component built with **Next.js**, **React**, **GSAP**, and **Tailwind CSS**.

---

## 🌟 Key Features

* **3D Carousel & Dynamic Slot Mechanics**: Fluid GSAP timeline transitions between left, center, and right model slots with smooth depth scaling, blur filters, and opacity shifts.
* **Touch Swipe & Keyboard Navigation**: Full touch gesture support (60px threshold for mobile devices) and keyboard arrow (`←`/`→`, `A`/`D`) navigation.
* **Dynamic Accent Lighting**: Real-time CSS custom property interpolation (`--accent-rgb`) transitioning lighting glow based on selected garment metadata.
* **Reduced Motion Support**: Built-in accessibility detection via `useReducedMotion` hook to gracefully fall back to instant transitions for users with motion preferences.
* **Decoupled Architecture**: Fully independent component with clean callback interfaces (`onAddToCart`).

---

## 📦 Required Dependencies

Ensure your project has the following packages installed:

```bash
npm install gsap react react-dom next tailwindcss
```

### Peer Dependencies
- **Next.js** `^13.0.0` or `^14.0.0` / `^15.0.0` (uses `next/image`)
- **GSAP** `^3.12.0`
- **React** `^18.0.0` or `^19.0.0`

---

## 📁 Folder Structure

```text
.
├── src/
│   ├── components/
│   │   └── OutfitShowroom.tsx       # Main interactive showroom component & GSAP animation timelines
│   └── hooks/
│       └── useReducedMotion.ts      # Accessibility motion preference detection hook
├── public/
│   └── model-assets/                # WebP model images for female & male outfit collections
│       ├── outfit-female-01.webp
│       ├── outfit-female-02.webp
│       ├── outfit-female-03.webp
│       ├── outfit-female-04.webp
│       ├── outfit-male-01.webp
│       ├── outfit-male-02.webp
│       ├── outfit-male-03.webp
│       └── outfit-male-04.webp
├── LICENSE                          # Educational use license
├── package.json                     # Minimal package specification
└── README.md                        # Documentation
```

---

## 🖼️ Required Assets

The component relies on 8 WebP images located in `public/model-assets/`:
- `outfit-female-01.webp` to `outfit-female-04.webp`
- `outfit-male-01.webp` to `outfit-male-04.webp`

Make sure `public/model-assets` is copied to your Next.js `public/` directory so `next/image` can resolve `/model-assets/...`.

---

## 🚀 How to Import and Use

Import `OutfitShowroom` into any Next.js page or component:

```tsx
'use client';

import OutfitShowroom, { OutfitCartItem } from '@/components/OutfitShowroom';

export default function ShowroomPage() {
  const handleAddToCart = (item: OutfitCartItem) => {
    console.log('Selected outfit added to bag:', item);
    // Custom bag/cart integration logic here
  };

  return (
    <main>
      <OutfitShowroom onAddToCart={handleAddToCart} />
    </main>
  );
}
```

---

## ⚙️ Required CSS Setup

Add the following base variables to your global CSS (`globals.css`):

```css
:root {
  --accent-rgb: 211, 84, 0;
  --accent-glow: rgba(var(--accent-rgb), 0.15);
}

.display-font {
  font-family: 'Outfit', sans-serif;
}
```

---

## 🔒 Scope & Educational Notice

This repository contains **ONLY** the standalone UI component for the Outfit Showroom. Payment processing, backend APIs, authentication, admin control panels, and business logic are intentionally excluded. See `LICENSE` for details.

'use client';

import React, { useState, useRef, useCallback, useEffect } from 'react';
import Image from 'next/image';
import { gsap } from 'gsap';
import { useReducedMotion } from '../hooks/useReducedMotion';

/* ─── Interfaces ───────────────────────────────────────────────────────────── */

export interface Outfit {
  id: number;
  name: string;
  image: string;
  accentColor: string;
  price: string;
  fabric: string;
}

export interface OutfitCartItem {
  id: string;
  productId: string;
  name: string;
  price: number;
  size: string;
  image: string;
}

export interface OutfitShowroomProps {
  onAddToCart?: (item: OutfitCartItem) => void;
}

/* ─── Data ─────────────────────────────────────────────────────────────────── */

const FEMALE_OUTFITS: Outfit[] = [
  {
    id: 1,
    name: 'Unbroken Stripe Tee',
    image: '/model-assets/outfit-female-01.webp',
    accentColor: '219, 68, 85',
    price: '₹1,199',
    fabric: 'Oversized pink-and-red striped tee, distressed denim wide jeans',
  },
  {
    id: 2,
    name: 'Sage Utility Crop Set',
    image: '/model-assets/outfit-female-02.webp',
    accentColor: '85, 107, 47',
    price: '₹3,499',
    fabric: 'Deadstock wool-blend crop jacket, pleated trouser',
  },
  {
    id: 3,
    name: 'Knit Drape & Wide Denim',
    image: '/model-assets/outfit-female-03.webp',
    accentColor: '31, 78, 121',
    price: '₹2,199',
    fabric: 'Asymmetric ribbed merino knit, raw wide-leg denim',
  },
  {
    id: 4,
    name: 'Midnight Cami Set',
    image: '/model-assets/outfit-female-04.webp',
    accentColor: '30, 30, 30',
    price: '₹1,499',
    fabric: 'Black crop cami, open black oversized shirt-jacket, wide-leg black trousers',
  },
];

const MALE_OUTFITS: Outfit[] = [
  {
    id: 1,
    name: 'Ink Linen Shirt',
    image: '/model-assets/outfit-male-01.webp',
    accentColor: '140, 130, 115',
    price: '₹1,299',
    fabric: 'Relaxed open-collar black linen shirt, cream wide trousers',
  },
  {
    id: 2,
    name: 'Utility Bomber Jacket',
    image: '/model-assets/outfit-male-02.webp',
    accentColor: '79, 79, 79',
    price: '₹3,800',
    fabric: 'Oversized utility bomber jacket, dark relaxed cargo pants',
  },
  {
    id: 3,
    name: 'Premium Knit Loop',
    image: '/model-assets/outfit-male-03.webp',
    accentColor: '120, 110, 100',
    price: '₹2,400',
    fabric: 'Premium knit sweater, neutral-toned relaxed trousers',
  },
  {
    id: 4,
    name: 'Double-Breasted Camel',
    image: '/model-assets/outfit-male-04.webp',
    accentColor: '139, 90, 43',
    price: '₹4,999',
    fabric: 'Oversized camel double-breasted coat, charcoal trousers',
  },
];

/* ─── Model slot configuration ─────────────────────────────────────────────── */
// These are the resting CSS values for each slot. GSAP reads & writes these.
const SLOT = {
  left: {
    x: -220,
    scale: 0.74,
    opacity: 0.35,
    filter: 'blur(4px) saturate(90%) brightness(95%)',
    zIndex: 10,
  },
  center: {
    x: 0,
    scale: 1.0,
    opacity: 1.0,
    filter: 'blur(0px) saturate(100%) brightness(100%)',
    zIndex: 30,
  },
  right: {
    x: 220,
    scale: 0.74,
    opacity: 0.32,
    filter: 'blur(4px) saturate(90%) brightness(95%)',
    zIndex: 10,
  },
};

/* ─── Individual Model Layer ────────────────────────────────────────────────── */

interface ModelLayerProps {
  outfit: Outfit;
  slotRef: React.RefObject<HTMLDivElement>;
  initialSlot: 'left' | 'center' | 'right';
  label: string;
}

function ModelLayer({ outfit, slotRef, initialSlot, label }: ModelLayerProps) {
  const isMobile = typeof window !== 'undefined' && window.innerWidth < 640;
  const s = {
    ...SLOT[initialSlot],
    x: initialSlot === 'left' ? (isMobile ? -145 : -220) : initialSlot === 'right' ? (isMobile ? 145 : 220) : 0,
    scale: initialSlot === 'center' ? 1.0 : (isMobile ? 0.68 : 0.74),
  };
  return (
    <div
      ref={slotRef}
      aria-label={label}
      style={{
        position: 'absolute',
        width: '260px',
        height: '100%',
        left: '50%',
        top: 0,
        marginLeft: '-130px',
        transform: `translateX(${s.x}px) scale(${s.scale})`,
        opacity: s.opacity,
        filter: s.filter,
        zIndex: s.zIndex,
        transformOrigin: 'bottom center',
        willChange: 'transform, opacity, filter',
        pointerEvents: initialSlot === 'center' ? 'auto' : 'none',
      }}
    >
      <Image
        src={outfit.image}
        alt={outfit.name}
        fill
        priority
        sizes="260px"
        className="object-contain object-bottom select-none"
        draggable={false}
      />
    </div>
  );
}

/* ─── Main Component ────────────────────────────────────────────────────────── */

export default function OutfitShowroom({ onAddToCart }: OutfitShowroomProps = {}) {
  const [gender, setGender] = useState<'female' | 'male'>('female');
  const [activeIdx, setActiveIdx] = useState(0);
  const [selectedSize, setSelectedSize] = useState<string>('M');
  const isAnimating = useRef(false);
  const tl = useRef<gsap.core.Timeline | null>(null);

  const reducedMotion = useReducedMotion();

  // Refs for the three persistent model layers
  const leftRef  = useRef<HTMLDivElement>(null);
  const centerRef = useRef<HTMLDivElement>(null);
  const rightRef  = useRef<HTMLDivElement>(null);

  // Refs for info panel stagger
  const labelRef = useRef<HTMLSpanElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const descRef  = useRef<HTMLParagraphElement>(null);
  const priceRef = useRef<HTMLDivElement>(null);
  const sizesRef = useRef<HTMLDivElement>(null);
  const ctaRef   = useRef<HTMLButtonElement>(null);

  const OUTFITS = gender === 'female' ? FEMALE_OUTFITS : MALE_OUTFITS;
  const total   = OUTFITS.length;

  const leftIdx   = (activeIdx - 1 + total) % total;
  const centerIdx = activeIdx;
  const rightIdx  = (activeIdx + 1) % total;

  const activeOutfit = OUTFITS[centerIdx];

  // Kill timeline on unmount
  useEffect(() => () => { tl.current?.kill(); }, []);


  /* ── Responsive Slot Config ── */
  const getSlotConfig = useCallback((slot: 'left' | 'center' | 'right') => {
    const isMobile = typeof window !== 'undefined' && window.innerWidth < 640;
    if (slot === 'left') {
      return {
        x: isMobile ? -145 : -220,
        scale: isMobile ? 0.68 : 0.74,
        opacity: 0.35,
        filter: 'blur(4px) saturate(90%) brightness(95%)',
        zIndex: 10,
      };
    }
    if (slot === 'right') {
      return {
        x: isMobile ? 145 : 220,
        scale: isMobile ? 0.68 : 0.74,
        opacity: 0.32,
        filter: 'blur(4px) saturate(90%) brightness(95%)',
        zIndex: 10,
      };
    }
    return {
      x: 0,
      scale: 1.0,
      opacity: 1.0,
      filter: 'blur(0px) saturate(100%) brightness(100%)',
      zIndex: 30,
    };
  }, []);

  /* ── Set a layer to a given slot's resting position instantly ── */
  const setToSlot = useCallback((el: HTMLDivElement | null, slot: 'left' | 'center' | 'right') => {
    if (!el) return;
    const s = getSlotConfig(slot);
    gsap.set(el, {
      x: s.x,
      scale: s.scale,
      opacity: s.opacity,
      filter: s.filter,
      zIndex: s.zIndex,
    });
  }, [getSlotConfig]);

  /* ── Animate a layer to a given slot ── */
  const animToSlot = useCallback((
    timeline: gsap.core.Timeline,
    el: HTMLDivElement | null,
    slot: 'left' | 'center' | 'right',
    at: number,
    duration = 0.65,
  ) => {
    if (!el) return;
    const s = getSlotConfig(slot);
    timeline.to(el, {
      x: s.x,
      scale: s.scale,
      opacity: s.opacity,
      filter: s.filter,
      zIndex: s.zIndex,
      duration,
      ease: 'power4.out',
    }, at);
  }, [getSlotConfig]);

  /* ── Outfit change handler ── */
  const handleOutfitChange = useCallback((newIdx: number) => {
    if (newIdx === activeIdx || isAnimating.current) return;
    isAnimating.current = true;

    tl.current?.kill();

    const outfits = gender === 'female' ? FEMALE_OUTFITS : MALE_OUTFITS;

    // Accent color tween
    const oldC = outfits[activeIdx].accentColor.split(',').map(Number);
    const newC = outfits[newIdx].accentColor.split(',').map(Number);
    const colorObj = { r: oldC[0], g: oldC[1], b: oldC[2] };
    gsap.to(colorObj, {
      r: newC[0], g: newC[1], b: newC[2],
      duration: 0.7,
      ease: 'power4.out',
      onUpdate() {
        document.documentElement.style.setProperty(
          '--accent-rgb',
          `${Math.round(colorObj.r)}, ${Math.round(colorObj.g)}, ${Math.round(colorObj.b)}`
        );
      },
    });

    if (reducedMotion) {
      setActiveIdx(newIdx);
      setToSlot(leftRef.current, 'left');
      setToSlot(centerRef.current, 'center');
      setToSlot(rightRef.current, 'right');
      isAnimating.current = false;
      return;
    }

    const isForward = (() => {
      // Circular check: prefer shortest path
      const diff = (newIdx - activeIdx + total) % total;
      return diff <= total / 2;
    })();

    const master = gsap.timeline({
      onComplete: () => {
        setActiveIdx(newIdx);
        // Snap everything back to resting positions post-state-update
        requestAnimationFrame(() => {
          setToSlot(leftRef.current, 'left');
          setToSlot(centerRef.current, 'center');
          setToSlot(rightRef.current, 'right');
          isAnimating.current = false;
        });
      },
    });
    tl.current = master;

    if (isForward) {
      // Center → Left
      animToSlot(master, centerRef.current, 'left', 0);
      // Right → Center
      animToSlot(master, rightRef.current, 'center', 0);
      // Left → off-screen-left (fade out)
      master.to(leftRef.current, { x: -420, opacity: 0, scale: 0.6, duration: 0.5, ease: 'power4.in' }, 0);
    } else {
      // Center → Right
      animToSlot(master, centerRef.current, 'right', 0);
      // Left → Center
      animToSlot(master, leftRef.current, 'center', 0);
      // Right → off-screen-right (fade out)
      master.to(rightRef.current, { x: 420, opacity: 0, scale: 0.6, duration: 0.5, ease: 'power4.in' }, 0);
    }

    // Right panel: fade out all elements
    const panel = [labelRef.current, titleRef.current, descRef.current, priceRef.current, sizesRef.current, ctaRef.current];
    master.to(panel, { opacity: 0, y: -6, duration: 0.18, stagger: 0.02, ease: 'power4.in' }, 0);

    // Reset info items for entrance
    master.add(() => {
      gsap.set(labelRef.current, { opacity: 0, y: 0 });
      gsap.set(titleRef.current, { opacity: 0, y: 12 });
      gsap.set(descRef.current,  { opacity: 0, y: 8 });
      gsap.set(priceRef.current, { opacity: 0, y: 0 });
      gsap.set(sizesRef.current, { opacity: 0, y: 6 });
      gsap.set(ctaRef.current,   { opacity: 0, y: 12 });
    }, 0.22);

    // Staggered reveal
    master.to(labelRef.current, { opacity: 1, duration: 0.32, ease: 'power4.out' }, 0.26);
    master.to(titleRef.current, { opacity: 1, y: 0, duration: 0.40, ease: 'power4.out' }, 0.32);
    master.to(descRef.current,  { opacity: 1, y: 0, duration: 0.38, ease: 'power4.out' }, 0.38);
    master.to(priceRef.current, { opacity: 1, duration: 0.34, ease: 'power4.out' }, 0.44);
    master.to(sizesRef.current, { opacity: 1, y: 0, duration: 0.36, ease: 'power4.out' }, 0.50);
    master.to(ctaRef.current,   { opacity: 1, y: 0, duration: 0.40, ease: 'power4.out' }, 0.56);

  }, [activeIdx, animToSlot, gender, reducedMotion, setToSlot, total]);

  const handleGenderChange = (g: 'female' | 'male') => {
    setGender(g);
    setActiveIdx(0);
    isAnimating.current = false;
    tl.current?.kill();
  };

  const handleAddToBag = () => {
    const numericPrice = parseInt(activeOutfit.price.replace(/[^0-9]/g, '')) || 1200;
    const outfitKey = `outfit-${gender}-${activeOutfit.id}`;
    const outfitTitle = `${activeOutfit.name} (${gender === 'female' ? 'Women' : 'Men'})`;
    
    if (onAddToCart) {
      onAddToCart({
        id: outfitKey,
        productId: outfitKey,
        name: outfitTitle,
        price: numericPrice,
        size: selectedSize,
        image: activeOutfit.image,
      });
    }
  };

  /* ── Convenience: go to next / previous (after handleOutfitChange is declared) ── */
  const goNext = useCallback(() => {
    const outfits = gender === 'female' ? FEMALE_OUTFITS : MALE_OUTFITS;
    handleOutfitChange((activeIdx + 1) % outfits.length);
  }, [activeIdx, gender, handleOutfitChange]);

  const goPrev = useCallback(() => {
    const outfits = gender === 'female' ? FEMALE_OUTFITS : MALE_OUTFITS;
    handleOutfitChange((activeIdx - 1 + outfits.length) % outfits.length);
  }, [activeIdx, gender, handleOutfitChange]);

  /* ── Keyboard navigation ── */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        (e.target as HTMLElement)?.isContentEditable
      ) return;
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        e.preventDefault(); goNext();
      } else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        e.preventDefault(); goPrev();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [goNext, goPrev]);

  /* ── Touch swipe gesture support (60px threshold) ── */
  const touchStartX = useRef<number | null>(null);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const touchEndX = e.changedTouches[0].clientX;
    const diffX = touchEndX - touchStartX.current;
    touchStartX.current = null;

    if (Math.abs(diffX) > 60) {
      if (diffX < 0) {
        goNext();
      } else {
        goPrev();
      }
    }
  };

  /* ─── Render ──────────────────────────────────────────────────────────────── */
  return (
    <section
      id="showroom"
      className="relative w-full min-h-screen overflow-hidden bg-neutral-50 flex flex-col items-center justify-center py-20 px-6"
      style={{ backgroundImage: 'radial-gradient(circle at 70% 20%, var(--accent-glow) 0%, transparent 55%)' }}
    >
      {/* Hidden preloader for all images */}
      <div className="sr-only" aria-hidden>
        {FEMALE_OUTFITS.concat(MALE_OUTFITS).map((o) => (
          <Image key={o.image} src={o.image} alt="" width={1} height={1} />
        ))}
      </div>

      {/* ── Section Header ─────────────────────────────────────── */}
      <div className="w-full max-w-6xl mb-8 flex items-end justify-between">
        <div>
          <span className="text-[10px] uppercase tracking-[0.3em] text-neutral-400 font-bold block mb-2">
            Dynamic Showroom
          </span>
          <h2 className="display-font text-4xl md:text-5xl font-bold tracking-tight text-neutral-800 leading-tight">
            The Runway
          </h2>
        </div>

        {/* Gender toggle */}
        <div className="flex gap-1 bg-white border border-neutral-200 rounded-full p-1">
          {(['female', 'male'] as const).map((g) => (
            <button
              key={g}
              onClick={() => handleGenderChange(g)}
              className={`px-5 py-2 rounded-full text-[11px] font-bold uppercase tracking-widest transition-all duration-300 ${
                gender === g
                  ? 'bg-neutral-800 text-white shadow-sm'
                  : 'text-neutral-400 hover:text-neutral-700'
              }`}
            >
              {g === 'female' ? 'Women' : 'Men'}
            </button>
          ))}
        </div>
      </div>

      {/* ── Main Layout: Runway Stage + Info Panel ─────────────── */}
      <div className="w-full max-w-6xl flex flex-col md:flex-row items-stretch gap-10 md:gap-16">

        {/* ── RUNWAY STAGE ──────────────────────────────────────── */}
        <div className="relative flex-1 md:max-w-[560px] flex-shrink-0">

          {/* ── LEFT ARROW NAV BUTTON ── */}
          <button
            onClick={goPrev}
            aria-label="Previous outfit"
            onMouseDown={(e) => gsap.to(e.currentTarget, { scale: 0.9, duration: 0.12, ease: 'power4.out' })}
            onMouseUp={(e) => gsap.to(e.currentTarget, { scale: 1, duration: 0.35, ease: 'elastic.out(1, 0.5)' })}
            onMouseLeave={(e) => gsap.to(e.currentTarget, { scale: 1, duration: 0.25, ease: 'power4.out' })}
            style={{
              position: 'absolute',
              top: '50%',
              transform: 'translateY(-50%)',
              zIndex: 50,
              width: 44,
              height: 44,
              borderRadius: '50%',
              background: 'rgba(255,255,255,0.92)',
              border: '1px solid rgba(0,0,0,0.07)',
              boxShadow: '0 4px 16px -4px rgba(0,0,0,0.12), 0 1px 3px rgba(0,0,0,0.06)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              backdropFilter: 'blur(8px)',
              transition: 'box-shadow 0.25s ease, background 0.25s ease',
              willChange: 'transform',
            }}
            className="-left-2 sm:-left-6 hover:shadow-xl hover:shadow-black/10 hover:bg-white active:scale-95"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
              <path d="M10 3L5 8L10 13" stroke="#1a1917" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>

          {/* ── RIGHT ARROW NAV BUTTON ── */}
          <button
            onClick={goNext}
            aria-label="Next outfit"
            onMouseDown={(e) => gsap.to(e.currentTarget, { scale: 0.9, duration: 0.12, ease: 'power4.out' })}
            onMouseUp={(e) => gsap.to(e.currentTarget, { scale: 1, duration: 0.35, ease: 'elastic.out(1, 0.5)' })}
            onMouseLeave={(e) => gsap.to(e.currentTarget, { scale: 1, duration: 0.25, ease: 'power4.out' })}
            style={{
              position: 'absolute',
              top: '50%',
              transform: 'translateY(-50%)',
              zIndex: 50,
              width: 44,
              height: 44,
              borderRadius: '50%',
              background: 'rgba(255,255,255,0.92)',
              border: '1px solid rgba(0,0,0,0.07)',
              boxShadow: '0 4px 16px -4px rgba(0,0,0,0.12), 0 1px 3px rgba(0,0,0,0.06)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              backdropFilter: 'blur(8px)',
              transition: 'box-shadow 0.25s ease, background 0.25s ease',
              willChange: 'transform',
            }}
            className="-right-2 sm:-right-6 hover:shadow-xl hover:shadow-black/10 hover:bg-white active:scale-95"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
              <path d="M6 3L11 8L6 13" stroke="#1a1917" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>

          {/* Card background — purely decorative, does NOT clip */}
          <div
            className="absolute inset-y-0 left-1/2 -translate-x-1/2 rounded-[32px] bg-white/70 border border-neutral-200/70 backdrop-blur-md pointer-events-none"
            style={{
              width: '280px',
              boxShadow: '0 24px 48px -16px rgba(0,0,0,0.08)',
              zIndex: 5,
            }}
          />

          {/* Accent glow behind center */}
          <div
            className="absolute inset-y-0 left-1/2 -translate-x-1/2 pointer-events-none transition-all duration-700"
            style={{
              width: '280px',
              background: 'radial-gradient(circle at 50% 35%, rgba(var(--accent-rgb), 0.14) 0%, transparent 70%)',
              zIndex: 6,
              borderRadius: '32px',
            }}
          />

          {/* RUNWAY STAGE */}
          <div
            className="relative w-full touch-pan-y"
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            style={{
              height: '500px',
              overflow: 'visible',
            }}
          >

            {/* ── LEFT MODEL (Outfit N-1) ── */}
            <ModelLayer
              outfit={OUTFITS[leftIdx]}
              slotRef={leftRef}
              initialSlot="left"
              label={`Previous outfit: ${OUTFITS[leftIdx].name}`}
            />

            {/* ── CENTER MODEL (Active Hero) ── */}
            <ModelLayer
              outfit={OUTFITS[centerIdx]}
              slotRef={centerRef}
              initialSlot="center"
              label={`Current outfit: ${OUTFITS[centerIdx].name}`}
            />

            {/* ── RIGHT MODEL (Outfit N+1) ── */}
            <ModelLayer
              outfit={OUTFITS[rightIdx]}
              slotRef={rightRef}
              initialSlot="right"
              label={`Next outfit: ${OUTFITS[rightIdx].name}`}
            />

          </div>

        </div>

        {/* ── RIGHT PANEL: Outfit Selector + Info ───────────────── */}
        <div className="flex flex-col gap-8 md:gap-10 justify-center flex-1 min-w-0">

          {/* Outfit selector cards */}
          <div className="grid grid-cols-2 gap-3">
            {OUTFITS.map((outfit, index) => {
              const isActive = index === activeIdx;
              return (
                <button
                  key={outfit.id}
                  onClick={() => handleOutfitChange(index)}
                  className={`flex flex-col items-start px-4 py-3 rounded-2xl border text-left transition-all duration-300 ${
                    isActive
                      ? 'bg-white border-transparent shadow-lg scale-[1.02]'
                      : 'bg-white/60 border-neutral-200/70 opacity-60 hover:opacity-100 hover:bg-white hover:-translate-y-0.5'
                  }`}
                  style={isActive ? {
                    borderColor: `rgba(var(--accent-rgb), 0.6)`,
                    boxShadow: `0 8px 24px -6px rgba(var(--accent-rgb), 0.22)`,
                  } : undefined}
                >
                  <span className="text-[9px] tracking-widest text-neutral-400 font-bold uppercase mb-1">
                    Outfit 0{outfit.id}
                  </span>
                  <span className="text-[11px] font-semibold text-neutral-800 tracking-tight leading-tight">
                    {outfit.name}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Outfit Info */}
          <div className="flex flex-col gap-2">

            <span
              ref={labelRef}
              className="text-[10px] uppercase tracking-[0.3em] text-neutral-400 font-bold"
              style={{ willChange: 'transform, opacity' }}
            >
              Selected Look
            </span>

            <h3
              ref={titleRef}
              className="display-font text-2xl md:text-3xl font-bold tracking-tight text-neutral-800 leading-tight"
              style={{ willChange: 'transform, opacity' }}
            >
              {activeOutfit.name}
            </h3>

            <p
              ref={descRef}
              className="text-neutral-500 text-sm leading-relaxed max-w-xs mt-1"
              style={{ willChange: 'transform, opacity' }}
            >
              {activeOutfit.fabric}
            </p>

            <div
              ref={priceRef}
              className="mt-3"
              style={{ willChange: 'transform, opacity' }}
            >
              <span className="text-2xl font-semibold text-neutral-800">
                {activeOutfit.price}
              </span>
            </div>

            <div
              ref={sizesRef}
              className="flex gap-2 mt-2"
              style={{ willChange: 'transform, opacity' }}
            >
              {['XS', 'S', 'M', 'L'].map((size) => (
                <button
                  key={size}
                  onClick={() => setSelectedSize(size)}
                  className={`h-9 w-9 rounded-full border text-xs font-semibold transition-all duration-300 flex items-center justify-center ${
                    selectedSize === size
                      ? 'border-neutral-900 bg-neutral-900 text-white shadow-md scale-105'
                      : 'border-neutral-200 text-neutral-600 hover:border-neutral-800 hover:scale-105 bg-white'
                  }`}
                >
                  {size}
                </button>
              ))}
            </div>

            <button
              ref={ctaRef}
              onClick={handleAddToBag}
              className="mt-5 px-10 py-4 rounded-full text-xs font-bold uppercase tracking-widest text-white w-full md:w-auto transition-all duration-300 hover:-translate-y-0.5 hover:scale-[1.02] active:scale-[0.97]"
              style={{
                backgroundColor: `rgb(var(--accent-rgb))`,
                boxShadow: `0 12px 30px -8px rgba(var(--accent-rgb), 0.45)`,
                willChange: 'transform, opacity',
              }}
            >
              Add to Bag
            </button>

          </div>
        </div>

      </div>
    </section>
  );
}

'use client';

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import { ArrowUpRight, Compass, ShieldCheck, Sparkles } from 'lucide-react';

const HERO_IMAGES = [
  {
    src: 'https://images.unsplash.com/photo-1623595289196-007a22dd8560?w=1920&auto=format&fit=crop&q=80&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D',
    alt: 'OceanWay Tours scenic destination 1',
  },
  {
    src: 'https://images.unsplash.com/photo-1771044682184-1b60ace4a7fa?w=1920&auto=format&fit=crop&q=80&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D',
    alt: 'OceanWay Tours scenic destination 2',
  },
  {
    src: 'https://images.unsplash.com/photo-1571406761758-9a3eed5338ef?w=1920&auto=format&fit=crop&q=80&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D',
    alt: 'OceanWay Tours scenic destination 3',
  },
];

const SLIDE_DURATION_MS = 6000;

export default function HomeHero() {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % HERO_IMAGES.length);
    }, SLIDE_DURATION_MS);

    return () => clearInterval(timer);
  }, []);

  return (
    <section className="relative min-h-[92vh] md:min-h-screen flex items-center justify-center pt-24 pb-16 overflow-hidden bg-[#0c1f38]">
      {/* Background Image Slideshow with Bright, Vivid Scenery Treatment */}
      <div className="absolute inset-0 z-0 overflow-hidden">
        {/* Instant static fallback image of slide 0 to prevent black flash on slow mobile networks */}
        <img
          src={HERO_IMAGES[0].src}
          alt={HERO_IMAGES[0].alt}
          className="absolute inset-0 w-full h-full object-cover object-center"
          style={{ filter: 'brightness(1.08) contrast(1.06) saturate(1.12)' }}
          loading="eager"
          decoding="async"
        />

        <AnimatePresence mode="sync">
          {HERO_IMAGES.map((img, index) =>
            index === activeIndex ? (
              <motion.img
                key={img.src}
                src={img.src}
                alt={img.alt}
                initial={{ opacity: 0, scale: 1.05 }}
                animate={{ opacity: 1, scale: 1.0 }}
                exit={{ opacity: 0 }}
                transition={{
                  opacity: { duration: 1.2, ease: 'easeInOut' },
                  scale: { duration: SLIDE_DURATION_MS / 1000 + 1.2, ease: 'easeOut' },
                }}
                className="absolute inset-0 w-full h-full object-cover object-center"
                style={{ filter: 'brightness(1.08) contrast(1.06) saturate(1.12)' }}
                loading="eager"
                decoding="async"
              />
            ) : null
          )}
        </AnimatePresence>

        {/* Light, refined gradient overlay: transparent in the center so tropical scenery is bright & vivid, gentle darkening at top and bottom for text clarity */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/35 via-black/10 to-black/45 z-10 pointer-events-none" />
        {/* Subtle radial vignette to focus attention while preserving scenery brightness */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_35%,rgba(0,0,0,0.3)_100%)] z-10 pointer-events-none" />
      </div>

      <div className="container mx-auto px-4 sm:px-6 relative z-20 flex flex-col items-center justify-center text-center max-w-4xl py-6 sm:py-8 w-full max-w-full">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="flex flex-col items-center w-full"
        >
          {/* Glass Badge */}
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/15 backdrop-blur-md border border-white/25 mb-6 sm:mb-8 shadow-lg max-w-full">
            <span className="bg-brand text-white text-[11px] sm:text-xs font-bold px-2.5 sm:px-3 py-1 rounded-full uppercase tracking-wider shrink-0">
              Bespoke
            </span>
            <span className="text-white text-xs sm:text-sm pr-2 font-medium truncate">
              Travel Beyond Expectations
            </span>
          </div>

          {/* Main Title */}
          <h1
            className="font-viney text-white font-normal mb-6 text-[52px] sm:text-[85px] md:text-[115px] lg:text-[135px] leading-[0.9] tracking-normal drop-shadow-[0_4px_28px_rgba(0,0,0,0.85)] max-w-full"
            style={{ letterSpacing: '0' }}
          >
            Travel Beyond<br />the Ordinary
          </h1>

          {/* Subtitle */}
          <p className="text-base sm:text-lg md:text-xl text-white/95 mb-10 max-w-2xl leading-relaxed font-light drop-shadow-[0_2px_12px_rgba(0,0,0,0.85)]">
            Explore extraordinary places across Sri Lanka, Thailand, Nepal, and India with tailor-made experiences designed around your travel style. Every journey is thoughtfully crafted to perfection.
          </p>

          {/* Action CTAs */}
          <div className="flex flex-col sm:flex-row items-center gap-4 w-full sm:w-auto mb-12">
            <Link
              href="/itineraries"
              className="inline-flex items-center justify-center gap-2 w-full sm:w-auto bg-brand hover:bg-brand/90 text-white px-8 py-4 rounded-full font-semibold text-base sm:text-lg transition-all text-center shadow-xl group border border-white/20"
            >
              <Compass className="w-5 h-5 text-white/90" />
              Explore Tour Packages
              <ArrowUpRight className="w-5 h-5 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
            </Link>

            <Link
              href="/contact"
              className="inline-flex items-center justify-center gap-2 w-full sm:w-auto bg-white/15 hover:bg-white/25 backdrop-blur-md text-white border border-white/30 px-8 py-4 rounded-full font-semibold text-base sm:text-lg transition-all text-center shadow-xl"
            >
              Request Custom Quote
            </Link>
          </div>

          {/* Slide Indicators */}
          <div className="flex items-center justify-center gap-2 mb-8" role="tablist" aria-label="Hero slideshow">
            {HERO_IMAGES.map((img, index) => (
              <button
                key={img.src}
                type="button"
                role="tab"
                aria-selected={index === activeIndex}
                aria-label={`Show slide ${index + 1}`}
                onClick={() => setActiveIndex(index)}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  index === activeIndex
                    ? 'w-8 bg-white'
                    : 'w-2 bg-white/45 hover:bg-white/70'
                }`}
              />
            ))}
          </div>

          {/* Value Badges Bar */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 w-full pt-8 border-t border-white/20 text-white/90 text-xs sm:text-sm">
            <div className="flex items-center justify-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
              <span>Handcrafted Private Itineraries</span>
            </div>
            <div className="flex items-center justify-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Best Value &amp; Verified Stays</span>
            </div>
            <div className="flex items-center justify-center gap-2">
              <span className="text-brand-light font-bold">24/7</span>
              <span>Dedicated Concierge Service</span>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

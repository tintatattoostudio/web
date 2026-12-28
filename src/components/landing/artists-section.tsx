'use client';

import type { CSSProperties } from 'react';
import { motion } from 'framer-motion';
import { AnimatedSection } from '@/components/sections/animated-section';
import { ArtistCard } from './artist-card';
import { fadeInUp, staggerChild } from '@/lib/animations/variants';
import { resolveArtists } from '@/lib/artists';
import { useTranslations } from 'next-intl';

export function ArtistsSection() {
  const t = useTranslations("landing");

  const artists = resolveArtists(useTranslations('landing.artists'));

  return (
    <section id="artists" className="container mx-auto px-4 py-24 md:py-32">
      <AnimatedSection
        variants={fadeInUp}
        className="text-center mb-16"
        threshold={0.1}
      >
        <h2 className="text-3xl md:text-5xl font-semibold mb-6">
          {t("artists.title")}
        </h2>
        <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto whitespace-pre-line leading-relaxed">
          {t("artists.content1")}
        </p>
        <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto whitespace-pre-line leading-relaxed">
          {t("artists.content2")}
        </p>
      </AnimatedSection>

      {/* Up to 4 artists share one row on xl; beyond that split into two rows (5 -> 3/2) */}
      <div
        className="flex flex-wrap justify-center gap-6"
        style={{ '--cols': artists.length <= 4 ? artists.length : Math.ceil(artists.length / 2) } as CSSProperties}
      >
        {artists.map((artist) => (
          <motion.div
            key={artist.instagram}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            variants={staggerChild}
            className="w-full max-w-sm md:basis-[calc((100%-1.5rem)/2)] xl:basis-[calc((100%-(var(--cols)-1)*1.5rem)/var(--cols))] xl:max-w-80"
          >
            <ArtistCard artist={artist} />
          </motion.div>
        ))}
      </div>
    </section>
  );
}

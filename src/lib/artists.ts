import type { Artist } from './types';

/**
 * Single source of truth for the artists. Names, aliases and specialties are
 * translated (messages: `landing.artists.list.<slug>`); everything else is here.
 */
type ArtistRecord = {
  slug: string;
  since: number;
  specialtyCount: number;
  instagram: string;
  picture: string;
  textSide: Artist['textSide'];
  focus: Artist['focus'];
};

export const ARTISTS = [
  {
    slug: 'lana',
    since: 2019,
    specialtyCount: 4,
    instagram: 'taro_tattoo_',
    picture: '/artists/lana.jpeg',
    textSide: 'right',
    focus: '78% 30%',
  },
  {
    slug: 'milan',
    since: 2013,
    specialtyCount: 2,
    instagram: 'milly_tattoos',
    picture: '/artists/milan.jpeg',
    textSide: 'left',
    focus: '22% 20%',
  },
  {
    slug: 'mito',
    since: 2014,
    specialtyCount: 2,
    instagram: 'mitopir',
    picture: '/artists/mito.jpeg',
    textSide: 'left',
    focus: '18% 20%',
  },
  {
    slug: 'nejc',
    since: 2021,
    specialtyCount: 3,
    instagram: 'brahma.tattoos',
    picture: '/artists/nejc.jpeg',
    textSide: 'right',
    focus: '80% 25%',
  },
] as const satisfies ReadonlyArray<ArtistRecord>;

export type ArtistSlug = (typeof ARTISTS)[number]['slug'];

export function findArtist(slug: string) {
  return ARTISTS.find((artist) => artist.slug === slug);
}

export function artistPath(slug: string): string {
  return `/artists/${slug}`;
}

export function instagramUrl(handle: string): string {
  return `https://www.instagram.com/${handle}/`;
}

/** Translator scoped to the `landing.artists` namespace. */
type ArtistTranslator = (key: string) => string;

export function resolveArtist(
  record: (typeof ARTISTS)[number],
  t: ArtistTranslator,
): Artist {
  return {
    slug: record.slug,
    name: t(`list.${record.slug}.name`),
    alias: t(`list.${record.slug}.alias`),
    since: record.since,
    specialties: Array.from({ length: record.specialtyCount }, (_, i) =>
      t(`list.${record.slug}.specialties.${i + 1}`),
    ),
    instagram: record.instagram,
    picture: record.picture,
    textSide: record.textSide,
    focus: record.focus,
  };
}

export function resolveArtists(t: ArtistTranslator): Array<Artist> {
  return ARTISTS.map((record) => resolveArtist(record, t));
}

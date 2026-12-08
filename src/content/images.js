import { statSync } from 'node:fs';
import { join } from 'node:path';
import { createHash } from 'node:crypto';

// Image registry. Every photo is a freely licensed Unsplash stand-in (Unsplash License),
// NOT a photograph of Maison Minaé, its team or its clients' results. The site labels them
// as illustrative (site.imagery = 'illustrative'). Replace them with the Maison's own
// photography: see docs/ASSET_INVENTORY.md. Alt text describes what is actually shown.
// `tag` drives the gallery filters: coiffure, ongles, head-spa, soins, maison.

export const images = {
  maisonLounge: {
    id: '1693578538512-fc66f318c833',
    tag: 'maison',
    alt: { fr: 'Salle de soin aux boiseries chaudes, fauteuils arrondis et lit de soin', en: 'Treatment room with warm wood panelling, rounded armchairs and a treatment bed' }
  },
  maisonArch: {
    id: '1719760518176-e124a5bcd025',
    tag: 'maison',
    alt: { fr: 'Pièce lumineuse aux murs crème, arches et plantes séchées', en: 'Bright room with cream walls, arches and dried plants' }
  },
  maisonVanity: {
    id: '1750036015902-c6f5ebca924e',
    tag: 'maison',
    alt: { fr: 'Miroir en arche, bois clair, marbre et plantes vertes', en: 'Arched mirror, light wood, marble and green plants' }
  },
  maisonFlowers: {
    id: '1741308478105-be6d989f3b19',
    tag: 'maison',
    alt: { fr: 'Coupe en bois garnie de fleurs blanches sur une table', en: 'Wooden bowl of white flowers on a table' }
  },
  maisonNiche: {
    id: '1676536162793-faa565d976d4',
    tag: 'maison',
    alt: { fr: 'Niche en arche garnie de flacons de vernis, entre deux plantes', en: 'Arched niche lined with nail polish bottles between two plants' }
  },
  hairWaves: {
    id: '1638064432648-bc2f9a91b06b',
    tag: 'coiffure',
    alt: { fr: 'Coiffeuse mettant en forme de longues ondulations châtain clair', en: 'Stylist shaping long light-brown waves' }
  },
  hairBlowdry: {
    id: '1580618672591-eb180b1a973f',
    tag: 'coiffure',
    alt: { fr: 'Brushing au sèche-cheveux et à la brosse ronde', en: 'Blow-dry with a hairdryer and round brush' }
  },
  hairPortrait: {
    id: '1682450285233-1fb10d4a4616',
    tag: 'coiffure',
    alt: { fr: 'Portrait d’une chevelure ondulée et lumineuse', en: 'Portrait of soft, glossy wavy hair' }
  },
  headspaRelax: {
    id: '1709316010508-6c86856540e4',
    tag: 'head-spa',
    alt: { fr: 'Femme détendue, les yeux fermés, allongée au bac à shampoing', en: 'Relaxed woman with eyes closed, lying at a shampoo basin' }
  },
  headspaWash: {
    id: '1717160675489-7779f2c91999',
    tag: 'head-spa',
    alt: { fr: 'Soin du cuir chevelu au bac, dans une lumière bleutée', en: 'Scalp treatment at the basin, in bluish light' }
  },
  headspaBasin: {
    id: '1793998370304-3308275bc99c',
    tag: 'head-spa',
    alt: { fr: 'Shampoing et massage du cuir chevelu au bac', en: 'Shampoo and scalp massage at the basin' }
  },
  facialMask: {
    id: '1570172619644-dfd03ed5d881',
    tag: 'soins',
    alt: { fr: 'Application d’un masque au pinceau pendant un soin du visage', en: 'Mask applied with a brush during a facial' }
  },
  facialTouch: {
    id: '1731514771613-991a02407132',
    tag: 'soins',
    alt: { fr: 'Gestes de soin sur le visage d’une cliente allongée', en: 'Hands performing a facial on a client lying down' }
  },
  facialGel: {
    id: '1647004692483-c5d942fe1137',
    tag: 'soins',
    alt: { fr: 'Masque visage appliqué pendant un soin en cabine', en: 'Face mask applied during a treatment-room facial' }
  },
  diagSkin: {
    id: '1552256031-811fa8f0a7b1',
    tag: 'soins',
    alt: { fr: 'Goutte de soin déposée sur la peau, mains gantées', en: 'A drop of skincare placed on the skin with gloved hands' }
  },
  nailsSalon: {
    id: '1632345031435-8727f6897d53',
    tag: 'ongles',
    alt: { fr: 'Manucure en cours, mains posées sur la table de soin', en: 'Manicure in progress, hands resting on the treatment table' }
  },
  nailsDark: {
    id: '1747095502856-ce86ee935741',
    tag: 'ongles',
    alt: { fr: 'Main aux ongles vernis foncés et bague', en: 'Hand with dark polished nails and a ring' }
  },
  nailsNude: {
    id: '1610992015762-45dca7fa3a85',
    tag: 'ongles',
    alt: { fr: 'Main aux ongles rose pâle sur une matière blanche', en: 'Hand with pale pink nails on a soft white surface' }
  },
  nailsPearl: {
    id: '1607779097040-26e80aa78e66',
    tag: 'ongles',
    alt: { fr: 'Ongles nacrés mauve, blanc et argent sur un pull clair', en: 'Pearly mauve, white and silver nails against a pale knit' }
  },
  pedicure: {
    id: '1668237150532-945907c2450d',
    tag: 'ongles',
    alt: { fr: 'Pieds aux ongles vernis après une pédicure', en: 'Feet with painted toenails after a pedicure' }
  }
};

// Gallery order (mixed universes, as a portfolio reads).
export const galleryOrder = [
  'hairWaves', 'maisonLounge', 'nailsSalon', 'headspaRelax',
  'facialMask', 'nailsDark', 'hairBlowdry', 'headspaWash',
  'maisonVanity', 'nailsPearl', 'facialGel', 'hairPortrait'
];

// ---------------------------------------------------------------------------
// Local image pipeline. Photos are served from /images/ (self-hosted WebP), not
// hotlinked: the build downloads each size once into src/public/images/ and reuses
// that cache afterwards, so visitors never wait on the CDN generating a variant.
// ---------------------------------------------------------------------------

const QUALITY = 72;
const used = new Map(); // local file name -> source (Unsplash URL, or file: original)
let preloads = [];

const source = (id, params) => `https://images.unsplash.com/photo-${id}?${params}`;

// The Maison's own photos: set `original: 'brand-photos/entree.jpg'` (relative to src/) on a
// registry entry. The build crops and resizes it with `sharp` (npm i sharp). The file's
// modification time is part of the name, so replacing a photo regenerates its sizes.
function originalVersion(original) {
  const mtime = statSync(join('src', original)).mtimeMs;
  return createHash('sha1').update(original + mtime).digest('hex').slice(0, 8);
}

function variant(key, rw, rh, w) {
  const image = images[key];
  const h = Math.round((w * rh) / rw);
  if (image.original) {
    const name = `${key}-${originalVersion(image.original)}-${rw}x${rh}-${w}.webp`;
    used.set(name, `file:${image.original}?w=${w}&h=${h}`);
    return `/images/${name}`;
  }
  const name = `${key}-${rw}x${rh}-${w}.webp`;
  used.set(name, source(image.id, `w=${w}&h=${h}&q=${QUALITY}&fm=webp&fit=crop&crop=entropy`));
  return `/images/${name}`;
}

/** Responsive srcset for a key, e.g. for the lightbox. */
export function srcset(key, ratio = '3:4', widths = [480, 720, 960, 1280]) {
  const [rw, rh] = ratio.split(':').map(Number);
  return widths.map((w) => `${variant(key, rw, rh, w)} ${w}w`).join(', ');
}

/**
 * Build a responsive <img>. `ratio` is "w:h"; widths are the srcset candidates.
 * Eager images (above the fold) are also queued for a <link rel="preload">.
 */
export function img(key, locale, { ratio = '3:4', sizes = '100vw', widths = [480, 720, 960], eager = false, className = '' } = {}) {
  const image = images[key];
  if (!image) throw new Error(`Unknown image: ${key}`);
  const [rw, rh] = ratio.split(':').map(Number);
  const set = widths.map((w) => `${variant(key, rw, rh, w)} ${w}w`).join(', ');
  const fallback = variant(key, rw, rh, widths[Math.min(1, widths.length - 1)]);
  const alt = (image.alt[locale] ?? image.alt.fr).replace(/"/g, '&quot;');
  if (eager) preloads.push({ srcset: set, sizes });
  return `<img src="${fallback}" srcset="${set}" sizes="${sizes}" width="${rw * 100}" height="${rh * 100}" alt="${alt}"${eager ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async"${className ? ` class="${className}"` : ''}>`;
}

export const altText = (key, locale) => images[key].alt[locale] ?? images[key].alt.fr;

/** Social sharing image (JPEG for widest compatibility), as a site-relative path. */
export function ogImage() {
  const image = images.maisonLounge;
  if (image.original) {
    const name = `og-maison-${originalVersion(image.original)}-1200x630.jpg`;
    used.set(name, `file:${image.original}?w=1200&h=630`);
    return `/images/${name}`;
  }
  const name = 'og-maison-1200x630.jpg';
  used.set(name, source(image.id, 'w=1200&h=630&q=78&fm=jpg&fit=crop&crop=entropy'));
  return `/images/${name}`;
}

/** Preloads queued by eager images since the last call (one page's worth). */
export function takePreloads() {
  const out = preloads;
  preloads = [];
  return out;
}

/** Every image file referenced by the pages rendered so far. */
export const imageManifest = () => used;

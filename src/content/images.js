// Image registry. These are freely licensed Unsplash photos (Unsplash License)
// standing in for the brand's own photography, which is not reused.
// To switch to licensed brand photos, replace `src` with a local path or another CDN URL;
// `id` values are only used to build Unsplash URLs.
// Alt text describes what is actually in the photo.

export const images = {
  hero: {
    id: '1719760518176-e124a5bcd025',
    alt: {
      fr: 'Pièce lumineuse aux murs crème, arches et plantes séchées',
      en: 'Bright room with cream walls, arches and dried plants',
      ru: 'Светлая комната с кремовыми стенами, арками и сухоцветами'
    }
  },
  niche: {
    id: '1676536162793-faa565d976d4',
    alt: {
      fr: 'Niche en arche garnie de flacons de vernis, entre deux plantes vertes',
      en: 'Arched niche lined with nail polish bottles between two green plants',
      ru: 'Арочная ниша с флаконами лака между двумя растениями'
    }
  },
  nailsNude: {
    id: '1610992015762-45dca7fa3a85',
    alt: {
      fr: 'Main aux ongles rose pâle posée sur une matière blanche',
      en: 'Hand with pale pink nails resting on a soft white surface',
      ru: 'Рука с бледно-розовыми ногтями на мягкой белой ткани'
    }
  },
  pedicure: {
    id: '1668237150532-945907c2450d',
    alt: {
      fr: 'Pieds aux ongles vernis en bleu, soin des pieds',
      en: 'Feet with blue painted toenails after a pedicure',
      ru: 'Стопы с синим лаком после педикюра'
    }
  },
  nailsPink: {
    id: '1612887390768-fb02affea7a6',
    alt: {
      fr: 'Ongles longs amande, vernis rose, sur un tissu blanc',
      en: 'Long almond nails in pink polish on white fabric',
      ru: 'Длинные ногти миндалевидной формы с розовым покрытием на белой ткани'
    }
  },
  nailsDeep: {
    id: '1658051054903-a30911f121d3',
    alt: {
      fr: 'Mains aux ongles prune posées sur un satin clair',
      en: 'Hands with plum nails resting on pale satin',
      ru: 'Руки со сливовым маникюром на светлом атласе'
    }
  },
  nailsPearl: {
    id: '1607779097040-26e80aa78e66',
    alt: {
      fr: 'Ongles nacrés mauve, blanc et argent sur un pull clair',
      en: 'Pearly mauve, white and silver nails against a pale knit',
      ru: 'Перламутровые ногти лилового, белого и серебристого оттенков на светлом свитере'
    }
  },
  nailsWatch: {
    id: '1679931992300-0ac06f445c16',
    alt: {
      fr: 'Main aux ongles nude portant une montre fine',
      en: 'Hand with nude nails wearing a slim watch',
      ru: 'Рука с нюдовыми ногтями и тонкими часами'
    }
  },
  nailsDark: {
    id: '1747095502856-ce86ee935741',
    alt: {
      fr: 'Main aux ongles vernis foncés et bague',
      en: 'Hand with dark polished nails and a ring',
      ru: 'Рука с тёмным лаком на ногтях и кольцом'
    }
  },
  nailsRing: {
    id: '1648844421727-cde6c4246b13',
    alt: {
      fr: 'Main aux ongles nude et bague argentée',
      en: 'Hand with nude nails and a silver ring',
      ru: 'Рука с нюдовыми ногтями и серебряным кольцом'
    }
  },
  nailsGesture: {
    id: '1617472556169-c5547fde3282',
    alt: {
      fr: 'Main élégante aux ongles soignés devant un mur clair',
      en: 'Graceful hand with groomed nails against a pale wall',
      ru: 'Изящная рука с ухоженными ногтями на фоне светлой стены'
    }
  },
  roomChair: {
    id: '1695527081827-fdbc4e77be9b',
    alt: {
      fr: 'Pièce blanche avec fauteuil, poufs tressés et plantes',
      en: 'White room with a chair, woven poufs and plants',
      ru: 'Белая комната с креслом, плетёными пуфами и растениями'
    }
  },
  wicker: {
    id: '1578500361532-ce1c4fa01c69',
    alt: {
      fr: 'Fauteuil en osier et plaid sombre sur parquet clair',
      en: 'Wicker armchair with a dark throw on a light wooden floor',
      ru: 'Плетёное кресло с тёмным пледом на светлом полу'
    }
  },
  flowers: {
    id: '1741308478105-be6d989f3b19',
    alt: {
      fr: 'Coupe en bois garnie de fleurs blanches sur une table',
      en: 'Wooden bowl of white flowers on a table',
      ru: 'Деревянная чаша с белыми цветами на столе'
    }
  },
  facade: {
    id: '1609885728259-3e0b01e8210e',
    alt: {
      fr: 'Façade haussmannienne en pierre avec porte cochère',
      en: 'Haussmann-style stone façade with a carriage door',
      ru: 'Каменный фасад в османовском стиле с воротами'
    }
  },
  polish: {
    id: '1619607146034-5a05296c8f9a',
    alt: {
      fr: 'Rangées de flacons de vernis colorés sur des étagères dorées',
      en: 'Rows of coloured nail polish bottles on gold shelves',
      ru: 'Ряды флаконов цветного лака на золотых полках'
    }
  }
};

// ---------------------------------------------------------------------------
// Local image pipeline. Photos are served from /images/ (self-hosted WebP), not
// hotlinked: the build downloads each size once into src/public/images/ and reuses
// that cache afterwards, so visitors never wait on the CDN generating a variant.
// ---------------------------------------------------------------------------

const QUALITY = 72;
const used = new Map(); // local file name -> source URL
let preloads = [];

const source = (id, params) => `https://images.unsplash.com/photo-${id}?${params}`;

function variant(key, rw, rh, w) {
  const image = images[key];
  const h = Math.round((w * rh) / rw);
  const name = `${key}-${rw}x${rh}-${w}.webp`;
  used.set(name, source(image.id, `w=${w}&h=${h}&q=${QUALITY}&fm=webp&fit=crop&crop=entropy`));
  return `/images/${name}`;
}

/**
 * Build a responsive <img>. `ratio` is "w:h"; widths are the srcset candidates.
 * Eager images (above the fold) are also queued for a <link rel="preload">.
 */
export function img(key, locale, { ratio = '3:4', sizes = '100vw', widths = [480, 720, 960], eager = false, className = '' } = {}) {
  const image = images[key];
  if (!image) throw new Error(`Unknown image: ${key}`);
  const [rw, rh] = ratio.split(':').map(Number);
  const srcset = widths.map((w) => `${variant(key, rw, rh, w)} ${w}w`).join(', ');
  const fallback = variant(key, rw, rh, widths[Math.min(1, widths.length - 1)]);
  const alt = (image.alt[locale] ?? image.alt.fr).replace(/"/g, '&quot;');
  if (eager) preloads.push({ srcset, sizes });
  return `<img src="${fallback}" srcset="${srcset}" sizes="${sizes}" width="${rw * 100}" height="${rh * 100}" alt="${alt}"${eager ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async"${className ? ` class="${className}"` : ''}>`;
}

/** Social sharing image (JPEG for widest compatibility), as a site-relative path. */
export function ogImage() {
  const name = 'og-hero-1200x630.jpg';
  used.set(name, source(images.hero.id, 'w=1200&h=630&q=78&fm=jpg&fit=crop&crop=entropy'));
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

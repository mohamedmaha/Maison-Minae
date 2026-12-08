// Maison Minaé — service catalogue and service-page content.
// Only `verification: 'verified'` services are published. No price or duration has been
// published by the Maison in accessible sources, so `price` and `duration` stay null and the
// site shows « Tarif sur demande ». Evidence: docs/SERVICE_INVENTORY.md.

const IG = (code) => `Instagram @maisonminae.ma, publication ${code}`;

export const categories = [
  {
    id: 'coiffure',
    route: 'coiffure',
    number: '01',
    verification: 'verified',
    source: [IG('Dgn42gFCKCi'), IG('Dgigc3EMO38'), IG('DgVSgI2CEBS')],
    images: { hero: 'hairWaves', card: 'hairWaves', gallery: ['hairBlowdry', 'hairPortrait'] },
    brands: ['oribe', 'tokio'],
    related: ['head-spa', 'diagnostic'],
    fr: {
      name: 'Coiffure & soins capillaires',
      short: 'Coiffure',
      card: 'Diagnostic du cuir chevelu, rituels réparateurs et gammes professionnelles choisies pour votre chevelure.',
      title: 'La beauté du cheveu, comprise avant d’être sublimée.',
      intro: 'À la Maison, chaque chevelure est d’abord observée. Pour tout soin capillaire, un diagnostic personnalisé avec analyse du cuir chevelu vous est offert : il oriente le choix du rituel et des produits.',
      philosophyTitle: 'Le bon soin, pour chaque cheveu.',
      philosophy: 'Réparation, brillance, renforcement, protection de la couleur ou équilibre du cuir chevelu : nous choisissons la gamme professionnelle qui répond aux besoins réels de votre chevelure.',
      note: 'Pour vos rendez-vous coiffure, le détail des prestations et des tarifs vous est communiqué sur demande, par téléphone ou par message.',
      steps: [
        ['Le diagnostic', 'Une analyse du cuir chevelu, offerte pour tout soin capillaire réalisé à la Maison.'],
        ['Le rituel', 'Un soin choisi pour vos besoins, du rituel Tokio Inkarami aux gammes ORIBE.'],
        ['Au quotidien', 'Les gammes ORIBE sont aussi disponibles à la vente à la Maison, pour prolonger le soin chez vous.']
      ],
      faq: [
        ['Le diagnostic capillaire est-il inclus ?', 'Oui. Pour tout soin capillaire réalisé à la Maison, un diagnostic personnalisé avec analyse du cuir chevelu vous est offert.'],
        ['Puis-je acheter les produits utilisés pendant mon soin ?', 'Les gammes ORIBE sélectionnées par la Maison sont disponibles à la vente sur place.']
      ]
    },
    en: {
      name: 'Hair & haircare',
      short: 'Hair',
      card: 'Scalp diagnosis, restorative rituals and professional ranges chosen for your hair.',
      title: 'Hair, understood before it is enhanced.',
      intro: 'At the Maison, every head of hair is observed first. With every hair treatment you are offered a personalised diagnosis with scalp analysis, which guides the choice of ritual and products.',
      philosophyTitle: 'The right treatment for every hair.',
      philosophy: 'Repair, shine, strength, colour protection or scalp balance: we choose the professional range that answers what your hair really needs.',
      note: 'For hairdressing appointments, the detailed services and prices are shared on request, by phone or by message.',
      steps: [
        ['The diagnosis', 'A scalp analysis, offered with every hair treatment at the Maison.'],
        ['The ritual', 'A treatment chosen for your needs, from the Tokio Inkarami ritual to the ORIBE ranges.'],
        ['Every day', 'The ORIBE ranges are also sold at the Maison, so the care continues at home.']
      ],
      faq: [
        ['Is the hair diagnosis included?', 'Yes. With every hair treatment at the Maison, you are offered a personalised diagnosis with scalp analysis.'],
        ['Can I buy the products used in my treatment?', 'The ORIBE ranges selected by the Maison are sold on site.']
      ]
    }
  },
  {
    id: 'head-spa',
    route: 'head-spa',
    number: '02',
    verification: 'verified',
    source: [IG('DgLcV6piLIG'), IG('DgKss4KoaDu'), IG('DgKm25coR_j')],
    images: { hero: 'headspaRelax', card: 'headspaRelax', gallery: ['headspaWash', 'maisonLounge'] },
    related: ['coiffure', 'soins-visage'],
    fr: {
      name: 'Head Spa',
      short: 'Head Spa',
      card: 'Un rituel dédié au cuir chevelu : une parenthèse de douceur et de lâcher-prise.',
      title: 'Un instant pour soi.',
      intro: 'Le Head Spa de Maison Minaé est une parenthèse dédiée au cuir chevelu : une expérience sensorielle, beaucoup de douceur, et un véritable moment de lâcher-prise.',
      philosophyTitle: 'Des soins pour vos cheveux. Du repos pour votre esprit.',
      philosophy: 'Un rituel pensé autour du cuir chevelu, là où commence la beauté du cheveu, et autour de vous, le temps d’un moment de calme.',
      faq: [['Comment réserver un Head Spa ?', 'Par téléphone au 05 37 56 50 88 ou par message privé sur Instagram (@maisonminae.ma).']]
    },
    en: {
      name: 'Head Spa',
      short: 'Head Spa',
      card: 'A ritual devoted to the scalp: a gentle pause to let go.',
      title: 'A moment for yourself.',
      intro: 'The Maison Minaé Head Spa is a pause devoted to the scalp: a sensory experience, a great deal of gentleness and a real moment to let go.',
      philosophyTitle: 'Care for your hair. Rest for your mind.',
      philosophy: 'A ritual built around the scalp, where beautiful hair begins, and around you, for a moment of calm.',
      faq: [['How do I book a Head Spa?', 'By phone on +212 5 37 56 50 88 or by private message on Instagram (@maisonminae.ma).']]
    }
  },
  {
    id: 'onglerie',
    route: 'onglerie',
    number: '03',
    verification: 'verified',
    source: [IG('DgCkr3wCAc7'), IG('DgCjoZzomU1'), IG('Dgnmv97MD9C')],
    images: { hero: 'nailsSalon', card: 'nailsSalon', gallery: ['nailsDark', 'nailsNude', 'pedicure'] },
    related: ['soins-visage', 'coiffure'],
    fr: {
      name: 'Onglerie',
      short: 'Onglerie',
      card: 'Manucure et pédicure, des finitions les plus discrètes à l’effet cat eye.',
      title: 'Le soin des mains, jusqu’au bout des ongles.',
      intro: 'Manucure et pédicure : des mains et des pieds soignés, et une finition choisie avec vous, de la plus discrète à la plus affirmée.',
      philosophyTitle: 'Une précision qui se voit.',
      philosophy: 'Chaque rendez-vous est un moment pour vous : on prend le temps de choisir la teinte et la finition qui vous ressemblent.',
      faq: [['Quelles finitions proposez-vous ?', 'Parmi les finitions réalisées à la Maison figure l’effet cat eye. Pour le détail des finitions et des tarifs, contactez-nous.']]
    },
    en: {
      name: 'Nails',
      short: 'Nails',
      card: 'Manicure and pedicure, from the most discreet finish to the cat-eye effect.',
      title: 'Hand care, down to the fingertips.',
      intro: 'Manicure and pedicure: well-groomed hands and feet, and a finish chosen with you, from the most discreet to the boldest.',
      philosophyTitle: 'Precision you can see.',
      philosophy: 'Every appointment is a moment for you: we take the time to choose the shade and finish that suit you.',
      faq: [['Which finishes do you offer?', 'The finishes done at the Maison include the cat-eye effect. For the full list of finishes and prices, get in touch.']]
    }
  },
  {
    id: 'soins-visage',
    route: 'soins-visage',
    number: '04',
    verification: 'verified',
    source: [IG('Df-PH3HoGg2'), IG('DgFk2OGiMGb')],
    images: { hero: 'facialMask', card: 'facialMask', gallery: ['facialGel', 'facialTouch'] },
    brands: ['esthemax'],
    related: ['diagnostic', 'head-spa'],
    fr: {
      name: 'Soins du visage',
      short: 'Soins visage',
      card: 'Des soins ciblés, choisis après l’analyse de votre peau.',
      title: 'Votre peau est unique. Votre soin aussi.',
      intro: 'Avant le soin, la compréhension : notre Skin Analyzer évalue les caractéristiques de votre peau pour vous proposer un soin ciblé et personnalisé.',
      philosophyTitle: 'Hydratation, confort et éclat.',
      philosophy: 'Le soin visage Esthemax et son masque Hydrojelly® : une texture gelée sensorielle, des actifs choisis selon les besoins de votre peau, et un vrai moment de détente.',
      steps: [
        ['L’analyse', 'Le Skin Analyzer mesure hydratation, pores, rides, pigmentation, sébum et imperfections.'],
        ['Le soin', 'Un soin ciblé et personnalisé, adapté aux besoins réels de votre peau.']
      ],
      faq: [['Comment savoir quel soin me convient ?', 'L’analyse de peau au Skin Analyzer permet de comprendre les besoins de votre peau et d’orienter le choix d’un soin ciblé.']]
    },
    en: {
      name: 'Facial care',
      short: 'Facials',
      card: 'Targeted facials, chosen after analysing your skin.',
      title: 'Your skin is unique. So is your treatment.',
      intro: 'Understanding comes first: our Skin Analyzer assesses your skin so we can suggest a targeted, personalised treatment.',
      philosophyTitle: 'Hydration, comfort and glow.',
      philosophy: 'The Esthemax facial and its Hydrojelly® mask: a sensory jelly texture, actives chosen for your skin’s needs, and a real moment of relaxation.',
      steps: [
        ['The analysis', 'The Skin Analyzer measures hydration, pores, wrinkles, pigmentation, sebum and imperfections.'],
        ['The treatment', 'A targeted, personalised treatment that answers what your skin really needs.']
      ],
      faq: [['How do I know which treatment suits me?', 'A skin analysis with the Skin Analyzer shows what your skin needs and guides the choice of a targeted treatment.']]
    }
  },
  {
    id: 'diagnostic',
    route: 'diagnostic',
    number: '05',
    verification: 'verified',
    source: [IG('DgFk2OGiMGb'), IG('Dgigc3EMO38')],
    images: { hero: 'diagSkin', card: 'diagSkin', gallery: ['headspaBasin'] },
    related: ['soins-visage', 'coiffure'],
    fr: {
      name: 'Diagnostic beauté',
      short: 'Diagnostic',
      card: 'Analyse de peau et analyse du cuir chevelu, pour un soin pensé pour vous.',
      title: 'Chaque beauté est unique.',
      intro: 'Comprendre avant d’agir : à la Maison, l’analyse précède le soin, pour la peau comme pour le cuir chevelu.',
      philosophyTitle: 'Comprendre, puis proposer.',
      philosophy: 'L’objectif est simple : connaître les besoins spécifiques de votre peau et de vos cheveux pour vous proposer des soins ciblés, personnalisés et adaptés.',
      analyses: [
        ['La peau', 'Avec le Skin Analyzer, une technologie d’analyse cutanée.', ['Hydratation', 'Pores', 'Rides', 'Pigmentation', 'Sébum', 'Imperfections']],
        ['Le cuir chevelu', 'Un diagnostic personnalisé avec analyse du cuir chevelu, offert pour tout soin capillaire.', ['Avant chaque soin capillaire']]
      ],
      faq: [['Le diagnostic est-il payant ?', 'L’analyse du cuir chevelu est offerte pour tout soin capillaire réalisé à la Maison. Pour l’analyse de peau, le tarif vous est communiqué sur demande.']]
    },
    en: {
      name: 'Beauty diagnosis',
      short: 'Diagnosis',
      card: 'Skin analysis and scalp analysis, for a treatment designed around you.',
      title: 'Every beauty is unique.',
      intro: 'Understand before acting: at the Maison, analysis comes before treatment, for skin and scalp alike.',
      philosophyTitle: 'Understand, then suggest.',
      philosophy: 'The aim is simple: know the specific needs of your skin and hair, so we can suggest targeted, personalised treatments.',
      analyses: [
        ['Skin', 'With the Skin Analyzer, a skin-analysis technology.', ['Hydration', 'Pores', 'Wrinkles', 'Pigmentation', 'Sebum', 'Imperfections']],
        ['Scalp', 'A personalised diagnosis with scalp analysis, offered with every hair treatment.', ['Before every hair treatment']]
      ],
      faq: [['Is the diagnosis charged?', 'The scalp analysis is offered with every hair treatment at the Maison. For the skin analysis, the price is shared on request.']]
    }
  }
];

const svc = (id, category, source, fr, en, extra = {}) => ({
  id,
  category,
  name: { fr: fr[0], en: en[0] },
  description: { fr: fr[1], en: en[1] },
  duration: null, // minutes — not published by the Maison
  price: null, // MAD — not published by the Maison
  priceType: 'on-request',
  status: 'available',
  booking: { request: true },
  verification: 'verified',
  source,
  ...extra
});

export const services = [
  svc('coiffure', 'coiffure', [IG('Dgn42gFCKCi'), IG('Dgigc3EMO38')],
    ['Coiffure', 'Vos rendez-vous coiffure à la Maison. Le détail des prestations vous est communiqué sur demande.'],
    ['Hairdressing', 'Your hairdressing appointments at the Maison. Detailed services are shared on request.']),
  svc('soin-tokio-inkarami', 'coiffure', [IG('Dgigc3EMO38')],
    ['Soin capillaire Tokio Inkarami', 'Un rituel de réparation profonde associant kératines et fullerènes, pour renforcer la fibre, restaurer la souplesse et révéler la brillance.'],
    ['Tokio Inkarami hair treatment', 'A deep-repair ritual combining keratins and fullerenes to strengthen the fibre, restore suppleness and bring out shine.']),
  svc('soins-oribe', 'coiffure', [IG('DgVSgI2CEBS'), IG('DgVR-OPoPdF')],
    ['Soins capillaires ORIBE', 'Cinq gammes choisies selon les besoins du cheveu : réparation, brillance, renforcement, protection de la couleur et équilibre du cuir chevelu.'],
    ['ORIBE hair treatments', 'Five ranges chosen for what your hair needs: repair, shine, strength, colour protection and scalp balance.']),
  svc('head-spa', 'head-spa', [IG('DgLcV6piLIG'), IG('DgKss4KoaDu'), IG('DgKm25coR_j')],
    ['Head Spa', 'Un rituel dédié au cuir chevelu et à la détente : une expérience sensorielle et un moment de lâcher-prise.'],
    ['Head Spa', 'A ritual devoted to the scalp and relaxation: a sensory experience and a moment to let go.']),
  svc('manucure', 'onglerie', [IG('DgCkr3wCAc7'), IG('Dgnmv97MD9C')],
    ['Manucure', 'Le soin des mains et des ongles, et une finition choisie avec vous, jusqu’à l’effet cat eye.'],
    ['Manicure', 'Care for hands and nails, with a finish chosen with you, up to the cat-eye effect.']),
  svc('pedicure', 'onglerie', [IG('DgCjoZzomU1')],
    ['Pédicure', 'Le soin des pieds et des ongles, dans le calme de la Maison.'],
    ['Pedicure', 'Care for feet and toenails, in the calm of the Maison.']),
  svc('soin-visage-esthemax', 'soins-visage', [IG('Df-PH3HoGg2')],
    ['Soin visage Esthemax au masque Hydrojelly®', 'Une texture gelée sensorielle et des actifs choisis selon les besoins de votre peau : hydratation, confort et éclat.'],
    ['Esthemax facial with Hydrojelly® mask', 'A sensory jelly texture and actives chosen for your skin’s needs: hydration, comfort and glow.']),
  svc('analyse-de-peau', 'diagnostic', [IG('DgFk2OGiMGb')],
    ['Analyse de peau au Skin Analyzer', 'Hydratation, pores, rides, pigmentation, sébum et imperfections : comprendre votre peau pour choisir un soin ciblé.'],
    ['Skin analysis with the Skin Analyzer', 'Hydration, pores, wrinkles, pigmentation, sebum and imperfections: understanding your skin to choose a targeted treatment.']),
  svc('diagnostic-capillaire', 'diagnostic', [IG('Dgigc3EMO38')],
    ['Diagnostic capillaire et analyse du cuir chevelu', 'Offert pour tout soin capillaire réalisé à la Maison.'],
    ['Hair diagnosis and scalp analysis', 'Offered with every hair treatment at the Maison.'],
    { priceType: 'included' })
];

export const publishedServices = () => services.filter((s) => s.verification === 'verified' && s.status === 'available');
export const servicesIn = (categoryId) => publishedServices().filter((s) => s.category === categoryId);
export const categoryById = (id) => categories.find((c) => c.id === id);

// Brands used at the Maison. No partnership or reseller status is claimed.
export const brands = [
  {
    id: 'oribe',
    name: 'ORIBE',
    source: [IG('DgVSgI2CEBS'), IG('DgVR-OPoPdF')],
    fr: {
      role: 'Soins capillaires · en soin et à la vente à la Maison',
      text: 'Des formulations innovantes et des textures sensorielles. Cinq gammes sélectionnées par la Maison, selon les besoins du cheveu :',
      list: ['Réparation', 'Brillance', 'Renforcement', 'Protection de la couleur', 'Équilibre du cuir chevelu']
    },
    en: {
      role: 'Haircare · in treatments and for sale at the Maison',
      text: 'Innovative formulas and sensory textures. Five ranges selected by the Maison, according to what the hair needs:',
      list: ['Repair', 'Shine', 'Strength', 'Colour protection', 'Scalp balance']
    }
  },
  {
    id: 'tokio',
    name: 'Tokio Inkarami',
    source: [IG('Dgigc3EMO38')],
    fr: {
      role: 'Soin capillaire · en rituel à la Maison',
      text: 'Un soin de réparation profonde du cheveu, associant kératines et fullerènes, pour les chevelures fragilisées ou en manque de vitalité.',
      list: ['Renforce la fibre', 'Restaure la souplesse', 'Révèle la brillance']
    },
    en: {
      role: 'Hair treatment · as a ritual at the Maison',
      text: 'A deep hair-repair treatment combining keratins and fullerenes, for weakened or tired hair.',
      list: ['Strengthens the fibre', 'Restores suppleness', 'Brings out shine']
    }
  },
  {
    id: 'esthemax',
    name: 'Esthemax',
    source: [IG('Df-PH3HoGg2')],
    fr: {
      role: 'Soin du visage · en cabine',
      text: 'Le soin visage et son masque Hydrojelly® : une texture gelée ultra-sensorielle et des actifs choisis selon les besoins de la peau.',
      list: ['Hydratation', 'Confort', 'Éclat']
    },
    en: {
      role: 'Facial care · in the treatment room',
      text: 'The facial and its Hydrojelly® mask: an ultra-sensory jelly texture and actives chosen for the skin’s needs.',
      list: ['Hydration', 'Comfort', 'Glow']
    }
  }
];

export function priceLabel(service, locale) {
  if (service.priceType === 'included') return locale === 'en' ? 'Offered with hair treatments' : 'Offert avec les soins capillaires';
  if (service.price == null) return locale === 'en' ? 'Price on request' : 'Tarif sur demande';
  return locale === 'en' ? `${service.price} MAD` : `${service.price} DH`;
}

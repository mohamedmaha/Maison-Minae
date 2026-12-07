export default {
  code: 'en',
  label: 'EN',
  name: 'English',
  ogLocale: 'en_GB',

  meta: {
    siteName: 'MIEL Paris',
    home: {
      title: 'MIEL Paris – The Art of Nail Care · Russian manicure Paris 8e',
      description: 'Russian manicure, pedicure and gel extensions studio at 79 boulevard de Courcelles, Paris 8e. Book online with Planity.'
    },
    services: {
      title: 'Treatments & prices – MIEL Paris',
      description: 'The full MIEL Paris menu: Russian manicure, gel polish, gel overlays, extensions, pedicure, nail art and removals, with durations and prices.'
    },
    studio: {
      title: 'The studio – MIEL Paris',
      description: 'A nail care studio at 79 boulevard de Courcelles, Paris 8e. Address, directions and contact.'
    },
    shop: {
      title: 'The MIEL selection – MIEL Paris',
      description: 'Shades and finishes to discover at the MIEL Paris studio, with advice from the team.'
    },
    booking: {
      title: 'Book – MIEL Paris',
      description: 'Choose your treatment and time slot at MIEL Paris. Durations and prices for every treatment, booking via Planity.'
    },
    privacy: {
      title: 'Privacy policy – MIEL Paris',
      description: 'How MIEL Paris handles your personal data.'
    },
    notFound: {
      title: 'Page not found – MIEL Paris',
      description: 'This page does not exist or has moved.'
    }
  },

  ui: {
    skip: 'Skip to content',
    announcement: 'The art of nail care · Russian manicure · Paris 8e',
    home: 'Home',
    menuOpen: 'Open menu',
    menuClose: 'Close menu',
    mainNav: 'Main navigation',
    language: 'Language',
    languageCurrent: 'Current language: English',
    book: 'Book an appointment',
    bookShort: 'Book',
    shopShort: 'Shop',
    nav: {
      services: 'Treatments',
      servicesLong: 'Treatments & prices',
      studio: 'The studio',
      shop: 'The MIEL selection',
      find: 'Find us',
      reviews: 'Google reviews'
    },
    newTab: '(opens in a new tab)',
    footer: {
      tagline: 'The art of nail care, down to the smallest detail.',
      house: 'The house',
      visit: 'Visit us',
      follow: 'Stay in touch',
      directions: 'Directions',
      instagram: 'Instagram',
      whatsapp: 'WhatsApp',
      reviews: 'Reviews on Google',
      legal: 'Russian manicure · Pedicure · Nail care',
      privacy: 'Privacy'
    },
    welcome: {
      title: 'Welcome to MIEL.',
      text: 'A question before your first visit? Our team will help you choose the right treatment.',
      cta: 'Chat with the studio',
      close: 'Close'
    },
    sticky: 'Book a treatment',
    duration: 'Duration',
    price: 'Price',
    bookItem: 'Book',
    bookItemLabel: (name) => `Book: ${name}`
  },

  trust: [
    { icon: 'sparkles', title: 'Precision in every gesture', text: 'The Russian technique, our signature.' },
    { icon: 'heart', title: 'Made to measure', text: 'Shape, length and finish of your choice.' },
    { icon: 'pin', title: 'A Parisian address', text: '79 boulevard de Courcelles, Paris 8e.' },
    { icon: 'star', title: '5.0 / 5 on Google', text: '23 reviews · Read them', link: 'google' }
  ],

  reviews: {
    eyebrow: 'In their words',
    title: 'What our clients say.',
    link: 'All reviews on Google',
    stars: '5 out of 5 stars',
    source: 'Excerpt from a Google review · December 2026',
    meta: '5.0 / 5 · 23 Google reviews · Rating checked on 3 December 2026.'
  },

  faq: {
    eyebrow: 'Before your visit',
    title: 'Your questions, answered.',
    items: [
      {
        q: 'What is a Russian manicure?',
        a: 'A meticulous prep of the nail and the cuticle line for a clean, precise result. At MIEL it is part of every manicure, from classic polish to gel extensions.'
      },
      {
        q: 'Which treatment should I choose?',
        a: 'For groomed natural nails, the Russian manicure with or without classic polish. For colour that lasts, gel polish. To strengthen the nail, a gel overlay; to add length, an extension. Not sure? Message us and we will guide you.'
      },
      {
        q: 'How do I book an appointment?',
        a: 'Online with Planity, where every treatment is listed with its duration and price. You can also message us on WhatsApp or call +33 6 73 29 53 07.'
      },
      {
        q: 'I already have a set. What should I book?',
        a: 'Add the removal that matches what you are wearing (gel polish, gel, tips or acrylic), or choose an infill if you are keeping your gel set. Send us a photo if in doubt.'
      }
    ],
    cta: 'A question? Message us'
  },

  bookBand: {
    eyebrow: 'A moment for you',
    title: 'Give your hands this moment.',
    text: 'Choose your treatment and time slot online with Planity.',
    cta: 'Book an appointment'
  },

  menu: {
    lead: 'The treatment menu, exactly as it is offered for booking.',
    expand: 'Show or hide'
  },

  home: {
    hero: {
      eyebrow: 'Nail care studio · Paris 8e',
      title: 'MIEL Paris',
      script: 'The art of nail care',
      text: 'The precise touch of a Russian manicure, and a calm moment that is yours alone.',
      cta: 'Explore treatments',
      corner: '79 boulevard de Courcelles · Paris 8e'
    },
    intro: {
      eyebrow: 'Our approach',
      title: 'The right gesture. Effortless beauty.',
      text: 'On boulevard de Courcelles, MIEL cares for your nails with the rigour of the Russian manicure: cuticles worked to the millimetre, a shape drawn for your hands, a finish chosen with you.',
      cta: 'Discover the studio'
    },
    cards: {
      eyebrow: 'Treatments',
      title: 'A treatment for every wish.',
      link: 'See the menu & prices',
      items: [
        { image: 'nailsNude', title: 'Russian manicure', text: 'A meticulous nail and cuticle prep, then the finish of your choice.', cta: 'Manicures', hash: '#master-miel' },
        { image: 'pedicure', title: 'Pedicure', text: 'Complete foot care, comfortably settled in our dedicated space.', cta: 'Pedicures', hash: '#pedicure' },
        { image: 'nailsPink', title: 'Gel & extensions', text: 'Strengthen the natural nail or add length, with a made-to-measure structure.', cta: 'Choose my finish', hash: '#master-miel' }
      ]
    },
    split: {
      eyebrow: 'The studio · Paris 8e',
      title: 'A pause in the heart of Paris.',
      paragraphs: [
        'Soft light, natural materials, only a few chairs: the studio was designed like a private salon, where care begins the moment you step inside.',
        'Take your time choosing a shade. For everything else, simply settle in.'
      ],
      cta: 'Step into the studio'
    },
    gallery: {
      eyebrow: 'Our work',
      title: 'The work, as it is.',
      link: 'Follow MIEL on Instagram'
    }
  },

  services: {
    intro: {
      eyebrow: 'MIEL craftsmanship',
      title: 'Detail makes the difference.',
      text: 'Every manicure combines nail shaping with precise cuticle care. Classic polish, gel polish, overlay or extension: the finish follows your wish.',
      chips: [
        { label: 'Master MIEL', hash: '#master-miel' },
        { label: 'Master Arezou', hash: '#master-arezou' },
        { label: 'Pedicure', hash: '#pedicure' }
      ]
    },
    gallery: {
      eyebrow: 'Our work',
      title: 'Precision, in pictures.',
      link: 'See Instagram'
    }
  },

  studio: {
    split: {
      eyebrow: 'Welcome to MIEL',
      title: 'Taking time, at last.',
      paragraphs: [
        'MIEL is a studio dedicated to nail care at 79 boulevard de Courcelles. People come for the precision, and come back for the pause it offers.',
        'Manicure stations bathed in light and a separate pedicure area: everything invites you to settle in.'
      ],
      list: ['The Russian manicure, our signature', 'A dedicated pedicure space', 'The MIEL ritual, depending on your treatment']
    },
    gallery: {
      eyebrow: 'The studio in pictures',
      title: 'A place to linger.'
    },
    visit: {
      eyebrow: 'Visit us',
      title: 'Your MIEL address.',
      text: 'Available time slots are listed on Planity. A question before your visit? The team will answer.',
      map: 'View on Google Maps',
      write: 'Message us'
    }
  },

  shop: {
    split: {
      eyebrow: 'To discover at the studio',
      title: 'One shade, your signature.',
      paragraphs: [
        'A discreet nude, a deep shade or a pearly sheen: choosing your colour is part of the treatment.',
        'Our selection of shades can be discovered at the studio. The team will suggest a finish that suits your wishes and the treatment you booked.',
        'To find out which products are available, get in touch.'
      ],
      cta: 'Chat with MIEL'
    },
    gallery: {
      eyebrow: 'Shades, as worn',
      title: 'Find your inspiration.',
      captions: ['Deep shades', 'Luminous pearls', 'Powdery pinks', 'Delicate nudes'],
      cta: 'Book your treatment'
    }
  },

  booking: {
    intro: {
      eyebrow: 'Your next visit',
      title: 'Choose your moment.',
      text: 'Duration and price are listed for every treatment. If you are already wearing a set, remember to add the right removal or infill.',
      cta: 'Book directly on Planity'
    }
  },

  privacy: {
    title: 'Privacy policy',
    updated: 'Last updated: 3 December 2026',
    sections: [
      { h: 'Who we are', p: 'MIEL Paris (mielparis.fr) processes the data needed to book appointments and reply to your messages.' },
      { h: 'Data controller', p: 'MIEL — 79 boulevard de Courcelles, 75008 Paris — {email}.' },
      { h: 'Data concerned', p: 'The identity and contact details you share with us via Planity, WhatsApp, phone or email, and the content of your messages.' },
      { h: 'Purposes', p: 'Managing appointments and client relations.' },
      { h: 'Cookies', p: 'This site sets no analytics or advertising cookies. Only the dismissal of the welcome message is remembered, in your browser’s local storage.' },
      { h: 'Your rights', p: 'Access, rectification, erasure, restriction, objection and portability: write to us at {email}. You may also contact the CNIL.' }
    ]
  },

  notFound: {
    eyebrow: 'Error 404',
    title: 'This page has slipped away.',
    text: 'The link may be old, or the page may have moved.',
    home: 'Back to home',
    services: 'See treatments'
  }
};

// Copy for the English site. Business facts come from src/content/site.js.
// Opening hours are never typed here: they come from site.hours through hoursText()/daysLong().
import { site, hoursText, daysLong, timeLabel, bookingSlots } from '../site.js';

const slots = bookingSlots();
const first = timeLabel(slots[0], 'en');
const last = timeLabel(slots.at(-1), 'en');

export default {
  code: 'en',
  label: 'EN',
  name: 'English',
  ogLocale: 'en_GB',

  meta: {
    siteName: 'Maison Minaé',
    home: { title: 'Maison Minaé – Beauty house in Hay Riad, Rabat', description: `Hair and haircare, Head Spa, nails, facials and beauty diagnosis in Hay Riad, Rabat. ${hoursText('en')}.` },
    maison: { title: 'The Maison – Maison Minaé, Rabat', description: 'Maison Minaé, a beauty and wellbeing house in Hay Riad, Rabat: its approach, its care universes and its address.' },
    prestations: { title: 'Our services – Maison Minaé, Rabat', description: 'Hair and haircare, Head Spa, nails, facials and beauty diagnosis at Maison Minaé, Hay Riad.' },
    coiffure: { title: 'Hair & haircare in Hay Riad – Maison Minaé', description: 'ORIBE and Tokio Inkarami hair treatments, with a scalp diagnosis offered with every hair treatment. Hay Riad, Rabat.' },
    'head-spa': { title: 'Head Spa in Rabat – Maison Minaé', description: 'The Maison Minaé Head Spa in Hay Riad: a ritual devoted to the scalp and a real moment to let go.' },
    onglerie: { title: 'Nails in Hay Riad – Manicure & pedicure – Maison Minaé', description: 'Manicure and pedicure at Maison Minaé, Hay Riad, Rabat. Book by phone or private message.' },
    'soins-visage': { title: 'Facials in Rabat – Maison Minaé', description: 'Esthemax facial with Hydrojelly® mask and Skin Analyzer skin analysis at Maison Minaé, Hay Riad.' },
    diagnostic: { title: 'Beauty diagnosis – skin and scalp analysis – Maison Minaé', description: 'Skin analysis with the Skin Analyzer and scalp analysis at Maison Minaé, Hay Riad, Rabat.' },
    marques: { title: 'Our brands – ORIBE, Tokio Inkarami, Esthemax – Maison Minaé', description: 'The brands used at Maison Minaé: ORIBE and Tokio Inkarami haircare, Esthemax facial care.' },
    galerie: { title: 'Gallery – Maison Minaé', description: 'Hair, nails, Head Spa, treatments and the world of the Maison.' },
    tarifs: { title: 'Prices – Maison Minaé, Rabat', description: 'The Maison Minaé service menu by universe. Prices shared on request.' },
    reservation: { title: 'Booking – Maison Minaé, Rabat', description: 'Book at Maison Minaé by phone on +212 5 37 56 50 88 or by private message on Instagram, or prepare your request online.' },
    contact: { title: 'Contact & directions – Maison Minaé, Hay Riad', description: `Maison Minaé, Shop no. 11, Building B, corner of Al Hodal and Ananas streets, Hay Riad, Rabat. ${hoursText('en')}.` },
    privacy: { title: 'Privacy policy – Maison Minaé', description: 'How Maison Minaé handles your personal data.' },
    notFound: { title: 'Page not found – Maison Minaé', description: 'This page does not exist or has moved.' }
  },

  ui: {
    skip: 'Skip to content',
    announcement: ['Maison Minaé — Hay Riad, Rabat', hoursText('en')],
    home: 'Home',
    menuOpen: 'Open menu',
    menuClose: 'Close menu',
    showServices: 'Show the care universes',
    mainNav: 'Main navigation',
    language: 'Language',
    book: 'Book',
    bookLong: 'Book an appointment',
    nav: {
      maison: 'The Maison',
      prestations: 'Our services',
      allServices: 'All services',
      marques: 'Our brands',
      galerie: 'Gallery',
      tarifs: 'Prices',
      contact: 'Contact'
    },
    newTab: '(opens in a new tab)',
    call: 'Call the Maison',
    message: 'Message on Instagram',
    directions: 'Directions',
    hoursLabel: 'Opening hours',
    hours: hoursText('en'),
    addressLabel: 'Address',
    phoneLabel: 'Phone',
    footer: {
      intro: 'A beauty and wellbeing house in Hay Riad, Rabat.',
      house: 'The Maison',
      services: 'Services',
      visit: 'Visit us',
      follow: 'Stay in touch',
      privacy: 'Privacy',
      illustrative: 'Illustrative photography.'
    },
    welcome: {
      title: 'Welcome to Maison Minaé.',
      text: 'A question before your first visit? We will help you choose the treatment that suits you.',
      call: 'Call the Maison',
      message: 'Message on Instagram',
      close: 'Close'
    },
    sticky: 'Book',
    priceLabel: 'Price',
    discover: 'Discover',
    illustrative: 'Illustrative image'
  },

  faq: {
    eyebrow: 'Before your visit',
    title: 'Your questions, answered.',
    items: [
      ['How do I book an appointment?', 'By phone on +212 5 37 56 50 88 or by private message on Instagram (@maisonminae.ma). You can also prepare your request online on the Booking page.'],
      ['Where is Maison Minaé?', 'Shop no. 11, Building B, at the corner of Al Hodal and Ananas streets, in Hay Riad, Rabat.'],
      ['What are your opening hours?', `The Maison is open ${daysLong('en')}, from ${timeLabel(site.hours.opens, 'en')} to ${timeLabel(site.hours.closes, 'en')}.`],
      ['Which services do you offer?', 'Hair and haircare, Head Spa, nails (manicure and pedicure), facials and beauty diagnosis: skin analysis and scalp analysis.'],
      ['Do you offer personalised treatments?', 'Yes. With every hair treatment you are offered a personalised diagnosis with scalp analysis. For skin, our Skin Analyzer assesses hydration, pores, wrinkles, pigmentation, sebum and imperfections to guide the choice of treatment.']
    ],
    cta: 'Another question? Message us'
  },

  bookBand: {
    eyebrow: 'A moment for you',
    title: 'Treat yourself to a moment.',
    text: 'Discover the Maison Minaé experience and choose the treatment that suits you.',
    cta: 'Book an appointment',
    secondary: 'Contact us'
  },

  home: {
    hero: {
      eyebrow: 'Beauty house · Rabat',
      titleA: 'The art of revealing',
      titleB: 'your beauty.',
      text: 'A world where personalised care, expertise and wellbeing come together.',
      cta: 'Book an appointment',
      secondary: 'Explore our services',
      corner: 'Hay Riad · Rabat'
    },
    maison: {
      eyebrow: 'The Minaé world',
      title: 'A house devoted to your beauty.',
      paragraphs: [
        'In the heart of Hay Riad, Maison Minaé brings your hair, hands and skin under one roof, around a simple idea: understand before caring.',
        'Diagnosis, carefully chosen professional ranges, relaxing rituals: every appointment is designed around you.'
      ],
      cta: 'Discover the Maison',
      tagline: 'Our expertise, devoted to your beauty'
    },
    universes: { eyebrow: 'Our expertise', title: 'Treatments designed for you.', link: 'All services' },
    signature: { eyebrow: 'Signature', title: 'A moment for yourself.', text: 'Discover a ritual devoted to the scalp, combining expert hands, targeted care and relaxation.', cta: 'Discover the Head Spa', quote: 'Care for your hair. Rest for your mind.' },
    haircare: {
      eyebrow: 'Professional haircare',
      title: 'The art of beautiful hair.',
      text: 'Every head of hair is different. The Maison has selected five ORIBE ranges according to what hair needs, and offers the Tokio Inkarami repair ritual.',
      needs: ['Repair', 'Shine', 'Strength', 'Colour protection', 'Scalp balance'],
      note: 'The ORIBE ranges are available as treatments at the Maison and for sale on site.',
      cta: 'Discover our hair rituals'
    },
    diagnosis: {
      eyebrow: 'Beauty diagnosis',
      title: 'Every beauty is unique.',
      points: [
        ['Understanding your needs', 'Analysis comes before treatment, for skin and scalp alike.'],
        ['Analysing your skin', 'The Skin Analyzer assesses hydration, pores, wrinkles, pigmentation, sebum and imperfections.'],
        ['Analysing your scalp', 'A personalised diagnosis, offered with every hair treatment.'],
        ['Choosing the right treatment', 'Targeted treatments that answer what your skin and hair really need.']
      ],
      cta: 'Discover our expertise'
    },
    experience: { eyebrow: 'The Maison', title: 'A pause of serenity.', text: 'Soft light, warm materials, attentive hands: a place designed so that care begins the moment you arrive.', cta: 'See the gallery' }
  },

  maison: {
    hero: { eyebrow: 'The Maison', title: 'Beauty and wellbeing, under one roof.' },
    intro: {
      eyebrow: 'Our approach',
      title: 'Our expertise, devoted to your beauty.',
      paragraphs: [
        'Maison Minaé is a beauty and wellbeing house in Hay Riad, Rabat, bringing together hair and haircare, Head Spa, nails, facials and beauty diagnosis.',
        'One conviction guides every appointment: beautiful skin, like beautiful hair, starts with a clear understanding of its needs.'
      ]
    },
    pillars: {
      eyebrow: 'What guides us',
      title: 'Three kinds of attention.',
      items: [
        ['Understand', 'Skin analysis with the Skin Analyzer, a scalp diagnosis with every hair treatment.'],
        ['Choose', 'Carefully selected professional brands: ORIBE, Tokio Inkarami, Esthemax.'],
        ['Take time', `Open ${daysLong('en')}, so you can take a pause whenever you wish.`]
      ]
    },
    visit: { eyebrow: 'Visit us', title: 'Hay Riad, Rabat.' }
  },

  prestations: {
    hero: { eyebrow: 'Our services', title: 'Five universes, one kind of attention.', text: 'Every service starts with listening to your needs. Prices are shared on request.' },
    link: 'Explore'
  },

  service: {
    servicesEyebrow: 'Services',
    servicesTitle: 'At the Maison.',
    experienceEyebrow: 'The experience',
    experienceTitle: 'How your treatment unfolds.',
    galleryEyebrow: 'In pictures',
    brandsEyebrow: 'Brands',
    brandsTitle: 'Used at the Maison.',
    analysesEyebrow: 'What we analyse',
    faqTitle: 'Frequently asked.',
    relatedEyebrow: 'Also discover',
    bookThis: 'Request an appointment'
  },

  marques: {
    hero: { eyebrow: 'Our brands', title: 'Brands chosen with care.', text: 'The brands below are used for treatments at the Maison. The ORIBE ranges are also sold on site. No online sales.' },
    disclaimer: 'ORIBE, Tokio Inkarami, Esthemax and Hydrojelly are trademarks of their respective owners.',
    cta: 'Discover our hair treatments'
  },

  galerie: {
    hero: { eyebrow: 'Gallery', title: 'The world of Maison Minaé.' },
    filtersLabel: 'Filter the gallery',
    filters: { all: 'All', coiffure: 'Hair', ongles: 'Nails', 'head-spa': 'Head Spa', soins: 'Treatments', maison: 'The Maison' },
    note: 'Illustrative images: the gallery will feature the Maison’s own photographs.',
    open: 'Enlarge',
    lightbox: { close: 'Close', prev: 'Previous image', next: 'Next image', counter: (i, n) => `${i} / ${n}`, error: 'Image unavailable.' },
    empty: 'No images in this category yet.',
    instagram: 'Follow the Maison on Instagram'
  },

  tarifs: {
    hero: { eyebrow: 'Prices', title: 'The Maison’s menu.', text: 'Prices and durations are shared on request, by phone or by message. The detailed menu is also shown in the “La Carte” story on Instagram.' },
    filtersLabel: 'Show a universe',
    all: 'All universes',
    book: 'Book'
  },

  reservation: {
    hero: { eyebrow: 'Booking', title: 'Choose your moment.', text: 'The Maison takes appointments by phone and by private message on Instagram.' },
    channels: {
      phoneTitle: 'By phone',
      phoneText: `${hoursText('en')}.`,
      messageTitle: 'By private message',
      messageText: 'Message us on Instagram, @maisonminae.ma.'
    },
    form: {
      eyebrow: 'Prepare your request',
      title: 'Your request, in a few steps.',
      intro: 'Prepare your request here, then send it to the Maison by message or read it out by phone. The time you choose is a preference: your appointment is only confirmed once the Maison replies.',
      steps: ['Universe', 'Service', 'Date & time', 'Your details', 'Summary'],
      stepOf: (i, n) => `Step ${i} of ${n}`,
      categoryLegend: 'Which universe interests you?',
      serviceLegend: 'Which service?',
      serviceAdvice: 'I would like advice',
      serviceAdviceText: 'Not sure yet: the Maison will guide you.',
      dateLabel: 'Preferred date',
      timeLabel: 'Preferred time',
      timeHint: `Preferred time between ${first} and ${last}. The Maison confirms the time with you.`,
      nameLabel: 'Full name',
      phoneLabel: 'Phone',
      phoneHint: 'So the Maison can call you back.',
      noteLabel: 'Details (optional)',
      notePlaceholder: 'Hair length, preferred finish, first visit…',
      back: 'Back',
      next: 'Continue',
      review: 'Review my request',
      summaryTitle: 'Your request',
      summary: { category: 'Universe', service: 'Service', when: 'Preference', name: 'Name', phone: 'Phone', note: 'Details' },
      sendTitle: 'Send to the Maison',
      copy: 'Copy the request',
      openInstagram: 'Open Instagram',
      sendCall: 'Call the Maison',
      sendEndpoint: 'Send the request',
      sendHowTo: 'To send it by message: copy the request, open Instagram, then paste it into a message to @maisonminae.ma.',
      disclaimer: 'This is an appointment request, not a confirmed booking.',
      newRequest: 'Prepare another request',
      messages: {
        'category-required': 'Choose a universe to continue.',
        'service-required': 'Choose a service to continue.',
        'date-required': 'Choose a date.',
        'date-invalid': 'Enter a valid date.',
        'date-past': 'This date has passed. Choose a date from today onwards.',
        'date-too-far': `Choose a date within the next ${site.bookingRules.maxDaysAhead} days.`,
        'date-closed': 'The Maison is closed that day. Choose another date.',
        'date-no-slots-today': 'No more times can be requested today. Choose another date.',
        'time-required': 'Choose a preferred time.',
        'time-invalid': `Choose a time between ${first} and ${last}.`,
        'time-elapsed': 'This time has already passed. Choose a later time or another date.',
        'name-required': 'Enter your name (at least 2 characters).',
        'phone-required': 'Enter a phone number.',
        'phone-characters': 'The number can only contain digits, spaces, dots, hyphens, brackets and a leading “+”.',
        'phone-plus': 'The “+” can only appear at the start of the number.',
        'phone-short': 'This number is incomplete.',
        'phone-long': 'This number is too long.',
        'phone-format': 'This number does not look valid. Examples: +212 6 12 34 56 78 or +44 20 7946 0958.',
        'review-changed': 'Something needs checking before the request can be sent.',
        copied: 'Request copied. Open Instagram and paste it into a message.',
        'copy-failed': 'Automatic copying did not work. The request text is selected: copy it by hand (Ctrl + C, ⌘ + C on a Mac, or a long press on a phone).',
        sending: 'Sending the request…',
        sent: 'Request sent. It is not a confirmed appointment yet: the Maison will contact you to confirm or suggest another time.',
        'send-error': 'Sending failed. Try again, call the Maison or message it on Instagram.',
        'send-timeout': 'The request got no answer in time. Try again, or call the Maison.',
        'image-error': 'Image unavailable.'
      },
      messageIntro: 'Hello Maison Minaé, I would like to book an appointment.',
      noJs: 'To prepare your request online, enable JavaScript. You can also call the Maison on +212 5 37 56 50 88.'
    }
  },

  contact: {
    hero: { eyebrow: 'Contact', title: 'Coming to the Maison.' },
    map: 'Open in Google Maps',
    write: 'Message on Instagram'
  },

  privacy: {
    title: 'Privacy policy',
    updated: 'Last updated: 7 December 2026',
    sections: [
      ['Data controller', 'Maison Minaé — Shop no. 11, Building B, corner of Al Hodal and Ananas streets, Hay Riad, Rabat. Phone: +212 5 37 56 50 88.'],
      ['Data concerned', 'The information you give us to book an appointment (name, phone, requested service, details), by phone or by private message on Instagram.'],
      ['Request form', 'The form on the Booking page stores nothing on our servers: it prepares a message that you choose to send yourself on Instagram or read out by phone.'],
      ['Purpose', 'Organising your appointments and answering your questions.'],
      ['Cookies', 'This site sets no analytics or advertising cookies. Only the dismissal of the welcome message is remembered, in your browser’s local storage.'],
      ['Your rights', 'You can ask to access, correct or delete your data by contacting the Maison by phone, in line with Moroccan law no. 09-08 on the protection of individuals with regard to the processing of personal data.']
    ]
  },

  notFound: { eyebrow: 'Error 404', title: 'This page has slipped away.', text: 'The link may be old, or the page may have moved.', home: 'Back to home', services: 'See our services' }
};

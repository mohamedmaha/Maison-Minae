// Copy for the French site (default). Business facts come from src/content/site.js;
// editorial lines are proposals pending the Maison's approval (see docs/MISSING_BUSINESS_INFORMATION.md).
// Opening hours are never typed here: they come from site.hours through hoursText()/daysLong().
import { site, hoursText, daysLong, timeLabel, bookingSlots } from '../site.js';

const slots = bookingSlots();
const first = timeLabel(slots[0], 'fr');
const last = timeLabel(slots.at(-1), 'fr');

export default {
  code: 'fr',
  label: 'FR',
  name: 'Français',
  ogLocale: 'fr_MA',

  meta: {
    siteName: 'Maison Minaé',
    home: { title: 'Maison Minaé – Maison de beauté à Hay Riad, Rabat', description: `Coiffure et soins capillaires, Head Spa, onglerie, soins du visage et diagnostic beauté à Hay Riad, Rabat. ${hoursText('fr')}.` },
    maison: { title: 'La Maison – Maison Minaé, Rabat', description: 'Maison Minaé, maison de beauté et de bien-être à Hay Riad, Rabat : son approche, ses univers de soin et son adresse.' },
    prestations: { title: 'Nos prestations – Maison Minaé, Rabat', description: 'Coiffure et soins capillaires, Head Spa, onglerie, soins du visage et diagnostic beauté chez Maison Minaé, Hay Riad.' },
    coiffure: { title: 'Coiffure & soins capillaires à Hay Riad – Maison Minaé', description: 'Soins capillaires ORIBE et Tokio Inkarami, avec diagnostic et analyse du cuir chevelu offerts pour tout soin capillaire. Hay Riad, Rabat.' },
    'head-spa': { title: 'Head Spa à Rabat – Maison Minaé', description: 'Le Head Spa de Maison Minaé à Hay Riad : un rituel dédié au cuir chevelu et un vrai moment de lâcher-prise.' },
    onglerie: { title: 'Onglerie à Hay Riad – Manucure & pédicure – Maison Minaé', description: 'Manucure et pédicure chez Maison Minaé, Hay Riad, Rabat. Réservation par téléphone ou message privé.' },
    'soins-visage': { title: 'Soins du visage à Rabat – Maison Minaé', description: 'Soin visage Esthemax au masque Hydrojelly® et analyse de peau au Skin Analyzer chez Maison Minaé, Hay Riad.' },
    diagnostic: { title: 'Diagnostic beauté – analyse de peau et du cuir chevelu – Maison Minaé', description: 'Analyse de peau au Skin Analyzer et analyse du cuir chevelu chez Maison Minaé, Hay Riad, Rabat.' },
    marques: { title: 'Nos marques – ORIBE, Tokio Inkarami, Esthemax – Maison Minaé', description: 'Les marques utilisées à Maison Minaé : soins capillaires ORIBE et Tokio Inkarami, soin visage Esthemax.' },
    galerie: { title: 'Galerie – Maison Minaé', description: 'Coiffure, onglerie, Head Spa, soins et l’univers de la Maison.' },
    tarifs: { title: 'Tarifs – Maison Minaé, Rabat', description: 'La carte des prestations de Maison Minaé par univers. Tarifs communiqués sur demande.' },
    reservation: { title: 'Réservation – Maison Minaé, Rabat', description: 'Réservez chez Maison Minaé par téléphone au 05 37 56 50 88 ou par message privé sur Instagram, ou préparez votre demande en ligne.' },
    contact: { title: 'Contact & accès – Maison Minaé, Hay Riad', description: `Maison Minaé, Magasin n°11, Bâtiment B, angle des rues Al Hodal et Ananas, Hay Riad, Rabat. ${hoursText('fr')}. 05 37 56 50 88.` },
    privacy: { title: 'Politique de confidentialité – Maison Minaé', description: 'Comment Maison Minaé traite vos données personnelles.' },
    notFound: { title: 'Page introuvable – Maison Minaé', description: 'Cette page n’existe pas ou a été déplacée.' }
  },

  ui: {
    skip: 'Aller au contenu',
    announcement: ['Maison Minaé — Hay Riad, Rabat', hoursText('fr')],
    home: 'Accueil',
    menuOpen: 'Ouvrir le menu',
    menuClose: 'Fermer le menu',
    showServices: 'Afficher les univers de soin',
    mainNav: 'Navigation principale',
    language: 'Langue',
    book: 'Réserver',
    bookLong: 'Réserver un rendez-vous',
    nav: {
      maison: 'La Maison',
      prestations: 'Nos prestations',
      allServices: 'Toutes les prestations',
      marques: 'Nos marques',
      galerie: 'Galerie',
      tarifs: 'Tarifs',
      contact: 'Contact'
    },
    newTab: '(nouvel onglet)',
    call: 'Appeler la Maison',
    message: 'Écrire sur Instagram',
    directions: 'Itinéraire',
    hoursLabel: 'Horaires',
    hours: hoursText('fr'),
    addressLabel: 'Adresse',
    phoneLabel: 'Téléphone',
    footer: {
      intro: 'Maison de beauté et de bien-être à Hay Riad, Rabat.',
      house: 'La Maison',
      services: 'Prestations',
      visit: 'Nous rendre visite',
      follow: 'Restons en lien',
      privacy: 'Confidentialité',
      illustrative: 'Photographies d’illustration.'
    },
    welcome: {
      title: 'Bienvenue chez Maison Minaé.',
      text: 'Une question avant votre première visite ? Nous vous aidons à choisir le soin qui vous correspond.',
      call: 'Appeler la Maison',
      message: 'Écrire sur Instagram',
      close: 'Fermer'
    },
    sticky: 'Réserver',
    priceLabel: 'Tarif',
    discover: 'Découvrir',
    illustrative: 'Visuel d’illustration'
  },

  faq: {
    eyebrow: 'Avant votre visite',
    title: 'Vos questions, nos réponses.',
    items: [
      ['Comment prendre rendez-vous ?', 'Par téléphone au 05 37 56 50 88 ou par message privé sur Instagram (@maisonminae.ma). Vous pouvez aussi préparer votre demande en ligne, depuis la page Réservation.'],
      ['Où se trouve Maison Minaé ?', 'Magasin n°11, Bâtiment B, à l’angle des rues Al Hodal et Ananas, à Hay Riad, Rabat.'],
      ['Quels sont vos horaires ?', `La Maison est ouverte ${daysLong('fr')}, de ${timeLabel(site.hours.opens, 'fr')} à ${timeLabel(site.hours.closes, 'fr')}.`],
      ['Quels types de prestations proposez-vous ?', 'Coiffure et soins capillaires, Head Spa, onglerie (manucure et pédicure), soins du visage et diagnostic beauté : analyse de peau et analyse du cuir chevelu.'],
      ['Proposez-vous des soins personnalisés ?', 'Oui. Pour tout soin capillaire, un diagnostic personnalisé avec analyse du cuir chevelu vous est offert. Pour la peau, notre Skin Analyzer évalue hydratation, pores, rides, pigmentation, sébum et imperfections afin d’orienter le choix du soin.']
    ],
    cta: 'Une autre question ? Écrivez-nous'
  },

  bookBand: {
    eyebrow: 'Un moment pour vous',
    title: 'Offrez-vous un moment pour vous.',
    text: 'Découvrez l’expérience Maison Minaé et choisissez le soin qui vous correspond.',
    cta: 'Prendre rendez-vous',
    secondary: 'Nous contacter'
  },

  home: {
    hero: {
      eyebrow: 'Maison de beauté · Rabat',
      titleA: 'L’art de révéler',
      titleB: 'votre beauté.',
      text: 'Découvrez un univers où soins personnalisés, expertise et bien-être se rencontrent.',
      cta: 'Réserver un rendez-vous',
      secondary: 'Découvrir nos prestations',
      corner: 'Hay Riad · Rabat'
    },
    maison: {
      eyebrow: 'L’univers Minaé',
      title: 'Une maison dédiée à votre beauté.',
      paragraphs: [
        'Au cœur de Hay Riad, Maison Minaé réunit sous un même toit vos cheveux, vos mains et votre peau, autour d’une idée simple : comprendre avant de prendre soin.',
        'Diagnostic, gammes professionnelles choisies avec exigence, rituels de détente : chaque rendez-vous est pensé pour vous.'
      ],
      cta: 'Découvrir la Maison',
      tagline: 'Notre expertise au service de votre beauté'
    },
    universes: { eyebrow: 'Nos expertises', title: 'Des soins pensés pour vous.', link: 'Toutes les prestations' },
    signature: { eyebrow: 'Signature', title: 'Un instant pour soi.', text: 'Découvrez un rituel dédié au cuir chevelu, associant gestes experts, soins ciblés et relaxation.', cta: 'Découvrir le Head Spa', quote: 'Des soins pour vos cheveux. Du repos pour votre esprit.' },
    haircare: {
      eyebrow: 'Soins capillaires professionnels',
      title: 'The art of beautiful hair.',
      text: 'Chaque chevelure a ses particularités. La Maison a sélectionné cinq gammes ORIBE selon les besoins du cheveu, et propose le rituel de réparation Tokio Inkarami.',
      needs: ['Réparation', 'Brillance', 'Renforcement', 'Protection de la couleur', 'Équilibre du cuir chevelu'],
      note: 'Les gammes ORIBE sont disponibles en soin à la Maison et à la vente sur place.',
      cta: 'Découvrir nos rituels capillaires'
    },
    diagnosis: {
      eyebrow: 'Diagnostic beauté',
      title: 'Chaque beauté est unique.',
      points: [
        ['Comprendre vos besoins', 'L’analyse précède le soin, pour la peau comme pour le cuir chevelu.'],
        ['Analyser votre peau', 'Le Skin Analyzer évalue hydratation, pores, rides, pigmentation, sébum et imperfections.'],
        ['Analyser votre cuir chevelu', 'Un diagnostic personnalisé, offert pour tout soin capillaire.'],
        ['Choisir le bon soin', 'Des soins ciblés, adaptés aux besoins réels de votre peau et de vos cheveux.']
      ],
      cta: 'Découvrir notre expertise'
    },
    experience: { eyebrow: 'La Maison', title: 'Une parenthèse de sérénité.', text: 'Lumière douce, matières chaudes, gestes attentifs : un lieu pensé pour que le soin commence dès votre arrivée.', cta: 'Voir la galerie' }
  },

  maison: {
    hero: { eyebrow: 'La Maison', title: 'Beauté et bien-être, sous un même toit.' },
    intro: {
      eyebrow: 'Notre approche',
      title: 'Notre expertise au service de votre beauté.',
      paragraphs: [
        'Maison Minaé est une maison de beauté et de bien-être installée à Hay Riad, à Rabat. Coiffure et soins capillaires, Head Spa, onglerie, soins du visage et diagnostic beauté s’y rencontrent.',
        'Une conviction guide chaque rendez-vous : une belle peau, comme une belle chevelure, commence par une bonne compréhension de ses besoins.'
      ]
    },
    pillars: {
      eyebrow: 'Ce qui nous guide',
      title: 'Trois attentions.',
      items: [
        ['Comprendre', 'Analyse de peau au Skin Analyzer, diagnostic du cuir chevelu pour tout soin capillaire.'],
        ['Choisir', 'Des marques professionnelles sélectionnées : ORIBE, Tokio Inkarami, Esthemax.'],
        ['Prendre le temps', `Un lieu ouvert ${daysLong('fr')}, pour s’accorder une parenthèse quand vous le souhaitez.`]
      ]
    },
    visit: { eyebrow: 'Nous rendre visite', title: 'Hay Riad, Rabat.' }
  },

  prestations: {
    hero: { eyebrow: 'Nos prestations', title: 'Cinq univers, une même attention.', text: 'Chaque prestation commence par l’écoute de vos besoins. Les tarifs vous sont communiqués sur demande.' },
    link: 'Voir l’univers'
  },

  service: {
    servicesEyebrow: 'Les prestations',
    servicesTitle: 'À la Maison.',
    experienceEyebrow: 'L’expérience',
    experienceTitle: 'Comment se déroule votre soin.',
    galleryEyebrow: 'En images',
    brandsEyebrow: 'Les marques',
    brandsTitle: 'Utilisées à la Maison.',
    analysesEyebrow: 'Ce que nous analysons',
    faqTitle: 'Questions fréquentes.',
    relatedEyebrow: 'À découvrir aussi',
    bookThis: 'Demander un rendez-vous'
  },

  marques: {
    hero: { eyebrow: 'Nos marques', title: 'Des marques choisies avec exigence.', text: 'Les marques ci-dessous sont utilisées pour les soins réalisés à la Maison. Les gammes ORIBE sont également disponibles à la vente sur place. Aucune vente en ligne.' },
    disclaimer: 'Les noms ORIBE, Tokio Inkarami, Esthemax et Hydrojelly sont des marques de leurs propriétaires respectifs.',
    cta: 'Découvrir nos soins capillaires'
  },

  galerie: {
    hero: { eyebrow: 'Galerie', title: 'L’univers Maison Minaé.' },
    filtersLabel: 'Filtrer la galerie',
    filters: { all: 'Tout', coiffure: 'Coiffure', ongles: 'Ongles', 'head-spa': 'Head Spa', soins: 'Soins', maison: 'La Maison' },
    note: 'Visuels d’illustration : la galerie accueillera les photographies de la Maison.',
    open: 'Agrandir',
    lightbox: { close: 'Fermer', prev: 'Image précédente', next: 'Image suivante', counter: (i, n) => `${i} / ${n}`, error: 'Image indisponible.' },
    empty: 'Aucune image dans cette catégorie pour le moment.',
    instagram: 'Suivre la Maison sur Instagram'
  },

  tarifs: {
    hero: { eyebrow: 'Tarifs', title: 'La carte de la Maison.', text: 'Les tarifs et durées sont communiqués sur demande, par téléphone ou par message. La carte détaillée est également présentée dans la story « La Carte » sur Instagram.' },
    filtersLabel: 'Afficher un univers',
    all: 'Tous les univers',
    book: 'Réserver'
  },

  reservation: {
    hero: { eyebrow: 'Réservation', title: 'Choisissez votre moment.', text: 'La Maison prend vos rendez-vous par téléphone et par message privé sur Instagram.' },
    channels: {
      phoneTitle: 'Par téléphone',
      phoneText: `${hoursText('fr')}.`,
      messageTitle: 'Par message privé',
      messageText: 'Écrivez-nous sur Instagram, @maisonminae.ma.'
    },
    form: {
      eyebrow: 'Préparer votre demande',
      title: 'Votre demande, en quelques étapes.',
      intro: 'Préparez votre demande ici, puis envoyez-la à la Maison par message ou lisez-la par téléphone. Le créneau indiqué est une préférence : votre rendez-vous n’est confirmé qu’après la réponse de la Maison.',
      steps: ['Univers', 'Prestation', 'Date & heure', 'Coordonnées', 'Récapitulatif'],
      stepOf: (i, n) => `Étape ${i} sur ${n}`,
      categoryLegend: 'Quel univers vous intéresse ?',
      serviceLegend: 'Quelle prestation ?',
      serviceAdvice: 'Je souhaite un conseil',
      serviceAdviceText: 'Vous ne savez pas encore : la Maison vous oriente.',
      dateLabel: 'Date souhaitée',
      timeLabel: 'Heure souhaitée',
      timeHint: `Heure souhaitée entre ${first} et ${last}. La Maison vous confirme le créneau.`,
      nameLabel: 'Nom et prénom',
      phoneLabel: 'Téléphone',
      phoneHint: 'Pour que la Maison puisse vous rappeler.',
      noteLabel: 'Précisions (facultatif)',
      notePlaceholder: 'Longueur des cheveux, finition souhaitée, première visite…',
      back: 'Retour',
      next: 'Continuer',
      review: 'Vérifier ma demande',
      summaryTitle: 'Votre demande',
      summary: { category: 'Univers', service: 'Prestation', when: 'Préférence', name: 'Nom', phone: 'Téléphone', note: 'Précisions' },
      sendTitle: 'Envoyer à la Maison',
      copy: 'Copier la demande',
      openInstagram: 'Ouvrir Instagram',
      sendCall: 'Appeler la Maison',
      sendEndpoint: 'Envoyer la demande',
      sendHowTo: 'Pour l’envoyer par message : copiez la demande, ouvrez Instagram, puis collez-la dans un message à @maisonminae.ma.',
      disclaimer: 'Ceci est une demande de rendez-vous, pas une réservation confirmée.',
      newRequest: 'Préparer une autre demande',
      messages: {
        'category-required': 'Choisissez un univers pour continuer.',
        'service-required': 'Choisissez une prestation pour continuer.',
        'date-required': 'Choisissez une date.',
        'date-invalid': 'Indiquez une date valide.',
        'date-past': 'Cette date est passée. Choisissez une date à partir d’aujourd’hui.',
        'date-too-far': `Choisissez une date dans les ${site.bookingRules.maxDaysAhead} prochains jours.`,
        'date-closed': 'La Maison est fermée ce jour-là. Choisissez une autre date.',
        'date-no-slots-today': 'Plus aucune heure ne peut être demandée aujourd’hui. Choisissez une autre date.',
        'time-required': 'Choisissez une heure souhaitée.',
        'time-invalid': `Choisissez une heure entre ${first} et ${last}.`,
        'time-elapsed': 'Cette heure est déjà passée. Choisissez une heure plus tardive ou une autre date.',
        'name-required': 'Indiquez votre nom (2 caractères au moins).',
        'phone-required': 'Indiquez un numéro de téléphone.',
        'phone-characters': 'Le numéro ne peut contenir que des chiffres, des espaces, des points, des tirets, des parenthèses et un « + » au début.',
        'phone-plus': 'Le « + » ne peut figurer qu’au début du numéro.',
        'phone-short': 'Ce numéro est incomplet.',
        'phone-long': 'Ce numéro est trop long.',
        'phone-format': 'Ce numéro ne semble pas valide. Exemples : 06 12 34 56 78 ou +212 6 12 34 56 78.',
        'review-changed': 'Une information doit être vérifiée avant d’envoyer la demande.',
        copied: 'Demande copiée. Ouvrez Instagram et collez-la dans un message.',
        'copy-failed': 'La copie automatique n’a pas fonctionné. Le texte de la demande est sélectionné : copiez-le manuellement (Ctrl + C, ⌘ + C sur Mac, ou appui long sur mobile).',
        sending: 'Envoi de la demande…',
        sent: 'Demande transmise. Ce n’est pas encore un rendez-vous confirmé : la Maison vous recontacte pour confirmer ou proposer un autre créneau.',
        'send-error': 'L’envoi n’a pas abouti. Réessayez, appelez la Maison ou écrivez-lui sur Instagram.',
        'send-timeout': 'La demande n’a pas reçu de réponse à temps. Réessayez, ou appelez la Maison.',
        'image-error': 'Image indisponible.'
      },
      messageIntro: 'Bonjour Maison Minaé, je souhaite prendre rendez-vous.',
      noJs: 'Pour préparer votre demande en ligne, activez JavaScript. Vous pouvez aussi appeler la Maison au 05 37 56 50 88.'
    }
  },

  contact: {
    hero: { eyebrow: 'Contact', title: 'Venir à la Maison.' },
    map: 'Ouvrir dans Google Maps',
    write: 'Écrire sur Instagram'
  },

  privacy: {
    title: 'Politique de confidentialité',
    updated: 'Dernière mise à jour : 7 décembre 2026',
    sections: [
      ['Responsable du traitement', 'Maison Minaé — Magasin n°11, Bâtiment B, angle des rues Al Hodal et Ananas, Hay Riad, Rabat. Téléphone : 05 37 56 50 88.'],
      ['Données concernées', 'Les informations que vous nous communiquez pour prendre rendez-vous (nom, téléphone, prestation souhaitée, précisions), par téléphone ou par message privé sur Instagram.'],
      ['Formulaire de demande', 'Le formulaire de la page Réservation n’enregistre rien sur nos serveurs : il prépare un message que vous choisissez d’envoyer vous-même par Instagram ou de lire par téléphone.'],
      ['Finalité', 'Organiser vos rendez-vous et répondre à vos questions.'],
      ['Cookies', 'Ce site ne dépose aucun cookie de mesure d’audience ni de publicité. Seule la fermeture du message d’accueil est mémorisée, dans le stockage local de votre navigateur.'],
      ['Vos droits', 'Vous pouvez demander l’accès, la rectification ou la suppression de vos données en contactant la Maison par téléphone, conformément à la loi n° 09-08 relative à la protection des personnes physiques à l’égard du traitement des données à caractère personnel.']
    ]
  },

  notFound: { eyebrow: 'Erreur 404', title: 'Cette page s’est éclipsée.', text: 'Le lien est peut-être ancien, ou la page a changé d’adresse.', home: 'Retour à l’accueil', services: 'Voir les prestations' }
};

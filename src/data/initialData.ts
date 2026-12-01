import { Category, Professional, Subscription, Transaction, Invoice, AdvertisingCampaign, SupportTicket, WeeklyPlatformFeedback } from '../types';

export const INITIAL_CATEGORIES: Category[] = [
  { id: 'cat-1', name: 'Restaurants & Alimentation', slug: 'restaurants-alimentation', iconName: 'Utensils', description: 'Cuisine camerounaise, gastronomie, grillades, traiteurs', active: true, order: 1 },
  { id: 'cat-2', name: 'Santé & Bien-être', slug: 'sante-bien-etre', iconName: 'HeartPulse', description: 'Cliniques, pharmacies de garde, dentistes, kinésithérapie', active: true, order: 2 },
  { id: 'cat-3', name: 'Beauté & Coiffure', slug: 'beaute-coiffure', iconName: 'Sparkles', description: 'Salons de coiffure, esthétique, soins afro et barbiers', active: true, order: 3 },
  { id: 'cat-4', name: 'Construction & Bâtiment', slug: 'construction-batiment', iconName: 'Hammer', description: 'Architectes, maçonnerie, électricité, plomberie, BTP', active: true, order: 4 },
  { id: 'cat-5', name: 'Transport & Logistique', slug: 'transport-logistique', iconName: 'Truck', description: 'VTC, déménagement, fret Douala-Yaoundé, coursiers', active: true, order: 5 },
  { id: 'cat-6', name: 'Éducation & Formation', slug: 'education-formation', iconName: 'GraduationCap', description: 'Soutien scolaire, centres de langues, universités, coaching', active: true, order: 6 },
  { id: 'cat-7', name: 'Informatique & Numérique', slug: 'informatique-numerique', iconName: 'Laptop', description: 'Développement web, cybersécurité, graphisme, maintenance PC', active: true, order: 7 },
  { id: 'cat-8', name: 'Réparation & Entretien', slug: 'reparation-entretien', iconName: 'Wrench', description: 'Garages auto, réparation smartphones, électroménager', active: true, order: 8 },
  { id: 'cat-9', name: 'Services à domicile', slug: 'services-domicile', iconName: 'Home', description: 'Nettoyage professionnel, garde d’enfants, désinsectisation', active: true, order: 9 },
  { id: 'cat-10', name: 'Hôtellerie & Tourisme', slug: 'hotellerie-tourisme', iconName: 'Hotel', description: 'Hôtels, résidences meublées, guides de Kribi et mont Cameroun', active: true, order: 10 },
  { id: 'cat-11', name: 'Commerce & Distribution', slug: 'commerce-distribution', iconName: 'ShoppingBag', description: 'Boutiques locales, quincaillerie, superettes de quartier', active: true, order: 11 },
  { id: 'cat-12', name: 'Services Professionnels', slug: 'services-professionnels', iconName: 'Briefcase', description: 'Avocats, experts-comptables agréés ONECCA, notaires', active: true, order: 12 },
  { id: 'cat-13', name: 'Événementiel & Célébrations', slug: 'evenementiel', iconName: 'PartyPopper', description: 'Sonorisation, décoration de mariage, photographes, hôtesses', active: true, order: 13 },
  { id: 'cat-14', name: 'Agriculture & Agro-industrie', slug: 'agriculture-rurale', iconName: 'Tractor', description: 'Producteurs de café, cacao, poivre de Penja, intrants agricoles', active: true, order: 14 },
];

export const CAMEROON_CITIES = [
  { name: 'Douala', neighborhoods: ['Akwa', 'Bonanjo', 'Bonapriso', 'Deido', 'Makepe', 'Bali', 'Kotto', 'Bépanda'] },
  { name: 'Yaoundé', neighborhoods: ['Bastos', 'Centre-ville', 'Omnisports', 'Tsinga', 'Mendong', 'Biyem-Assi', 'Nlongkak', 'Etoa-Meki'] },
  { name: 'Bafoussam', neighborhoods: ['Djeleng', 'Tamdja', 'Banengo', 'Kouogouo'] },
  { name: 'Garoua', neighborhoods: ['Pompomré', 'Plateau', 'Laindé'] },
  { name: 'Bamenda', neighborhoods: ['Commercial Avenue', 'Up Station', 'Mankon'] },
  { name: 'Kribi', neighborhoods: ['Grand Batanga', 'Centre-plage', 'Domo'] },
  { name: 'Limbe', neighborhoods: ['Botanical Garden', 'Down Beach', 'Mile 4'] },
];

export const INITIAL_PROFESSIONALS: Professional[] = [
  {
    id: 'pro-1',
    userId: 'user-pro-1',
    name: 'Clinique Medix Akwa',
    slug: 'clinique-medix-akwa',
    category: 'Santé & Bien-être',
    subcategory: 'Soins généraux & Urgences',
    description: 'Structure médicale pluridisciplinaire au cœur d\'Akwa Douala. Équipements modernes d\'imagerie, laboratoire d\'analyses et service de consultation médicale 24h/24.',
    city: 'Douala',
    neighborhood: 'Akwa',
    address: 'Boulevard de la Liberté, face Direction Orange',
    phone: '+237 6 77 12 34 56',
    whatsapp: '+237 6 77 12 34 56',
    email: 'contact@medix-akwa.cm',
    website: 'https://medix-akwa.cm',
    logoUrl: 'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=300&h=300&fit=crop&q=80',
    coverUrl: 'https://images.unsplash.com/photo-1586773860418-d37222d8fce3?w=1200&h=400&fit=crop&q=80',
    verificationStatus: 'APPROVED',
    isVerified: true,
    rating: 4.9,
    reviewCount: 38,
    planTier: 'plan_10000',
    isSponsored: true,
    businessHours: 'Lun - Dim : 24h/24 (Urgences & Garde)',
    phoneClicksCount: 185,
    whatsappClicksCount: 92,
    cniFullName: 'Dr. Samuel Eto Fils',
    cniBirthDate: '1979-04-12',
    cniNumber: '109283742',
    cniRectoUrl: 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=600&fit=crop&q=80',
    cniVersoUrl: 'https://images.unsplash.com/photo-1584438784894-089d6a62b8fa?w=600&fit=crop&q=80',
    cniHoldingSelfieUrl: 'https://images.unsplash.com/photo-1537368910025-700350fe46c7?w=600&fit=crop&q=80',
    verificationFeePaid: true,
    verificationPaymentRef: 'OM-VERIF-2500-8831',
    videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-medical-laboratory-equipment-and-chemist-at-work-41973-large.mp4',
    videoDurationSeconds: 45,
    videoTitle: 'Présentation de notre clinique, laboratoire et plateau technique',
    videoVerified: true,
    createdAt: '2025-01-15T08:00:00Z',
    services: [
      { id: 'srv-101', professionalId: 'pro-1', title: 'Consultation Médecine Générale & Diagnostic', description: 'Bilan complet de santé, constantes et ordonnance.', priceXAF: 10000, durationMinutes: 30, category: 'Santé', offerDetails: ['Prise de tension & glycémie', 'Consultation médecin spécialiste', 'Ordonnance agréée'] },
      { id: 'srv-102', professionalId: 'pro-1', title: 'Bilan Sanguin Complet & Analyses Labo', description: 'Analyses biochimiques et hématologiques certifiées avec résultats express.', priceXAF: 25000, durationMinutes: 45, category: 'Laboratoire', offerDetails: ['NFS, Glycémie, Créatinine', 'Bilan hépatique', 'Résultats en 2h'] },
      { id: 'srv-103', professionalId: 'pro-1', title: 'Échographie Abdominale & Imagerie Haute Résolution', description: 'Imagerie haute résolution réalisée par spécialiste diplômé.', priceXAF: 20000, durationMinutes: 40, category: 'Imagerie', offerDetails: ['Sonde 3D/4D', 'Compte-rendu immédiat', 'Archivage numérique'] }
    ],
    latitude: 4.0511,
    longitude: 9.7085,
    mapAddress: 'Boulevard de la Liberté, face Direction Orange, Akwa, Douala',
    establishments: [
      { id: 'est-1', professionalId: 'pro-1', name: 'Centre Principal Akwa', address: 'Boulevard de la Liberté', city: 'Douala', neighborhood: 'Akwa', phone: '+237 6 77 12 34 56', isPrimary: true }
    ]
  },
  {
    id: 'pro-2',
    userId: 'user-pro-2',
    name: 'AfrikTech Solutions Yaoundé',
    slug: 'afriktech-solutions-yaounde',
    category: 'Informatique & Numérique',
    subcategory: 'Ingénierie Logicielle & Cloud',
    description: 'Agence technologique agréée à Bastos. Nous concevons des applications mobiles, des sites web pour entreprises camerounaises et intégrons les passerelles Mobile Money (MTN & Orange).',
    city: 'Yaoundé',
    neighborhood: 'Bastos',
    address: 'Rue 1742, près de l\'Ambassade de Suisse',
    phone: '+237 6 99 45 67 89',
    whatsapp: '+237 6 99 45 67 89',
    email: 'contact@afriktech-cm.com',
    website: 'https://afriktech-cm.com',
    logoUrl: 'https://images.unsplash.com/photo-1551836022-d5d88e9218df?w=300&h=300&fit=crop&q=80',
    coverUrl: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=1200&h=400&fit=crop&q=80',
    verificationStatus: 'APPROVED',
    isVerified: true,
    rating: 4.8,
    reviewCount: 24,
    planTier: 'plan_5000',
    isSponsored: true,
    phoneClicksCount: 138,
    whatsappClicksCount: 76,
    videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-software-developer-working-on-code-in-an-office-41551-large.mp4',
    videoDurationSeconds: 50,
    videoTitle: 'Présentation de notre équipe d\'ingénieurs à Bastos',
    videoVerified: true,
    businessHours: 'Lun - Ven : 08h00 - 18h00 | Sam : 09h00 - 14h00',
    createdAt: '2025-02-10T10:00:00Z',
    services: [
      { id: 'srv-201', professionalId: 'pro-2', title: 'Création de Site Web Vitrine Pro & E-commerce', description: 'Site responsive, optimisé mobile, nom de domaine .cm inclus.', priceXAF: 250000, durationMinutes: 120, isQuoteRequired: true, category: 'Web', offerDetails: ['Nom de domaine .cm offert', 'Hébergement haute disponibilité', 'Optimisation SEO Google'] },
      { id: 'srv-202', professionalId: 'pro-2', title: 'Intégration Passerelle Mobile Money (MTN & Orange)', description: 'Connexion API MTN MoMo et Orange Money sécurisée avec notifications webhook.', priceXAF: 150000, durationMinutes: 90, category: 'Fintech', offerDetails: ['API Orange Money & MTN MoMo', 'Tableau de bord de réconciliation', 'Test en Sandbox inclus'] },
      { id: 'srv-203', professionalId: 'pro-2', title: 'Audit de Cybersécurité & Sauvegarde Cloud', description: 'Analyse de vulnérabilités pour PME camerounaises.', priceXAF: 300000, durationMinutes: 180, isQuoteRequired: true, category: 'Sécurité' }
    ],
    latitude: 3.8920,
    longitude: 11.5150,
    mapAddress: 'Rue 1742, près de l\'Ambassade de Suisse, Bastos, Yaoundé'
  },
  {
    id: 'pro-3',
    userId: 'user-pro-3',
    name: 'Cabinet Juridique Maître Ebénézer',
    slug: 'cabinet-ebenezer-douala',
    category: 'Services Professionnels',
    subcategory: 'Avocats d\'Affaires & OHADA',
    description: 'Cabinet d\'avocats au Barreau du Cameroun. Spécialiste du droit des affaires OHADA, création de sociétés, contrats commerciaux et contentieux fiscal à Douala et Yaoundé.',
    city: 'Douala',
    neighborhood: 'Bonanjo',
    address: 'Immeuble La Rotonde, Rue Koumassi',
    phone: '+237 6 52 33 22 11',
    whatsapp: '+237 6 52 33 22 11',
    email: 'secretariat@ebenezer-avocats.cm',
    logoUrl: 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=300&h=300&fit=crop&q=80',
    coverUrl: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=1200&h=400&fit=crop&q=80',
    verificationStatus: 'APPROVED',
    isVerified: true,
    rating: 5.0,
    reviewCount: 19,
    planTier: 'plan_5000',
    phoneClicksCount: 95,
    whatsappClicksCount: 51,
    businessHours: 'Lun - Ven : 08h30 - 17h30',
    createdAt: '2025-01-20T09:00:00Z',
    services: [
      { id: 'srv-301', professionalId: 'pro-3', title: 'Consultation Juridique 1 Heure', description: 'Étude de dossier en présentiel à Bonanjo ou visioconférence.', priceXAF: 35000, durationMinutes: 60, category: 'Conseil', offerDetails: ['Étude préalable des pièces', 'Rapport écrit de synthèse', 'Confidentialité avocat-client'] },
      { id: 'srv-302', professionalId: 'pro-3', title: 'Création d\'Entreprise SARL/SAS au Cameroun', description: 'Statuts, immatriculation RCCM au Greffe, publication annonce légale.', priceXAF: 200000, durationMinutes: 120, isQuoteRequired: true, category: 'Droit des sociétés', offerDetails: ['Rédaction statuts notariés', 'Immatriculation RCCM & NIU', 'Annonce légale Cameroon Tribune'] }
    ],
    latitude: 4.0435,
    longitude: 9.6890,
    mapAddress: 'Immeuble La Rotonde, Rue Koumassi, Bonanjo, Douala'
  },
  {
    id: 'pro-hotel-1',
    userId: 'user-pro-hotel',
    name: 'Hôtel & Résidences Kribi Ocean Resort & Spa',
    slug: 'hotel-residence-kribi-ocean-resort',
    category: 'Hôtellerie & Tourisme',
    subcategory: 'Hôtel 4 Étoiles, Suites & Bungalows',
    description: 'Complexe hôtelier de prestige en bordure de plage à Kribi (Grand Batanga). Suites climatisées vue mer, chambres prestige avec douches modernes à l\'italienne, piscine panoramique et restaurant gastronomique.',
    city: 'Kribi',
    neighborhood: 'Grand Batanga',
    address: 'Route des Chutes de la Lobé, Plage Océan',
    phone: '+237 6 74 55 66 77',
    whatsapp: '+237 6 74 55 66 77',
    email: 'reservation@kribi-ocean-resort.cm',
    website: 'https://kribi-ocean-resort.cm',
    logoUrl: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=300&h=300&fit=crop&q=80',
    coverUrl: 'https://images.unsplash.com/photo-1582719508461-905c673771fd?w=1200&h=400&fit=crop&q=80',
    verificationStatus: 'APPROVED',
    isVerified: true,
    rating: 4.9,
    reviewCount: 56,
    planTier: 'plan_10000', // Top tier subscription: 10 000 FCFA/mois (1ère priorité sur le site)
    isSponsored: true,
    businessHours: 'Lun - Dim : 24h/24 (Réception & Conciergerie)',
    phoneClicksCount: 168,
    whatsappClicksCount: 94,
    // Anti-fraud vérification d’identité (2 500 FCFA)
    cniFullName: 'Nguemo Jean-Paul',
    cniBirthDate: '1980-03-15',
    cniNumber: '110928374',
    cniRectoUrl: 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=600&fit=crop&q=80',
    cniVersoUrl: 'https://images.unsplash.com/photo-1584438784894-089d6a62b8fa?w=600&fit=crop&q=80',
    cniHoldingSelfieUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=600&fit=crop&q=80',
    verificationFeePaid: true,
    verificationPaymentRef: 'OM-VERIF-2500-7712',
    // Video presentation (30 to 90 seconds like Alibaba)
    videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-hotel-room-and-terrace-with-a-pool-view-41221-large.mp4',
    videoDurationSeconds: 48,
    videoTitle: 'Visite guidée authentifiée de l\'hôtel et des suites',
    videoVerified: true,
    createdAt: '2025-01-10T08:00:00Z',
    services: [
      {
        id: 'srv-hotel-1',
        professionalId: 'pro-hotel-1',
        title: 'Suite Deluxe Océan — Chambre & Douche à l\'Italienne',
        description: 'Suite spacieuse avec lit King-Size, balcon privatif face aux vagues et salle d\'eau contemporaine avec douche à l\'italienne eau chaude.',
        priceXAF: 45000,
        durationMinutes: 1440,
        category: 'Hôtellerie',
        capacity: '2 adultes + 1 enfant',
        images: [
          'https://images.unsplash.com/photo-1590490360182-c33d57733427?w=800&fit=crop&q=80', // Photo 1: Chambre
          'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?w=800&fit=crop&q=80'  // Photo 2: Douche moderne
        ],
        featuredImage: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?w=800&fit=crop&q=80',
        offerDetails: ['Lit King-Size 200x200', 'Douche à l\'italienne & eau chaude', 'Climatisation silencieuse', 'Wi-Fi Fibre 5G', 'Petit-déjeuner buffet inclus']
      },
      {
        id: 'srv-hotel-2',
        professionalId: 'pro-hotel-1',
        title: 'Chambre Confort Supérieure — Chambre & Salle d\'Eau Privative',
        description: 'Chambre grand confort climatisée avec bureau de travail, TV Canal+ et salle de douche privative carrelée.',
        priceXAF: 28000,
        durationMinutes: 1440,
        category: 'Hôtellerie',
        capacity: '2 personnes',
        images: [
          'https://images.unsplash.com/photo-1618773928121-c32242e63f39?w=800&fit=crop&q=80', // Photo 1: Chambre
          'https://images.unsplash.com/photo-1620626011761-996317b8d101?w=800&fit=crop&q=80'  // Photo 2: Douche privative
        ],
        featuredImage: 'https://images.unsplash.com/photo-1618773928121-c32242e63f39?w=800&fit=crop&q=80',
        offerDetails: ['Lit Queen-Size', 'Douche carrelée & serviettes fournies', 'TV écran plat Canal+', 'Climatisation']
      },
      {
        id: 'srv-hotel-3',
        professionalId: 'pro-hotel-1',
        title: 'Bungalow Plage Familial — 2 Chambres & 2 Salles de Bain',
        description: 'Résidence indépendante sur le sable doré de Kribi avec terrasse privative, salon, cuisine équipée et 2 salles de bain avec douche.',
        priceXAF: 75000,
        durationMinutes: 1440,
        category: 'Hôtellerie',
        capacity: '4 à 6 personnes',
        images: [
          'https://images.unsplash.com/photo-1566665797739-1674de7a421a?w=800&fit=crop&q=80', // Photo 1: Chambre / Bungalow
          'https://images.unsplash.com/photo-1507652313519-d4e9174996dd?w=800&fit=crop&q=80'  // Photo 2: Salle de bain / douche
        ],
        featuredImage: 'https://images.unsplash.com/photo-1566665797739-1674de7a421a?w=800&fit=crop&q=80',
        offerDetails: ['2 Chambres séparées', '2 Douches indépendantes', 'Accès direct à la plage', 'Cuisine et barbecue']
      },
      {
        id: 'srv-hotel-4',
        professionalId: 'pro-hotel-1',
        title: 'Chambre Standard Vue Jardin — Climatisation & Lit Double',
        description: 'Chambre confortable et calme avec vue sur les jardins tropicaux, salle d\'eau privative carrelée et bureau.',
        priceXAF: 22000,
        durationMinutes: 1440,
        category: 'Hôtellerie',
        capacity: '1 à 2 personnes',
        images: [
          'https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?w=800&fit=crop&q=80',
          'https://images.unsplash.com/photo-1584622781564-1d987f7333c1?w=800&fit=crop&q=80'
        ],
        featuredImage: 'https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?w=800&fit=crop&q=80',
        offerDetails: ['Lit Double Confort', 'Salle d\'eau privative', 'Climatisation', 'Wi-Fi gratuit']
      }
    ],
    latitude: 2.9380,
    longitude: 9.9120,
    mapAddress: 'Route des Chutes de la Lobé, Plage Océan, Grand Batanga, Kribi'
  },
  {
    id: 'pro-hotel-2',
    userId: 'user-pro-hotel-2',
    name: 'Hôtel La Falaise Bonanjo & Akwa',
    slug: 'hotel-la-falaise-douala',
    category: 'Hôtellerie & Tourisme',
    subcategory: 'Hôtel 4 Étoiles d\'Affaires & Tourisme',
    description: 'Institution hôtelière de référence au cœur de Douala (Bonanjo & Akwa). Chambres grand standing, suites présidentielles avec vue sur le fleuve Wouri, restaurant gastronomique, navette aéroport et sécurité 24h/24.',
    city: 'Douala',
    neighborhood: 'Bonanjo',
    address: 'Rue Joss, Centre d\'Affaires Bonanjo',
    phone: '+237 6 98 44 22 11',
    whatsapp: '+237 6 98 44 22 11',
    email: 'contact@hotellafalaise-douala.cm',
    website: 'https://hotellafalaise-douala.cm',
    logoUrl: 'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=300&h=300&fit=crop&q=80',
    coverUrl: 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=1200&h=400&fit=crop&q=80',
    verificationStatus: 'APPROVED',
    isVerified: true,
    rating: 4.8,
    reviewCount: 47,
    planTier: 'plan_10000', // Élite 10 000 FCFA/mois
    isSponsored: true,
    businessHours: 'Lun - Dim : 24h/24 (Réception & Room Service)',
    phoneClicksCount: 142,
    whatsappClicksCount: 88,
    videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-hotel-corridor-and-room-doors-42866-large.mp4',
    videoDurationSeconds: 40,
    videoTitle: 'Présentation de nos chambres de standing à Bonanjo Douala',
    videoVerified: true,
    createdAt: '2025-01-22T08:00:00Z',
    services: [
      {
        id: 'srv-falaise-1',
        professionalId: 'pro-hotel-2',
        title: 'Chambre Privilège Lit King-Size & Douche Vitrée à l\'Italienne',
        description: 'Chambre élégante insonorisée, lit King-Size, salle de bain moderne avec douche vitrée eau chaude et bureau de direction.',
        priceXAF: 38000,
        durationMinutes: 1440,
        category: 'Hôtellerie',
        capacity: '2 personnes',
        images: [
          'https://images.unsplash.com/photo-1591088398332-8a7791972843?w=800&fit=crop&q=80',
          'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?w=800&fit=crop&q=80'
        ],
        featuredImage: 'https://images.unsplash.com/photo-1591088398332-8a7791972843?w=800&fit=crop&q=80',
        offerDetails: ['Lit King-Size 200x200', 'Douche vitrée eau chaude', 'Wi-Fi Fibre illimité', 'Petit-déjeuner buffet inclus', 'Climatisation individuelle']
      },
      {
        id: 'srv-falaise-2',
        professionalId: 'pro-hotel-2',
        title: 'Suite Junior Affaires & Balcon Vue Douala',
        description: 'Suite spacieuse avec salon privé séparé, machine à café expresso, minibar, TV 55 pouces et service en chambre.',
        priceXAF: 55000,
        durationMinutes: 1440,
        category: 'Hôtellerie',
        capacity: '2 adultes + 1 enfant',
        images: [
          'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800&fit=crop&q=80',
          'https://images.unsplash.com/photo-1584622781564-1d987f7333c1?w=800&fit=crop&q=80'
        ],
        featuredImage: 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800&fit=crop&q=80',
        offerDetails: ['Salon privatif d\'affaires', 'Balcon panoramique', 'Minibar & machine Nespresso', 'Accès Business Lounge']
      },
      {
        id: 'srv-falaise-3',
        professionalId: 'pro-hotel-2',
        title: 'Suite Présidentielle Panorama Port & Fleuve Wouri',
        description: 'Le summum du luxe à Douala : 85 m², lit impérial, jacuzzi balnéo, dressing, salle à manger privée et majordome dédié.',
        priceXAF: 95000,
        durationMinutes: 1440,
        category: 'Hôtellerie',
        capacity: '2 à 3 adultes',
        images: [
          'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?w=800&fit=crop&q=80',
          'https://images.unsplash.com/photo-1507652313519-d4e9174996dd?w=800&fit=crop&q=80'
        ],
        featuredImage: 'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?w=800&fit=crop&q=80',
        offerDetails: ['Jacuzzi balnéo privatif', 'Vue fleuve Wouri & Port', 'Majordome dédié', 'Navette aéroport VIP offerte']
      },
      {
        id: 'srv-falaise-4',
        professionalId: 'pro-hotel-2',
        title: 'Chambre Cosy Standard & Espace Bureau',
        description: 'Chambre douillette et fonctionnelle avec literie haute densité, salle d\'eau privative et climatisation silencieuse.',
        priceXAF: 25000,
        durationMinutes: 1440,
        category: 'Hôtellerie',
        capacity: '1 à 2 personnes',
        images: [
          'https://images.unsplash.com/photo-1566665797739-1674de7a421a?w=800&fit=crop&q=80',
          'https://images.unsplash.com/photo-1620626011761-996317b8d101?w=800&fit=crop&q=80'
        ],
        featuredImage: 'https://images.unsplash.com/photo-1566665797739-1674de7a421a?w=800&fit=crop&q=80',
        offerDetails: ['Lit Double 160x200', 'Douche privative', 'Bureau & Wi-Fi haut débit', 'Climatisation']
      }
    ],
    latitude: 4.0450,
    longitude: 9.6920,
    mapAddress: 'Rue Joss, Centre d\'Affaires Bonanjo, Douala'
  },
  {
    id: 'pro-4',
    userId: 'user-pro-4',
    name: 'Saveurs du Mfoundi',
    slug: 'saveurs-du-mfoundi-yaounde',
    category: 'Restaurants & Alimentation',
    subcategory: 'Spécialités Camerounaises & Grillades',
    description: 'L\'authenticité de la cuisine du terroir camerounais : Ndolè aux crevettes fraîches de Kribi, Koki fondant, Poulet DG croustillant et poisson braisé à la braise de bois.',
    city: 'Yaoundé',
    neighborhood: 'Centre-ville',
    address: 'Avenue Kennedy, à côté de l\'Hôtel Hilton',
    phone: '+237 6 91 88 77 66',
    whatsapp: '+237 6 91 88 77 66',
    email: 'contact@saveursmfoundi.cm',
    logoUrl: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=300&h=300&fit=crop&q=80',
    coverUrl: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1200&h=400&fit=crop&q=80',
    verificationStatus: 'APPROVED',
    isVerified: true,
    rating: 4.7,
    reviewCount: 42,
    planTier: 'plan_5000', // 2ème priorité: 5 000 FCFA/mois
    businessHours: 'Mar - Dim : 11h30 - 23h00',
    phoneClicksCount: 124,
    whatsappClicksCount: 68,
    // Anti-fraud vérification d’identité (2 500 FCFA)
    cniFullName: 'Mballa Atangana Marie',
    cniBirthDate: '1984-11-09',
    cniNumber: '112093841',
    cniRectoUrl: 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=600&fit=crop&q=80',
    cniVersoUrl: 'https://images.unsplash.com/photo-1584438784894-089d6a62b8fa?w=600&fit=crop&q=80',
    cniHoldingSelfieUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=600&fit=crop&q=80',
    verificationFeePaid: true,
    verificationPaymentRef: 'MOMO-VERIF-2500-4491',
    // Video presentation (30 to 90 seconds like Alibaba)
    videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-chef-cooking-in-a-professional-kitchen-42867-large.mp4',
    videoDurationSeconds: 42,
    videoTitle: 'Préparation artisanale du Ndolè et visite de notre restaurant',
    videoVerified: true,
    createdAt: '2025-02-01T11:00:00Z',
    services: [
      { 
        id: 'srv-401', 
        professionalId: 'pro-4', 
        title: 'Menu Dégustation Ndolè Royal aux Crevettes de Kribi', 
        description: 'Plat national camerounais aux feuilles de vernonia, viande de bœuf tendre, crevettes fraîches et miondo artisanal.', 
        priceXAF: 7500, 
        durationMinutes: 45, 
        category: 'Restauration',
        capacity: '1 à 2 personnes',
        images: [
          'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800&fit=crop&q=80', // Plat principal Ndolè
          'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=800&fit=crop&q=80'  // Accompagnements miondo & service
        ],
        offerDetails: ['Crevettes fraîches de Kribi', 'Miondo ou bâtons de manioc', 'Plantains vapeurs ou frits', 'Sauce piment Penja']
      },
      { 
        id: 'srv-402', 
        professionalId: 'pro-4', 
        title: 'Poulet Directeur Général (DG) Terroir & Plantains Dorés', 
        description: 'Poulet fermier mariné aux épices locales, sauté avec carottes, haricots verts, poivrons et plantains mûrs.', 
        priceXAF: 8500, 
        durationMinutes: 50, 
        category: 'Restauration',
        capacity: '2 personnes',
        images: [
          'https://images.unsplash.com/photo-1604382354936-07c5d9983bd3?w=800&fit=crop&q=80', // Poulet DG
          'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800&fit=crop&q=80'  // Salade & dressage
        ],
        offerDetails: ['Poulet fermier tendre', 'Plantains mûrs dorés au feu', 'Légumes croquants du potager', 'Piment de Penja']
      },
      { 
        id: 'srv-403', 
        professionalId: 'pro-4', 
        title: 'Buffet Traiteur Mariage / Événement Gastronomique', 
        description: 'Buffet gastronomique camerounais complet pour 50 à 300 convives : Ndolè, Koki, Eru, Poisson braisé.', 
        priceXAF: 350000, 
        durationMinutes: 240, 
        isQuoteRequired: true, 
        category: 'Traiteur',
        capacity: 'Jusqu\'à 300 personnes',
        images: [
          'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800&fit=crop&q=80',
          'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=800&fit=crop&q=80'
        ],
        offerDetails: ['Buffet chaud et froid', 'Vaisselle et service inclus', 'Spécialités des 4 aires culturelles']
      }
    ],
    latitude: 3.8680,
    longitude: 11.5180,
    mapAddress: 'Avenue Kennedy, à côté de l\'Hôtel Hilton, Centre-ville, Yaoundé'
  },
  {
    id: 'pro-5',
    userId: 'user-pro-5',
    name: 'Garage Moderne Bafoussam',
    slug: 'garage-moderne-bafoussam',
    category: 'Réparation & Entretien',
    subcategory: 'Diagnostic Électronique & Mécanique Générale',
    description: 'Atelier de référence dans l\'Ouest Cameroun. Diagnostic assisté par ordinateur (valise OBD), mécanique Toyota, Mercedes, Hyundai et suspension renforcée.',
    city: 'Bafoussam',
    neighborhood: 'Tamdja',
    address: 'Carrefour Total Tamdja, Axe Bafoussam-Douala',
    phone: '+237 6 70 44 55 66',
    whatsapp: '+237 6 70 44 55 66',
    email: 'garage.tamdja@yahoo.fr',
    logoUrl: 'https://images.unsplash.com/photo-1619642751034-765dfdf7c58e?w=300&h=300&fit=crop&q=80',
    coverUrl: 'https://images.unsplash.com/photo-1486006920555-c77dce18193b?w=1200&h=400&fit=crop&q=80',
    verificationStatus: 'UNDER_REVIEW', // En attente de validation document d'identité par le super admin
    isVerified: false,
    rating: 4.5,
    reviewCount: 15,
    planTier: 'plan_3000', // 3ème priorité: 3 000 FCFA/mois
    businessHours: 'Lun - Sam : 07h30 - 18h30',
    phoneClicksCount: 52,
    whatsappClicksCount: 23,
    // Anti-fraud vérification d’identité submission awaiting Super Admin approval
    cniFullName: 'Tchinda Kamga Sylvestre',
    cniBirthDate: '1985-08-22',
    cniNumber: '118273645',
    cniRectoUrl: 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=600&fit=crop&q=80',
    cniVersoUrl: 'https://images.unsplash.com/photo-1584438784894-089d6a62b8fa?w=600&fit=crop&q=80',
    cniHoldingSelfieUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=600&fit=crop&q=80',
    kycApprovalStatus: 'PENDING',
    kycApprovedByAdmin: false,
    verificationFeePaid: false,
    verificationRequestedAt: '2025-02-22T09:15:00Z',
    videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-car-mechanic-working-under-a-car-42777-large.mp4',
    videoDurationSeconds: 38,
    videoTitle: 'Présentation de notre atelier et matériel de diagnostic',
    videoVerified: false,
    createdAt: '2025-02-14T08:00:00Z',
    services: [
      { id: 'srv-501', professionalId: 'pro-5', title: 'Diagnostic Électronique Complet & Valise OBD', description: 'Lecture des calculateurs moteurs et effacement des voyants.', priceXAF: 15000, durationMinutes: 45, category: 'Diagnostic' },
      { id: 'srv-502', professionalId: 'pro-5', title: 'Vidange & Révision 30 Points de Contrôle', description: 'Huile de synthèse Total, filtre à huile et contrôle freinage.', priceXAF: 35000, durationMinutes: 60, category: 'Entretien' }
    ],
    latitude: 5.4780,
    longitude: 10.4190,
    mapAddress: 'Carrefour Total Tamdja, Axe Bafoussam-Douala, Bafoussam'
  },
  {
    id: 'pro-6',
    userId: 'user-pro-6',
    name: 'Bâtir Cameroun SARL',
    slug: 'batir-cameroun-douala',
    category: 'Construction & Bâtiment',
    subcategory: 'Génie Civil, Maçonnerie & Gros Œuvre',
    description: 'Entreprise de construction BTP enregistrée à Douala. Réalisation de villas modernes, immeubles R+4, charpente métallique et plans certifiés par ingénieur agréé ONIGC.',
    city: 'Douala',
    neighborhood: 'Makepe',
    address: 'Makepe Saint-Tropez, face Collège Camara Laye',
    phone: '+237 6 94 11 22 33',
    whatsapp: '+237 6 94 11 22 33',
    email: 'devis@batir-cameroun.cm',
    logoUrl: 'https://images.unsplash.com/photo-1503387762-592deb58ef4e?w=300&h=300&fit=crop&q=80',
    coverUrl: 'https://images.unsplash.com/photo-1541888946425-d0fbb186156f?w=1200&h=400&fit=crop&q=80',
    verificationStatus: 'APPROVED',
    isVerified: true,
    rating: 4.9,
    reviewCount: 31,
    planTier: 'plan_10000', // 10 000 FCFA/mois
    phoneClicksCount: 147,
    whatsappClicksCount: 82,
    businessHours: 'Lun - Ven : 07h30 - 17h00 | Sam : 08h00 - 13h00',
    createdAt: '2025-01-08T07:30:00Z',
    services: [
      { id: 'srv-601', professionalId: 'pro-6', title: 'Conception Plan d\'Architecte 3D', description: 'Plans de masse, élévations et rendu photoréaliste.', priceXAF: 400000, durationMinutes: 180, isQuoteRequired: true, category: 'Architecture' },
      { id: 'srv-602', professionalId: 'pro-6', title: 'Suivi de Chantier & Maîtrise d\'Œuvre', description: 'Inspection technique hebdomadaire et rapport d\'avancement.', priceXAF: 150000, durationMinutes: 120, category: 'Suivi' }
    ],
    latitude: 4.0720,
    longitude: 9.7420,
    mapAddress: 'Makepe Saint-Tropez, face Collège Camara Laye, Douala'
  },
  {
    id: 'pro-phone-1',
    userId: 'user-pro-phone-1',
    name: 'Cameroon SmartPhone & Tech Store Akwa',
    slug: 'cameroon-smartphone-tech-akwa',
    category: 'Commerce & Distribution',
    subcategory: 'Smartphones, Téléphones & High-Tech',
    description: 'Boutique leader en vente de téléphones portables d\'origine scellés, smartphones neufs et accessoires certifiés à Douala Akwa. iPhone, Samsung, Tecno, Xiaomi avec garantie 12 mois et service après-vente réactif.',
    city: 'Douala',
    neighborhood: 'Akwa',
    address: 'Boulevard de la Liberté, Immeuble Zenith',
    phone: '+237 6 77 88 99 00',
    whatsapp: '+237 6 77 88 99 00',
    email: 'contact@cameroon-phone.cm',
    website: 'https://cameroon-phone.cm',
    logoUrl: 'https://images.unsplash.com/photo-1511707171634-5f897ff02560?w=300&h=300&fit=crop&q=80',
    coverUrl: 'https://images.unsplash.com/photo-1556742049-0a67c5574f73?w=1200&h=400&fit=crop&q=80',
    verificationStatus: 'APPROVED',
    isVerified: true,
    rating: 4.9,
    reviewCount: 68,
    planTier: 'plan_10000', // Élite 10 000 FCFA/mois
    isSponsored: true,
    phoneClicksCount: 240,
    whatsappClicksCount: 155,
    businessHours: 'Lun - Sam : 08h00 - 19h30',
    createdAt: '2025-01-05T08:00:00Z',
    services: [
      {
        id: 'srv-phone-1',
        professionalId: 'pro-phone-1',
        title: 'Téléphone iPhone 15 Pro Max 256GB Neuf Scellé Garantie Apple',
        description: 'iPhone 15 Pro Max authentique en boîte scellée, puce A17 Pro, titane naturel, appareil photo 48MP et câble tressé.',
        priceXAF: 780000,
        durationMinutes: 30,
        category: 'Téléphones',
        capacity: 'Stock disponible',
        images: [
          'https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=800&fit=crop&q=80',
          'https://images.unsplash.com/photo-1510557880182-3d4d3cba35a5?w=800&fit=crop&q=80'
        ],
        featuredImage: 'https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=800&fit=crop&q=80',
        offerDetails: ['Boîte scellée d\'origine', 'Garantie 1 an', 'Verre trempé + pochette offerts', 'Paiement MoMo/OM accepté']
      },
      {
        id: 'srv-phone-2',
        professionalId: 'pro-phone-1',
        title: 'Téléphone Samsung Galaxy S24 Ultra 5G 512GB & S-Pen',
        description: 'Écran AMOLED 120Hz 6.8 pouces, processeur Snapdragon 8 Gen 3, zoom 100x et intelligence artificielle Galaxy AI.',
        priceXAF: 650000,
        durationMinutes: 30,
        category: 'Téléphones',
        capacity: 'Stock garanti',
        images: [
          'https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=800&fit=crop&q=80',
          'https://images.unsplash.com/photo-1580910051074-3eb694886505?w=800&fit=crop&q=80'
        ],
        featuredImage: 'https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=800&fit=crop&q=80',
        offerDetails: ['Processeur Snapdragon 8 Gen 3', 'Capteur photo 200MP', 'Stylet S-Pen inclus', 'Livraison Douala & Yaoundé']
      },
      {
        id: 'srv-phone-3',
        professionalId: 'pro-phone-1',
        title: 'Téléphone Tecno Camon 30 Pro 5G 256GB + 12GB RAM',
        description: 'Le meilleur rapport qualité/prix du marché camerounais avec batterie 5000mAh et charge ultra-rapide 70W.',
        priceXAF: 185000,
        durationMinutes: 30,
        category: 'Téléphones',
        capacity: 'Très forte demande',
        images: [
          'https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=800&fit=crop&q=80',
          'https://images.unsplash.com/photo-1585060544812-6b45742d762f?w=800&fit=crop&q=80'
        ],
        featuredImage: 'https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=800&fit=crop&q=80',
        offerDetails: ['Batterie 5000mAh', 'Chargeur 70W inclus', 'Double SIM 5G', 'Garantie Carlcare 13 mois']
      }
    ],
    latitude: 4.0520,
    longitude: 9.7090,
    mapAddress: 'Boulevard de la Liberté, Akwa, Douala'
  },
  {
    id: 'pro-voiture-1',
    userId: 'user-pro-voiture-1',
    name: 'Cameroun Auto Prestige & Location VTC',
    slug: 'cameroun-auto-prestige-douala',
    category: 'Transport & Logistique',
    subcategory: 'Location Voitures, VTC & Véhicules VIP',
    description: 'Agence de référence pour la location de voitures climatisées et véhicules 4x4 au Cameroun. Flotte de Toyota Prado TXL, berlines Mercedes et SUV récents avec chauffeurs bilingues professionnels ou en conduite autonome.',
    city: 'Douala',
    neighborhood: 'Bonapriso',
    address: 'Rue Njo-Njo, face Hôtel Ibis',
    phone: '+237 6 99 22 33 44',
    whatsapp: '+237 6 99 22 33 44',
    email: 'contact@cameroun-auto.cm',
    website: 'https://cameroun-auto.cm',
    logoUrl: 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?w=300&h=300&fit=crop&q=80',
    coverUrl: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=1200&h=400&fit=crop&q=80',
    verificationStatus: 'APPROVED',
    isVerified: true,
    rating: 4.9,
    reviewCount: 52,
    planTier: 'plan_10000', // Élite 10 000 FCFA/mois
    isSponsored: true,
    phoneClicksCount: 195,
    whatsappClicksCount: 110,
    businessHours: 'Lun - Dim : 24h/24 (Réservations Express)',
    createdAt: '2025-01-12T08:00:00Z',
    services: [
      {
        id: 'srv-auto-1',
        professionalId: 'pro-voiture-1',
        title: 'Location Voiture Toyota Prado TXL 4x4 Climatisée avec Chauffeur',
        description: 'Idéal pour vos voyages Douala-Yaoundé, Kribi, Bafoussam ou réceptions officielles. Véhicule tout confort climatisé avec chauffeur expérimenté.',
        priceXAF: 65000,
        durationMinutes: 1440,
        category: 'Voitures & Véhicules',
        capacity: '1 à 7 personnes',
        images: [
          'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?w=800&fit=crop&q=80',
          'https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=800&fit=crop&q=80'
        ],
        featuredImage: 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?w=800&fit=crop&q=80',
        offerDetails: ['Chauffeur bilingue inclus', 'Climatisation intégrale', 'Carburant sur mesure', 'Assurance tous risques']
      },
      {
        id: 'srv-auto-2',
        professionalId: 'pro-voiture-1',
        title: 'Location Voiture Berline Mercedes Classe C Luxe & Mariage',
        description: 'Berline haut de gamme pour délégations d\'affaires, transferts aéroport VIP Douala / Nsimalen ou cortèges de mariage.',
        priceXAF: 50000,
        durationMinutes: 1440,
        category: 'Voitures & Véhicules',
        capacity: '4 personnes',
        images: [
          'https://images.unsplash.com/photo-1617814076367-b759c7d7e738?w=800&fit=crop&q=80',
          'https://images.unsplash.com/photo-1563720223185-11003d516935?w=800&fit=crop&q=80'
        ],
        featuredImage: 'https://images.unsplash.com/photo-1617814076367-b759c7d7e738?w=800&fit=crop&q=80',
        offerDetails: ['Intérieur cuir & climatisation bizone', 'Décoration cortège disponible', 'Navette aéroport Douala offerte']
      },
      {
        id: 'srv-auto-3',
        professionalId: 'pro-voiture-1',
        title: 'Location Voiture SUV Compact Toyota RAV4 Automatique',
        description: 'Véhicule urbain et économique idéal pour circuler aisément dans Douala ou Yaoundé avec faible consommation.',
        priceXAF: 35000,
        durationMinutes: 1440,
        category: 'Voitures & Véhicules',
        capacity: '5 personnes',
        images: [
          'https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?w=800&fit=crop&q=80',
          'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?w=800&fit=crop&q=80'
        ],
        featuredImage: 'https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?w=800&fit=crop&q=80',
        offerDetails: ['Boîte automatique', 'GPS & caméra de recul', 'Assistance dépannage 24h/24']
      }
    ],
    latitude: 4.0320,
    longitude: 9.7010,
    mapAddress: 'Rue Njo-Njo, Bonapriso, Douala'
  }
];

// Fee required for official document d'identité anti-fraud verification (+237)
export const CNI_VERIFICATION_FEE_XAF = 2500;

// The official subscription plans mandated by user specifications
export const SUBSCRIPTION_PLANS = [
  {
    id: 'plan-starter-free',
    name: '01 Mois Gratuit (Lancement)',
    subtitle: 'Offre découverte pour tester la plateforme',
    tier: 'free' as const,
    badgeMetal: undefined,
    badgeColor: 'bg-emerald-100 text-emerald-800 border-emerald-300',
    priceXAF: 0,
    period: 'Gratuit 1er mois',
    priorityRank: 4,
    duration: 'MONTHLY' as const,
    limits: {
      maxProducts: 5,
      maxEnterprises: 2, // 2e requiert vérif automatique
      maxCalls: 5,
      maxSupportTickets: 1,
      autoReplyConversations: 10,
      visibilityMultiplier: 'Standard',
      hasMultiPhoto: true,
      hasVideo: true,
      videoDuration: '60s - 90s (Alibaba)',
      hasDirectWhatsApp: false,
      hasClickStats: false,
      hasSocialAdsBoost: false
    },
    features: [
      'Un Auto reply à sa clientèle jusqu\'à 10 conversations (1x / 24h par client)',
      '05 produits MAX en ligne par entreprise',
      'Possibilité de créer 02 entreprises (2ème requiert vérification automatique)',
      'Droit à 05 appels avec les clients',
      'Droit à 01 demande d\'assistance avec le Super Admin',
      'Vidéo ou Reel vendeur de 60s à 90s style Alibaba',
      'Période de grâce de 7 jours garantie'
    ],
    recommended: false
  },
  {
    id: 'plan-standard-3000',
    name: 'Standard 3 000 FCFA',
    subtitle: 'Visibilité boostée avec badge Bronze officiel',
    tier: 'plan_3000' as const,
    badgeMetal: 'BRONZE' as const,
    badgeColor: 'bg-[#CD7F32]/15 text-[#9C5A20] border-[#CD7F32]/40',
    badgeGradient: 'from-[#CD7F32] via-[#E89E58] to-[#9C5A20]',
    priceXAF: 3000,
    period: '/ mois',
    priorityRank: 3,
    duration: 'MONTHLY' as const,
    limits: {
      maxProducts: 20,
      maxEnterprises: 3,
      maxCalls: 50,
      maxSupportTickets: 2,
      autoReplyConversations: 100,
      visibilityMultiplier: 'x2',
      hasMultiPhoto: true,
      hasVideo: true,
      videoDuration: '60s - 90s (Alibaba)',
      hasDirectWhatsApp: false,
      hasClickStats: false,
      hasSocialAdsBoost: false
    },
    features: [
      'Un badge officiel en Bronze certifié',
      'Auto reply à sa clientèle jusqu\'à 100 conversations (1x / 24h)',
      '20 produits MAX en ligne par entreprise',
      'Possibilité de créer 03 entreprises',
      'Droit à 02 demandes d\'assistance avec le Super Admin',
      'Droit à 50 appels avec les clients',
      'X2 plus de visibilité dans tout le site',
      'Multi-photos par offre (ex: Chambre + Douche)',
      'Vidéo ou Reel vendeur (60s - 90s)'
    ],
    recommended: false
  },
  {
    id: 'plan-business-5000',
    name: 'Professionnel 5 000 FCFA',
    subtitle: 'Badge Argent, WhatsApp direct et suivi en temps réel',
    tier: 'plan_5000' as const,
    badgeMetal: 'ARGENT' as const,
    badgeColor: 'bg-slate-200 text-slate-800 border-slate-400',
    badgeGradient: 'from-slate-300 via-slate-100 to-slate-400',
    priceXAF: 5000,
    period: '/ mois',
    priorityRank: 2,
    duration: 'MONTHLY' as const,
    limits: {
      maxProducts: 50,
      maxEnterprises: 5,
      maxCalls: 200,
      maxSupportTickets: 5,
      autoReplyConversations: 1000,
      visibilityMultiplier: 'x5',
      hasMultiPhoto: true,
      hasVideo: true,
      videoDuration: '60s - 90s (Alibaba)',
      hasDirectWhatsApp: true,
      hasClickStats: true,
      hasSocialAdsBoost: false
    },
    features: [
      'Un badge officiel en Argent métallisé',
      'Auto reply à sa clientèle jusqu\'à 1 000 conversations (1x / 24h)',
      '50 produits MAX en ligne par entreprise',
      'Possibilité de créer jusqu\'à 05 entreprises',
      'Épinglez plus de discussions avec vos clients',
      'Droit à 200 appels avec les clients',
      'Bouton WhatsApp direct et Appels instantanés',
      'X5 plus de visibilité dans le site',
      'Droit à 05 demandes d\'assistance avec le Super Admin',
      'Suivi en temps réel et statistiques des clics Téléphonique et WhatsApp',
      'Multi-photos par offre et Vidéo vendeur (60s - 90s)'
    ],
    recommended: false
  },
  {
    id: 'plan-elite-10000',
    name: 'Élite 10 000 FCFA',
    subtitle: 'Badge Or suprême, Priorité absolue & Ads Facebook/Instagram',
    tier: 'plan_10000' as const,
    badgeMetal: 'OR' as const,
    badgeColor: 'bg-amber-100 text-amber-900 border-amber-400',
    badgeGradient: 'from-[#FFD700] via-[#FFE55C] to-[#E5A910]',
    priceXAF: 10000,
    period: '/ mois',
    priorityRank: 1,
    duration: 'MONTHLY' as const,
    limits: {
      maxProducts: 100,
      maxEnterprises: 10,
      maxCalls: 500,
      maxSupportTickets: 12,
      autoReplyConversations: 'Illimité (1x / 24h)',
      visibilityMultiplier: 'x10',
      hasMultiPhoto: true,
      hasVideo: true,
      videoDuration: '60s - 90s (Alibaba)',
      hasDirectWhatsApp: true,
      hasClickStats: true,
      hasSocialAdsBoost: true
    },
    features: [
      'Un badge officiel en Or rayonnant de prestige',
      'Auto reply ILLIMITÉ à sa clientèle (1x / 24h par client)',
      '100 produits MAX en ligne par entreprise',
      'Possibilité de créer jusqu\'à 10 entreprises',
      'Épinglez plus de discussions clients',
      'Droit à 500 appels avec les clients',
      'X10 plus de visibilité dans tout le site',
      'Droit à 12 demandes d\'assistance prioritaires avec le Super Admin',
      'Priorité absolue #1 dans la recherche et catégories',
      'Bouton WhatsApp direct et Appels',
      'Produits favorisés dans les campagnes publicitaires Facebook et Instagram',
      'Multi-photos par offre et Vidéo/Reel (60s - 90s)',
      'Suivi en temps réel et statistiques des clics Téléphonique et WhatsApp'
    ],
    recommended: true
  }
];

// Grouped subscription plans for active sellers with >= 3 enterprises and > 5 months loyalty
export const GROUPED_SUBSCRIPTION_PLANS = [
  {
    id: 'grouped-silver-36k',
    name: 'Pack Argent Groupé 36 000 FCFA',
    subtitle: '3 entreprises réunies en forfait Professionnel Argent',
    tier: 'grouped_silver_36k' as const,
    badgeMetal: 'ARGENT' as const,
    priceXAF: 36000,
    period: '/ 03 mois',
    enterprisesIncluded: 3,
    minEnterprisesRequired: 3,
    minLoyaltyMonths: 5,
    features: [
      '03 entreprises toutes certifiées en Argent',
      'Toutes les caractéristiques du forfait Professionnel incluses pour chaque entreprise',
      'Auto reply jusqu\'à 1 000 conversations par entreprise',
      '50 produits par entreprise (150 produits au total)',
      'Bouton WhatsApp direct et Appels sur toutes les fiches',
      'X5 visibilité pour les 3 établissements',
      'Économie importante par rapport aux souscriptions individuelles'
    ]
  },
  {
    id: 'grouped-prestige-60k',
    name: 'Pack Prestige Groupé 60 000 FCFA',
    subtitle: '4 entreprises en Argent + 1 entreprise offerte en Or',
    tier: 'grouped_prestige_60k' as const,
    badgeMetal: 'ARGENT' as const,
    priceXAF: 60000,
    period: '/ 03 mois',
    enterprisesIncluded: 5, // 4 Argent + 1 Or
    minEnterprisesRequired: 3,
    minLoyaltyMonths: 5,
    features: [
      '04 entreprises toutes certifiées en Argent',
      '01 entreprise prestigieuse offerte en Or (5 entreprises au total)',
      'L\'entreprise en Or bénéficie de la priorité absolue et de la mise en avant Facebook/Instagram',
      'Multi-photos et vidéos sur toutes les enseignes',
      'Statistiques de clics complètes et devis express'
    ],
    recommended: true
  },
  {
    id: 'grouped-empire-80k',
    name: 'Pack EMPIRE Groupé 80 000 FCFA',
    subtitle: '10 entreprises toutes en Or • Priorité Hyper Absolue',
    tier: 'grouped_empire_80k' as const,
    badgeMetal: 'EMPIRE' as const,
    priceXAF: 80000,
    period: '/ 03 mois',
    enterprisesIncluded: 10,
    minEnterprisesRequired: 3,
    minLoyaltyMonths: 5,
    features: [
      '10 entreprises toutes certifiées en Or suprême',
      'X13 plus de visibilité dans l\'annuaire national',
      'Priorité HYPER ABSOLUE dans la recherche et en tête de toutes les catégories',
      'Auto reply illimité sur l\'ensemble des 10 entreprises',
      '100 produits par entreprise (jusqu\'à 1 000 produits au total)',
      'Priorité maximale dans la sélection publicitaire Facebook et Instagram',
      'Accès VIP direct auprès du Super Admin'
    ]
  }
];

export const INITIAL_BROADCASTS: import('../types').BroadcastMessage[] = [
  {
    id: 'bcast-1',
    senderId: 'usr-super-1',
    senderName: 'Bruno Spencer (Super Admin)',
    title: 'Mise à niveau officielle PAGE_237 : Vérification d’identité anti-fraude & Vidéos vendeurs',
    content: 'Chers utilisateurs et professionnels de PAGE_237, nous avons déployé le nouveau système anti-fraude avec contrôle documents recto/verso + selfie (2 500 FCFA) et l\'intégration des vidéos de présentation authentifiées de 30s à 90s. Profitez également des forfaits prioritaires à 10 000 FCFA, 5 000 FCFA et 3 000 FCFA.',
    targetRole: 'ALL',
    type: 'ANNOUNCEMENT',
    createdAt: new Date(Date.now() - 2 * 3600000).toISOString()
  }
];

export const INITIAL_CAMPAIGNS: AdvertisingCampaign[] = [
  {
    id: 'camp-1',
    professionalId: 'pro-1',
    professionalName: 'Clinique Medix Akwa',
    title: 'Consultations 24h/24 & Imagerie Médicale à Akwa Douala',
    bannerUrl: 'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=1200&h=300&fit=crop&q=80',
    targetUrl: '/pro/clinique-medix-akwa',
    placement: 'HERO',
    startDate: '2025-02-01',
    endDate: '2025-04-30',
    priceXAF: 60000,
    status: 'ACTIVE',
    clicksCount: 312,
    impressionsCount: 4890,
    createdAt: '2025-02-01T00:00:00Z'
  },
  {
    id: 'camp-2',
    professionalId: 'pro-2',
    professionalName: 'AfrikTech Solutions Yaoundé',
    title: 'Développez votre application web avec paiement Mobile Money',
    bannerUrl: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=1200&h=300&fit=crop&q=80',
    targetUrl: '/pro/afriktech-solutions-yaounde',
    placement: 'CATEGORY_TOP',
    startDate: '2025-02-15',
    endDate: '2025-03-31',
    priceXAF: 40000,
    status: 'ACTIVE',
    clicksCount: 184,
    impressionsCount: 2940,
    createdAt: '2025-02-15T00:00:00Z'
  }
];

export const INITIAL_TRANSACTIONS: Transaction[] = [
  {
    id: 'tx-1',
    reference: 'P237-TX-882910',
    userId: 'usr-client-1',
    professionalId: 'pro-1',
    professionalName: 'Clinique Medix Akwa',
    amount: 10000,
    currency: 'XAF',
    paymentMethod: 'ORANGE_MONEY',
    status: 'COMPLETED',
    providerReference: 'OM-CM-982348712',
    createdAt: new Date(Date.now() - 1 * 86400000).toISOString() // Yesterday
  },
  {
    id: 'tx-2',
    reference: 'P237-TX-771829',
    userId: 'usr-client-2',
    professionalId: 'pro-4',
    professionalName: 'Saveurs du Mfoundi',
    amount: 7500,
    currency: 'XAF',
    paymentMethod: 'MTN_MOMO',
    status: 'COMPLETED',
    providerReference: 'MTN-CM-56291048',
    createdAt: new Date(Date.now() - 3 * 86400000).toISOString() // 3 days ago
  },
  {
    id: 'tx-3',
    reference: 'P237-TX-992104',
    userId: 'user-pro-1',
    professionalId: 'pro-1',
    professionalName: 'Clinique Medix Akwa',
    amount: 150000,
    currency: 'XAF',
    paymentMethod: 'MTN_MOMO',
    status: 'COMPLETED',
    providerReference: 'MTN-CM-10293847',
    createdAt: new Date(Date.now() - 5 * 86400000).toISOString() // 5 days ago (Subscription)
  },
  {
    id: 'tx-4',
    reference: 'P237-TX-441208',
    userId: 'user-pro-2',
    professionalId: 'pro-2',
    professionalName: 'AfrikTech Solutions Yaoundé',
    amount: 40000,
    currency: 'XAF',
    paymentMethod: 'ORANGE_MONEY',
    status: 'COMPLETED',
    providerReference: 'OM-CM-77192834',
    createdAt: new Date(Date.now() - 10 * 86400000).toISOString() // 10 days ago (Campaign)
  },
  {
    id: 'tx-5',
    reference: 'P237-TX-662910',
    userId: 'usr-client-3',
    professionalId: 'pro-2',
    professionalName: 'AfrikTech Solutions Yaoundé',
    amount: 250000,
    currency: 'XAF',
    paymentMethod: 'MTN_MOMO',
    status: 'COMPLETED',
    providerReference: 'MTN-CM-33829102',
    createdAt: new Date(Date.now() - 14 * 86400000).toISOString() // 2 weeks ago (Site Web)
  },
  {
    id: 'tx-6',
    reference: 'P237-TX-551029',
    userId: 'usr-client-4',
    professionalId: 'pro-5',
    professionalName: 'Garage Moderne Bafoussam',
    amount: 35000,
    currency: 'XAF',
    paymentMethod: 'ORANGE_MONEY',
    status: 'COMPLETED',
    providerReference: 'OM-CM-11928374',
    createdAt: new Date(Date.now() - 22 * 86400000).toISOString() // 3 weeks ago (Vidange)
  },
  {
    id: 'tx-7',
    reference: 'P237-TX-330192',
    userId: 'user-pro-6',
    professionalId: 'pro-6',
    professionalName: 'Bâtir Cameroun SARL',
    amount: 60000,
    currency: 'XAF',
    paymentMethod: 'MTN_MOMO',
    status: 'COMPLETED',
    providerReference: 'MTN-CM-88271639',
    createdAt: new Date(Date.now() - 35 * 86400000).toISOString() // Last month (Hero Campaign)
  },
  {
    id: 'tx-8',
    reference: 'P237-TX-220194',
    userId: 'usr-client-5',
    professionalId: 'pro-6',
    professionalName: 'Bâtir Cameroun SARL',
    amount: 400000,
    currency: 'XAF',
    paymentMethod: 'ORANGE_MONEY',
    status: 'COMPLETED',
    providerReference: 'OM-CM-99881122',
    createdAt: new Date(Date.now() - 45 * 86400000).toISOString() // Month - 1 (Plan 3D)
  },
  {
    id: 'tx-9',
    reference: 'P237-TX-110293',
    userId: 'user-pro-3',
    professionalId: 'pro-3',
    professionalName: 'Cabinet Juridique Maître Ebénézer',
    amount: 150000,
    currency: 'XAF',
    paymentMethod: 'MTN_MOMO',
    status: 'COMPLETED',
    providerReference: 'MTN-CM-44556677',
    createdAt: new Date(Date.now() - 65 * 86400000).toISOString() // 2 months ago (Pro Annuel)
  },
  {
    id: 'tx-10',
    reference: 'P237-TX-998812',
    userId: 'usr-client-1',
    professionalId: 'pro-1',
    professionalName: 'Clinique Medix Akwa',
    amount: 25000,
    currency: 'XAF',
    paymentMethod: 'ORANGE_MONEY',
    status: 'COMPLETED',
    providerReference: 'OM-CM-33221100',
    createdAt: new Date().toISOString() // Today
  },
  {
    id: 'tx-11',
    reference: 'P237-TX-883921',
    userId: 'usr-client-2',
    professionalId: 'pro-1',
    professionalName: 'Clinique Medix Akwa',
    amount: 35000,
    currency: 'XAF',
    paymentMethod: 'MTN_MOMO',
    status: 'COMPLETED',
    providerReference: 'MTN-CM-99441122',
    createdAt: new Date(Date.now() - 2 * 86400000).toISOString() // 2 days ago
  },
  {
    id: 'tx-12',
    reference: 'P237-TX-773820',
    userId: 'usr-client-3',
    professionalId: 'pro-1',
    professionalName: 'Clinique Medix Akwa',
    amount: 15000,
    currency: 'XAF',
    paymentMethod: 'ORANGE_MONEY',
    status: 'COMPLETED',
    providerReference: 'OM-CM-55667788',
    createdAt: new Date(Date.now() - 4 * 86400000).toISOString() // 4 days ago
  },
  {
    id: 'tx-13',
    reference: 'P237-TX-662919',
    userId: 'usr-client-4',
    professionalId: 'pro-1',
    professionalName: 'Clinique Medix Akwa',
    amount: 50000,
    currency: 'XAF',
    paymentMethod: 'MTN_MOMO',
    status: 'COMPLETED',
    providerReference: 'MTN-CM-11882299',
    createdAt: new Date(Date.now() - 6 * 86400000).toISOString() // 6 days ago
  },
  {
    id: 'tx-14',
    reference: 'P237-TX-551928',
    userId: 'usr-client-5',
    professionalId: 'pro-1',
    professionalName: 'Clinique Medix Akwa',
    amount: 80000,
    currency: 'XAF',
    paymentMethod: 'ORANGE_MONEY',
    status: 'COMPLETED',
    providerReference: 'OM-CM-22334455',
    createdAt: new Date(Date.now() - 18 * 86400000).toISOString() // 18 days ago
  }
];

export const INITIAL_INVOICES: Invoice[] = [
  {
    id: 'inv-client-1',
    invoiceNumber: 'FACT-237-882910',
    userId: 'usr-client-1',
    professionalId: 'pro-1',
    professionalName: 'Clinique Medix Akwa',
    recipientName: 'Marc Kamdem',
    clientPhone: '+237 6 75 11 22 33',
    bookingId: 'bk-1',
    serviceName: 'Consultation Médecine Générale',
    bookingDate: '2025-03-25',
    bookingTime: '10:30',
    description: 'Réservation : Consultation Médecine Générale à Douala Akwa',
    amount: 10000,
    currency: 'XAF',
    status: 'PAID',
    paymentMethod: 'ORANGE_MONEY',
    consumedStatus: 'NON_CONSOMME',
    qrCodeData: 'PAGE237|FACT-237-882910|bk-1|usr-client-1|pro-1|10000|NON_CONSOMME|SEC9912',
    createdAt: '2025-02-20T09:05:00Z'
  },
  {
    id: 'inv-client-2',
    invoiceNumber: 'FACT-237-771829',
    userId: 'usr-client-1',
    professionalId: 'pro-4',
    professionalName: 'Saveurs du Mfoundi',
    recipientName: 'Marc Kamdem',
    clientPhone: '+237 6 75 11 22 33',
    serviceName: 'Menu Dégustation Ndolè Royal',
    bookingDate: '2025-03-20',
    bookingTime: '12:30',
    description: 'Repas Dégustation Ndolè Royal sur place',
    amount: 7500,
    currency: 'XAF',
    status: 'PAID',
    paymentMethod: 'MTN_MOMO',
    consumedStatus: 'CONSOMME',
    consumedAt: '2025-03-20T12:45:10Z',
    consumedBy: 'Saveurs du Mfoundi (Caisse Centrale)',
    qrCodeData: 'PAGE237|FACT-237-771829|bk-past|usr-client-1|pro-4|7500|CONSOMME|SEC4421',
    createdAt: '2025-03-19T18:30:00Z'
  },
  {
    id: 'inv-1',
    invoiceNumber: 'FAC-237-2025-00104',
    userId: 'user-pro-1',
    professionalId: 'pro-1',
    professionalName: 'Clinique Medix Akwa',
    recipientName: 'Clinique Medix Akwa',
    description: 'Souscription Abonnement Annuel Pro PAGE_237',
    amount: 150000,
    currency: 'XAF',
    status: 'PAID',
    paymentMethod: 'MTN_MOMO',
    consumedStatus: 'CONSOMME',
    consumedAt: '2025-02-15T14:35:00Z',
    consumedBy: 'PAGE_237 Super Admin (+237 698393507)',
    qrCodeData: 'PAGE237|FAC-237-2025-00104|pro-1|150000|CONSOMME',
    createdAt: '2025-02-15T14:35:00Z'
  },
  {
    id: 'inv-2',
    invoiceNumber: 'FAC-237-2025-00105',
    userId: 'user-pro-2',
    professionalId: 'pro-2',
    professionalName: 'AfrikTech Solutions Yaoundé',
    recipientName: 'AfrikTech Solutions Yaoundé',
    description: 'Campagne Publicitaire Bannière Catégorie Informatique',
    amount: 40000,
    currency: 'XAF',
    status: 'PAID',
    paymentMethod: 'ORANGE_MONEY',
    consumedStatus: 'CONSOMME',
    consumedAt: '2025-02-18T10:18:00Z',
    consumedBy: 'PAGE_237 Super Admin (+237 698393507)',
    qrCodeData: 'PAGE237|FAC-237-2025-00105|pro-2|40000|CONSOMME',
    createdAt: '2025-02-18T10:18:00Z'
  }
];

export const INITIAL_HERO_SLIDES = [
  {
    id: 'slide-1',
    title: 'Douala — Capitale Économique & Pont sur le Wouri',
    city: 'Douala',
    region: 'Littoral',
    imageUrl: 'https://images.unsplash.com/photo-1577717903315-1691ae25ab3f?w=1200&h=800&fit=crop&q=80',
    description: 'Le cœur des affaires, le port autonome et l\'effervescence des quartiers Akwa, Bonanjo et Bonapriso.',
    active: true,
    order: 1
  },
  {
    id: 'slide-2',
    title: 'Yaoundé — Ville aux Sept Collines & Bastos',
    city: 'Yaoundé',
    region: 'Centre',
    imageUrl: 'https://images.unsplash.com/photo-1590846406792-0adc7f938f1d?w=1200&h=800&fit=crop&q=80',
    description: 'Capitale politique, siège des institutions républicaines, ambassades de Bastos et Mont Fébé.',
    active: true,
    order: 2
  },
  {
    id: 'slide-3',
    title: 'Kribi — Chutes de la Lobé & Plages Océaniques',
    city: 'Kribi',
    region: 'Sud',
    imageUrl: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1200&h=800&fit=crop&q=80',
    description: 'Chutes d\'eau se jetant majestueusement dans l\'Océan Atlantique, sable doré et grand port en eau profonde.',
    active: true,
    order: 3
  },
  {
    id: 'slide-4',
    title: 'Bafoussam — Cœur des Grassfields & Chefferies',
    city: 'Bafoussam',
    region: 'Ouest',
    imageUrl: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=1200&h=800&fit=crop&q=80',
    description: 'Terres d\'artisanat bamiléké, chefferies séculaires et hauts plateaux verdoyants à l\'énergie débordante.',
    active: true,
    order: 4
  },
  {
    id: 'slide-5',
    title: 'Limbé — Plages de Sable Noir & Mont Cameroun',
    city: 'Limbé',
    region: 'Sud-Ouest',
    imageUrl: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=1200&h=800&fit=crop&q=80',
    description: 'Rivages volcaniques au sable noir, jardin botanique centenaire et proximité immédiate du Mont Fako.',
    active: true,
    order: 5
  },
  {
    id: 'slide-6',
    title: 'Buea — Au Pied du Mont Cameroun (Char des Dieux)',
    city: 'Buea',
    region: 'Sud-Ouest',
    imageUrl: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=1200&h=800&fit=crop&q=80',
    description: 'Sommet le plus élevé d\'Afrique centrale (4 095 m), air pur montagnard et Silicon Mountain camerounaise.',
    active: true,
    order: 6
  },
  {
    id: 'slide-7',
    title: 'Garoua & Grand Nord — Savane et Parc de la Bénoué',
    city: 'Garoua',
    region: 'Nord',
    imageUrl: 'https://images.unsplash.com/photo-1516426122078-c23e76319801?w=1200&h=800&fit=crop&q=80',
    description: 'Port fluvial sur la Bénoué, hospitalité sahélienne, parcs animaliers et soleil généreux du Grand Nord.',
    active: true,
    order: 7
  }
];

// Presets ready for the super admin to pick when modifying or adding photos
export const CAMEROON_PRESET_LOCATIONS = [
  {
    title: 'Yaoundé — Monument de la Réunification & Bastos',
    city: 'Yaoundé',
    region: 'Centre',
    imageUrl: 'https://images.unsplash.com/photo-1590846406792-0adc7f938f1d?w=1200&h=800&fit=crop&q=80',
    description: 'Symbole de l\'histoire nationale camerounaise et quartier résidentiel et diplomatique de Bastos.'
  },
  {
    title: 'Douala — Boulevard de la Liberté & Pont sur le Wouri',
    city: 'Douala',
    region: 'Littoral',
    imageUrl: 'https://images.unsplash.com/photo-1577717903315-1691ae25ab3f?w=1200&h=800&fit=crop&q=80',
    description: 'Vue sur le fleuve Wouri, les affaires d\'Akwa et le grand port marchand international.'
  },
  {
    title: 'Kribi — Chutes de la Lobé & Grand Batanga',
    city: 'Kribi',
    region: 'Sud',
    imageUrl: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1200&h=800&fit=crop&q=80',
    description: 'Site naturel classé mondial où le fleuve Lobé se jette directement dans l\'océan en cascades spectaculaires.'
  },
  {
    title: 'Limbé — Plage de Down Beach & Jardin Botanique',
    city: 'Limbé',
    region: 'Sud-Ouest',
    imageUrl: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=1200&h=800&fit=crop&q=80',
    description: 'Poissons braisés en bord de mer, sable volcanique et végétation tropicale luxuriante.'
  },
  {
    title: 'Bafoussam — Chefferie Royale de Bandjoun',
    city: 'Bafoussam',
    region: 'Ouest',
    imageUrl: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=1200&h=800&fit=crop&q=80',
    description: 'Architecture traditionnelle en bambou, toits coniques élancés et trésors culturels de l\'Ouest.'
  },
  {
    title: 'Mont Cameroun — Randonnée et Vue sur Buea',
    city: 'Buea',
    region: 'Sud-Ouest',
    imageUrl: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=1200&h=800&fit=crop&q=80',
    description: 'Royaume des nuages et de la Course de l\'Espoir, ascension légendaire du mont Fako.'
  },
  {
    title: 'Foumban — Palais des Sultans et Musée Bamoun',
    city: 'Foumban',
    region: 'Ouest',
    imageUrl: 'https://images.unsplash.com/photo-1582650625119-3a31f841839d?w=1200&h=800&fit=crop&q=80',
    description: 'Berceau d\'un royaume six fois centenaire, de l\'écriture Shü-mom et de la fonderie de bronze.'
  },
  {
    title: 'Dschang — Lac Municipal & Climat Tempéré',
    city: 'Dschang',
    region: 'Ouest',
    imageUrl: 'https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=1200&h=800&fit=crop&q=80',
    description: 'Cité universitaire d\'altitude, Musée des Civilisations et falaises panoramiques de Santchou.'
  }
];

export const INITIAL_SUPPORT_TICKETS: SupportTicket[] = [
  {
    id: 'tkt-1',
    userId: 'user-pro-1',
    userRole: 'PROFESSIONAL',
    senderName: 'Dr. Samuel Eto',
    senderEmail: 'samuel.eto@medix-akwa.cm',
    senderPhone: '+237 6 77 12 34 56',
    proId: 'pro-1',
    proName: 'Clinique Medix Akwa',
    subject: 'Demande de badge Vérifié supplémentaire pour succursale Bonanjo',
    priority: 'NORMALE',
    category: 'MULTIENTREPRISE',
    message: 'Bonjour Super Admin Bruno, nous souhaitons étendre notre clinique sur Bonanjo. Est-ce que le badge Vérifié de la maison-mère Akwa s\'applique ou devons-nous soumettre un autre agrément sanitaire du MINSANTE ?',
    status: 'IN_PROGRESS',
    adminReply: 'Bonjour Dr. Samuel. Votre première entreprise est déjà certifiée avec succès. Conformément à la règle Multi-Entreprise, vous pouvez inscrire votre 2ème succursale avec validation instantanée.',
    createdAt: '2025-02-24T10:30:00Z',
    repliedAt: '2025-02-24T14:15:00Z'
  },
  {
    id: 'tkt-2',
    userId: 'usr-pro-2',
    userRole: 'PROFESSIONAL',
    senderName: 'Marcelle Fotso',
    senderEmail: 'tech.douala@gmail.com',
    senderPhone: '+237 6 99 33 22 11',
    proId: 'pro-2',
    proName: 'HighTech Akwa Solutions',
    subject: 'Optimisation de la campagne Facebook & Instagram Ads (+237)',
    priority: 'URGENTE',
    category: 'ABONNEMENT',
    message: 'Bonjour M. Spencer, nous avons souscrit au Pack Or et souhaitons orienter notre rotation publicitaire prioritaire sur les téléphones haut de gamme cette semaine.',
    status: 'PENDING',
    createdAt: '2025-02-26T08:00:00Z'
  }
];

export const INITIAL_WEEKLY_FEEDBACKS: WeeklyPlatformFeedback[] = [
  {
    id: 'fb-1',
    userId: 'usr-client-1',
    userName: 'Marc Kamdem',
    userRole: 'CLIENT',
    userCity: 'Douala (Akwa)',
    rating: 5,
    satisfactionScore: 'EXCELLENT',
    aspectsLiked: ['Vendeurs vérifiés', 'Paiement MoMo', 'Cartes géolocalisées', 'Rapidité'],
    improvementsWanted: ['Plus de commerces', 'Vidéos & Reels'],
    comment: 'Super plateforme pour le Cameroun ! J\'ai pu prendre rendez-vous chez Clinique Medix sans stress et payer via MTN MoMo en toute sécurité.',
    createdAt: '2025-02-22T14:20:00Z'
  },
  {
    id: 'fb-2',
    userId: 'usr-client-2',
    userName: 'Jean Eboné',
    userRole: 'CLIENT',
    userCity: 'Yaoundé (Bastos)',
    rating: 5,
    satisfactionScore: 'EXCELLENT',
    aspectsLiked: ['Vendeurs vérifiés', 'Rapidité'],
    improvementsWanted: ['Vidéos & Reels'],
    comment: 'L\'affichage des documents d’identité chiffrés et le badge Vérifié inspirent vraiment confiance contre les arnaques au Cameroun. Bravo au développeur !',
    createdAt: '2025-02-25T11:45:00Z'
  },
  {
    id: 'fb-3',
    userId: 'user-pro-1',
    userName: 'Dr. Samuel Eto',
    userRole: 'PROFESSIONAL',
    userCity: 'Douala',
    rating: 4,
    satisfactionScore: 'BIEN',
    aspectsLiked: ['Vendeurs vérifiés', 'Cartes géolocalisées'],
    improvementsWanted: ['Support plus rapide'],
    comment: 'Très bonne visibilité pour notre établissement médical. Les patients nous trouvent facilement par quartier.',
    createdAt: '2025-02-26T09:10:00Z'
  }
];

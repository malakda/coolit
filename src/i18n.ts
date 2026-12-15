import type { OrderStatus, PlaceType, ServiceType } from './types';

export type Lang = 'en' | 'fr';

export const DISH_GALLERY = [
  {
    label: 'Couscous Royal',
    cuisine: 'Maghrebi',
    url: '/src/assets/images/dish_couscous_royal_1797362751948.jpg',
  },
  {
    label: 'Boeuf Bourguignon',
    cuisine: 'French',
    url: '/src/assets/images/dish_boeuf_bourguignon_1797362751572.jpg',
  },
  {
    label: 'Pad Thai',
    cuisine: 'Thai',
    url: '/src/assets/images/dish_pad_thai_1797362751254.jpg',
  },
  {
    label: 'Thieboudienne',
    cuisine: 'Senegalese',
    url: '/src/assets/images/dish_thieboudienne_1797362752170.jpg',
  },
  {
    label: 'Hyderabadi Biryani',
    cuisine: 'Indian',
    url: '/src/assets/images/dish_biryani_hyderabadi_1797362752364.jpg',
  },
];

export const CUISINES = [
  'Maghrebi',
  'French',
  'Senegalese',
  'Thai',
  'Indian',
  'Italian',
  'Japanese',
  'Mediterranean',
  'Lebanese',
  'Caribbean',
];

export const DIETS = [
  'Halal',
  'Halal-friendly',
  'Vegetarian',
  'Vegan',
  'Gluten-free',
  'Dairy-free',
  'Pescatarian',
  'Kosher',
];

export const ALLERGIES = [
  'Tree nuts',
  'Peanuts',
  'Gluten',
  'Dairy',
  'Eggs',
  'Shellfish',
  'Soy',
  'Sesame',
];

export const PLACE_LABELS: Record<PlaceType, { en: string; fr: string; descEn: string; descFr: string }> = {
  pickup: {
    en: 'Pickup from cook',
    fr: 'À emporter chez le cuisinier',
    descEn: 'Collect hot at the cook’s door',
    descFr: 'Récupérez le plat chaud chez le cuisinier',
  },
  delivery: {
    en: 'Delivery by cook',
    fr: 'Livraison par le cuisinier',
    descEn: 'Delivered directly to your door',
    descFr: 'Livré directement à votre porte',
  },
  customer_home: {
    en: 'At my home',
    fr: 'À mon domicile',
    descEn: 'Cook comes to your kitchen',
    descFr: 'Le cuisinier cuisine chez vous',
  },
  cook_home: {
    en: 'At cook’s home',
    fr: 'Chez le cuisinier',
    descEn: 'Cook together in their kitchen',
    descFr: 'Cuisinez ensemble dans sa cuisine',
  },
  video_call: {
    en: 'Live video call',
    fr: 'Visio en direct',
    descEn: '1-on-1 guided video session',
    descFr: 'Session guidée 1-à-1 en vidéo',
  },
};

export const SERVICE_LABELS: Record<ServiceType, { en: string; fr: string; subEn: string; subFr: string }> = {
  cook_for_me: {
    en: 'Cook for me',
    fr: 'Cuisinez pour moi',
    subEn: 'A neighbor prepares your cultural dish fresh to order.',
    subFr: 'Un voisin prépare votre plat traditionnel sur commande.',
  },
  cook_with_me: {
    en: 'Cook with me',
    fr: 'Cuisinez avec moi',
    subEn: 'Hands-on cooking together—in person or on video.',
    subFr: 'Cuisinons ensemble pas à pas, sur place ou en visio.',
  },
  recipe_tips: {
    en: 'Recipe & tips',
    fr: 'Recette & conseils',
    subEn: 'Step-by-step heirloom secrets & live video coaching.',
    subFr: 'Secrets de famille et coaching vidéo en direct.',
  },
};

export const ORDER_STATUS_STEPS: { key: OrderStatus; en: string; fr: string }[] = [
  { key: 'accepted', en: 'Accepted', fr: 'Acceptée' },
  { key: 'shopping', en: 'Shopping', fr: 'Courses' },
  { key: 'cooking', en: 'Cooking', fr: 'En cuisine' },
  { key: 'ready', en: 'Ready', fr: 'Prêt' },
  { key: 'delivered', en: 'Delivered', fr: 'Livré' },
  { key: 'completed', en: 'Completed', fr: 'Terminée' },
];

export const copy = {
  en: {
    tagline: 'Home on a plate',
    subtitle: 'Name your price for authentic home-cooked meals from neighbors in your city.',
    login: 'Log in',
    signup: 'Sign up',
    forgotPassword: 'Forgot password?',
    wantToEat: 'I want to eat',
    wantToEatDesc: 'Request cultural dishes & name your price',
    iamCook: 'I am a Cook',
    iamCookDesc: 'Share your heritage kitchen & earn locally',
    postRequest: 'Request a dish',
    explore: 'Explore',
    offers: 'Offers',
    orders: 'Orders',
    profile: 'Profile',
    cookSpace: 'Cook Space',
    admin: 'Admin',
    nearbyCooks: 'Verified neighborhood cooks',
    liveRequests: 'Active requests',
    raisePrice: 'Raise price',
    accept: 'Accept',
    counter: 'Counter-offer',
    decline: 'Decline',
    exactAddressHidden: 'Exact address is shared only after an offer is accepted.',
    stripeEscrowNote: 'Held securely in Stripe Test Mode until you confirm delivery.',
    allergenWarning: 'Allergens are declared by customers; cooks must verify every ingredient before preparation.',
    gdprRequired: 'I accept COOLIT Privacy Policy, Terms & GDPR data processing.',
  },
  fr: {
    tagline: 'La maison dans l’assiette',
    subtitle: 'Proposez votre prix pour des plats faits maison par vos voisins en France.',
    login: 'Connexion',
    signup: 'Inscription',
    forgotPassword: 'Mot de passe oublié ?',
    wantToEat: 'Je veux manger',
    wantToEatDesc: 'Demandez un plat et fixez votre prix',
    iamCook: 'Je suis Cuisinier',
    iamCookDesc: 'Partagez votre cuisine et gagnez localement',
    postRequest: 'Commander un plat',
    explore: 'Explorer',
    offers: 'Offres',
    orders: 'Commandes',
    profile: 'Profil',
    cookSpace: 'Espace Chef',
    admin: 'Admin',
    nearbyCooks: 'Cuisiniers vérifiés à proximité',
    liveRequests: 'Demandes en cours',
    raisePrice: 'Augmenter le prix',
    accept: 'Accepter',
    counter: 'Contre-offre',
    decline: 'Refuser',
    exactAddressHidden: 'L’adresse exacte est partagée uniquement après acceptation.',
    stripeEscrowNote: 'Fonds bloqués en mode test Stripe jusqu’à confirmation de livraison.',
    allergenWarning: 'Allergènes déclarés par le client ; le cuisinier doit vérifier chaque ingrédient.',
    gdprRequired: 'J’accepte la politique de confidentialité, les CGU et le traitement RGPD.',
  },
} as const;

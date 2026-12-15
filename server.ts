import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import type {
  AppNotification,
  DatabaseState,
  MealRequest,
  Offer,
  Order,
  OrderStatus,
  User,
} from './src/types.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_DIR = path.join(__dirname, 'data');
const DB_FILE = path.join(DATA_DIR, 'coolit-db.json');

const IMAGES = {
  couscous: '/src/assets/images/dish_couscous_royal_1797362751948.jpg',
  bourguignon: '/src/assets/images/dish_boeuf_bourguignon_1797362751572.jpg',
  padThai: '/src/assets/images/dish_pad_thai_1797362751254.jpg',
  thieboudienne: '/src/assets/images/dish_thieboudienne_1797362752170.jpg',
  biryani: '/src/assets/images/dish_biryani_hyderabadi_1797362752364.jpg',
  cookPortrait: '/src/assets/images/cook_portrait_warm_1797362752778.jpg',
};

const round2 = (n: number) => Math.round(n * 100) / 100;

function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  return round2(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

function createSeedDatabase(): DatabaseState {
  const now = Date.now();
  const inTenMin = new Date(now + 9 * 60 * 1000).toISOString();
  const inTwoHours = new Date(now + 2 * 60 * 60 * 1000).toISOString();
  const oneMinAgo = new Date(now - 60 * 1000).toISOString();
  const yesterday = new Date(now - 24 * 60 * 60 * 1000).toISOString();

  const users: User[] = [
    {
      id: 'cust_camille',
      role: 'customer',
      email: 'camille@coolit.fr',
      password: 'password123',
      name: 'Camille Laurent',
      phone: '+33 6 42 18 90 11',
      city: 'Paris',
      neighborhood: 'Bastille · Paris 11e',
      lat: 48.8566,
      lng: 2.3712,
      avatarUrl: IMAGES.cookPortrait,
      gdprConsentAt: yesterday,
      status: 'active',
      blockedUserIds: [],
      cuisines: ['Maghrebi', 'French', 'Thai', 'Senegalese'],
      diet: ['Halal-friendly'],
      allergies: ['Tree nuts'],
      address: '14 Rue de la Roquette, 75011 Paris (Code 42B)',
      favoriteCookIds: ['cook_nadia'],
      bio: '',
      cookCuisines: [],
      signatureDishes: [],
      availabilitySlots: [],
      serviceAreaKm: 5,
      verificationStatus: 'verified',
      isOnline: false,
      rating: 4.9,
      reviewCount: 7,
      completedOrders: 7,
    },
    {
      id: 'cook_nadia',
      role: 'cook',
      email: 'nadia@coolit.fr',
      password: 'password123',
      name: 'Chef Nadia Benali',
      phone: '+33 6 88 21 44 09',
      city: 'Paris',
      neighborhood: 'Belleville · Paris 11e',
      lat: 48.8672,
      lng: 2.3794,
      avatarUrl: IMAGES.cookPortrait,
      gdprConsentAt: yesterday,
      status: 'active',
      blockedUserIds: [],
      cuisines: ['Maghrebi', 'Mediterranean'],
      diet: ['Halal', 'Vegetarian options'],
      allergies: [],
      address: '42 Boulevard de Belleville, 75020 Paris',
      favoriteCookIds: [],
      bio: 'Grandmother-taught Fez & Algiers recipes slow-cooked in clay tagines with organic market produce from Marché d’Aligre.',
      cookCuisines: ['Maghrebi', 'Mediterranean', 'French'],
      signatureDishes: [
        {
          id: 'sig_1',
          name: 'Couscous Royal Agneau & Légumes',
          cuisine: 'Maghrebi',
          photoUrl: IMAGES.couscous,
          typicalPrice: 28,
          description: 'Hand-rolled semolina, 7-hour lamb shoulder, saffron chickpeas & caramelized onions.',
        },
        {
          id: 'sig_2',
          name: 'Boeuf Bourguignon Tradition',
          cuisine: 'French',
          photoUrl: IMAGES.bourguignon,
          typicalPrice: 32,
          description: 'Charolais beef braised in Pinot Noir with pearl onions and wild thyme.',
        },
      ],
      availabilitySlots: ['Lunch 12:00-14:30', 'Dinner 18:30-21:30', 'Weekend Brunch'],
      serviceAreaKm: 6,
      verificationStatus: 'verified',
      idDocumentName: 'CNI_Nadia_Benali_FR.pdf',
      hygieneCertName: 'HACCP_Hygiene_Paris_2026.pdf',
      isOnline: true,
      rating: 4.94,
      reviewCount: 48,
      completedOrders: 52,
    },
    {
      id: 'cook_kenji',
      role: 'cook',
      email: 'kenji@coolit.fr',
      password: 'password123',
      name: 'Chef Kenji Takahashi',
      phone: '+33 6 51 77 33 20',
      city: 'Paris',
      neighborhood: 'Le Marais · Paris 3e',
      lat: 48.8618,
      lng: 2.3589,
      avatarUrl: IMAGES.padThai,
      gdprConsentAt: yesterday,
      status: 'active',
      blockedUserIds: [],
      cuisines: ['Thai', 'Japanese'],
      diet: ['Pescatarian', 'Dairy-free'],
      allergies: [],
      address: '19 Rue de Bretagne, 75003 Paris',
      favoriteCookIds: [],
      bio: 'Former Osaka & Bangkok street-kitchen cook bringing wok-hei Pad Thai, hand-pulled broths, and interactive home cooking workshops.',
      cookCuisines: ['Thai', 'Japanese', 'Asian Fusion'],
      signatureDishes: [
        {
          id: 'sig_3',
          name: 'Pad Thai Tigre & Tamarind Maison',
          cuisine: 'Thai',
          photoUrl: IMAGES.padThai,
          typicalPrice: 22,
          description: 'Tamarind-palm sugar glaze, tiger prawns, toasted peanuts, and crispy tofu.',
        },
      ],
      availabilitySlots: ['Lunch 12:00-14:00', 'Dinner 19:00-22:00'],
      serviceAreaKm: 5,
      verificationStatus: 'verified',
      idDocumentName: 'Titre_Sejour_Kenji_FR.pdf',
      hygieneCertName: 'HACCP_Formation_2025.pdf',
      isOnline: true,
      rating: 4.88,
      reviewCount: 31,
      completedOrders: 34,
    },
    {
      id: 'cook_aminata',
      role: 'cook',
      email: 'aminata@coolit.fr',
      password: 'password123',
      name: 'Chef Aminata Diallo',
      phone: '+33 6 70 19 84 62',
      city: 'Paris',
      neighborhood: 'Montmartre · Paris 18e',
      lat: 48.8842,
      lng: 2.3452,
      avatarUrl: IMAGES.thieboudienne,
      gdprConsentAt: yesterday,
      status: 'active',
      blockedUserIds: [],
      cuisines: ['Senegalese', 'West African'],
      diet: ['Halal'],
      allergies: [],
      address: '8 Rue Ramey, 75018 Paris',
      favoriteCookIds: [],
      bio: 'Dakar home-style Thieboudienne, Yassa Poulet, and Mafé cooked fresh to order for families and dinner parties.',
      cookCuisines: ['Senegalese', 'West African'],
      signatureDishes: [
        {
          id: 'sig_4',
          name: 'Thieboudienne Rouge Traditionnel',
          cuisine: 'Senegalese',
          photoUrl: IMAGES.thieboudienne,
          typicalPrice: 26,
          description: 'Broken jasmine rice simmered in tomato-tamarind broth with sea bream, cassava & sweet potato.',
        },
      ],
      availabilitySlots: ['Dinner 18:00-22:00', 'Weekend All Day'],
      serviceAreaKm: 8,
      verificationStatus: 'verified',
      idDocumentName: 'Passport_Aminata_SN_FR.pdf',
      hygieneCertName: 'Hygiene_Alimentaire_2026.pdf',
      isOnline: true,
      rating: 4.97,
      reviewCount: 64,
      completedOrders: 69,
    },
    {
      id: 'cook_priya',
      role: 'cook',
      email: 'priya@coolit.fr',
      password: 'password123',
      name: 'Chef Priya Nair',
      phone: '+33 6 33 94 12 75',
      city: 'Paris',
      neighborhood: 'Saint-Germain · Paris 6e',
      lat: 48.8519,
      lng: 2.3338,
      avatarUrl: IMAGES.biryani,
      gdprConsentAt: yesterday,
      status: 'active',
      blockedUserIds: [],
      cuisines: ['Indian', 'South Asian'],
      diet: ['Halal', 'Vegetarian', 'Gluten-free'],
      allergies: [],
      address: '27 Rue du Cherche-Midi, 75006 Paris',
      favoriteCookIds: [],
      bio: 'Dum-cooked Hyderabadi biryanis, whole-spice masalas, and live video cooking lessons from my Left Bank kitchen.',
      cookCuisines: ['Indian', 'South Asian'],
      signatureDishes: [
        {
          id: 'sig_5',
          name: 'Hyderabadi Saffron Lamb Biryani',
          cuisine: 'Indian',
          photoUrl: IMAGES.biryani,
          typicalPrice: 30,
          description: 'Aged basmati steamed under pastry seal with saffron milk, mint & roasted shallots.',
        },
      ],
      availabilitySlots: ['Lunch 11:30-14:00', 'Dinner 18:30-21:30'],
      serviceAreaKm: 6,
      verificationStatus: 'verified',
      idDocumentName: 'ID_Priya_Nair.pdf',
      hygieneCertName: 'HACCP_Paris6_2026.pdf',
      isOnline: true,
      rating: 4.91,
      reviewCount: 27,
      completedOrders: 29,
    },
    {
      id: 'cook_matteo',
      role: 'cook',
      email: 'matteo@coolit.fr',
      password: 'password123',
      name: 'Chef Matteo Rossi',
      phone: '+33 6 91 02 55 48',
      city: 'Paris',
      neighborhood: 'Batignolles · Paris 17e',
      lat: 48.8845,
      lng: 2.3189,
      avatarUrl: IMAGES.bourguignon,
      gdprConsentAt: yesterday,
      status: 'active',
      blockedUserIds: [],
      cuisines: ['Italian'],
      diet: ['Vegetarian'],
      allergies: [],
      address: '5 Rue des Dames, 75017 Paris',
      favoriteCookIds: [],
      bio: 'Bolognese handmade tagliatelle, saffron risotto, and tiramisu from family recipes. Just uploaded hygiene docs for review!',
      cookCuisines: ['Italian', 'Mediterranean'],
      signatureDishes: [
        {
          id: 'sig_6',
          name: 'Tagliatelle al Ragù Bolognese',
          cuisine: 'Italian',
          photoUrl: IMAGES.bourguignon,
          typicalPrice: 24,
          description: 'Fresh egg pasta rolled by hand with 5-hour slow simmered ragù.',
        },
      ],
      availabilitySlots: ['Dinner 19:00-22:00'],
      serviceAreaKm: 5,
      verificationStatus: 'pending',
      idDocumentName: 'CartaIdentita_Matteo_IT.pdf',
      hygieneCertName: 'HACCP_Pending_Check.pdf',
      isOnline: false,
      rating: 0,
      reviewCount: 0,
      completedOrders: 0,
    },
    {
      id: 'admin_coolit',
      role: 'admin',
      email: 'admin@coolit.fr',
      password: 'password123',
      name: 'Claire Moreau (Admin)',
      phone: '+33 1 42 68 55 00',
      city: 'Paris',
      neighborhood: 'République · Paris 10e',
      lat: 48.8675,
      lng: 2.3638,
      avatarUrl: IMAGES.cookPortrait,
      gdprConsentAt: yesterday,
      status: 'active',
      blockedUserIds: [],
      cuisines: [],
      diet: [],
      allergies: [],
      address: 'COOLIT HQ, Paris',
      favoriteCookIds: [],
      bio: 'Platform Trust, Hygiene Verification & Dispute Resolution Lead.',
      cookCuisines: [],
      signatureDishes: [],
      availabilitySlots: [],
      serviceAreaKm: 0,
      verificationStatus: 'verified',
      isOnline: false,
      rating: 5,
      reviewCount: 0,
      completedOrders: 0,
    },
  ];

  const requests: MealRequest[] = [
    {
      id: 'req_101',
      customerId: 'cust_camille',
      customerName: 'Camille Laurent',
      customerAvatar: IMAGES.cookPortrait,
      city: 'Paris',
      neighborhood: 'Bastille · Paris 11e',
      lat: 48.8566,
      lng: 2.3712,
      exactAddress: '14 Rue de la Roquette, 75011 Paris (Code 42B)',
      dishName: 'Authentic Couscous Royal (Lamb & 7 Vegetables)',
      cuisine: 'Maghrebi',
      photoUrl: IMAGES.couscous,
      notes: 'Family dinner tonight—looking for tender lamb, sweet caramelized onions (tfaya), and harissa on the side. No walnuts/almonds please.',
      serviceType: 'cook_for_me',
      ingredientMode: 'cook_buys_all',
      ingredientsHave: ['Olive oil', 'Harissa'],
      ingredientsMissing: ['Lamb shoulder', 'Fine semolina', 'Chickpeas', 'Carrots & squash', 'Saffron & ras el hanout'],
      maxGroceryBudget: 18,
      portions: 3,
      allergies: ['Tree nuts'],
      diet: ['Halal-friendly'],
      scheduledDate: new Date().toISOString().slice(0, 10),
      scheduledTime: '19:45',
      placeType: 'delivery',
      recommendedMin: 28,
      recommendedMax: 42,
      offeredPrice: 32,
      status: 'open',
      declinedByCookIds: [],
      createdAt: oneMinAgo,
      expiresAt: inTwoHours,
    },
    {
      id: 'req_102',
      customerId: 'cust_camille',
      customerName: 'Camille Laurent',
      customerAvatar: IMAGES.cookPortrait,
      city: 'Paris',
      neighborhood: 'Bastille · Paris 11e',
      lat: 48.8566,
      lng: 2.3712,
      exactAddress: '14 Rue de la Roquette, 75011 Paris (Code 42B)',
      dishName: 'Pad Thai Workshop (Cook with me)',
      cuisine: 'Thai',
      photoUrl: IMAGES.padThai,
      notes: 'Want to learn authentic tamarind sauce balance and wok technique together in my kitchen or yours!',
      serviceType: 'cook_with_me',
      ingredientMode: 'have_some',
      ingredientsHave: ['Rice noodles', 'Eggs', 'Garlic', 'Soy sauce'],
      ingredientsMissing: ['Tamarind paste', 'Tiger prawns', 'Garlic chives', 'Bean sprouts'],
      maxGroceryBudget: 12,
      portions: 2,
      allergies: ['Tree nuts'],
      diet: ['Dairy-free'],
      scheduledDate: new Date(now + 86400000).toISOString().slice(0, 10),
      scheduledTime: '18:30',
      placeType: 'cook_home',
      recommendedMin: 18,
      recommendedMax: 32,
      offeredPrice: 24,
      status: 'open',
      declinedByCookIds: [],
      createdAt: oneMinAgo,
      expiresAt: inTwoHours,
    },
  ];

  const offers: Offer[] = [
    {
      id: 'off_201',
      requestId: 'req_101',
      cookId: 'cook_nadia',
      cookName: 'Chef Nadia Benali',
      cookAvatar: IMAGES.cookPortrait,
      cookRating: 4.94,
      cookReviewCount: 48,
      cookDistanceKm: haversineKm(48.8566, 2.3712, 48.8672, 2.3794),
      cookNeighborhood: 'Belleville · Paris 11e',
      status: 'pending',
      cookingPrice: 32,
      groceryCost: 15.5,
      ingredientBreakdown: [
        { item: 'Halal lamb shoulder (750g, Marché d’Aligre)', provider: 'cook' },
        { item: 'Hand-rolled fine semolina & chickpeas', provider: 'cook' },
        { item: 'Heirloom carrots, turnips, butternut & tfaya onions', provider: 'cook' },
        { item: 'Cold-pressed olive oil & rose harissa', provider: 'customer' },
      ],
      menuDescription: 'Royal Couscous for 3 with caramelized onion tfaya, saffron broth, and homemade harissa—strictly nut-free (no toasted almonds).',
      readyTime: '19:45',
      placeType: 'delivery',
      message: 'Bonsoir Camille! I am 1.3 km away in Belleville and can deliver it piping hot in clay-lined containers at 19:45.',
      counterRound: 0,
      lastActionBy: 'cook',
      history: [
        {
          round: 0,
          actor: 'cook',
          cookingPrice: 32,
          groceryCost: 15.5,
          note: 'Accepted your €32 cooking offer with nut-free prep.',
          at: oneMinAgo,
        },
      ],
      createdAt: oneMinAgo,
      expiresAt: inTenMin,
    },
    {
      id: 'off_202',
      requestId: 'req_101',
      cookId: 'cook_aminata',
      cookName: 'Chef Aminata Diallo',
      cookAvatar: IMAGES.thieboudienne,
      cookRating: 4.97,
      cookReviewCount: 64,
      cookDistanceKm: haversineKm(48.8566, 2.3712, 48.8842, 2.3452),
      cookNeighborhood: 'Montmartre · Paris 18e',
      status: 'countered_by_cook',
      cookingPrice: 36,
      groceryCost: 16,
      ingredientBreakdown: [
        { item: 'Halal lamb & merguez artisanale', provider: 'cook' },
        { item: 'Organic semolina & 7 market vegetables', provider: 'cook' },
        { item: 'Saffron broth & nut-free spice blend', provider: 'cook' },
      ],
      menuDescription: 'Slow-braised lamb couscous + extra sweet onion confit & fresh mint tea complimentary.',
      readyTime: '20:00',
      placeType: 'delivery',
      message: 'Counter-offer at €36 cooking for 3 portions including slow-simmered broth and complimentary mint tea.',
      counterRound: 1,
      lastActionBy: 'cook',
      history: [
        {
          round: 1,
          actor: 'cook',
          cookingPrice: 36,
          groceryCost: 16,
          note: 'Proposed €36 cooking + €16 groceries (includes artisanal merguez & mint tea).',
          at: oneMinAgo,
        },
      ],
      createdAt: oneMinAgo,
      expiresAt: inTenMin,
    },
    {
      id: 'off_203',
      requestId: 'req_102',
      cookId: 'cook_kenji',
      cookName: 'Chef Kenji Takahashi',
      cookAvatar: IMAGES.padThai,
      cookRating: 4.88,
      cookReviewCount: 31,
      cookDistanceKm: haversineKm(48.8566, 2.3712, 48.8618, 2.3589),
      cookNeighborhood: 'Le Marais · Paris 3e',
      status: 'pending',
      cookingPrice: 24,
      groceryCost: 10,
      ingredientBreakdown: [
        { item: 'Aged tamarind paste, wild tiger prawns & garlic chives', provider: 'cook' },
        { item: 'Rice noodles, eggs, garlic & soy sauce', provider: 'customer' },
      ],
      menuDescription: '75-minute hands-on Pad Thai wok session in my Marais kitchen (nut-free with toasted sesame crunch instead of peanuts).',
      readyTime: '18:30',
      placeType: 'cook_home',
      message: 'Happy to host you in Le Marais! I will swap peanuts for toasted pumpkin & sesame seeds due to your tree-nut allergy.',
      counterRound: 0,
      lastActionBy: 'cook',
      history: [
        {
          round: 0,
          actor: 'cook',
          cookingPrice: 24,
          groceryCost: 10,
          note: 'Accepted €24 workshop rate, nut-safe swap included.',
          at: oneMinAgo,
        },
      ],
      createdAt: oneMinAgo,
      expiresAt: inTenMin,
    },
  ];

  const orders: Order[] = [
    {
      id: 'ord_901',
      requestId: 'req_hist_1',
      offerId: 'off_hist_1',
      customerId: 'cust_camille',
      customerName: 'Camille Laurent',
      customerAvatar: IMAGES.cookPortrait,
      cookId: 'cook_priya',
      cookName: 'Chef Priya Nair',
      cookAvatar: IMAGES.biryani,
      city: 'Paris',
      dishName: 'Hyderabadi Saffron Lamb Biryani',
      cuisine: 'Indian',
      photoUrl: IMAGES.biryani,
      serviceType: 'cook_for_me',
      placeType: 'delivery',
      portions: 2,
      scheduledDate: new Date(now - 86400000).toISOString().slice(0, 10),
      scheduledTime: '20:00',
      exactAddressUnlocked: '14 Rue de la Roquette, 75011 Paris (Code 42B)',
      cookNeighborhood: 'Saint-Germain · Paris 6e',
      cookLat: 48.8519,
      cookLng: 2.3338,
      customerNeighborhood: 'Bastille · Paris 11e',
      customerLat: 48.8566,
      customerLng: 2.3712,
      status: 'completed',
      cookingPrice: 30,
      groceryCost: 14,
      commissionRate: 0.15,
      commissionAmount: 4.5,
      serviceFee: 0.3,
      totalPaid: 44.3,
      cookPayout: 39.5,
      stripePaymentIntentId: 'pi_test_3Qd9COOLIT901',
      paymentStatus: 'released',
      receiptPhotoUrl: IMAGES.biryani,
      receiptAmount: 14,
      receiptUploadedAt: yesterday,
      messages: [
        {
          id: 'msg_1',
          senderId: 'cook_priya',
          senderName: 'Chef Priya Nair',
          senderRole: 'cook',
          text: 'Saffron biryani is sealed in the pot and cooling raita is packed!',
          photoUrl: IMAGES.biryani,
          createdAt: yesterday,
        },
        {
          id: 'msg_2',
          senderId: 'cust_camille',
          senderName: 'Camille Laurent',
          senderRole: 'customer',
          text: 'Amazing aroma! Thank you so much Priya.',
          createdAt: yesterday,
        },
      ],
      customerRating: {
        stars: 5,
        comment: 'The saffron rice and tender lamb tasted straight from Hyderabad!',
        createdAt: yesterday,
      },
      cookRating: {
        stars: 5,
        comment: 'Lovely customer, clear instructions and prompt confirmation.',
        createdAt: yesterday,
      },
      createdAt: yesterday,
      updatedAt: yesterday,
    },
    {
      id: 'ord_902',
      requestId: 'req_hist_2',
      offerId: 'off_hist_2',
      customerId: 'cust_camille',
      customerName: 'Camille Laurent',
      customerAvatar: IMAGES.cookPortrait,
      cookId: 'cook_nadia',
      cookName: 'Chef Nadia Benali',
      cookAvatar: IMAGES.cookPortrait,
      city: 'Paris',
      dishName: 'Boeuf Bourguignon Cocotte',
      cuisine: 'French',
      photoUrl: IMAGES.bourguignon,
      serviceType: 'cook_for_me',
      placeType: 'pickup',
      portions: 2,
      scheduledDate: new Date().toISOString().slice(0, 10),
      scheduledTime: '13:00',
      exactAddressUnlocked: '42 Boulevard de Belleville, 75020 Paris (Interphone Benali)',
      cookNeighborhood: 'Belleville · Paris 11e',
      cookLat: 48.8672,
      cookLng: 2.3794,
      customerNeighborhood: 'Bastille · Paris 11e',
      customerLat: 48.8566,
      customerLng: 2.3712,
      status: 'cooking',
      cookingPrice: 28,
      groceryCost: 13.5,
      commissionRate: 0.15,
      commissionAmount: 4.2,
      serviceFee: 0.3,
      totalPaid: 41.8,
      cookPayout: 37.3,
      stripePaymentIntentId: 'pi_test_3Qd9COOLIT902',
      paymentStatus: 'held',
      receiptPhotoUrl: IMAGES.bourguignon,
      receiptAmount: 13.5,
      receiptUploadedAt: oneMinAgo,
      messages: [
        {
          id: 'msg_3',
          senderId: 'cook_nadia',
          senderName: 'Chef Nadia Benali',
          senderRole: 'cook',
          text: 'Picked up Charolais beef at the butcher and started simmering with thyme & pearl onions.',
          photoUrl: IMAGES.bourguignon,
          createdAt: oneMinAgo,
        },
      ],
      createdAt: oneMinAgo,
      updatedAt: oneMinAgo,
    },
  ];

  const notifications: AppNotification[] = [
    {
      id: 'notif_1',
      userId: 'cust_camille',
      title: '2 live offers on Couscous Royal',
      body: 'Chef Nadia Benali accepted €32 and Chef Aminata sent a counter-offer.',
      type: 'offer',
      read: false,
      createdAt: oneMinAgo,
    },
    {
      id: 'notif_2',
      userId: 'cook_nadia',
      title: 'Boeuf Bourguignon is in Cooking stage',
      body: 'Remember to mark Ready when Camille can head to Belleville for pickup.',
      type: 'order',
      read: false,
      createdAt: oneMinAgo,
    },
  ];

  return {
    users,
    requests,
    offers,
    orders,
    notifications,
    reports: [],
    config: {
      commissionRate: 0.15,
      serviceFeeEur: 0.3,
    },
  };
}

function loadDb(): DatabaseState {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_FILE)) {
    const seed = createSeedDatabase();
    fs.writeFileSync(DB_FILE, JSON.stringify(seed, null, 2));
    return seed;
  }
  try {
    const raw = fs.readFileSync(DB_FILE, 'utf-8');
    return JSON.parse(raw) as DatabaseState;
  } catch {
    const seed = createSeedDatabase();
    fs.writeFileSync(DB_FILE, JSON.stringify(seed, null, 2));
    return seed;
  }
}

let db: DatabaseState = loadDb();
const sseClients = new Set<express.Response>();

function saveDb() {
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
}

function broadcastUpdate(eventType = 'state_changed') {
  const payload = `event: ${eventType}\ndata: ${JSON.stringify({ at: new Date().toISOString() })}\n\n`;
  for (const res of sseClients) {
    try {
      res.write(payload);
    } catch {
      sseClients.delete(res);
    }
  }
}

function expireStaleOffers() {
  const now = Date.now();
  let changed = false;
  for (const offer of db.offers) {
    if (
      (offer.status === 'pending' ||
        offer.status === 'countered_by_cook' ||
        offer.status === 'countered_by_customer') &&
      new Date(offer.expiresAt).getTime() <= now
    ) {
      offer.status = 'expired';
      changed = true;
    }
  }
  if (changed) {
    saveDb();
  }
}

function addNotification(
  userId: string,
  title: string,
  body: string,
  type: AppNotification['type']
) {
  db.notifications.unshift({
    id: `notif_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    userId,
    title,
    body,
    type,
    read: false,
    createdAt: new Date().toISOString(),
  });
  db.notifications = db.notifications.slice(0, 80);
}

function sanitizeUser(u: User): User {
  return { ...u, password: '' };
}

function sanitizeStateForViewer(viewerId?: string) {
  expireStaleOffers();
  const viewer = db.users.find((u) => u.id === viewerId);
  const isAdmin = viewer?.role === 'admin';

  return {
    users: db.users.map((u) => sanitizeUser(u)),
    requests: db.requests.map((r) => {
      const canSeeExact = isAdmin || r.customerId === viewerId;
      return {
        ...r,
        exactAddress: canSeeExact
          ? r.exactAddress
          : `Shared after acceptance (${r.neighborhood})`,
      };
    }),
    offers: db.offers,
    orders: db.orders,
    notifications: viewerId
      ? db.notifications.filter((n) => n.userId === viewerId)
      : [],
    reports: isAdmin ? db.reports : [],
    config: db.config,
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '5mb' }));

  // SSE stream for real-time negotiation, orders & chat
  app.get('/api/events', (req, res) => {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders?.();
    res.write(`event: connected\ndata: ${JSON.stringify({ ok: true })}\n\n`);
    sseClients.add(res);
    req.on('close', () => {
      sseClients.delete(res);
    });
  });

  app.get('/api/bootstrap', (req, res) => {
    const viewerId = typeof req.query.userId === 'string' ? req.query.userId : undefined;
    res.json(sanitizeStateForViewer(viewerId));
  });

  // Authentication
  app.post('/api/auth/login', (req, res) => {
    const { email, password } = req.body as { email?: string; password?: string };
    const found = db.users.find(
      (u) => u.email.toLowerCase() === (email || '').trim().toLowerCase()
    );
    if (!found) {
      return res.status(404).json({ error: 'Account not found' });
    }
    if (found.status === 'suspended') {
      return res.status(403).json({ error: 'Account suspended by administrator' });
    }
    if (password && password !== 'DEMO_BYPASS' && found.password !== password) {
      return res.status(401).json({ error: 'Incorrect password' });
    }
    res.json({ user: sanitizeUser(found) });
  });

  app.post('/api/auth/signup', (req, res) => {
    const body = req.body as Partial<User> & { gdprAccepted?: boolean };
    if (!body.email || !body.name || !body.role) {
      return res.status(400).json({ error: 'Name, email, and role are required' });
    }
    if (!body.gdprAccepted) {
      return res.status(400).json({ error: 'GDPR consent is required to create an account' });
    }
    const exists = db.users.some(
      (u) => u.email.toLowerCase() === body.email!.trim().toLowerCase()
    );
    if (exists) {
      return res.status(409).json({ error: 'An account with this email already exists' });
    }
    const cityCoords: Record<string, { lat: number; lng: number; nb: string }> = {
      Paris: { lat: 48.8595, lng: 2.3522, nb: 'Châtelet · Paris 1er' },
      Lyon: { lat: 45.764, lng: 4.8357, nb: 'Presqu’île · Lyon 2e' },
      Marseille: { lat: 43.2965, lng: 5.3698, nb: 'Vieux-Port · Marseille 1er' },
    };
    const city = (body.city as User['city']) || 'Paris';
    const coords = cityCoords[city] || cityCoords.Paris;
    const isCook = body.role === 'cook';
    const newUser: User = {
      id: `${body.role}_${Date.now()}`,
      role: body.role === 'cook' ? 'cook' : 'customer',
      email: body.email.trim().toLowerCase(),
      password: body.password || 'password123',
      name: body.name.trim(),
      phone: body.phone || '+33 6 00 00 00 00',
      city,
      neighborhood: body.neighborhood || coords.nb,
      lat: coords.lat + (Math.random() - 0.5) * 0.015,
      lng: coords.lng + (Math.random() - 0.5) * 0.02,
      avatarUrl: body.avatarUrl || IMAGES.cookPortrait,
      gdprConsentAt: new Date().toISOString(),
      status: 'active',
      blockedUserIds: [],
      cuisines: body.cuisines || ['French', 'Mediterranean'],
      diet: body.diet || [],
      allergies: body.allergies || [],
      address: body.address || `${coords.nb}, ${city}`,
      favoriteCookIds: [],
      bio: body.bio || (isCook ? 'Home cook passionate about cultural recipes.' : ''),
      cookCuisines: body.cookCuisines || ['French'],
      signatureDishes: body.signatureDishes || [],
      availabilitySlots: body.availabilitySlots || ['Dinner 18:30-21:30'],
      serviceAreaKm: body.serviceAreaKm || 5,
      verificationStatus: isCook ? 'pending' : 'verified',
      idDocumentName: body.idDocumentName || (isCook ? 'ID_Uploaded_Pending.pdf' : undefined),
      hygieneCertName: body.hygieneCertName || (isCook ? 'Hygiene_Cert_Pending.pdf' : undefined),
      isOnline: false,
      rating: 5,
      reviewCount: 0,
      completedOrders: 0,
    };
    db.users.push(newUser);
    if (isCook) {
      addNotification(
        'admin_coolit',
        'New cook pending verification',
        `${newUser.name} uploaded ID & hygiene docs in ${newUser.city}.`,
        'admin'
      );
    }
    saveDb();
    broadcastUpdate();
    res.status(201).json({ user: sanitizeUser(newUser) });
  });

  app.post('/api/auth/forgot-password', (req, res) => {
    const { email } = req.body as { email?: string };
    const found = db.users.find(
      (u) => u.email.toLowerCase() === (email || '').trim().toLowerCase()
    );
    res.json({
      ok: true,
      message: found
        ? `Password reset link sent to ${found.email} (demo mode: password is "password123").`
        : 'If an account matches that email, a reset link has been sent.',
    });
  });

  app.patch('/api/users/:id', (req, res) => {
    const user = db.users.find((u) => u.id === req.params.id);
    if (!user) return res.status(404).json({ error: 'User not found' });
    const patch = req.body as Partial<User>;
    Object.assign(user, {
      ...(patch.name !== undefined ? { name: patch.name } : {}),
      ...(patch.phone !== undefined ? { phone: patch.phone } : {}),
      ...(patch.city !== undefined ? { city: patch.city } : {}),
      ...(patch.neighborhood !== undefined ? { neighborhood: patch.neighborhood } : {}),
      ...(patch.address !== undefined ? { address: patch.address } : {}),
      ...(patch.cuisines !== undefined ? { cuisines: patch.cuisines } : {}),
      ...(patch.diet !== undefined ? { diet: patch.diet } : {}),
      ...(patch.allergies !== undefined ? { allergies: patch.allergies } : {}),
      ...(patch.favoriteCookIds !== undefined ? { favoriteCookIds: patch.favoriteCookIds } : {}),
      ...(patch.blockedUserIds !== undefined ? { blockedUserIds: patch.blockedUserIds } : {}),
      ...(patch.bio !== undefined ? { bio: patch.bio } : {}),
      ...(patch.cookCuisines !== undefined ? { cookCuisines: patch.cookCuisines } : {}),
      ...(patch.signatureDishes !== undefined ? { signatureDishes: patch.signatureDishes } : {}),
      ...(patch.availabilitySlots !== undefined ? { availabilitySlots: patch.availabilitySlots } : {}),
      ...(patch.serviceAreaKm !== undefined ? { serviceAreaKm: patch.serviceAreaKm } : {}),
      ...(patch.idDocumentName !== undefined ? { idDocumentName: patch.idDocumentName } : {}),
      ...(patch.hygieneCertName !== undefined ? { hygieneCertName: patch.hygieneCertName } : {}),
      ...(patch.isOnline !== undefined ? { isOnline: patch.isOnline } : {}),
    });
    saveDb();
    broadcastUpdate();
    res.json({ user: sanitizeUser(user) });
  });

  app.delete('/api/users/:id', (req, res) => {
    const idx = db.users.findIndex((u) => u.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: 'User not found' });
    const uid = req.params.id;
    db.users.splice(idx, 1);
    db.requests = db.requests.filter((r) => r.customerId !== uid);
    db.offers = db.offers.filter((o) => o.cookId !== uid);
    db.notifications = db.notifications.filter((n) => n.userId !== uid);
    saveDb();
    broadcastUpdate();
    res.json({ ok: true });
  });

  app.post('/api/reports', (req, res) => {
    const { reporterId, targetUserId, reason } = req.body as {
      reporterId: string;
      targetUserId: string;
      reason: string;
    };
    db.reports.unshift({
      id: `rep_${Date.now()}`,
      reporterId,
      targetUserId,
      reason,
      createdAt: new Date().toISOString(),
    });
    const reporter = db.users.find((u) => u.id === reporterId);
    if (reporter && !reporter.blockedUserIds.includes(targetUserId)) {
      reporter.blockedUserIds.push(targetUserId);
    }
    addNotification(
      'admin_coolit',
      'User safety report submitted',
      `User ${reporterId} reported ${targetUserId}: ${reason}`,
      'admin'
    );
    saveDb();
    broadcastUpdate();
    res.status(201).json({ ok: true });
  });

  // Meal Requests
  app.post('/api/requests', (req, res) => {
    const body = req.body as Omit<MealRequest, 'id' | 'status' | 'declinedByCookIds' | 'createdAt' | 'expiresAt'>;
    const customer = db.users.find((u) => u.id === body.customerId);
    if (!customer) return res.status(404).json({ error: 'Customer not found' });

    const now = Date.now();
    const request: MealRequest = {
      ...body,
      id: `req_${now}`,
      customerName: customer.name,
      customerAvatar: customer.avatarUrl,
      city: customer.city,
      neighborhood: customer.neighborhood,
      lat: customer.lat,
      lng: customer.lng,
      exactAddress: customer.address || body.exactAddress,
      status: 'open',
      declinedByCookIds: [],
      createdAt: new Date(now).toISOString(),
      expiresAt: new Date(now + 4 * 60 * 60 * 1000).toISOString(),
    };
    db.requests.unshift(request);

    // Notify nearby online verified cooks
    db.users
      .filter(
        (u) =>
          u.role === 'cook' &&
          u.verificationStatus === 'verified' &&
          u.isOnline &&
          u.city === request.city
      )
      .forEach((cook) => {
        addNotification(
          cook.id,
          `New €${request.offeredPrice} request: ${request.dishName}`,
          `${request.portions} portions · ${request.neighborhood} · ${request.serviceType.replace(/_/g, ' ')}`,
          'offer'
        );
      });

    saveDb();
    broadcastUpdate();
    res.status(201).json({ request });
  });

  app.patch('/api/requests/:id/raise-price', (req, res) => {
    const request = db.requests.find((r) => r.id === req.params.id);
    if (!request) return res.status(404).json({ error: 'Request not found' });
    const { newPrice } = req.body as { newPrice: number };
    request.offeredPrice = Math.max(0, Number(newPrice));
    db.users
      .filter((u) => u.role === 'cook' && u.verificationStatus === 'verified' && u.isOnline)
      .forEach((cook) => {
        addNotification(
          cook.id,
          `Price raised to €${request.offeredPrice}`,
          `${request.dishName} in ${request.neighborhood}`,
          'offer'
        );
      });
    saveDb();
    broadcastUpdate();
    res.json({ request });
  });

  app.patch('/api/requests/:id/cancel', (req, res) => {
    const request = db.requests.find((r) => r.id === req.params.id);
    if (!request) return res.status(404).json({ error: 'Request not found' });
    request.status = 'cancelled';
    db.offers
      .filter((o) => o.requestId === request.id && o.status !== 'accepted')
      .forEach((o) => {
        o.status = 'closed';
      });
    saveDb();
    broadcastUpdate();
    res.json({ request });
  });

  app.post('/api/requests/:id/decline-cook', (req, res) => {
    const request = db.requests.find((r) => r.id === req.params.id);
    if (!request) return res.status(404).json({ error: 'Request not found' });
    const { cookId } = req.body as { cookId: string };
    if (!request.declinedByCookIds.includes(cookId)) {
      request.declinedByCookIds.push(cookId);
    }
    saveDb();
    broadcastUpdate();
    res.json({ ok: true });
  });

  // Offers & Real-time Negotiation
  app.post('/api/offers', (req, res) => {
    const body = req.body as {
      requestId: string;
      cookId: string;
      action: 'accept' | 'counter';
      cookingPrice: number;
      groceryCost: number;
      ingredientBreakdown: Offer['ingredientBreakdown'];
      menuDescription: string;
      readyTime: string;
      placeType: Offer['placeType'];
      message: string;
    };
    const request = db.requests.find((r) => r.id === body.requestId);
    const cook = db.users.find((u) => u.id === body.cookId);
    if (!request || !cook) return res.status(404).json({ error: 'Request or cook not found' });
    if (cook.verificationStatus !== 'verified') {
      return res.status(403).json({ error: 'Cook account must be verified by Admin before sending offers' });
    }
    if (request.status !== 'open') {
      return res.status(409).json({ error: 'This request is no longer open' });
    }

    const now = Date.now();
    const isCounter = body.action === 'counter';
    const offer: Offer = {
      id: `off_${now}`,
      requestId: request.id,
      cookId: cook.id,
      cookName: cook.name,
      cookAvatar: cook.avatarUrl,
      cookRating: cook.rating || 5,
      cookReviewCount: cook.reviewCount || 0,
      cookDistanceKm: haversineKm(request.lat, request.lng, cook.lat, cook.lng),
      cookNeighborhood: cook.neighborhood,
      status: isCounter ? 'countered_by_cook' : 'pending',
      cookingPrice: round2(body.cookingPrice),
      groceryCost: round2(body.groceryCost),
      ingredientBreakdown: body.ingredientBreakdown,
      menuDescription: body.menuDescription,
      readyTime: body.readyTime,
      placeType: body.placeType,
      message: body.message,
      counterRound: isCounter ? 1 : 0,
      lastActionBy: 'cook',
      history: [
        {
          round: isCounter ? 1 : 0,
          actor: 'cook',
          cookingPrice: round2(body.cookingPrice),
          groceryCost: round2(body.groceryCost),
          note: body.message || (isCounter ? 'Cook sent a counter-offer' : 'Cook accepted customer price'),
          at: new Date(now).toISOString(),
        },
      ],
      createdAt: new Date(now).toISOString(),
      expiresAt: new Date(now + 10 * 60 * 1000).toISOString(),
    };

    db.offers.unshift(offer);
    addNotification(
      request.customerId,
      `${cook.name} sent an offer (€${offer.cookingPrice})`,
      `${request.dishName} · Ready at ${offer.readyTime}`,
      'offer'
    );
    saveDb();
    broadcastUpdate();
    res.status(201).json({ offer });
  });

  app.patch('/api/offers/:id/respond', (req, res) => {
    expireStaleOffers();
    const offer = db.offers.find((o) => o.id === req.params.id);
    if (!offer) return res.status(404).json({ error: 'Offer not found' });
    if (offer.status === 'expired' || offer.status === 'closed' || offer.status === 'declined') {
      return res.status(409).json({ error: `Offer is already ${offer.status}` });
    }
    const request = db.requests.find((r) => r.id === offer.requestId);
    if (!request) return res.status(404).json({ error: 'Request not found' });

    const { actor, action, cookingPrice, groceryCost, note } = req.body as {
      actor: 'customer' | 'cook';
      action: 'accept' | 'counter' | 'decline';
      cookingPrice?: number;
      groceryCost?: number;
      note?: string;
    };

    if (action === 'decline') {
      offer.status = 'declined';
      offer.lastActionBy = actor;
      addNotification(
        actor === 'customer' ? offer.cookId : request.customerId,
        'Offer declined',
        `${request.dishName} offer was declined.`,
        'offer'
      );
      saveDb();
      broadcastUpdate();
      return res.json({ offer });
    }

    if (action === 'counter') {
      if (offer.counterRound >= 3) {
        return res.status(400).json({ error: 'Maximum 3 counter-offer rounds reached' });
      }
      offer.counterRound += 1;
      offer.cookingPrice = round2(cookingPrice ?? offer.cookingPrice);
      offer.groceryCost = round2(groceryCost ?? offer.groceryCost);
      offer.status = actor === 'customer' ? 'countered_by_customer' : 'countered_by_cook';
      offer.lastActionBy = actor;
      offer.expiresAt = new Date(Date.now() + 10 * 60 * 1000).toISOString();
      offer.history.push({
        round: offer.counterRound,
        actor,
        cookingPrice: offer.cookingPrice,
        groceryCost: offer.groceryCost,
        note: note || `Counter round ${offer.counterRound}/3`,
        at: new Date().toISOString(),
      });
      addNotification(
        actor === 'customer' ? offer.cookId : request.customerId,
        `Counter-offer #${offer.counterRound}/3 (€${offer.cookingPrice})`,
        `${request.dishName}: ${note || 'New terms proposed'}`,
        'offer'
      );
      saveDb();
      broadcastUpdate();
      return res.json({ offer });
    }

    // Accept offer -> close others, mark request matched, hold Stripe test payment, unlock address, create Order
    if (request.status !== 'open') {
      return res.status(409).json({ error: 'Request already matched' });
    }
    const cook = db.users.find((u) => u.id === offer.cookId);
    const customer = db.users.find((u) => u.id === request.customerId);
    if (!cook || !customer) return res.status(404).json({ error: 'Participants not found' });

    offer.status = 'accepted';
    offer.lastActionBy = actor;
    request.status = 'matched';

    db.offers
      .filter((o) => o.requestId === request.id && o.id !== offer.id)
      .forEach((other) => {
        if (other.status !== 'declined' && other.status !== 'expired') {
          other.status = 'closed';
        }
      });

    const commissionRate = db.config.commissionRate;
    const commissionAmount = round2(offer.cookingPrice * commissionRate);
    const serviceFee = offer.cookingPrice === 0 && offer.groceryCost === 0 ? 0 : db.config.serviceFeeEur;
    const totalPaid = round2(offer.cookingPrice + offer.groceryCost + serviceFee);
    const cookPayout = round2(offer.cookingPrice - commissionAmount + offer.groceryCost);
    const nowIso = new Date().toISOString();

    const order: Order = {
      id: `ord_${Date.now()}`,
      requestId: request.id,
      offerId: offer.id,
      customerId: customer.id,
      customerName: customer.name,
      customerAvatar: customer.avatarUrl,
      cookId: cook.id,
      cookName: cook.name,
      cookAvatar: cook.avatarUrl,
      city: request.city,
      dishName: request.dishName,
      cuisine: request.cuisine,
      photoUrl: request.photoUrl,
      serviceType: request.serviceType,
      placeType: offer.placeType,
      portions: request.portions,
      scheduledDate: request.scheduledDate,
      scheduledTime: offer.readyTime || request.scheduledTime,
      exactAddressUnlocked:
        offer.placeType === 'cook_home' || offer.placeType === 'pickup'
          ? cook.address
          : offer.placeType === 'video_call'
          ? 'https://meet.coolit.fr/live-kitchen-' + Date.now().toString().slice(-4)
          : customer.address,
      cookNeighborhood: cook.neighborhood,
      cookLat: cook.lat,
      cookLng: cook.lng,
      customerNeighborhood: customer.neighborhood,
      customerLat: customer.lat,
      customerLng: customer.lng,
      status: 'accepted',
      cookingPrice: offer.cookingPrice,
      groceryCost: offer.groceryCost,
      commissionRate,
      commissionAmount,
      serviceFee,
      totalPaid,
      cookPayout,
      stripePaymentIntentId: `pi_test_${Math.random().toString(36).slice(2, 10).toUpperCase()}`,
      paymentStatus: 'held',
      messages: [
        {
          id: `msg_${Date.now()}`,
          senderId: cook.id,
          senderName: cook.name,
          senderRole: 'cook',
          text: `Offer confirmed for ${request.dishName}! Exact address is now unlocked.`,
          createdAt: nowIso,
        },
      ],
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    db.orders.unshift(order);
    addNotification(
      cook.id,
      `Offer accepted! €${totalPaid.toFixed(2)} held in escrow`,
      `${customer.name} confirmed ${request.dishName}. Exact address unlocked.`,
      'payment'
    );
    addNotification(
      customer.id,
      `Payment authorized (€${totalPaid.toFixed(2)})`,
      `Funds are safely held in Stripe test mode until you confirm delivery.`,
      'payment'
    );

    saveDb();
    broadcastUpdate();
    res.json({ offer, order });
  });

  // Orders Lifecycle
  app.patch('/api/orders/:id/status', (req, res) => {
    const order = db.orders.find((o) => o.id === req.params.id);
    if (!order) return res.status(404).json({ error: 'Order not found' });
    const { status } = req.body as { status: OrderStatus };
    order.status = status;
    order.updatedAt = new Date().toISOString();

    if (status === 'completed') {
      order.paymentStatus = 'released';
      const cook = db.users.find((u) => u.id === order.cookId);
      const customer = db.users.find((u) => u.id === order.customerId);
      if (cook) cook.completedOrders += 1;
      if (customer) customer.completedOrders += 1;
      addNotification(
        order.cookId,
        `€${order.cookPayout.toFixed(2)} released to your payout`,
        `${order.customerName} confirmed ${order.dishName}.`,
        'payment'
      );
    } else {
      addNotification(
        order.customerId,
        `Order update: ${status.toUpperCase()}`,
        `${order.cookName} updated ${order.dishName} to ${status}.`,
        'order'
      );
    }
    saveDb();
    broadcastUpdate();
    res.json({ order });
  });

  app.post('/api/orders/:id/receipt', (req, res) => {
    const order = db.orders.find((o) => o.id === req.params.id);
    if (!order) return res.status(404).json({ error: 'Order not found' });
    const { receiptPhotoUrl, receiptAmount } = req.body as {
      receiptPhotoUrl: string;
      receiptAmount: number;
    };
    order.receiptPhotoUrl = receiptPhotoUrl;
    order.receiptAmount = round2(receiptAmount);
    order.receiptUploadedAt = new Date().toISOString();
    order.updatedAt = new Date().toISOString();
    addNotification(
      order.customerId,
      'Grocery receipt uploaded',
      `${order.cookName} uploaded a €${order.receiptAmount.toFixed(2)} grocery receipt.`,
      'order'
    );
    saveDb();
    broadcastUpdate();
    res.json({ order });
  });

  app.post('/api/orders/:id/price-change', (req, res) => {
    const order = db.orders.find((o) => o.id === req.params.id);
    if (!order) return res.status(404).json({ error: 'Order not found' });
    const { proposedCookingPrice, proposedGroceryCost, reason } = req.body as {
      proposedCookingPrice: number;
      proposedGroceryCost: number;
      reason: string;
    };
    order.pendingPriceChange = {
      id: `pch_${Date.now()}`,
      proposedCookingPrice: round2(proposedCookingPrice),
      proposedGroceryCost: round2(proposedGroceryCost),
      reason,
      status: 'pending',
      createdAt: new Date().toISOString(),
    };
    order.updatedAt = new Date().toISOString();
    addNotification(
      order.customerId,
      'Approval needed: price/ingredient change',
      `${order.cookName} proposed updating total: ${reason}`,
      'order'
    );
    saveDb();
    broadcastUpdate();
    res.json({ order });
  });

  app.patch('/api/orders/:id/price-change', (req, res) => {
    const order = db.orders.find((o) => o.id === req.params.id);
    if (!order || !order.pendingPriceChange) {
      return res.status(404).json({ error: 'No pending price change found' });
    }
    const { approve } = req.body as { approve: boolean };
    order.pendingPriceChange.status = approve ? 'approved' : 'declined';
    if (approve) {
      order.cookingPrice = order.pendingPriceChange.proposedCookingPrice;
      order.groceryCost = order.pendingPriceChange.proposedGroceryCost;
      order.commissionAmount = round2(order.cookingPrice * order.commissionRate);
      order.totalPaid = round2(order.cookingPrice + order.groceryCost + order.serviceFee);
      order.cookPayout = round2(order.cookingPrice - order.commissionAmount + order.groceryCost);
    }
    order.updatedAt = new Date().toISOString();
    addNotification(
      order.cookId,
      `Price change ${approve ? 'approved' : 'declined'}`,
      `${order.customerName} ${approve ? 'approved' : 'declined'} the ingredient/price update.`,
      'payment'
    );
    saveDb();
    broadcastUpdate();
    res.json({ order });
  });

  app.post('/api/orders/:id/messages', (req, res) => {
    const order = db.orders.find((o) => o.id === req.params.id);
    if (!order) return res.status(404).json({ error: 'Order not found' });
    const { senderId, text, photoUrl } = req.body as {
      senderId: string;
      text: string;
      photoUrl?: string;
    };
    const sender = db.users.find((u) => u.id === senderId);
    if (!sender) return res.status(404).json({ error: 'Sender not found' });

    const msg = {
      id: `msg_${Date.now()}`,
      senderId: sender.id,
      senderName: sender.name,
      senderRole: (sender.role === 'cook' ? 'cook' : 'customer') as 'customer' | 'cook',
      text,
      photoUrl,
      createdAt: new Date().toISOString(),
    };
    order.messages.push(msg);
    order.updatedAt = new Date().toISOString();

    const recipientId = sender.id === order.customerId ? order.cookId : order.customerId;
    addNotification(recipientId, `Message from ${sender.name}`, text || 'Sent a photo', 'chat');
    saveDb();
    broadcastUpdate();
    res.status(201).json({ message: msg, order });
  });

  app.post('/api/orders/:id/cancel', (req, res) => {
    const order = db.orders.find((o) => o.id === req.params.id);
    if (!order) return res.status(404).json({ error: 'Order not found' });
    const { actor, reason } = req.body as { actor: 'customer' | 'cook'; reason: string };

    order.cancelledBy = actor;
    order.cancellationReason = reason;
    order.status = 'cancelled';
    // Cancellation rule: Full refund if cook cancels or customer cancels in 'accepted'; partial refund if already shopping/cooking
    if (actor === 'cook' || order.status === 'cancelled') {
      order.paymentStatus =
        actor === 'customer' && (order.receiptAmount || 0) > 0 ? 'partial_refund' : 'refunded';
    }
    order.updatedAt = new Date().toISOString();
    addNotification(
      actor === 'customer' ? order.cookId : order.customerId,
      'Order cancelled',
      `${order.dishName} was cancelled (${order.paymentStatus.replace('_', ' ')}).`,
      'payment'
    );
    saveDb();
    broadcastUpdate();
    res.json({ order });
  });

  app.post('/api/orders/:id/dispute', (req, res) => {
    const order = db.orders.find((o) => o.id === req.params.id);
    if (!order) return res.status(404).json({ error: 'Order not found' });
    const { openedBy, reason, details } = req.body as {
      openedBy: 'customer' | 'cook';
      reason: string;
      details: string;
    };
    order.status = 'disputed';
    order.dispute = {
      openedBy,
      reason,
      details,
      status: 'open',
      createdAt: new Date().toISOString(),
    };
    order.updatedAt = new Date().toISOString();
    addNotification(
      'admin_coolit',
      `Dispute opened on ${order.dishName}`,
      `${openedBy} reported: ${reason}`,
      'admin'
    );
    saveDb();
    broadcastUpdate();
    res.json({ order });
  });

  app.post('/api/orders/:id/review', (req, res) => {
    const order = db.orders.find((o) => o.id === req.params.id);
    if (!order) return res.status(404).json({ error: 'Order not found' });
    const { raterRole, stars, comment } = req.body as {
      raterRole: 'customer' | 'cook';
      stars: number;
      comment: string;
    };
    const ratingObj = { stars, comment, createdAt: new Date().toISOString() };
    if (raterRole === 'customer') {
      order.customerRating = ratingObj;
      const cook = db.users.find((u) => u.id === order.cookId);
      if (cook) {
        const total = cook.rating * cook.reviewCount + stars;
        cook.reviewCount += 1;
        cook.rating = round2(total / cook.reviewCount);
      }
    } else {
      order.cookRating = ratingObj;
      const cust = db.users.find((u) => u.id === order.customerId);
      if (cust) {
        const total = cust.rating * cust.reviewCount + stars;
        cust.reviewCount += 1;
        cust.rating = round2(total / cust.reviewCount);
      }
    }
    order.updatedAt = new Date().toISOString();
    saveDb();
    broadcastUpdate();
    res.json({ order });
  });

  app.post('/api/notifications/read', (req, res) => {
    const { userId } = req.body as { userId: string };
    db.notifications
      .filter((n) => n.userId === userId)
      .forEach((n) => {
        n.read = true;
      });
    saveDb();
    res.json({ ok: true });
  });

  // Admin endpoints
  app.patch('/api/admin/cooks/:id/verify', (req, res) => {
    const cook = db.users.find((u) => u.id === req.params.id && u.role === 'cook');
    if (!cook) return res.status(404).json({ error: 'Cook not found' });
    const { verificationStatus } = req.body as {
      verificationStatus: 'verified' | 'rejected' | 'pending';
    };
    cook.verificationStatus = verificationStatus;
    if (verificationStatus === 'verified') {
      cook.isOnline = true;
      addNotification(
        cook.id,
        'You are now Verified on COOLIT!',
        'Your ID & hygiene documents were approved. You can now go Online and send offers.',
        'admin'
      );
    }
    saveDb();
    broadcastUpdate();
    res.json({ user: sanitizeUser(cook) });
  });

  app.patch('/api/admin/users/:id/status', (req, res) => {
    const user = db.users.find((u) => u.id === req.params.id);
    if (!user) return res.status(404).json({ error: 'User not found' });
    const { status } = req.body as { status: 'active' | 'suspended' };
    user.status = status;
    saveDb();
    broadcastUpdate();
    res.json({ user: sanitizeUser(user) });
  });

  app.patch('/api/admin/config', (req, res) => {
    const { commissionRate, serviceFeeEur } = req.body as {
      commissionRate: number;
      serviceFeeEur: number;
    };
    db.config.commissionRate = Math.max(0, Math.min(0.4, Number(commissionRate)));
    db.config.serviceFeeEur = Math.max(0, Math.min(5, Number(serviceFeeEur)));
    saveDb();
    broadcastUpdate();
    res.json({ config: db.config });
  });

  app.patch('/api/admin/disputes/:orderId/resolve', (req, res) => {
    const order = db.orders.find((o) => o.id === req.params.orderId);
    if (!order || !order.dispute) return res.status(404).json({ error: 'Dispute not found' });
    const { resolution, paymentStatus } = req.body as {
      resolution: string;
      paymentStatus: 'refunded' | 'partial_refund' | 'released';
    };
    order.dispute.status = 'resolved';
    order.dispute.resolution = resolution;
    order.paymentStatus = paymentStatus;
    order.status = paymentStatus === 'released' ? 'completed' : 'cancelled';
    order.updatedAt = new Date().toISOString();
    addNotification(order.customerId, 'Dispute resolved', resolution, 'admin');
    addNotification(order.cookId, 'Dispute resolved', resolution, 'admin');
    saveDb();
    broadcastUpdate();
    res.json({ order });
  });

  app.post('/api/reset-demo', (_req, res) => {
    db = createSeedDatabase();
    saveDb();
    broadcastUpdate();
    res.json({ ok: true });
  });

  // Vite middleware in dev / static files in prod
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, 'dist')));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(__dirname, 'dist', 'index.html'));
    });
  }

  const PORT = 3000;
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`COOLIT server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();

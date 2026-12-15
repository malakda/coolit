export type UserRole = 'customer' | 'cook' | 'admin';

export type ServiceType = 'cook_for_me' | 'cook_with_me' | 'recipe_tips';

export type IngredientMode = 'have_all' | 'have_some' | 'cook_buys_all';

export type PlaceType =
  | 'pickup'
  | 'delivery'
  | 'customer_home'
  | 'cook_home'
  | 'video_call';

export type CookVerificationStatus = 'pending' | 'verified' | 'rejected';

export type OfferStatus =
  | 'pending'
  | 'countered_by_customer'
  | 'countered_by_cook'
  | 'accepted'
  | 'declined'
  | 'expired'
  | 'closed';

export type OrderStatus =
  | 'accepted'
  | 'shopping'
  | 'cooking'
  | 'ready'
  | 'delivered'
  | 'completed'
  | 'cancelled'
  | 'disputed';

export interface SignatureDish {
  id: string;
  name: string;
  cuisine: string;
  photoUrl: string;
  typicalPrice: number;
  description: string;
}

export interface User {
  id: string;
  role: UserRole;
  email: string;
  password: string;
  name: string;
  phone: string;
  city: 'Paris' | 'Lyon' | 'Marseille';
  neighborhood: string;
  lat: number;
  lng: number;
  avatarUrl: string;
  gdprConsentAt: string;
  status: 'active' | 'suspended';
  blockedUserIds: string[];
  // Customer fields
  cuisines: string[];
  diet: string[];
  allergies: string[];
  address: string;
  favoriteCookIds: string[];
  // Cook fields
  bio: string;
  cookCuisines: string[];
  signatureDishes: SignatureDish[];
  availabilitySlots: string[];
  serviceAreaKm: number;
  verificationStatus: CookVerificationStatus;
  idDocumentName?: string;
  hygieneCertName?: string;
  isOnline: boolean;
  rating: number;
  reviewCount: number;
  completedOrders: number;
}

export interface MealRequest {
  id: string;
  customerId: string;
  customerName: string;
  customerAvatar: string;
  city: 'Paris' | 'Lyon' | 'Marseille';
  neighborhood: string;
  lat: number;
  lng: number;
  exactAddress: string;
  dishName: string;
  cuisine: string;
  photoUrl: string;
  notes: string;
  serviceType: ServiceType;
  ingredientMode: IngredientMode;
  ingredientsHave: string[];
  ingredientsMissing: string[];
  maxGroceryBudget: number;
  portions: number;
  allergies: string[];
  diet: string[];
  scheduledDate: string;
  scheduledTime: string;
  placeType: PlaceType;
  recommendedMin: number;
  recommendedMax: number;
  offeredPrice: number;
  status: 'open' | 'matched' | 'cancelled' | 'expired';
  declinedByCookIds: string[];
  createdAt: string;
  expiresAt: string;
}

export interface IngredientProviderItem {
  item: string;
  provider: 'cook' | 'customer';
}

export interface OfferRoundHistory {
  round: number;
  actor: 'cook' | 'customer';
  cookingPrice: number;
  groceryCost: number;
  note: string;
  at: string;
}

export interface Offer {
  id: string;
  requestId: string;
  cookId: string;
  cookName: string;
  cookAvatar: string;
  cookRating: number;
  cookReviewCount: number;
  cookDistanceKm: number;
  cookNeighborhood: string;
  status: OfferStatus;
  cookingPrice: number;
  groceryCost: number;
  ingredientBreakdown: IngredientProviderItem[];
  menuDescription: string;
  readyTime: string;
  placeType: PlaceType;
  message: string;
  counterRound: number;
  lastActionBy: 'cook' | 'customer';
  history: OfferRoundHistory[];
  createdAt: string;
  expiresAt: string;
}

export interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  senderRole: 'customer' | 'cook';
  text: string;
  photoUrl?: string;
  createdAt: string;
}

export interface PriceChangeRequest {
  id: string;
  proposedCookingPrice: number;
  proposedGroceryCost: number;
  reason: string;
  status: 'pending' | 'approved' | 'declined';
  createdAt: string;
}

export interface OrderRating {
  stars: number;
  comment: string;
  createdAt: string;
}

export interface OrderDispute {
  reason: string;
  details: string;
  openedBy: 'customer' | 'cook';
  status: 'open' | 'resolved';
  resolution?: string;
  createdAt: string;
}

export interface Order {
  id: string;
  requestId: string;
  offerId: string;
  customerId: string;
  customerName: string;
  customerAvatar: string;
  cookId: string;
  cookName: string;
  cookAvatar: string;
  city: 'Paris' | 'Lyon' | 'Marseille';
  dishName: string;
  cuisine: string;
  photoUrl: string;
  serviceType: ServiceType;
  placeType: PlaceType;
  portions: number;
  scheduledDate: string;
  scheduledTime: string;
  exactAddressUnlocked: string;
  cookNeighborhood: string;
  cookLat: number;
  cookLng: number;
  customerNeighborhood: string;
  customerLat: number;
  customerLng: number;
  status: OrderStatus;
  cookingPrice: number;
  groceryCost: number;
  commissionRate: number;
  commissionAmount: number;
  serviceFee: number;
  totalPaid: number;
  cookPayout: number;
  stripePaymentIntentId: string;
  paymentStatus: 'held' | 'released' | 'refunded' | 'partial_refund';
  receiptPhotoUrl?: string;
  receiptAmount?: number;
  receiptUploadedAt?: string;
  pendingPriceChange?: PriceChangeRequest;
  messages: ChatMessage[];
  customerRating?: OrderRating;
  cookRating?: OrderRating;
  dispute?: OrderDispute;
  cancelledBy?: 'customer' | 'cook';
  cancellationReason?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AppNotification {
  id: string;
  userId: string;
  title: string;
  body: string;
  type: 'offer' | 'order' | 'chat' | 'admin' | 'payment';
  read: boolean;
  createdAt: string;
}

export interface PlatformConfig {
  commissionRate: number;
  serviceFeeEur: number;
}

export interface ReportRecord {
  id: string;
  reporterId: string;
  targetUserId: string;
  reason: string;
  createdAt: string;
}

export interface DatabaseState {
  users: User[];
  requests: MealRequest[];
  offers: Offer[];
  orders: Order[];
  notifications: AppNotification[];
  reports: ReportRecord[];
  config: PlatformConfig;
}

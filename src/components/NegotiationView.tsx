import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Clock,
  CreditCard,
  Lock,
  MessageSquare,
  ShieldCheck,
  SlidersHorizontal,
  Star,
  TrendingUp,
  X,
} from 'lucide-react';
import { PLACE_LABELS, copy, type Lang } from '../i18n';
import type { MealRequest, Offer, PlatformConfig, User } from '../types';

interface NegotiationViewProps {
  lang: Lang;
  viewer: User;
  requests: MealRequest[];
  offers: Offer[];
  users: User[];
  config: PlatformConfig;
  onRefresh: () => void;
  onViewCook: (cook: User) => void;
  onOpenWizard: () => void;
  onOrderCreated: () => void;
}

type SortKey = 'price' | 'rating' | 'distance' | 'time';

function formatCountdown(expiresAt: string, nowMs: number): string {
  const diff = Math.max(0, new Date(expiresAt).getTime() - nowMs);
  const mins = Math.floor(diff / 60000);
  const secs = Math.floor((diff % 60000) / 1000);
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export const NegotiationView: React.FC<NegotiationViewProps> = ({
  lang,
  viewer,
  requests,
  offers,
  users,
  config,
  onRefresh,
  onViewCook,
  onOpenWizard,
  onOrderCreated,
}) => {
  const t = copy[lang];
  const [sortBy, setSortBy] = useState<SortKey>('price');
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [counterOfferTarget, setCounterOfferTarget] = useState<Offer | null>(null);
  const [counterCooking, setCounterCooking] = useState(28);
  const [counterGrocery, setCounterGrocery] = useState(14);
  const [counterNote, setCounterNote] = useState('');
  const [checkoutOffer, setCheckoutOffer] = useState<Offer | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const id = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const myOpenRequests = useMemo(
    () => requests.filter((r) => r.customerId === viewer.id && r.status === 'open'),
    [requests, viewer.id]
  );

  const handleRaisePrice = async (req: MealRequest, delta: number) => {
    setBusyId(req.id);
    try {
      await fetch(`/api/requests/${req.id}/raise-price`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ newPrice: req.offeredPrice + delta }),
      });
      onRefresh();
    } finally {
      setBusyId(null);
    }
  };

  const handleCancelRequest = async (reqId: string) => {
    setBusyId(reqId);
    try {
      await fetch(`/api/requests/${reqId}/cancel`, { method: 'PATCH' });
      onRefresh();
    } finally {
      setBusyId(null);
    }
  };

  const handleOfferAction = async (
    offer: Offer,
    action: 'accept' | 'counter' | 'decline',
    payload?: { cookingPrice?: number; groceryCost?: number; note?: string }
  ) => {
    setBusyId(offer.id);
    setError('');
    try {
      const res = await fetch(`/api/offers/${offer.id}/respond`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          actor: 'customer',
          action,
          ...payload,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Action failed');
      setCounterOfferTarget(null);
      setCheckoutOffer(null);
      onRefresh();
      if (action === 'accept') {
        onOrderCreated();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to process offer');
    } finally {
      setBusyId(null);
    }
  };

  if (myOpenRequests.length === 0) {
    return (
      <div className="p-6 max-w-xl mx-auto text-center space-y-4 py-16">
        <div className="w-14 h-14 rounded-2xl bg-[#F3F1ED] mx-auto flex items-center justify-center text-[#E85D2C]">
          <SlidersHorizontal className="w-6 h-6" />
        </div>
        <h2 className="font-display text-2xl font-bold text-[#161514]">
          {lang === 'fr' ? 'Aucune demande ouverte' : 'No open dish requests'}
        </h2>
        <p className="text-sm text-[#161514]/65">
          {lang === 'fr'
            ? 'Publiez votre plat souhaité et votre prix pour recevoir des offres en direct des cuisiniers voisins.'
            : 'Post a cultural dish and name your price to receive real-time offers from nearby verified cooks.'}
        </p>
        <button
          type="button"
          onClick={onOpenWizard}
          className="px-6 py-3 rounded-xl bg-[#E85D2C] text-white text-sm font-semibold shadow-sm"
        >
          {t.postRequest}
        </button>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 max-w-4xl mx-auto space-y-6 pb-24">
      {error && (
        <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
          {error}
        </div>
      )}

      {/* Sort Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#161514]">
            {lang === 'fr' ? 'Négociation en direct' : 'Live Offers & Negotiation'}
          </h2>
          <p className="text-xs text-[#161514]/60">
            {lang === 'fr'
              ? 'Max 3 tours de contre-offre · Expiration automatique après 10 min'
              : 'Max 3 counter rounds · Offers expire automatically after 10 min'}
          </p>
        </div>
        <div className="flex items-center gap-1 p-1 bg-[#F3F1ED] rounded-xl">
          {(
            [
              { id: 'price', en: 'Price', fr: 'Prix' },
              { id: 'rating', en: 'Rating', fr: 'Note' },
              { id: 'distance', en: 'Distance', fr: 'Distance' },
              { id: 'time', en: 'Time', fr: 'Heure' },
            ] as { id: SortKey; en: string; fr: string }[]
          ).map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setSortBy(s.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                sortBy === s.id ? 'bg-white text-[#161514] shadow-sm' : 'text-[#161514]/60'
              }`}
            >
              {lang === 'fr' ? s.fr : s.en}
            </button>
          ))}
        </div>
      </div>

      {myOpenRequests.map((req) => {
        const reqOffers = offers
          .filter((o) => o.requestId === req.id && o.status !== 'closed' && o.status !== 'declined')
          .sort((a, b) => {
            if (sortBy === 'price') return a.cookingPrice + a.groceryCost - (b.cookingPrice + b.groceryCost);
            if (sortBy === 'rating') return b.cookRating - a.cookRating;
            if (sortBy === 'distance') return a.cookDistanceKm - b.cookDistanceKm;
            return a.readyTime.localeCompare(b.readyTime);
          });

        return (
          <section key={req.id} className="space-y-4">
            {/* Active Request Summary Card */}
            <div className="p-4 rounded-2xl bg-[#161514] text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <img
                  src={req.photoUrl}
                  alt={req.dishName}
                  className="w-16 h-16 rounded-xl object-cover shrink-0"
                />
                <div>
                  <p className="text-[11px] text-[#F4A236] font-medium">
                    {req.cuisine} · {req.portions} portions · {req.scheduledTime}
                  </p>
                  <h3 className="font-display text-lg font-bold">{req.dishName}</h3>
                  <p className="text-xs text-white/70">
                    {lang === 'fr' ? 'Votre offre cuisine :' : 'Your cooking offer:'}{' '}
                    <span className="font-mono font-bold text-white tabular-nums">€{req.offeredPrice}</span>
                    {req.maxGroceryBudget > 0 && (
                      <span className="ml-2 text-white/60">
                        · {lang === 'fr' ? 'Courses max' : 'Max groceries'} €{req.maxGroceryBudget}
                      </span>
                    )}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={busyId === req.id}
                  onClick={() => handleRaisePrice(req, 3)}
                  className="px-3.5 py-2.5 rounded-xl bg-[#E85D2C] hover:bg-[#D64E1F] text-white text-xs font-semibold flex items-center gap-1.5 transition"
                >
                  <TrendingUp className="w-3.5 h-3.5" />
                  {t.raisePrice} (+€3)
                </button>
                <button
                  type="button"
                  disabled={busyId === req.id}
                  onClick={() => handleCancelRequest(req.id)}
                  className="px-3 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-medium text-white/85"
                >
                  {lang === 'fr' ? 'Annuler' : 'Cancel'}
                </button>
              </div>
            </div>

            {/* Incoming Offers List */}
            {reqOffers.length === 0 ? (
              <div className="p-6 rounded-2xl bg-white border border-[#161514]/10 text-center space-y-2">
                <p className="text-sm font-semibold text-[#161514]">
                  {lang === 'fr'
                    ? 'En attente des cuisiniers à proximité...'
                    : 'Waiting for nearby verified cooks to respond...'}
                </p>
                <p className="text-xs text-[#161514]/60">
                  {lang === 'fr'
                    ? 'Astuce : augmentez votre prix de +€3 pour attirer plus vite un chef ou connectez-vous en compte Chef pour répondre.'
                    : 'Tip: Raise your price by +€3 or switch to a Cook demo account to send a live offer.'}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4">
                {reqOffers.map((offer) => {
                  const cook = users.find((u) => u.id === offer.cookId);
                  const isExpired = offer.status === 'expired' || new Date(offer.expiresAt).getTime() <= nowMs;
                  const awaitingCook = offer.lastActionBy === 'customer' && offer.status === 'countered_by_customer';
                  const total = offer.cookingPrice + offer.groceryCost;

                  return (
                    <div
                      key={offer.id}
                      className={`p-5 rounded-2xl bg-white border transition space-y-4 ${
                        isExpired ? 'opacity-60 border-[#161514]/10' : 'border-[#161514]/12 shadow-sm'
                      }`}
                    >
                      {/* Cook Header + Price */}
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <button
                          type="button"
                          onClick={() => cook && onViewCook(cook)}
                          className="flex items-center gap-3 text-left group"
                        >
                          <img
                            src={offer.cookAvatar}
                            alt={offer.cookName}
                            className="w-12 h-12 rounded-2xl object-cover"
                          />
                          <div>
                            <div className="flex items-center gap-1.5">
                              <span className="font-display text-base font-bold text-[#161514] group-hover:text-[#E85D2C] transition">
                                {offer.cookName}
                              </span>
                              <ShieldCheck className="w-4 h-4 text-[#E85D2C]" />
                              <ArrowUpRight className="w-3.5 h-3.5 text-[#161514]/40" />
                            </div>
                            <p className="text-xs text-[#161514]/60 tabular-nums">
                              ★ {offer.cookRating.toFixed(2)} ({offer.cookReviewCount}) · {offer.cookDistanceKm} km ·{' '}
                              {offer.cookNeighborhood}
                            </p>
                          </div>
                        </button>

                        <div className="text-right">
                          <p className="font-display text-2xl font-bold text-[#161514] tabular-nums">
                            €{total.toFixed(2)}
                          </p>
                          <p className="text-[11px] text-[#161514]/60 tabular-nums">
                            €{offer.cookingPrice} {lang === 'fr' ? 'cuisine' : 'cooking'} + €{offer.groceryCost}{' '}
                            {lang === 'fr' ? 'courses' : 'groceries'}
                          </p>
                        </div>
                      </div>

                      {/* Timer & Round Metadata */}
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#161514]/70 border-y border-[#161514]/8 py-2.5">
                        <div className="flex items-center gap-3">
                          <span className="flex items-center gap-1 font-mono font-semibold text-[#E85D2C] tabular-nums">
                            <Clock className="w-3.5 h-3.5" />
                            {isExpired ? 'Expired' : formatCountdown(offer.expiresAt, nowMs)}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>
                            {lang === 'fr' ? 'Prêt à' : 'Ready'} {offer.readyTime}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>
                            {lang === 'fr'
                              ? PLACE_LABELS[offer.placeType].fr
                              : PLACE_LABELS[offer.placeType].en}
                          </span>
                        </div>
                        <span className="font-mono text-[11px] font-semibold text-[#161514]/65 tabular-nums">
                          {lang === 'fr' ? `Tour ${offer.counterRound}/3` : `Round ${offer.counterRound}/3`}
                        </span>
                      </div>

                      {/* Menu & Message */}
                      <div className="space-y-2">
                        <p className="text-sm text-[#161514]/85 font-medium">{offer.menuDescription}</p>
                        {offer.message && (
                          <div className="p-3 rounded-xl bg-[#F3F1ED] text-xs text-[#161514]/80 flex items-start gap-2">
                            <MessageSquare className="w-3.5 h-3.5 text-[#E85D2C] shrink-0 mt-0.5" />
                            <span>“{offer.message}”</span>
                          </div>
                        )}
                      </div>

                      {/* Ingredient Ownership Breakdown */}
                      <div className="space-y-1.5">
                        <p className="text-[11px] font-bold text-[#161514]/55">
                          {lang === 'fr' ? 'Répartition des ingrédients' : 'Ingredient responsibility'}
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                          {offer.ingredientBreakdown.map((ing, idx) => (
                            <div
                              key={idx}
                              className="flex items-center justify-between px-3 py-1.5 rounded-lg bg-[#FAFAF8] border border-[#161514]/8 text-xs"
                            >
                              <span className="truncate pr-2">{ing.item}</span>
                              <span
                                className={`text-[11px] font-semibold shrink-0 ${
                                  ing.provider === 'cook' ? 'text-[#E85D2C]' : 'text-[#161514]/60'
                                }`}
                              >
                                {ing.provider === 'cook'
                                  ? lang === 'fr'
                                    ? 'Chef'
                                    : 'Cook buys'
                                  : lang === 'fr'
                                  ? 'Vous'
                                  : 'You have'}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Action Buttons */}
                      {!isExpired && (
                        <div className="flex flex-wrap items-center gap-2 pt-1">
                          {awaitingCook ? (
                            <p className="text-xs font-medium text-[#E85D2C] flex-1">
                              {lang === 'fr'
                                ? 'Contre-offre envoyée — en attente de la réponse du cuisinier.'
                                : 'Counter-offer sent — awaiting cook’s response.'}
                            </p>
                          ) : (
                            <button
                              type="button"
                              disabled={busyId === offer.id}
                              onClick={() => setCheckoutOffer(offer)}
                              className="flex-1 min-w-[140px] h-11 rounded-xl bg-[#E85D2C] hover:bg-[#D64E1F] text-white text-xs font-semibold transition"
                            >
                              {t.accept} (€{total.toFixed(2)})
                            </button>
                          )}
                          {!awaitingCook && offer.counterRound < 3 && (
                            <button
                              type="button"
                              disabled={busyId === offer.id}
                              onClick={() => {
                                setCounterOfferTarget(offer);
                                setCounterCooking(Math.max(0, offer.cookingPrice - 2));
                                setCounterGrocery(offer.groceryCost);
                                setCounterNote('');
                              }}
                              className="h-11 px-4 rounded-xl bg-[#161514] text-white text-xs font-semibold"
                            >
                              {t.counter} ({offer.counterRound}/3)
                            </button>
                          )}
                          <button
                            type="button"
                            disabled={busyId === offer.id}
                            onClick={() => handleOfferAction(offer, 'decline')}
                            className="h-11 px-4 rounded-xl border border-[#161514]/15 text-xs font-medium text-[#161514]/75 hover:bg-[#F3F1ED]"
                          >
                            {t.decline}
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        );
      })}

      {/* Counter-Offer Modal */}
      {counterOfferTarget && (
        <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-sm flex items-end sm:items-center justify-center sm:p-4">
          <div className="bg-white w-full sm:max-w-md sm:rounded-3xl rounded-t-3xl p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold">
                {lang === 'fr'
                  ? `Contre-offre (${counterOfferTarget.counterRound + 1}/3)`
                  : `Counter-offer (Round ${counterOfferTarget.counterRound + 1}/3)`}
              </h3>
              <button
                type="button"
                onClick={() => setCounterOfferTarget(null)}
                className="w-9 h-9 rounded-lg hover:bg-[#F3F1ED] flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#161514]/70 mb-1">
                  {lang === 'fr' ? 'Prix cuisine (€)' : 'Cooking price (€)'}
                </label>
                <input
                  type="number"
                  min={0}
                  step={1}
                  value={counterCooking}
                  onChange={(e) => setCounterCooking(Number(e.target.value))}
                  className="w-full h-11 px-3 rounded-xl border border-[#161514]/15 text-sm font-mono tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#161514]/70 mb-1">
                  {lang === 'fr' ? 'Courses (€)' : 'Groceries (€)'}
                </label>
                <input
                  type="number"
                  min={0}
                  step={0.5}
                  value={counterGrocery}
                  onChange={(e) => setCounterGrocery(Number(e.target.value))}
                  className="w-full h-11 px-3 rounded-xl border border-[#161514]/15 text-sm font-mono tabular-nums"
                />
              </div>
            </div>
            <textarea
              rows={2}
              value={counterNote}
              onChange={(e) => setCounterNote(e.target.value)}
              placeholder={lang === 'fr' ? 'Ex : Je peux récupérer à 19h30...' : 'e.g., Happy to pick up at 19:30 for €28'}
              className="w-full p-3 rounded-xl border border-[#161514]/15 text-xs"
            />
            <button
              type="button"
              disabled={busyId === counterOfferTarget.id}
              onClick={() =>
                handleOfferAction(counterOfferTarget, 'counter', {
                  cookingPrice: counterCooking,
                  groceryCost: counterGrocery,
                  note: counterNote,
                })
              }
              className="w-full h-12 rounded-xl bg-[#161514] text-white text-sm font-semibold"
            >
              {lang === 'fr' ? 'Envoyer la contre-offre' : 'Send counter-offer'}
            </button>
          </div>
        </div>
      )}

      {/* Stripe Test Mode Escrow Checkout Modal */}
      {checkoutOffer && (
        <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-sm flex items-end sm:items-center justify-center sm:p-4">
          <div className="bg-white w-full sm:max-w-md sm:rounded-3xl rounded-t-3xl p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-[#E85D2C]" />
                <h3 className="font-display text-lg font-bold">
                  {lang === 'fr' ? 'Paiement sécurisé Stripe (Test)' : 'Stripe Escrow Hold (Test Mode)'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setCheckoutOffer(null)}
                className="w-9 h-9 rounded-lg hover:bg-[#F3F1ED] flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 rounded-2xl bg-[#FAFAF8] border border-[#161514]/10 space-y-2 text-xs">
              <div className="flex justify-between">
                <span>{lang === 'fr' ? 'Cuisine (fait maison)' : 'Cooking fee'}</span>
                <span className="font-mono tabular-nums">€{checkoutOffer.cookingPrice.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>{lang === 'fr' ? 'Courses (0% commission)' : 'Groceries (0% commission)'}</span>
                <span className="font-mono tabular-nums">€{checkoutOffer.groceryCost.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>{lang === 'fr' ? 'Frais de service COOLIT' : 'COOLIT service fee'}</span>
                <span className="font-mono tabular-nums">
                  €{(checkoutOffer.cookingPrice === 0 && checkoutOffer.groceryCost === 0 ? 0 : config.serviceFeeEur).toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between pt-2 border-t border-[#161514]/10 text-sm font-bold">
                <span>Total</span>
                <span className="font-mono text-[#E85D2C] tabular-nums">
                  €
                  {(
                    checkoutOffer.cookingPrice +
                    checkoutOffer.groceryCost +
                    (checkoutOffer.cookingPrice === 0 && checkoutOffer.groceryCost === 0 ? 0 : config.serviceFeeEur)
                  ).toFixed(2)}
                </span>
              </div>
              <p className="text-[11px] text-[#161514]/60 pt-1">
                {Math.round(config.commissionRate * 100)}% commission applies only to the cooking fee (never groceries).
              </p>
            </div>

            <div className="p-3 rounded-xl bg-[#F3F1ED] flex items-center justify-between text-xs">
              <span>Visa Test •••• 4242</span>
              <span className="font-mono text-[11px] text-[#161514]/60">EXP 12/28 · STRIPE TEST</span>
            </div>

            <div className="flex items-start gap-2 text-[11px] text-[#161514]/70">
              <Lock className="w-3.5 h-3.5 text-[#E85D2C] shrink-0 mt-0.5" />
              <span>{t.stripeEscrowNote}</span>
            </div>

            <button
              type="button"
              disabled={busyId === checkoutOffer.id}
              onClick={() => handleOfferAction(checkoutOffer, 'accept')}
              className="w-full h-12 rounded-xl bg-[#E85D2C] hover:bg-[#D64E1F] text-white text-sm font-semibold shadow-sm transition"
            >
              {busyId === checkoutOffer.id
                ? '...'
                : lang === 'fr'
                ? 'Autoriser & Confirmer le chef'
                : 'Authorize Hold & Confirm Cook'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

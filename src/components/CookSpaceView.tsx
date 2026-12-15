import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  ChefHat,
  Euro,
  FileCheck2,
  Power,
  ShieldCheck,
  Star,
  X,
} from 'lucide-react';
import { CUISINES, PLACE_LABELS, SERVICE_LABELS, type Lang } from '../i18n';
import type { MealRequest, Offer, Order, PlatformConfig, ServiceType, User } from '../types';

interface CookSpaceViewProps {
  lang: Lang;
  cook: User;
  requests: MealRequest[];
  offers: Offer[];
  orders: Order[];
  config: PlatformConfig;
  onRefresh: () => void;
  onOpenOrdersTab: () => void;
}

export const CookSpaceView: React.FC<CookSpaceViewProps> = ({
  lang,
  cook,
  requests,
  offers,
  orders,
  config,
  onRefresh,
  onOpenOrdersTab,
}) => {
  const [subTab, setSubTab] = useState<'feed' | 'calendar' | 'earnings' | 'reviews' | 'docs'>('feed');
  const [cuisineFilter, setCuisineFilter] = useState<string>('All');
  const [serviceFilter, setServiceFilter] = useState<string>('All');

  // Offer Modal State
  const [offerRequest, setOfferRequest] = useState<MealRequest | null>(null);
  const [offerMode, setOfferMode] = useState<'accept' | 'counter'>('accept');
  const [cookingPrice, setCookingPrice] = useState(28);
  const [groceryCost, setGroceryCost] = useState(14);
  const [menuDescription, setMenuDescription] = useState('');
  const [readyTime, setReadyTime] = useState('19:45');
  const [offerMessage, setOfferMessage] = useState('');
  const [error, setError] = useState('');

  // Docs edit
  const [bio, setBio] = useState(cook.bio);
  const [idDoc, setIdDoc] = useState(cook.idDocumentName || 'CNI_Document.pdf');
  const [hygieneDoc, setHygieneDoc] = useState(cook.hygieneCertName || 'HACCP_Cert.pdf');

  const openFeed = useMemo(() => {
    return requests.filter((r) => {
      if (r.status !== 'open') return false;
      if (r.declinedByCookIds.includes(cook.id)) return false;
      if (cuisineFilter !== 'All' && r.cuisine !== cuisineFilter) return false;
      if (serviceFilter !== 'All' && r.serviceType !== serviceFilter) return false;
      return true;
    });
  }, [requests, cook.id, cuisineFilter, serviceFilter]);

  const myOffers = useMemo(() => offers.filter((o) => o.cookId === cook.id), [offers, cook.id]);
  const myOrders = useMemo(() => orders.filter((o) => o.cookId === cook.id), [orders, cook.id]);

  const totalReleased = myOrders
    .filter((o) => o.paymentStatus === 'released')
    .reduce((acc, o) => acc + o.cookPayout, 0);
  const totalHeld = myOrders
    .filter((o) => o.paymentStatus === 'held')
    .reduce((acc, o) => acc + o.cookPayout, 0);

  const handleToggleOnline = async () => {
    await fetch(`/api/users/${cook.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isOnline: !cook.isOnline }),
    });
    onRefresh();
  };

  const openOfferComposer = (req: MealRequest, mode: 'accept' | 'counter') => {
    setError('');
    setOfferRequest(req);
    setOfferMode(mode);
    setCookingPrice(mode === 'accept' ? req.offeredPrice : req.offeredPrice + 4);
    setGroceryCost(req.ingredientMode === 'have_all' ? 0 : Math.max(0, req.maxGroceryBudget - 2));
    setMenuDescription(`Authentic homemade ${req.dishName} for ${req.portions} portions.`);
    setReadyTime(req.scheduledTime);
    setOfferMessage(
      mode === 'accept'
        ? `Happy to cook ${req.dishName} for €${req.offeredPrice}!`
        : `I can prepare this with artisanal market ingredients for €${req.offeredPrice + 4}.`
    );
  };

  const handleSendOffer = async () => {
    if (!offerRequest) return;
    setError('');
    const breakdown = [
      ...offerRequest.ingredientsMissing.map((item) => ({ item, provider: 'cook' as const })),
      ...offerRequest.ingredientsHave.map((item) => ({ item, provider: 'customer' as const })),
    ];
    if (breakdown.length === 0) {
      breakdown.push({ item: 'Fresh seasonal ingredients', provider: 'cook' });
    }
    const res = await fetch('/api/offers', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        requestId: offerRequest.id,
        cookId: cook.id,
        action: offerMode,
        cookingPrice,
        groceryCost,
        ingredientBreakdown: breakdown,
        menuDescription,
        readyTime,
        placeType: offerRequest.placeType,
        message: offerMessage,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || 'Could not send offer');
      return;
    }
    setOfferRequest(null);
    onRefresh();
  };

  const handleDeclineRequest = async (reqId: string) => {
    await fetch(`/api/requests/${reqId}/decline-cook`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ cookId: cook.id }),
    });
    onRefresh();
  };

  const handleRespondCustomerCounter = async (offer: Offer, action: 'accept' | 'decline') => {
    await fetch(`/api/offers/${offer.id}/respond`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ actor: 'cook', action }),
    });
    onRefresh();
    if (action === 'accept') onOpenOrdersTab();
  };

  const handleSaveDocs = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch(`/api/users/${cook.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ bio, idDocumentName: idDoc, hygieneCertName: hygieneDoc }),
    });
    onRefresh();
  };

  return (
    <div className="p-4 sm:p-6 max-w-5xl mx-auto space-y-5 pb-24">
      {/* Top Cook Status Bar */}
      <div className="p-5 rounded-2xl bg-[#161514] text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <img src={cook.avatarUrl} alt={cook.name} className="w-14 h-14 rounded-2xl object-cover" />
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-display text-xl font-bold">{cook.name}</h2>
              {cook.verificationStatus === 'verified' ? (
                <span className="text-xs text-[#F4A236] font-semibold flex items-center gap-1">
                  <ShieldCheck className="w-4 h-4" /> Verified
                </span>
              ) : (
                <span className="text-xs text-amber-300 font-semibold flex items-center gap-1">
                  <AlertCircle className="w-4 h-4" /> {cook.verificationStatus}
                </span>
              )}
            </div>
            <p className="text-xs text-white/70">
              {cook.neighborhood} · ★ {cook.rating.toFixed(2)} · {cook.completedOrders}{' '}
              {lang === 'fr' ? 'commandes' : 'completed orders'}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleToggleOnline}
          className={`px-4 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-2 transition ${
            cook.isOnline ? 'bg-emerald-500 text-[#161514]' : 'bg-white/15 text-white'
          }`}
        >
          <Power className="w-4 h-4" />
          {cook.isOnline
            ? lang === 'fr'
              ? 'En ligne (réception d’offres)'
              : 'Online · Receiving Requests'
            : lang === 'fr'
            ? 'Hors ligne'
            : 'Offline'}
        </button>
      </div>

      {cook.verificationStatus !== 'verified' && (
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-start gap-2.5">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold">
              {lang === 'fr'
                ? 'Compte en attente de validation Admin'
                : 'Account status: Pending Admin verification'}
            </p>
            <p className="mt-0.5 opacity-80">
              {lang === 'fr'
                ? 'Vous pouvez compléter votre profil et vos documents. Un administrateur COOLIT (admin@coolit.fr) doit approuver votre compte avant d’envoyer des offres.'
                : 'You can inspect incoming requests and update your hygiene documents. Switch to Admin (admin@coolit.fr) to approve this cook account to Verified.'}
            </p>
          </div>
        </div>
      )}

      {/* Sub-navigation */}
      <div className="flex gap-1 p-1 bg-[#F3F1ED] rounded-xl overflow-x-auto no-scrollbar">
        {[
          { id: 'feed', label: lang === 'fr' ? 'Demandes' : 'Live Feed' },
          { id: 'calendar', label: lang === 'fr' ? 'Agenda' : 'Calendar' },
          { id: 'earnings', label: lang === 'fr' ? 'Revenus' : 'Earnings' },
          { id: 'reviews', label: lang === 'fr' ? 'Avis' : 'Reviews' },
          { id: 'docs', label: lang === 'fr' ? 'Profil & Docs' : 'Profile & Docs' },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setSubTab(tab.id as typeof subTab)}
            className={`px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition ${
              subTab === tab.id ? 'bg-white text-[#161514] shadow-sm' : 'text-[#161514]/60'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {error && (
        <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">{error}</div>
      )}

      {/* TAB 1: LIVE REQUEST FEED */}
      {subTab === 'feed' && (
        <div className="space-y-4">
          {/* Customer Counter-offers awaiting cook */}
          {myOffers
            .filter((o) => o.status === 'countered_by_customer')
            .map((offer) => (
              <div
                key={offer.id}
                className="p-4 rounded-2xl bg-[#E85D2C]/8 border border-[#E85D2C] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <p className="text-xs font-bold text-[#E85D2C]">
                    Customer Counter-Offer (Round {offer.counterRound}/3)
                  </p>
                  <p className="text-sm font-semibold text-[#161514]">
                    Proposed €{offer.cookingPrice} cooking + €{offer.groceryCost} groceries
                  </p>
                  <p className="text-xs text-[#161514]/70">
                    “{offer.history[offer.history.length - 1]?.note}”
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => handleRespondCustomerCounter(offer, 'accept')}
                    className="px-4 py-2 rounded-xl bg-[#161514] text-white text-xs font-semibold"
                  >
                    Accept Counter
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRespondCustomerCounter(offer, 'decline')}
                    className="px-3 py-2 rounded-xl border border-[#161514]/15 text-xs font-medium"
                  >
                    Decline
                  </button>
                </div>
              </div>
            ))}

          {/* Filters */}
          <div className="flex flex-wrap gap-2">
            <select
              value={cuisineFilter}
              onChange={(e) => setCuisineFilter(e.target.value)}
              className="h-10 px-3 rounded-xl bg-white border border-[#161514]/12 text-xs font-medium"
            >
              <option value="All">All Cuisines</option>
              {CUISINES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <select
              value={serviceFilter}
              onChange={(e) => setServiceFilter(e.target.value)}
              className="h-10 px-3 rounded-xl bg-white border border-[#161514]/12 text-xs font-medium"
            >
              <option value="All">All Services</option>
              {(['cook_for_me', 'cook_with_me', 'recipe_tips'] as ServiceType[]).map((s) => (
                <option key={s} value={s}>
                  {SERVICE_LABELS[s].en}
                </option>
              ))}
            </select>
          </div>

          {openFeed.length === 0 ? (
            <div className="p-8 rounded-2xl bg-white border border-[#161514]/10 text-center text-sm text-[#161514]/60">
              No matching open requests right now.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {openFeed.map((req) => {
                const alreadySent = myOffers.find((o) => o.requestId === req.id);
                return (
                  <div
                    key={req.id}
                    className="p-4 rounded-2xl bg-white border border-[#161514]/12 space-y-3 flex flex-col justify-between"
                  >
                    <div className="space-y-3">
                      <div className="flex items-start gap-3">
                        <img
                          src={req.photoUrl}
                          alt={req.dishName}
                          className="w-16 h-16 rounded-xl object-cover shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-[11px] font-medium text-[#E85D2C]">
                            {req.cuisine} · {SERVICE_LABELS[req.serviceType].en}
                          </p>
                          <h3 className="font-display text-base font-bold text-[#161514] truncate">
                            {req.dishName}
                          </h3>
                          <p className="text-xs text-[#161514]/60">
                            {req.neighborhood} · {req.portions} portions · {req.scheduledTime}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-mono text-lg font-bold text-[#161514] tabular-nums">
                            €{req.offeredPrice}
                          </p>
                          <p className="text-[10px] text-[#161514]/55">
                            {lang === 'fr' ? PLACE_LABELS[req.placeType].fr : PLACE_LABELS[req.placeType].en}
                          </p>
                        </div>
                      </div>
                      {req.notes && <p className="text-xs text-[#161514]/75">{req.notes}</p>}
                      {req.allergies.length > 0 && (
                        <p className="text-[11px] font-semibold text-amber-700">
                          Allergies: {req.allergies.join(', ')}
                        </p>
                      )}
                    </div>

                    {alreadySent ? (
                      <p className="text-xs font-semibold text-emerald-700 pt-2 border-t border-[#161514]/8">
                        Offer sent (€{alreadySent.cookingPrice} + €{alreadySent.groceryCost} groceries) ·{' '}
                        {alreadySent.status}
                      </p>
                    ) : (
                      <div className="flex gap-2 pt-2 border-t border-[#161514]/8">
                        <button
                          type="button"
                          disabled={cook.verificationStatus !== 'verified'}
                          onClick={() => openOfferComposer(req, 'accept')}
                          className="flex-1 h-10 rounded-xl bg-[#E85D2C] text-white text-xs font-semibold disabled:opacity-40"
                        >
                          Accept €{req.offeredPrice}
                        </button>
                        <button
                          type="button"
                          disabled={cook.verificationStatus !== 'verified'}
                          onClick={() => openOfferComposer(req, 'counter')}
                          className="h-10 px-3 rounded-xl bg-[#161514] text-white text-xs font-semibold disabled:opacity-40"
                        >
                          Counter
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeclineRequest(req.id)}
                          className="h-10 px-3 rounded-xl border border-[#161514]/15 text-xs text-[#161514]/70"
                        >
                          Decline
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: CALENDAR */}
      {subTab === 'calendar' && (
        <div className="p-5 rounded-2xl bg-white border border-[#161514]/12 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-lg font-bold flex items-center gap-2">
              <Calendar className="w-4 h-4 text-[#E85D2C]" />
              {lang === 'fr' ? 'Commandes planifiées & créneaux' : 'Scheduled Cooking Calendar'}
            </h3>
            <button
              type="button"
              onClick={onOpenOrdersTab}
              className="text-xs font-semibold text-[#E85D2C] underline"
            >
              Manage active orders
            </button>
          </div>
          <div className="space-y-2.5">
            {myOrders.map((ord) => (
              <div
                key={ord.id}
                className="p-3.5 rounded-xl bg-[#FAFAF8] border border-[#161514]/8 flex items-center justify-between text-xs"
              >
                <div>
                  <p className="font-bold text-[#161514]">
                    {ord.scheduledDate} · {ord.scheduledTime} — {ord.dishName}
                  </p>
                  <p className="text-[#161514]/60">
                    {ord.customerName} · {ord.portions} portions · {ord.status}
                  </p>
                </div>
                <span className="font-mono font-bold text-[#E85D2C] tabular-nums">
                  +€{ord.cookPayout.toFixed(2)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: EARNINGS */}
      {subTab === 'earnings' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="p-4 rounded-2xl bg-white border border-[#161514]/12">
              <p className="text-xs text-[#161514]/60">Released Payouts</p>
              <p className="font-display text-2xl font-bold text-[#161514] tabular-nums mt-1">
                €{totalReleased.toFixed(2)}
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-white border border-[#161514]/12">
              <p className="text-xs text-[#161514]/60">Held in Stripe Escrow</p>
              <p className="font-display text-2xl font-bold text-[#E85D2C] tabular-nums mt-1">
                €{totalHeld.toFixed(2)}
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-white border border-[#161514]/12">
              <p className="text-xs text-[#161514]/60">Platform Commission</p>
              <p className="font-display text-2xl font-bold text-[#161514] tabular-nums mt-1">
                {Math.round(config.commissionRate * 100)}%
              </p>
              <p className="text-[11px] text-[#161514]/55">Cooking only · 0% on groceries</p>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-white border border-[#161514]/12 space-y-2.5">
            <h4 className="font-display text-sm font-bold flex items-center gap-1.5">
              <Euro className="w-4 h-4 text-[#E85D2C]" /> Payout Ledger
            </h4>
            {myOrders.map((o) => (
              <div
                key={o.id}
                className="py-2.5 border-b last:border-b-0 border-[#161514]/8 flex items-center justify-between text-xs"
              >
                <div>
                  <p className="font-semibold">{o.dishName}</p>
                  <p className="text-[#161514]/60">
                    Cooking €{o.cookingPrice.toFixed(2)} - Fee €{o.commissionAmount.toFixed(2)} + Groceries €
                    {o.groceryCost.toFixed(2)}
                  </p>
                </div>
                <div className="text-right font-mono tabular-nums">
                  <p className="font-bold">€{o.cookPayout.toFixed(2)}</p>
                  <p className="text-[10px] uppercase text-[#161514]/55">{o.paymentStatus}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: REVIEWS */}
      {subTab === 'reviews' && (
        <div className="space-y-3">
          {myOrders
            .filter((o) => o.customerRating)
            .map((o) => (
              <div key={o.id} className="p-4 rounded-2xl bg-white border border-[#161514]/12 space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold">
                    {o.customerName} · {o.dishName}
                  </span>
                  <span className="flex items-center gap-1 font-bold text-[#F4A236]">
                    <Star className="w-3.5 h-3.5 fill-[#F4A236]" /> {o.customerRating?.stars}
                  </span>
                </div>
                <p className="text-xs text-[#161514]/75">{o.customerRating?.comment}</p>
              </div>
            ))}
          {myOrders.every((o) => !o.customerRating) && (
            <p className="text-xs text-[#161514]/60 p-6 bg-white rounded-2xl border border-[#161514]/10 text-center">
              Completed orders with customer ratings will appear here.
            </p>
          )}
        </div>
      )}

      {/* TAB 5: PROFILE & HYGIENE DOCS */}
      {subTab === 'docs' && (
        <form onSubmit={handleSaveDocs} className="p-5 rounded-2xl bg-white border border-[#161514]/12 space-y-4">
          <h3 className="font-display text-lg font-bold flex items-center gap-2">
            <ChefHat className="w-4 h-4 text-[#E85D2C]" />
            Cook Bio &amp; Verification Documents
          </h3>
          <div>
            <label className="block text-xs font-semibold text-[#161514]/70 mb-1">Bio</label>
            <textarea
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="w-full p-3 rounded-xl border border-[#161514]/15 text-xs"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#161514]/70 mb-1">ID Document</label>
              <div className="flex items-center gap-2 h-11 px-3 rounded-xl border border-[#161514]/15 text-xs">
                <FileCheck2 className="w-4 h-4 text-[#E85D2C]" />
                <input value={idDoc} onChange={(e) => setIdDoc(e.target.value)} className="w-full focus:outline-none" />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#161514]/70 mb-1">Hygiene Certificate</label>
              <div className="flex items-center gap-2 h-11 px-3 rounded-xl border border-[#161514]/15 text-xs">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <input
                  value={hygieneDoc}
                  onChange={(e) => setHygieneDoc(e.target.value)}
                  className="w-full focus:outline-none"
                />
              </div>
            </div>
          </div>
          <button type="submit" className="px-5 h-11 rounded-xl bg-[#161514] text-white text-xs font-semibold">
            Save Cook Profile
          </button>
        </form>
      )}

      {/* Send Offer Modal */}
      {offerRequest && (
        <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-sm flex items-end sm:items-center justify-center sm:p-4">
          <div className="bg-white w-full sm:max-w-md sm:rounded-3xl rounded-t-3xl p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold">
                {offerMode === 'accept' ? 'Confirm Offer Terms' : 'Send Counter-Offer'}
              </h3>
              <button type="button" onClick={() => setOfferRequest(null)}>
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#161514]/70 mb-1">Cooking price (€)</label>
                <input
                  type="number"
                  min={0}
                  value={cookingPrice}
                  onChange={(e) => setCookingPrice(Number(e.target.value))}
                  className="w-full h-11 px-3 rounded-xl border border-[#161514]/15 text-sm font-mono tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#161514]/70 mb-1">Groceries (€)</label>
                <input
                  type="number"
                  min={0}
                  step={0.5}
                  value={groceryCost}
                  onChange={(e) => setGroceryCost(Number(e.target.value))}
                  className="w-full h-11 px-3 rounded-xl border border-[#161514]/15 text-sm font-mono tabular-nums"
                />
              </div>
            </div>
            <input
              value={readyTime}
              onChange={(e) => setReadyTime(e.target.value)}
              placeholder="Ready time (e.g., 19:45)"
              className="w-full h-11 px-3 rounded-xl border border-[#161514]/15 text-xs"
            />
            <textarea
              rows={2}
              value={menuDescription}
              onChange={(e) => setMenuDescription(e.target.value)}
              placeholder="Menu details..."
              className="w-full p-3 rounded-xl border border-[#161514]/15 text-xs"
            />
            <input
              value={offerMessage}
              onChange={(e) => setOfferMessage(e.target.value)}
              placeholder="Short note to customer..."
              className="w-full h-11 px-3 rounded-xl border border-[#161514]/15 text-xs"
            />
            <button
              type="button"
              onClick={handleSendOffer}
              className="w-full h-12 rounded-xl bg-[#E85D2C] text-white text-sm font-semibold"
            >
              Send Offer (€{(cookingPrice + groceryCost).toFixed(2)} total)
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

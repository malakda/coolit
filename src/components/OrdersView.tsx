import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  MapPin,
  Receipt,
  RotateCcw,
  Send,
  Star,
  X,
} from 'lucide-react';
import { DISH_GALLERY, ORDER_STATUS_STEPS, PLACE_LABELS, type Lang } from '../i18n';
import type { Order, OrderStatus, User } from '../types';
import { CoolitMap } from './CoolitMap';

interface OrdersViewProps {
  lang: Lang;
  viewer: User;
  orders: Order[];
  users: User[];
  onRefresh: () => void;
  onReorder: (order: Order) => void;
}

export const OrdersView: React.FC<OrdersViewProps> = ({
  lang,
  viewer,
  orders,
  users,
  onRefresh,
  onReorder,
}) => {
  const myOrders = useMemo(
    () =>
      orders.filter((o) =>
        viewer.role === 'cook' ? o.cookId === viewer.id : o.customerId === viewer.id
      ),
    [orders, viewer.id, viewer.role]
  );

  const [selectedOrderId, setSelectedOrderId] = useState<string>(myOrders[0]?.id || '');
  const selectedOrder = myOrders.find((o) => o.id === selectedOrderId) || myOrders[0] || null;

  const [chatText, setChatText] = useState('');
  const [chatPhoto, setChatPhoto] = useState('');
  const [receiptModal, setReceiptModal] = useState(false);
  const [receiptViewModal, setReceiptViewModal] = useState(false);
  const [ratingModal, setRatingModal] = useState(false);
  const [disputeModal, setDisputeModal] = useState(false);
  const [priceChangeModal, setPriceChangeModal] = useState(false);

  const [stars, setStars] = useState(5);
  const [ratingComment, setRatingComment] = useState('');
  const [disputeReason, setDisputeReason] = useState('Quality / missing item');
  const [disputeDetails, setDisputeDetails] = useState('');
  const [receiptAmount, setReceiptAmount] = useState(14);
  const [receiptPhoto, setReceiptPhoto] = useState(DISH_GALLERY[1].url);
  const [newCookingPrice, setNewCookingPrice] = useState(30);
  const [newGroceryPrice, setNewGroceryPrice] = useState(16);
  const [changeReason, setChangeReason] = useState('');

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrder || (!chatText.trim() && !chatPhoto)) return;
    await fetch(`/api/orders/${selectedOrder.id}/messages`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        senderId: viewer.id,
        text: chatText.trim(),
        photoUrl: chatPhoto || undefined,
      }),
    });
    setChatText('');
    setChatPhoto('');
    onRefresh();
  };

  const handlePhotoSelect = (e: React.ChangeEvent<HTMLInputElement>, setter: (v: string) => void) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setter(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleAdvanceStatus = async (orderId: string, nextStatus: OrderStatus) => {
    await fetch(`/api/orders/${orderId}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: nextStatus }),
    });
    onRefresh();
  };

  const handlePriceDecision = async (orderId: string, approve: boolean) => {
    await fetch(`/api/orders/${orderId}/price-change`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ approve }),
    });
    onRefresh();
  };

  const handleUploadReceipt = async () => {
    if (!selectedOrder) return;
    await fetch(`/api/orders/${selectedOrder.id}/receipt`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ receiptPhotoUrl: receiptPhoto, receiptAmount }),
    });
    setReceiptModal(false);
    onRefresh();
  };

  const handleProposePriceChange = async () => {
    if (!selectedOrder) return;
    await fetch(`/api/orders/${selectedOrder.id}/price-change`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        proposedCookingPrice: newCookingPrice,
        proposedGroceryCost: newGroceryPrice,
        reason: changeReason || 'Updated fresh market ingredient cost',
      }),
    });
    setPriceChangeModal(false);
    onRefresh();
  };

  const handleCancelOrder = async () => {
    if (!selectedOrder) return;
    await fetch(`/api/orders/${selectedOrder.id}/cancel`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        actor: viewer.role === 'cook' ? 'cook' : 'customer',
        reason: 'Cancelled via COOLIT order screen',
      }),
    });
    onRefresh();
  };

  const handleSubmitDispute = async () => {
    if (!selectedOrder) return;
    await fetch(`/api/orders/${selectedOrder.id}/dispute`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        openedBy: viewer.role === 'cook' ? 'cook' : 'customer',
        reason: disputeReason,
        details: disputeDetails,
      }),
    });
    setDisputeModal(false);
    onRefresh();
  };

  const handleSubmitRating = async () => {
    if (!selectedOrder) return;
    await fetch(`/api/orders/${selectedOrder.id}/review`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        raterRole: viewer.role === 'cook' ? 'cook' : 'customer',
        stars,
        comment: ratingComment,
      }),
    });
    setRatingModal(false);
    onRefresh();
  };

  if (myOrders.length === 0) {
    return (
      <div className="p-6 max-w-xl mx-auto text-center py-16 space-y-3">
        <h2 className="font-display text-2xl font-bold text-[#161514]">
          {lang === 'fr' ? 'Aucune commande pour le moment' : 'No orders yet'}
        </h2>
        <p className="text-sm text-[#161514]/65">
          {lang === 'fr'
            ? 'Acceptez une offre pour suivre la préparation, discuter et libérer le paiement.'
            : 'Accept an offer to track preparation on the map, chat with photos, and manage escrow.'}
        </p>
      </div>
    );
  }

  const cookUser = selectedOrder ? users.find((u) => u.id === selectedOrder.cookId) : null;
  const activeStepIdx = selectedOrder
    ? ORDER_STATUS_STEPS.findIndex((s) => s.key === selectedOrder.status)
    : 0;
  const nextCookStatus: Record<string, OrderStatus | undefined> = {
    accepted: 'shopping',
    shopping: 'cooking',
    cooking: 'ready',
    ready: 'delivered',
  };
  const nextStatusForCook = selectedOrder ? nextCookStatus[selectedOrder.status] : undefined;
  const canRate =
    selectedOrder &&
    selectedOrder.status === 'completed' &&
    (viewer.role === 'cook' ? !selectedOrder.cookRating : !selectedOrder.customerRating);

  return (
    <div className="p-4 sm:p-6 max-w-5xl mx-auto space-y-5 pb-24">
      {/* Order Switcher Carousel */}
      <div className="flex gap-2.5 overflow-x-auto no-scrollbar pb-1">
        {myOrders.map((ord) => {
          const active = selectedOrder?.id === ord.id;
          return (
            <button
              key={ord.id}
              type="button"
              onClick={() => setSelectedOrderId(ord.id)}
              className={`shrink-0 p-3 rounded-2xl border text-left flex items-center gap-3 min-w-[240px] transition ${
                active ? 'bg-[#161514] text-white border-[#161514]' : 'bg-white border-[#161514]/12'
              }`}
            >
              <img src={ord.photoUrl} alt={ord.dishName} className="w-11 h-11 rounded-xl object-cover" />
              <div className="min-w-0">
                <p className="text-xs font-bold truncate">{ord.dishName}</p>
                <p className={`text-[11px] capitalize ${active ? 'text-[#F4A236]' : 'text-[#E85D2C]'}`}>
                  {ord.status} · €{ord.totalPaid.toFixed(2)}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {selectedOrder && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Left Column: Status, Map, Financials, Actions */}
          <div className="lg:col-span-7 space-y-4">
            {/* Status & Unlocked Address Card */}
            <div className="p-5 rounded-2xl bg-white border border-[#161514]/12 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs text-[#161514]/60">
                    {selectedOrder.cuisine} · {selectedOrder.portions} portions ·{' '}
                    {lang === 'fr'
                      ? PLACE_LABELS[selectedOrder.placeType].fr
                      : PLACE_LABELS[selectedOrder.placeType].en}
                  </p>
                  <h3 className="font-display text-xl font-bold text-[#161514]">
                    {selectedOrder.dishName}
                  </h3>
                </div>
                <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-lg bg-[#F3F1ED] text-[#161514] uppercase">
                  {selectedOrder.status}
                </span>
              </div>

              {/* 6-step Progress Bar */}
              {selectedOrder.status !== 'cancelled' && selectedOrder.status !== 'disputed' && (
                <div className="grid grid-cols-6 gap-1.5">
                  {ORDER_STATUS_STEPS.map((st, idx) => {
                    const done = idx <= activeStepIdx;
                    return (
                      <div key={st.key} className="space-y-1">
                        <div className={`h-1.5 rounded-full ${done ? 'bg-[#E85D2C]' : 'bg-[#F3F1ED]'}`} />
                        <p
                          className={`text-[10px] font-medium truncate ${
                            done ? 'text-[#161514]' : 'text-[#161514]/40'
                          }`}
                        >
                          {lang === 'fr' ? st.fr : st.en}
                        </p>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Unlocked Exact Address */}
              <div className="p-3 rounded-xl bg-[#FAFAF8] border border-[#161514]/8 flex items-start gap-2.5 text-xs">
                <MapPin className="w-4 h-4 text-[#E85D2C] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-[#161514]">
                    {lang === 'fr' ? 'Adresse déverrouillée' : 'Unlocked exact location'}
                  </p>
                  <p className="text-[#161514]/75">{selectedOrder.exactAddressUnlocked}</p>
                </div>
              </div>

              {/* Tracking Map */}
              <CoolitMap
                lang={lang}
                city={selectedOrder.city}
                cooks={cookUser ? [cookUser] : []}
                selectedCookId={selectedOrder.cookId}
                onSelectCook={() => {}}
                activeOrder={selectedOrder}
                viewerLat={selectedOrder.customerLat}
                viewerLng={selectedOrder.customerLng}
                compact
              />

              {/* Pending Price/Ingredient Change Banner */}
              {selectedOrder.pendingPriceChange?.status === 'pending' && (
                <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 space-y-2">
                  <p className="text-xs font-bold text-amber-900">
                    {lang === 'fr'
                      ? 'Demande de modification de prix/ingrédients'
                      : 'Price / ingredient update proposed'}
                  </p>
                  <p className="text-xs text-amber-800">
                    {selectedOrder.pendingPriceChange.reason} — New cooking: €
                    {selectedOrder.pendingPriceChange.proposedCookingPrice}, Groceries: €
                    {selectedOrder.pendingPriceChange.proposedGroceryCost}
                  </p>
                  {viewer.role === 'customer' && (
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => handlePriceDecision(selectedOrder.id, true)}
                        className="px-3.5 py-2 rounded-lg bg-[#161514] text-white text-xs font-semibold"
                      >
                        {lang === 'fr' ? 'Approuver' : 'Approve change'}
                      </button>
                      <button
                        type="button"
                        onClick={() => handlePriceDecision(selectedOrder.id, false)}
                        className="px-3.5 py-2 rounded-lg border border-amber-400 text-xs font-semibold text-amber-900"
                      >
                        {lang === 'fr' ? 'Refuser' : 'Decline'}
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* Primary Role Actions */}
              <div className="flex flex-wrap gap-2 pt-1">
                {viewer.role === 'cook' && nextStatusForCook && (
                  <button
                    type="button"
                    onClick={() => handleAdvanceStatus(selectedOrder.id, nextStatusForCook)}
                    className="flex-1 min-w-[160px] h-11 rounded-xl bg-[#E85D2C] text-white text-xs font-semibold"
                  >
                    {lang === 'fr' ? `Passer à : ${nextStatusForCook}` : `Mark as ${nextStatusForCook}`}
                  </button>
                )}
                {viewer.role === 'cook' &&
                  selectedOrder.status !== 'completed' &&
                  selectedOrder.status !== 'cancelled' && (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          setReceiptAmount(selectedOrder.groceryCost);
                          setReceiptModal(true);
                        }}
                        className="h-11 px-3.5 rounded-xl bg-[#F3F1ED] text-xs font-semibold text-[#161514]"
                      >
                        {lang === 'fr' ? 'Ticket courses' : 'Upload receipt'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setNewCookingPrice(selectedOrder.cookingPrice);
                          setNewGroceryPrice(selectedOrder.groceryCost);
                          setPriceChangeModal(true);
                        }}
                        className="h-11 px-3.5 rounded-xl border border-[#161514]/15 text-xs font-semibold"
                      >
                        {lang === 'fr' ? 'Modifier prix' : 'Adjust price'}
                      </button>
                    </>
                  )}

                {viewer.role === 'customer' &&
                  (selectedOrder.status === 'ready' || selectedOrder.status === 'delivered') && (
                    <button
                      type="button"
                      onClick={() => handleAdvanceStatus(selectedOrder.id, 'completed')}
                      className="flex-1 h-11 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center justify-center gap-1.5"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      {lang === 'fr'
                        ? 'Confirmer réception & libérer le paiement'
                        : 'Confirm Received & Release Escrow'}
                    </button>
                  )}

                {canRate && (
                  <button
                    type="button"
                    onClick={() => setRatingModal(true)}
                    className="h-11 px-4 rounded-xl bg-[#F4A236] text-[#161514] text-xs font-bold flex items-center gap-1.5"
                  >
                    <Star className="w-3.5 h-3.5 fill-[#161514]" />
                    {lang === 'fr' ? 'Noter' : 'Leave Rating'}
                  </button>
                )}

                {viewer.role === 'customer' && (
                  <button
                    type="button"
                    onClick={() => onReorder(selectedOrder)}
                    className="h-11 px-3.5 rounded-xl bg-[#F3F1ED] text-xs font-semibold flex items-center gap-1.5"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    {lang === 'fr' ? 'Recommander' : 'Reorder'}
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setReceiptViewModal(true)}
                  className="h-11 px-3.5 rounded-xl border border-[#161514]/15 text-xs font-semibold flex items-center gap-1.5"
                >
                  <Receipt className="w-3.5 h-3.5" />
                  {lang === 'fr' ? 'Reçu Stripe' : 'Receipt'}
                </button>

                {selectedOrder.status !== 'completed' &&
                  selectedOrder.status !== 'cancelled' &&
                  selectedOrder.status !== 'disputed' && (
                    <>
                      <button
                        type="button"
                        onClick={handleCancelOrder}
                        className="h-11 px-3.5 rounded-xl border border-[#161514]/15 text-xs font-medium text-[#161514]/70"
                      >
                        {lang === 'fr' ? 'Annuler' : 'Cancel'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setDisputeModal(true)}
                        className="h-11 px-3.5 rounded-xl border border-red-200 text-xs font-semibold text-red-600 flex items-center gap-1"
                      >
                        <AlertTriangle className="w-3.5 h-3.5" />
                        {lang === 'fr' ? 'Signaler' : 'Report issue'}
                      </button>
                    </>
                  )}
              </div>
            </div>
          </div>

          {/* In-App Chat with Photos */}
          <div className="rounded-2xl bg-white border border-[#161514]/12 flex flex-col h-[420px]">
            <div className="p-4 border-b border-[#161514]/8 flex items-center justify-between">
              <div>
                <h4 className="font-display text-sm font-bold text-[#161514]">
                  {viewer.role === 'cook' ? selectedOrder.customerName : selectedOrder.cookName}
                </h4>
                <p className="text-[11px] text-[#161514]/55">
                  {lang === 'fr' ? 'Messagerie directe & photos' : 'Order chat & kitchen photos'}
                </p>
              </div>
              {selectedOrder.receiptPhotoUrl && (
                <span className="text-[11px] font-mono text-emerald-700 font-semibold">
                  Receipt €{selectedOrder.receiptAmount?.toFixed(2)}
                </span>
              )}
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#FAFAF8]">
              {selectedOrder.messages.map((m) => {
                const mine = m.senderId === viewer.id;
                return (
                  <div key={m.id} className={`flex flex-col ${mine ? 'items-end' : 'items-start'}`}>
                    <div
                      className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs space-y-2 ${
                        mine ? 'bg-[#161514] text-white' : 'bg-white border border-[#161514]/10 text-[#161514]'
                      }`}
                    >
                      {m.photoUrl && (
                        <img
                          src={m.photoUrl}
                          alt="Chat attachment"
                          className="rounded-xl max-h-36 w-full object-cover"
                        />
                      )}
                      {m.text && <p>{m.text}</p>}
                    </div>
                    <span className="text-[10px] text-[#161514]/45 mt-1">
                      {m.senderName} · {new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                );
              })}
            </div>

            <form onSubmit={handleSendMessage} className="p-3 border-t border-[#161514]/8 space-y-2 bg-white">
              {chatPhoto && (
                <div className="flex items-center gap-2 text-xs text-[#E85D2C]">
                  <img src={chatPhoto} alt="Preview" className="w-10 h-10 rounded-lg object-cover" />
                  <span>Photo attached</span>
                  <button type="button" onClick={() => setChatPhoto('')} className="ml-auto">
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}
              <div className="flex items-center gap-2">
                <label className="w-10 h-10 rounded-xl bg-[#F3F1ED] flex items-center justify-center cursor-pointer text-[#161514]/70 shrink-0">
                  <Camera className="w-4 h-4" />
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handlePhotoSelect(e, setChatPhoto)}
                    className="hidden"
                  />
                </label>
                <input
                  value={chatText}
                  onChange={(e) => setChatText(e.target.value)}
                  placeholder={lang === 'fr' ? 'Écrire un message...' : 'Message about timing or spice...'}
                  className="flex-1 h-10 px-3.5 rounded-xl bg-[#FAFAF8] border border-[#161514]/12 text-xs"
                />
                <button
                  type="submit"
                  className="w-10 h-10 rounded-xl bg-[#E85D2C] text-white flex items-center justify-center shrink-0"
                  aria-label="Send message"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Stripe Receipt Modal */}
      {receiptViewModal && selectedOrder && (
        <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold">Stripe Test Receipt</h3>
              <button type="button" onClick={() => setReceiptViewModal(false)}>
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="text-xs space-y-2 bg-[#FAFAF8] p-4 rounded-2xl border border-[#161514]/10 font-mono tabular-nums">
              <p>Intent: {selectedOrder.stripePaymentIntentId}</p>
              <p>Payment Status: {selectedOrder.paymentStatus.toUpperCase()}</p>
              <div className="border-t border-[#161514]/10 pt-2 space-y-1">
                <div className="flex justify-between">
                  <span>Cooking price</span>
                  <span>€{selectedOrder.cookingPrice.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Groceries (0% comm.)</span>
                  <span>€{selectedOrder.groceryCost.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Service fee</span>
                  <span>€{selectedOrder.serviceFee.toFixed(2)}</span>
                </div>
                <div className="flex justify-between font-bold pt-1 border-t border-[#161514]/10">
                  <span>Customer Total</span>
                  <span>€{selectedOrder.totalPaid.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-[#161514]/65 pt-1">
                  <span>Commission ({Math.round(selectedOrder.commissionRate * 100)}% cooking)</span>
                  <span>-€{selectedOrder.commissionAmount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between font-bold text-[#E85D2C]">
                  <span>Cook Payout</span>
                  <span>€{selectedOrder.cookPayout.toFixed(2)}</span>
                </div>
              </div>
            </div>
            {selectedOrder.receiptPhotoUrl && (
              <div className="space-y-1">
                <p className="text-xs font-semibold">Uploaded Grocery Receipt (€{selectedOrder.receiptAmount?.toFixed(2)})</p>
                <img src={selectedOrder.receiptPhotoUrl} alt="Grocery receipt" className="w-full h-36 object-cover rounded-xl" />
              </div>
            )}
          </div>
        </div>
      )}

      {/* Upload Grocery Receipt Modal (Cook) */}
      {receiptModal && (
        <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 space-y-4">
            <h3 className="font-display text-lg font-bold">Upload Grocery Receipt</h3>
            <input
              type="number"
              step={0.1}
              value={receiptAmount}
              onChange={(e) => setReceiptAmount(Number(e.target.value))}
              className="w-full h-11 px-3 rounded-xl border border-[#161514]/15 text-sm font-mono"
            />
            <input
              type="file"
              accept="image/*"
              onChange={(e) => handlePhotoSelect(e, setReceiptPhoto)}
              className="text-xs"
            />
            <div className="flex gap-2">
              <button type="button" onClick={() => setReceiptModal(false)} className="flex-1 h-11 rounded-xl border border-[#161514]/15 text-xs">
                Cancel
              </button>
              <button type="button" onClick={handleUploadReceipt} className="flex-1 h-11 rounded-xl bg-[#E85D2C] text-white text-xs font-semibold">
                Save Receipt
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Propose Price/Ingredient Change Modal (Cook) */}
      {priceChangeModal && (
        <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 space-y-3">
            <h3 className="font-display text-lg font-bold">Propose Price / Ingredient Change</h3>
            <p className="text-xs text-[#161514]/65">Customer approval is required before total updates.</p>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                value={newCookingPrice}
                onChange={(e) => setNewCookingPrice(Number(e.target.value))}
                className="h-10 px-3 rounded-xl border border-[#161514]/15 text-xs font-mono"
                placeholder="Cooking €"
              />
              <input
                type="number"
                value={newGroceryPrice}
                onChange={(e) => setNewGroceryPrice(Number(e.target.value))}
                className="h-10 px-3 rounded-xl border border-[#161514]/15 text-xs font-mono"
                placeholder="Groceries €"
              />
            </div>
            <input
              value={changeReason}
              onChange={(e) => setChangeReason(e.target.value)}
              placeholder="Reason (e.g., extra organic saffron)"
              className="w-full h-10 px-3 rounded-xl border border-[#161514]/15 text-xs"
            />
            <div className="flex gap-2">
              <button type="button" onClick={() => setPriceChangeModal(false)} className="flex-1 h-10 rounded-xl border border-[#161514]/15 text-xs">
                Cancel
              </button>
              <button type="button" onClick={handleProposePriceChange} className="flex-1 h-10 rounded-xl bg-[#161514] text-white text-xs font-semibold">
                Send for Approval
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Bidirectional Rating Modal */}
      {ratingModal && (
        <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 space-y-4">
            <h3 className="font-display text-lg font-bold">
              {viewer.role === 'cook' ? 'Rate Customer' : 'Rate Home Cook'}
            </h3>
            <div className="flex gap-2 justify-center">
              {[1, 2, 3, 4, 5].map((s) => (
                <button key={s} type="button" onClick={() => setStars(s)} className="p-1.5">
                  <Star className={`w-7 h-7 ${s <= stars ? 'fill-[#F4A236] text-[#F4A236]' : 'text-[#161514]/20'}`} />
                </button>
              ))}
            </div>
            <textarea
              rows={3}
              value={ratingComment}
              onChange={(e) => setRatingComment(e.target.value)}
              placeholder="Share feedback on flavor, warmth, and punctuality..."
              className="w-full p-3 rounded-xl border border-[#161514]/15 text-xs"
            />
            <div className="flex gap-2">
              <button type="button" onClick={() => setRatingModal(false)} className="flex-1 h-11 rounded-xl border border-[#161514]/15 text-xs">
                Cancel
              </button>
              <button type="button" onClick={handleSubmitRating} className="flex-1 h-11 rounded-xl bg-[#E85D2C] text-white text-xs font-semibold">
                Submit Rating
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Dispute / Report Modal */}
      {disputeModal && (
        <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 space-y-3">
            <h3 className="font-display text-lg font-bold text-red-700">Report a Problem</h3>
            <select
              value={disputeReason}
              onChange={(e) => setDisputeReason(e.target.value)}
              className="w-full h-10 px-3 rounded-xl border border-[#161514]/15 text-xs"
            >
              <option>Quality / missing item</option>
              <option>Late delivery or no-show</option>
              <option>Allergen concern</option>
              <option>Payment discrepancy</option>
            </select>
            <textarea
              rows={3}
              value={disputeDetails}
              onChange={(e) => setDisputeDetails(e.target.value)}
              placeholder="Describe what happened for COOLIT Admin review..."
              className="w-full p-3 rounded-xl border border-[#161514]/15 text-xs"
            />
            <div className="flex gap-2">
              <button type="button" onClick={() => setDisputeModal(false)} className="flex-1 h-10 rounded-xl border border-[#161514]/15 text-xs">
                Cancel
              </button>
              <button type="button" onClick={handleSubmitDispute} className="flex-1 h-10 rounded-xl bg-red-600 text-white text-xs font-semibold">
                Open Dispute
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

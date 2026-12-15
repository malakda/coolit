import React, { useState } from 'react';
import { Flag, Heart, ShieldCheck, Star, X } from 'lucide-react';
import type { Order, User } from '../types';
import type { Lang } from '../i18n';

interface CookProfileModalProps {
  lang: Lang;
  cook: User;
  viewer: User;
  orders: Order[];
  onClose: () => void;
  onToggleFavorite: (cookId: string) => void;
  onReportUser: (targetId: string, reason: string) => void;
  onRequestFromCook: (dishName: string, cuisine: string, photoUrl: string) => void;
}

export const CookProfileModal: React.FC<CookProfileModalProps> = ({
  lang,
  cook,
  viewer,
  orders,
  onClose,
  onToggleFavorite,
  onReportUser,
  onRequestFromCook,
}) => {
  const [reportOpen, setReportOpen] = useState(false);
  const [reason, setReason] = useState('');
  const isFav = viewer.favoriteCookIds.includes(cook.id);

  const cookReviews = orders
    .filter((o) => o.cookId === cook.id && o.customerRating)
    .map((o) => ({
      id: o.id,
      dish: o.dishName,
      author: o.customerName,
      stars: o.customerRating!.stars,
      comment: o.customerRating!.comment,
    }));

  return (
    <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-sm flex items-end sm:items-center justify-center sm:p-4">
      <div className="bg-[#FAFAF8] w-full sm:max-w-lg sm:rounded-3xl rounded-t-3xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
        <div className="p-5 bg-white border-b border-[#161514]/8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img
              src={cook.avatarUrl}
              alt={cook.name}
              className="w-12 h-12 rounded-2xl object-cover"
            />
            <div>
              <div className="flex items-center gap-1.5">
                <h3 className="font-display text-lg font-bold text-[#161514]">{cook.name}</h3>
                {cook.verificationStatus === 'verified' && (
                  <ShieldCheck className="w-4 h-4 text-[#E85D2C]" />
                )}
              </div>
              <p className="text-xs text-[#161514]/65">
                {cook.neighborhood} · ★ {cook.rating.toFixed(2)} ({cook.reviewCount}) · {cook.completedOrders}{' '}
                {lang === 'fr' ? 'repas' : 'meals'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            {viewer.id !== cook.id && (
              <button
                type="button"
                onClick={() => onToggleFavorite(cook.id)}
                className={`w-10 h-10 rounded-xl flex items-center justify-center border ${
                  isFav ? 'bg-[#E85D2C]/10 border-[#E85D2C] text-[#E85D2C]' : 'border-[#161514]/10 text-[#161514]/60'
                }`}
                aria-label="Favorite cook"
              >
                <Heart className={`w-4 h-4 ${isFav ? 'fill-[#E85D2C]' : ''}`} />
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="w-10 h-10 rounded-xl hover:bg-[#F3F1ED] flex items-center justify-center"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="p-5 space-y-5 overflow-y-auto">
          <p className="text-sm text-[#161514]/80 leading-relaxed">{cook.bio}</p>

          <div className="text-xs text-[#161514]/70 space-y-1">
            <p>
              <strong>{lang === 'fr' ? 'Cuisines :' : 'Cuisines:'}</strong> {cook.cookCuisines.join(' · ')}
            </p>
            <p>
              <strong>{lang === 'fr' ? 'Disponibilités :' : 'Availability:'}</strong>{' '}
              {cook.availabilitySlots.join(' · ')}
            </p>
            <p>
              <strong>{lang === 'fr' ? 'Hygiène :' : 'Hygiene & ID:'}</strong>{' '}
              {cook.hygieneCertName || 'Verified HACCP'}
            </p>
          </div>

          {cook.signatureDishes.length > 0 && (
            <div className="space-y-2.5">
              <h4 className="text-xs font-bold text-[#161514]/60">
                {lang === 'fr' ? 'Plats signature' : 'Signature dishes'}
              </h4>
              {cook.signatureDishes.map((dish) => (
                <div
                  key={dish.id}
                  className="p-3 rounded-2xl bg-white border border-[#161514]/10 flex items-center gap-3"
                >
                  <img
                    src={dish.photoUrl}
                    alt={dish.name}
                    className="w-16 h-16 rounded-xl object-cover shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-[#161514] truncate">{dish.name}</p>
                    <p className="text-[11px] text-[#161514]/60 line-clamp-2">{dish.description}</p>
                    <p className="text-xs font-mono font-semibold text-[#E85D2C] mt-1 tabular-nums">
                      ~€{dish.typicalPrice}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onRequestFromCook(dish.name, dish.cuisine, dish.photoUrl)}
                    className="px-3 py-2 rounded-xl bg-[#161514] text-white text-xs font-semibold shrink-0"
                  >
                    {lang === 'fr' ? 'Commander' : 'Request'}
                  </button>
                </div>
              ))}
            </div>
          )}

          {cookReviews.length > 0 && (
            <div className="space-y-2">
              <h4 className="text-xs font-bold text-[#161514]/60">
                {lang === 'fr' ? 'Avis récents' : 'Recent reviews'}
              </h4>
              {cookReviews.map((rev) => (
                <div key={rev.id} className="p-3 rounded-xl bg-white border border-[#161514]/10 text-xs space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold">{rev.author} · {rev.dish}</span>
                    <span className="flex items-center gap-0.5 text-[#F4A236] font-bold">
                      <Star className="w-3 h-3 fill-[#F4A236]" /> {rev.stars}
                    </span>
                  </div>
                  <p className="text-[#161514]/70">{rev.comment}</p>
                </div>
              ))}
            </div>
          )}

          {viewer.id !== cook.id && (
            <div className="pt-2 border-t border-[#161514]/10">
              {!reportOpen ? (
                <button
                  type="button"
                  onClick={() => setReportOpen(true)}
                  className="text-xs text-red-600 font-medium flex items-center gap-1.5"
                >
                  <Flag className="w-3.5 h-3.5" />
                  {lang === 'fr' ? 'Bloquer ou signaler cet utilisateur' : 'Block or report this cook'}
                </button>
              ) : (
                <div className="space-y-2">
                  <input
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    placeholder={lang === 'fr' ? 'Motif du signalement...' : 'Reason for blocking/reporting...'}
                    className="w-full h-10 px-3 rounded-xl bg-white border border-red-200 text-xs"
                  />
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setReportOpen(false)}
                      className="px-3 py-2 rounded-lg text-xs border border-[#161514]/15"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onReportUser(cook.id, reason || 'User blocked by member');
                        onClose();
                      }}
                      className="px-3 py-2 rounded-lg text-xs bg-red-600 text-white font-semibold"
                    >
                      Confirm Block &amp; Report
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

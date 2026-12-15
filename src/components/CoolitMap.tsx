import React, { useMemo, useState } from 'react';
import { Plus } from 'lucide-react';
import type { MealRequest, Order, User } from '../types';
import type { Lang } from '../i18n';

interface CoolitMapProps {
  lang: Lang;
  city: 'Paris' | 'Lyon' | 'Marseille';
  radiusKm?: number;
  cooks: User[];
  selectedCookId: string | null;
  onSelectCook: (cook: User) => void;
  onPostRequest?: () => void;
  activeRequest?: MealRequest | null;
  activeOrder?: Order | null;
  viewerLat?: number;
  viewerLng?: number;
  compact?: boolean;
}

const CITY_CENTERS: Record<'Paris' | 'Lyon' | 'Marseille', { lat: number; lng: number }> = {
  Paris: { lat: 48.864, lng: 2.353 },
  Lyon: { lat: 45.764, lng: 4.8357 },
  Marseille: { lat: 43.2965, lng: 5.3698 },
};

export const CoolitMap: React.FC<CoolitMapProps> = ({
  lang,
  city,
  radiusKm = 5,
  cooks,
  selectedCookId,
  onSelectCook,
  onPostRequest,
  activeRequest,
  activeOrder,
  viewerLat = 48.8566,
  viewerLng = 2.3712,
  compact = false,
}) => {
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const [dragOrigin, setDragOrigin] = useState({ x: 0, y: 0 });
  const [hoveredCookId, setHoveredCookId] = useState<string | null>(null);

  const cityMeta = CITY_CENTERS[city] || CITY_CENTERS.Paris;

  const project = useMemo(() => {
    const scaleFactor = radiusKm === 2 ? 1.35 : radiusKm === 10 ? 0.72 : 1;
    return (lat: number, lng: number) => {
      const dx = ((lng - cityMeta.lng) / 0.075) * scaleFactor;
      const dy = ((cityMeta.lat - lat) / 0.05) * scaleFactor;
      const x = Math.min(89, Math.max(11, 50 + dx * 42));
      const y = Math.min(72, Math.max(18, 46 + dy * 40));
      return { x, y };
    };
  }, [cityMeta, radiusKm]);

  const userPoint = compact ? project(viewerLat, viewerLng) : { x: 52, y: 47 };

  const handlePointerDown = (e: React.PointerEvent) => {
    if ((e.target as HTMLElement).closest('button')) return;
    setDragging(true);
    setDragOrigin({ x: e.clientX - pan.x, y: e.clientY - pan.y });
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!dragging) return;
    const nextX = Math.max(-45, Math.min(45, e.clientX - dragOrigin.x));
    const nextY = Math.max(-35, Math.min(35, e.clientY - dragOrigin.y));
    setPan({ x: nextX, y: nextY });
  };

  const handlePointerUp = () => setDragging(false);

  const orderCookPoint = activeOrder ? project(activeOrder.cookLat, activeOrder.cookLng) : null;
  const orderCustPoint = activeOrder ? project(activeOrder.customerLat, activeOrder.customerLng) : null;

  return (
    <div
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerUp}
      className={`relative w-full overflow-hidden select-none bg-[#1B1714] shadow-[0_18px_40px_-18px_rgba(26,22,18,0.55)] ${
        compact ? 'h-48 rounded-2xl' : 'h-[290px] rounded-[28px]'
      } ${dragging ? 'cursor-grabbing' : 'cursor-grab'}`}
    >
      {/* Interactive Pan Layer */}
      <div
        className="absolute inset-0 transition-transform duration-150 ease-out"
        style={{ transform: `translate3d(${pan.x}px, ${pan.y}px, 0)` }}
      >
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="w-full h-full block" aria-hidden="true">
          <defs>
            <radialGradient id="coolitRadarGlow" cx="52%" cy="47%" r="55%">
              <stop offset="0%" stopColor="#ECA43E" stopOpacity="0.16" />
              <stop offset="65%" stopColor="#ECA43E" stopOpacity="0.03" />
              <stop offset="100%" stopColor="#1B1714" stopOpacity="0" />
            </radialGradient>
          </defs>

          <rect x="0" y="0" width="100" height="100" fill="#1B1714" />
          <rect x="0" y="0" width="100" height="100" fill="url(#coolitRadarGlow)" />

          {/* Subtle Olive/Charcoal Park Blocks */}
          <rect x="64" y="-4" width="22" height="34" rx="5" fill="#25241B" />
          <rect x="10" y="42" width="16" height="24" rx="4" fill="#232018" />
          <rect x="60" y="52" width="26" height="24" rx="6" fill="#242219" />

          {/* Warm Amber Street & Boulevard Lines */}
          <g stroke="#ECA43E" strokeOpacity="0.13" strokeWidth="0.65" fill="none">
            <path d="M-5,22 L105,68" />
            <path d="M18,-5 L82,105" />
            <path d="M-5,72 L105,36" />
          </g>
          <g stroke="#ECA43E" strokeOpacity="0.06" strokeWidth="0.3" fill="none">
            <path d="M0,18 L100,18" />
            <path d="M0,47 L100,47" />
            <path d="M0,74 L100,74" />
            <path d="M24,0 L24,100" />
            <path d="M52,0 L52,100" />
            <path d="M78,0 L78,100" />
          </g>

          {/* Concentric Radar Rings */}
          <circle
            cx={userPoint.x}
            cy={userPoint.y}
            r="16"
            fill="none"
            stroke="#ECA43E"
            strokeOpacity="0.22"
            strokeWidth="0.35"
            strokeDasharray="1.4 1.6"
          />
          <circle
            cx={userPoint.x}
            cy={userPoint.y}
            r="31"
            fill="none"
            stroke="#ECA43E"
            strokeOpacity="0.15"
            strokeWidth="0.35"
            strokeDasharray="1.4 1.8"
          />
          <circle
            cx={userPoint.x}
            cy={userPoint.y}
            r="46"
            fill="none"
            stroke="#ECA43E"
            strokeOpacity="0.09"
            strokeWidth="0.3"
            strokeDasharray="1.2 2"
          />

          {/* Live Order Route Arc */}
          {orderCookPoint && orderCustPoint && (
            <path
              d={`M ${orderCookPoint.x} ${orderCookPoint.y} Q ${(orderCookPoint.x + orderCustPoint.x) / 2} ${
                Math.min(orderCookPoint.y, orderCustPoint.y) - 12
              } ${orderCustPoint.x} ${orderCustPoint.y}`}
              stroke="#ECA43E"
              strokeWidth="0.9"
              strokeDasharray="2 1.4"
              fill="none"
            />
          )}
        </svg>

        {/* Center User Saffron Beacon */}
        <div
          style={{ left: `${userPoint.x}%`, top: `${userPoint.y}%` }}
          className="absolute -translate-x-1/2 -translate-y-1/2 z-10 pointer-events-none"
        >
          <div className="relative flex items-center justify-center">
            {activeRequest && (
              <span className="absolute w-10 h-10 rounded-full bg-[#ECA43E]/30 animate-ping" />
            )}
            <span className="w-6 h-6 rounded-full bg-[#ECA43E]/25 flex items-center justify-center">
              <span className="w-3.5 h-3.5 rounded-full bg-[#ECA43E] border-2 border-[#1B1714] shadow-md" />
            </span>
          </div>
        </div>

        {/* Circular Photographic Cook Pins */}
        {cooks.map((cook, idx) => {
          const fallbackCoords = [
            { x: 30, y: 31 },
            { x: 58, y: 26 },
            { x: 84, y: 40 },
            { x: 18, y: 55 },
            { x: 69, y: 67 },
            { x: 40, y: 70 },
          ];
          const pt = compact ? project(cook.lat, cook.lng) : fallbackCoords[idx % fallbackCoords.length];
          const isSelected = selectedCookId === cook.id || hoveredCookId === cook.id;
          const minPrice = cook.signatureDishes[0]?.typicalPrice || 16;

          return (
            <button
              key={cook.id}
              type="button"
              onClick={() => onSelectCook(cook)}
              onMouseEnter={() => setHoveredCookId(cook.id)}
              onMouseLeave={() => setHoveredCookId(null)}
              style={{ left: `${pt.x}%`, top: `${pt.y}%` }}
              className={`absolute -translate-x-1/2 -translate-y-1/2 z-20 transition-transform duration-150 ${
                isSelected ? 'scale-115 z-30' : 'hover:scale-110'
              }`}
              aria-label={cook.name}
            >
              <div
                className={`w-9 h-9 rounded-full p-[2px] shadow-lg transition-colors ${
                  isSelected ? 'bg-[#ECA43E]' : 'bg-white/90'
                }`}
              >
                <img
                  src={cook.avatarUrl}
                  alt={cook.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full rounded-full object-cover"
                />
              </div>
              {isSelected && (
                <div className="mt-1 px-2 py-0.5 rounded-md bg-[#1B1714]/95 border border-[#ECA43E]/40 text-white text-[10px] font-semibold whitespace-nowrap shadow-md">
                  {cook.name.replace('Chef ', '').split(' ')[0]} · €{minPrice}
                </div>
              )}
            </button>
          );
        })}
      </div>

      {/* Top-Left Radar Summary Badge */}
      <div className="absolute top-3.5 left-3.5 z-20 px-3 py-1.5 rounded-full bg-[#110E0C]/85 backdrop-blur-md border border-white/10 flex items-center gap-2">
        <span className="w-1.5 h-1.5 rounded-full bg-[#ECA43E]" />
        <span className="text-[10px] font-mono font-semibold tracking-wider text-white/90 uppercase tabular-nums">
          {cooks.length} {lang === 'fr' ? 'CUISINIERS' : 'COOKS'} · {radiusKm} KM
        </span>
      </div>

      {/* Bottom Floating Saffron CTA inside Radar Map Card */}
      {!compact && onPostRequest && (
        <div className="absolute bottom-3.5 left-3.5 right-3.5 z-20">
          <button
            type="button"
            onClick={onPostRequest}
            className="w-full h-12 rounded-2xl bg-[#ECA43E] hover:bg-[#E4972C] text-[#1A1612] font-semibold text-sm flex items-center justify-center gap-2 shadow-[0_10px_25px_-6px_rgba(236,164,62,0.5)] active:scale-[0.99] transition"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>{lang === 'fr' ? 'Publier une demande' : 'Post a request'}</span>
          </button>
        </div>
      )}
    </div>
  );
};

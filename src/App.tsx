import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Bell,
  ChefHat,
  Globe,
  Home,
  Layers,
  MapPin,
  Plus,
  Receipt,
  Shield,
  ShieldCheck,
  Sparkles,
  Star,
  User as UserIcon,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { DISH_GALLERY, type Lang } from './i18n';
import type { DatabaseState, Order, User } from './types';
import { AuthScreen } from './components/AuthScreen';
import { CoolitMap } from './components/CoolitMap';
import { RequestWizard } from './components/RequestWizard';
import { CookProfileModal } from './components/CookProfileModal';
import { NegotiationView } from './components/NegotiationView';
import { OrdersView } from './components/OrdersView';
import { CookSpaceView } from './components/CookSpaceView';
import { AdminView } from './components/AdminView';
import { ProfileView } from './components/ProfileView';
import { ArchitectureExpoModal } from './components/ArchitectureExpoModal';

type AppTab = 'explore' | 'offers' | 'orders' | 'profile' | 'cook_space' | 'admin';

function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): string {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  return (R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))).toFixed(1);
}

export default function App() {
  const [lang, setLang] = useState<Lang>('en');
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [state, setState] = useState<DatabaseState | null>(null);
  const [loading, setLoading] = useState(false);
  const [tab, setTab] = useState<AppTab>('explore');

  // Map & Home Filter State
  const [cityFilter, setCityFilter] = useState<'Paris' | 'Lyon' | 'Marseille'>('Paris');
  const [radiusKm, setRadiusKm] = useState<2 | 5 | 10>(5);
  const [selectedCookId, setSelectedCookId] = useState<string | null>(null);
  const [profileCook, setProfileCook] = useState<User | null>(null);

  // Drawers & Modals
  const [wizardOpen, setWizardOpen] = useState(false);
  const [wizardSeed, setWizardSeed] = useState<{ dish?: string; cuisine?: string; photo?: string }>({});
  const [notifOpen, setNotifOpen] = useState(false);
  const [quickMenuOpen, setQuickMenuOpen] = useState(false);
  const [archModalOpen, setArchModalOpen] = useState(false);

  const fetchBootstrap = useCallback(async (userId?: string) => {
    try {
      const url = userId ? `/api/bootstrap?userId=${encodeURIComponent(userId)}` : '/api/bootstrap';
      const res = await fetch(url);
      if (!res.ok) return;
      const data = (await res.json()) as DatabaseState;
      setState(data);
      if (userId) {
        const freshViewer = data.users.find((u) => u.id === userId);
        if (freshViewer) setCurrentUser(freshViewer);
      }
    } catch {
      // ignore transient errors
    }
  }, []);

  useEffect(() => {
    setLoading(true);
    fetchBootstrap(currentUser?.id).finally(() => setLoading(false));
  }, [currentUser?.id, fetchBootstrap]);

  useEffect(() => {
    const es = new EventSource('/api/events');
    const onStateChanged = () => {
      fetchBootstrap(currentUser?.id);
    };
    es.addEventListener('state_changed', onStateChanged);
    return () => {
      es.removeEventListener('state_changed', onStateChanged);
      es.close();
    };
  }, [currentUser?.id, fetchBootstrap]);

  const handleAuthenticated = (user: User) => {
    setCurrentUser(user);
    setCityFilter(user.city || 'Paris');
    if (user.role === 'cook') setTab('cook_space');
    else if (user.role === 'admin') setTab('admin');
    else setTab('explore');
  };

  const handleQuickSwitchDemo = async (email: string) => {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password: 'DEMO_BYPASS' }),
    });
    const data = await res.json();
    if (res.ok && data.user) {
      setQuickMenuOpen(false);
      handleAuthenticated(data.user);
    }
  };

  const handleToggleFavorite = async (cookId: string) => {
    if (!currentUser) return;
    const exists = currentUser.favoriteCookIds.includes(cookId);
    const next = exists
      ? currentUser.favoriteCookIds.filter((id) => id !== cookId)
      : [...currentUser.favoriteCookIds, cookId];
    await fetch(`/api/users/${currentUser.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ favoriteCookIds: next }),
    });
    fetchBootstrap(currentUser.id);
  };

  const handleReportUser = async (targetUserId: string, reason: string) => {
    if (!currentUser) return;
    await fetch('/api/reports', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reporterId: currentUser.id, targetUserId, reason }),
    });
    fetchBootstrap(currentUser.id);
  };

  const handleDeleteAccount = async () => {
    if (!currentUser) return;
    await fetch(`/api/users/${currentUser.id}`, { method: 'DELETE' });
    setCurrentUser(null);
    setTab('explore');
  };

  const handleReorder = (order: Order) => {
    setWizardSeed({ dish: order.dishName, cuisine: order.cuisine, photo: order.photoUrl });
    setWizardOpen(true);
  };

  const verifiedCooks = useMemo(() => {
    if (!state || !currentUser) return [];
    const list = state.users.filter((u) => {
      if (u.role !== 'cook' || u.verificationStatus !== 'verified') return false;
      if (currentUser.blockedUserIds.includes(u.id)) return false;
      return true;
    });
    const inCity = list.filter((u) => u.city === cityFilter);
    return inCity.length > 0 ? inCity : list;
  }, [state, currentUser, cityFilter]);

  const myOpenRequest = useMemo(() => {
    if (!state || !currentUser) return null;
    return state.requests.find((r) => r.customerId === currentUser.id && r.status === 'open') || null;
  }, [state, currentUser]);

  const myOpenOfferCount = useMemo(() => {
    if (!state || !currentUser) return 0;
    const myReqIds = new Set(
      state.requests.filter((r) => r.customerId === currentUser.id && r.status === 'open').map((r) => r.id)
    );
    return state.offers.filter(
      (o) =>
        myReqIds.has(o.requestId) &&
        o.status !== 'closed' &&
        o.status !== 'declined' &&
        o.status !== 'expired'
    ).length;
  }, [state, currentUser]);

  const unreadNotifs = useMemo(
    () => (state?.notifications || []).filter((n) => !n.read).length,
    [state]
  );

  if (!currentUser || !state) {
    return (
      <>
        <AuthScreen
          lang={lang}
          onToggleLang={() => setLang((l) => (l === 'en' ? 'fr' : 'en'))}
          onAuthenticated={handleAuthenticated}
          onOpenArchitecture={() => setArchModalOpen(true)}
        />
        {archModalOpen && <ArchitectureExpoModal onClose={() => setArchModalOpen(false)} />}
      </>
    );
  }

  const navTabs: { id: AppTab; label: string; icon: typeof Home; badge?: number }[] =
    currentUser.role === 'admin'
      ? [
          { id: 'admin', label: 'Admin', icon: Shield },
          { id: 'profile', label: lang === 'fr' ? 'Profil' : 'Profile', icon: UserIcon },
        ]
      : currentUser.role === 'cook'
      ? [
          { id: 'cook_space', label: lang === 'fr' ? 'Chef' : 'Cook Space', icon: ChefHat },
          { id: 'orders', label: lang === 'fr' ? 'Commandes' : 'Orders', icon: Receipt },
          { id: 'profile', label: lang === 'fr' ? 'Profil' : 'Profile', icon: UserIcon },
        ]
      : [
          { id: 'explore', label: lang === 'fr' ? 'Accueil' : 'Home', icon: Home },
          {
            id: 'offers',
            label: lang === 'fr' ? 'Demandes' : 'Requests',
            icon: UtensilsCrossed,
            badge: myOpenOfferCount,
          },
          { id: 'orders', label: lang === 'fr' ? 'Commandes' : 'Orders', icon: Receipt },
          { id: 'profile', label: lang === 'fr' ? 'Profil' : 'Profile', icon: UserIcon },
        ];

  const firstName = currentUser.name.replace('Chef ', '').split(' ')[0];
  const initial = firstName.charAt(0).toUpperCase();

  return (
    <div className="min-h-screen bg-[#EAE0D0] text-[#1A1612] flex justify-center">
      {/* Mobile-First Premium App Shell */}
      <div className="w-full max-w-[460px] min-h-screen bg-[#FBF8F3] sm:shadow-[0_24px_80px_-24px_rgba(26,22,18,0.25)] relative flex flex-col">
        {/* Minimal Editorial Top Header matching screenshot */}
        <header className="sticky top-0 z-40 px-5 pt-4 pb-3 bg-[#FBF8F3]/95 backdrop-blur-md flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() =>
              setTab(
                currentUser.role === 'cook'
                  ? 'cook_space'
                  : currentUser.role === 'admin'
                  ? 'admin'
                  : 'explore'
              )
            }
            className="flex items-center gap-2.5 shrink-0"
          >
            <span className="w-8 h-8 rounded-full bg-[#1A1612] flex items-center justify-center shadow-sm">
              <span className="w-3.5 h-3.5 rounded-full border-2 border-[#ECA43E] flex items-center justify-center">
                <span className="w-1 h-1 rounded-full bg-[#ECA43E]" />
              </span>
            </span>
            <span className="font-editorial text-xl font-bold tracking-tight text-[#1A1612]">
              COOLIT
            </span>
          </button>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() =>
                setCityFilter((c) => (c === 'Paris' ? 'Lyon' : c === 'Lyon' ? 'Marseille' : 'Paris'))
              }
              className="h-9 px-3 rounded-full bg-white border border-[#1A1612]/10 text-xs font-semibold text-[#1A1612] flex items-center gap-1.5 shadow-2xs"
            >
              <MapPin className="w-3.5 h-3.5 text-[#EE6136]" />
              <span>{cityFilter}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setNotifOpen((v) => !v);
                fetch('/api/notifications/read', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ userId: currentUser.id }),
                }).then(() => fetchBootstrap(currentUser.id));
              }}
              className="relative w-9 h-9 rounded-full bg-white border border-[#1A1612]/10 flex items-center justify-center text-[#1A1612]"
              aria-label="Notifications"
            >
              <Bell className="w-4 h-4" />
              {unreadNotifs > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-[#EE6136] text-white text-[9px] font-bold flex items-center justify-center tabular-nums">
                  {unreadNotifs}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setQuickMenuOpen(true)}
              className="w-9 h-9 rounded-full bg-[#EFE7DB] border border-[#1A1612]/10 text-xs font-bold text-[#1A1612] flex items-center justify-center"
              aria-label="Account & demo switcher"
            >
              {initial}
            </button>
          </div>
        </header>

        {/* Main Scrollable Content */}
        <main className="flex-1 pb-28">
          {loading && !state ? (
            <div className="p-10 text-center text-sm text-[#786F66]">Loading COOLIT...</div>
          ) : (
            <>
              {/* HOME / EXPLORE VIEW */}
              {tab === 'explore' && currentUser.role === 'customer' && (
                <div className="px-5 pt-2 space-y-6">
                  {/* Editorial Hero Greeting */}
                  <section className="space-y-3">
                    <p className="text-[11px] font-semibold tracking-[0.14em] text-[#786F66] uppercase">
                      {cityFilter.toUpperCase()} · {lang === 'fr' ? 'CE SOIR' : 'TONIGHT'}
                    </p>
                    <h1 className="font-editorial text-[34px] leading-[1.06] font-semibold tracking-tight text-[#1A1612]">
                      {lang === 'fr' ? 'Le goût de la maison,' : 'The taste of home,'}
                      <br />
                      <span className="text-[#EE6136]">
                        {lang === 'fr' ? 'à quelques rues.' : 'a few streets away.'}
                      </span>
                    </h1>
                    <p className="text-[13.5px] leading-relaxed text-[#6E655D]">
                      {lang === 'fr'
                        ? `${firstName}, proposez votre prix pour le plat qui vous manque. Nos cuisiniers voisins répondent en quelques minutes.`
                        : `${firstName}, name your price for the dish you miss. Home cooks nearby answer in minutes.`}
                    </p>
                    <div className="flex items-center gap-2.5 pt-0.5">
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#EFE9DF] border border-[#1A1612]/10 text-[10px] font-bold tracking-wider text-[#5A524B] uppercase">
                        <ShieldCheck className="w-3 h-3 text-[#4F7955]" />
                        {lang === 'fr' ? 'VÉRIFIÉ' : 'VERIFIED'}
                      </span>
                      <span className="text-xs text-[#6E655D]">
                        {lang === 'fr'
                          ? 'Identité & hygiène contrôlées'
                          : 'Every cook ID-checked and hygiene-verified'}
                      </span>
                    </div>
                  </section>

                  {/* Cooks Around You + Radius Selector */}
                  <section className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-semibold tracking-[0.12em] text-[#786F66] uppercase">
                        {lang === 'fr' ? 'CUISINIERS AUTOUR' : 'COOKS AROUND YOU'}
                      </span>
                      <div className="flex items-center gap-1.5">
                        {([2, 5, 10] as const).map((km) => (
                          <button
                            key={km}
                            type="button"
                            onClick={() => setRadiusKm(km)}
                            className={`px-3 py-1 rounded-full text-[11px] font-semibold tabular-nums transition ${
                              radiusKm === km
                                ? 'bg-[#1A1612] text-white'
                                : 'bg-white border border-[#1A1612]/10 text-[#6E655D]'
                            }`}
                          >
                            {km} km
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Dark Espresso Radar Map Card */}
                    <CoolitMap
                      lang={lang}
                      city={cityFilter}
                      radiusKm={radiusKm}
                      cooks={verifiedCooks}
                      selectedCookId={selectedCookId}
                      onSelectCook={(cook) => {
                        setSelectedCookId(cook.id);
                        setProfileCook(cook);
                      }}
                      onPostRequest={() => {
                        setWizardSeed({});
                        setWizardOpen(true);
                      }}
                      activeRequest={myOpenRequest}
                      viewerLat={currentUser.lat}
                      viewerLng={currentUser.lng}
                    />
                  </section>

                  {/* Live Request Status Card */}
                  {myOpenRequest ? (
                    <button
                      type="button"
                      onClick={() => setTab('offers')}
                      className="w-full p-4 rounded-2xl bg-white border border-[#1A1612]/8 shadow-[0_8px_24px_-12px_rgba(26,22,18,0.14)] flex items-center gap-3.5 text-left hover:border-[#ECA43E] transition"
                    >
                      <div className="w-11 h-11 rounded-xl bg-[#ECA43E] flex items-center justify-center text-[#1A1612] font-mono font-bold text-sm shrink-0 tabular-nums">
                        €{myOpenRequest.offeredPrice}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-bold text-[#1A1612] truncate">
                          {myOpenRequest.dishName}
                        </p>
                        <p className="text-xs text-[#6E655D]">
                          {myOpenOfferCount}{' '}
                          {lang === 'fr'
                            ? 'offres en direct · Appuyez pour négocier'
                            : 'live offers waiting · Tap to negotiate'}
                        </p>
                      </div>
                      <ArrowUpRight className="w-4 h-4 text-[#EE6136] shrink-0" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setWizardSeed({});
                        setWizardOpen(true);
                      }}
                      className="w-full p-4 rounded-2xl bg-white border border-[#1A1612]/8 shadow-[0_8px_24px_-12px_rgba(26,22,18,0.14)] flex items-center gap-3.5 text-left hover:border-[#ECA43E] transition"
                    >
                      <div className="w-11 h-11 rounded-xl bg-[#ECA43E] flex items-center justify-center text-[#1A1612] shrink-0">
                        <Plus className="w-5 h-5" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-bold text-[#1A1612]">
                          {lang === 'fr' ? 'Aucune demande ouverte' : 'No request open right now'}
                        </p>
                        <p className="text-xs text-[#6E655D]">
                          {lang === 'fr'
                            ? 'Indiquez un plat et votre budget — réponse en minutes.'
                            : 'Name a dish and your price — cooks answer in minutes.'}
                        </p>
                      </div>
                      <ArrowUpRight className="w-4 h-4 text-[#EE6136] shrink-0" />
                    </button>
                  )}

                  {/* Student-Friendly Quick Presets */}
                  <section className="p-4 rounded-2xl bg-[#F4EDE2] border border-[#1A1612]/8 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold tracking-[0.1em] text-[#786F66] uppercase flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-[#EE6136]" />
                        {lang === 'fr' ? 'FORMULES ÉTUDIANTES' : 'STUDENT-FRIENDLY PICKS'}
                      </span>
                      <span className="text-[11px] font-mono font-semibold text-[#EE6136]">€10–€18</span>
                    </div>
                    <div className="flex gap-2 overflow-x-auto no-scrollbar">
                      {[
                        {
                          label: lang === 'fr' ? 'Pad Thai étudiant · €14' : 'Student Pad Thai · €14',
                          dish: 'Homemade Pad Thai',
                          cuisine: 'Thai',
                          photo: DISH_GALLERY[2].url,
                        },
                        {
                          label: lang === 'fr' ? 'Batch 4 portions · €12/pers' : '4-Day Meal Prep · €12/pers',
                          dish: 'Couscous Family Batch',
                          cuisine: 'Maghrebi',
                          photo: DISH_GALLERY[0].url,
                        },
                        {
                          label: lang === 'fr' ? 'Cuisiner ensemble · €10' : 'Cook with me · €10',
                          dish: 'Thieboudienne Workshop',
                          cuisine: 'Senegalese',
                          photo: DISH_GALLERY[3].url,
                        },
                      ].map((preset) => (
                        <button
                          key={preset.label}
                          type="button"
                          onClick={() => {
                            setWizardSeed({
                              dish: preset.dish,
                              cuisine: preset.cuisine,
                              photo: preset.photo,
                            });
                            setWizardOpen(true);
                          }}
                          className="shrink-0 px-3.5 py-2 rounded-xl bg-white border border-[#1A1612]/10 text-xs font-semibold text-[#1A1612] hover:border-[#EE6136] transition"
                        >
                          {preset.label}
                        </button>
                      ))}
                    </div>
                  </section>

                  {/* NEARBY — Cooks you'll love Carousel */}
                  <section className="space-y-3">
                    <div className="flex items-end justify-between">
                      <div>
                        <p className="text-[10px] font-semibold tracking-[0.14em] text-[#786F66] uppercase">
                          {lang === 'fr' ? 'À PROXIMITÉ' : 'NEARBY'}
                        </p>
                        <h2 className="font-editorial text-2xl font-semibold text-[#1A1612]">
                          {lang === 'fr' ? 'Cuisiniers coups de cœur' : "Cooks you'll love"}
                        </h2>
                      </div>
                      <span className="text-xs font-semibold text-[#EE6136]">{cityFilter}</span>
                    </div>

                    <div className="flex gap-3.5 overflow-x-auto no-scrollbar pb-2 -mx-5 px-5">
                      {verifiedCooks.map((cook) => {
                        const dish = cook.signatureDishes[0];
                        const dist = haversineKm(currentUser.lat, currentUser.lng, cook.lat, cook.lng);
                        return (
                          <button
                            key={cook.id}
                            type="button"
                            onClick={() => setProfileCook(cook)}
                            className="shrink-0 w-[184px] rounded-2xl bg-white border border-[#1A1612]/8 shadow-[0_10px_24px_-14px_rgba(26,22,18,0.18)] overflow-hidden text-left group"
                          >
                            <div className="h-28 relative overflow-hidden">
                              <img
                                src={dish?.photoUrl || cook.avatarUrl}
                                alt={dish?.name || cook.name}
                                className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                              />
                              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />
                              <span className="absolute bottom-2 left-2.5 px-2.5 py-0.5 rounded-full bg-black/55 backdrop-blur-xs text-[10px] font-semibold text-white">
                                {cook.cookCuisines[0] || 'Home'}
                              </span>
                            </div>
                            <div className="p-3 space-y-1">
                              <div className="flex items-center justify-between gap-1">
                                <span className="text-sm font-bold text-[#1A1612] truncate">
                                  {cook.name.replace('Chef ', '').split(' ')[0]}
                                </span>
                                <span className="flex items-center gap-0.5 text-xs font-bold text-[#1A1612] tabular-nums">
                                  <Star className="w-3 h-3 fill-[#ECA43E] text-[#ECA43E]" />
                                  {cook.rating.toFixed(1)}
                                </span>
                              </div>
                              <p className="text-[11px] text-[#786F66] truncate">
                                {dish?.name || cook.neighborhood}
                              </p>
                              <div className="flex items-center justify-between pt-1 text-xs">
                                <span className="font-bold text-[#1A1612] tabular-nums">
                                  €{dish?.typicalPrice || 18}
                                  <span className="font-normal text-[#786F66]">/pers</span>
                                </span>
                                <span className="text-[11px] text-[#786F66] tabular-nums">{dist} km</span>
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </section>

                  {/* Dark Espresso HOW COOLIT WORKS Card */}
                  <section className="p-6 rounded-[28px] bg-[#1B1714] text-white space-y-5 shadow-[0_20px_40px_-20px_rgba(26,22,18,0.65)]">
                    <p className="text-[10px] font-bold tracking-[0.14em] text-[#ECA43E] uppercase">
                      {lang === 'fr' ? 'COMMENT ÇA MARCHE' : 'HOW COOLIT WORKS'}
                    </p>

                    <div className="space-y-4">
                      {[
                        {
                          num: '01',
                          title: lang === 'fr' ? 'Vous fixez votre prix' : 'You name the price',
                          desc:
                            lang === 'fr'
                              ? 'Le plat, les portions, le lieu — et votre budget. Aucun tarif imposé.'
                              : "The dish, the portions, the place — and what you're ready to pay. No menu prices to accept.",
                        },
                        {
                          num: '02',
                          title: lang === 'fr' ? 'Les cuisiniers répondent' : 'Nearby cooks answer',
                          desc:
                            lang === 'fr'
                              ? 'Ils acceptent, contre-proposent ou passent. Prix cuisine, courses et heure affichés.'
                              : 'Accept, counter or pass. You see cooking price, groceries and ready time side by side.',
                        },
                        {
                          num: '03',
                          title: lang === 'fr' ? 'Vous choisissez et savourez' : 'You choose and eat',
                          desc:
                            lang === 'fr'
                              ? 'Un clic verrouille votre cuisinier. Suivez la préparation en direct puis notez.'
                              : 'One tap locks your cook, the others close. Follow the order live, then rate each other.',
                        },
                      ].map((step) => (
                        <div key={step.num} className="flex items-start gap-3.5">
                          <span className="font-editorial text-sm font-semibold text-[#ECA43E] tabular-nums pt-0.5">
                            {step.num}
                          </span>
                          <div>
                            <h3 className="text-sm font-bold text-white">{step.title}</h3>
                            <p className="text-xs text-white/65 leading-relaxed mt-0.5">{step.desc}</p>
                          </div>
                        </div>
                      ))}
                    </div>

                    <p className="pt-3 border-t border-white/10 text-[11px] text-white/50 leading-relaxed">
                      {lang === 'fr'
                        ? 'Chaque cuisinier est vérifié (ID & hygiène HACCP). L’adresse exacte reste privée jusqu’à l’accord.'
                        : 'Every cook is ID-checked and hygiene-verified before their first order. Exact address stays private until acceptance.'}
                    </p>
                  </section>
                </div>
              )}

              {tab === 'offers' && (
                <NegotiationView
                  lang={lang}
                  viewer={currentUser}
                  requests={state.requests}
                  offers={state.offers}
                  users={state.users}
                  config={state.config}
                  onRefresh={() => fetchBootstrap(currentUser.id)}
                  onViewCook={(c) => setProfileCook(c)}
                  onOpenWizard={() => {
                    setWizardSeed({});
                    setWizardOpen(true);
                  }}
                  onOrderCreated={() => setTab('orders')}
                />
              )}

              {tab === 'orders' && (
                <OrdersView
                  lang={lang}
                  viewer={currentUser}
                  orders={state.orders}
                  users={state.users}
                  onRefresh={() => fetchBootstrap(currentUser.id)}
                  onReorder={handleReorder}
                />
              )}

              {tab === 'cook_space' && currentUser.role === 'cook' && (
                <CookSpaceView
                  lang={lang}
                  cook={currentUser}
                  requests={state.requests}
                  offers={state.offers}
                  orders={state.orders}
                  config={state.config}
                  onRefresh={() => fetchBootstrap(currentUser.id)}
                  onOpenOrdersTab={() => setTab('orders')}
                />
              )}

              {tab === 'admin' && currentUser.role === 'admin' && (
                <AdminView
                  lang={lang}
                  users={state.users}
                  orders={state.orders}
                  reports={state.reports}
                  config={state.config}
                  onRefresh={() => fetchBootstrap(currentUser.id)}
                />
              )}

              {tab === 'profile' && (
                <ProfileView
                  lang={lang}
                  user={currentUser}
                  users={state.users}
                  onRefresh={() => fetchBootstrap(currentUser.id)}
                  onLogout={() => setCurrentUser(null)}
                  onDeleteAccount={handleDeleteAccount}
                  onViewCook={(c) => setProfileCook(c)}
                />
              )}
            </>
          )}
        </main>

        {/* Floating Rounded Bottom Dock matching screenshot */}
        <div className="fixed bottom-3 left-0 right-0 z-40 flex justify-center px-4 pointer-events-none">
          <nav
            aria-label="Primary mobile navigation"
            className="pointer-events-auto w-full max-w-[428px] bg-white/95 backdrop-blur-md rounded-[26px] border border-[#1A1612]/10 shadow-[0_14px_34px_-10px_rgba(26,22,18,0.25)] p-1.5 flex items-center justify-between gap-1"
          >
            {navTabs.map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={`relative flex-1 min-h-[48px] py-1.5 rounded-[20px] flex flex-col items-center justify-center gap-0.5 transition ${
                    active ? 'bg-[#1A1612] text-white shadow-sm' : 'text-[#786F66] hover:text-[#1A1612]'
                  }`}
                >
                  {active && (
                    <span className="absolute -top-0.5 w-1 h-1 rounded-full bg-[#ECA43E]" />
                  )}
                  <Icon className="w-[18px] h-[18px]" />
                  <span className="text-[10px] font-semibold tracking-tight">{item.label}</span>
                  {item.badge !== undefined && item.badge > 0 && (
                    <span className="absolute top-1 right-2.5 min-w-[15px] h-[15px] px-1 rounded-full bg-[#EE6136] text-white text-[9px] font-bold flex items-center justify-center tabular-nums">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Account, Demo Switcher, Language & Expo Drawer */}
        {quickMenuOpen && (
          <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center sm:p-4">
            <div className="bg-[#FBF8F3] w-full max-w-[440px] rounded-t-3xl sm:rounded-3xl p-5 space-y-4 shadow-2xl">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-editorial text-lg font-bold text-[#1A1612]">
                    {currentUser.name}
                  </h3>
                  <p className="text-xs text-[#786F66]">
                    {currentUser.email} · {currentUser.role.toUpperCase()}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setQuickMenuOpen(false)}
                  className="w-9 h-9 rounded-full bg-white border border-[#1A1612]/10 flex items-center justify-center"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-2">
                <p className="text-[11px] font-bold tracking-wider text-[#786F66] uppercase">
                  {lang === 'fr' ? 'Changer de rôle démo' : 'Switch Demo Role'}
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { email: 'camille@coolit.fr', label: 'Customer (Camille)' },
                    { email: 'nadia@coolit.fr', label: 'Cook (Nadia)' },
                    { email: 'matteo@coolit.fr', label: 'Pending Cook' },
                    { email: 'admin@coolit.fr', label: 'Admin COOLIT' },
                  ].map((d) => (
                    <button
                      key={d.email}
                      type="button"
                      onClick={() => handleQuickSwitchDemo(d.email)}
                      className={`p-3 rounded-xl text-left text-xs font-semibold border transition ${
                        currentUser.email === d.email
                          ? 'bg-[#1A1612] text-white border-[#1A1612]'
                          : 'bg-white border-[#1A1612]/10 text-[#1A1612]'
                      }`}
                    >
                      {d.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setLang((l) => (l === 'en' ? 'fr' : 'en'))}
                  className="flex-1 h-11 rounded-xl bg-white border border-[#1A1612]/10 text-xs font-semibold flex items-center justify-center gap-1.5"
                >
                  <Globe className="w-4 h-4 text-[#EE6136]" />
                  {lang === 'fr' ? 'Passer en Anglais' : 'Switch to Français'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setQuickMenuOpen(false);
                    setArchModalOpen(true);
                  }}
                  className="flex-1 h-11 rounded-xl bg-white border border-[#1A1612]/10 text-xs font-semibold flex items-center justify-center gap-1.5"
                >
                  <Layers className="w-4 h-4 text-[#ECA43E]" />
                  Expo &amp; Schema
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Modals */}
        {wizardOpen && (
          <RequestWizard
            lang={lang}
            user={currentUser}
            initialDishName={wizardSeed.dish}
            initialCuisine={wizardSeed.cuisine}
            initialPhotoUrl={wizardSeed.photo}
            onClose={() => setWizardOpen(false)}
            onCreated={() => {
              setWizardOpen(false);
              fetchBootstrap(currentUser.id);
              setTab('offers');
            }}
          />
        )}

        {profileCook && (
          <CookProfileModal
            lang={lang}
            cook={profileCook}
            viewer={currentUser}
            orders={state.orders}
            onClose={() => setProfileCook(null)}
            onToggleFavorite={handleToggleFavorite}
            onReportUser={handleReportUser}
            onRequestFromCook={(dish, cuisine, photo) => {
              setProfileCook(null);
              setWizardSeed({ dish, cuisine, photo });
              setWizardOpen(true);
            }}
          />
        )}

        {notifOpen && (
          <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex justify-center items-end sm:items-center sm:p-4">
            <div className="bg-[#FBF8F3] w-full max-w-[440px] max-h-[75vh] rounded-t-3xl sm:rounded-3xl p-5 shadow-2xl flex flex-col">
              <div className="flex items-center justify-between pb-3 border-b border-[#1A1612]/10">
                <h3 className="font-editorial text-lg font-bold">Notifications</h3>
                <button
                  type="button"
                  onClick={() => setNotifOpen(false)}
                  className="w-9 h-9 rounded-full bg-white border border-[#1A1612]/10 flex items-center justify-center"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto py-3 space-y-2.5">
                {state.notifications.length === 0 ? (
                  <p className="text-xs text-[#786F66] text-center py-8">No notifications yet.</p>
                ) : (
                  state.notifications.map((n) => (
                    <div key={n.id} className="p-3.5 rounded-2xl bg-white border border-[#1A1612]/8 text-xs">
                      <p className="font-bold text-[#1A1612]">{n.title}</p>
                      <p className="text-[#6E655D] mt-0.5">{n.body}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {archModalOpen && <ArchitectureExpoModal onClose={() => setArchModalOpen(false)} />}
      </div>
    </div>
  );
}

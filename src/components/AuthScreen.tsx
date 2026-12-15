import React, { useState } from 'react';
import {
  ChefHat,
  Eye,
  EyeOff,
  FileCheck2,
  Globe,
  Lock,
  Mail,
  MapPin,
  Phone,
  Shield,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { ALLERGIES, CUISINES, DIETS, DISH_GALLERY, copy, type Lang } from '../i18n';
import type { User, UserRole } from '../types';

interface AuthScreenProps {
  lang: Lang;
  onToggleLang: () => void;
  onAuthenticated: (user: User) => void;
  onOpenArchitecture: () => void;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({
  lang,
  onToggleLang,
  onAuthenticated,
  onOpenArchitecture,
}) => {
  const t = copy[lang];
  const [mode, setMode] = useState<'login' | 'signup' | 'forgot'>('login');
  const [role, setRole] = useState<Exclude<UserRole, 'admin'>>('customer');
  const [email, setEmail] = useState('camille@coolit.fr');
  const [password, setPassword] = useState('password123');
  const [showPassword, setShowPassword] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('+33 6 ');
  const [city, setCity] = useState<'Paris' | 'Lyon' | 'Marseille'>('Paris');
  const [address, setAddress] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('/src/assets/images/cook_portrait_warm_1797362752778.jpg');
  const [selectedCuisines, setSelectedCuisines] = useState<string[]>(['French', 'Maghrebi']);
  const [selectedDiets, setSelectedDiets] = useState<string[]>([]);
  const [selectedAllergies, setSelectedAllergies] = useState<string[]>([]);
  // Cook fields
  const [bio, setBio] = useState('');
  const [serviceAreaKm, setServiceAreaKm] = useState(5);
  const [idDocName, setIdDocName] = useState('CNI_Document_2026.pdf');
  const [hygieneDocName, setHygieneDocName] = useState('Formation_HACCP_2026.pdf');
  const [gdprAccepted, setGdprAccepted] = useState(true);
  const [legalModal, setLegalModal] = useState<'privacy' | 'terms' | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  const toggleItem = (list: string[], setList: (v: string[]) => void, item: string) => {
    setList(list.includes(item) ? list.filter((i) => i !== item) : [...list, item]);
  };

  const handleLogin = async (e?: React.FormEvent, demoEmail?: string) => {
    e?.preventDefault();
    setError('');
    setInfo('');
    setLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: demoEmail || email,
          password: demoEmail ? 'DEMO_BYPASS' : password,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Authentication failed');
      onAuthenticated(data.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in');
    } finally {
      setLoading(false);
    }
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setInfo('');
    if (!gdprAccepted) {
      setError(t.gdprRequired);
      return;
    }
    setLoading(true);
    try {
      const res = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          role,
          email,
          password,
          name,
          phone,
          city,
          address,
          avatarUrl,
          cuisines: selectedCuisines,
          cookCuisines: selectedCuisines,
          diet: selectedDiets,
          allergies: selectedAllergies,
          bio,
          serviceAreaKm,
          idDocumentName: role === 'cook' ? idDocName : undefined,
          hygieneCertName: role === 'cook' ? hygieneDocName : undefined,
          gdprAccepted,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Signup failed');
      onAuthenticated(data.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to register');
    } finally {
      setLoading(false);
    }
  };

  const handleForgot = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      setInfo(data.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#EAE0D0] text-[#1A1612] flex justify-center">
      <div className="w-full max-w-[460px] min-h-screen bg-[#FBF8F3] sm:shadow-[0_24px_80px_-24px_rgba(26,22,18,0.25)] flex flex-col">
        {/* Top Editorial Hero Banner */}
        <div className="relative bg-[#1B1714] text-white px-6 pt-6 pb-8 rounded-b-[32px] overflow-hidden">
          <img
            src="/src/assets/images/dish_couscous_royal_1797362751948.jpg"
            alt="Home cooked meal on ceramic plate"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover opacity-35"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#1B1714] via-[#1B1714]/75 to-[#1B1714]/50" />

          <div className="relative z-10 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-full bg-[#ECA43E] flex items-center justify-center">
                <UtensilsCrossed className="w-4 h-4 text-[#1A1612]" />
              </span>
              <span className="font-editorial text-xl font-bold tracking-tight whitespace-nowrap">
                COOLIT
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onOpenArchitecture}
                className="px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-[11px] font-medium text-white backdrop-blur-md transition whitespace-nowrap"
              >
                Expo &amp; Schema
              </button>
              <button
                type="button"
                onClick={onToggleLang}
                className="px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-[11px] font-semibold text-white backdrop-blur-md flex items-center gap-1 transition"
              >
                <Globe className="w-3 h-3" />
                {lang.toUpperCase()}
              </button>
            </div>
          </div>

          <div className="relative z-10 mt-6 space-y-2">
            <p className="text-[10px] font-semibold tracking-[0.14em] text-[#ECA43E] uppercase">
              {lang === 'fr' ? 'PARIS · LYON · MARSEILLE' : 'PARIS · LYON · MARSEILLE'}
            </p>
            <h1 className="font-editorial text-3xl font-semibold leading-[1.08]">
              {lang === 'fr' ? 'Le goût de la maison,' : 'The taste of home,'}
              <br />
              <span className="text-[#EE6136]">
                {lang === 'fr' ? 'à prix étudiant & juste.' : 'a few streets away.'}
              </span>
            </h1>
            <p className="text-xs text-white/75 leading-relaxed">
              {t.subtitle}
            </p>
          </div>
        </div>

        {/* Auth Form Body */}
        <div className="p-6 flex-1 flex flex-col justify-start">
        {/* Segmented Auth Tabs */}
        <div className="flex items-center gap-1 p-1 bg-[#F3F1ED] rounded-xl mb-6">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setError('');
              setInfo('');
            }}
            className={`flex-1 py-2.5 text-sm font-semibold rounded-lg transition ${
              mode === 'login'
                ? 'bg-white text-[#161514] shadow-sm'
                : 'text-[#161514]/60 hover:text-[#161514]'
            }`}
          >
            {t.login}
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('signup');
              setError('');
              setInfo('');
            }}
            className={`flex-1 py-2.5 text-sm font-semibold rounded-lg transition ${
              mode === 'signup'
                ? 'bg-white text-[#161514] shadow-sm'
                : 'text-[#161514]/60 hover:text-[#161514]'
            }`}
          >
            {t.signup}
          </button>
        </div>

        {error && (
          <div className="mb-4 p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
            {error}
          </div>
        )}
        {info && (
          <div className="mb-4 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 font-medium">
            {info}
          </div>
        )}

        {mode === 'login' && (
          <form onSubmit={(e) => handleLogin(e)} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-[#161514]/70 mb-1.5">Email</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#161514]/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full h-12 pl-10 pr-4 rounded-xl bg-white border border-[#161514]/12 text-sm focus:outline-none focus:border-[#E85D2C]"
                  placeholder="camille@coolit.fr"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-medium text-[#161514]/70">
                  {lang === 'fr' ? 'Mot de passe' : 'Password'}
                </label>
                <button
                  type="button"
                  onClick={() => setMode('forgot')}
                  className="text-xs font-medium text-[#E85D2C] hover:underline"
                >
                  {t.forgotPassword}
                </button>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#161514]/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full h-12 pl-10 pr-11 rounded-xl bg-white border border-[#161514]/12 text-sm focus:outline-none focus:border-[#E85D2C]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 flex items-center justify-center text-[#161514]/50"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full h-12 rounded-xl bg-[#E85D2C] hover:bg-[#D64E1F] text-white text-sm font-semibold shadow-sm transition active:scale-[0.99] disabled:opacity-50"
            >
              {loading ? '...' : t.login}
            </button>

            {/* Instant Demo Accounts */}
            <div className="pt-5 border-t border-[#161514]/10 space-y-2.5">
              <p className="text-xs font-semibold text-[#161514]/70">
                {lang === 'fr' ? 'Comptes démo (1 clic pour tester)' : 'One-tap Demo Accounts'}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {[
                  {
                    email: 'camille@coolit.fr',
                    title: 'Camille Laurent',
                    sub: lang === 'fr' ? 'Cliente · Paris 11e' : 'Customer · Paris 11e',
                  },
                  {
                    email: 'nadia@coolit.fr',
                    title: 'Chef Nadia Benali',
                    sub: lang === 'fr' ? 'Cuisinière Vérifiée' : 'Verified Cook · Belleville',
                  },
                  {
                    email: 'matteo@coolit.fr',
                    title: 'Chef Matteo Rossi',
                    sub: lang === 'fr' ? 'En attente d’approbation' : 'Pending Verification Cook',
                  },
                  {
                    email: 'admin@coolit.fr',
                    title: 'Claire Moreau',
                    sub: 'Admin COOLIT',
                  },
                ].map((demo) => (
                  <button
                    key={demo.email}
                    type="button"
                    onClick={() => handleLogin(undefined, demo.email)}
                    className="text-left p-3 rounded-xl bg-[#F3F1ED] hover:bg-[#EAE6DF] border border-[#161514]/8 transition"
                  >
                    <p className="text-xs font-semibold text-[#161514]">{demo.title}</p>
                    <p className="text-[11px] text-[#161514]/60">{demo.sub}</p>
                  </button>
                ))}
              </div>
            </div>
          </form>
        )}

        {mode === 'forgot' && (
          <form onSubmit={handleForgot} className="space-y-4">
            <h2 className="font-display text-xl font-bold">{t.forgotPassword}</h2>
            <p className="text-xs text-[#161514]/65">
              {lang === 'fr'
                ? 'Entrez votre email pour recevoir un lien de réinitialisation.'
                : 'Enter your account email and we will send a recovery link.'}
            </p>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full h-12 px-4 rounded-xl bg-white border border-[#161514]/12 text-sm"
              placeholder="camille@coolit.fr"
            />
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setMode('login')}
                className="flex-1 h-12 rounded-xl border border-[#161514]/15 text-sm font-medium"
              >
                {lang === 'fr' ? 'Retour' : 'Back'}
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex-1 h-12 rounded-xl bg-[#161514] text-white text-sm font-semibold"
              >
                {lang === 'fr' ? 'Envoyer le lien' : 'Send reset link'}
              </button>
            </div>
          </form>
        )}

        {mode === 'signup' && (
          <form onSubmit={handleSignup} className="space-y-4 max-h-[75vh] overflow-y-auto pr-1">
            {/* Role Choice */}
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setRole('customer')}
                className={`p-3.5 rounded-xl border text-left transition ${
                  role === 'customer'
                    ? 'bg-[#E85D2C]/10 border-[#E85D2C] text-[#161514]'
                    : 'bg-white border-[#161514]/12 text-[#161514]/70'
                }`}
              >
                <UtensilsCrossed className="w-4 h-4 text-[#E85D2C] mb-1.5" />
                <p className="text-xs font-bold">{t.wantToEat}</p>
                <p className="text-[11px] opacity-70 mt-0.5">{t.wantToEatDesc}</p>
              </button>
              <button
                type="button"
                onClick={() => setRole('cook')}
                className={`p-3.5 rounded-xl border text-left transition ${
                  role === 'cook'
                    ? 'bg-[#E85D2C]/10 border-[#E85D2C] text-[#161514]'
                    : 'bg-white border-[#161514]/12 text-[#161514]/70'
                }`}
              >
                <ChefHat className="w-4 h-4 text-[#E85D2C] mb-1.5" />
                <p className="text-xs font-bold">{t.iamCook}</p>
                <p className="text-[11px] opacity-70 mt-0.5">{t.iamCookDesc}</p>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={lang === 'fr' ? 'Nom complet' : 'Full name'}
                className="h-11 px-3.5 rounded-xl bg-white border border-[#161514]/12 text-sm"
              />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email"
                className="h-11 px-3.5 rounded-xl bg-white border border-[#161514]/12 text-sm"
              />
              <div className="relative">
                <Phone className="w-3.5 h-3.5 text-[#161514]/40 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+33 6 12 34 56 78"
                  className="w-full h-11 pl-9 pr-3 rounded-xl bg-white border border-[#161514]/12 text-sm"
                />
              </div>
              <select
                value={city}
                onChange={(e) => setCity(e.target.value as 'Paris' | 'Lyon' | 'Marseille')}
                className="h-11 px-3 rounded-xl bg-white border border-[#161514]/12 text-sm"
              >
                <option value="Paris">Paris</option>
                <option value="Lyon">Lyon</option>
                <option value="Marseille">Marseille</option>
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={lang === 'fr' ? 'Mot de passe' : 'Password'}
                className="h-11 px-3.5 rounded-xl bg-white border border-[#161514]/12 text-sm"
              />
              <div className="relative">
                <MapPin className="w-3.5 h-3.5 text-[#161514]/40 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder={lang === 'fr' ? 'Adresse (privée avant accord)' : 'Street address (hidden until match)'}
                  className="w-full h-11 pl-9 pr-3 rounded-xl bg-white border border-[#161514]/12 text-sm"
                />
              </div>
            </div>

            {/* Profile Photo Selector */}
            <div>
              <label className="block text-xs font-medium text-[#161514]/70 mb-1.5">
                {lang === 'fr' ? 'Photo de profil' : 'Profile photo'}
              </label>
              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
                {[
                  '/src/assets/images/cook_portrait_warm_1797362752778.jpg',
                  ...DISH_GALLERY.map((d) => d.url),
                ].map((url) => (
                  <button
                    key={url}
                    type="button"
                    onClick={() => setAvatarUrl(url)}
                    className={`w-11 h-11 rounded-xl overflow-hidden shrink-0 border-2 transition ${
                      avatarUrl === url ? 'border-[#E85D2C]' : 'border-transparent opacity-70'
                    }`}
                  >
                    <img src={url} alt="Avatar option" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            </div>

            {/* Cuisines */}
            <div>
              <label className="block text-xs font-medium text-[#161514]/70 mb-1.5">
                {role === 'cook'
                  ? lang === 'fr'
                    ? 'Vos cuisines de spécialité'
                    : 'Your specialty cuisines'
                  : lang === 'fr'
                  ? 'Cuisines préférées'
                  : 'Preferred cuisines'}
              </label>
              <div className="flex flex-wrap gap-1.5">
                {CUISINES.slice(0, 8).map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => toggleItem(selectedCuisines, setSelectedCuisines, c)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition ${
                      selectedCuisines.includes(c)
                        ? 'bg-[#161514] text-white border-[#161514]'
                        : 'bg-white text-[#161514]/75 border-[#161514]/12'
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>

            {role === 'customer' ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#161514]/70 mb-1.5">
                    {lang === 'fr' ? 'Régime alimentaire' : 'Dietary preferences'}
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {DIETS.slice(0, 5).map((d) => (
                      <button
                        key={d}
                        type="button"
                        onClick={() => toggleItem(selectedDiets, setSelectedDiets, d)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border ${
                          selectedDiets.includes(d)
                            ? 'bg-[#E85D2C] text-white border-[#E85D2C]'
                            : 'bg-white border-[#161514]/12 text-[#161514]/70'
                        }`}
                      >
                        {d}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#161514]/70 mb-1.5">
                    {lang === 'fr' ? 'Allergies' : 'Allergies'}
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {ALLERGIES.slice(0, 6).map((a) => (
                      <button
                        key={a}
                        type="button"
                        onClick={() => toggleItem(selectedAllergies, setSelectedAllergies, a)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border ${
                          selectedAllergies.includes(a)
                            ? 'bg-amber-600 text-white border-amber-600'
                            : 'bg-white border-[#161514]/12 text-[#161514]/70'
                        }`}
                      >
                        {a}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-3 p-3.5 rounded-xl bg-[#F3F1ED] border border-[#161514]/10">
                <textarea
                  rows={2}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder={
                    lang === 'fr'
                      ? 'Présentez votre histoire culinaire et vos spécialités...'
                      : 'Tell neighbors about your heritage recipes & cooking style...'
                  }
                  className="w-full p-3 rounded-xl bg-white border border-[#161514]/12 text-xs"
                />
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <div>
                    <label className="block text-[11px] text-[#161514]/65 mb-1">
                      {lang === 'fr' ? 'Rayon (km)' : 'Service area (km)'}
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={25}
                      value={serviceAreaKm}
                      onChange={(e) => setServiceAreaKm(Number(e.target.value))}
                      className="w-full h-10 px-3 rounded-lg bg-white border border-[#161514]/12 text-xs tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-[#161514]/65 mb-1">
                      {lang === 'fr' ? 'Pièce d’identité' : 'ID Document'}
                    </label>
                    <div className="flex items-center gap-1.5 h-10 px-2.5 rounded-lg bg-white border border-[#161514]/12 text-[11px] truncate">
                      <FileCheck2 className="w-3.5 h-3.5 text-[#E85D2C] shrink-0" />
                      <input
                        value={idDocName}
                        onChange={(e) => setIdDocName(e.target.value)}
                        className="w-full bg-transparent focus:outline-none text-[11px]"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[11px] text-[#161514]/65 mb-1">
                      {lang === 'fr' ? 'Certificat Hygiène' : 'Hygiene Cert.'}
                    </label>
                    <div className="flex items-center gap-1.5 h-10 px-2.5 rounded-lg bg-white border border-[#161514]/12 text-[11px] truncate">
                      <Shield className="w-3.5 h-3.5 text-[#E85D2C] shrink-0" />
                      <input
                        value={hygieneDocName}
                        onChange={(e) => setHygieneDocName(e.target.value)}
                        className="w-full bg-transparent focus:outline-none text-[11px]"
                      />
                    </div>
                  </div>
                </div>
                <p className="text-[11px] text-[#161514]/65">
                  {lang === 'fr'
                    ? 'Statut initial : En attente jusqu’à validation par un administrateur COOLIT.'
                    : 'Status starts as Pending until an Admin reviews your documents and marks you Verified.'}
                </p>
              </div>
            )}

            {/* GDPR & Legal */}
            <label className="flex items-start gap-2.5 text-xs text-[#161514]/75 cursor-pointer">
              <input
                type="checkbox"
                checked={gdprAccepted}
                onChange={(e) => setGdprAccepted(e.target.checked)}
                className="mt-0.5 accent-[#E85D2C]"
              />
              <span>
                {t.gdprRequired}{' '}
                <button
                  type="button"
                  onClick={() => setLegalModal('privacy')}
                  className="underline text-[#E85D2C]"
                >
                  {lang === 'fr' ? 'Confidentialité' : 'Privacy'}
                </button>{' '}
                ·{' '}
                <button
                  type="button"
                  onClick={() => setLegalModal('terms')}
                  className="underline text-[#E85D2C]"
                >
                  {lang === 'fr' ? 'CGU' : 'Terms'}
                </button>
              </span>
            </label>

            <button
              type="submit"
              disabled={loading}
              className="w-full h-12 rounded-xl bg-[#E85D2C] hover:bg-[#D64E1F] text-white text-sm font-semibold shadow-sm transition"
            >
              {loading
                ? '...'
                : role === 'cook'
                ? lang === 'fr'
                  ? 'Créer mon compte cuisinier'
                  : 'Create Cook Account'
                : lang === 'fr'
                ? 'Créer mon compte client'
                : 'Create Customer Account'}
            </button>
          </form>
        )}
      </div>

      {legalModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold">
                {legalModal === 'privacy' ? 'GDPR & Privacy Policy' : 'Terms of Service (France)'}
              </h3>
              <button
                type="button"
                onClick={() => setLegalModal(null)}
                className="w-9 h-9 rounded-lg hover:bg-[#F3F1ED] flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="text-xs text-[#161514]/75 space-y-2.5 leading-relaxed">
              <p>
                <strong>Address Privacy:</strong> Exact street addresses are never visible to cooks or customers during browsing or bidding. Your address is unlocked strictly after offer acceptance.
              </p>
              <p>
                <strong>GDPR Rights:</strong> Under EU Regulation 2016/679, you may export or permanently delete your COOLIT account and personal records anytime from Profile &gt; Privacy &amp; Account.
              </p>
              <p>
                <strong>Allergen &amp; Hygiene Compliance:</strong> Cooks must hold valid HACCP food-hygiene documentation and verify all declared allergens prior to cooking.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setLegalModal(null)}
              className="w-full h-11 rounded-xl bg-[#161514] text-white text-xs font-semibold"
            >
              Close
            </button>
          </div>
        </div>
      )}
      </div>
    </div>
  );
};

import React, { useState } from 'react';
import { Download, Heart, LogOut, Shield, Trash2 } from 'lucide-react';
import { ALLERGIES, DIETS, type Lang } from '../i18n';
import type { User } from '../types';

interface ProfileViewProps {
  lang: Lang;
  user: User;
  users: User[];
  onRefresh: () => void;
  onLogout: () => void;
  onDeleteAccount: () => void;
  onViewCook: (cook: User) => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  lang,
  user,
  users,
  onRefresh,
  onLogout,
  onDeleteAccount,
  onViewCook,
}) => {
  const [name, setName] = useState(user.name);
  const [address, setAddress] = useState(user.address);
  const [diet, setDiet] = useState<string[]>(user.diet);
  const [allergies, setAllergies] = useState<string[]>(user.allergies);
  const [saved, setSaved] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const favCooks = users.filter((u) => user.favoriteCookIds.includes(u.id));

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch(`/api/users/${user.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, address, diet, allergies }),
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
    onRefresh();
  };

  const handleGdprExport = () => {
    const blob = new Blob([JSON.stringify(user, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `coolit-gdpr-export-${user.id}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="p-4 sm:p-6 max-w-3xl mx-auto space-y-5 pb-24">
      <div className="p-5 rounded-2xl bg-white border border-[#161514]/12 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <img src={user.avatarUrl} alt={user.name} className="w-14 h-14 rounded-2xl object-cover" />
          <div>
            <h2 className="font-display text-xl font-bold">{user.name}</h2>
            <p className="text-xs text-[#161514]/60">
              {user.email} · {user.city} · {user.role.toUpperCase()}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onLogout}
          className="px-4 h-10 rounded-xl border border-[#161514]/15 text-xs font-semibold flex items-center gap-1.5"
        >
          <LogOut className="w-3.5 h-3.5" />
          {lang === 'fr' ? 'Déconnexion' : 'Log out'}
        </button>
      </div>

      {/* Favorite Cooks */}
      {favCooks.length > 0 && (
        <div className="p-5 rounded-2xl bg-white border border-[#161514]/12 space-y-3">
          <h3 className="font-display text-base font-bold flex items-center gap-1.5">
            <Heart className="w-4 h-4 text-[#E85D2C] fill-[#E85D2C]" />
            {lang === 'fr' ? 'Cuisiniers favoris' : 'Favorite Home Cooks'}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {favCooks.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => onViewCook(c)}
                className="p-3 rounded-xl bg-[#FAFAF8] border border-[#161514]/8 flex items-center gap-3 text-left"
              >
                <img src={c.avatarUrl} alt={c.name} className="w-10 h-10 rounded-xl object-cover" />
                <div>
                  <p className="text-xs font-bold">{c.name}</p>
                  <p className="text-[11px] text-[#161514]/60">{c.neighborhood}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Dietary, Allergies & Address */}
      <form onSubmit={handleSave} className="p-5 rounded-2xl bg-white border border-[#161514]/12 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-base font-bold">
            {lang === 'fr' ? 'Préférences & Adresse' : 'Preferences & Private Address'}
          </h3>
          {saved && <span className="text-xs font-semibold text-emerald-700">Saved</span>}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="h-11 px-3 rounded-xl border border-[#161514]/15 text-xs"
            placeholder="Name"
          />
          <input
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            className="h-11 px-3 rounded-xl border border-[#161514]/15 text-xs"
            placeholder="Exact street address (private)"
          />
        </div>
        <div>
          <p className="text-xs font-semibold text-[#161514]/70 mb-1.5">Diet</p>
          <div className="flex flex-wrap gap-1.5">
            {DIETS.map((d) => (
              <button
                key={d}
                type="button"
                onClick={() =>
                  setDiet((p) => (p.includes(d) ? p.filter((x) => x !== d) : [...p, d]))
                }
                className={`px-2.5 py-1.5 rounded-lg text-xs border ${
                  diet.includes(d) ? 'bg-[#161514] text-white border-[#161514]' : 'border-[#161514]/12'
                }`}
              >
                {d}
              </button>
            ))}
          </div>
        </div>
        <div>
          <p className="text-xs font-semibold text-[#161514]/70 mb-1.5">Allergies</p>
          <div className="flex flex-wrap gap-1.5">
            {ALLERGIES.map((a) => (
              <button
                key={a}
                type="button"
                onClick={() =>
                  setAllergies((p) => (p.includes(a) ? p.filter((x) => x !== a) : [...p, a]))
                }
                className={`px-2.5 py-1.5 rounded-lg text-xs border ${
                  allergies.includes(a) ? 'bg-amber-600 text-white border-amber-600' : 'border-[#161514]/12'
                }`}
              >
                {a}
              </button>
            ))}
          </div>
        </div>
        <button type="submit" className="px-5 h-11 rounded-xl bg-[#E85D2C] text-white text-xs font-semibold">
          Save Profile
        </button>
      </form>

      {/* GDPR & Account Deletion */}
      <div className="p-5 rounded-2xl bg-white border border-[#161514]/12 space-y-3">
        <h3 className="font-display text-base font-bold flex items-center gap-2">
          <Shield className="w-4 h-4 text-[#E85D2C]" />
          GDPR, Privacy &amp; Account Deletion
        </h3>
        <p className="text-xs text-[#161514]/65">
          Consent recorded on {new Date(user.gdprConsentAt).toLocaleDateString()}. You can download your JSON data archive or permanently delete your account.
        </p>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleGdprExport}
            className="px-4 h-10 rounded-xl bg-[#F3F1ED] text-xs font-semibold flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" /> Export My Data
          </button>
          {!confirmDelete ? (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="px-4 h-10 rounded-xl border border-red-200 text-red-600 text-xs font-semibold flex items-center gap-1.5"
            >
              <Trash2 className="w-3.5 h-3.5" /> Delete Account
            </button>
          ) : (
            <button
              type="button"
              onClick={onDeleteAccount}
              className="px-4 h-10 rounded-xl bg-red-600 text-white text-xs font-semibold"
            >
              Confirm Permanent Deletion
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

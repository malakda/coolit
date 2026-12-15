import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Calendar,
  Check,
  Clock,
  Lock,
  Minus,
  Plus,
  Sparkles,
  Upload,
  X,
} from 'lucide-react';
import {
  ALLERGIES,
  CUISINES,
  DIETS,
  DISH_GALLERY,
  PLACE_LABELS,
  SERVICE_LABELS,
  copy,
  type Lang,
} from '../i18n';
import type { IngredientMode, MealRequest, PlaceType, ServiceType, User } from '../types';

interface RequestWizardProps {
  lang: Lang;
  user: User;
  initialDishName?: string;
  initialCuisine?: string;
  initialPhotoUrl?: string;
  onClose: () => void;
  onCreated: (req: MealRequest) => void;
}

const SERVICE_PLACES: Record<ServiceType, PlaceType[]> = {
  cook_for_me: ['delivery', 'pickup', 'customer_home'],
  cook_with_me: ['cook_home', 'customer_home', 'video_call'],
  recipe_tips: ['video_call', 'cook_home'],
};

export const RequestWizard: React.FC<RequestWizardProps> = ({
  lang,
  user,
  initialDishName = '',
  initialCuisine = 'Maghrebi',
  initialPhotoUrl = DISH_GALLERY[0].url,
  onClose,
  onCreated,
}) => {
  const t = copy[lang];
  const [step, setStep] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  // a. Dish
  const [dishName, setDishName] = useState(initialDishName || 'Couscous Royal Agneau');
  const [cuisine, setCuisine] = useState(initialCuisine);
  const [photoUrl, setPhotoUrl] = useState(initialPhotoUrl);
  const [notes, setNotes] = useState('');

  // b. Service
  const [serviceType, setServiceType] = useState<ServiceType>('cook_for_me');

  // c. Ingredients
  const [ingredientMode, setIngredientMode] = useState<IngredientMode>('cook_buys_all');
  const [haveInput, setHaveInput] = useState('');
  const [missingInput, setMissingInput] = useState('');
  const [ingredientsHave, setIngredientsHave] = useState<string[]>(['Olive oil', 'Salt & pepper']);
  const [ingredientsMissing, setIngredientsMissing] = useState<string[]>(['Main protein', 'Fresh vegetables', 'Traditional spices']);
  const [maxGroceryBudget, setMaxGroceryBudget] = useState(16);

  // d. Portions, allergies, diet
  const [portions, setPortions] = useState(2);
  const [allergies, setAllergies] = useState<string[]>(user.allergies || []);
  const [diet, setDiet] = useState<string[]>(user.diet || []);

  // e. Date & time
  const [scheduledDate, setScheduledDate] = useState(new Date().toISOString().slice(0, 10));
  const [scheduledTime, setScheduledTime] = useState('19:30');

  // f. Place
  const [placeType, setPlaceType] = useState<PlaceType>('delivery');

  // g. Price
  const recommendedRange = useMemo(() => {
    const base =
      serviceType === 'cook_for_me'
        ? 14 + portions * 7
        : serviceType === 'cook_with_me'
        ? 12 + portions * 5
        : 8;
    const min = serviceType === 'recipe_tips' ? 0 : Math.max(10, Math.round(base * 0.8));
    const max = Math.round(base * 1.35);
    return { min, max };
  }, [serviceType, portions]);

  const [offeredPrice, setOfferedPrice] = useState(28);

  const allowFree = serviceType === 'cook_with_me' || serviceType === 'recipe_tips';
  const validPlaces = SERVICE_PLACES[serviceType];

  const handleSelectService = (svc: ServiceType) => {
    setServiceType(svc);
    const allowed = SERVICE_PLACES[svc];
    if (!allowed.includes(placeType)) {
      setPlaceType(allowed[0]);
    }
    if (svc === 'recipe_tips') {
      setIngredientMode('have_all');
      setMaxGroceryBudget(0);
      setOfferedPrice(10);
    } else if (svc === 'cook_for_me' && offeredPrice === 0) {
      setOfferedPrice(24);
    }
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setPhotoUrl(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const addChip = (
    value: string,
    list: string[],
    setList: (v: string[]) => void,
    clear: (v: string) => void
  ) => {
    const trimmed = value.trim();
    if (!trimmed || list.includes(trimmed)) return;
    setList([...list, trimmed]);
    clear('');
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    setError('');
    try {
      const res = await fetch('/api/requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerId: user.id,
          exactAddress: user.address,
          dishName: dishName.trim() || `${cuisine} Home Dish`,
          cuisine,
          photoUrl,
          notes,
          serviceType,
          ingredientMode,
          ingredientsHave: ingredientMode === 'cook_buys_all' ? [] : ingredientsHave,
          ingredientsMissing: ingredientMode === 'have_all' ? [] : ingredientsMissing,
          maxGroceryBudget: ingredientMode === 'have_all' ? 0 : maxGroceryBudget,
          portions,
          allergies,
          diet,
          scheduledDate,
          scheduledTime,
          placeType,
          recommendedMin: recommendedRange.min,
          recommendedMax: recommendedRange.max,
          offeredPrice,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not post request');
      onCreated(data.request);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error posting request');
    } finally {
      setSubmitting(false);
    }
  };

  const totalSteps = 8;
  const stepTitles =
    lang === 'fr'
      ? ['Quel plat ?', 'Type de service', 'Ingrédients', 'Portions & régime', 'Date & heure', 'Lieu', 'Votre prix', 'Résumé']
      : ['Which dish?', 'Service style', 'Ingredients', 'Portions & diet', 'Date & time', 'Place', 'Name your price', 'Summary'];

  return (
    <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-sm flex items-end sm:items-center justify-center sm:p-4">
      <div className="bg-[#FAFAF8] w-full sm:max-w-lg sm:rounded-3xl rounded-t-3xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Top Bar */}
        <div className="px-5 pt-4 pb-3 border-b border-[#161514]/8 flex items-center justify-between gap-3 bg-white">
          <button
            type="button"
            onClick={step === 0 ? onClose : () => setStep((s) => s - 1)}
            className="w-10 h-10 rounded-xl hover:bg-[#F3F1ED] flex items-center justify-center text-[#161514]"
            aria-label="Back"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="flex-1 text-center">
            <p className="text-[11px] font-medium text-[#161514]/55 tabular-nums">
              {step + 1} / {totalSteps}
            </p>
            <h2 className="font-display text-base font-bold text-[#161514]">{stepTitles[step]}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-10 h-10 rounded-xl hover:bg-[#F3F1ED] flex items-center justify-center text-[#161514]"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Progress Bar */}
        <div className="h-1 bg-[#F3F1ED] w-full">
          <div
            className="h-full bg-[#E85D2C] transition-all duration-300"
            style={{ width: `${((step + 1) / totalSteps) * 100}%` }}
          />
        </div>

        {/* One-Question-Per-Screen Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6">
          {error && (
            <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
              {error}
            </div>
          )}

          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 14 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -14 }}
              transition={{ duration: 0.16 }}
              className="space-y-5"
            >
              {/* STEP 0: DISH */}
              {step === 0 && (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-[#161514]/70 mb-1.5">
                      {lang === 'fr' ? 'Nom du plat souhaité' : 'Dish name'}
                    </label>
                    <input
                      type="text"
                      value={dishName}
                      onChange={(e) => setDishName(e.target.value)}
                      placeholder="e.g., Couscous Royal, Pad Thai, Boeuf Bourguignon"
                      className="w-full h-12 px-4 rounded-xl bg-white border border-[#161514]/15 text-sm font-medium focus:outline-none focus:border-[#E85D2C]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#161514]/70 mb-1.5">
                      {lang === 'fr' ? 'Cuisine culturelle' : 'Cultural cuisine'}
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      {CUISINES.map((c) => (
                        <button
                          key={c}
                          type="button"
                          onClick={() => setCuisine(c)}
                          className={`px-3 py-2 rounded-xl text-xs font-medium border transition ${
                            cuisine === c
                              ? 'bg-[#161514] text-white border-[#161514]'
                              : 'bg-white text-[#161514]/75 border-[#161514]/12'
                          }`}
                        >
                          {c}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="text-xs font-semibold text-[#161514]/70">
                        {lang === 'fr' ? 'Photo d’inspiration' : 'Dish reference photo'}
                      </label>
                      <label className="text-xs font-semibold text-[#E85D2C] flex items-center gap-1 cursor-pointer">
                        <Upload className="w-3.5 h-3.5" />
                        {lang === 'fr' ? 'Importer' : 'Upload'}
                        <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
                      </label>
                    </div>
                    <div className="grid grid-cols-5 gap-2">
                      {DISH_GALLERY.map((item) => (
                        <button
                          key={item.url}
                          type="button"
                          onClick={() => {
                            setPhotoUrl(item.url);
                            setCuisine(item.cuisine);
                          }}
                          className={`aspect-square rounded-xl overflow-hidden border-2 transition ${
                            photoUrl === item.url ? 'border-[#E85D2C] scale-[1.03]' : 'border-transparent opacity-75'
                          }`}
                        >
                          <img src={item.url} alt={item.label} className="w-full h-full object-cover" />
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#161514]/70 mb-1.5">
                      {lang === 'fr' ? 'Notes pour le cuisinier' : 'Taste & spice notes'}
                    </label>
                    <textarea
                      rows={2}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder={
                        lang === 'fr'
                          ? 'Ex : peu épicé, sauce à part, bien mijoté...'
                          : 'Mild spice, extra broth on the side, authentic family style...'
                      }
                      className="w-full p-3.5 rounded-xl bg-white border border-[#161514]/15 text-sm focus:outline-none focus:border-[#E85D2C]"
                    />
                  </div>
                </>
              )}

              {/* STEP 1: SERVICE */}
              {step === 1 && (
                <div className="space-y-3">
                  {(['cook_for_me', 'cook_with_me', 'recipe_tips'] as ServiceType[]).map((svc) => {
                    const meta = SERVICE_LABELS[svc];
                    const active = serviceType === svc;
                    return (
                      <button
                        key={svc}
                        type="button"
                        onClick={() => handleSelectService(svc)}
                        className={`w-full p-4 rounded-2xl border text-left transition flex items-start justify-between gap-3 ${
                          active
                            ? 'bg-[#E85D2C]/8 border-[#E85D2C]'
                            : 'bg-white border-[#161514]/12 hover:border-[#161514]/30'
                        }`}
                      >
                        <div>
                          <p className="font-display text-base font-bold text-[#161514]">
                            {lang === 'fr' ? meta.fr : meta.en}
                          </p>
                          <p className="text-xs text-[#161514]/65 mt-1">
                            {lang === 'fr' ? meta.subFr : meta.subEn}
                          </p>
                        </div>
                        <div
                          className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 mt-0.5 ${
                            active ? 'bg-[#E85D2C] border-[#E85D2C] text-white' : 'border-[#161514]/25'
                          }`}
                        >
                          {active && <Check className="w-3 h-3" />}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* STEP 2: INGREDIENTS */}
              {step === 2 && (
                <>
                  <div className="grid grid-cols-1 gap-2.5">
                    {[
                      {
                        id: 'have_all' as IngredientMode,
                        en: 'I have everything',
                        fr: 'J’ai tous les ingrédients',
                      },
                      {
                        id: 'have_some' as IngredientMode,
                        en: 'I have some ingredients',
                        fr: 'J’ai quelques ingrédients',
                      },
                      {
                        id: 'cook_buys_all' as IngredientMode,
                        en: 'Cook buys everything',
                        fr: 'Le cuisinier achète tout',
                      },
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setIngredientMode(opt.id)}
                        className={`p-3.5 rounded-xl border text-left text-sm font-semibold flex items-center justify-between ${
                          ingredientMode === opt.id
                            ? 'bg-[#161514] text-white border-[#161514]'
                            : 'bg-white border-[#161514]/12 text-[#161514]'
                        }`}
                      >
                        <span>{lang === 'fr' ? opt.fr : opt.en}</span>
                        {ingredientMode === opt.id && <Check className="w-4 h-4 text-[#F4A236]" />}
                      </button>
                    ))}
                  </div>

                  {ingredientMode !== 'cook_buys_all' && (
                    <div className="p-3.5 rounded-xl bg-white border border-[#161514]/12 space-y-2">
                      <p className="text-xs font-semibold text-[#161514]/75">
                        {lang === 'fr' ? 'Ce que j’ai déjà' : 'What I already have'}
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {ingredientsHave.map((item) => (
                          <button
                            key={item}
                            type="button"
                            onClick={() => setIngredientsHave((l) => l.filter((x) => x !== item))}
                            className="px-2.5 py-1 rounded-lg bg-[#F3F1ED] text-xs flex items-center gap-1"
                          >
                            {item} <X className="w-3 h-3 opacity-60" />
                          </button>
                        ))}
                      </div>
                      <div className="flex gap-2">
                        <input
                          value={haveInput}
                          onChange={(e) => setHaveInput(e.target.value)}
                          placeholder={lang === 'fr' ? 'Ajouter un ingrédient...' : 'Add ingredient...'}
                          className="flex-1 h-10 px-3 rounded-lg bg-[#FAFAF8] border border-[#161514]/12 text-xs"
                        />
                        <button
                          type="button"
                          onClick={() => addChip(haveInput, ingredientsHave, setIngredientsHave, setHaveInput)}
                          className="px-3 h-10 rounded-lg bg-[#161514] text-white text-xs font-semibold"
                        >
                          Add
                        </button>
                      </div>
                    </div>
                  )}

                  {ingredientMode !== 'have_all' && (
                    <>
                      <div className="p-3.5 rounded-xl bg-white border border-[#161514]/12 space-y-2">
                        <p className="text-xs font-semibold text-[#161514]/75">
                          {lang === 'fr' ? 'Ce qu’il manque (à acheter)' : 'Missing ingredients (cook buys)'}
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {ingredientsMissing.map((item) => (
                            <button
                              key={item}
                              type="button"
                              onClick={() => setIngredientsMissing((l) => l.filter((x) => x !== item))}
                              className="px-2.5 py-1 rounded-lg bg-[#E85D2C]/10 text-[#E85D2C] text-xs flex items-center gap-1"
                            >
                              {item} <X className="w-3 h-3" />
                            </button>
                          ))}
                        </div>
                        <div className="flex gap-2">
                          <input
                            value={missingInput}
                            onChange={(e) => setMissingInput(e.target.value)}
                            placeholder={lang === 'fr' ? 'Ex : safran, agneau...' : 'e.g., saffron, lamb...'}
                            className="flex-1 h-10 px-3 rounded-lg bg-[#FAFAF8] border border-[#161514]/12 text-xs"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              addChip(missingInput, ingredientsMissing, setIngredientsMissing, setMissingInput)
                            }
                            className="px-3 h-10 rounded-lg bg-[#E85D2C] text-white text-xs font-semibold"
                          >
                            Add
                          </button>
                        </div>
                      </div>

                      <div className="p-4 rounded-xl bg-[#F3F1ED] flex items-center justify-between">
                        <div>
                          <p className="text-xs font-semibold text-[#161514]">
                            {lang === 'fr' ? 'Budget courses maximum' : 'Max grocery budget'}
                          </p>
                          <p className="text-[11px] text-[#161514]/60">
                            {lang === 'fr' ? '0% de commission sur les courses' : '0% COOLIT commission on groceries'}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setMaxGroceryBudget((b) => Math.max(0, b - 2))}
                            className="w-9 h-9 rounded-lg bg-white border border-[#161514]/10 flex items-center justify-center"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="font-mono text-sm font-bold w-12 text-center tabular-nums">
                            €{maxGroceryBudget}
                          </span>
                          <button
                            type="button"
                            onClick={() => setMaxGroceryBudget((b) => Math.min(120, b + 2))}
                            className="w-9 h-9 rounded-lg bg-white border border-[#161514]/10 flex items-center justify-center"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </>
                  )}
                </>
              )}

              {/* STEP 3: PORTIONS, ALLERGIES, DIET */}
              {step === 3 && (
                <>
                  <div className="p-4 rounded-2xl bg-white border border-[#161514]/12 flex items-center justify-between">
                    <div>
                      <p className="text-sm font-bold text-[#161514]">
                        {lang === 'fr' ? 'Nombre de portions' : 'Number of portions'}
                      </p>
                      <p className="text-xs text-[#161514]/60">
                        {lang === 'fr' ? 'Généreuses portions maison' : 'Generous home-cooked servings'}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => setPortions((p) => Math.max(1, p - 1))}
                        className="w-10 h-10 rounded-xl bg-[#F3F1ED] flex items-center justify-center"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <span className="font-display text-2xl font-bold w-8 text-center tabular-nums">
                        {portions}
                      </span>
                      <button
                        type="button"
                        onClick={() => setPortions((p) => Math.min(12, p + 1))}
                        className="w-10 h-10 rounded-xl bg-[#161514] text-white flex items-center justify-center"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#161514]/70 mb-2">
                      {lang === 'fr' ? 'Régimes alimentaires' : 'Dietary preferences'}
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {DIETS.map((d) => (
                        <button
                          key={d}
                          type="button"
                          onClick={() =>
                            setDiet((prev) => (prev.includes(d) ? prev.filter((x) => x !== d) : [...prev, d]))
                          }
                          className={`px-3 py-2 rounded-xl text-xs font-medium border ${
                            diet.includes(d)
                              ? 'bg-[#161514] text-white border-[#161514]'
                              : 'bg-white border-[#161514]/12 text-[#161514]/75'
                          }`}
                        >
                          {d}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#161514]/70 mb-2">
                      {lang === 'fr' ? 'Allergies à signaler' : 'Allergies (mandatory warning for cooks)'}
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {ALLERGIES.map((a) => (
                        <button
                          key={a}
                          type="button"
                          onClick={() =>
                            setAllergies((prev) => (prev.includes(a) ? prev.filter((x) => x !== a) : [...prev, a]))
                          }
                          className={`px-3 py-2 rounded-xl text-xs font-medium border ${
                            allergies.includes(a)
                              ? 'bg-amber-600 text-white border-amber-600'
                              : 'bg-white border-[#161514]/12 text-[#161514]/75'
                          }`}
                        >
                          {a}
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              )}

              {/* STEP 4: DATE & TIME */}
              {step === 4 && (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-2.5">
                    {[
                      {
                        label: lang === 'fr' ? 'Ce soir · 19:30' : 'Tonight · 19:30',
                        date: new Date().toISOString().slice(0, 10),
                        time: '19:30',
                      },
                      {
                        label: lang === 'fr' ? 'Demain midi · 12:30' : 'Tomorrow · 12:30',
                        date: new Date(Date.now() + 86400000).toISOString().slice(0, 10),
                        time: '12:30',
                      },
                    ].map((preset) => (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => {
                          setScheduledDate(preset.date);
                          setScheduledTime(preset.time);
                        }}
                        className={`p-3.5 rounded-xl border text-xs font-semibold text-left ${
                          scheduledDate === preset.date && scheduledTime === preset.time
                            ? 'bg-[#161514] text-white border-[#161514]'
                            : 'bg-white border-[#161514]/12'
                        }`}
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="flex items-center gap-1.5 text-xs font-semibold text-[#161514]/70 mb-1.5">
                        <Calendar className="w-3.5 h-3.5" />
                        {lang === 'fr' ? 'Date' : 'Date'}
                      </label>
                      <input
                        type="date"
                        value={scheduledDate}
                        onChange={(e) => setScheduledDate(e.target.value)}
                        className="w-full h-12 px-3.5 rounded-xl bg-white border border-[#161514]/15 text-sm"
                      />
                    </div>
                    <div>
                      <label className="flex items-center gap-1.5 text-xs font-semibold text-[#161514]/70 mb-1.5">
                        <Clock className="w-3.5 h-3.5" />
                        {lang === 'fr' ? 'Heure souhaitée' : 'Ready time'}
                      </label>
                      <input
                        type="time"
                        value={scheduledTime}
                        onChange={(e) => setScheduledTime(e.target.value)}
                        className="w-full h-12 px-3.5 rounded-xl bg-white border border-[#161514]/15 text-sm"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 5: PLACE (filtered by service) */}
              {step === 5 && (
                <div className="space-y-3">
                  <p className="text-xs text-[#161514]/65">
                    {lang === 'fr'
                      ? `Options disponibles pour « ${SERVICE_LABELS[serviceType].fr} » :`
                      : `Showing places compatible with "${SERVICE_LABELS[serviceType].en}":`}
                  </p>
                  {validPlaces.map((pl) => {
                    const meta = PLACE_LABELS[pl];
                    const active = placeType === pl;
                    return (
                      <button
                        key={pl}
                        type="button"
                        onClick={() => setPlaceType(pl)}
                        className={`w-full p-4 rounded-2xl border text-left flex items-center justify-between gap-3 transition ${
                          active
                            ? 'bg-[#E85D2C]/8 border-[#E85D2C]'
                            : 'bg-white border-[#161514]/12'
                        }`}
                      >
                        <div>
                          <p className="text-sm font-bold text-[#161514]">
                            {lang === 'fr' ? meta.fr : meta.en}
                          </p>
                          <p className="text-xs text-[#161514]/60 mt-0.5">
                            {lang === 'fr' ? meta.descFr : meta.descEn}
                          </p>
                        </div>
                        {active && <Check className="w-4 h-4 text-[#E85D2C] shrink-0" />}
                      </button>
                    );
                  })}
                  <div className="p-3 rounded-xl bg-[#F3F1ED] flex items-center gap-2 text-[11px] text-[#161514]/70">
                    <Lock className="w-3.5 h-3.5 text-[#E85D2C] shrink-0" />
                    <span>{t.exactAddressHidden}</span>
                  </div>
                </div>
              )}

              {/* STEP 6: PRICE */}
              {step === 6 && (
                <div className="space-y-5">
                  <div className="p-4 rounded-2xl bg-[#F3F1ED] flex items-center justify-between">
                    <div>
                      <p className="text-xs font-semibold text-[#161514]/70 flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-[#E85D2C]" />
                        {lang === 'fr' ? 'Fourchette recommandée' : 'Recommended cooking price'}
                      </p>
                      <p className="font-mono text-sm font-bold text-[#161514] mt-1 tabular-nums">
                        €{recommendedRange.min} – €{recommendedRange.max}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setOfferedPrice(Math.round((recommendedRange.min + recommendedRange.max) / 2))
                      }
                      className="px-3 py-2 rounded-xl bg-white text-xs font-semibold border border-[#161514]/10"
                    >
                      {lang === 'fr' ? 'Appliquer' : 'Use midpoint'}
                    </button>
                  </div>

                  <div className="p-6 rounded-2xl bg-white border border-[#161514]/12 text-center space-y-4">
                    <p className="text-xs font-semibold text-[#161514]/60">
                      {lang === 'fr' ? 'Votre prix cuisine proposé' : 'Your proposed cooking price'}
                    </p>
                    <div className="flex items-center justify-center gap-4">
                      <button
                        type="button"
                        onClick={() => setOfferedPrice((p) => Math.max(allowFree ? 0 : 8, p - 2))}
                        className="w-11 h-11 rounded-xl bg-[#F3F1ED] flex items-center justify-center"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <span className="font-display text-5xl font-bold text-[#161514] tabular-nums">
                        €{offeredPrice}
                      </span>
                      <button
                        type="button"
                        onClick={() => setOfferedPrice((p) => Math.min(200, p + 2))}
                        className="w-11 h-11 rounded-xl bg-[#161514] text-white flex items-center justify-center"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                    <input
                      type="range"
                      min={allowFree ? 0 : 8}
                      max={100}
                      step={1}
                      value={offeredPrice}
                      onChange={(e) => setOfferedPrice(Number(e.target.value))}
                      className="w-full accent-[#E85D2C]"
                    />
                    {allowFree && (
                      <button
                        type="button"
                        onClick={() => setOfferedPrice(0)}
                        className="text-xs font-semibold text-[#E85D2C] underline"
                      >
                        {lang === 'fr'
                          ? 'Proposer gratuit (€0) pour partage culturel'
                          : 'Set €0 (free community exchange)'}
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* STEP 7: SUMMARY */}
              {step === 7 && (
                <div className="space-y-4">
                  <div className="rounded-2xl overflow-hidden bg-white border border-[#161514]/12">
                    <div className="h-36 relative">
                      <img src={photoUrl} alt={dishName} className="w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent" />
                      <div className="absolute bottom-3 left-4 right-4 text-white">
                        <p className="text-xs opacity-85">
                          {cuisine} · {portions} {lang === 'fr' ? 'portions' : 'portions'}
                        </p>
                        <h3 className="font-display text-xl font-bold">{dishName}</h3>
                      </div>
                    </div>
                    <div className="p-4 space-y-2.5 text-xs">
                      <div className="flex justify-between">
                        <span className="text-[#161514]/60">{lang === 'fr' ? 'Service' : 'Service'}</span>
                        <span className="font-semibold">
                          {lang === 'fr' ? SERVICE_LABELS[serviceType].fr : SERVICE_LABELS[serviceType].en}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[#161514]/60">{lang === 'fr' ? 'Lieu' : 'Place'}</span>
                        <span className="font-semibold">
                          {lang === 'fr' ? PLACE_LABELS[placeType].fr : PLACE_LABELS[placeType].en}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[#161514]/60">{lang === 'fr' ? 'Horaire' : 'Schedule'}</span>
                        <span className="font-semibold tabular-nums">
                          {scheduledDate} · {scheduledTime}
                        </span>
                      </div>
                      <div className="flex justify-between pt-2 border-t border-[#161514]/8">
                        <span className="text-[#161514]/60">{lang === 'fr' ? 'Prix cuisine' : 'Cooking offer'}</span>
                        <span className="font-mono font-bold text-sm text-[#E85D2C] tabular-nums">
                          €{offeredPrice}
                        </span>
                      </div>
                      {ingredientMode !== 'have_all' && (
                        <div className="flex justify-between">
                          <span className="text-[#161514]/60">{lang === 'fr' ? 'Budget courses max' : 'Max groceries'}</span>
                          <span className="font-mono font-semibold tabular-nums">€{maxGroceryBudget}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {allergies.length > 0 && (
                    <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 flex items-start gap-2 text-xs text-amber-900">
                      <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>
                        Allergies: {allergies.join(', ')}. {t.allergenWarning}
                      </span>
                    </div>
                  )}

                  <div className="p-3 rounded-xl bg-[#F3F1ED] flex items-center gap-2 text-[11px] text-[#161514]/70">
                    <Lock className="w-3.5 h-3.5 text-[#E85D2C] shrink-0" />
                    <span>{t.exactAddressHidden}</span>
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Sticky Footer CTA */}
        <div className="p-4 border-t border-[#161514]/8 bg-white">
          {step < totalSteps - 1 ? (
            <button
              type="button"
              onClick={() => setStep((s) => s + 1)}
              className="w-full h-12 rounded-xl bg-[#161514] hover:bg-[#2A2826] text-white text-sm font-semibold flex items-center justify-center gap-2 transition"
            >
              <span>{lang === 'fr' ? 'Continuer' : 'Continue'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              disabled={submitting}
              onClick={handleSubmit}
              className="w-full h-12 rounded-xl bg-[#E85D2C] hover:bg-[#D64E1F] text-white text-sm font-semibold flex items-center justify-center gap-2 shadow-sm transition disabled:opacity-50"
            >
              <span>{submitting ? '...' : lang === 'fr' ? 'Publier la demande' : 'Post request'}</span>
              <Check className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

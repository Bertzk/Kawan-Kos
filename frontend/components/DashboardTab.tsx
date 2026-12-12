import React, { useState } from 'react';
import { UserProfile, PhysicalSymptom, MealLogItem } from '../types';
import { NutritionBar } from './NutritionBar';
import {
  Wallet,
  Activity,
  PlusCircle,
  Flame,
  Dna,
  Leaf,
  AlertCircle,
  ShieldCheck,
  TrendingDown,
  Sparkles,
  ChevronRight
} from 'lucide-react';

interface DashboardTabProps {
  profile: UserProfile;
  symptom: PhysicalSymptom;
  onSymptomChange: (newSymptom: PhysicalSymptom) => void;
  meals: MealLogItem[];
  onAddQuickMeal: (meal: Omit<MealLogItem, 'id' | 'timestamp'>) => void;
  onNavigateToChat: () => void;
  onNavigateToEmergency: () => void;
}

export const DashboardTab: React.FC<DashboardTabProps> = ({
  profile,
  symptom,
  onSymptomChange,
  meals,
  onAddQuickMeal,
  onNavigateToChat,
  onNavigateToEmergency
}) => {
  const [quickMealName, setQuickMealName] = useState('');
  const [quickCost, setQuickCost] = useState('');
  const [isAddingQuick, setIsAddingQuick] = useState(false);

  // Calculations
  const totalSpentToday = meals.reduce((acc, item) => acc + item.cost, 0);
  const remainingBudget = Math.max(0, profile.dailyBudgetLimit - totalSpentToday);
  const totalCalories = meals.reduce((acc, item) => acc + item.calories, 0);
  const totalProtein = meals.reduce((acc, item) => acc + item.proteinGrams, 0);

  // Target values based on average active student
  const targetCalories = 2000;
  const targetProtein = 60;

  const handleQuickSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickMealName.trim() || !quickCost) return;

    const costNum = Number(quickCost) || 0;
    // Simple heuristic estimates for quick manual log
    onAddQuickMeal({
      mealName: quickMealName.trim(),
      cost: costNum,
      calories: 450,
      proteinGrams: 14,
      fiberRating: 'Cukup',
      healthImpactNote: 'Pencatatan manual cepat'
    });

    setQuickMealName('');
    setQuickCost('');
    setIsAddingQuick(false);
  };

  const getSymptomColor = (s: PhysicalSymptom) => {
    switch (s) {
      case PhysicalSymptom.SEHAT:
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case PhysicalSymptom.MAAG:
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case PhysicalSymptom.MASUK_ANGIN:
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case PhysicalSymptom.PUSING:
        return 'bg-purple-50 text-purple-700 border-purple-200';
      case PhysicalSymptom.DIARE:
        return 'bg-rose-50 text-rose-700 border-rose-200';
    }
  };

  return (
    <div className="space-y-4 pb-20">
      {/* Greeting Banner */}
      <div className="bg-gradient-to-br from-brand-600 via-emerald-700 to-teal-800 text-white rounded-3xl p-5 shadow-lg relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl -mr-10 -mt-10" />
        <div className="relative z-10 flex justify-between items-start">
          <div>
            <div className="inline-flex items-center gap-1.5 bg-white/20 px-2.5 py-0.5 rounded-full text-[11px] font-semibold text-emerald-100 mb-2">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              Asisten Cerdas Mahasiswa
            </div>
            <h1 className="text-xl font-black tracking-tight">Halo, {profile.name}! 👋</h1>
            <p className="text-xs text-emerald-100 mt-0.5">
              Area kos: <span className="font-semibold text-white">{profile.campusOrArea}</span>
            </p>
          </div>
        </div>

        {/* Financial Pill Highlight */}
        <div className="mt-4 pt-3 border-t border-white/15 flex items-center justify-between">
          <div>
            <p className="text-[11px] uppercase tracking-wider text-emerald-200 font-semibold">
              Sisa Uang Makan Hari Ini
            </p>
            <p className="text-2xl font-black text-white tracking-tight">
              Rp {remainingBudget.toLocaleString('id-ID')}
            </p>
          </div>
          <div className="text-right">
            <span className="text-xs bg-emerald-950/40 px-2.5 py-1 rounded-xl text-emerald-200 font-medium inline-block">
              Limit: Rp {profile.dailyBudgetLimit.toLocaleString('id-ID')}
            </span>
            <p className="text-[11px] text-emerald-100 mt-1">
              Terpakai: Rp {totalSpentToday.toLocaleString('id-ID')}
            </p>
          </div>
        </div>
      </div>

      {/* Symptom Status Bar / Quick Switcher */}
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
        <div className="flex justify-between items-center mb-3">
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-brand-600" />
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Kondisi Fisikmu Hari Ini
            </h2>
          </div>
          {symptom !== PhysicalSymptom.SEHAT && (
            <button
              onClick={onNavigateToEmergency}
              className="text-xs text-rose-600 font-bold flex items-center hover:underline"
            >
              Buka P3K <ChevronRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Symptom Select Pills */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {Object.values(PhysicalSymptom).map((item) => {
            const isSelected = symptom === item;
            return (
              <button
                key={item}
                onClick={() => onSymptomChange(item)}
                className={`px-3 py-2 rounded-xl text-xs font-semibold text-left border transition-all ${
                  isSelected
                    ? 'border-brand-500 bg-brand-50 text-brand-900 shadow-sm ring-1 ring-brand-500'
                    : 'border-slate-200 bg-slate-50/70 text-slate-600 hover:bg-slate-100'
                }`}
              >
                <div className="flex items-center gap-1.5">
                  <span className={`w-2 h-2 rounded-full ${isSelected ? 'bg-brand-500' : 'bg-slate-300'}`} />
                  <span className="truncate">{item}</span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Warning if user has gastritis and feels sick */}
        {profile.hasGastritis && (
          <div className="mt-3 p-2.5 bg-amber-50 rounded-xl border border-amber-200/60 flex items-start gap-2">
            <ShieldCheck className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
            <p className="text-[11px] text-amber-800 leading-relaxed">
              <span className="font-bold">Perhatian Lambung:</span> Riwayat maag aktif. Hindari makan pedas
              level tinggi di warteg atau telat makan lebih dari 4 jam.
            </p>
          </div>
        )}
      </div>

      {/* Nutrition Progress Card */}
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Asupan Gizi Hari Ini
          </h2>
          <span className="text-[11px] font-semibold text-slate-500">
            {meals.length} kali makan tercatat
          </span>
        </div>

        <div className="space-y-2.5">
          <NutritionBar
            label="Kalori Harian"
            current={totalCalories}
            target={targetCalories}
            unit="kkal"
            colorClass="bg-amber-500"
          />
          <NutritionBar
            label="Protein (Otot & Stamina)"
            current={totalProtein}
            target={targetProtein}
            unit="g"
            colorClass="bg-brand-500"
          />
        </div>

        <div className="pt-1 flex gap-2">
          <div className="flex-1 p-2 bg-slate-50 rounded-xl text-center">
            <p className="text-[10px] text-slate-400 font-medium">Sayur & Serat</p>
            <p className="text-xs font-bold text-slate-700">
              {meals.filter(m => m.fiberRating === 'Tinggi' || m.fiberRating === 'Cukup').length > 0
                ? 'Terpenuhi Sebagian'
                : 'Perlu Tambah Serat'}
            </p>
          </div>
          <div className="flex-1 p-2 bg-slate-50 rounded-xl text-center">
            <p className="text-[10px] text-slate-400 font-medium">Hidrasi Air</p>
            <p className="text-xs font-bold text-slate-700">Minimal 8 Gelas</p>
          </div>
        </div>
      </div>

      {/* Quick Meal Logging & Action CTA */}
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
        <div className="flex justify-between items-center mb-3">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Makanan Hari Ini
          </h2>
          <button
            onClick={() => setIsAddingQuick(!isAddingQuick)}
            className="text-xs text-brand-600 font-bold flex items-center gap-1 hover:text-brand-700"
          >
            <PlusCircle className="w-4 h-4" />
            {isAddingQuick ? 'Tutup' : 'Catat Cepat'}
          </button>
        </div>

        {/* Quick form dropdown */}
        {isAddingQuick && (
          <form onSubmit={handleQuickSubmit} className="mb-4 p-3 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
            <p className="text-xs font-semibold text-slate-700">Catat Pengeluaran Makan Cepat:</p>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                placeholder="Nama menu (misal: Nasi Telur Tempe)"
                value={quickMealName}
                onChange={e => setQuickMealName(e.target.value)}
                className="px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-xl focus:ring-1 focus:ring-brand-500"
                required
              />
              <input
                type="number"
                placeholder="Harga (Rp: 12000)"
                value={quickCost}
                onChange={e => setQuickCost(e.target.value)}
                className="px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-xl focus:ring-1 focus:ring-brand-500"
                required
              />
            </div>
            <button
              type="submit"
              className="w-full py-1.5 bg-brand-600 text-white rounded-xl text-xs font-bold hover:bg-brand-700 transition"
            >
              Simpan ke Log
            </button>
          </form>
        )}

        {/* Meal List */}
        {meals.length === 0 ? (
          <div className="text-center py-6 px-4 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
            <p className="text-xs text-slate-500 mb-2">Belum ada makanan yang dicatat hari ini.</p>
            <button
              onClick={onNavigateToChat}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-brand-600 text-white rounded-xl text-xs font-bold shadow-sm"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Foto / Chat Makanan ke AI
            </button>
          </div>
        ) : (
          <div className="space-y-2">
            {meals.map((item) => (
              <div
                key={item.id}
                className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-between"
              >
                <div>
                  <p className="font-bold text-xs text-slate-800">{item.mealName}</p>
                  <p className="text-[11px] text-slate-400">
                    {item.calories} kkal • {item.proteinGrams}g protein • Serat: {item.fiberRating}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-xs font-extrabold text-slate-700">
                    Rp {item.cost.toLocaleString('id-ID')}
                  </p>
                  <p className="text-[10px] text-slate-400">{item.timestamp}</p>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Chat Bot banner link */}
        <div
          onClick={onNavigateToChat}
          className="mt-3 p-3 bg-emerald-50/70 border border-brand-200 rounded-xl flex items-center justify-between cursor-pointer hover:bg-emerald-100/70 transition"
        >
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-brand-600 text-white rounded-lg">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <p className="text-xs font-bold text-brand-900">Foto Struk atau Makananmu</p>
              <p className="text-[11px] text-brand-700">Biar AI hitung gizi & cari lauk penyeimbang murah</p>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-brand-600" />
        </div>
      </div>
    </div>
  );
};

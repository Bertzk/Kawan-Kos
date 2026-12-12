import React, { useState } from 'react';
import { UserProfile } from '../types';
import { X, Check, MapPin, ShieldAlert, Wallet, Sparkles } from 'lucide-react';

interface ProfileModalProps {
  profile: UserProfile;
  isOpen: boolean;
  onClose: () => void;
  onSave: (updated: UserProfile) => void;
}

export const ProfileModal: React.FC<ProfileModalProps> = ({
  profile,
  isOpen,
  onClose,
  onSave
}) => {
  const [formData, setFormData] = useState<UserProfile>(profile);
  const [allergyInput, setAllergyInput] = useState('');

  if (!isOpen) return null;

  const handleAddAllergy = () => {
    if (!allergyInput.trim()) return;
    if (!formData.allergies.includes(allergyInput.trim())) {
      setFormData(prev => ({
        ...prev,
        allergies: [...prev.allergies, allergyInput.trim()]
      }));
    }
    setAllergyInput('');
  };

  const handleRemoveAllergy = (item: string) => {
    setFormData(prev => ({
      ...prev,
      allergies: prev.allergies.filter(a => a !== item)
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl overflow-hidden border border-slate-100 flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-4 bg-gradient-to-r from-brand-600 to-emerald-700 text-white flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-white/20 rounded-xl">
              <Sparkles className="w-5 h-5 text-amber-200" />
            </div>
            <div>
              <h3 className="font-bold text-base">Profil & Kebiasaan Kos</h3>
              <p className="text-xs text-brand-100">AI menyesuaikan saran dengan lambung & kantongmu</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-white/80 hover:text-white hover:bg-white/10 rounded-full transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Form */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4 overflow-y-auto flex-1 text-sm">
          {/* Name */}
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Panggilan Kamu</label>
            <input
              type="text"
              value={formData.name}
              onChange={e => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500 font-medium"
              placeholder="Contoh: Budi"
              required
            />
          </div>

          {/* Location Area */}
          <div>
            <label className="block font-semibold text-slate-700 mb-1 flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-brand-600" />
              Area / Lokasi Kosan Kamu
            </label>
            <input
              type="text"
              value={formData.campusOrArea}
              onChange={e => setFormData({ ...formData, campusOrArea: e.target.value })}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500 font-medium"
              placeholder="Contoh: Pogung Baru UGM, Sleman / Kukusan Depok"
              required
            />
            <p className="text-xs text-slate-400 mt-1">
              Dipakai Gemini untuk mencari apotek & warteg terdekat secara real-time.
            </p>
          </div>

          {/* Daily Food Budget */}
          <div>
            <label className="block font-semibold text-slate-700 mb-1 flex items-center gap-1.5">
              <Wallet className="w-4 h-4 text-emerald-600" />
              Budget Makan Harian (Rp)
            </label>
            <input
              type="number"
              step="1000"
              value={formData.dailyBudgetLimit}
              onChange={e => setFormData({ ...formData, dailyBudgetLimit: Number(e.target.value) || 0 })}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500 font-medium"
              placeholder="40000"
              required
            />
            <p className="text-xs text-slate-400 mt-1">
              Rata-rata pengeluaran makan per hari (anak kos hemat: 30k - 50k).
            </p>
          </div>

          {/* Gastritis Switch */}
          <div className="p-3 bg-amber-50/80 border border-amber-200 rounded-2xl flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <ShieldAlert className="w-5 h-5 text-amber-600 flex-shrink-0" />
              <div>
                <p className="font-semibold text-slate-800 text-xs">Punya Riwayat Maag / GERD?</p>
                <p className="text-[11px] text-slate-500">AI akan otomatis memperingatkan makanan pedas/asam.</p>
              </div>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={formData.hasGastritis}
                onChange={e => setFormData({ ...formData, hasGastritis: e.target.checked })}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-amber-500"></div>
            </label>
          </div>

          {/* Allergies */}
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Alergi atau Pantangan Makanan</label>
            <div className="flex gap-2 mb-2">
              <input
                type="text"
                value={allergyInput}
                onChange={e => setAllergyInput(e.target.value)}
                onKeyDown={e => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddAllergy();
                  }
                }}
                className="flex-1 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-brand-500"
                placeholder="Contoh: Telur, Udang, Kacang..."
              />
              <button
                type="button"
                onClick={handleAddAllergy}
                className="px-3 py-2 bg-slate-800 text-white rounded-xl text-xs font-semibold hover:bg-slate-900 transition"
              >
                Tambah
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5 min-h-[30px]">
              {formData.allergies.map(item => (
                <span
                  key={item}
                  className="inline-flex items-center gap-1 px-2.5 py-1 bg-red-50 text-red-700 border border-red-200 rounded-lg text-xs font-medium"
                >
                  {item}
                  <button
                    type="button"
                    onClick={() => handleRemoveAllergy(item)}
                    className="hover:text-red-900 font-bold ml-1"
                  >
                    ×
                  </button>
                </span>
              ))}
              {formData.allergies.length === 0 && (
                <span className="text-xs text-slate-400 italic">Tidak ada alergi tercatat.</span>
              )}
            </div>
          </div>

          {/* Cooking facility */}
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Fasilitas Masak di Kos</label>
            <select
              value={formData.cookingFacility}
              onChange={e => setFormData({ ...formData, cookingFacility: e.target.value as any })}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:ring-2 focus:ring-brand-500"
            >
              <option value="rice_cooker_only">Hanya Rice Cooker (Bisa rebus telur/mie/kukus)</option>
              <option value="ada_kompor">Ada Dapur Bersama / Kompor Kos</option>
              <option value="beli_luar">100% Selalu Beli di Luar / Warteg</option>
            </select>
          </div>

          {/* Submit */}
          <div className="pt-2">
            <button
              type="submit"
              className="w-full py-3 bg-brand-600 hover:bg-brand-700 active:scale-[0.99] transition text-white font-bold rounded-2xl flex items-center justify-center gap-2 shadow-lg shadow-brand-600/25"
            >
              <Check className="w-5 h-5" />
              Simpan Profil Kos
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

import React, { useState } from 'react';
import { UserProfile, PhysicalSymptom } from '../types';
import { SYMPTOM_DATA } from '../constants';
import { getMedicalTriageAdvice, findNearbyHealthSpots } from '../services/geminiService';
import {
  AlertOctagon,
  ShieldAlert,
  Pill,
  Soup,
  MapPin,
  ExternalLink,
  Search,
  Loader2,
  HeartPulse,
  Info
} from 'lucide-react';

interface EmergencyTriageTabProps {
  profile: UserProfile;
  symptom: PhysicalSymptom;
  onSymptomSelect: (symptom: PhysicalSymptom) => void;
}

export const EmergencyTriageTab: React.FC<EmergencyTriageTabProps> = ({
  profile,
  symptom,
  onSymptomSelect
}) => {
  const currentGuide = SYMPTOM_DATA[symptom] || SYMPTOM_DATA[PhysicalSymptom.SEHAT];
  const [customDetail, setCustomDetail] = useState('');
  const [aiTriageText, setAiTriageText] = useState<string | null>(null);
  const [isTriageLoading, setIsTriageLoading] = useState(false);

  // Search grounding states
  const [nearbyType, setNearbyType] = useState<'apotek' | 'makanan_hangat'>('apotek');
  const [searchResult, setSearchResult] = useState<{ text: string; sources: { title: string; uri: string }[] } | null>(null);
  const [isSearchingNearby, setIsSearchingNearby] = useState(false);

  const handleAskAITriage = async () => {
    setIsTriageLoading(true);
    setAiTriageText(null);
    try {
      const result = await getMedicalTriageAdvice(symptom, customDetail, profile);
      setAiTriageText(result);
    } catch (err) {
      setAiTriageText('Gagal memuat konsultasi AI. Pastikan segera minum air putih hangat dan istirahat.');
    } finally {
      setIsTriageLoading(false);
    }
  };

  const handleSearchNearby = async (type: 'apotek' | 'makanan_hangat') => {
    setNearbyType(type);
    setIsSearchingNearby(true);
    setSearchResult(null);
    try {
      const res = await findNearbyHealthSpots(profile.campusOrArea, type);
      setSearchResult(res);
    } catch (e) {
      setSearchResult({
        text: 'Tidak dapat menemukan data peta saat ini. Silakan cek aplikasi Google Maps di HP kamu.',
        sources: []
      });
    } finally {
      setIsSearchingNearby(false);
    }
  };

  return (
    <div className="space-y-4 pb-20 text-xs">
      {/* Alert Header Box */}
      <div className="p-4 bg-rose-50 border border-rose-200 rounded-3xl">
        <div className="flex items-start gap-2.5">
          <div className="p-2 bg-rose-600 text-white rounded-2xl flex-shrink-0">
            <HeartPulse className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <h2 className="font-extrabold text-rose-900 text-sm">Mode Pertolongan Pertama (P3K Anak Kos)</h2>
            <p className="text-rose-700 mt-0.5 leading-relaxed">
              Panduan mandiri untuk sakit ringan, rekomendasi obat bebas (OTC) hemat, serta pencarian klinik & makanan pemulih terdekat.
            </p>
          </div>
        </div>

        {/* Medical disclaimer badge */}
        <div className="mt-3 p-2 bg-white/80 rounded-xl border border-rose-200/60 flex items-center gap-1.5 text-[11px] text-rose-800">
          <Info className="w-4 h-4 text-rose-600 flex-shrink-0" />
          <span>
            <strong className="font-bold">Disclaimer Etika Medis:</strong> AI ini bukan pengganti diagnosis dokter resmi.
            Jika mengalami gejala darurat di bawah ini, segera ke IGD/Puskesmas.
          </span>
        </div>
      </div>

      {/* Symptom Selection */}
      <div className="bg-white p-4 rounded-3xl border border-slate-100 shadow-sm space-y-3">
        <label className="font-bold text-slate-700 block">Pilih Keluhan Fisik Saat Ini:</label>
        <div className="grid grid-cols-2 gap-2">
          {Object.values(PhysicalSymptom).map((item) => (
            <button
              key={item}
              onClick={() => onSymptomSelect(item)}
              className={`p-2.5 rounded-2xl font-semibold text-left border transition-all ${
                symptom === item
                  ? 'bg-rose-50 text-rose-900 border-rose-400 ring-1 ring-rose-400'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      {/* Red Flags / Tanda Bahaya Wajib ke Dokter */}
      {currentGuide.redFlags.length > 0 && (
        <div className="bg-red-500 text-white p-4 rounded-3xl shadow-sm space-y-2">
          <div className="flex items-center gap-2">
            <AlertOctagon className="w-5 h-5 text-amber-200" />
            <h3 className="font-extrabold text-sm tracking-tight">Kapan Wajib ke Puskesmas / IGD? (Red Flags)</h3>
          </div>
          <p className="text-red-100 text-[11px]">
            Jangan menunda jika kamu mengalami salah satu dari gejala ini:
          </p>
          <ul className="list-disc list-inside space-y-1 text-white font-medium pl-1 text-[11px]">
            {currentGuide.redFlags.map((flag, idx) => (
              <li key={idx}>{flag}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Step by step first-aid actions */}
      <div className="bg-white p-4 rounded-3xl border border-slate-100 shadow-sm space-y-3">
        <h3 className="font-bold text-slate-800 text-xs uppercase tracking-wider flex items-center gap-1.5">
          <ShieldAlert className="w-4 h-4 text-brand-600" />
          Langkah Pertolongan Pertama di Kosan
        </h3>
        <div className="space-y-2">
          {currentGuide.priorityAction.map((action, i) => (
            <div key={i} className="flex items-start gap-2.5 p-2.5 bg-slate-50 rounded-2xl border border-slate-100">
              <span className="w-5 h-5 rounded-full bg-brand-600 text-white font-bold flex items-center justify-center text-[10px] flex-shrink-0 mt-0.5">
                {i + 1}
              </span>
              <p className="text-slate-700 leading-relaxed font-medium">{action}</p>
            </div>
          ))}
        </div>
      </div>

      {/* OTC Medicines */}
      {currentGuide.otcMeds.length > 0 && (
        <div className="bg-white p-4 rounded-3xl border border-slate-100 shadow-sm space-y-3">
          <div className="flex justify-between items-center">
            <h3 className="font-bold text-slate-800 text-xs uppercase tracking-wider flex items-center gap-1.5">
              <Pill className="w-4 h-4 text-emerald-600" />
              Obat Bebas (OTC) Terjangkau di Apotek
            </h3>
            <span className="text-[10px] bg-emerald-50 text-emerald-800 font-semibold px-2 py-0.5 rounded-full">
              Lingkaran Hijau/Biru
            </span>
          </div>

          <div className="space-y-2">
            {currentGuide.otcMeds.map((med, idx) => (
              <div key={idx} className="p-3 bg-slate-50 rounded-2xl border border-slate-200/80 space-y-1">
                <div className="flex justify-between items-start">
                  <p className="font-bold text-slate-800 text-xs">{med.name}</p>
                  <span className="font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-lg text-[10px]">
                    {med.estPrice}
                  </span>
                </div>
                <p className="text-slate-600 font-medium">Cara minum: {med.usageNote}</p>
                <p className="text-amber-700 text-[10px]">⚠️ {med.caution}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Comfort Foods (Makanan Pemulih Hemat) */}
      <div className="bg-white p-4 rounded-3xl border border-slate-100 shadow-sm space-y-3">
        <h3 className="font-bold text-slate-800 text-xs uppercase tracking-wider flex items-center gap-1.5">
          <Soup className="w-4 h-4 text-amber-600" />
          Makanan Pemulih Murah Ramah Kos
        </h3>
        <div className="space-y-2">
          {currentGuide.comfortFoodBudget.map((food, idx) => (
            <div key={idx} className="p-3 bg-amber-50/50 rounded-2xl border border-amber-200/60 flex justify-between items-start">
              <div>
                <p className="font-bold text-slate-800 text-xs">{food.foodName}</p>
                <p className="text-slate-500 text-[11px] mt-0.5">{food.whyGood}</p>
              </div>
              <span className="font-extrabold text-amber-900 bg-amber-100 px-2 py-0.5 rounded-lg text-[10px] whitespace-nowrap">
                {food.price}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* AI Triage Consultant Form */}
      <div className="bg-white p-4 rounded-3xl border border-slate-100 shadow-sm space-y-3">
        <h3 className="font-bold text-slate-800 text-xs uppercase tracking-wider flex items-center gap-1.5">
          <HeartPulse className="w-4 h-4 text-rose-600" />
          Konsultasi Gejala Khusus ke AI
        </h3>
        <p className="text-slate-500 text-[11px]">
          Tuliskan detail rasa sakit yang kamu rasakan (misal: "perut perih seperti dipelintir sejak jam 2 pagi sesudah makan pedas").
        </p>
        <textarea
          value={customDetail}
          onChange={(e) => setCustomDetail(e.target.value)}
          placeholder="Jelaskan apa yang kamu rasakan..."
          className="w-full p-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs focus:ring-2 focus:ring-brand-500 focus:outline-none"
          rows={3}
        />
        <button
          onClick={handleAskAITriage}
          disabled={isTriageLoading}
          className="w-full py-2.5 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-2xl flex items-center justify-center gap-2 transition disabled:opacity-50"
        >
          {isTriageLoading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Menganalisis Panduan Medis Aman...
            </>
          ) : (
            'Dapatkan Panduan Personal AI'
          )}
        </button>

        {aiTriageText && (
          <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 leading-relaxed text-slate-700 whitespace-pre-wrap">
            {aiTriageText}
          </div>
        )}
      </div>

      {/* Real-time Nearby Places via Gemini Search Grounding */}
      <div className="bg-white p-4 rounded-3xl border border-slate-100 shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-slate-800 text-xs uppercase tracking-wider flex items-center gap-1.5">
            <MapPin className="w-4 h-4 text-brand-600" />
            Cari Bantuan di Sekitar Kosmu
          </h3>
          <span className="text-[11px] font-semibold text-slate-400 truncate max-w-[150px]">
            {profile.campusOrArea}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => handleSearchNearby('apotek')}
            disabled={isSearchingNearby}
            className={`p-2.5 rounded-2xl font-bold flex items-center justify-center gap-1.5 border transition ${
              nearbyType === 'apotek' && searchResult
                ? 'bg-brand-600 text-white border-brand-600 shadow-sm'
                : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
            }`}
          >
            <Pill className="w-3.5 h-3.5" />
            Apotek 24 Jam
          </button>
          <button
            onClick={() => handleSearchNearby('makanan_hangat')}
            disabled={isSearchingNearby}
            className={`p-2.5 rounded-2xl font-bold flex items-center justify-center gap-1.5 border transition ${
              nearbyType === 'makanan_hangat' && searchResult
                ? 'bg-amber-600 text-white border-amber-600 shadow-sm'
                : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
            }`}
          >
            <Soup className="w-3.5 h-3.5" />
            Bubur / Sup Hangat
          </button>
        </div>

        {isSearchingNearby && (
          <div className="p-4 text-center text-slate-500 flex flex-col items-center justify-center gap-2">
            <Loader2 className="w-5 h-5 animate-spin text-brand-600" />
            <p>Mencari titik apotek & warung makan di sekitar {profile.campusOrArea}...</p>
          </div>
        )}

        {searchResult && !isSearchingNearby && (
          <div className="space-y-2 mt-2">
            <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200 leading-relaxed text-slate-700 whitespace-pre-wrap">
              {searchResult.text}
            </div>

            {searchResult.sources.length > 0 && (
              <div className="p-2.5 bg-slate-100 rounded-xl space-y-1">
                <p className="font-bold text-[10px] uppercase text-slate-500">Sumber Referensi Web:</p>
                <div className="flex flex-wrap gap-1.5">
                  {searchResult.sources.map((src, i) => (
                    <a
                      key={i}
                      href={src.uri}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-2 py-1 bg-white text-brand-700 border border-slate-200 rounded-lg text-[10px] hover:underline"
                    >
                      <ExternalLink className="w-3 h-3" />
                      {src.title || 'Tautan Lokasi'}
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

import React, { useState, useRef } from 'react';
import { UserProfile, PhysicalSymptom, ChatMessage, MealLogItem } from '../types';
import { evaluateMealInput, MealEvaluationResult } from '../services/geminiService';
import {
  Send,
  Camera,
  Image as ImageIcon,
  Loader2,
  Sparkles,
  AlertTriangle,
  ArrowRight,
  Plus,
  Coins
} from 'lucide-react';

interface MealChatTabProps {
  profile: UserProfile;
  symptom: PhysicalSymptom;
  remainingBudget: number;
  onAddMealToLog: (meal: Omit<MealLogItem, 'id' | 'timestamp'>) => void;
}

export const MealChatTab: React.FC<MealChatTabProps> = ({
  profile,
  symptom,
  remainingBudget,
  onAddMealToLog
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      sender: 'agent',
      text: `Halo ${profile.name}! 🥣 Aku asisten KawanKos. Ketik apa yang baru kamu makan (misal: "Nasi rames warteg tempe orek dan telur balado Rp 13.000") atau foto langsung piring/struk belanjamu. Aku akan bantu evaluasi gizi & carikan menu penyeimbang murah buat nanti!`,
      timestamp: 'Baru saja'
    }
  ]);
  const [inputVal, setInputVal] = useState('');
  const [selectedImage, setSelectedImage] = useState<{ base64: string; mimeType: string; previewUrl: string } | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const resultStr = reader.result as string;
      const base64Data = resultStr.split(',')[1];
      setSelectedImage({
        base64: base64Data,
        mimeType: file.type || 'image/jpeg',
        previewUrl: resultStr
      });
    };
    reader.readAsDataURL(file);
  };

  const handleSend = async (textOverride?: string) => {
    const textToSend = textOverride || inputVal;
    if (!textToSend.trim() && !selectedImage) return;

    const userMsgId = Date.now().toString();
    const userMsg: ChatMessage = {
      id: userMsgId,
      sender: 'user',
      text: textToSend.trim(),
      timestamp: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
      imageUrl: selectedImage?.previewUrl
    };

    setMessages(prev => [...prev, userMsg]);
    setInputVal('');
    const currentImg = selectedImage;
    setSelectedImage(null);
    setIsLoading(true);

    try {
      const evaluation: MealEvaluationResult = await evaluateMealInput({
        text: textToSend,
        imageBase64: currentImg?.base64,
        mimeType: currentImg?.mimeType,
        profile,
        currentSymptom: symptom,
        remainingBudget
      });

      const agentMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        sender: 'agent',
        text: evaluation.explainableAdvice,
        timestamp: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
        mealAnalysis: {
          dishName: evaluation.dishName,
          estimatedCost: evaluation.estimatedCost,
          calories: evaluation.calories,
          proteinGrams: evaluation.proteinGrams,
          fiberEvaluation: evaluation.fiberEvaluation,
          gastroCaution: evaluation.gastroCaution,
          budgetSafeAlternative: evaluation.budgetSafeAlternative,
          budgetCostAlternative: evaluation.budgetCostAlternative
        }
      };

      setMessages(prev => [...prev, agentMsg]);
    } catch (err) {
      setMessages(prev => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          sender: 'agent',
          text: 'Maaf kawan, jaringanku agak tersendat. Coba ketik menu makanannya secara singkat ya!',
          timestamp: 'Baru saja'
        }
      ]);
    } finally {
      setIsLoading(false);
      setTimeout(scrollToBottom, 100);
    }
  };

  const handleSaveToDaily = (analysis: ChatMessage['mealAnalysis']) => {
    if (!analysis) return;
    onAddMealToLog({
      mealName: analysis.dishName,
      cost: analysis.estimatedCost,
      calories: analysis.calories,
      proteinGrams: analysis.proteinGrams,
      fiberRating: 'Cukup',
      healthImpactNote: analysis.gastroCaution || 'Evaluasi AI'
    });
    alert(`Berhasil menambahkan "${analysis.dishName}" ke ringkasan harian!`);
  };

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
      {/* Header Info */}
      <div className="px-4 py-3 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-brand-600 text-white flex items-center justify-center font-bold text-xs shadow-sm">
            KK
          </div>
          <div>
            <h3 className="font-bold text-xs text-slate-800">Konsultan Gizi KawanKos</h3>
            <p className="text-[10px] text-emerald-600 font-semibold flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Sisa Budget: Rp {remainingBudget.toLocaleString('id-ID')}
            </p>
          </div>
        </div>
        <span className="text-[10px] bg-slate-200/80 text-slate-600 font-medium px-2 py-0.5 rounded-full">
          {symptom}
        </span>
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 p-4 overflow-y-auto space-y-3.5 text-xs">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
          >
            {/* Sender Label & Timestamp */}
            <span className="text-[10px] text-slate-400 mb-1 px-1">
              {msg.sender === 'user' ? 'Kamu' : 'KawanKos'} • {msg.timestamp}
            </span>

            {/* Bubble */}
            <div
              className={`max-w-[85%] rounded-2xl p-3.5 ${
                msg.sender === 'user'
                  ? 'bg-brand-600 text-white rounded-tr-none'
                  : 'bg-slate-100 text-slate-800 rounded-tl-none border border-slate-200/50'
              }`}
            >
              {msg.imageUrl && (
                <img
                  src={msg.imageUrl}
                  alt="Upload preview"
                  className="rounded-xl mb-2 max-h-48 w-full object-cover border border-white/20"
                />
              )}
              <p className="leading-relaxed whitespace-pre-wrap">{msg.text}</p>

              {/* Structured Meal Analysis Card if present */}
              {msg.mealAnalysis && (
                <div className="mt-3 pt-3 border-t border-slate-200 bg-white p-3 rounded-xl shadow-xs text-slate-800 space-y-2">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="text-[10px] uppercase font-bold text-brand-600">Teridentifikasi</p>
                      <p className="font-bold text-xs">{msg.mealAnalysis.dishName}</p>
                    </div>
                    <span className="text-xs font-extrabold text-slate-700 bg-slate-100 px-2 py-0.5 rounded-lg">
                      ~Rp {msg.mealAnalysis.estimatedCost.toLocaleString('id-ID')}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-1.5 text-[11px] bg-slate-50 p-2 rounded-lg">
                    <div>
                      <span className="text-slate-400">Energi:</span>{' '}
                      <span className="font-semibold">{msg.mealAnalysis.calories} kkal</span>
                    </div>
                    <div>
                      <span className="text-slate-400">Protein:</span>{' '}
                      <span className="font-semibold">{msg.mealAnalysis.proteinGrams} gram</span>
                    </div>
                  </div>

                  {msg.mealAnalysis.gastroCaution && (
                    <div className="flex items-start gap-1.5 p-2 bg-amber-50 text-amber-800 rounded-lg text-[11px]">
                      <AlertTriangle className="w-3.5 h-3.5 text-amber-600 flex-shrink-0 mt-0.5" />
                      <span>{msg.mealAnalysis.gastroCaution}</span>
                    </div>
                  )}

                  {/* Balancing Dish Suggestion */}
                  <div className="p-2 bg-emerald-50/70 border border-emerald-200 rounded-lg text-[11px]">
                    <p className="font-bold text-emerald-800 flex items-center gap-1">
                      <Sparkles className="w-3 h-3 text-emerald-600" />
                      Menu Penyeimbang Nanti (Hemat):
                    </p>
                    <p className="text-slate-700 mt-0.5 font-medium">
                      {msg.mealAnalysis.budgetSafeAlternative} (~Rp{' '}
                      {msg.mealAnalysis.budgetCostAlternative.toLocaleString('id-ID')})
                    </p>
                  </div>

                  <button
                    onClick={() => handleSaveToDaily(msg.mealAnalysis)}
                    className="w-full mt-1 py-1.5 bg-brand-600 hover:bg-brand-700 text-white rounded-lg font-bold text-[11px] flex items-center justify-center gap-1.5 shadow-sm"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Simpan Menu ke Dashboard Harian
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex items-center gap-2 text-slate-400 text-xs italic">
            <Loader2 className="w-4 h-4 animate-spin text-brand-600" />
            KawanKos sedang mengevaluasi gizi & menghitung ramah kantong...
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Suggested Quick Prompts */}
      <div className="px-3 py-1.5 bg-slate-50 border-t border-slate-100 flex gap-1.5 overflow-x-auto text-[11px]">
        <button
          onClick={() => handleSend('Nasi warteg: sayur bayam, tempe orek, telur dadar Rp 12.000')}
          className="whitespace-nowrap px-2.5 py-1 bg-white border border-slate-200 rounded-full text-slate-600 hover:bg-slate-100"
        >
          🍛 Nasi Warteg Telur Rp 12rb
        </button>
        <button
          onClick={() => handleSend('Indomie kuah telur + sawi Rp 8.000')}
          className="whitespace-nowrap px-2.5 py-1 bg-white border border-slate-200 rounded-full text-slate-600 hover:bg-slate-100"
        >
          🍜 Indomie Kuah Telur
        </button>
        <button
          onClick={() => handleSend('Sisa uang tinggal Rp 15rb buat malam, rekomendasi apa?')}
          className="whitespace-nowrap px-2.5 py-1 bg-white border border-slate-200 rounded-full text-slate-600 hover:bg-slate-100"
        >
          💡 Saran Makan Malam Hemat
        </button>
      </div>

      {/* Input Box & Photo Upload */}
      <div className="p-3 bg-white border-t border-slate-100">
        {selectedImage && (
          <div className="relative inline-block mb-2">
            <img
              src={selectedImage.previewUrl}
              alt="Thumbnail preview"
              className="w-16 h-16 object-cover rounded-xl border border-brand-500 shadow-sm"
            />
            <button
              onClick={() => setSelectedImage(null)}
              className="absolute -top-2 -right-2 bg-red-600 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs font-bold"
            >
              ×
            </button>
          </div>
        )}

        <div className="flex items-center gap-2">
          {/* File Input */}
          <input
            type="file"
            accept="image/*"
            ref={fileInputRef}
            onChange={handleImageSelect}
            className="hidden"
          />

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="p-2.5 text-slate-500 hover:text-brand-600 hover:bg-brand-50 rounded-2xl transition border border-slate-200"
            title="Upload Foto Makanan / Struk Warteg"
          >
            <Camera className="w-5 h-5" />
          </button>

          <input
            type="text"
            value={inputVal}
            onChange={(e) => setInputVal(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleSend();
              }
            }}
            placeholder={selectedImage ? 'Tambahkan catatan jika perlu...' : 'Ketik menu / upload foto warteg...'}
            className="flex-1 px-4 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-brand-500 font-medium"
          />

          <button
            type="button"
            disabled={isLoading || (!inputVal.trim() && !selectedImage)}
            onClick={() => handleSend()}
            className="p-2.5 bg-brand-600 text-white rounded-2xl hover:bg-brand-700 disabled:opacity-40 disabled:hover:bg-brand-600 transition shadow-md shadow-brand-600/20"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

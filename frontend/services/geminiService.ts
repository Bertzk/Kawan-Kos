import { GoogleGenAI, Type } from '@google/genai';
import { UserProfile, PhysicalSymptom } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY, vertexai: true });

export interface MealEvaluationResult {
  dishName: string;
  estimatedCost: number;
  calories: number;
  proteinGrams: number;
  fiberEvaluation: string;
  gastroCaution?: string;
  budgetSafeAlternative: string;
  budgetCostAlternative: number;
  explainableAdvice: string;
}

export async function evaluateMealInput(params: {
  text?: string;
  imageBase64?: string;
  mimeType?: string;
  profile: UserProfile;
  currentSymptom: PhysicalSymptom;
  remainingBudget: number;
}): Promise<MealEvaluationResult> {
  const { text, imageBase64, mimeType, profile, currentSymptom, remainingBudget } = params;

  const systemPrompt = `
Anda adalah "KawanKos", AI asisten gizi & budget terpercaya untuk anak kos Indonesia.
Prinsip Anda:
1. Bertanggung jawab, beretika tinggi, dan meminimalkan risiko keputusan gizi/kesehatan.
2. Nada bicara: hangat, solutif, empati khas teman kos yang paham keterbatasan uang saku (hindari bahasa kaku/robotik).
3. Profil user:
   - Nama: ${profile.name}
   - Lokasi: ${profile.campusOrArea}
   - Riwayat Maag: ${profile.hasGastritis ? 'Ya (sangat rentan pedas/asam/telat makan)' : 'Tidak'}
   - Alergi: ${profile.allergies.join(', ') || 'Tidak ada'}
   - Status keluhan saat ini: ${currentSymptom}
   - Sisa uang makan hari ini: Rp ${remainingBudget.toLocaleString('id-ID')}

Tugas:
Analisis makanan dari teks atau gambar struk/makanan. Berikan perkiraan kalori, protein, evaluasi serat, catatan ramah lambung/alergi, dan rekomendasi menu penyeimbang berikutnya yang ramah kantong kos (di bawah sisa uang).
Kembalikan format JSON persis sesuai skema.`;

  const contentsParts: any[] = [];
  if (imageBase64 && mimeType) {
    contentsParts.push({
      inlineData: {
        data: imageBase64,
        mimeType: mimeType
      }
    });
  }
  contentsParts.push({
    text: text || 'Tolong evaluasi makanan atau struk pada foto ini.'
  });

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: {
      role: 'user',
      parts: contentsParts,
    },
    config: {
      systemInstruction: systemPrompt,
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          dishName: { type: Type.STRING, description: 'Nama makanan yang diidentifikasi' },
          estimatedCost: { type: Type.NUMBER, description: 'Estimasi harga khas warteg/kantin kos dalam Rupiah' },
          calories: { type: Type.NUMBER, description: 'Estimasi total kalori kkal' },
          proteinGrams: { type: Type.NUMBER, description: 'Estimasi gram protein' },
          fiberEvaluation: { type: Type.STRING, description: 'Komentar ringkas tentang serat (sayur/buah)' },
          gastroCaution: { type: Type.STRING, description: 'Peringatan khusus maag atau alergi, jika ada' },
          budgetSafeAlternative: { type: Type.STRING, description: 'Saran menu penyeimbang makan selanjutnya yang murah dan sehat' },
          budgetCostAlternative: { type: Type.NUMBER, description: 'Estimasi harga menu penyeimbang murah (Rp)' },
          explainableAdvice: { type: Type.STRING, description: 'Catatan ramah dan solutif untuk user' }
        },
        required: [
          'dishName',
          'estimatedCost',
          'calories',
          'proteinGrams',
          'fiberEvaluation',
          'budgetSafeAlternative',
          'budgetCostAlternative',
          'explainableAdvice'
        ]
      }
    }
  });

  try {
    const raw = response.text || '{}';
    return JSON.parse(raw);
  } catch (e) {
    return {
      dishName: 'Menu Makanan Kos',
      estimatedCost: 15000,
      calories: 500,
      proteinGrams: 16,
      fiberEvaluation: 'Perlu tambahan sayur seperti bayam atau lalapan.',
      budgetSafeAlternative: 'Beli sayur sop kantin + telur rebus',
      budgetCostAlternative: 8000,
      explainableAdvice: 'Tetap jaga hidrasi dan jangan telat makan ya!'
    };
  }
}

export async function findNearbyHealthSpots(
  location: string,
  category: 'apotek' | 'makanan_hangat'
): Promise<{ text: string; sources: { title: string; uri: string }[] }> {
  const query = category === 'apotek'
    ? `Daftar apotek 24 jam atau apotek terdekat di sekitar ${location} beserta estimasi lokasi/jalan dan nomor telepon bila ada.`
    : `Rekomendasi warung bubur ayam, warung sup bening, atau makanan sehat hangat murah ramah kantong mahasiswa di sekitar ${location}.`;

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: {
      role: 'user',
      parts: [{ text: query }]
    },
    config: {
      tools: [{ googleSearch: {} }],
      systemInstruction: 'Anda adalah navigator lokal anak kos. Berikan informasi yang ringkas, akurat, dan sangat membantu mahasiswa yang sedang butuh bantuan cepat. Sertakan patokan jalan.'
    }
  });

  const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
  const sources: { title: string; uri: string }[] = [];

  for (const chunk of groundingChunks) {
    if (chunk.web?.uri) {
      sources.push({
        title: chunk.web.title || 'Informasi Lokasi',
        uri: chunk.web.uri
      });
    }
  }

  return {
    text: response.text || 'Tidak dapat mengambil data lokasi saat ini.',
    sources
  };
}

export async function getMedicalTriageAdvice(
  symptom: PhysicalSymptom,
  customDetail: string,
  profile: UserProfile
): Promise<string> {
  const prompt = `
Pengguna anak kos mengeluhkan: "${symptom}".
Detail tambahan: "${customDetail || 'Tidak ada detail tambahan'}".
Profil User:
- Lokasi: ${profile.campusOrArea}
- Riwayat Maag/Gerd: ${profile.hasGastritis ? 'Ya' : 'Tidak'}
- Alergi: ${profile.allergies.join(', ') || 'Nihil'}

Sebagai AI kesehatan tingkat pertama yang beretika medis ketat:
1. Berikan panduan pertolongan pertama mandiri yang aman (non-invasif).
2. Sebutkan obat bebas (OTC bertanda lingkaran hijau/biru) yang lumrah di warung/apotek terdekat (misal antasida, paracetamol, oralit) beserta kisaran harga hemat mahasiswa.
3. Berikan disclaimer bahwa AI ini bukan pengganti dokter.
4. Tegaskan "Red Flags" (tanda bahaya) kapan anak kos HARUS segera ke IGD/Puskesmas (misal muntah darah, demam >3 hari, dehidrasi berat).
5. Gaya bahasa: tenang, empatik, tidak panik, jelas langkah per langkah. Hindari istilah kedokteran yang berbelit-belit.`;

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: {
      role: 'user',
      parts: [{ text: prompt }]
    }
  });

  return response.text || 'Harap segera minum air hangat dan istirahat. Hubungi puskesmas terdekat jika gejala memburuk.';
}

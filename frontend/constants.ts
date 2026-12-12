import { PhysicalSymptom, EmergencyGuide } from './types';

export const DEFAULT_PROFILE = {
  name: 'Budi Santoso',
  campusOrArea: 'Kukusan Teknik UI, Depok',
  dailyBudgetLimit: 45000,
  hasGastritis: true,
  allergies: ['Seafood'],
  cookingFacility: 'rice_cooker_only' as const
};

export const SYMPTOM_DATA: Record<PhysicalSymptom, EmergencyGuide> = {
  [PhysicalSymptom.SEHAT]: {
    symptom: PhysicalSymptom.SEHAT,
    priorityAction: [
      'Pertahankan minum air putih minimal 2 liter per hari.',
      'Jadwal makan teratur (pagi, siang, malam) agar lambung tetap stabil.',
      'Jangan begadang lebih dari jam 12 malam saat tugas kuliah menumpuk.'
    ],
    otcMeds: [],
    comfortFoodBudget: [
      { foodName: 'Sayur bening bayam + tempe tahu warteg', price: 'Rp 8.000 - Rp 10.000', whyGood: 'Sumber serat dan zat besi alami harga ramah.' },
      { foodName: 'Pisang ambon / Cavendish 1 buah', price: 'Rp 3.000', whyGood: 'Energi cepat dan ramah lambung.' }
    ],
    redFlags: []
  },
  [PhysicalSymptom.MAAG]: {
    symptom: PhysicalSymptom.MAAG,
    priorityAction: [
      'Jangan biarkan lambung kosong total; isi dengan biskuit tawar atau pisang jika belum bisa makan nasi.',
      'Minum air hangat perlahan, hindari air dingin/es atau kopi.',
      'Hindari posisi berbaring telentang langsung setelah makan (tunggu 2 jam).'
    ],
    otcMeds: [
      {
        name: 'Antasida Doen / Mylanta / Promag tablet kunyah',
        estPrice: 'Rp 4.000 - Rp 9.000 / strip',
        usageNote: 'Kunyah 1 tablet 1 jam sebelum makan atau saat perih melanda.',
        caution: 'Jangan dikonsumsi terus menerus lebih dari 2 minggu tanpa resep dokter.'
      }
    ],
    comfortFoodBudget: [
      { foodName: 'Bubur ayam polos tanpa sambal & tanpa emping berlebih', price: 'Rp 10.000', whyGood: 'Tekstur lembut mudah dicerna dinding lambung yang iritasi.' },
      { foodName: 'Oatmeal seduh air hangat / biskuit gandum', price: 'Rp 5.000', whyGood: 'Menyerap asam lambung berlebih di kos.' }
    ],
    redFlags: [
      'Muntah berwarna gelap seperti bubuk kopi atau ada darah.',
      'BAB berwarna hitam pekat.',
      'Nyeri dada tajam menusuk yang menjalar ke lengan/leher.'
    ]
  },
  [PhysicalSymptom.MASUK_ANGIN]: {
    symptom: PhysicalSymptom.MASUK_ANGIN,
    priorityAction: [
      'Gunakan jaket atau kaus kaki hangat di dalam kamar kos.',
      'Buat air jahe hangat atau teh chamomile manis hangat.',
      'Istirahat tidur lebih awal malam ini (minimal 7-8 jam).'
    ],
    otcMeds: [
      {
        name: 'Paracetamol 500mg (Sanmol / generic)',
        estPrice: 'Rp 3.500 - Rp 6.000 / strip',
        usageNote: '1 tablet diminum sesudah makan jika badan meriang atau demam > 37.8°C.',
        caution: 'Maksimal 4 tablet sehari (2000mg) untuk mencegah beban hati.'
      },
      {
        name: 'Tolak Angin / Antangin sachet',
        estPrice: 'Rp 4.000 / sachet',
        usageNote: 'Minum 1 sachet sesudah makan sebelum tidur.',
        caution: 'Mengandung herba penghangat; jangan minum saat perut kosong jika punya maag akut.'
      }
    ],
    comfortFoodBudget: [
      { foodName: 'Sup ayam sayur bening hangat kantin', price: 'Rp 10.000 - Rp 14.000', whyGood: 'Kaldu hangat mengencerkan lendir dan memberi elektrolit.' },
      { foodName: 'Wedang jahe / air madu hangat kosan', price: 'Rp 3.000', whyGood: 'Meredakan rasa mual dan menggigil.' }
    ],
    redFlags: [
      'Demam tinggi > 38.8°C tidak turun setelah 2 hari minum paracetamol.',
      'Sesak napas atau batuk berdarah.',
      'Muncul bintik merah khas demam berdarah di kulit.'
    ]
  },
  [PhysicalSymptom.PUSING]: {
    symptom: PhysicalSymptom.PUSING,
    priorityAction: [
      'Tutup laptop, istirahatkan mata selama 20 menit dari paparan layar biru.',
      'Minum minimal 500ml air putih hangat, seringkali pusing anak kos diakibatkan dehidrasi.',
      'Lakukan peregangan leher dan bahu yang kaku akibat membungkuk di meja kos.'
    ],
    otcMeds: [
      {
        name: 'Paracetamol 500mg atau Bodrex sakit kepala',
        estPrice: 'Rp 3.500 - Rp 5.000 / strip',
        usageNote: 'Minum 1 tablet setelah makan.',
        caution: 'Hindari obat yang mengandung kafein tinggi jika pusing disertai tremor.'
      }
    ],
    comfortFoodBudget: [
      { foodName: 'Air kelapa murni kemasan atau warung es kelapa tanpa gula sirup', price: 'Rp 8.000', whyGood: 'Kaya elektrolit kalium dan magnesium alami.' },
      { foodName: 'Telur rebus 2 butir + nasi hangat', price: 'Rp 6.000', whyGood: 'Protein dan kolin tinggi untuk nutrisi otak yang lelah.' }
    ],
    redFlags: [
      'Pusing berputar hebat (vertigo) disertai muntah terus menerus.',
      'Kelemahan pada satu sisi wajah atau anggota gerak.',
      'Penglihatan ganda atau pingsan.'
    ]
  },
  [PhysicalSymptom.DIARE]: {
    symptom: PhysicalSymptom.DIARE,
    priorityAction: [
      'Fokus utama: cegah dehidrasi! Minum larutan oralit setiap kali selesai buang air besar cair.',
      'Hindari susu, gorengan berlemak, kopi, dan makanan pedas warung.',
      'Makan makanan BRAT (Banana/Pisang, Rice/Nasi putih, Applesauce, Toast/Roti).'
    ],
    otcMeds: [
      {
        name: 'Oralit sachet (Oralite Phapros / Indofarma)',
        estPrice: 'Rp 1.000 - Rp 2.000 / sachet',
        usageNote: 'Larutkan 1 sachet dalam 200ml air matang, minum perlahan.',
        caution: 'Wajib diminum untuk menggantikan elektrolit yang keluar.'
      },
      {
        name: 'Attapulgite (New Diatabs / Entrostop)',
        estPrice: 'Rp 6.000 - Rp 9.000 / strip',
        usageNote: '2 tablet setelah BAB cair pertama, maksimal 12 tablet sehari.',
        caution: 'Hentikan bila BAB sudah normal, jangan gunakan jika ada lendir darah.'
      }
    ],
    comfortFoodBudget: [
      { foodName: 'Nasi putih hangat + telur dadar minim minyak + kuah kecap', price: 'Rp 7.000', whyGood: 'Mudah diserap usus tanpa memicu kontraksi berlebih.' },
      { foodName: 'Pisang kepok / pisang raja matang', price: 'Rp 2.500', whyGood: 'Kandungan pektin membantu memadatkan feses.' }
    ],
    redFlags: [
      'BAB disertai darah atau berwarna hitam pekat.',
      'Mata cekung, bibir sangat kering, tidak buang air kecil lebih dari 6 jam (dehidrasi berat).',
      'Demam tinggi > 38.5°C.'
    ]
  }
};

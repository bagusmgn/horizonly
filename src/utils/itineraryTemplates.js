// Template rekomendasi itinerary. Format aktivitas: [mulai, selesai, judul, lokasi, catatan]
// Kata kunci dicocokkan ke tujuan trip (huruf kecil, substring).

const toActivity = ([start_time, end_time, title, location = '', notes = '']) => ({
  start_time,
  end_time,
  title,
  location: location || title,
  notes,
});

const TEMPLATES = [
  {
    keys: ['jepang', 'japan', 'tokyo', 'kyoto', 'osaka'],
    arrival: [
      ['10:00', '12:00', 'Tiba dan menuju hotel', 'Bandara / stasiun utama', 'Siapkan kartu transportasi (IC card)'],
      ['14:00', '16:00', 'Check-in dan istirahat', 'Hotel'],
      ['17:00', '20:00', 'Makan malam dan jalan santai', 'Area kuliner lokal'],
    ],
    pool: [
      [
        ['08:00', '10:00', 'Kuil dan jalan area tradisional', 'Kuil terdekat'],
        ['11:00', '13:00', 'Makan siang ramen atau sushi', 'Restoran lokal'],
        ['14:00', '17:00', 'Museum atau taman kota', 'Museum atau taman terdekat'],
        ['18:00', '21:00', 'Makan malam dan jalan malam', 'Distrik hiburan'],
      ],
      [
        ['08:30', '11:00', 'Pasar pagi dan kuliner jalanan', 'Pasar tradisional'],
        ['11:30', '13:00', 'Landmark utama kota', 'Landmark utama'],
        ['14:30', '17:30', 'Belanja di area pertokoan', 'Area belanja'],
        ['19:00', '21:00', 'Makan malam di restoran lokal', 'Restoran lokal'],
      ],
      [
        ['07:30', '10:00', 'Perjalanan sehari ke kota sekitar', 'Stasiun kereta terdekat', 'Cek jadwal kereta sebelumnya'],
        ['10:30', '13:00', 'Taman atau kebun bersejarah', 'Taman bersejarah'],
        ['14:00', '16:30', 'Situs bersejarah', 'Situs bersejarah'],
        ['18:00', '20:30', 'Makan malam dan istirahat', 'Restoran lokal'],
      ],
    ],
    departure: [
      ['08:00', '09:00', 'Check-out dari hotel', 'Hotel'],
      ['09:30', '11:00', 'Belanja oleh-oleh', 'Toko oleh-oleh'],
      ['12:00', '14:00', 'Menuju bandara atau stasiun', 'Bandara / stasiun'],
    ],
  },
  {
    keys: ['korea', 'seoul', 'busan'],
    arrival: [
      ['10:00', '12:00', 'Tiba dan menuju hotel', 'Bandara / stasiun', 'Siapkan kartu transportasi'],
      ['14:00', '16:00', 'Check-in dan istirahat', 'Hotel'],
      ['17:00', '20:00', 'Makan malam Korean BBQ', 'Area kuliner'],
    ],
    pool: [
      [
        ['08:00', '10:30', 'Istana dan area hanok', 'Gyeongbokgung'],
        ['11:00', '13:00', 'Makan siang di pasar lokal', 'Pasar tradisional'],
        ['14:00', '17:00', 'Kawasan belanja dan kafe', 'Myeongdong'],
        ['18:30', '21:00', 'Jalan malam sungai', 'Sungai Han'],
      ],
      [
        ['09:00', '11:30', 'Menara dan pemandangan kota', 'Namsan Tower'],
        ['12:00', '13:30', 'Kuliner jalanan', 'Area kuliner'],
        ['14:30', '17:30', 'Museum atau galeri', 'Museum terdekat'],
        ['19:00', '21:00', 'Makan malam bebas', 'Restoran lokal'],
      ],
    ],
    departure: [
      ['08:00', '09:00', 'Check-out dari hotel', 'Hotel'],
      ['09:30', '11:00', 'Belanja kosmetik dan oleh-oleh', 'Toko kosmetik'],
      ['12:00', '14:00', 'Menuju bandara', 'Bandara'],
    ],
  },
  {
    keys: ['bali', 'ubud', 'kuta', 'seminyak', 'canggu', 'nusa dua'],
    arrival: [
      ['10:00', '12:00', 'Tiba dan menuju villa', 'Bandara Ngurah Rai', 'Siapkan uang tunai rupiah'],
      ['14:00', '16:00', 'Check-in dan kolam renang', 'Villa / hotel'],
      ['17:30', '19:30', 'Sunset dan makan malam', 'Pantai terdekat'],
    ],
    pool: [
      [
        ['07:00', '09:00', 'Sarapan dan yoga pagi', 'Area Ubud'],
        ['09:30', '12:00', 'Sawah terasering', 'Tegalalang Rice Terrace'],
        ['13:00', '14:30', 'Makan siang', 'Warung lokal'],
        ['15:00', '18:00', 'Pantai atau pura', 'Pura Tanah Lot'],
      ],
      [
        ['08:00', '10:30', 'Snorkeling atau diving', 'Pantai Amed'],
        ['11:00', '13:00', 'Makan seafood', 'Restoran pantai'],
        ['14:30', '17:00', 'Waktu bebas di pantai', 'Pantai terdekat'],
        ['18:30', '20:30', 'Makan malam dan jalan', 'Jalan Legian'],
      ],
    ],
    departure: [
      ['08:00', '09:00', 'Check-out', 'Villa / hotel'],
      ['09:30', '11:00', 'Belanja oleh-oleh', 'Pasar Sukawati'],
      ['12:00', '13:30', 'Menuju bandara', 'Bandara Ngurah Rai'],
    ],
  },
  {
    keys: ['yogya', 'jogja', 'yogyakarta'],
    arrival: [
      ['10:00', '12:00', 'Tiba dan menuju penginapan', 'Bandara / stasiun Tugu'],
      ['14:00', '16:00', 'Check-in dan istirahat', 'Penginapan'],
      ['17:00', '19:30', 'Makan malam gudeg', 'Area Malioboro'],
    ],
    pool: [
      [
        ['07:00', '10:00', 'Candi Prambanan', 'Candi Prambanan', 'Datang pagi untuk menghindari panas'],
        ['10:30', '12:30', 'Makan siang', 'Warung lokal'],
        ['13:30', '16:00', 'Keraton Yogyakarta', 'Keraton Yogyakarta'],
        ['17:00', '20:00', 'Jalan malam Malioboro', 'Malioboro'],
      ],
      [
        ['07:00', '10:00', 'Candi Borobudur', 'Candi Borobudur', 'Cek jam buka dan tiket'],
        ['10:30', '12:30', 'Makan siang', 'Warung dekat candi'],
        ['13:30', '16:00', 'Tamansari', 'Taman Sari'],
        ['17:00', '19:00', 'Kopi dan jalan santai', 'Kawasan Kotagede'],
      ],
    ],
    departure: [
      ['08:00', '09:00', 'Check-out', 'Penginapan'],
      ['09:30', '11:00', 'Belanja bakpia atau oleh-oleh', 'Toko oleh-oleh'],
      ['12:00', '13:30', 'Menuju bandara atau stasiun', 'Bandara / stasiun'],
    ],
  },
  {
    keys: ['lombok', 'senggigi'],
    pool: [
      [
        ['07:30', '10:00', 'Pantai Kuta Lombok', 'Pantai Kuta Lombok', 'Datang pagi agar tidak panas'],
        ['10:30', '12:30', 'Makan siang seafood', 'Warung seafood pantai'],
        ['13:30', '16:30', 'Air terjun Tiu Kelep', 'Air Terjun Tiu Kelep', 'Siapkan sepatu trekking'],
        ['17:30', '19:30', 'Sunset di Pantai Mawun', 'Pantai Mawun'],
      ],
      [
        ['08:00', '12:00', 'Snorkeling di Gili Islands', 'Gili Trawangan', 'Cek jadwal kapal'],
        ['12:30', '14:00', 'Makan siang di Gili', 'Restoran Gili'],
        ['14:30', '17:00', 'Bersepeda keliling pulau', 'Gili Trawangan'],
        ['18:00', '20:00', 'Makan malam', 'Area Gili'],
      ],
    ],
  },
  {
    keys: ['labuan bajo', 'komodo'],
    pool: [
      [
        ['06:30', '09:00', 'Snorkeling di Pulau Kanawa', 'Pulau Kanawa', 'Bawa tabir surya'],
        ['09:30', '12:00', 'Makan siang di kapal', 'Kapal wisata'],
        ['13:00', '16:00', 'Pink Beach', 'Pink Beach'],
        ['17:00', '19:00', 'Sunset di atas kapal', 'Kapal wisata'],
      ],
      [
        ['06:00', '12:00', 'Trekking Pulau Padar', 'Pulau Padar', 'Mulai pagi, jalur menanjak'],
        ['12:30', '14:00', 'Makan siang', 'Kapal wisata'],
        ['15:00', '17:30', 'Pantai dan snorkeling', 'Pantai Pink'],
        ['18:30', '20:30', 'Makan malam seafood', 'Area Labuan Bajo'],
      ],
    ],
  },
  {
    keys: ['bandung'],
    pool: [
      [
        ['08:00', '10:00', 'Kawah Putih', 'Kawah Putih', 'Berangkat pagi agar tidak macet'],
        ['10:30', '12:00', 'Makan siang sunda', 'Warung sunda'],
        ['13:00', '15:00', 'Kebun teh Ciwidey', 'Perkebunan teh'],
        ['16:00', '18:00', 'Kafe dengan pemandangan', 'Lembang'],
      ],
      [
        ['08:30', '10:30', 'Jalan Braga dan sejarah', 'Jalan Braga'],
        ['11:00', '13:00', 'Kuliner dan kopi', 'Kawasan Dago'],
        ['14:00', '17:00', 'Belanja factory outlet', 'Factory outlet'],
        ['19:00', '21:00', 'Makan malam', 'Alun-alun Bandung'],
      ],
    ],
  },
  {
    keys: ['malaysia', 'kuala lumpur', 'penang', 'melaka'],
    arrival: [
      ['10:00', '12:00', 'Tiba dan menuju hotel', 'Bandara', 'Siapkan eSIM atau kartu lokal'],
      ['14:00', '16:00', 'Check-in dan istirahat', 'Hotel'],
      ['17:30', '20:00', 'Makan malam hawker', 'Jalan Alor'],
    ],
    pool: [
      [
        ['08:00', '10:30', 'Menara Petronas', 'Menara Petronas'],
        ['11:00', '13:00', 'Makan siang nasi kandar', 'Jalan Alor'],
        ['14:00', '17:00', 'Batu Caves', 'Batu Caves', 'Waspada monyet, jaga barang'],
        ['18:30', '21:00', 'Malam di Bukit Bintang', 'Bukit Bintang'],
      ],
      [
        ['08:30', '11:00', 'Pasar Central dan Little India', 'Central Market'],
        ['11:30', '13:00', 'Makan siang', 'Restoran lokal'],
        ['14:00', '17:00', 'Museum atau galeri', 'Museum Nasional'],
        ['19:00', '21:00', 'Makan malam', 'Chinatown'],
      ],
    ],
    departure: [
      ['08:00', '09:00', 'Check-out', 'Hotel'],
      ['09:30', '11:00', 'Belanja oleh-oleh', 'Pusat perbelanjaan'],
      ['12:00', '14:00', 'Menuju bandara', 'Bandara'],
    ],
  },
  {
    keys: ['vietnam', 'hanoi', 'da nang', 'ho chi minh', 'saigon'],
    arrival: [
      ['10:00', '12:00', 'Tiba dan menuju hotel', 'Bandara', 'Tukar uang atau gunakan ATM'],
      ['14:00', '16:00', 'Check-in dan istirahat', 'Hotel'],
      ['17:30', '20:00', 'Kopi telur dan jalan malam', 'Old Quarter'],
    ],
    pool: [
      [
        ['08:00', '10:30', 'Danau Hoan Kiem', 'Hoan Kiem Lake'],
        ['11:00', '12:30', 'Makan siang pho', 'Kuliner lokal'],
        ['13:30', '16:30', 'Kuil Literatur', 'Van Mieu'],
        ['18:00', '20:30', 'Makan malam', 'Old Quarter'],
      ],
      [
        ['08:30', '11:30', 'Teluk Ha Long (day trip)', 'Ha Long Bay', 'Sertakan jadwal kapal'],
        ['12:00', '13:30', 'Makan siang di kapal', 'Kapal wisata'],
        ['14:00', '17:00', 'Kayak atau pantai', 'Ha Long Bay'],
        ['18:30', '20:30', 'Makan malam', 'Area kota'],
      ],
    ],
  },
  {
    keys: ['thailand', 'bangkok', 'phuket', 'chiang mai'],
    arrival: [
      ['10:00', '12:00', 'Tiba dan menuju hotel', 'Bandara', 'Tukar uang dan siapkan eSIM'],
      ['14:00', '16:00', 'Check-in dan istirahat', 'Hotel'],
      ['17:30', '20:00', 'Makan malam street food', 'Area kuliner'],
    ],
    pool: [
      [
        ['07:30', '10:30', 'Kuil Wat Pho dan Grand Palace', 'Grand Palace', 'Pakai pakaian sopan'],
        ['11:00', '13:00', 'Makan siang di pasar', 'Pasar terdekat'],
        ['14:00', '17:00', 'Naik perahu di kanal', 'Sungai Chao Phraya'],
        ['18:30', '21:00', 'Malam di pasar malam', 'Pasar malam'],
      ],
    ],
    departure: [
      ['08:00', '09:00', 'Check-out', 'Hotel'],
      ['09:30', '11:00', 'Belanja oleh-oleh', 'Pusat perbelanjaan'],
      ['12:00', '14:00', 'Menuju bandara', 'Bandara'],
    ],
  },
  {
    keys: ['singapore', 'singapura'],
    arrival: [
      ['10:00', '12:00', 'Tiba dan menuju hotel', 'Changi Airport', 'Beli kartu EZ-Link'],
      ['14:00', '16:00', 'Check-in dan istirahat', 'Hotel'],
      ['17:30', '20:00', 'Makan malam hawker', 'Maxwell Food Centre'],
    ],
    pool: [
      [
        ['08:30', '11:00', 'Gardens by the Bay', 'Gardens by the Bay'],
        ['11:30', '13:00', 'Makan siang', 'Hawker center'],
        ['14:00', '17:00', 'Marina Bay dan pemandangan', 'Marina Bay'],
        ['18:30', '21:00', 'Night Safari atau jalan malam', 'Clarke Quay'],
      ],
    ],
    departure: [
      ['08:00', '09:00', 'Check-out', 'Hotel'],
      ['09:30', '11:00', 'Belanja oleh-oleh', 'Orchard Road'],
      ['12:00', '14:00', 'Menuju bandara', 'Changi Airport'],
    ],
  },
];

function genericTemplate(destination) {
  return {
    arrival: [
      ['10:00', '12:00', `Tiba di ${destination}`, destination],
      ['14:00', '16:00', 'Check-in dan istirahat', 'Penginapan'],
      ['17:00', '19:30', 'Makan malam dan jalan sore', destination],
    ],
    pool: [
      [
        ['08:00', '10:30', 'Jelajah pusat kota', destination],
        ['11:00', '13:00', 'Makan siang kuliner lokal', destination],
        ['14:00', '17:00', 'Kunjungi landmark utama', destination],
        ['18:00', '20:30', 'Makan malam', destination],
      ],
      [
        ['09:00', '11:30', 'Museum atau tempat bersejarah', destination],
        ['12:00', '13:30', 'Makan siang', destination],
        ['14:30', '17:30', 'Waktu bebas dan belanja', destination],
        ['19:00', '21:00', 'Jalan malam', destination],
      ],
    ],
    departure: [
      ['08:00', '09:00', 'Check-out', 'Penginapan'],
      ['09:30', '11:00', 'Belanja oleh-oleh', destination],
      ['12:00', '14:00', 'Menuju bandara atau stasiun', destination],
    ],
  };
}

// Template yang tidak punya arrival/departure khusus memakai versi umum
function findTemplate(destination) {
  const d = destination.toLowerCase();
  const found = TEMPLATES.find((t) => t.keys.some((k) => d.includes(k)));
  if (!found) return genericTemplate(destination);
  const generic = genericTemplate(destination);
  return {
    arrival: found.arrival ?? generic.arrival,
    departure: found.departure ?? generic.departure,
    pool: found.pool,
  };
}

const PACE_LIMIT = { santai: 2, seimbang: 3, padat: 4 };
const HEMAT_THRESHOLD = { IDR: 500000, JPY: 10000, USD: 40, EUR: 40, SGD: 50 };
const FOOD_HINT = /makan|kuliner|pasar|belanja|seafood|warung|restoran|sarapan/i;

export function budgetTier(budget, dayCount, currency) {
  if (!budget || dayCount < 1) return 'none';
  const perDay = budget / dayCount;
  const threshold = HEMAT_THRESHOLD[currency] ?? 40;
  if (perDay < threshold) return 'hemat';
  if (perDay > threshold * 4) return 'premium';
  return 'normal';
}

const appendNote = (notes, tip) => (notes ? `${notes}. ${tip}` : tip);

// Mengembalikan array per hari; tiap hari berisi daftar aktivitas siap disimpan.
// opsi:
//   pace     : 'santai' | 'seimbang' | 'padat' (jumlah aktivitas per hari)
//   currency : mata uang trip, untuk menentukan batas anggaran hemat
//   budget   : total anggaran trip
export function generateItinerary(destination, dayCount, { pace = 'seimbang', currency = 'IDR', budget = null } = {}) {
  const tpl = findTemplate(destination || 'tujuan');
  const limit = PACE_LIMIT[pace] ?? PACE_LIMIT.seimbang;
  const tier = budgetTier(budget, dayCount, currency);
  const plan = [];

  for (let i = 0; i < dayCount; i++) {
    let source;
    let isDeparture = false;
    if (i === 0) source = tpl.arrival;
    else if (i === dayCount - 1 && dayCount > 1) {
      source = tpl.departure;
      isDeparture = true;
    } else source = tpl.pool[(i - 1) % tpl.pool.length];

    let acts = source.map(toActivity);
    if (!isDeparture) acts = acts.slice(0, limit);

    if (tier === 'hemat') {
      acts = acts.map((a) =>
        FOOD_HINT.test(a.title) ? { ...a, notes: appendNote(a.notes, 'Pilih warung lokal agar hemat') } : a
      );
    } else if (tier === 'premium') {
      acts = acts.map((a) =>
        FOOD_HINT.test(a.title) ? { ...a, notes: appendNote(a.notes, 'Bisa pilih restoran favoritmu') } : a
      );
    }

    plan.push(acts);
  }

  return plan;
}

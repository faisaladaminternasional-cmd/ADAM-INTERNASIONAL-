import fs from 'fs';
import path from 'path';
import { CrmSnapshot } from '../src/types/crm';
import { StoredUser } from './auth';

export interface PersistentDb extends CrmSnapshot {
  users: StoredUser[];
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
export const UPLOADS_DIR = path.resolve(DATA_DIR, 'uploads');
const STORE_PATH = path.resolve(DATA_DIR, 'crm-store.json');

function ensureDirs() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  }
}

function createInitialDb(): PersistentDb {
  return {
    users: [],
    maskapai: [
      {
        id: 'msk-1',
        nama: 'Saudia Airlines',
        kodeIata: 'SV',
        rute: 'CGK - JED / MED Direct',
        bagasiKg: 46,
        catatan: 'Penerbangan langsung tanpa transit, air zamzam 5L',
      },
      {
        id: 'msk-2',
        nama: 'Garuda Indonesia',
        kodeIata: 'GA',
        rute: 'CGK - JED Direct',
        bagasiKg: 40,
        catatan: 'Full service maskapai nasional, katering Nusantara',
      },
      {
        id: 'msk-3',
        nama: 'Lion Air Premium Charter',
        kodeIata: 'JT',
        rute: 'SUB / CGK - MED Direct',
        bagasiKg: 30,
        catatan: 'Direct Madinah charter Airbus A330-900neo',
      },
    ],
    hotels: [
      {
        id: 'htl-1',
        nama: 'Pullman Zamzam Makkah',
        kota: 'Makkah',
        bintang: 5,
        jarakMasjid: '50 meter (Pelataran Masjidil Haram)',
        tipeKamarTersedia: 'Quad, Triple, Double',
      },
      {
        id: 'htl-2',
        nama: 'Anwar Al Madinah Mövenpick',
        kota: 'Madinah',
        bintang: 5,
        jarakMasjid: '30 meter (Gerbang Wanita Masjid Nabawi)',
        tipeKamarTersedia: 'Quad, Triple, Double',
      },
      {
        id: 'htl-3',
        nama: 'Voco Makkah an IHG Hotel',
        kota: 'Makkah',
        bintang: 4,
        jarakMasjid: '1.2 km (Shuttle Bus 24 Jam)',
        tipeKamarTersedia: 'Quad, Triple, Double',
      },
      {
        id: 'htl-4',
        nama: 'Dallah Taibah Hotel',
        kota: 'Madinah',
        bintang: 4,
        jarakMasjid: '120 meter (Pelataran Masjid Nabawi)',
        tipeKamarTersedia: 'Quad, Triple, Double',
      },
    ],
    pakets: [
      {
        id: 'pkt-1',
        namaPaket: 'Umroh Akbar Syawal VIP 9 Hari',
        kodePaket: 'ADM-SYW-09',
        jumlahHari: 9,
        hargaQuad: 34500000,
        hargaTriple: 37500000,
        hargaDouble: 41000000,
        maskapaiId: 'msk-1',
        hotelMakkahId: 'htl-1',
        hotelMadinahId: 'htl-2',
        kuotaDefault: 45,
        flyerUrl: '/src/assets/images/flyer_makkah_haram_1796124744388.jpg',
        aktif: true,
        fasilitasBlocks: [
          {
            id: 'blk-1',
            type: 'heading',
            align: 'center',
            bold: true,
            text: 'FASILITAS PAKET UMROH AKBAR SYAWAL VIP 9 HARI',
          },
          {
            id: 'blk-2',
            type: 'image',
            align: 'center',
            imageUrl: '/src/assets/images/flyer_makkah_haram_1796124744388.jpg',
            caption: 'Akomodasi Pelataran Masjidil Haram — Pullman Zamzam Makkah',
            widthPercent: 85,
          },
          {
            id: 'blk-3',
            type: 'paragraph',
            align: 'justify',
            text: 'Nikmati kekhusyukan ibadah umroh bersama Adam Internasional dengan layanan pendampingan penuh oleh Muthowwif berpengalaman lulusan Al-Azhar & Universitas Islam Madinah. Penerbangan langsung Saudia Airlines tanpa transit memastikan stamina jamaah tetap prima setibanya di Tanah Suci.',
          },
          {
            id: 'blk-4',
            type: 'bullet',
            align: 'left',
            text: 'Tiket Pesawat PP Saudia Airlines Direct (CGK - JED / MED) kelas ekonomi',
          },
          {
            id: 'blk-5',
            type: 'bullet',
            align: 'left',
            text: 'Akomodasi Hotel Bintang 5 Makkah (Pullman Zamzam) & Madinah (Anwar Al Madinah)',
          },
          {
            id: 'blk-6',
            type: 'bullet',
            align: 'left',
            text: 'Visa Umroh resmi Arab Saudi, Asuransi Perjalanan & Siskopatuh',
          },
          {
            id: 'blk-7',
            type: 'bullet',
            align: 'left',
            text: 'Konsumsi Fullboard 3x sehari menu Nusantara, Air Zamzam 5 Liter & Perlengkapan Eksklusif',
          },
        ],
      },
      {
        id: 'pkt-2',
        namaPaket: 'Umroh Reguler Nyaman 12 Hari + City Tour Thaif',
        kodePaket: 'ADM-REG-12',
        jumlahHari: 12,
        hargaQuad: 29800000,
        hargaTriple: 32000000,
        hargaDouble: 35000000,
        maskapaiId: 'msk-2',
        hotelMakkahId: 'htl-3',
        hotelMadinahId: 'htl-4',
        kuotaDefault: 45,
        flyerUrl: '/src/assets/images/flyer_madinah_nabawi_1796124745306.jpg',
        aktif: true,
        fasilitasBlocks: [
          {
            id: 'blk-21',
            type: 'heading',
            align: 'center',
            bold: true,
            text: 'PROGRAM UMROH 12 HARI NYAMAN + THAIF',
          },
          {
            id: 'blk-22',
            type: 'image',
            align: 'center',
            imageUrl: '/src/assets/images/flyer_madinah_nabawi_1796124745306.jpg',
            caption: 'Suasana Tenang Masjid Nabawi Madinah Al-Munawwarah',
            widthPercent: 85,
          },
          {
            id: 'blk-23',
            type: 'paragraph',
            align: 'justify',
            text: 'Paket perjalanan ibadah 12 hari dengan durasi lebih panjang di Madinah dan Makkah serta dilengkapi ziarah kota Thaif yang sejuk. Cocok untuk keluarga dan rombongan majelis taklim.',
          },
          {
            id: 'blk-24',
            type: 'bullet',
            align: 'left',
            text: 'Tiket Garuda Indonesia Direct CGK - JED termasuk bagasi 40 kg',
          },
          {
            id: 'blk-25',
            type: 'bullet',
            align: 'left',
            text: 'City Tour Kota Thaif + Kereta Gantung Al Hada & Kuliner Nasi Mandi',
          },
        ],
      },
    ],
    keberangkatan: [
      {
        id: 'kbr-1',
        paketId: 'pkt-1',
        namaKeberangkatan: 'Kloter 01 — 14 Januari 2027 (VIP 9 Hari)',
        tanggalBerangkat: '2027-01-14',
        tanggalPulang: '2027-01-22',
        kuota: 45,
        status: 'Dibuka',
        tourLeader: 'Ustadz H. Fauzan Rahman, Lc.',
      },
      {
        id: 'kbr-2',
        paketId: 'pkt-2',
        namaKeberangkatan: 'Kloter 02 — 04 Februari 2027 (12 Hari + Thaif)',
        tanggalBerangkat: '2027-02-04',
        tanggalPulang: '2027-02-15',
        kuota: 40,
        status: 'Dibuka',
        tourLeader: 'Ustadz Muhammad Yusuf, M.Ag.',
      },
    ],
    agens: [
      {
        id: 'agn-1',
        nama: 'Hj. Siti Aminah — Perwakilan Jakarta Selatan',
        kodeAgen: 'AGN-JKT-01',
        telepon: '081288994411',
        email: 'aminah.agen@adaminternasional.id',
        kota: 'Jakarta Selatan',
        komisiPerJamaah: 1500000,
        aktif: true,
      },
      {
        id: 'agn-2',
        nama: 'H. Ridwan Kamil — Perwakilan Bandung',
        kodeAgen: 'AGN-BDG-02',
        telepon: '081322334455',
        email: 'ridwan.agen@adaminternasional.id',
        kota: 'Bandung',
        komisiPerJamaah: 1500000,
        aktif: true,
      },
    ],
    jamaah: [
      {
        id: 'jmh-1',
        kodePendaftaran: 'REG-2027-001',
        fullName: 'AHMAD HIDAYATULLAH',
        title: 'Mr',
        jenisKelamin: 'L',
        placeOfBirth: 'JAKARTA',
        dateOfBirth: '1978-05-14',
        nik: '3174011405780002',
        passportNo: 'C8492011',
        issuedDate: '2024-03-10',
        expireDate: '2029-03-10',
        issuePlace: 'JAKARTA SELATAN',
        relation: 'Suami (Kepala Keluarga)',
        keluargaId: 'KEL-AHMAD',
        grup: 'Keluarga H. Ahmad',
        kontak: '081299001122',
        email: 'ahmad.h@example.com',
        alamat: 'Jl. Kemang Timur No. 42, Jakarta Selatan',
        keberangkatanId: 'kbr-1',
        paketId: 'pkt-1',
        agenId: 'agn-1',
        tipeKamar: 'Quad',
        kamarId: 'kmr-1',
        totalTagihan: 34500000,
        pembayaran: [
          {
            id: 'pay-1',
            jenis: 'DP',
            nominal: 10000000,
            tanggalBayar: '2026-11-10',
            metode: 'Transfer BSI',
            buktiTransferUrl: '',
            buktiFileName: 'Belum dilampirkan',
            catatan: 'DP Pendaftaran Awal',
            dicatatOleh: 'Admin Travel',
          },
          {
            id: 'pay-2',
            jenis: 'Cicilan',
            nominal: 10000000,
            tanggalBayar: '2026-11-25',
            metode: 'Transfer Mandiri',
            buktiTransferUrl: '',
            buktiFileName: 'Belum dilampirkan',
            catatan: 'Cicilan Tahap 1',
            dicatatOleh: 'Admin Travel',
          },
        ],
        dokumen: [
          { tipe: 'KTP', fileUrl: '', fileName: 'KTP_Ahmad.pdf', uploadedAt: '2026-11-10' },
          { tipe: 'KK', fileUrl: '', fileName: 'KK_Ahmad.pdf', uploadedAt: '2026-11-10' },
          { tipe: 'Paspor', fileUrl: '', fileName: 'Paspor_Ahmad.jpg', uploadedAt: '2026-11-12' },
          { tipe: 'Vaksin', fileUrl: '', fileName: 'Vaksin_Meningitis.pdf', uploadedAt: '2026-11-15' },
          { tipe: 'Foto', fileUrl: '', fileName: 'Foto_4x6_Ahmad.jpg', uploadedAt: '2026-11-15' },
        ],
        createdAt: '2026-11-10',
        createdBy: 'Admin Travel',
      },
      {
        id: 'jmh-2',
        kodePendaftaran: 'REG-2027-002',
        fullName: 'FATIMAH AZ ZAHRA',
        title: 'Mrs',
        jenisKelamin: 'P',
        placeOfBirth: 'BANDUNG',
        dateOfBirth: '1982-09-21',
        nik: '3174012109820005',
        passportNo: 'C8492012',
        issuedDate: '2024-03-10',
        expireDate: '2029-03-10',
        issuePlace: 'JAKARTA SELATAN',
        relation: 'Istri (Mahram: Ahmad Hidayatullah)',
        keluargaId: 'KEL-AHMAD',
        grup: 'Keluarga H. Ahmad',
        kontak: '081299001123',
        email: 'fatimah.az@example.com',
        alamat: 'Jl. Kemang Timur No. 42, Jakarta Selatan',
        keberangkatanId: 'kbr-1',
        paketId: 'pkt-1',
        agenId: 'agn-1',
        tipeKamar: 'Quad',
        kamarId: 'kmr-1',
        totalTagihan: 34500000,
        pembayaran: [
          {
            id: 'pay-3',
            jenis: 'Pelunasan',
            nominal: 34500000,
            tanggalBayar: '2026-11-15',
            metode: 'Transfer BSI',
            buktiTransferUrl: '',
            buktiFileName: 'Belum dilampirkan',
            catatan: 'Pelunasan langsung',
            dicatatOleh: 'Admin Travel',
          },
        ],
        dokumen: [
          { tipe: 'KTP', fileUrl: '', fileName: 'KTP_Fatimah.pdf', uploadedAt: '2026-11-10' },
          { tipe: 'KK', fileUrl: '', fileName: 'KK_Ahmad.pdf', uploadedAt: '2026-11-10' },
        ],
        createdAt: '2026-11-10',
        createdBy: 'Admin Travel',
      },
      {
        id: 'jmh-3',
        kodePendaftaran: 'REG-2027-003',
        fullName: 'ZAYD BIN AHMAD',
        title: 'Mstr',
        jenisKelamin: 'L',
        placeOfBirth: 'JAKARTA',
        dateOfBirth: '2011-02-08',
        nik: '3174010802110001',
        passportNo: 'C8492013',
        issuedDate: '2024-03-12',
        expireDate: '2029-03-12',
        issuePlace: 'JAKARTA SELATAN',
        relation: 'Anak Kandung (Mahram: Ahmad Hidayatullah)',
        keluargaId: 'KEL-AHMAD',
        grup: 'Keluarga H. Ahmad',
        kontak: '081299001122',
        email: 'ahmad.h@example.com',
        alamat: 'Jl. Kemang Timur No. 42, Jakarta Selatan',
        keberangkatanId: 'kbr-1',
        paketId: 'pkt-1',
        agenId: 'agn-1',
        tipeKamar: 'Quad',
        kamarId: 'kmr-1',
        totalTagihan: 34500000,
        pembayaran: [
          {
            id: 'pay-4',
            jenis: 'DP',
            nominal: 15000000,
            tanggalBayar: '2026-11-12',
            metode: 'Transfer BSI',
            buktiTransferUrl: '',
            buktiFileName: 'Belum dilampirkan',
            catatan: 'DP Paket Quad',
            dicatatOleh: 'Admin Travel',
          },
        ],
        dokumen: [
          { tipe: 'KK', fileUrl: '', fileName: 'KK_Ahmad.pdf', uploadedAt: '2026-11-10' },
          { tipe: 'Paspor', fileUrl: '', fileName: 'Paspor_Zayd.jpg', uploadedAt: '2026-11-12' },
        ],
        createdAt: '2026-11-10',
        createdBy: 'Admin Travel',
      },
      {
        id: 'jmh-4',
        kodePendaftaran: 'REG-2027-004',
        fullName: 'AISYAH NURHALIZA',
        title: 'Ms',
        jenisKelamin: 'P',
        placeOfBirth: 'SURABAYA',
        dateOfBirth: '1991-11-02',
        nik: '3578014211910004',
        passportNo: 'C7710394',
        issuedDate: '2023-08-20',
        expireDate: '2028-08-20',
        issuePlace: 'SURABAYA',
        relation: 'Mandiri (Grup Majelis Taklim)',
        keluargaId: 'SOLO-01',
        grup: 'Majelis Taklim Al-Ikhlas',
        kontak: '081355667788',
        email: 'aisyah.n@example.com',
        alamat: 'Jl. Dharmawangsa No. 18, Surabaya',
        keberangkatanId: 'kbr-1',
        paketId: 'pkt-1',
        agenId: 'agn-2',
        tipeKamar: 'Double',
        totalTagihan: 41000000,
        pembayaran: [
          {
            id: 'pay-5',
            jenis: 'DP',
            nominal: 10000000,
            tanggalBayar: '2026-11-18',
            metode: 'Transfer BCA',
            buktiTransferUrl: '',
            buktiFileName: 'Belum dilampirkan',
            catatan: 'DP Double Room',
            dicatatOleh: 'Agen Bandung',
          },
        ],
        dokumen: [
          { tipe: 'KTP', fileUrl: '', fileName: 'KTP_Aisyah.jpg', uploadedAt: '2026-11-18' },
          { tipe: 'KK', fileUrl: '', fileName: 'KK_Aisyah.pdf', uploadedAt: '2026-11-18' },
          { tipe: 'Paspor', fileUrl: '', fileName: 'Paspor_Aisyah.jpg', uploadedAt: '2026-11-19' },
          { tipe: 'Vaksin', fileUrl: '', fileName: 'Vaksin_Aisyah.pdf', uploadedAt: '2026-11-20' },
          { tipe: 'Foto', fileUrl: '', fileName: 'Foto_Aisyah.jpg', uploadedAt: '2026-11-20' },
        ],
        createdAt: '2026-11-18',
        createdBy: 'Agen Bandung',
      },
      {
        id: 'jmh-5',
        kodePendaftaran: 'REG-2027-005',
        fullName: 'RAHMAT HIDAYAT',
        title: 'Mr',
        jenisKelamin: 'L',
        placeOfBirth: 'GARUT',
        dateOfBirth: '1970-04-12',
        nik: '3205011204700003',
        passportNo: 'B9930122',
        issuedDate: '2022-10-05',
        expireDate: '2027-10-05',
        issuePlace: 'BANDUNG',
        relation: 'Suami (Kepala Keluarga)',
        keluargaId: 'KEL-RAHMAT',
        grup: 'Rombongan Bandung',
        kontak: '081223344556',
        email: 'rahmat.h@example.com',
        alamat: 'Jl. Dago Asri No. 9, Bandung',
        keberangkatanId: 'kbr-2',
        paketId: 'pkt-2',
        agenId: 'agn-2',
        tipeKamar: 'Triple',
        totalTagihan: 32000000,
        pembayaran: [
          {
            id: 'pay-6',
            jenis: 'DP',
            nominal: 8000000,
            tanggalBayar: '2026-11-22',
            metode: 'Transfer BSI',
            buktiTransferUrl: '',
            buktiFileName: 'Belum dilampirkan',
            catatan: 'DP Paket 12 Hari',
            dicatatOleh: 'Agen Bandung',
          },
        ],
        dokumen: [
          { tipe: 'KTP', fileUrl: '', fileName: 'KTP_Rahmat.jpg', uploadedAt: '2026-11-22' },
        ],
        createdAt: '2026-11-22',
        createdBy: 'Agen Bandung',
      },
    ],
    kamar: [
      {
        id: 'kmr-1',
        keberangkatanId: 'kbr-1',
        nomorKamar: 'Q-101 (Keluarga H. Ahmad)',
        tipe: 'Quad',
        kapasitas: 4,
        catatan: 'Keluarga H. Ahmad sekamar',
      },
      {
        id: 'kmr-2',
        keberangkatanId: 'kbr-1',
        nomorKamar: 'D-201 (Akhwat)',
        tipe: 'Double',
        kapasitas: 2,
        catatan: 'Kamar Double Akhwat',
      },
    ],
    surat: [
      {
        id: 'srt-1',
        jenis: 'Paspor',
        nomorSurat: '042/REK-PSP/ADM/XI/2026',
        tanggalSurat: '2026-11-20',
        jamaahId: 'jmh-1',
        namaSubjek: 'AHMAD HIDAYATULLAH',
        nikOrNip: '3174011405780002',
        jabatanAtauTujuan: 'Calon Jamaah Umroh Kloter 14 Jan 2027',
        instansiAtauKanim: 'Kantor Imigrasi Kelas I Khusus Non TPI Jakarta Selatan',
        keberangkatanId: 'kbr-1',
        keterangan: 'Permohonan penerbitan / perpanjangan paspor RI untuk keperluan ibadah Umroh.',
        dibuatOleh: 'Divisi Surat Rekomendasi',
      },
    ],
    mitra: [
      {
        id: 'mtr-1',
        namaMitra: 'Al-Haramain Land Arrangement Saudi',
        kategori: 'Land Arrangement & Visa',
        pic: 'Syekh Abdullah Al-Mansoor',
        telepon: '+966 55 812 9044',
        email: 'ops@alharamain-la.sa',
        alamat: 'Al Aziziyah District, Makkah, Saudi Arabia',
      },
      {
        id: 'mtr-2',
        namaMitra: 'Soekarno-Hatta Lounge & Handling VIP',
        kategori: 'Airport Handling',
        pic: 'Bapak Hendra Wijaya',
        telepon: '081199887766',
        email: 'handling@soettavip.id',
        alamat: 'Terminal 3 Bandara Internasional Soekarno-Hatta',
      },
    ],
    layanan: [
      {
        id: 'lyn-1',
        namaLayanan: 'Pengurusan Visa Umroh & Asuransi Saudi',
        mitraId: 'mtr-1',
        hargaSatuan: 2450000,
        satuan: 'Pax',
        deskripsi: 'Pengurusan visa elektronik resmi Muassasah + asuransi perjalanan Saudi.',
      },
      {
        id: 'lyn-2',
        namaLayanan: 'Airport Handling Terminal 3 & Zamzam',
        mitraId: 'mtr-2',
        hargaSatuan: 350000,
        satuan: 'Pax',
        deskripsi: 'Check-in kolektif, porter koper, lounge keberangkatan, dan distribusi zamzam.',
      },
    ],
    pembelianLayanan: [
      {
        id: 'bly-1',
        layananId: 'lyn-1',
        mitraId: 'mtr-1',
        keberangkatanId: 'kbr-1',
        qty: 45,
        totalHarga: 110250000,
        tanggal: '2026-11-24',
        statusBayar: 'DP',
        buktiTransferUrl: '',
        buktiFileName: 'Belum dilampirkan',
        catatan: 'DP 50% pengurusan visa 45 pax Kloter 01',
      },
    ],
    setoran: [
      {
        id: 'str-1',
        mitraId: 'mtr-1',
        pembelianLayananId: 'bly-1',
        tanggal: '2026-11-24',
        nominal: 55000000,
        metode: 'SWIFT Wire Transfer',
        buktiTransferUrl: '',
        buktiFileName: 'Belum dilampirkan',
        status: 'Terverifikasi',
        catatan: 'Setoran termin 1 ke Al-Haramain LA',
      },
    ],
    suppliers: [
      {
        id: 'sup-1',
        namaSupplier: 'CV Barokah Koper & Perlengkapan Haji',
        kategori: 'Koper & Tas',
        kontak: 'Bapak Agus Salim',
        telepon: '081711223344',
        alamat: 'Tanah Abang Blok B Lt. 3, Jakarta Pusat',
      },
      {
        id: 'sup-2',
        namaSupplier: 'Konveksi Ihram & Batik Nusantara',
        kategori: 'Kain Ihram & Seragam',
        kontak: 'Ibu Nurhayati',
        telepon: '081899007766',
        alamat: 'Jl. Cigondewah Rahayu No. 12, Bandung',
      },
    ],
    produk: [
      {
        id: 'prd-1',
        kodeProduk: 'GDG-KPR-24',
        namaProduk: 'Koper Hardcase Fiber 24 Inch Adam Internasional',
        kategori: 'Koper & Tas',
        satuan: 'Pcs',
        stok: 85,
        stokMinimal: 30,
        hargaBeli: 425000,
        supplierId: 'sup-1',
      },
      {
        id: 'prd-2',
        kodeProduk: 'GDG-IHR-01',
        namaProduk: 'Kain Ihram Katun Premium 2 Lembar + Sabuk',
        kategori: 'Perlengkapan Ibadah',
        satuan: 'Set',
        stok: 62,
        stokMinimal: 25,
        hargaBeli: 165000,
        supplierId: 'sup-2',
      },
      {
        id: 'prd-3',
        kodeProduk: 'GDG-BTK-01',
        namaProduk: 'Seragam Batik Resmi Adam Internasional',
        kategori: 'Seragam',
        satuan: 'Pcs',
        stok: 94,
        stokMinimal: 30,
        hargaBeli: 135000,
        supplierId: 'sup-2',
      },
      {
        id: 'prd-4',
        kodeProduk: 'GDG-MKN-01',
        namaProduk: 'Mukena & Bergo Syari Umroh Eksklusif',
        kategori: 'Perlengkapan Ibadah',
        satuan: 'Set',
        stok: 48,
        stokMinimal: 20,
        hargaBeli: 185000,
        supplierId: 'sup-2',
      },
    ],
    stockOpname: [
      {
        id: 'opn-1',
        produkId: 'prd-1',
        tanggal: '2026-11-28',
        stokSistem: 85,
        stokFisik: 85,
        selisih: 0,
        catatan: 'Audit gudang akhir bulan November — sesuai',
        petugas: 'Staf Gudang',
      },
    ],
    pembelianProduk: [
      {
        id: 'pbp-1',
        produkId: 'prd-1',
        supplierId: 'sup-1',
        tanggal: '2026-11-15',
        qty: 50,
        hargaSatuan: 425000,
        totalHarga: 21250000,
        buktiTransferUrl: '',
        buktiFileName: 'Belum dilampirkan',
        catatan: 'Restock koper kloter Januari 2027',
      },
    ],
    pengeluaranProduk: [
      {
        id: 'klr-1',
        produkId: 'prd-1',
        keberangkatanId: 'kbr-1',
        jamaahId: 'jmh-1',
        tanggal: '2026-11-26',
        qty: 3,
        penerima: 'Keluarga H. Ahmad Hidayatullah',
        catatan: 'Pengambilan perlengkapan 3 pax di kantor pusat',
      },
    ],
  };
}

class JsonStore {
  private db: PersistentDb;
  private writeLock: Promise<void> = Promise.resolve();

  constructor() {
    ensureDirs();
    if (fs.existsSync(STORE_PATH)) {
      try {
        const raw = fs.readFileSync(STORE_PATH, 'utf8');
        this.db = JSON.parse(raw) as PersistentDb;
      } catch {
        this.db = createInitialDb();
        this.flushSync();
      }
    } else {
      this.db = createInitialDb();
      this.flushSync();
    }
  }

  private flushSync() {
    ensureDirs();
    const tmpPath = `${STORE_PATH}.tmp`;
    fs.writeFileSync(tmpPath, JSON.stringify(this.db, null, 2), 'utf8');
    fs.renameSync(tmpPath, STORE_PATH);
  }

  getReadonly(): PersistentDb {
    return this.db;
  }

  async mutate<T>(fn: (draft: PersistentDb) => T): Promise<T> {
    let result!: T;
    this.writeLock = this.writeLock.then(() => {
      result = fn(this.db);
      this.flushSync();
    });
    await this.writeLock;
    return result;
  }
}

export const store = new JsonStore();

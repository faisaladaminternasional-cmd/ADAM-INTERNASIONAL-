export type UserRole =
  | 'pimpinan'
  | 'travel'
  | 'operasional'
  | 'surat'
  | 'manifest'
  | 'layanan'
  | 'gudang'
  | 'agen';

export interface UserAccount {
  id: string;
  username: string;
  namaLengkap: string;
  role: UserRole;
  agenId?: string;
  aktif: boolean;
  createdAt: string;
}

export type BlockAlign = 'left' | 'center' | 'right' | 'justify';

export interface RichBlock {
  id: string;
  type: 'heading' | 'paragraph' | 'bullet' | 'numbered' | 'image';
  align: BlockAlign;
  text?: string;
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
  imageUrl?: string;
  caption?: string;
  widthPercent?: number;
}

export interface Maskapai {
  id: string;
  nama: string;
  kodeIata: string;
  rute: string;
  bagasiKg: number;
  catatan: string;
}

export interface Hotel {
  id: string;
  nama: string;
  kota: 'Makkah' | 'Madinah' | 'Jeddah';
  bintang: number;
  jarakMasjid: string;
  tipeKamarTersedia: string;
}

export interface PaketUmroh {
  id: string;
  namaPaket: string;
  kodePaket: string;
  jumlahHari: number;
  hargaQuad: number;
  hargaTriple: number;
  hargaDouble: number;
  maskapaiId: string;
  hotelMakkahId: string;
  hotelMadinahId: string;
  kuotaDefault: number;
  fasilitasBlocks: RichBlock[];
  flyerUrl?: string;
  aktif: boolean;
}

export interface Keberangkatan {
  id: string;
  paketId: string;
  namaKeberangkatan: string;
  tanggalBerangkat: string;
  tanggalPulang: string;
  kuota: number;
  status: 'Dibuka' | 'Penuh' | 'Berangkat' | 'Selesai';
  tourLeader: string;
}

export interface Agen {
  id: string;
  nama: string;
  kodeAgen: string;
  telepon: string;
  email: string;
  kota: string;
  komisiPerJamaah: number;
  aktif: boolean;
}

export type DokumenTipe = 'KTP' | 'KK' | 'Paspor' | 'BukuNikah' | 'Vaksin' | 'Foto';

export const REQUIRED_DOKUMEN: DokumenTipe[] = ['KTP', 'KK', 'Paspor', 'Vaksin', 'Foto'];

export interface DokumenFile {
  tipe: DokumenTipe;
  fileUrl: string;
  fileName: string;
  uploadedAt: string;
}

export interface PembayaranItem {
  id: string;
  jenis: 'DP' | 'Cicilan' | 'Pelunasan';
  nominal: number;
  tanggalBayar: string;
  metode: string;
  buktiTransferUrl: string;
  buktiFileName: string;
  catatan?: string;
  dicatatOleh: string;
}

export type TipeKamar = 'Quad' | 'Triple' | 'Double';

export interface Jamaah {
  id: string;
  kodePendaftaran: string;
  fullName: string;
  title: 'Mr' | 'Mrs' | 'Ms' | 'Mstr' | 'Miss';
  jenisKelamin: 'L' | 'P';
  placeOfBirth: string;
  dateOfBirth: string;
  nik: string;
  passportNo: string;
  issuedDate: string;
  expireDate: string;
  issuePlace: string;
  relation: string;
  keluargaId: string;
  grup: string;
  kontak: string;
  email: string;
  alamat: string;
  keberangkatanId: string;
  paketId: string;
  agenId?: string;
  tipeKamar: TipeKamar;
  kamarId?: string;
  totalTagihan: number;
  pembayaran: PembayaranItem[];
  dokumen: DokumenFile[];
  createdAt: string;
  createdBy: string;
}

export interface Kamar {
  id: string;
  keberangkatanId: string;
  nomorKamar: string;
  tipe: TipeKamar;
  kapasitas: 4 | 3 | 2;
  catatan?: string;
}

export interface SuratRekomendasi {
  id: string;
  jenis: 'Paspor' | 'Izin Cuti' | 'Tour Leader';
  nomorSurat: string;
  tanggalSurat: string;
  jamaahId?: string;
  namaSubjek: string;
  nikOrNip: string;
  jabatanAtauTujuan: string;
  instansiAtauKanim: string;
  keberangkatanId?: string;
  keterangan: string;
  dibuatOleh: string;
}

export interface Mitra {
  id: string;
  namaMitra: string;
  kategori: string;
  pic: string;
  telepon: string;
  email: string;
  alamat: string;
}

export interface Layanan {
  id: string;
  namaLayanan: string;
  mitraId: string;
  hargaSatuan: number;
  satuan: string;
  deskripsi: string;
}

export interface PembelianLayanan {
  id: string;
  layananId: string;
  mitraId: string;
  keberangkatanId?: string;
  qty: number;
  totalHarga: number;
  tanggal: string;
  statusBayar: 'Lunas' | 'DP' | 'Belum Lunas';
  buktiTransferUrl: string;
  buktiFileName: string;
  catatan: string;
}

export interface SetoranLayanan {
  id: string;
  mitraId: string;
  pembelianLayananId?: string;
  tanggal: string;
  nominal: number;
  metode: string;
  buktiTransferUrl?: string;
  buktiFileName?: string;
  status: 'Terverifikasi' | 'Menunggu';
  catatan: string;
}

export interface Supplier {
  id: string;
  namaSupplier: string;
  kategori: string;
  kontak: string;
  telepon: string;
  alamat: string;
}

export interface ProdukGudang {
  id: string;
  kodeProduk: string;
  namaProduk: string;
  kategori: string;
  satuan: string;
  stok: number;
  stokMinimal: number;
  hargaBeli: number;
  supplierId: string;
}

export interface StockOpname {
  id: string;
  produkId: string;
  tanggal: string;
  stokSistem: number;
  stokFisik: number;
  selisih: number;
  catatan: string;
  petugas: string;
}

export interface PembelianProduk {
  id: string;
  produkId: string;
  supplierId: string;
  tanggal: string;
  qty: number;
  hargaSatuan: number;
  totalHarga: number;
  buktiTransferUrl: string;
  buktiFileName: string;
  catatan: string;
}

export interface PengeluaranProduk {
  id: string;
  produkId: string;
  keberangkatanId?: string;
  jamaahId?: string;
  tanggal: string;
  qty: number;
  penerima: string;
  catatan: string;
}

export interface CrmSnapshot {
  maskapai: Maskapai[];
  hotels: Hotel[];
  pakets: PaketUmroh[];
  keberangkatan: Keberangkatan[];
  agens: Agen[];
  jamaah: Jamaah[];
  kamar: Kamar[];
  surat: SuratRekomendasi[];
  mitra: Mitra[];
  layanan: Layanan[];
  pembelianLayanan: PembelianLayanan[];
  setoran: SetoranLayanan[];
  suppliers: Supplier[];
  produk: ProdukGudang[];
  stockOpname: StockOpname[];
  pembelianProduk: PembelianProduk[];
  pengeluaranProduk: PengeluaranProduk[];
}

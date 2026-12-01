import { DokumenFile, Jamaah, Keberangkatan, REQUIRED_DOKUMEN } from '../types/crm';

export function formatRupiah(value: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(value || 0);
}

export function formatDateId(dateStr?: string): string {
  if (!dateStr) return '-';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function calculateAge(dateOfBirth?: string): number {
  if (!dateOfBirth) return 0;
  const dob = new Date(dateOfBirth);
  if (Number.isNaN(dob.getTime())) return 0;
  const today = new Date();
  let age = today.getFullYear() - dob.getFullYear();
  const m = today.getMonth() - dob.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) {
    age--;
  }
  return Math.max(0, age);
}

export function getTotalDibayar(jamaah: Pick<Jamaah, 'pembayaran'>): number {
  return (jamaah.pembayaran || []).reduce((sum, p) => sum + (Number(p.nominal) || 0), 0);
}

export function getSisaTagihan(jamaah: Pick<Jamaah, 'totalTagihan' | 'pembayaran'>): number {
  return Math.max(0, (Number(jamaah.totalTagihan) || 0) - getTotalDibayar(jamaah));
}

export function getStatusPembayaran(jamaah: Pick<Jamaah, 'totalTagihan' | 'pembayaran'>): 'Lunas' | 'Cicilan / DP' | 'Belum Bayar' {
  const dibayar = getTotalDibayar(jamaah);
  if (dibayar <= 0) return 'Belum Bayar';
  if (dibayar >= (Number(jamaah.totalTagihan) || 0)) return 'Lunas';
  return 'Cicilan / DP';
}

export function getStatusDokumen(dokumen: DokumenFile[]): {
  lengkap: boolean;
  label: 'Lengkap' | 'Belum Lengkap';
  terpenuhi: number;
  totalWajib: number;
  kurang: string[];
} {
  const uploadedTypes = new Set((dokumen || []).map((d) => d.tipe));
  const kurang = REQUIRED_DOKUMEN.filter((t) => !uploadedTypes.has(t));
  const lengkap = kurang.length === 0;
  return {
    lengkap,
    label: lengkap ? 'Lengkap' : 'Belum Lengkap',
    terpenuhi: REQUIRED_DOKUMEN.length - kurang.length,
    totalWajib: REQUIRED_DOKUMEN.length,
    kurang,
  };
}

export function getKeberangkatanSeats(
  keberangkatan: Keberangkatan,
  allJamaah: Jamaah[]
): { kuota: number; terisi: number; sisa: number } {
  const terisi = allJamaah.filter((j) => j.keberangkatanId === keberangkatan.id).length;
  const kuota = Number(keberangkatan.kuota) || 0;
  const sisa = Math.max(0, kuota - terisi);
  return { kuota, terisi, sisa };
}

import { UserRole } from '../types/crm';

export type NavSectionId =
  | 'dashboard'
  | 'travel_pendaftaran'
  | 'travel_jamaah'
  | 'travel_dokumen'
  | 'travel_agen'
  | 'ops_paket'
  | 'ops_keberangkatan'
  | 'ops_maskapai'
  | 'ops_hotel'
  | 'ops_laporan'
  | 'surat_paspor'
  | 'surat_cuti'
  | 'surat_tour_leader'
  | 'manifest_data'
  | 'manifest_rekap'
  | 'layanan_mitra'
  | 'layanan_data'
  | 'layanan_pembelian'
  | 'layanan_setoran'
  | 'gudang_produk'
  | 'gudang_opname'
  | 'gudang_pembelian'
  | 'gudang_pengeluaran'
  | 'gudang_supplier'
  | 'admin_akun';

export interface NavGroupDef {
  id: string;
  label: string;
  subtitle: string;
  items: {
    id: NavSectionId;
    label: string;
    allowedRoles: UserRole[];
  }[];
}

export const ROLE_LABELS: Record<UserRole, string> = {
  pimpinan: 'Pimpinan (Akses Penuh)',
  travel: 'Divisi Travel (Konsultan & Keuangan)',
  operasional: 'Divisi Operasional (Produk & Umroh)',
  surat: 'Divisi Surat Rekomendasi',
  manifest: 'Divisi Manifest',
  layanan: 'Divisi Layanan',
  gudang: 'Divisi Gudang',
  agen: 'Akun Agen Perjalanan',
};

export const NAV_GROUPS: NavGroupDef[] = [
  {
    id: 'ringkasan',
    label: 'Manajemen & Akun',
    subtitle: 'Pimpinan',
    items: [
      { id: 'dashboard', label: 'Ringkasan Eksekutif', allowedRoles: ['pimpinan'] },
      { id: 'admin_akun', label: 'Akun Divisi & Agen', allowedRoles: ['pimpinan'] },
    ],
  },
  {
    id: 'travel',
    label: 'Menu Travel',
    subtitle: 'Konsultan & Keuangan',
    items: [
      { id: 'travel_pendaftaran', label: 'Pendaftaran Jamaah', allowedRoles: ['pimpinan', 'travel', 'agen'] },
      { id: 'travel_jamaah', label: 'Data Jamaah', allowedRoles: ['pimpinan', 'travel', 'agen'] },
      { id: 'travel_dokumen', label: 'Dokumen Jamaah', allowedRoles: ['pimpinan', 'travel', 'agen'] },
      { id: 'travel_agen', label: 'Data Agen', allowedRoles: ['pimpinan', 'travel'] },
    ],
  },
  {
    id: 'operasional',
    label: 'Menu Operasional',
    subtitle: 'Produk & Umroh',
    items: [
      { id: 'ops_paket', label: 'Paket Umroh', allowedRoles: ['pimpinan', 'operasional', 'agen'] },
      { id: 'ops_keberangkatan', label: 'Data Keberangkatan', allowedRoles: ['pimpinan', 'operasional'] },
      { id: 'ops_maskapai', label: 'Data Maskapai', allowedRoles: ['pimpinan', 'operasional'] },
      { id: 'ops_hotel', label: 'Data Hotel', allowedRoles: ['pimpinan', 'operasional'] },
      { id: 'ops_laporan', label: 'Data Laporan', allowedRoles: ['pimpinan', 'operasional'] },
    ],
  },
  {
    id: 'surat',
    label: 'Menu Surat Rekomendasi',
    subtitle: 'Administrasi Surat',
    items: [
      { id: 'surat_paspor', label: 'Pembuatan Paspor', allowedRoles: ['pimpinan', 'surat'] },
      { id: 'surat_cuti', label: 'Izin Cuti', allowedRoles: ['pimpinan', 'surat'] },
      { id: 'surat_tour_leader', label: 'Tour Leader', allowedRoles: ['pimpinan', 'surat'] },
    ],
  },
  {
    id: 'manifest',
    label: 'Menu Manifest',
    subtitle: 'Keberangkatan & Imigrasi',
    items: [
      { id: 'manifest_data', label: 'Data Manifest', allowedRoles: ['pimpinan', 'manifest'] },
      { id: 'manifest_rekap', label: 'Rekapitulasi Data Jamaah', allowedRoles: ['pimpinan', 'manifest'] },
    ],
  },
  {
    id: 'layanan',
    label: 'Menu Layanan',
    subtitle: 'Mitra & Setoran',
    items: [
      { id: 'layanan_mitra', label: 'Data Mitra', allowedRoles: ['pimpinan', 'layanan'] },
      { id: 'layanan_data', label: 'Data Layanan', allowedRoles: ['pimpinan', 'layanan'] },
      { id: 'layanan_pembelian', label: 'Pembelian Layanan', allowedRoles: ['pimpinan', 'layanan'] },
      { id: 'layanan_setoran', label: 'Data Setoran', allowedRoles: ['pimpinan', 'layanan'] },
    ],
  },
  {
    id: 'gudang',
    label: 'Menu Gudang',
    subtitle: 'Perlengkapan & Stok',
    items: [
      { id: 'gudang_produk', label: 'Data Produk', allowedRoles: ['pimpinan', 'gudang'] },
      { id: 'gudang_opname', label: 'Stock Opname', allowedRoles: ['pimpinan', 'gudang'] },
      { id: 'gudang_pembelian', label: 'Pembelian Produk', allowedRoles: ['pimpinan', 'gudang'] },
      { id: 'gudang_pengeluaran', label: 'Pengeluaran Produk', allowedRoles: ['pimpinan', 'gudang'] },
      { id: 'gudang_supplier', label: 'Data Supplier', allowedRoles: ['pimpinan', 'gudang'] },
    ],
  },
];

export function getDefaultSectionForRole(role: UserRole): NavSectionId {
  switch (role) {
    case 'pimpinan':
      return 'dashboard';
    case 'travel':
    case 'agen':
      return 'travel_jamaah';
    case 'operasional':
      return 'ops_keberangkatan';
    case 'surat':
      return 'surat_paspor';
    case 'manifest':
      return 'manifest_data';
    case 'layanan':
      return 'layanan_mitra';
    case 'gudang':
      return 'gudang_produk';
  }
}

export function canRoleAccessSection(role: UserRole, section: NavSectionId): boolean {
  for (const g of NAV_GROUPS) {
    const found = g.items.find((i) => i.id === section);
    if (found) {
      return found.allowedRoles.includes(role);
    }
  }
  return false;
}

import {
  formatDateId,
  formatRupiah,
  getKeberangkatanSeats,
  getSisaTagihan,
  getStatusDokumen,
  getTotalDibayar,
} from '../lib/format';
import { NavSectionId } from '../lib/rbac';
import { CrmSnapshot } from '../types/crm';

interface DashboardViewProps {
  data: CrmSnapshot;
  onNavigate: (section: NavSectionId) => void;
}

export function DashboardView({ data, onNavigate }: DashboardViewProps) {
  const totalJamaah = data.jamaah.length;
  const totalTagihan = data.jamaah.reduce((s, j) => s + (j.totalTagihan || 0), 0);
  const totalTerbayar = data.jamaah.reduce((s, j) => s + getTotalDibayar(j), 0);
  const totalSisa = data.jamaah.reduce((s, j) => s + getSisaTagihan(j), 0);
  const dokumenBelumLengkap = data.jamaah.filter(
    (j) => !getStatusDokumen(j.dokumen).lengkap
  ).length;
  const stokMenipis = data.produk.filter((p) => p.stok <= p.stokMinimal).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">
            Ringkasan Eksekutif Adam Internasional
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Pemantauan terpadu pendaftaran jamaah, arus pembayaran, kuota seat keberangkatan, dan kesiapan divisi.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onNavigate('admin_akun')}
            className="px-4 py-2 text-xs font-medium text-white bg-[#0F5132] hover:bg-[#0B462C] rounded-lg transition-colors whitespace-nowrap"
          >
            Kelola Akun Divisi & Agen
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500">Total Jamaah Terdaftar</div>
          <div className="font-display text-2xl font-bold text-slate-900 mt-1 font-mono tabular-nums">
            {totalJamaah}
          </div>
          <div className="text-xs text-slate-500 mt-2">
            {dokumenBelumLengkap} jamaah dokumen belum lengkap
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500">Total Pemasukan Jamaah</div>
          <div className="font-display text-2xl font-bold text-[#0F5132] mt-1 font-mono tabular-nums">
            {formatRupiah(totalTerbayar)}
          </div>
          <div className="text-xs text-slate-500 mt-2">
            Dari total tagihan {formatRupiah(totalTagihan)}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500">Sisa Tagihan (Piutang)</div>
          <div className="font-display text-2xl font-bold text-[#D97706] mt-1 font-mono tabular-nums">
            {formatRupiah(totalSisa)}
          </div>
          <div className="text-xs text-slate-500 mt-2">Terhitung otomatis dari DP & cicilan</div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500">Kesiapan Gudang & Mitra</div>
          <div className="font-display text-2xl font-bold text-slate-900 mt-1 font-mono tabular-nums">
            {data.produk.length} Item
          </div>
          <div className="text-xs text-slate-500 mt-2">
            {stokMenipis > 0 ? `${stokMenipis} item stok di bawah minimal` : 'Semua stok perlengkapan aman'}
          </div>
        </div>
      </div>

      {/* Keberangkatan & Seat Otomatis */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h2 className="font-display font-semibold text-slate-900 text-base">
              Status Kuota & Seat Keberangkatan
            </h2>
            <p className="text-xs text-slate-500">
              Kuota terisi dan sisa seat dihitung otomatis berdasarkan pendaftaran jamaah.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('ops_keberangkatan')}
            className="text-xs font-medium text-[#0F5132] hover:underline whitespace-nowrap"
          >
            Buka Data Keberangkatan
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600">
              <tr>
                <th className="text-left font-semibold px-5 py-3">Jadwal Keberangkatan</th>
                <th className="text-left font-semibold px-5 py-3">Tanggal</th>
                <th className="text-right font-semibold px-5 py-3">Kuota</th>
                <th className="text-right font-semibold px-5 py-3">Terisi</th>
                <th className="text-right font-semibold px-5 py-3">Sisa Seat</th>
                <th className="text-left font-semibold px-5 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {data.keberangkatan.map((k) => {
                const seats = getKeberangkatanSeats(k, data.jamaah);
                return (
                  <tr key={k.id} className="hover:bg-slate-50/80">
                    <td className="px-5 py-3 font-medium text-slate-900">
                      {k.namaKeberangkatan}
                    </td>
                    <td className="px-5 py-3 text-xs text-slate-600 tabular-nums">
                      {formatDateId(k.tanggalBerangkat)}
                    </td>
                    <td className="px-5 py-3 text-right font-mono tabular-nums">{seats.kuota}</td>
                    <td className="px-5 py-3 text-right font-mono font-semibold text-[#0F5132] tabular-nums">
                      {seats.terisi}
                    </td>
                    <td className="px-5 py-3 text-right font-mono font-semibold text-slate-900 tabular-nums">
                      {seats.sisa}
                    </td>
                    <td className="px-5 py-3 text-xs">
                      <span
                        className={
                          seats.sisa === 0 ? 'text-red-600 font-semibold' : 'text-[#16A34A] font-medium'
                        }
                      >
                        {seats.sisa === 0 ? 'Penuh' : k.status}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Ringkasan Agen */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <h2 className="font-display font-semibold text-slate-900 text-base">
            Performa Perwakilan & Agen
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('travel_agen')}
            className="text-xs font-medium text-[#0F5132] hover:underline whitespace-nowrap"
          >
            Kelola Data Agen
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600">
              <tr>
                <th className="text-left font-semibold px-5 py-3">Kode</th>
                <th className="text-left font-semibold px-5 py-3">Nama Agen</th>
                <th className="text-left font-semibold px-5 py-3">Kota</th>
                <th className="text-right font-semibold px-5 py-3">Jumlah Jamaah</th>
                <th className="text-right font-semibold px-5 py-3">Estimasi Komisi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {data.agens.map((a) => {
                const count = data.jamaah.filter((j) => j.agenId === a.id).length;
                return (
                  <tr key={a.id} className="hover:bg-slate-50/80">
                    <td className="px-5 py-3 font-mono text-xs text-slate-600">{a.kodeAgen}</td>
                    <td className="px-5 py-3 font-medium text-slate-900">{a.nama}</td>
                    <td className="px-5 py-3 text-xs text-slate-600">{a.kota}</td>
                    <td className="px-5 py-3 text-right font-mono tabular-nums">{count}</td>
                    <td className="px-5 py-3 text-right font-mono font-medium text-[#0F5132] tabular-nums">
                      {formatRupiah(count * a.komisiPerJamaah)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

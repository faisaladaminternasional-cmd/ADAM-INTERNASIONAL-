import { Printer, X } from 'lucide-react';
import {
  formatDateId,
  formatRupiah,
  getSisaTagihan,
  getStatusPembayaran,
  getTotalDibayar,
} from '../lib/format';
import { Jamaah, Keberangkatan, PaketUmroh } from '../types/crm';
import { BrandLogo } from './BrandLogo';

interface InvoiceModalProps {
  jamaah: Jamaah | null;
  paket?: PaketUmroh;
  keberangkatan?: Keberangkatan;
  onClose: () => void;
}

export function InvoiceModal({ jamaah, paket, keberangkatan, onClose }: InvoiceModalProps) {
  if (!jamaah) return null;

  const totalDibayar = getTotalDibayar(jamaah);
  const sisaTagihan = getSisaTagihan(jamaah);
  const status = getStatusPembayaran(jamaah);
  const invoiceNo = `INV/${jamaah.kodePendaftaran}`;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-start justify-center p-4 overflow-y-auto print:static print:bg-white print:p-0">
      <div className="bg-white border border-slate-200 rounded-xl w-full max-w-3xl my-4 overflow-hidden shadow-xl print-only-container">
        {/* Action Header (hidden when printing) */}
        <div className="flex items-center justify-between px-6 py-3.5 border-b border-slate-200 bg-slate-50 no-print">
          <div>
            <h3 className="font-display font-semibold text-slate-900 text-sm">
              Pratinjau Invoice Pembayaran Jamaah
            </h3>
            <p className="text-xs text-slate-500">
              Gunakan tombol di kanan untuk mencetak langsung atau menyimpan sebagai PDF.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-[#0F5132] hover:bg-[#0B462C] rounded-lg transition-colors whitespace-nowrap"
            >
              <Printer className="w-3.5 h-3.5" />
              Cetak Invoice / Simpan PDF
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-200 rounded-lg transition-colors"
              aria-label="Tutup invoice"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Printable A4 Content */}
        <div className="p-8 space-y-6 bg-white">
          {/* Header Kop Perusahaan */}
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b-2 border-[#0F5132] pb-5">
            <div>
              <BrandLogo />
              <p className="text-xs text-slate-600 mt-2 max-w-sm">
                PT Adam Internasional Travel & Umroh · Penyelenggara Perjalanan Ibadah Umroh Resmi
              </p>
            </div>
            <div className="sm:text-right">
              <div className="text-xs font-semibold text-[#0F5132] uppercase tracking-wider">
                Invoice Resmi Pembayaran
              </div>
              <div className="font-mono text-base font-bold text-slate-900 mt-0.5 tabular-nums">
                {invoiceNo}
              </div>
              <div className="text-xs text-slate-500 mt-0.5">
                Tanggal Cetak: {formatDateId(new Date().toISOString().slice(0, 10))}
              </div>
            </div>
          </div>

          {/* Info Jamaah & Paket */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm">
            <div className="space-y-1">
              <div className="text-xs font-semibold text-slate-500">Ditagihkan Kepada</div>
              <div className="font-display font-bold text-slate-900 text-base">
                {jamaah.title}. {jamaah.fullName}
              </div>
              <div className="text-xs text-slate-600">
                Kode Daftar: <span className="font-mono">{jamaah.kodePendaftaran}</span> · NIK:{' '}
                <span className="font-mono">{jamaah.nik || '-'}</span>
              </div>
              <div className="text-xs text-slate-600">
                Kontak: {jamaah.kontak || '-'} · {jamaah.email || '-'}
              </div>
              <div className="text-xs text-slate-600">{jamaah.alamat || '-'}</div>
            </div>

            <div className="space-y-1 sm:text-right">
              <div className="text-xs font-semibold text-slate-500">Detail Paket & Keberangkatan</div>
              <div className="font-semibold text-slate-900">
                {paket?.namaPaket || 'Paket Umroh'}
              </div>
              <div className="text-xs text-slate-600">
                {keberangkatan?.namaKeberangkatan || '-'}
              </div>
              <div className="text-xs text-slate-600">
                Berangkat: {formatDateId(keberangkatan?.tanggalBerangkat)} · Tipe Kamar:{' '}
                <span className="font-semibold text-slate-900">{jamaah.tipeKamar}</span>
              </div>
              <div className="text-xs font-semibold pt-1">
                Status:{' '}
                <span className={status === 'Lunas' ? 'text-[#16A34A]' : 'text-[#D97706]'}>
                  {status}
                </span>
              </div>
            </div>
          </div>

          {/* Rincian Biaya & Riwayat Pembayaran */}
          <div className="border border-slate-200 rounded-lg overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600">
                <tr>
                  <th className="text-left font-semibold px-4 py-2.5">Tanggal</th>
                  <th className="text-left font-semibold px-4 py-2.5">Keterangan / Jenis</th>
                  <th className="text-left font-semibold px-4 py-2.5">Metode</th>
                  <th className="text-right font-semibold px-4 py-2.5">Nominal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {jamaah.pembayaran.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-4 py-6 text-center text-xs text-slate-500">
                      Belum ada pembayaran tercatat.
                    </td>
                  </tr>
                ) : (
                  jamaah.pembayaran.map((pay) => (
                    <tr key={pay.id}>
                      <td className="px-4 py-2.5 text-xs text-slate-600 tabular-nums">
                        {formatDateId(pay.tanggalBayar)}
                      </td>
                      <td className="px-4 py-2.5 text-slate-900">
                        <div className="font-medium">{pay.jenis}</div>
                        {pay.catatan && (
                          <div className="text-xs text-slate-500">{pay.catatan}</div>
                        )}
                      </td>
                      <td className="px-4 py-2.5 text-xs text-slate-600">{pay.metode}</td>
                      <td className="px-4 py-2.5 text-right font-mono font-medium text-slate-900 tabular-nums">
                        {formatRupiah(pay.nominal)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Ringkasan Tagihan Otomatis */}
          <div className="flex justify-end">
            <div className="w-full max-w-xs space-y-2 text-sm border-t border-slate-200 pt-3">
              <div className="flex justify-between text-slate-600">
                <span>Total Harga Paket ({jamaah.tipeKamar})</span>
                <span className="font-mono font-medium text-slate-900 tabular-nums">
                  {formatRupiah(jamaah.totalTagihan)}
                </span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Total Sudah Dibayar</span>
                <span className="font-mono font-semibold text-[#16A34A] tabular-nums">
                  {formatRupiah(totalDibayar)}
                </span>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-2 text-base font-bold text-slate-900">
                <span>Sisa Tagihan</span>
                <span
                  className={`font-mono tabular-nums ${
                    sisaTagihan > 0 ? 'text-[#D97706]' : 'text-[#16A34A]'
                  }`}
                >
                  {formatRupiah(sisaTagihan)}
                </span>
              </div>
            </div>
          </div>

          {/* Tanda Tangan */}
          <div className="grid grid-cols-2 gap-8 pt-6 border-t border-slate-200 text-xs text-slate-600">
            <div>
              <p className="font-medium text-slate-800">Catatan Pembayaran:</p>
              <p className="mt-1 leading-relaxed">
                Invoice ini diterbitkan otomatis oleh Sistem Terintegrasi Adam Internasional. Simpan
                invoice ini sebagai bukti sah pembayaran DP, cicilan, maupun pelunasan.
              </p>
            </div>
            <div className="text-right">
              <p>Hormat Kami,</p>
              <div className="h-14" />
              <p className="font-semibold text-slate-900">Bagian Keuangan · Adam Internasional</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

import { Download, Printer } from 'lucide-react';
import { useState } from 'react';
import { calculateAge, formatDateId } from '../lib/format';
import { CrmSnapshot } from '../types/crm';

interface ManifestViewsProps {
  section: 'manifest_data' | 'manifest_rekap';
  data: CrmSnapshot;
}

export function ManifestViews({ section, data }: ManifestViewsProps) {
  const [filterKeberangkatan, setFilterKeberangkatan] = useState('ALL');

  if (section === 'manifest_data') {
    const rows = data.jamaah.filter(
      (j) => filterKeberangkatan === 'ALL' || j.keberangkatanId === filterKeberangkatan
    );

    const handleExportCsv = () => {
      const headers = [
        'No',
        'Full Name',
        'Place of Birth',
        'Date of Birth',
        'Title',
        'Age',
        'Passport No',
        'Issued Date',
        'Expire Date',
        'Issue Place',
        'Relation',
        'Package',
        'Kontak',
        'Email',
      ];
      const lines = [headers.join(',')];
      rows.forEach((j, idx) => {
        const pkt = data.pakets.find((p) => p.id === j.paketId);
        const cells = [
          idx + 1,
          j.fullName,
          j.placeOfBirth,
          j.dateOfBirth,
          j.title,
          calculateAge(j.dateOfBirth),
          j.passportNo,
          j.issuedDate,
          j.expireDate,
          j.issuePlace,
          j.relation,
          pkt?.namaPaket || '',
          j.kontak,
          j.email,
        ].map((val) => `"${String(val ?? '').replace(/"/g, '""')}"`);
        lines.push(cells.join(','));
      });
      const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `manifest-adam-internasional-${new Date().toISOString().slice(0, 10)}.csv`;
      a.click();
      URL.revokeObjectURL(url);
    };

    return (
      <div className="space-y-5 print-only-container">
        <div className="flex flex-wrap items-center justify-between gap-4 no-print">
          <div>
            <h1 className="font-display text-2xl font-bold text-slate-900">Data Manifest Jamaah</h1>
            <p className="text-sm text-slate-600 mt-1">
              Format manifest lengkap siap ekspor CSV atau cetak untuk maskapai, visa, dan imigrasi.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={filterKeberangkatan}
              onChange={(e) => setFilterKeberangkatan(e.target.value)}
              className="px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white"
            >
              <option value="ALL">Semua Keberangkatan</option>
              {data.keberangkatan.map((k) => (
                <option key={k.id} value={k.id}>
                  {k.namaKeberangkatan}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#0F5132] bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              Unduh CSV
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-[#0F5132] rounded-lg whitespace-nowrap"
            >
              <Printer className="w-3.5 h-3.5" />
              Cetak / PDF
            </button>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-xs whitespace-nowrap">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <tr>
                  <th className="text-left font-semibold px-3 py-3">No</th>
                  <th className="text-left font-semibold px-3 py-3">Full Name</th>
                  <th className="text-left font-semibold px-3 py-3">Place of Birth</th>
                  <th className="text-left font-semibold px-3 py-3">Date of Birth</th>
                  <th className="text-left font-semibold px-3 py-3">Title</th>
                  <th className="text-right font-semibold px-3 py-3">Age</th>
                  <th className="text-left font-semibold px-3 py-3">Passport No</th>
                  <th className="text-left font-semibold px-3 py-3">Issued Date</th>
                  <th className="text-left font-semibold px-3 py-3">Expire Date</th>
                  <th className="text-left font-semibold px-3 py-3">Issue Place</th>
                  <th className="text-left font-semibold px-3 py-3">Relation</th>
                  <th className="text-left font-semibold px-3 py-3">Package</th>
                  <th className="text-left font-semibold px-3 py-3">Kontak</th>
                  <th className="text-left font-semibold px-3 py-3">Email</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {rows.map((j, idx) => {
                  const pkt = data.pakets.find((p) => p.id === j.paketId);
                  return (
                    <tr key={j.id} className="hover:bg-slate-50/80">
                      <td className="px-3 py-2.5 font-mono tabular-nums">{idx + 1}</td>
                      <td className="px-3 py-2.5 font-semibold text-slate-900">{j.fullName}</td>
                      <td className="px-3 py-2.5">{j.placeOfBirth || '-'}</td>
                      <td className="px-3 py-2.5 font-mono tabular-nums">
                        {formatDateId(j.dateOfBirth)}
                      </td>
                      <td className="px-3 py-2.5">{j.title}</td>
                      <td className="px-3 py-2.5 text-right font-mono tabular-nums">
                        {calculateAge(j.dateOfBirth)}
                      </td>
                      <td className="px-3 py-2.5 font-mono font-semibold">{j.passportNo || '-'}</td>
                      <td className="px-3 py-2.5 font-mono tabular-nums">
                        {formatDateId(j.issuedDate)}
                      </td>
                      <td className="px-3 py-2.5 font-mono tabular-nums">
                        {formatDateId(j.expireDate)}
                      </td>
                      <td className="px-3 py-2.5">{j.issuePlace || '-'}</td>
                      <td className="px-3 py-2.5">{j.relation}</td>
                      <td className="px-3 py-2.5">{pkt?.namaPaket || '-'}</td>
                      <td className="px-3 py-2.5 font-mono">{j.kontak || '-'}</td>
                      <td className="px-3 py-2.5">{j.email || '-'}</td>
                    </tr>
                  );
                })}
                {rows.length === 0 && (
                  <tr>
                    <td colSpan={14} className="px-4 py-8 text-center text-slate-500">
                      Belum ada data jamaah untuk jadwal ini.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  // --- REKAPITULASI DATA JAMAAH ---
  let totalP = 0;
  let totalL = 0;
  const rekapRows = data.keberangkatan.map((k, idx) => {
    const list = data.jamaah.filter((j) => j.keberangkatanId === k.id);
    const perempuan = list.filter((j) => j.jenisKelamin === 'P').length;
    const laki = list.filter((j) => j.jenisKelamin === 'L').length;
    totalP += perempuan;
    totalL += laki;
    return {
      no: idx + 1,
      jadwal: k.namaKeberangkatan,
      tanggal: formatDateId(k.tanggalBerangkat),
      perempuan,
      laki,
      total: list.length,
    };
  });

  return (
    <div className="space-y-5 print-only-container">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">
            Rekapitulasi Data Jamaah
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Ringkasan jumlah jamaah perempuan dan laki-laki per jadwal keberangkatan.
          </p>
        </div>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-[#0F5132] rounded-lg no-print"
        >
          <Printer className="w-3.5 h-3.5" />
          Cetak Rekapitulasi / PDF
        </button>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600">
            <tr>
              <th className="text-left font-semibold px-4 py-3 w-16">No</th>
              <th className="text-left font-semibold px-4 py-3">Jadwal Keberangkatan</th>
              <th className="text-right font-semibold px-4 py-3">Jamaah Perempuan</th>
              <th className="text-right font-semibold px-4 py-3">Jamaah Laki-Laki</th>
              <th className="text-right font-semibold px-4 py-3">Total Jamaah</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {rekapRows.map((r) => (
              <tr key={r.no} className="hover:bg-slate-50/80">
                <td className="px-4 py-3 font-mono tabular-nums">{r.no}</td>
                <td className="px-4 py-3">
                  <div className="font-medium text-slate-900">{r.jadwal}</div>
                  <div className="text-xs text-slate-500">{r.tanggal}</div>
                </td>
                <td className="px-4 py-3 text-right font-mono tabular-nums">{r.perempuan}</td>
                <td className="px-4 py-3 text-right font-mono tabular-nums">{r.laki}</td>
                <td className="px-4 py-3 text-right font-mono font-bold text-[#0F5132] tabular-nums">
                  {r.total}
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot className="bg-slate-50 border-t-2 border-slate-200 font-semibold">
            <tr>
              <td colSpan={2} className="px-4 py-3 text-right text-slate-900">
                Total Keseluruhan
              </td>
              <td className="px-4 py-3 text-right font-mono tabular-nums">{totalP}</td>
              <td className="px-4 py-3 text-right font-mono tabular-nums">{totalL}</td>
              <td className="px-4 py-3 text-right font-mono text-[#0F5132] tabular-nums">
                {totalP + totalL}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}

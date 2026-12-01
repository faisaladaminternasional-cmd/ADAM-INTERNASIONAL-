import { FileText, Plus, Printer, Trash2 } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { BrandLogo } from '../components/BrandLogo';
import { api } from '../lib/api';
import { formatDateId } from '../lib/format';
import { CrmSnapshot, SuratRekomendasi } from '../types/crm';

interface SuratViewsProps {
  section: 'surat_paspor' | 'surat_cuti' | 'surat_tour_leader';
  data: CrmSnapshot;
  onRefresh: () => Promise<void>;
}

export function SuratViews({ section, data, onRefresh }: SuratViewsProps) {
  const jenisSurat: SuratRekomendasi['jenis'] =
    section === 'surat_cuti'
      ? 'Izin Cuti'
      : section === 'surat_tour_leader'
        ? 'Tour Leader'
        : 'Paspor';

  const [selectedJamaahId, setSelectedJamaahId] = useState('');
  const [keberangkatanId, setKeberangkatanId] = useState(data.keberangkatan[0]?.id || '');
  const [nomorSurat, setNomorSurat] = useState('');
  const [tanggalSurat, setTanggalSurat] = useState(new Date().toISOString().slice(0, 10));
  const [namaSubjek, setNamaSubjek] = useState('');
  const [nikOrNip, setNikOrNip] = useState('');
  const [jabatanAtauTujuan, setJabatanAtauTujuan] = useState(
    jenisSurat === 'Paspor'
      ? 'Calon Jamaah Umroh'
      : jenisSurat === 'Izin Cuti'
        ? 'Karyawan / ASN'
        : 'Tour Leader Resmi Adam Internasional'
  );
  const [instansiAtauKanim, setInstansiAtauKanim] = useState(
    jenisSurat === 'Paspor'
      ? 'Kantor Imigrasi Kelas I Setempat'
      : jenisSurat === 'Izin Cuti'
        ? 'Pimpinan / HRD Instansi Terkait'
        : 'Otoritas Bandara / Kementerian Agama RI'
  );
  const [keterangan, setKeterangan] = useState('');
  const [activeSurat, setActiveSurat] = useState<SuratRekomendasi | null>(
    data.surat.find((s) => s.jenis === jenisSurat) || null
  );

  const handleSelectJamaah = (jId: string) => {
    setSelectedJamaahId(jId);
    const j = data.jamaah.find((x) => x.id === jId);
    if (j) {
      setNamaSubjek(j.fullName);
      setNikOrNip(j.nik || j.passportNo || '');
      setKeberangkatanId(j.keberangkatanId);
    }
  };

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    const res = await api.post<{ surat: SuratRekomendasi }>('/api/surat', {
      jenis: jenisSurat,
      nomorSurat: nomorSurat || undefined,
      tanggalSurat,
      jamaahId: selectedJamaahId || undefined,
      namaSubjek,
      nikOrNip,
      jabatanAtauTujuan,
      instansiAtauKanim,
      keberangkatanId: keberangkatanId || undefined,
      keterangan,
    });
    setActiveSurat(res.surat);
    setNomorSurat('');
    await onRefresh();
  };

  const list = data.surat.filter((s) => s.jenis === jenisSurat);
  const kbr = data.keberangkatan.find((k) => k.id === (activeSurat?.keberangkatanId || keberangkatanId));

  return (
    <div className="space-y-6">
      <div className="no-print">
        <h1 className="font-display text-2xl font-bold text-slate-900">
          Surat Rekomendasi — {jenisSurat}
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Buat, simpan, dan cetak surat resmi berkop Adam Internasional dalam format siap cetak / PDF.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Form & Daftar Surat */}
        <div className="lg:col-span-5 space-y-5 no-print">
          <form
            onSubmit={handleCreate}
            className="bg-white border border-slate-200 rounded-xl p-5 space-y-3"
          >
            <h2 className="font-display font-semibold text-base text-slate-900">
              Buat Surat {jenisSurat}
            </h2>

            {jenisSurat !== 'Tour Leader' && (
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Ambil Data Jamaah (Opsional)
                </label>
                <select
                  value={selectedJamaahId}
                  onChange={(e) => handleSelectJamaah(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                >
                  <option value="">-- Isi Manual / Pilih Jamaah --</option>
                  {data.jamaah.map((j) => (
                    <option key={j.id} value={j.id}>
                      {j.fullName} ({j.kodePendaftaran})
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Nomor Surat</label>
                <input
                  type="text"
                  value={nomorSurat}
                  onChange={(e) => setNomorSurat(e.target.value)}
                  placeholder="Otomatis jika kosong"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Tanggal Surat</label>
                <input
                  type="date"
                  required
                  value={tanggalSurat}
                  onChange={(e) => setTanggalSurat(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Nama Lengkap Subjek *
              </label>
              <input
                type="text"
                required
                value={namaSubjek}
                onChange={(e) => setNamaSubjek(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  NIK / NIP / Paspor
                </label>
                <input
                  type="text"
                  value={nikOrNip}
                  onChange={(e) => setNikOrNip(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Jadwal Keberangkatan
                </label>
                <select
                  value={keberangkatanId}
                  onChange={(e) => setKeberangkatanId(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                >
                  {data.keberangkatan.map((k) => (
                    <option key={k.id} value={k.id}>
                      {k.namaKeberangkatan}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Tujuan / Jabatan
              </label>
              <input
                type="text"
                value={jabatanAtauTujuan}
                onChange={(e) => setJabatanAtauTujuan(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Kepada Instansi / Kanim Tujuan
              </label>
              <input
                type="text"
                value={instansiAtauKanim}
                onChange={(e) => setInstansiAtauKanim(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Keterangan Tambahan
              </label>
              <textarea
                rows={2}
                value={keterangan}
                onChange={(e) => setKeterangan(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-[#0F5132] hover:bg-[#0B462C] rounded-lg"
            >
              <Plus className="w-4 h-4" />
              Terbitkan Surat Rekomendasi
            </button>
          </form>

          {/* Arsip Surat */}
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-200 font-display font-semibold text-sm text-slate-900">
              Arsip Surat {jenisSurat} ({list.length})
            </div>
            <div className="divide-y divide-slate-200">
              {list.map((s) => (
                <div
                  key={s.id}
                  className={`px-4 py-3 flex items-center justify-between gap-2 cursor-pointer ${
                    activeSurat?.id === s.id ? 'bg-emerald-50/70' : 'hover:bg-slate-50'
                  }`}
                  onClick={() => setActiveSurat(s)}
                >
                  <div className="min-w-0">
                    <div className="text-xs font-mono font-semibold text-[#0F5132] truncate">
                      {s.nomorSurat}
                    </div>
                    <div className="text-sm font-medium text-slate-900 truncate">
                      {s.namaSubjek}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {formatDateId(s.tanggalSurat)}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={async (e) => {
                      e.stopPropagation();
                      await api.delete(`/api/surat/${s.id}`);
                      if (activeSurat?.id === s.id) setActiveSurat(null);
                      await onRefresh();
                    }}
                    className="p-1.5 text-slate-400 hover:text-red-600"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
              {list.length === 0 && (
                <div className="p-4 text-xs text-slate-500 text-center">Belum ada arsip surat.</div>
              )}
            </div>
          </div>
        </div>

        {/* Preview Surat Resmi Siap Cetak / PDF */}
        <div className="lg:col-span-7">
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden print-only-container">
            <div className="px-5 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between no-print">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                <FileText className="w-4 h-4 text-[#0F5132]" />
                <span>Pratinjau Surat Resmi</span>
              </div>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium text-white bg-[#0F5132] rounded-lg"
              >
                <Printer className="w-3.5 h-3.5" />
                Cetak / Simpan PDF
              </button>
            </div>

            <div className="p-10 space-y-6 text-sm text-slate-900 leading-relaxed bg-white min-h-[600px]">
              {/* Kop Surat */}
              <div className="border-b-2 border-[#0F5132] pb-4 flex items-center justify-between gap-4">
                <BrandLogo />
                <div className="text-right text-xs text-slate-600">
                  <div className="font-semibold text-slate-900">PT ADAM INTERNASIONAL</div>
                  <div>Penyelenggara Perjalanan Ibadah Umroh Resmi</div>
                  <div>https://adaminternasional.id</div>
                </div>
              </div>

              <div className="text-center space-y-1 pt-2">
                <h2 className="font-display text-lg font-bold underline uppercase">
                  SURAT REKOMENDASI{' '}
                  {jenisSurat === 'Paspor'
                    ? 'PEMBUATAN PASPOR'
                    : jenisSurat === 'Izin Cuti'
                      ? 'IZIN CUTI IBADAH UMROH'
                      : 'TUGAS TOUR LEADER'}
                </h2>
                <div className="font-mono text-xs text-slate-600">
                  Nomor: {activeSurat?.nomorSurat || nomorSurat || '001/REK/ADM/2026'}
                </div>
              </div>

              <p>
                Kepada Yth. <br />
                <strong>{activeSurat?.instansiAtauKanim || instansiAtauKanim}</strong>
                <br />
                Di Tempat
              </p>

              <p className="text-justify">
                Dengan hormat, bersama surat ini Manajemen <strong>PT Adam Internasional</strong>{' '}
                menerangkan dan merekomendasikan bahwa nama di bawah ini:
              </p>

              <table className="w-full text-sm">
                <tbody>
                  <tr>
                    <td className="py-1 w-44 text-slate-600">Nama Lengkap</td>
                    <td className="py-1 font-semibold">
                      : {activeSurat?.namaSubjek || namaSubjek || '................................'}
                    </td>
                  </tr>
                  <tr>
                    <td className="py-1 text-slate-600">NIK / NIP / No. ID</td>
                    <td className="py-1 font-mono">
                      : {activeSurat?.nikOrNip || nikOrNip || '................................'}
                    </td>
                  </tr>
                  <tr>
                    <td className="py-1 text-slate-600">Jabatan / Status</td>
                    <td className="py-1">
                      : {activeSurat?.jabatanAtauTujuan || jabatanAtauTujuan}
                    </td>
                  </tr>
                  <tr>
                    <td className="py-1 text-slate-600">Jadwal Keberangkatan</td>
                    <td className="py-1">
                      : {kbr?.namaKeberangkatan || '-'} ({formatDateId(kbr?.tanggalBerangkat)} s/d{' '}
                      {formatDateId(kbr?.tanggalPulang)})
                    </td>
                  </tr>
                </tbody>
              </table>

              <p className="text-justify">
                {jenisSurat === 'Paspor' &&
                  'Adalah benar calon jamaah Umroh yang terdaftar resmi di PT Adam Internasional. Surat rekomendasi ini diterbitkan sebagai syarat pengurusan penerbitan atau perpanjangan Paspor RI di Kantor Imigrasi.'}
                {jenisSurat === 'Izin Cuti' &&
                  'Adalah benar calon jamaah Umroh yang akan melaksanakan ibadah ke Tanah Suci Makkah dan Madinah bersama PT Adam Internasional. Besar harapan kami agar pimpinan instansi berkenan memberikan izin cuti selama periode perjalanan dimaksud.'}
                {jenisSurat === 'Tour Leader' &&
                  'Ditugaskan secara resmi sebagai Tour Leader / Pendamping Rombongan Jamaah Umroh PT Adam Internasional untuk memimpin kelancaran perjalanan ibadah dari tanah air hingga kembali.'}
              </p>

              {(activeSurat?.keterangan || keterangan) && (
                <p className="text-xs text-slate-700">
                  Catatan: {activeSurat?.keterangan || keterangan}
                </p>
              )}

              <p>
                Demikian surat rekomendasi ini kami sampaikan untuk dapat dipergunakan sebagaimana
                mestinya. Atas perhatian dan kerja samanya kami ucapkan terima kasih.
              </p>

              <div className="flex justify-end pt-8">
                <div className="text-center w-60">
                  <div>
                    Jakarta, {formatDateId(activeSurat?.tanggalSurat || tanggalSurat)}
                  </div>
                  <div className="font-semibold">PT Adam Internasional</div>
                  <div className="h-16" />
                  <div className="font-semibold underline">Pimpinan Operasional</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

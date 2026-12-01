import { BedDouble, BookOpen, Eye, Plus, Printer, Trash2 } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { RichFacilityEditor, RichFacilityRenderer } from '../components/RichFacilityEditor';
import { RoomingBoard } from '../components/RoomingBoard';
import { api } from '../lib/api';
import {
  formatDateId,
  formatRupiah,
  getKeberangkatanSeats,
  getSisaTagihan,
  getTotalDibayar,
} from '../lib/format';
import { CrmSnapshot, PaketUmroh, RichBlock, UserAccount } from '../types/crm';

interface OperasionalViewsProps {
  section:
    | 'ops_paket'
    | 'ops_keberangkatan'
    | 'ops_maskapai'
    | 'ops_hotel'
    | 'ops_laporan';
  data: CrmSnapshot;
  currentUser: UserAccount;
  onRefresh: () => Promise<void>;
}

export function OperasionalViews({
  section,
  data,
  currentUser,
  onRefresh,
}: OperasionalViewsProps) {
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const isReadOnlyAgen = currentUser.role === 'agen';

  // Paket editor state
  const [editingPaket, setEditingPaket] = useState<PaketUmroh | null>(null);
  const [previewPaket, setPreviewPaket] = useState<PaketUmroh | null>(null);
  const [pktNama, setPktNama] = useState('');
  const [pktKode, setPktKode] = useState('');
  const [pktHari, setPktHari] = useState('9');
  const [pktQuad, setPktQuad] = useState('32000000');
  const [pktTriple, setPktTriple] = useState('34500000');
  const [pktDouble, setPktDouble] = useState('37500000');
  const [pktKuota, setPktKuota] = useState('45');
  const [pktMaskapaiId, setPktMaskapaiId] = useState(data.maskapai[0]?.id || '');
  const [pktHotelMakkahId, setPktHotelMakkahId] = useState(
    data.hotels.find((h) => h.kota === 'Makkah')?.id || data.hotels[0]?.id || ''
  );
  const [pktHotelMadinahId, setPktHotelMadinahId] = useState(
    data.hotels.find((h) => h.kota === 'Madinah')?.id || data.hotels[0]?.id || ''
  );
  const [pktBlocks, setPktBlocks] = useState<RichBlock[]>([
    {
      id: 'blk-init-1',
      type: 'heading',
      align: 'center',
      bold: true,
      text: 'FASILITAS & KEUNGGULAN PAKET',
    },
    {
      id: 'blk-init-2',
      type: 'paragraph',
      align: 'justify',
      text: 'Susun rincian fasilitas, jadwal ziarah, dan gambar flyer paket umroh menggunakan editor di atas.',
    },
  ]);

  // Keberangkatan & Rooming state
  const [kbrTab, setKbrTab] = useState<'jadwal' | 'kamar'>('jadwal');
  const [roomingKbrId, setRoomingKbrId] = useState(data.keberangkatan[0]?.id || '');
  const [kbrPaketId, setKbrPaketId] = useState(data.pakets[0]?.id || '');
  const [kbrNama, setKbrNama] = useState('');
  const [kbrTglBerangkat, setKbrTglBerangkat] = useState('');
  const [kbrTglPulang, setKbrTglPulang] = useState('');
  const [kbrKuota, setKbrKuota] = useState('45');
  const [kbrTl, setKbrTl] = useState('');

  // Maskapai form
  const [mskNama, setMskNama] = useState('');
  const [mskIata, setMskIata] = useState('');
  const [mskRute, setMskRute] = useState('');
  const [mskBagasi, setMskBagasi] = useState('40');
  const [mskCatatan, setMskCatatan] = useState('');

  // Hotel form
  const [htlNama, setHtlNama] = useState('');
  const [htlKota, setHtlKota] = useState<'Makkah' | 'Madinah' | 'Jeddah'>('Makkah');
  const [htlBintang, setHtlBintang] = useState('5');
  const [htlJarak, setHtlJarak] = useState('');
  const [htlTipe, setHtlTipe] = useState('Quad, Triple, Double');

  // --- 1. PAKET UMROH ---
  if (section === 'ops_paket') {
    const startEdit = (pkt: PaketUmroh) => {
      setEditingPaket(pkt);
      setPktNama(pkt.namaPaket);
      setPktKode(pkt.kodePaket);
      setPktHari(String(pkt.jumlahHari));
      setPktQuad(String(pkt.hargaQuad));
      setPktTriple(String(pkt.hargaTriple));
      setPktDouble(String(pkt.hargaDouble));
      setPktKuota(String(pkt.kuotaDefault));
      setPktMaskapaiId(pkt.maskapaiId);
      setPktHotelMakkahId(pkt.hotelMakkahId);
      setPktHotelMadinahId(pkt.hotelMadinahId);
      setPktBlocks(pkt.fasilitasBlocks || []);
      setError('');
      setSuccess('');
    };

    const resetForm = () => {
      setEditingPaket(null);
      setPktNama('');
      setPktKode('');
      setPktHari('9');
      setPktBlocks([
        {
          id: 'blk-init-1',
          type: 'heading',
          align: 'center',
          bold: true,
          text: 'FASILITAS & KEUNGGULAN PAKET',
        },
        {
          id: 'blk-init-2',
          type: 'paragraph',
          align: 'justify',
          text: 'Susun deskripsi paket dan sisipkan flyer promo di sini.',
        },
      ]);
    };

    const handleSavePaket = async (e: FormEvent) => {
      e.preventDefault();
      setError('');
      setSuccess('');
      try {
        const payload = {
          namaPaket: pktNama,
          kodePaket: pktKode,
          jumlahHari: Number(pktHari),
          hargaQuad: Number(pktQuad),
          hargaTriple: Number(pktTriple),
          hargaDouble: Number(pktDouble),
          kuotaDefault: Number(pktKuota),
          maskapaiId: pktMaskapaiId,
          hotelMakkahId: pktHotelMakkahId,
          hotelMadinahId: pktHotelMadinahId,
          fasilitasBlocks: pktBlocks,
        };
        if (editingPaket) {
          await api.patch(`/api/pakets/${editingPaket.id}`, payload);
          setSuccess('Paket Umroh berhasil diperbarui.');
        } else {
          await api.post('/api/pakets', payload);
          setSuccess('Paket Umroh baru berhasil disimpan.');
        }
        resetForm();
        await onRefresh();
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Gagal menyimpan paket.');
      }
    };

    return (
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">
            Data Paket Umroh & Editor Fasilitas
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Atur format fasilitas paket layaknya pengolah kata (rata kiri, tengah, kanan, justify, sisipkan gambar flyer) serta pratinjau langsung.
          </p>
        </div>

        {error && (
          <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs font-medium text-red-700">
            {error}
          </div>
        )}
        {success && (
          <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs font-medium text-[#0F5132]">
            {success}
          </div>
        )}

        {/* Daftar Paket Tersedia */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {data.pakets.map((pkt) => {
            const msk = data.maskapai.find((m) => m.id === pkt.maskapaiId);
            const hMakkah = data.hotels.find((h) => h.id === pkt.hotelMakkahId);
            const hMadinah = data.hotels.find((h) => h.id === pkt.hotelMadinahId);
            const relatedKbr = data.keberangkatan.filter((k) => k.paketId === pkt.id);
            const totalKuota = relatedKbr.reduce((s, k) => s + k.kuota, 0);
            const terisi = relatedKbr.reduce(
              (s, k) => s + getKeberangkatanSeats(k, data.jamaah).terisi,
              0
            );
            const sisa = Math.max(0, totalKuota - terisi);

            return (
              <div
                key={pkt.id}
                className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="text-xs font-mono text-[#0F5132] font-semibold">
                        {pkt.kodePaket} · {pkt.jumlahHari} Hari
                      </div>
                      <h3 className="font-display font-bold text-base text-slate-900 mt-0.5">
                        {pkt.namaPaket}
                      </h3>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-[11px] text-slate-500">Mulai Quad</div>
                      <div className="font-mono text-sm font-bold text-[#0F5132] tabular-nums">
                        {formatRupiah(pkt.hargaQuad)}
                      </div>
                    </div>
                  </div>

                  <div className="text-xs text-slate-600 space-y-1 pt-1">
                    <div>Maskapai: {msk?.nama || '-'}</div>
                    <div>
                      Hotel: {hMakkah?.nama || '-'} / {hMadinah?.nama || '-'}
                    </div>
                    <div>
                      Seat Keberangkatan: Terisi <strong className="font-mono">{terisi}</strong> /{' '}
                      <strong className="font-mono">{totalKuota}</strong> · Sisa{' '}
                      <strong className="font-mono text-[#0F5132]">{sisa} seat</strong>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-200">
                  <div className="text-xs text-slate-500 font-mono tabular-nums">
                    Triple: {formatRupiah(pkt.hargaTriple)} · Double: {formatRupiah(pkt.hargaDouble)}
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setPreviewPaket(pkt)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#0F5132] bg-emerald-50 hover:bg-emerald-100 rounded-lg"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      Preview Flyer
                    </button>
                    {!isReadOnlyAgen && (
                      <button
                        type="button"
                        onClick={() => startEdit(pkt)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg"
                      >
                        <BookOpen className="w-3.5 h-3.5" />
                        Edit Paket
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Form Tambah / Edit Paket + MS-Word Rich Editor */}
        {!isReadOnlyAgen && (
          <form
            onSubmit={handleSavePaket}
            className="bg-white border border-slate-200 rounded-xl p-5 space-y-5"
          >
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h2 className="font-display font-semibold text-base text-slate-900">
                {editingPaket ? `Edit Paket: ${editingPaket.namaPaket}` : 'Buat Paket Umroh Baru'}
              </h2>
              {editingPaket && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="text-xs text-slate-500 hover:text-slate-900"
                >
                  Batal Edit (Buat Baru)
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="lg:col-span-2">
                <label className="block text-xs font-medium text-slate-700 mb-1">Nama Paket *</label>
                <input
                  type="text"
                  required
                  value={pktNama}
                  onChange={(e) => setPktNama(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Kode Paket</label>
                <input
                  type="text"
                  required
                  value={pktKode}
                  onChange={(e) => setPktKode(e.target.value)}
                  placeholder="ADM-VIP-09"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono uppercase"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Jumlah Hari</label>
                <input
                  type="number"
                  required
                  min={1}
                  value={pktHari}
                  onChange={(e) => setPktHari(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Harga Quad (Rp)</label>
                <input
                  type="number"
                  required
                  value={pktQuad}
                  onChange={(e) => setPktQuad(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Harga Triple (Rp)
                </label>
                <input
                  type="number"
                  required
                  value={pktTriple}
                  onChange={(e) => setPktTriple(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Harga Double (Rp)
                </label>
                <input
                  type="number"
                  required
                  value={pktDouble}
                  onChange={(e) => setPktDouble(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Kuota Default</label>
                <input
                  type="number"
                  required
                  value={pktKuota}
                  onChange={(e) => setPktKuota(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Maskapai</label>
                <select
                  value={pktMaskapaiId}
                  onChange={(e) => setPktMaskapaiId(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                >
                  {data.maskapai.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.nama} ({m.kodeIata})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Hotel Makkah</label>
                <select
                  value={pktHotelMakkahId}
                  onChange={(e) => setPktHotelMakkahId(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                >
                  {data.hotels.map((h) => (
                    <option key={h.id} value={h.id}>
                      {h.nama} ({h.kota})
                    </option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-slate-700 mb-1">Hotel Madinah</label>
                <select
                  value={pktHotelMadinahId}
                  onChange={(e) => setPktHotelMadinahId(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                >
                  {data.hotels.map((h) => (
                    <option key={h.id} value={h.id}>
                      {h.nama} ({h.kota})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-900 mb-2">
                Format Fasilitas Paket & Flyer (Editor Gaya MS Word)
              </label>
              <RichFacilityEditor
                blocks={pktBlocks}
                onChange={setPktBlocks}
                packageTitle={pktNama || 'Pratinjau Paket Umroh'}
                packageSubtitle={`${pktHari} Hari · Mulai ${formatRupiah(Number(pktQuad) || 0)}`}
              />
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                className="px-5 py-2.5 text-sm font-medium text-white bg-[#0F5132] hover:bg-[#0B462C] rounded-lg"
              >
                {editingPaket ? 'Simpan Perubahan Paket' : 'Simpan Paket Baru'}
              </button>
            </div>
          </form>
        )}

        {/* Modal Preview Flyer */}
        {previewPaket && (
          <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-start justify-center p-4 overflow-y-auto print:static print:bg-white print:p-0">
            <div className="bg-slate-50 border border-slate-200 rounded-xl w-full max-w-4xl my-4 overflow-hidden shadow-xl print-only-container">
              <div className="flex items-center justify-between px-5 py-3.5 bg-white border-b border-slate-200 no-print">
                <h3 className="font-display font-semibold text-sm text-slate-900">
                  Preview Brosur / Fasilitas Paket — {previewPaket.namaPaket}
                </h3>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium text-white bg-[#0F5132] rounded-lg"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    Cetak / Simpan PDF
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewPaket(null)}
                    className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 rounded-lg"
                  >
                    Tutup
                  </button>
                </div>
              </div>
              <div className="p-6">
                <RichFacilityRenderer
                  blocks={previewPaket.fasilitasBlocks}
                  packageTitle={previewPaket.namaPaket}
                  packageSubtitle={`${previewPaket.jumlahHari} Hari · Quad ${formatRupiah(
                    previewPaket.hargaQuad
                  )} · Triple ${formatRupiah(previewPaket.hargaTriple)} · Double ${formatRupiah(
                    previewPaket.hargaDouble
                  )}`}
                />
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // --- 2. DATA KEBERANGKATAN + PEMBAGIAN KAMAR ---
  if (section === 'ops_keberangkatan') {
    const handleCreateKbr = async (e: FormEvent) => {
      e.preventDefault();
      setError('');
      try {
        await api.post('/api/keberangkatan', {
          paketId: kbrPaketId,
          namaKeberangkatan: kbrNama,
          tanggalBerangkat: kbrTglBerangkat,
          tanggalPulang: kbrTglPulang,
          kuota: Number(kbrKuota),
          tourLeader: kbrTl,
        });
        setKbrNama('');
        setKbrTglBerangkat('');
        setKbrTglPulang('');
        setKbrTl('');
        await onRefresh();
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Gagal menambah keberangkatan.');
      }
    };

    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 no-print">
          <div>
            <h1 className="font-display text-2xl font-bold text-slate-900">
              Data Keberangkatan & Pembagian Kamar
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              Kuota terisi & sisa seat dihitung otomatis. Atur pembagian kamar Quad, Triple, dan Double agar keluarga tetap sekamar.
            </p>
          </div>
          <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg">
            <button
              type="button"
              onClick={() => setKbrTab('jadwal')}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors ${
                kbrTab === 'jadwal' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
              }`}
            >
              Jadwal & Kuota Seat
            </button>
            <button
              type="button"
              onClick={() => setKbrTab('kamar')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors ${
                kbrTab === 'kamar' ? 'bg-white text-[#0F5132] shadow-xs' : 'text-slate-600'
              }`}
            >
              <BedDouble className="w-3.5 h-3.5" />
              Pembagian Kamar
            </button>
          </div>
        </div>

        {error && (
          <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs font-medium text-red-700">
            {error}
          </div>
        )}

        {kbrTab === 'kamar' ? (
          <RoomingBoard
            keberangkatanList={data.keberangkatan}
            jamaahList={data.jamaah}
            kamarList={data.kamar}
            selectedKeberangkatanId={roomingKbrId || data.keberangkatan[0]?.id || ''}
            onSelectKeberangkatan={setRoomingKbrId}
            onRefresh={onRefresh}
          />
        ) : (
          <>
            <form
              onSubmit={handleCreateKbr}
              className="bg-white border border-slate-200 rounded-xl p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 items-end"
            >
              <div className="lg:col-span-2">
                <label className="block text-xs font-medium text-slate-700 mb-1">Paket Umroh</label>
                <select
                  required
                  value={kbrPaketId}
                  onChange={(e) => setKbrPaketId(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                >
                  {data.pakets.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.kodePaket} · {p.namaPaket}
                    </option>
                  ))}
                </select>
              </div>
              <div className="lg:col-span-2">
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Nama Jadwal / Kloter
                </label>
                <input
                  type="text"
                  required
                  value={kbrNama}
                  onChange={(e) => setKbrNama(e.target.value)}
                  placeholder="Kloter 03 — 10 Maret 2027"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Tgl Berangkat</label>
                <input
                  type="date"
                  required
                  value={kbrTglBerangkat}
                  onChange={(e) => setKbrTglBerangkat(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Tgl Pulang</label>
                <input
                  type="date"
                  required
                  value={kbrTglPulang}
                  onChange={(e) => setKbrTglPulang(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Kuota Seat</label>
                <input
                  type="number"
                  required
                  min={1}
                  value={kbrKuota}
                  onChange={(e) => setKbrKuota(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono"
                />
              </div>
              <div className="lg:col-span-3">
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Tour Leader / Pembimbing
                </label>
                <input
                  type="text"
                  value={kbrTl}
                  onChange={(e) => setKbrTl(e.target.value)}
                  placeholder="Ustadz / Tour Leader"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <div className="lg:col-span-2 flex justify-end">
                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-[#0F5132] hover:bg-[#0B462C] rounded-lg"
                >
                  <Plus className="w-4 h-4" />
                  Tambah Keberangkatan
                </button>
              </div>
            </form>

            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600">
                    <tr>
                      <th className="text-left font-semibold px-4 py-3">Keberangkatan & Paket</th>
                      <th className="text-left font-semibold px-4 py-3">Tanggal & Hari</th>
                      <th className="text-left font-semibold px-4 py-3">Maskapai & Hotel</th>
                      <th className="text-right font-semibold px-4 py-3">Harga Quad</th>
                      <th className="text-right font-semibold px-4 py-3">Kuota</th>
                      <th className="text-right font-semibold px-4 py-3">Terisi</th>
                      <th className="text-right font-semibold px-4 py-3">Sisa Seat</th>
                      <th className="text-right font-semibold px-4 py-3">Kamar</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {data.keberangkatan.map((k) => {
                      const pkt = data.pakets.find((p) => p.id === k.paketId);
                      const msk = data.maskapai.find((m) => m.id === pkt?.maskapaiId);
                      const hMkk = data.hotels.find((h) => h.id === pkt?.hotelMakkahId);
                      const seats = getKeberangkatanSeats(k, data.jamaah);
                      return (
                        <tr key={k.id} className="hover:bg-slate-50/80">
                          <td className="px-4 py-3">
                            <div className="font-semibold text-slate-900">{k.namaKeberangkatan}</div>
                            <div className="text-xs text-slate-500">
                              TL: {k.tourLeader || '-'}
                            </div>
                          </td>
                          <td className="px-4 py-3 text-xs text-slate-700 tabular-nums">
                            <div>{formatDateId(k.tanggalBerangkat)}</div>
                            <div className="text-slate-500">{pkt?.jumlahHari || '-'} Hari</div>
                          </td>
                          <td className="px-4 py-3 text-xs text-slate-700">
                            <div>{msk?.nama || '-'}</div>
                            <div className="text-slate-500">{hMkk?.nama || '-'}</div>
                          </td>
                          <td className="px-4 py-3 text-right font-mono text-xs tabular-nums">
                            {formatRupiah(pkt?.hargaQuad || 0)}
                          </td>
                          <td className="px-4 py-3 text-right font-mono tabular-nums">{seats.kuota}</td>
                          <td className="px-4 py-3 text-right font-mono font-semibold text-[#0F5132] tabular-nums">
                            {seats.terisi}
                          </td>
                          <td className="px-4 py-3 text-right font-mono font-bold tabular-nums">
                            {seats.sisa}
                          </td>
                          <td className="px-4 py-3 text-right">
                            <button
                              type="button"
                              onClick={() => {
                                setRoomingKbrId(k.id);
                                setKbrTab('kamar');
                              }}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#0F5132] bg-emerald-50 hover:bg-emerald-100 rounded-md whitespace-nowrap"
                            >
                              <BedDouble className="w-3.5 h-3.5" />
                              Atur Kamar
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </div>
    );
  }

  // --- 3. DATA MASKAPAI ---
  if (section === 'ops_maskapai') {
    const handleAddMsk = async (e: FormEvent) => {
      e.preventDefault();
      await api.post('/api/maskapai', {
        nama: mskNama,
        kodeIata: mskIata,
        rute: mskRute,
        bagasiKg: Number(mskBagasi),
        catatan: mskCatatan,
      });
      setMskNama('');
      setMskIata('');
      setMskRute('');
      setMskCatatan('');
      await onRefresh();
    };

    return (
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">Data Maskapai</h1>
          <p className="text-sm text-slate-600 mt-1">
            Daftar maskapai mitra penerbangan Umroh dan kapasitas bagasi.
          </p>
        </div>

        <form
          onSubmit={handleAddMsk}
          className="bg-white border border-slate-200 rounded-xl p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end"
        >
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Nama Maskapai</label>
            <input
              type="text"
              required
              value={mskNama}
              onChange={(e) => setMskNama(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Kode IATA</label>
            <input
              type="text"
              required
              value={mskIata}
              onChange={(e) => setMskIata(e.target.value)}
              placeholder="SV / GA"
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono uppercase"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Rute</label>
            <input
              type="text"
              value={mskRute}
              onChange={(e) => setMskRute(e.target.value)}
              placeholder="CGK - JED"
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Bagasi (Kg)</label>
            <input
              type="number"
              value={mskBagasi}
              onChange={(e) => setMskBagasi(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2 text-sm font-medium text-white bg-[#0F5132] hover:bg-[#0B462C] rounded-lg"
          >
            Tambah Maskapai
          </button>
        </form>

        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600">
              <tr>
                <th className="text-left font-semibold px-4 py-3">Kode</th>
                <th className="text-left font-semibold px-4 py-3">Maskapai</th>
                <th className="text-left font-semibold px-4 py-3">Rute</th>
                <th className="text-right font-semibold px-4 py-3">Bagasi</th>
                <th className="text-right font-semibold px-4 py-3">Hapus</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {data.maskapai.map((m) => (
                <tr key={m.id}>
                  <td className="px-4 py-3 font-mono text-xs font-bold">{m.kodeIata}</td>
                  <td className="px-4 py-3 font-medium text-slate-900">{m.nama}</td>
                  <td className="px-4 py-3 text-xs text-slate-600">{m.rute}</td>
                  <td className="px-4 py-3 text-right font-mono text-xs tabular-nums">
                    {m.bagasiKg} kg
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={async () => {
                        await api.delete(`/api/maskapai/${m.id}`);
                        await onRefresh();
                      }}
                      className="p-1.5 text-slate-400 hover:text-red-600"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  // --- 4. DATA HOTEL ---
  if (section === 'ops_hotel') {
    const handleAddHtl = async (e: FormEvent) => {
      e.preventDefault();
      await api.post('/api/hotels', {
        nama: htlNama,
        kota: htlKota,
        bintang: Number(htlBintang),
        jarakMasjid: htlJarak,
        tipeKamarTersedia: htlTipe,
      });
      setHtlNama('');
      setHtlJarak('');
      await onRefresh();
    };

    return (
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">Data Hotel</h1>
          <p className="text-sm text-slate-600 mt-1">
            Daftar akomodasi hotel di Makkah, Madinah, dan Jeddah.
          </p>
        </div>

        <form
          onSubmit={handleAddHtl}
          className="bg-white border border-slate-200 rounded-xl p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end"
        >
          <div className="lg:col-span-2">
            <label className="block text-xs font-medium text-slate-700 mb-1">Nama Hotel</label>
            <input
              type="text"
              required
              value={htlNama}
              onChange={(e) => setHtlNama(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Kota</label>
            <select
              value={htlKota}
              onChange={(e) => setHtlKota(e.target.value as typeof htlKota)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
            >
              <option value="Makkah">Makkah</option>
              <option value="Madinah">Madinah</option>
              <option value="Jeddah">Jeddah</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Bintang</label>
            <select
              value={htlBintang}
              onChange={(e) => setHtlBintang(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
            >
              <option value="5">Bintang 5</option>
              <option value="4">Bintang 4</option>
              <option value="3">Bintang 3</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Jarak ke Masjid</label>
            <input
              type="text"
              value={htlJarak}
              onChange={(e) => setHtlJarak(e.target.value)}
              placeholder="50 meter"
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </div>
          <div className="lg:col-span-5 flex justify-end">
            <button
              type="submit"
              className="px-4 py-2 text-sm font-medium text-white bg-[#0F5132] hover:bg-[#0B462C] rounded-lg"
            >
              Tambah Hotel
            </button>
          </div>
        </form>

        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600">
              <tr>
                <th className="text-left font-semibold px-4 py-3">Nama Hotel</th>
                <th className="text-left font-semibold px-4 py-3">Kota</th>
                <th className="text-left font-semibold px-4 py-3">Bintang</th>
                <th className="text-left font-semibold px-4 py-3">Jarak ke Masjid</th>
                <th className="text-right font-semibold px-4 py-3">Hapus</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {data.hotels.map((h) => (
                <tr key={h.id}>
                  <td className="px-4 py-3 font-medium text-slate-900">{h.nama}</td>
                  <td className="px-4 py-3 text-xs text-slate-700">{h.kota}</td>
                  <td className="px-4 py-3 text-xs font-mono">★ {h.bintang}</td>
                  <td className="px-4 py-3 text-xs text-slate-600">{h.jarakMasjid}</td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={async () => {
                        await api.delete(`/api/hotels/${h.id}`);
                        await onRefresh();
                      }}
                      className="p-1.5 text-slate-400 hover:text-red-600"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  // --- 5. DATA LAPORAN ---
  const totalOmzet = data.jamaah.reduce((s, j) => s + (j.totalTagihan || 0), 0);
  const totalMasuk = data.jamaah.reduce((s, j) => s + getTotalDibayar(j), 0);
  const totalPiutang = data.jamaah.reduce((s, j) => s + getSisaTagihan(j), 0);

  return (
    <div className="space-y-6 print-only-container">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">
            Laporan Operasional & Keuangan Umroh
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Rekapitulasi performa penjualan paket, okupansi seat, dan penerimaan pembayaran per keberangkatan.
          </p>
        </div>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-[#0F5132] rounded-lg no-print"
        >
          <Printer className="w-3.5 h-3.5" />
          Cetak Laporan / PDF
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs text-slate-500">Total Nilai Penjualan Paket</div>
          <div className="font-mono text-xl font-bold text-slate-900 mt-1 tabular-nums">
            {formatRupiah(totalOmzet)}
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs text-slate-500">Total Dana Masuk (DP + Cicilan + Lunas)</div>
          <div className="font-mono text-xl font-bold text-[#16A34A] mt-1 tabular-nums">
            {formatRupiah(totalMasuk)}
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs text-slate-500">Total Sisa Tagihan Jamaah</div>
          <div className="font-mono text-xl font-bold text-[#D97706] mt-1 tabular-nums">
            {formatRupiah(totalPiutang)}
          </div>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600">
            <tr>
              <th className="text-left font-semibold px-4 py-3">Keberangkatan</th>
              <th className="text-right font-semibold px-4 py-3">Jamaah</th>
              <th className="text-right font-semibold px-4 py-3">Okupansi</th>
              <th className="text-right font-semibold px-4 py-3">Nilai Tagihan</th>
              <th className="text-right font-semibold px-4 py-3">Dana Masuk</th>
              <th className="text-right font-semibold px-4 py-3">Sisa Tagihan</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {data.keberangkatan.map((k) => {
              const seats = getKeberangkatanSeats(k, data.jamaah);
              const list = data.jamaah.filter((j) => j.keberangkatanId === k.id);
              const tagihan = list.reduce((s, j) => s + j.totalTagihan, 0);
              const masuk = list.reduce((s, j) => s + getTotalDibayar(j), 0);
              const sisa = list.reduce((s, j) => s + getSisaTagihan(j), 0);
              const pct = seats.kuota > 0 ? Math.round((seats.terisi / seats.kuota) * 100) : 0;
              return (
                <tr key={k.id}>
                  <td className="px-4 py-3 font-medium text-slate-900">{k.namaKeberangkatan}</td>
                  <td className="px-4 py-3 text-right font-mono tabular-nums">
                    {seats.terisi}/{seats.kuota}
                  </td>
                  <td className="px-4 py-3 text-right font-mono tabular-nums">{pct}%</td>
                  <td className="px-4 py-3 text-right font-mono text-xs tabular-nums">
                    {formatRupiah(tagihan)}
                  </td>
                  <td className="px-4 py-3 text-right font-mono text-xs text-[#16A34A] tabular-nums">
                    {formatRupiah(masuk)}
                  </td>
                  <td className="px-4 py-3 text-right font-mono text-xs text-[#D97706] tabular-nums">
                    {formatRupiah(sisa)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

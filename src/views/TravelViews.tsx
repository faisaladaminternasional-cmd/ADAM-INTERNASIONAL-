import {
  CheckCircle2,
  Eye,
  Plus,
  Printer,
  Search,
  Trash2,
  Wallet,
} from 'lucide-react';
import { FormEvent, useState } from 'react';
import { FilePreviewModal } from '../components/FilePreviewModal';
import { FileUploadField } from '../components/FileUploadField';
import { InvoiceModal } from '../components/InvoiceModal';
import { api } from '../lib/api';
import {
  formatDateId,
  formatRupiah,
  getKeberangkatanSeats,
  getSisaTagihan,
  getStatusDokumen,
  getStatusPembayaran,
  getTotalDibayar,
} from '../lib/format';
import {
  CrmSnapshot,
  DokumenTipe,
  Jamaah,
  REQUIRED_DOKUMEN,
  TipeKamar,
  UserAccount,
} from '../types/crm';

interface TravelViewsProps {
  section: 'travel_pendaftaran' | 'travel_jamaah' | 'travel_dokumen' | 'travel_agen';
  data: CrmSnapshot;
  currentUser: UserAccount;
  onRefresh: () => Promise<void>;
  onNavigateToJamaah: () => void;
}

const ALL_DOC_TYPES: { key: DokumenTipe; label: string; wajib: boolean }[] = [
  { key: 'KTP', label: 'KTP / Identitas', wajib: true },
  { key: 'KK', label: 'Kartu Keluarga', wajib: true },
  { key: 'Paspor', label: 'Halaman Paspor', wajib: true },
  { key: 'Vaksin', label: 'Sertifikat Vaksin', wajib: true },
  { key: 'Foto', label: 'Pas Foto 4x6', wajib: true },
  { key: 'BukuNikah', label: 'Buku Nikah / Akte', wajib: false },
];

export function TravelViews({
  section,
  data,
  currentUser,
  onRefresh,
  onNavigateToJamaah,
}: TravelViewsProps) {
  const [search, setSearch] = useState('');
  const [selectedJamaahId, setSelectedJamaahId] = useState(data.jamaah[0]?.id || '');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Preview Modal
  const [previewState, setPreviewState] = useState<{
    open: boolean;
    title: string;
    url: string;
    name?: string;
  }>({ open: false, title: '', url: '' });

  // Invoice Modal
  const [invoiceJamaah, setInvoiceJamaah] = useState<Jamaah | null>(null);

  // Payment Modal
  const [paymentTarget, setPaymentTarget] = useState<Jamaah | null>(null);
  const [payJenis, setPayJenis] = useState<'DP' | 'Cicilan' | 'Pelunasan'>('Cicilan');
  const [payNominal, setPayNominal] = useState('');
  const [payTanggal, setPayTanggal] = useState(new Date().toISOString().slice(0, 10));
  const [payMetode, setPayMetode] = useState('Transfer BSI');
  const [payCatatan, setPayCatatan] = useState('');
  const [payBuktiUrl, setPayBuktiUrl] = useState('');
  const [payBuktiName, setPayBuktiName] = useState('');

  // Pendaftaran Form State
  const defaultKeberangkatan = data.keberangkatan[0];
  const [regKeberangkatanId, setRegKeberangkatanId] = useState(defaultKeberangkatan?.id || '');
  const [regTipeKamar, setRegTipeKamar] = useState<TipeKamar>('Quad');
  const [regFullName, setRegFullName] = useState('');
  const [regTitle, setRegTitle] = useState<'Mr' | 'Mrs' | 'Ms' | 'Mstr' | 'Miss'>('Mr');
  const [regGender, setRegGender] = useState<'L' | 'P'>('L');
  const [regPlaceBirth, setRegPlaceBirth] = useState('');
  const [regDateBirth, setRegDateBirth] = useState('');
  const [regNik, setRegNik] = useState('');
  const [regPassport, setRegPassport] = useState('');
  const [regIssuedDate, setRegIssuedDate] = useState('');
  const [regExpireDate, setRegExpireDate] = useState('');
  const [regIssuePlace, setRegIssuePlace] = useState('');
  const [regRelation, setRegRelation] = useState('Sendiri');
  const [regKeluargaId, setRegKeluargaId] = useState('');
  const [regGrup, setRegGrup] = useState('Reguler');
  const [regKontak, setRegKontak] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regAlamat, setRegAlamat] = useState('');
  const [regAgenId, setRegAgenId] = useState(currentUser.agenId || '');
  const [regDpJenis, setRegDpJenis] = useState<'DP' | 'Cicilan' | 'Pelunasan'>('DP');
  const [regDpNominal, setRegDpNominal] = useState('');
  const [regDpMetode, setRegDpMetode] = useState('Transfer BSI');
  const [regDpBuktiUrl, setRegDpBuktiUrl] = useState('');
  const [regDpBuktiName, setRegDpBuktiName] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Agen Form State
  const [agenNama, setAgenNama] = useState('');
  const [agenKode, setAgenKode] = useState('');
  const [agenTelp, setAgenTelp] = useState('');
  const [agenEmail, setAgenEmail] = useState('');
  const [agenKota, setAgenKota] = useState('');
  const [agenKomisi, setAgenKomisi] = useState('1500000');

  // --- 1. PENDAFTARAN JAMAAH ---
  if (section === 'travel_pendaftaran') {
    const selectedKbr = data.keberangkatan.find((k) => k.id === regKeberangkatanId);
    const selectedPaket = data.pakets.find((p) => p.id === selectedKbr?.paketId);
    const computedHarga = selectedPaket
      ? regTipeKamar === 'Double'
        ? selectedPaket.hargaDouble
        : regTipeKamar === 'Triple'
          ? selectedPaket.hargaTriple
          : selectedPaket.hargaQuad
      : 0;
    const seats = selectedKbr ? getKeberangkatanSeats(selectedKbr, data.jamaah) : null;

    const handleRegister = async (e: FormEvent) => {
      e.preventDefault();
      setError('');
      setSuccess('');
      if (!selectedKbr || !selectedPaket) {
        setError('Pilih jadwal keberangkatan terlebih dahulu.');
        return;
      }
      if (Number(regDpNominal) > 0 && !regDpBuktiUrl) {
        setError('Harap unggah bukti transfer pembayaran DP / Cicilan / Pelunasan.');
        return;
      }

      setSubmitting(true);
      try {
        await api.post('/api/jamaah', {
          keberangkatanId: selectedKbr.id,
          paketId: selectedPaket.id,
          tipeKamar: regTipeKamar,
          fullName: regFullName,
          title: regTitle,
          jenisKelamin: regGender,
          placeOfBirth: regPlaceBirth,
          dateOfBirth: regDateBirth,
          nik: regNik,
          passportNo: regPassport,
          issuedDate: regIssuedDate,
          expireDate: regExpireDate,
          issuePlace: regIssuePlace,
          relation: regRelation,
          keluargaId: regKeluargaId || undefined,
          grup: regGrup,
          kontak: regKontak,
          email: regEmail,
          alamat: regAlamat,
          agenId: regAgenId || undefined,
          totalTagihan: computedHarga,
          dpJenis: regDpJenis,
          dpNominal: Number(regDpNominal) || 0,
          dpMetode: regDpMetode,
          dpBuktiUrl: regDpBuktiUrl,
          dpBuktiFileName: regDpBuktiName,
        });
        setSuccess('Pendaftaran jamaah berhasil disimpan dan kuota seat terupdate otomatis.');
        setRegFullName('');
        setRegNik('');
        setRegPassport('');
        setRegDpNominal('');
        setRegDpBuktiUrl('');
        setRegDpBuktiName('');
        await onRefresh();
        onNavigateToJamaah();
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Gagal mendaftarkan jamaah.');
      } finally {
        setSubmitting(false);
      }
    };

    return (
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">
            Pendaftaran Jamaah Umroh
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Lengkapi biodata, data paspor, relasi mahram/keluarga, pilihan kamar, serta bukti transfer pembayaran awal.
          </p>
        </div>

        {error && (
          <div className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-xs font-medium text-red-700">
            {error}
          </div>
        )}
        {success && (
          <div className="p-3.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs font-medium text-[#0F5132]">
            {success}
          </div>
        )}

        <form onSubmit={handleRegister} className="space-y-6">
          {/* Paket & Kamar */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <h2 className="font-display font-semibold text-base text-slate-900">
              1. Jadwal Keberangkatan & Tipe Kamar
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-2">
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Jadwal Keberangkatan *
                </label>
                <select
                  required
                  value={regKeberangkatanId}
                  onChange={(e) => setRegKeberangkatanId(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                >
                  {data.keberangkatan.map((k) => {
                    const s = getKeberangkatanSeats(k, data.jamaah);
                    return (
                      <option key={k.id} value={k.id}>
                        {k.namaKeberangkatan} (Sisa {s.sisa} seat)
                      </option>
                    );
                  })}
                </select>
                {seats && (
                  <p className="text-xs text-slate-500 mt-1">
                    Kuota: <strong className="font-mono">{seats.kuota}</strong> · Terisi:{' '}
                    <strong className="font-mono">{seats.terisi}</strong> · Sisa:{' '}
                    <strong className="font-mono text-[#0F5132]">{seats.sisa} seat</strong>
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Tipe Kamar & Harga Paket *
                </label>
                <select
                  value={regTipeKamar}
                  onChange={(e) => setRegTipeKamar(e.target.value as TipeKamar)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                >
                  <option value="Quad">
                    Quad (4) — {formatRupiah(selectedPaket?.hargaQuad || 0)}
                  </option>
                  <option value="Triple">
                    Triple (3) — {formatRupiah(selectedPaket?.hargaTriple || 0)}
                  </option>
                  <option value="Double">
                    Double (2) — {formatRupiah(selectedPaket?.hargaDouble || 0)}
                  </option>
                </select>
                <p className="text-xs font-mono font-semibold text-[#0F5132] mt-1">
                  Tagihan Otomatis: {formatRupiah(computedHarga)}
                </p>
              </div>
            </div>
          </div>

          {/* Data Jamaah & Paspor */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <h2 className="font-display font-semibold text-base text-slate-900">
              2. Biodata Jamaah, Paspor & Mahram
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="lg:col-span-2">
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Nama Lengkap (Sesuai Paspor) *
                </label>
                <input
                  type="text"
                  required
                  value={regFullName}
                  onChange={(e) => setRegFullName(e.target.value)}
                  placeholder="NAMA LENGKAP"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg uppercase"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Title</label>
                <select
                  value={regTitle}
                  onChange={(e) => setRegTitle(e.target.value as typeof regTitle)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                >
                  <option value="Mr">Mr</option>
                  <option value="Mrs">Mrs</option>
                  <option value="Ms">Ms</option>
                  <option value="Mstr">Mstr</option>
                  <option value="Miss">Miss</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Jenis Kelamin
                </label>
                <select
                  value={regGender}
                  onChange={(e) => setRegGender(e.target.value as 'L' | 'P')}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                >
                  <option value="L">Laki-Laki</option>
                  <option value="P">Perempuan</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Tempat Lahir</label>
                <input
                  type="text"
                  value={regPlaceBirth}
                  onChange={(e) => setRegPlaceBirth(e.target.value)}
                  placeholder="JAKARTA"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg uppercase"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Tanggal Lahir</label>
                <input
                  type="date"
                  value={regDateBirth}
                  onChange={(e) => setRegDateBirth(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">NIK KTP</label>
                <input
                  type="text"
                  value={regNik}
                  onChange={(e) => setRegNik(e.target.value)}
                  placeholder="16 digit NIK"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">No. Paspor</label>
                <input
                  type="text"
                  value={regPassport}
                  onChange={(e) => setRegPassport(e.target.value)}
                  placeholder="C1234567"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono uppercase"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Issued Date</label>
                <input
                  type="date"
                  value={regIssuedDate}
                  onChange={(e) => setRegIssuedDate(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Expire Date</label>
                <input
                  type="date"
                  value={regExpireDate}
                  onChange={(e) => setRegExpireDate(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Issue Place</label>
                <input
                  type="text"
                  value={regIssuePlace}
                  onChange={(e) => setRegIssuePlace(e.target.value)}
                  placeholder="KANIM JAKARTA SELATAN"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg uppercase"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Relasi / Mahram
                </label>
                <input
                  type="text"
                  value={regRelation}
                  onChange={(e) => setRegRelation(e.target.value)}
                  placeholder="Suami / Istri / Anak / Sendiri"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Kode Keluarga (Untuk Sekamar)
                </label>
                <input
                  type="text"
                  value={regKeluargaId}
                  onChange={(e) => setRegKeluargaId(e.target.value)}
                  placeholder="cth: KEL-AHMAD"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono uppercase"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Grup / Rombongan</label>
                <input
                  type="text"
                  value={regGrup}
                  onChange={(e) => setRegGrup(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">No. HP / WhatsApp</label>
                <input
                  type="text"
                  value={regKontak}
                  onChange={(e) => setRegKontak(e.target.value)}
                  placeholder="0812..."
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Email</label>
                <input
                  type="email"
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  placeholder="jamaah@email.com"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-slate-700 mb-1">Alamat Domisili</label>
                <input
                  type="text"
                  value={regAlamat}
                  onChange={(e) => setRegAlamat(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>

              {currentUser.role !== 'agen' && (
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Agen / Perwakilan (Opsional)
                  </label>
                  <select
                    value={regAgenId}
                    onChange={(e) => setRegAgenId(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                  >
                    <option value="">Pendaftaran Kantor Pusat (Langsung)</option>
                    {data.agens.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.kodeAgen} · {a.nama}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>
          </div>

          {/* Pembayaran Awal + Bukti Transfer */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <h2 className="font-display font-semibold text-base text-slate-900">
              3. Pembayaran Awal (DP / Cicilan / Pelunasan) & Bukti Transfer
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Jenis Pembayaran
                </label>
                <select
                  value={regDpJenis}
                  onChange={(e) => setRegDpJenis(e.target.value as typeof regDpJenis)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                >
                  <option value="DP">DP (Uang Muka)</option>
                  <option value="Cicilan">Cicilan</option>
                  <option value="Pelunasan">Pelunasan Penuh</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Nominal Pembayaran (Rp)
                </label>
                <input
                  type="number"
                  min={0}
                  value={regDpNominal}
                  onChange={(e) => setRegDpNominal(e.target.value)}
                  placeholder="Contoh: 10000000"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Metode</label>
                <input
                  type="text"
                  value={regDpMetode}
                  onChange={(e) => setRegDpMetode(e.target.value)}
                  placeholder="Transfer BSI / Mandiri / BCA"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
            </div>

            <FileUploadField
              label="Bukti Transfer Pembayaran (Wajib jika nominal > 0)"
              valueUrl={regDpBuktiUrl}
              valueName={regDpBuktiName}
              onUploaded={(res) => {
                setRegDpBuktiUrl(res.url);
                setRegDpBuktiName(res.fileName);
              }}
              onPreview={() =>
                setPreviewState({
                  open: true,
                  title: 'Pratinjau Bukti Transfer',
                  url: regDpBuktiUrl,
                  name: regDpBuktiName,
                })
              }
            />
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-2.5 text-sm font-medium text-white bg-[#0F5132] hover:bg-[#0B462C] disabled:opacity-60 rounded-lg transition-colors"
            >
              {submitting ? 'Menyimpan...' : 'Simpan Pendaftaran Jamaah'}
            </button>
          </div>
        </form>

        <FilePreviewModal
          open={previewState.open}
          title={previewState.title}
          fileUrl={previewState.url}
          fileName={previewState.name}
          onClose={() => setPreviewState({ ...previewState, open: false })}
        />
      </div>
    );
  }

  // --- 2. DATA JAMAAH + PEMBAYARAN + INVOICE ---
  if (section === 'travel_jamaah') {
    const filtered = data.jamaah.filter((j) => {
      const q = search.trim().toLowerCase();
      if (!q) return true;
      return (
        j.fullName.toLowerCase().includes(q) ||
        j.kodePendaftaran.toLowerCase().includes(q) ||
        j.passportNo.toLowerCase().includes(q) ||
        j.grup.toLowerCase().includes(q)
      );
    });

    const handleAddPayment = async (e: FormEvent) => {
      e.preventDefault();
      if (!paymentTarget) return;
      setError('');
      if (!payBuktiUrl) {
        setError('Harap unggah berkas bukti transfer terlebih dahulu.');
        return;
      }
      try {
        await api.post(`/api/jamaah/${paymentTarget.id}/pembayaran`, {
          jenis: payJenis,
          nominal: Number(payNominal),
          tanggalBayar: payTanggal,
          metode: payMetode,
          catatan: payCatatan,
          buktiTransferUrl: payBuktiUrl,
          buktiFileName: payBuktiName,
        });
        setPaymentTarget(null);
        setPayNominal('');
        setPayCatatan('');
        setPayBuktiUrl('');
        setPayBuktiName('');
        await onRefresh();
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Gagal menyimpan pembayaran.');
      }
    };

    const handleDeleteJamaah = async (j: Jamaah) => {
      setError('');
      try {
        await api.delete(`/api/jamaah/${j.id}`);
        await onRefresh();
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Gagal menghapus jamaah.');
      }
    };

    return (
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold text-slate-900">
              Data Jamaah & Tagihan Otomatis
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              Sisa tagihan dihitung otomatis dari setiap DP, cicilan, dan pelunasan. Cetak invoice ke printer atau PDF kapan saja.
            </p>
          </div>
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama, paspor, grup..."
              className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
            />
          </div>
        </div>

        {error && (
          <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs font-medium text-red-700">
            {error}
          </div>
        )}

        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600">
                <tr>
                  <th className="text-left font-semibold px-4 py-3">Jamaah & Paspor</th>
                  <th className="text-left font-semibold px-4 py-3">Grup / Mahram</th>
                  <th className="text-left font-semibold px-4 py-3">Paket & Kamar</th>
                  <th className="text-right font-semibold px-4 py-3">Total Tagihan</th>
                  <th className="text-right font-semibold px-4 py-3">Sudah Dibayar</th>
                  <th className="text-right font-semibold px-4 py-3">Sisa Tagihan</th>
                  <th className="text-right font-semibold px-4 py-3">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {filtered.map((j) => {
                  const dibayar = getTotalDibayar(j);
                  const sisa = getSisaTagihan(j);
                  const statusPay = getStatusPembayaran(j);
                  const pkt = data.pakets.find((p) => p.id === j.paketId);
                  return (
                    <tr key={j.id} className="hover:bg-slate-50/80">
                      <td className="px-4 py-3">
                        <div className="font-semibold text-slate-900">
                          {j.title}. {j.fullName}
                        </div>
                        <div className="text-xs text-slate-500 font-mono">
                          {j.kodePendaftaran} · Paspor: {j.passportNo || '-'}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-700">
                        <div className="font-medium">{j.grup}</div>
                        <div className="text-slate-500">{j.relation}</div>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-700">
                        <div className="font-medium">{pkt?.kodePaket || '-'}</div>
                        <div className="text-slate-500">Kamar {j.tipeKamar}</div>
                      </td>
                      <td className="px-4 py-3 text-right font-mono text-xs tabular-nums">
                        {formatRupiah(j.totalTagihan)}
                      </td>
                      <td className="px-4 py-3 text-right font-mono text-xs font-medium text-[#16A34A] tabular-nums">
                        {formatRupiah(dibayar)}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div
                          className={`font-mono text-xs font-bold tabular-nums ${
                            sisa > 0 ? 'text-[#D97706]' : 'text-[#16A34A]'
                          }`}
                        >
                          {formatRupiah(sisa)}
                        </div>
                        <div className="text-[11px] text-slate-500">{statusPay}</div>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setPaymentTarget(j);
                              setPayNominal(sisa > 0 ? String(sisa) : '');
                              setPayJenis(sisa > 0 ? 'Cicilan' : 'Pelunasan');
                              setError('');
                            }}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#0F5132] bg-emerald-50 hover:bg-emerald-100 rounded-md whitespace-nowrap"
                          >
                            <Wallet className="w-3.5 h-3.5" />
                            Bayar / Bukti
                          </button>
                          <button
                            type="button"
                            onClick={() => setInvoiceJamaah(j)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md whitespace-nowrap"
                          >
                            <Printer className="w-3.5 h-3.5" />
                            Invoice
                          </button>
                          {currentUser.role !== 'agen' && (
                            <button
                              type="button"
                              onClick={() => handleDeleteJamaah(j)}
                              className="p-1.5 text-slate-400 hover:text-red-600 rounded-md"
                              title="Hapus Jamaah"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={7} className="px-4 py-8 text-center text-xs text-slate-500">
                      Belum ada data jamaah yang sesuai pencarian.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Modal Tambah Pembayaran + Riwayat Bukti Transfer */}
        {paymentTarget && (
          <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
            <div className="bg-white border border-slate-200 rounded-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 space-y-5 shadow-xl">
              <div className="flex items-start justify-between border-b border-slate-200 pb-3">
                <div>
                  <h3 className="font-display font-semibold text-base text-slate-900">
                    Pembayaran & Bukti Transfer — {paymentTarget.fullName}
                  </h3>
                  <p className="text-xs text-slate-500">
                    Sisa Tagihan Saat Ini:{' '}
                    <strong className="font-mono text-[#D97706]">
                      {formatRupiah(getSisaTagihan(paymentTarget))}
                    </strong>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setPaymentTarget(null)}
                  className="text-xs text-slate-500 hover:text-slate-900"
                >
                  Tutup
                </button>
              </div>

              {/* Riwayat Pembayaran */}
              <div className="space-y-2">
                <div className="text-xs font-semibold text-slate-700">Riwayat Pembayaran</div>
                <div className="border border-slate-200 rounded-lg divide-y divide-slate-200">
                  {paymentTarget.pembayaran.length === 0 ? (
                    <div className="p-3 text-xs text-slate-500 text-center">
                      Belum ada pembayaran.
                    </div>
                  ) : (
                    paymentTarget.pembayaran.map((p) => (
                      <div key={p.id} className="p-3 flex items-center justify-between gap-3 text-xs">
                        <div>
                          <div className="font-semibold text-slate-900">
                            {p.jenis} · {formatRupiah(p.nominal)}
                          </div>
                          <div className="text-slate-500">
                            {formatDateId(p.tanggalBayar)} · {p.metode}
                            {p.catatan ? ` · ${p.catatan}` : ''}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            setPreviewState({
                              open: true,
                              title: `Bukti Transfer — ${p.jenis} (${paymentTarget.fullName})`,
                              url: p.buktiTransferUrl,
                              name: p.buktiFileName,
                            })
                          }
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#0F5132] bg-emerald-50 hover:bg-emerald-100 rounded-md shrink-0"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          Bukti
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Form Input Pembayaran Baru */}
              <form onSubmit={handleAddPayment} className="space-y-4 border-t border-slate-200 pt-4">
                <div className="text-xs font-semibold text-slate-900">
                  Catat Pembayaran Baru (DP / Cicilan / Pelunasan)
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Jenis</label>
                    <select
                      value={payJenis}
                      onChange={(e) => setPayJenis(e.target.value as typeof payJenis)}
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                    >
                      <option value="DP">DP</option>
                      <option value="Cicilan">Cicilan</option>
                      <option value="Pelunasan">Pelunasan</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Nominal (Rp)
                    </label>
                    <input
                      type="number"
                      required
                      min={1}
                      value={payNominal}
                      onChange={(e) => setPayNominal(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Tanggal</label>
                    <input
                      type="date"
                      required
                      value={payTanggal}
                      onChange={(e) => setPayTanggal(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Metode Transfer
                    </label>
                    <input
                      type="text"
                      required
                      value={payMetode}
                      onChange={(e) => setPayMetode(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Catatan</label>
                  <input
                    type="text"
                    value={payCatatan}
                    onChange={(e) => setPayCatatan(e.target.value)}
                    placeholder="Keterangan transfer..."
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>

                <FileUploadField
                  label="Input Bukti Transfer"
                  required
                  valueUrl={payBuktiUrl}
                  valueName={payBuktiName}
                  onUploaded={(res) => {
                    setPayBuktiUrl(res.url);
                    setPayBuktiName(res.fileName);
                  }}
                  onPreview={() =>
                    setPreviewState({
                      open: true,
                      title: 'Pratinjau Bukti Transfer',
                      url: payBuktiUrl,
                      name: payBuktiName,
                    })
                  }
                />

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setPaymentTarget(null)}
                    className="px-4 py-2 text-xs font-medium text-slate-700 bg-slate-100 rounded-lg"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 text-xs font-medium text-white bg-[#0F5132] hover:bg-[#0B462C] rounded-lg"
                  >
                    Simpan Pembayaran
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        <InvoiceModal
          jamaah={invoiceJamaah}
          paket={data.pakets.find((p) => p.id === invoiceJamaah?.paketId)}
          keberangkatan={data.keberangkatan.find((k) => k.id === invoiceJamaah?.keberangkatanId)}
          onClose={() => setInvoiceJamaah(null)}
        />

        <FilePreviewModal
          open={previewState.open}
          title={previewState.title}
          fileUrl={previewState.url}
          fileName={previewState.name}
          onClose={() => setPreviewState({ ...previewState, open: false })}
        />
      </div>
    );
  }

  // --- 3. DOKUMEN JAMAAH ---
  if (section === 'travel_dokumen') {
    const selectedJamaah = data.jamaah.find((j) => j.id === selectedJamaahId) || data.jamaah[0];

    const handleUploadDoc = async (tipe: DokumenTipe, res: { url: string; fileName: string }) => {
      if (!selectedJamaah) return;
      setError('');
      try {
        await api.post(`/api/jamaah/${selectedJamaah.id}/dokumen`, {
          tipe,
          fileUrl: res.url,
          fileName: res.fileName,
        });
        await onRefresh();
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Gagal menyimpan berkas.');
      }
    };

    const handleDeleteDoc = async (tipe: DokumenTipe) => {
      if (!selectedJamaah) return;
      try {
        await api.delete(`/api/jamaah/${selectedJamaah.id}/dokumen/${tipe}`);
        await onRefresh();
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Gagal menghapus berkas.');
      }
    };

    return (
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">
            Dokumen Kelengkapan Jamaah
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Unggah dan periksa berkas wajib ({REQUIRED_DOKUMEN.join(', ')}). Jika ada berkas wajib yang belum masuk, status otomatis menjadi <strong>Belum Lengkap</strong>.
          </p>
        </div>

        {error && (
          <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs font-medium text-red-700">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Daftar Jamaah & Status Otomatis */}
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-200 font-display font-semibold text-sm text-slate-900">
              Status Berkas Jamaah
            </div>
            <div className="divide-y divide-slate-200 max-h-[560px] overflow-y-auto">
              {data.jamaah.map((j) => {
                const st = getStatusDokumen(j.dokumen);
                const active = selectedJamaah?.id === j.id;
                return (
                  <button
                    key={j.id}
                    type="button"
                    onClick={() => setSelectedJamaahId(j.id)}
                    className={`w-full text-left px-4 py-3 transition-colors ${
                      active ? 'bg-emerald-50/70' : 'hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-slate-900 truncate">
                        {j.fullName}
                      </span>
                      <span
                        className={`text-xs font-semibold shrink-0 ${
                          st.lengkap ? 'text-[#16A34A]' : 'text-[#D97706]'
                        }`}
                      >
                        {st.label}
                      </span>
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5">
                      Wajib terpenuhi: <span className="font-mono">{st.terpenuhi}/{st.totalWajib}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Detail Upload & Lihat Berkas */}
          <div className="lg:col-span-2 bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            {selectedJamaah ? (
              <>
                {(() => {
                  const st = getStatusDokumen(selectedJamaah.dokumen);
                  return (
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
                      <div>
                        <h2 className="font-display font-semibold text-lg text-slate-900">
                          {selectedJamaah.fullName}
                        </h2>
                        <p className="text-xs text-slate-500">
                          {selectedJamaah.kodePendaftaran} · Paspor: {selectedJamaah.passportNo || '-'}
                        </p>
                      </div>
                      <div
                        className={`text-xs font-semibold px-3 py-1.5 rounded-lg border ${
                          st.lengkap
                            ? 'bg-emerald-50 text-[#16A34A] border-emerald-200'
                            : 'bg-amber-50 text-[#D97706] border-amber-200'
                        }`}
                      >
                        Status: {st.label}
                        {!st.lengkap && ` (Kurang: ${st.kurang.join(', ')})`}
                      </div>
                    </div>
                  );
                })()}

                <div className="space-y-3">
                  {ALL_DOC_TYPES.map((docDef) => {
                    const existing = selectedJamaah.dokumen.find((d) => d.tipe === docDef.key);
                    return (
                      <div
                        key={docDef.key}
                        className="border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div>
                          <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                            <span>{docDef.label}</span>
                            {docDef.wajib && (
                              <span className="text-[11px] font-medium text-slate-500">· Wajib</span>
                            )}
                          </div>
                          {existing ? (
                            <div className="text-xs text-[#16A34A] flex items-center gap-1 mt-1">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>
                                Terunggah: {existing.fileName} ({formatDateId(existing.uploadedAt)})
                              </span>
                            </div>
                          ) : (
                            <div className="text-xs text-[#D97706] mt-1">Belum ada berkas</div>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <FileUploadField
                            label=""
                            valueUrl={existing?.fileUrl}
                            onUploaded={(res) => handleUploadDoc(docDef.key, res)}
                          />
                          {existing && (
                            <>
                              <button
                                type="button"
                                onClick={() =>
                                  setPreviewState({
                                    open: true,
                                    title: `${docDef.label} — ${selectedJamaah.fullName}`,
                                    url: existing.fileUrl,
                                    name: existing.fileName,
                                  })
                                }
                                className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium text-[#0F5132] bg-emerald-50 hover:bg-emerald-100 rounded-lg"
                              >
                                <Eye className="w-3.5 h-3.5" />
                                Lihat Berkas
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteDoc(docDef.key)}
                                className="p-2 text-slate-400 hover:text-red-600 rounded-lg"
                                title="Hapus berkas"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </>
            ) : (
              <div className="text-center py-12 text-xs text-slate-500">
                Belum ada data jamaah.
              </div>
            )}
          </div>
        </div>

        <FilePreviewModal
          open={previewState.open}
          title={previewState.title}
          fileUrl={previewState.url}
          fileName={previewState.name}
          onClose={() => setPreviewState({ ...previewState, open: false })}
        />
      </div>
    );
  }

  // --- 4. DATA AGEN ---
  const handleCreateAgen = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/api/agens', {
        nama: agenNama,
        kodeAgen: agenKode,
        telepon: agenTelp,
        email: agenEmail,
        kota: agenKota,
        komisiPerJamaah: Number(agenKomisi),
      });
      setAgenNama('');
      setAgenKode('');
      setAgenTelp('');
      setAgenEmail('');
      setAgenKota('');
      await onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menambah agen.');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-900">
          Data Agen & Perwakilan
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Kelola data perwakilan agen resmi. Untuk memberikan akses login terpisah per agen, Pimpinan dapat membuatkan akun di menu Akun Divisi & Agen.
        </p>
      </div>

      {error && (
        <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs font-medium text-red-700">
          {error}
        </div>
      )}

      <form
        onSubmit={handleCreateAgen}
        className="bg-white border border-slate-200 rounded-xl p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 items-end"
      >
        <div className="lg:col-span-2">
          <label className="block text-xs font-medium text-slate-700 mb-1">Nama Agen / Perwakilan</label>
          <input
            type="text"
            required
            value={agenNama}
            onChange={(e) => setAgenNama(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Kode Agen</label>
          <input
            type="text"
            value={agenKode}
            onChange={(e) => setAgenKode(e.target.value)}
            placeholder="AGN-03"
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono uppercase"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Kota</label>
          <input
            type="text"
            value={agenKota}
            onChange={(e) => setAgenKota(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Telepon</label>
          <input
            type="text"
            value={agenTelp}
            onChange={(e) => setAgenTelp(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Komisi / Pax (Rp)</label>
          <input
            type="number"
            value={agenKomisi}
            onChange={(e) => setAgenKomisi(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono"
          />
        </div>
        <div className="lg:col-span-6 flex justify-end">
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-[#0F5132] hover:bg-[#0B462C] rounded-lg"
          >
            <Plus className="w-3.5 h-3.5" />
            Tambah Agen
          </button>
        </div>
      </form>

      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600">
              <tr>
                <th className="text-left font-semibold px-4 py-3">Kode</th>
                <th className="text-left font-semibold px-4 py-3">Nama Agen</th>
                <th className="text-left font-semibold px-4 py-3">Kota & Kontak</th>
                <th className="text-right font-semibold px-4 py-3">Komisi / Jamaah</th>
                <th className="text-right font-semibold px-4 py-3">Jamaah Terdaftar</th>
                <th className="text-right font-semibold px-4 py-3">Total Komisi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {data.agens.map((a) => {
                const count = data.jamaah.filter((j) => j.agenId === a.id).length;
                return (
                  <tr key={a.id} className="hover:bg-slate-50/80">
                    <td className="px-4 py-3 font-mono text-xs text-slate-600">{a.kodeAgen}</td>
                    <td className="px-4 py-3 font-medium text-slate-900">{a.nama}</td>
                    <td className="px-4 py-3 text-xs text-slate-600">
                      {a.kota} · {a.telepon}
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-xs tabular-nums">
                      {formatRupiah(a.komisiPerJamaah)}
                    </td>
                    <td className="px-4 py-3 text-right font-mono font-semibold tabular-nums">
                      {count}
                    </td>
                    <td className="px-4 py-3 text-right font-mono font-semibold text-[#0F5132] tabular-nums">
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

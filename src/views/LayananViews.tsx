import { Eye, Plus, Trash2 } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { FilePreviewModal } from '../components/FilePreviewModal';
import { FileUploadField } from '../components/FileUploadField';
import { api } from '../lib/api';
import { formatDateId, formatRupiah } from '../lib/format';
import { CrmSnapshot } from '../types/crm';

interface LayananViewsProps {
  section: 'layanan_mitra' | 'layanan_data' | 'layanan_pembelian' | 'layanan_setoran';
  data: CrmSnapshot;
  onRefresh: () => Promise<void>;
}

export function LayananViews({ section, data, onRefresh }: LayananViewsProps) {
  const [error, setError] = useState('');
  const [previewState, setPreviewState] = useState<{
    open: boolean;
    title: string;
    url: string;
    name?: string;
  }>({ open: false, title: '', url: '' });

  // Mitra form
  const [mtrNama, setMtrNama] = useState('');
  const [mtrKategori, setMtrKategori] = useState('Land Arrangement');
  const [mtrPic, setMtrPic] = useState('');
  const [mtrTelp, setMtrTelp] = useState('');
  const [mtrAlamat, setMtrAlamat] = useState('');

  // Layanan form
  const [lynNama, setLynNama] = useState('');
  const [lynMitraId, setLynMitraId] = useState(data.mitra[0]?.id || '');
  const [lynHarga, setLynHarga] = useState('');
  const [lynSatuan, setLynSatuan] = useState('Pax');
  const [lynDeskripsi, setLynDeskripsi] = useState('');

  // Pembelian Layanan form
  const [blyLayananId, setBlyLayananId] = useState(data.layanan[0]?.id || '');
  const [blyKbrId, setBlyKbrId] = useState(data.keberangkatan[0]?.id || '');
  const [blyQty, setBlyQty] = useState('45');
  const [blyTanggal, setBlyTanggal] = useState(new Date().toISOString().slice(0, 10));
  const [blyStatus, setBlyStatus] = useState<'Lunas' | 'DP' | 'Belum Lunas'>('Lunas');
  const [blyCatatan, setBlyCatatan] = useState('');
  const [blyBuktiUrl, setBlyBuktiUrl] = useState('');
  const [blyBuktiName, setBlyBuktiName] = useState('');

  // Setoran form
  const [strMitraId, setStrMitraId] = useState(data.mitra[0]?.id || '');
  const [strNominal, setStrNominal] = useState('');
  const [strTanggal, setStrTanggal] = useState(new Date().toISOString().slice(0, 10));
  const [strMetode, setStrMetode] = useState('Transfer Bank / SWIFT');
  const [strStatus, setStrStatus] = useState<'Terverifikasi' | 'Menunggu'>('Terverifikasi');
  const [strCatatan, setStrCatatan] = useState('');
  const [strBuktiUrl, setStrBuktiUrl] = useState('');
  const [strBuktiName, setStrBuktiName] = useState('');

  if (section === 'layanan_mitra') {
    const handleAddMitra = async (e: FormEvent) => {
      e.preventDefault();
      setError('');
      try {
        await api.post('/api/mitra', {
          namaMitra: mtrNama,
          kategori: mtrKategori,
          pic: mtrPic,
          telepon: mtrTelp,
          alamat: mtrAlamat,
        });
        setMtrNama('');
        setMtrPic('');
        setMtrTelp('');
        setMtrAlamat('');
        await onRefresh();
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Gagal menambah mitra.');
      }
    };

    return (
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">Data Mitra Layanan</h1>
          <p className="text-sm text-slate-600 mt-1">
            Kelola mitra provider visa, land arrangement Saudi, handling bandara, dan muthowwif.
          </p>
        </div>
        {error && (
          <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
            {error}
          </div>
        )}
        <form
          onSubmit={handleAddMitra}
          className="bg-white border border-slate-200 rounded-xl p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end"
        >
          <div className="lg:col-span-2">
            <label className="block text-xs font-medium text-slate-700 mb-1">Nama Mitra *</label>
            <input
              type="text"
              required
              value={mtrNama}
              onChange={(e) => setMtrNama(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Kategori</label>
            <input
              type="text"
              value={mtrKategori}
              onChange={(e) => setMtrKategori(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">PIC</label>
            <input
              type="text"
              value={mtrPic}
              onChange={(e) => setMtrPic(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Telepon</label>
            <input
              type="text"
              value={mtrTelp}
              onChange={(e) => setMtrTelp(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </div>
          <div className="lg:col-span-4">
            <label className="block text-xs font-medium text-slate-700 mb-1">Alamat</label>
            <input
              type="text"
              value={mtrAlamat}
              onChange={(e) => setMtrAlamat(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </div>
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-[#0F5132] hover:bg-[#0B462C] rounded-lg"
          >
            <Plus className="w-4 h-4" />
            Tambah Mitra
          </button>
        </form>

        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600">
              <tr>
                <th className="text-left font-semibold px-4 py-3">Nama Mitra</th>
                <th className="text-left font-semibold px-4 py-3">Kategori</th>
                <th className="text-left font-semibold px-4 py-3">PIC & Kontak</th>
                <th className="text-left font-semibold px-4 py-3">Alamat</th>
                <th className="text-right font-semibold px-4 py-3">Hapus</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {data.mitra.map((m) => (
                <tr key={m.id}>
                  <td className="px-4 py-3 font-medium text-slate-900">{m.namaMitra}</td>
                  <td className="px-4 py-3 text-xs text-slate-600">{m.kategori}</td>
                  <td className="px-4 py-3 text-xs text-slate-700">
                    {m.pic} · {m.telepon}
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-600">{m.alamat}</td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={async () => {
                        await api.delete(`/api/mitra/${m.id}`);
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

  if (section === 'layanan_data') {
    const handleAddLyn = async (e: FormEvent) => {
      e.preventDefault();
      await api.post('/api/layanan', {
        namaLayanan: lynNama,
        mitraId: lynMitraId,
        hargaSatuan: Number(lynHarga),
        satuan: lynSatuan,
        deskripsi: lynDeskripsi,
      });
      setLynNama('');
      setLynHarga('');
      setLynDeskripsi('');
      await onRefresh();
    };

    return (
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">Katalog Data Layanan</h1>
          <p className="text-sm text-slate-600 mt-1">
            Daftar layanan pendukung ibadah (visa, handling bandara, badal umroh, bus/transportasi).
          </p>
        </div>

        <form
          onSubmit={handleAddLyn}
          className="bg-white border border-slate-200 rounded-xl p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end"
        >
          <div className="lg:col-span-2">
            <label className="block text-xs font-medium text-slate-700 mb-1">Nama Layanan *</label>
            <input
              type="text"
              required
              value={lynNama}
              onChange={(e) => setLynNama(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Mitra</label>
            <select
              value={lynMitraId}
              onChange={(e) => setLynMitraId(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
            >
              {data.mitra.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.namaMitra}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Harga Satuan (Rp)</label>
            <input
              type="number"
              required
              value={lynHarga}
              onChange={(e) => setLynHarga(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Satuan</label>
            <input
              type="text"
              value={lynSatuan}
              onChange={(e) => setLynSatuan(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </div>
          <div className="lg:col-span-4">
            <label className="block text-xs font-medium text-slate-700 mb-1">Deskripsi</label>
            <input
              type="text"
              value={lynDeskripsi}
              onChange={(e) => setLynDeskripsi(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2 text-sm font-medium text-white bg-[#0F5132] hover:bg-[#0B462C] rounded-lg"
          >
            Tambah Layanan
          </button>
        </form>

        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600">
              <tr>
                <th className="text-left font-semibold px-4 py-3">Nama Layanan</th>
                <th className="text-left font-semibold px-4 py-3">Mitra</th>
                <th className="text-right font-semibold px-4 py-3">Harga Satuan</th>
                <th className="text-left font-semibold px-4 py-3">Deskripsi</th>
                <th className="text-right font-semibold px-4 py-3">Hapus</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {data.layanan.map((l) => {
                const mtr = data.mitra.find((m) => m.id === l.mitraId);
                return (
                  <tr key={l.id}>
                    <td className="px-4 py-3 font-medium text-slate-900">{l.namaLayanan}</td>
                    <td className="px-4 py-3 text-xs text-slate-600">{mtr?.namaMitra || '-'}</td>
                    <td className="px-4 py-3 text-right font-mono text-xs tabular-nums">
                      {formatRupiah(l.hargaSatuan)} / {l.satuan}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600">{l.deskripsi}</td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={async () => {
                          await api.delete(`/api/layanan/${l.id}`);
                          await onRefresh();
                        }}
                        className="p-1.5 text-slate-400 hover:text-red-600"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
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

  if (section === 'layanan_pembelian') {
    const selectedLyn = data.layanan.find((l) => l.id === blyLayananId);
    const totalAuto = (selectedLyn?.hargaSatuan || 0) * (Number(blyQty) || 0);

    const handleBuyLayanan = async (e: FormEvent) => {
      e.preventDefault();
      setError('');
      if (!blyBuktiUrl) {
        setError('Harap unggah bukti transfer pembelian layanan.');
        return;
      }
      await api.post('/api/pembelian-layanan', {
        layananId: blyLayananId,
        mitraId: selectedLyn?.mitraId || '',
        keberangkatanId: blyKbrId || undefined,
        qty: Number(blyQty),
        totalHarga: totalAuto,
        tanggal: blyTanggal,
        statusBayar: blyStatus,
        buktiTransferUrl: blyBuktiUrl,
        buktiFileName: blyBuktiName,
        catatan: blyCatatan,
      });
      setBlyBuktiUrl('');
      setBlyBuktiName('');
      setBlyCatatan('');
      await onRefresh();
    };

    return (
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">
            Pembelian Layanan Mitra
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Catat transaksi pembelian layanan ke mitra beserta unggahan bukti transfer pembayaran.
          </p>
        </div>

        {error && (
          <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
            {error}
          </div>
        )}

        <form
          onSubmit={handleBuyLayanan}
          className="bg-white border border-slate-200 rounded-xl p-5 space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Layanan</label>
              <select
                value={blyLayananId}
                onChange={(e) => setBlyLayananId(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
              >
                {data.layanan.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.namaLayanan} ({formatRupiah(l.hargaSatuan)})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Keberangkatan</label>
              <select
                value={blyKbrId}
                onChange={(e) => setBlyKbrId(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
              >
                <option value="">Umum</option>
                {data.keberangkatan.map((k) => (
                  <option key={k.id} value={k.id}>
                    {k.namaKeberangkatan}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Jumlah (Qty)</label>
              <input
                type="number"
                required
                min={1}
                value={blyQty}
                onChange={(e) => setBlyQty(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Total Otomatis</label>
              <div className="px-3 py-2 text-sm font-mono font-bold text-[#0F5132] bg-emerald-50 border border-emerald-200 rounded-lg tabular-nums">
                {formatRupiah(totalAuto)}
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Tanggal</label>
              <input
                type="date"
                required
                value={blyTanggal}
                onChange={(e) => setBlyTanggal(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Status Bayar</label>
              <select
                value={blyStatus}
                onChange={(e) => setBlyStatus(e.target.value as typeof blyStatus)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
              >
                <option value="Lunas">Lunas</option>
                <option value="DP">DP</option>
                <option value="Belum Lunas">Belum Lunas</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-700 mb-1">Catatan</label>
              <input
                type="text"
                value={blyCatatan}
                onChange={(e) => setBlyCatatan(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
          </div>

          <FileUploadField
            label="Input Bukti Transfer Pembelian Layanan"
            required
            valueUrl={blyBuktiUrl}
            valueName={blyBuktiName}
            onUploaded={(res) => {
              setBlyBuktiUrl(res.url);
              setBlyBuktiName(res.fileName);
            }}
            onPreview={() =>
              setPreviewState({
                open: true,
                title: 'Pratinjau Bukti Transfer Layanan',
                url: blyBuktiUrl,
                name: blyBuktiName,
              })
            }
          />

          <div className="flex justify-end">
            <button
              type="submit"
              className="px-4 py-2 text-sm font-medium text-white bg-[#0F5132] hover:bg-[#0B462C] rounded-lg"
            >
              Simpan Pembelian Layanan
            </button>
          </div>
        </form>

        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600">
              <tr>
                <th className="text-left font-semibold px-4 py-3">Tanggal</th>
                <th className="text-left font-semibold px-4 py-3">Layanan & Mitra</th>
                <th className="text-right font-semibold px-4 py-3">Qty</th>
                <th className="text-right font-semibold px-4 py-3">Total Harga</th>
                <th className="text-left font-semibold px-4 py-3">Status</th>
                <th className="text-right font-semibold px-4 py-3">Bukti Transfer</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {data.pembelianLayanan.map((b) => {
                const lyn = data.layanan.find((l) => l.id === b.layananId);
                const mtr = data.mitra.find((m) => m.id === b.mitraId);
                return (
                  <tr key={b.id}>
                    <td className="px-4 py-3 text-xs tabular-nums">{formatDateId(b.tanggal)}</td>
                    <td className="px-4 py-3">
                      <div className="font-medium text-slate-900">{lyn?.namaLayanan || '-'}</div>
                      <div className="text-xs text-slate-500">{mtr?.namaMitra || '-'}</div>
                    </td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums">{b.qty}</td>
                    <td className="px-4 py-3 text-right font-mono font-semibold tabular-nums">
                      {formatRupiah(b.totalHarga)}
                    </td>
                    <td className="px-4 py-3 text-xs font-medium">{b.statusBayar}</td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() =>
                          setPreviewState({
                            open: true,
                            title: `Bukti Transfer — ${lyn?.namaLayanan || 'Layanan'}`,
                            url: b.buktiTransferUrl,
                            name: b.buktiFileName,
                          })
                        }
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#0F5132] bg-emerald-50 hover:bg-emerald-100 rounded-md"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        Lihat Bukti
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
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

  // --- DATA SETORAN ---
  const handleAddSetoran = async (e: FormEvent) => {
    e.preventDefault();
    await api.post('/api/setoran', {
      mitraId: strMitraId,
      tanggal: strTanggal,
      nominal: Number(strNominal),
      metode: strMetode,
      status: strStatus,
      catatan: strCatatan,
      buktiTransferUrl: strBuktiUrl,
      buktiFileName: strBuktiName,
    });
    setStrNominal('');
    setStrCatatan('');
    setStrBuktiUrl('');
    setStrBuktiName('');
    await onRefresh();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-900">Data Setoran Mitra</h1>
        <p className="text-sm text-slate-600 mt-1">
          Catatan penyetoran dana termin ke mitra Saudi & vendor layanan.
        </p>
      </div>

      <form
        onSubmit={handleAddSetoran}
        className="bg-white border border-slate-200 rounded-xl p-5 space-y-4"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Mitra Tujuan</label>
            <select
              value={strMitraId}
              onChange={(e) => setStrMitraId(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
            >
              {data.mitra.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.namaMitra}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Nominal (Rp)</label>
            <input
              type="number"
              required
              min={1}
              value={strNominal}
              onChange={(e) => setStrNominal(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Tanggal</label>
            <input
              type="date"
              required
              value={strTanggal}
              onChange={(e) => setStrTanggal(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Status</label>
            <select
              value={strStatus}
              onChange={(e) => setStrStatus(e.target.value as typeof strStatus)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
            >
              <option value="Terverifikasi">Terverifikasi</option>
              <option value="Menunggu">Menunggu</option>
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-slate-700 mb-1">Metode</label>
            <input
              type="text"
              value={strMetode}
              onChange={(e) => setStrMetode(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-slate-700 mb-1">Catatan</label>
            <input
              type="text"
              value={strCatatan}
              onChange={(e) => setStrCatatan(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </div>
        </div>

        <FileUploadField
          label="Bukti Setoran (Opsional)"
          valueUrl={strBuktiUrl}
          valueName={strBuktiName}
          onUploaded={(res) => {
            setStrBuktiUrl(res.url);
            setStrBuktiName(res.fileName);
          }}
          onPreview={() =>
            setPreviewState({
              open: true,
              title: 'Bukti Setoran Mitra',
              url: strBuktiUrl,
              name: strBuktiName,
            })
          }
        />

        <div className="flex justify-end">
          <button
            type="submit"
            className="px-4 py-2 text-sm font-medium text-white bg-[#0F5132] hover:bg-[#0B462C] rounded-lg"
          >
            Catat Setoran
          </button>
        </div>
      </form>

      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600">
            <tr>
              <th className="text-left font-semibold px-4 py-3">Tanggal</th>
              <th className="text-left font-semibold px-4 py-3">Mitra</th>
              <th className="text-left font-semibold px-4 py-3">Metode</th>
              <th className="text-right font-semibold px-4 py-3">Nominal</th>
              <th className="text-left font-semibold px-4 py-3">Status</th>
              <th className="text-right font-semibold px-4 py-3">Bukti</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {data.setoran.map((s) => {
              const mtr = data.mitra.find((m) => m.id === s.mitraId);
              return (
                <tr key={s.id}>
                  <td className="px-4 py-3 text-xs tabular-nums">{formatDateId(s.tanggal)}</td>
                  <td className="px-4 py-3 font-medium text-slate-900">{mtr?.namaMitra || '-'}</td>
                  <td className="px-4 py-3 text-xs text-slate-600">{s.metode}</td>
                  <td className="px-4 py-3 text-right font-mono font-semibold text-[#0F5132] tabular-nums">
                    {formatRupiah(s.nominal)}
                  </td>
                  <td className="px-4 py-3 text-xs">{s.status}</td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() =>
                        setPreviewState({
                          open: true,
                          title: `Bukti Setoran — ${mtr?.namaMitra || ''}`,
                          url: s.buktiTransferUrl || '',
                          name: s.buktiFileName,
                        })
                      }
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#0F5132] bg-emerald-50 hover:bg-emerald-100 rounded-md"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      Lihat
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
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

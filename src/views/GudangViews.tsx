import { Eye, Plus, Trash2 } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { FilePreviewModal } from '../components/FilePreviewModal';
import { FileUploadField } from '../components/FileUploadField';
import { api } from '../lib/api';
import { formatDateId, formatRupiah } from '../lib/format';
import { CrmSnapshot } from '../types/crm';

interface GudangViewsProps {
  section:
    | 'gudang_produk'
    | 'gudang_opname'
    | 'gudang_pembelian'
    | 'gudang_pengeluaran'
    | 'gudang_supplier';
  data: CrmSnapshot;
  onRefresh: () => Promise<void>;
}

export function GudangViews({ section, data, onRefresh }: GudangViewsProps) {
  const [error, setError] = useState('');
  const [previewState, setPreviewState] = useState<{
    open: boolean;
    title: string;
    url: string;
    name?: string;
  }>({ open: false, title: '', url: '' });

  // Produk form
  const [prdKode, setPrdKode] = useState('');
  const [prdNama, setPrdNama] = useState('');
  const [prdKategori, setPrdKategori] = useState('Perlengkapan Ibadah');
  const [prdSatuan, setPrdSatuan] = useState('Pcs');
  const [prdStok, setPrdStok] = useState('0');
  const [prdMin, setPrdMin] = useState('20');
  const [prdHarga, setPrdHarga] = useState('150000');
  const [prdSupId, setPrdSupId] = useState(data.suppliers[0]?.id || '');

  // Opname form
  const [opnProdId, setOpnProdId] = useState(data.produk[0]?.id || '');
  const [opnFisik, setOpnFisik] = useState('');
  const [opnCatatan, setOpnCatatan] = useState('');

  // Pembelian Produk form
  const [pbpProdId, setPbpProdId] = useState(data.produk[0]?.id || '');
  const [pbpSupId, setPbpSupId] = useState(data.suppliers[0]?.id || '');
  const [pbpQty, setPbpQty] = useState('25');
  const [pbpHarga, setPbpHarga] = useState(String(data.produk[0]?.hargaBeli || 0));
  const [pbpTanggal, setPbpTanggal] = useState(new Date().toISOString().slice(0, 10));
  const [pbpCatatan, setPbpCatatan] = useState('');
  const [pbpBuktiUrl, setPbpBuktiUrl] = useState('');
  const [pbpBuktiName, setPbpBuktiName] = useState('');

  // Pengeluaran Produk form
  const [klrProdId, setKlrProdId] = useState(data.produk[0]?.id || '');
  const [klrKbrId, setKlrKbrId] = useState(data.keberangkatan[0]?.id || '');
  const [klrQty, setKlrQty] = useState('1');
  const [klrPenerima, setKlrPenerima] = useState('');
  const [klrCatatan, setKlrCatatan] = useState('');

  // Supplier form
  const [supNama, setSupNama] = useState('');
  const [supKategori, setSupKategori] = useState('Koper & Tas');
  const [supKontak, setSupKontak] = useState('');
  const [supTelp, setSupTelp] = useState('');
  const [supAlamat, setSupAlamat] = useState('');

  if (section === 'gudang_produk') {
    const handleAddProd = async (e: FormEvent) => {
      e.preventDefault();
      await api.post('/api/produk', {
        kodeProduk: prdKode,
        namaProduk: prdNama,
        kategori: prdKategori,
        satuan: prdSatuan,
        stok: Number(prdStok),
        stokMinimal: Number(prdMin),
        hargaBeli: Number(prdHarga),
        supplierId: prdSupId,
      });
      setPrdKode('');
      setPrdNama('');
      await onRefresh();
    };

    return (
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">
            Data Produk Perlengkapan Umroh
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Stok perlengkapan diperbarui otomatis setiap transaksi pembelian, pengeluaran, dan stock opname.
          </p>
        </div>

        <form
          onSubmit={handleAddProd}
          className="bg-white border border-slate-200 rounded-xl p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-end"
        >
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Kode Produk</label>
            <input
              type="text"
              value={prdKode}
              onChange={(e) => setPrdKode(e.target.value)}
              placeholder="GDG-001"
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono uppercase"
            />
          </div>
          <div className="lg:col-span-2">
            <label className="block text-xs font-medium text-slate-700 mb-1">Nama Produk *</label>
            <input
              type="text"
              required
              value={prdNama}
              onChange={(e) => setPrdNama(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Kategori</label>
            <input
              type="text"
              value={prdKategori}
              onChange={(e) => setPrdKategori(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Satuan</label>
            <input
              type="text"
              value={prdSatuan}
              onChange={(e) => setPrdSatuan(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Stok Awal</label>
            <input
              type="number"
              value={prdStok}
              onChange={(e) => setPrdStok(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Harga Beli (Rp)</label>
            <input
              type="number"
              value={prdHarga}
              onChange={(e) => setPrdHarga(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono"
            />
          </div>
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-[#0F5132] hover:bg-[#0B462C] rounded-lg"
          >
            <Plus className="w-4 h-4" />
            Tambah Produk
          </button>
        </form>

        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600">
              <tr>
                <th className="text-left font-semibold px-4 py-3">Kode</th>
                <th className="text-left font-semibold px-4 py-3">Nama Produk</th>
                <th className="text-left font-semibold px-4 py-3">Kategori</th>
                <th className="text-right font-semibold px-4 py-3">Harga Beli</th>
                <th className="text-right font-semibold px-4 py-3">Stok Tersedia</th>
                <th className="text-left font-semibold px-4 py-3">Status</th>
                <th className="text-right font-semibold px-4 py-3">Hapus</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {data.produk.map((p) => (
                <tr key={p.id}>
                  <td className="px-4 py-3 font-mono text-xs">{p.kodeProduk}</td>
                  <td className="px-4 py-3 font-medium text-slate-900">{p.namaProduk}</td>
                  <td className="px-4 py-3 text-xs text-slate-600">{p.kategori}</td>
                  <td className="px-4 py-3 text-right font-mono text-xs tabular-nums">
                    {formatRupiah(p.hargaBeli)}
                  </td>
                  <td className="px-4 py-3 text-right font-mono font-bold tabular-nums">
                    {p.stok} {p.satuan}
                  </td>
                  <td className="px-4 py-3 text-xs font-medium">
                    <span className={p.stok <= p.stokMinimal ? 'text-[#D97706]' : 'text-[#16A34A]'}>
                      {p.stok <= p.stokMinimal ? 'Stok Menipis' : 'Aman'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={async () => {
                        await api.delete(`/api/produk/${p.id}`);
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

  if (section === 'gudang_opname') {
    const selectedProd = data.produk.find((p) => p.id === opnProdId);
    const selisihPreview =
      opnFisik !== '' && selectedProd ? Number(opnFisik) - selectedProd.stok : 0;

    const handleOpname = async (e: FormEvent) => {
      e.preventDefault();
      await api.post('/api/stock-opname', {
        produkId: opnProdId,
        stokFisik: Number(opnFisik),
        catatan: opnCatatan,
      });
      setOpnFisik('');
      setOpnCatatan('');
      await onRefresh();
    };

    return (
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">Stock Opname Gudang</h1>
          <p className="text-sm text-slate-600 mt-1">
            Sesuaikan stok fisik gudang dengan stok sistem secara akurat dan tercatat.
          </p>
        </div>

        <form
          onSubmit={handleOpname}
          className="bg-white border border-slate-200 rounded-xl p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end"
        >
          <div className="lg:col-span-2">
            <label className="block text-xs font-medium text-slate-700 mb-1">Pilih Produk</label>
            <select
              value={opnProdId}
              onChange={(e) => setOpnProdId(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
            >
              {data.produk.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.namaProduk} (Sistem: {p.stok})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Stok Fisik Aktual
            </label>
            <input
              type="number"
              required
              min={0}
              value={opnFisik}
              onChange={(e) => setOpnFisik(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono"
            />
            {opnFisik !== '' && (
              <div className="text-[11px] text-slate-600 mt-1">
                Selisih:{' '}
                <strong className="font-mono">
                  {selisihPreview > 0 ? `+${selisihPreview}` : selisihPreview}
                </strong>
              </div>
            )}
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Catatan Audit</label>
            <input
              type="text"
              value={opnCatatan}
              onChange={(e) => setOpnCatatan(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2 text-sm font-medium text-white bg-[#0F5132] hover:bg-[#0B462C] rounded-lg"
          >
            Simpan Opname
          </button>
        </form>

        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600">
              <tr>
                <th className="text-left font-semibold px-4 py-3">Tanggal</th>
                <th className="text-left font-semibold px-4 py-3">Produk</th>
                <th className="text-right font-semibold px-4 py-3">Stok Sistem</th>
                <th className="text-right font-semibold px-4 py-3">Stok Fisik</th>
                <th className="text-right font-semibold px-4 py-3">Selisih</th>
                <th className="text-left font-semibold px-4 py-3">Catatan & Petugas</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {data.stockOpname.map((o) => {
                const prd = data.produk.find((p) => p.id === o.produkId);
                return (
                  <tr key={o.id}>
                    <td className="px-4 py-3 text-xs tabular-nums">{formatDateId(o.tanggal)}</td>
                    <td className="px-4 py-3 font-medium text-slate-900">
                      {prd?.namaProduk || '-'}
                    </td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums">{o.stokSistem}</td>
                    <td className="px-4 py-3 text-right font-mono font-semibold tabular-nums">
                      {o.stokFisik}
                    </td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums">
                      {o.selisih > 0 ? `+${o.selisih}` : o.selisih}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600">
                      {o.catatan} · {o.petugas}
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

  if (section === 'gudang_pembelian') {
    const handleBuyProd = async (e: FormEvent) => {
      e.preventDefault();
      setError('');
      if (!pbpBuktiUrl) {
        setError('Harap unggah bukti transfer pembelian produk.');
        return;
      }
      await api.post('/api/pembelian-produk', {
        produkId: pbpProdId,
        supplierId: pbpSupId,
        tanggal: pbpTanggal,
        qty: Number(pbpQty),
        hargaSatuan: Number(pbpHarga),
        buktiTransferUrl: pbpBuktiUrl,
        buktiFileName: pbpBuktiName,
        catatan: pbpCatatan,
      });
      setPbpBuktiUrl('');
      setPbpBuktiName('');
      setPbpCatatan('');
      await onRefresh();
    };

    return (
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">
            Pembelian Produk Gudang
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Catat restock barang dari supplier beserta bukti transfer pembayaran. Stok otomatis bertambah.
          </p>
        </div>

        {error && (
          <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
            {error}
          </div>
        )}

        <form
          onSubmit={handleBuyProd}
          className="bg-white border border-slate-200 rounded-xl p-5 space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Produk</label>
              <select
                value={pbpProdId}
                onChange={(e) => {
                  const id = e.target.value;
                  setPbpProdId(id);
                  const found = data.produk.find((p) => p.id === id);
                  if (found) setPbpHarga(String(found.hargaBeli));
                }}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
              >
                {data.produk.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.namaProduk}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Supplier</label>
              <select
                value={pbpSupId}
                onChange={(e) => setPbpSupId(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
              >
                {data.suppliers.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.namaSupplier}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Qty Masuk</label>
              <input
                type="number"
                required
                min={1}
                value={pbpQty}
                onChange={(e) => setPbpQty(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Harga Satuan (Rp)
              </label>
              <input
                type="number"
                required
                value={pbpHarga}
                onChange={(e) => setPbpHarga(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Tanggal</label>
              <input
                type="date"
                required
                value={pbpTanggal}
                onChange={(e) => setPbpTanggal(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
            <div className="sm:col-span-3">
              <label className="block text-xs font-medium text-slate-700 mb-1">Catatan</label>
              <input
                type="text"
                value={pbpCatatan}
                onChange={(e) => setPbpCatatan(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
          </div>

          <FileUploadField
            label="Input Bukti Transfer Pembelian Produk"
            required
            valueUrl={pbpBuktiUrl}
            valueName={pbpBuktiName}
            onUploaded={(res) => {
              setPbpBuktiUrl(res.url);
              setPbpBuktiName(res.fileName);
            }}
            onPreview={() =>
              setPreviewState({
                open: true,
                title: 'Bukti Transfer Pembelian Produk',
                url: pbpBuktiUrl,
                name: pbpBuktiName,
              })
            }
          />

          <div className="flex justify-end">
            <button
              type="submit"
              className="px-4 py-2 text-sm font-medium text-white bg-[#0F5132] hover:bg-[#0B462C] rounded-lg"
            >
              Simpan Pembelian & Tambah Stok
            </button>
          </div>
        </form>

        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600">
              <tr>
                <th className="text-left font-semibold px-4 py-3">Tanggal</th>
                <th className="text-left font-semibold px-4 py-3">Produk & Supplier</th>
                <th className="text-right font-semibold px-4 py-3">Qty</th>
                <th className="text-right font-semibold px-4 py-3">Total Harga</th>
                <th className="text-right font-semibold px-4 py-3">Bukti Transfer</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {data.pembelianProduk.map((p) => {
                const prd = data.produk.find((x) => x.id === p.produkId);
                const sup = data.suppliers.find((x) => x.id === p.supplierId);
                return (
                  <tr key={p.id}>
                    <td className="px-4 py-3 text-xs tabular-nums">{formatDateId(p.tanggal)}</td>
                    <td className="px-4 py-3">
                      <div className="font-medium text-slate-900">{prd?.namaProduk || '-'}</div>
                      <div className="text-xs text-slate-500">{sup?.namaSupplier || '-'}</div>
                    </td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums">+{p.qty}</td>
                    <td className="px-4 py-3 text-right font-mono font-semibold tabular-nums">
                      {formatRupiah(p.totalHarga)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() =>
                          setPreviewState({
                            open: true,
                            title: `Bukti Transfer — ${prd?.namaProduk || ''}`,
                            url: p.buktiTransferUrl,
                            name: p.buktiFileName,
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

  if (section === 'gudang_pengeluaran') {
    const handleIssue = async (e: FormEvent) => {
      e.preventDefault();
      setError('');
      try {
        await api.post('/api/pengeluaran-produk', {
          produkId: klrProdId,
          keberangkatanId: klrKbrId || undefined,
          qty: Number(klrQty),
          penerima: klrPenerima,
          catatan: klrCatatan,
        });
        setKlrPenerima('');
        setKlrCatatan('');
        await onRefresh();
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Gagal mencatat pengeluaran barang.');
      }
    };

    return (
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">
            Pengeluaran Produk Gudang
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Catat distribusi perlengkapan ke jamaah atau kloter keberangkatan. Stok otomatis berkurang.
          </p>
        </div>

        {error && (
          <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
            {error}
          </div>
        )}

        <form
          onSubmit={handleIssue}
          className="bg-white border border-slate-200 rounded-xl p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end"
        >
          <div className="lg:col-span-2">
            <label className="block text-xs font-medium text-slate-700 mb-1">Produk</label>
            <select
              value={klrProdId}
              onChange={(e) => setKlrProdId(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
            >
              {data.produk.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.namaProduk} (Stok: {p.stok})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Keberangkatan</label>
            <select
              value={klrKbrId}
              onChange={(e) => setKlrKbrId(e.target.value)}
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
            <label className="block text-xs font-medium text-slate-700 mb-1">Jumlah Keluar</label>
            <input
              type="number"
              required
              min={1}
              value={klrQty}
              onChange={(e) => setKlrQty(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Penerima *</label>
            <input
              type="text"
              required
              value={klrPenerima}
              onChange={(e) => setKlrPenerima(e.target.value)}
              placeholder="Nama Jamaah / PIC"
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </div>
          <div className="lg:col-span-4">
            <label className="block text-xs font-medium text-slate-700 mb-1">Catatan</label>
            <input
              type="text"
              value={klrCatatan}
              onChange={(e) => setKlrCatatan(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2 text-sm font-medium text-white bg-[#0F5132] hover:bg-[#0B462C] rounded-lg"
          >
            Catat Pengeluaran
          </button>
        </form>

        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600">
              <tr>
                <th className="text-left font-semibold px-4 py-3">Tanggal</th>
                <th className="text-left font-semibold px-4 py-3">Produk</th>
                <th className="text-right font-semibold px-4 py-3">Qty</th>
                <th className="text-left font-semibold px-4 py-3">Penerima</th>
                <th className="text-left font-semibold px-4 py-3">Catatan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {data.pengeluaranProduk.map((k) => {
                const prd = data.produk.find((x) => x.id === k.produkId);
                return (
                  <tr key={k.id}>
                    <td className="px-4 py-3 text-xs tabular-nums">{formatDateId(k.tanggal)}</td>
                    <td className="px-4 py-3 font-medium text-slate-900">
                      {prd?.namaProduk || '-'}
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-red-600 tabular-nums">
                      -{k.qty}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-800">{k.penerima}</td>
                    <td className="px-4 py-3 text-xs text-slate-600">{k.catatan}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  // --- DATA SUPPLIER ---
  const handleAddSup = async (e: FormEvent) => {
    e.preventDefault();
    await api.post('/api/suppliers', {
      namaSupplier: supNama,
      kategori: supKategori,
      kontak: supKontak,
      telepon: supTelp,
      alamat: supAlamat,
    });
    setSupNama('');
    setSupKontak('');
    setSupTelp('');
    setSupAlamat('');
    await onRefresh();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-900">Data Supplier Gudang</h1>
        <p className="text-sm text-slate-600 mt-1">
          Daftar pemasok koper, kain ihram, seragam batik, dan perlengkapan ibadah.
        </p>
      </div>

      <form
        onSubmit={handleAddSup}
        className="bg-white border border-slate-200 rounded-xl p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end"
      >
        <div className="lg:col-span-2">
          <label className="block text-xs font-medium text-slate-700 mb-1">Nama Supplier *</label>
          <input
            type="text"
            required
            value={supNama}
            onChange={(e) => setSupNama(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Kategori</label>
          <input
            type="text"
            value={supKategori}
            onChange={(e) => setSupKategori(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Nama Kontak</label>
          <input
            type="text"
            value={supKontak}
            onChange={(e) => setSupKontak(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Telepon</label>
          <input
            type="text"
            value={supTelp}
            onChange={(e) => setSupTelp(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
          />
        </div>
        <div className="lg:col-span-4">
          <label className="block text-xs font-medium text-slate-700 mb-1">Alamat</label>
          <input
            type="text"
            value={supAlamat}
            onChange={(e) => setSupAlamat(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
          />
        </div>
        <button
          type="submit"
          className="px-4 py-2 text-sm font-medium text-white bg-[#0F5132] hover:bg-[#0B462C] rounded-lg"
        >
          Tambah Supplier
        </button>
      </form>

      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600">
            <tr>
              <th className="text-left font-semibold px-4 py-3">Supplier</th>
              <th className="text-left font-semibold px-4 py-3">Kategori</th>
              <th className="text-left font-semibold px-4 py-3">Kontak</th>
              <th className="text-left font-semibold px-4 py-3">Alamat</th>
              <th className="text-right font-semibold px-4 py-3">Hapus</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {data.suppliers.map((s) => (
              <tr key={s.id}>
                <td className="px-4 py-3 font-medium text-slate-900">{s.namaSupplier}</td>
                <td className="px-4 py-3 text-xs text-slate-600">{s.kategori}</td>
                <td className="px-4 py-3 text-xs text-slate-700">
                  {s.kontak} · {s.telepon}
                </td>
                <td className="px-4 py-3 text-xs text-slate-600">{s.alamat}</td>
                <td className="px-4 py-3 text-right">
                  <button
                    type="button"
                    onClick={async () => {
                      await api.delete(`/api/suppliers/${s.id}`);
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

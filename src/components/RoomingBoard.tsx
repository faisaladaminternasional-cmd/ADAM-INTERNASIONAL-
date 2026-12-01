import { AlertTriangle, BedDouble, CheckCircle2, Plus, Printer, Trash2, Wand2 } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { api } from '../lib/api';
import { Jamaah, Kamar, Keberangkatan, TipeKamar } from '../types/crm';

interface RoomingBoardProps {
  keberangkatanList: Keberangkatan[];
  jamaahList: Jamaah[];
  kamarList: Kamar[];
  selectedKeberangkatanId: string;
  onSelectKeberangkatan: (id: string) => void;
  onRefresh: () => Promise<void>;
}

export function RoomingBoard({
  keberangkatanList,
  jamaahList,
  kamarList,
  selectedKeberangkatanId,
  onSelectKeberangkatan,
  onRefresh,
}: RoomingBoardProps) {
  const [nomorKamar, setNomorKamar] = useState('');
  const [tipeKamar, setTipeKamar] = useState<TipeKamar>('Quad');
  const [catatan, setCatatan] = useState('');
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');

  const filteredRooms = kamarList.filter((k) => k.keberangkatanId === selectedKeberangkatanId);
  const filteredJamaah = jamaahList.filter((j) => j.keberangkatanId === selectedKeberangkatanId);
  const unassignedJamaah = filteredJamaah.filter(
    (j) => !j.kamarId || !filteredRooms.some((r) => r.id === j.kamarId)
  );

  const handleCreateRoom = async (e: FormEvent) => {
    e.preventDefault();
    if (!selectedKeberangkatanId || !nomorKamar.trim()) return;
    setError('');
    setFeedback('');
    setBusy(true);
    try {
      await api.post('/api/kamar', {
        keberangkatanId: selectedKeberangkatanId,
        nomorKamar: nomorKamar.trim(),
        tipe: tipeKamar,
        catatan: catatan.trim(),
      });
      setNomorKamar('');
      setCatatan('');
      await onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal membuat kamar.');
    } finally {
      setBusy(false);
    }
  };

  const handleAutoAssign = async () => {
    if (!selectedKeberangkatanId) return;
    setError('');
    setFeedback('');
    setBusy(true);
    try {
      const res = await api.post<{ assignedCount: number; message: string }>(
        '/api/kamar/auto-assign',
        { keberangkatanId: selectedKeberangkatanId }
      );
      setFeedback(res.message);
      await onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal membagi kamar otomatis.');
    } finally {
      setBusy(false);
    }
  };

  const handleAssign = async (jamaahId: string, kamarId: string) => {
    setError('');
    setFeedback('');
    try {
      await api.post('/api/kamar/assign', {
        jamaahId,
        kamarId: kamarId || undefined,
      });
      await onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memindahkan jamaah.');
    }
  };

  const handleDeleteRoom = async (roomId: string) => {
    setError('');
    try {
      await api.delete(`/api/kamar/${roomId}`);
      await onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menghapus kamar.');
    }
  };

  return (
    <div className="space-y-5">
      <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-wrap items-center justify-between gap-4 no-print">
        <div className="flex flex-wrap items-center gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Pilih Jadwal Keberangkatan
            </label>
            <select
              value={selectedKeberangkatanId}
              onChange={(e) => onSelectKeberangkatan(e.target.value)}
              className="px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white min-w-[260px]"
            >
              {keberangkatanList.map((k) => (
                <option key={k.id} value={k.id}>
                  {k.namaKeberangkatan}
                </option>
              ))}
            </select>
          </div>
          <div className="text-xs text-slate-600 pt-4">
            Total Jamaah: <strong className="font-mono text-slate-900">{filteredJamaah.length}</strong> ·
            Sudah Sekamar:{' '}
            <strong className="font-mono text-[#16A34A]">
              {filteredJamaah.length - unassignedJamaah.length}
            </strong>{' '}
            · Belum Dapat Kamar:{' '}
            <strong
              className={`font-mono ${
                unassignedJamaah.length > 0 ? 'text-red-600' : 'text-[#16A34A]'
              }`}
            >
              {unassignedJamaah.length}
            </strong>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleAutoAssign}
            disabled={busy || !selectedKeberangkatanId}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-[#0F5132] hover:bg-[#0B462C] disabled:opacity-50 rounded-lg transition-colors whitespace-nowrap"
          >
            <Wand2 className="w-3.5 h-3.5" />
            Bagi Kamar Otomatis (Keluarga Sekamar)
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap"
          >
            <Printer className="w-3.5 h-3.5" />
            Cetak Rooming List
          </button>
        </div>
      </div>

      {feedback && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-medium text-[#0F5132] flex items-center gap-2 no-print">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{feedback}</span>
        </div>
      )}

      {error && (
        <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs font-medium text-red-700 no-print">
          {error}
        </div>
      )}

      {/* Peringatan Jamaah Belum Dapat Kamar */}
      {unassignedJamaah.length > 0 ? (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-5 space-y-3 no-print">
          <div className="flex items-center gap-2 text-amber-900 font-semibold text-sm">
            <AlertTriangle className="w-4 h-4 text-[#D97706] shrink-0" />
            <span>
              {unassignedJamaah.length} Jamaah Belum Mendapatkan Kamar (Pastikan Tidak Ada Yang Terlewat)
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {unassignedJamaah.map((j) => (
              <div
                key={j.id}
                className="bg-white border border-amber-200 rounded-lg p-3 flex flex-col gap-2"
              >
                <div>
                  <div className="text-sm font-semibold text-slate-900">{j.fullName}</div>
                  <div className="text-xs text-slate-500">
                    {j.jenisKelamin === 'L' ? 'Laki-laki' : 'Perempuan'} · {j.tipeKamar} ·{' '}
                    {j.relation}
                  </div>
                  <div className="text-[11px] text-slate-500">
                    Keluarga/Grup: <span className="font-medium text-slate-700">{j.keluargaId}</span>
                  </div>
                </div>
                <select
                  value=""
                  onChange={(e) => handleAssign(j.id, e.target.value)}
                  className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-md bg-white"
                >
                  <option value="">+ Tempatkan ke Kamar...</option>
                  {filteredRooms.map((r) => {
                    const occ = filteredJamaah.filter((x) => x.kamarId === r.id).length;
                    return (
                      <option key={r.id} value={r.id} disabled={occ >= r.kapasitas}>
                        {r.nomorKamar} ({r.tipe}: {occ}/{r.kapasitas})
                      </option>
                    );
                  })}
                </select>
              </div>
            ))}
          </div>
        </div>
      ) : (
        filteredJamaah.length > 0 && (
          <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3.5 text-xs font-medium text-[#0F5132] flex items-center gap-2 no-print">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>Seluruh {filteredJamaah.length} jamaah sudah mendapatkan kamar (0 terlewat).</span>
          </div>
        )
      )}

      {/* Tambah Kamar Manual */}
      <form
        onSubmit={handleCreateRoom}
        className="bg-white border border-slate-200 rounded-xl p-4 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end no-print"
      >
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Nomor / Label Kamar</label>
          <input
            type="text"
            required
            value={nomorKamar}
            onChange={(e) => setNomorKamar(e.target.value)}
            placeholder="Contoh: Q-102 (Keluarga)"
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Tipe & Kapasitas</label>
          <select
            value={tipeKamar}
            onChange={(e) => setTipeKamar(e.target.value as TipeKamar)}
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
          >
            <option value="Quad">Quad (4 Orang)</option>
            <option value="Triple">Triple (3 Orang)</option>
            <option value="Double">Double (2 Orang)</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Catatan</label>
          <input
            type="text"
            value={catatan}
            onChange={(e) => setCatatan(e.target.value)}
            placeholder="Keluarga / Akhwat / Ikhwan"
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
          />
        </div>
        <button
          type="submit"
          disabled={busy}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          Tambah Kamar
        </button>
      </form>

      {/* Daftar Kamar */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 print-only-container">
        {filteredRooms.map((room) => {
          const occupants = filteredJamaah.filter((j) => j.kamarId === room.id);
          return (
            <div
              key={room.id}
              className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col justify-between gap-3"
            >
              <div>
                <div className="flex items-start justify-between gap-2 pb-2.5 border-b border-slate-200">
                  <div>
                    <div className="flex items-center gap-1.5 font-display font-semibold text-sm text-slate-900">
                      <BedDouble className="w-4 h-4 text-[#0F5132]" />
                      <span>{room.nomorKamar}</span>
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5">
                      {room.tipe} · Terisi{' '}
                      <span className="font-mono font-semibold text-slate-900 tabular-nums">
                        {occupants.length}/{room.kapasitas}
                      </span>
                      {room.catatan ? ` · ${room.catatan}` : ''}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteRoom(room.id)}
                    className="p-1.5 text-slate-400 hover:text-red-600 rounded-md no-print"
                    title="Hapus kamar"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="mt-3 space-y-2">
                  {occupants.length === 0 ? (
                    <p className="text-xs text-slate-400 py-3 text-center">Kamar masih kosong</p>
                  ) : (
                    occupants.map((occ) => (
                      <div
                        key={occ.id}
                        className="flex items-center justify-between gap-2 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2"
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-slate-900 truncate">
                            {occ.fullName}
                          </div>
                          <div className="text-[11px] text-slate-500 truncate">
                            {occ.jenisKelamin === 'L' ? 'L' : 'P'} · {occ.relation} ·{' '}
                            <span className="font-mono">{occ.keluargaId}</span>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleAssign(occ.id, '')}
                          className="text-[11px] text-slate-500 hover:text-red-600 shrink-0 no-print"
                        >
                          Keluarkan
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

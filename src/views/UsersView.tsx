import { KeyRound, Plus, Trash2, UserCheck, UserX } from 'lucide-react';
import { FormEvent, useEffect, useState } from 'react';
import { api } from '../lib/api';
import { ROLE_LABELS } from '../lib/rbac';
import { Agen, UserAccount, UserRole } from '../types/crm';

interface UsersViewProps {
  currentUser: UserAccount;
  agens: Agen[];
}

export function UsersView({ currentUser, agens }: UsersViewProps) {
  const [users, setUsers] = useState<UserAccount[]>([]);
  const [loading, setLoading] = useState(true);
  const [username, setUsername] = useState('');
  const [namaLengkap, setNamaLengkap] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole>('travel');
  const [agenId, setAgenId] = useState(agens[0]?.id || '');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [resetUserId, setResetUserId] = useState<string | null>(null);
  const [resetPass, setResetPass] = useState('');

  const loadUsers = async () => {
    setLoading(true);
    try {
      const res = await api.get<{ users: UserAccount[] }>('/api/users');
      setUsers(res.users);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat daftar akun.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      await api.post('/api/users', {
        username,
        namaLengkap,
        password,
        role,
        agenId: role === 'agen' ? agenId : undefined,
      });
      setUsername('');
      setNamaLengkap('');
      setPassword('');
      setSuccess('Akun divisi / agen berhasil dibuat.');
      await loadUsers();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal membuat akun.');
    }
  };

  const handleToggleActive = async (u: UserAccount) => {
    setError('');
    try {
      await api.patch(`/api/users/${u.id}`, { aktif: !u.aktif });
      await loadUsers();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memperbarui status akun.');
    }
  };

  const handleResetPassword = async (e: FormEvent) => {
    e.preventDefault();
    if (!resetUserId || resetPass.length < 6) return;
    setError('');
    try {
      await api.patch(`/api/users/${resetUserId}`, { password: resetPass });
      setResetUserId(null);
      setResetPass('');
      setSuccess('Password berhasil diperbarui.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memperbarui password.');
    }
  };

  const handleDelete = async (u: UserAccount) => {
    setError('');
    try {
      await api.delete(`/api/users/${u.id}`);
      await loadUsers();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menghapus akun.');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-900">
          Manajemen Akun Divisi & Agen
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Buat username dan password terpisah untuk setiap divisi serta masing-masing agen. Setiap akun hanya dapat melihat fitur sesuai divisinya.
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

      {/* Form Buat Akun */}
      <form
        onSubmit={handleCreate}
        className="bg-white border border-slate-200 rounded-xl p-5 space-y-4"
      >
        <h2 className="font-display font-semibold text-base text-slate-900">
          Buat Akun Baru (Divisi / Agen)
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Username Login</label>
            <input
              type="text"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="cth: travel_keuangan"
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Nama Pengguna</label>
            <input
              type="text"
              required
              value={namaLengkap}
              onChange={(e) => setNamaLengkap(e.target.value)}
              placeholder="Nama Staf / Agen"
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Password</label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Min. 6 karakter"
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Divisi / Hak Akses</label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as UserRole)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
            >
              {(Object.keys(ROLE_LABELS) as UserRole[]).map((r) => (
                <option key={r} value={r}>
                  {ROLE_LABELS[r]}
                </option>
              ))}
            </select>
          </div>

          {role === 'agen' ? (
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Profil Agen</label>
              <select
                required
                value={agenId}
                onChange={(e) => setAgenId(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
              >
                <option value="">-- Pilih Agen --</option>
                {agens.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.kodeAgen} · {a.nama}
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <div className="flex items-end">
              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-[#0F5132] hover:bg-[#0B462C] rounded-lg transition-colors whitespace-nowrap"
              >
                <Plus className="w-4 h-4" />
                Buat Akun
              </button>
            </div>
          )}
        </div>

        {role === 'agen' && (
          <div className="flex justify-end">
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-[#0F5132] hover:bg-[#0B462C] rounded-lg transition-colors whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              Buat Akun Agen
            </button>
          </div>
        )}
      </form>

      {/* Tabel Daftar Akun */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200">
          <h2 className="font-display font-semibold text-base text-slate-900">
            Daftar Akun Terdaftar
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600">
              <tr>
                <th className="text-left font-semibold px-5 py-3">Username</th>
                <th className="text-left font-semibold px-5 py-3">Nama Pengguna</th>
                <th className="text-left font-semibold px-5 py-3">Divisi / Role</th>
                <th className="text-left font-semibold px-5 py-3">Status</th>
                <th className="text-right font-semibold px-5 py-3">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-5 py-6 text-center text-xs text-slate-500">
                    Memuat data akun...
                  </td>
                </tr>
              ) : (
                users.map((u) => {
                  const linkedAgen = u.agenId ? agens.find((a) => a.id === u.agenId) : undefined;
                  return (
                    <tr key={u.id} className="hover:bg-slate-50/80">
                      <td className="px-5 py-3 font-mono text-xs font-semibold text-slate-900">
                        {u.username}
                      </td>
                      <td className="px-5 py-3 text-slate-900">{u.namaLengkap}</td>
                      <td className="px-5 py-3 text-xs text-slate-700">
                        <div>{ROLE_LABELS[u.role]}</div>
                        {linkedAgen && (
                          <div className="text-[11px] text-[#0F5132]">{linkedAgen.nama}</div>
                        )}
                      </td>
                      <td className="px-5 py-3 text-xs font-medium">
                        <span className={u.aktif ? 'text-[#16A34A]' : 'text-red-600'}>
                          {u.aktif ? 'Aktif' : 'Nonaktif'}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setResetUserId(u.id);
                              setResetPass('');
                            }}
                            className="p-1.5 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-md"
                            title="Ganti Password"
                          >
                            <KeyRound className="w-3.5 h-3.5" />
                          </button>
                          {u.id !== currentUser.id && (
                            <>
                              <button
                                type="button"
                                onClick={() => handleToggleActive(u)}
                                className="p-1.5 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-md"
                                title={u.aktif ? 'Nonaktifkan' : 'Aktifkan'}
                              >
                                {u.aktif ? (
                                  <UserX className="w-3.5 h-3.5 text-amber-600" />
                                ) : (
                                  <UserCheck className="w-3.5 h-3.5 text-[#16A34A]" />
                                )}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDelete(u)}
                                className="p-1.5 text-slate-600 hover:text-red-600 hover:bg-red-50 rounded-md"
                                title="Hapus Akun"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Reset Password */}
      {resetUserId && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <form
            onSubmit={handleResetPassword}
            className="bg-white border border-slate-200 rounded-xl w-full max-w-sm p-5 space-y-4 shadow-xl"
          >
            <h3 className="font-display font-semibold text-base text-slate-900">
              Ubah Password Akun
            </h3>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Password Baru (min. 6 karakter)
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={resetPass}
                onChange={(e) => setResetPass(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setResetUserId(null)}
                className="px-3.5 py-2 text-xs font-medium text-slate-700 bg-slate-100 rounded-lg"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-medium text-white bg-[#0F5132] rounded-lg"
              >
                Simpan Password
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

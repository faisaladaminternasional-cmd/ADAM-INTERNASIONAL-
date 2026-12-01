import { FormEvent, useState } from 'react';
import { Lock, ShieldCheck, User } from 'lucide-react';
import { api, setAuthToken } from '../lib/api';
import { UserAccount } from '../types/crm';
import { BrandLogo } from './BrandLogo';

interface AuthScreenProps {
  needsSetup: boolean;
  onAuthenticated: (user: UserAccount) => void;
}

export function AuthScreen({ needsSetup, onAuthenticated }: AuthScreenProps) {
  const [username, setUsername] = useState(needsSetup ? 'pimpinan' : '');
  const [namaLengkap, setNamaLengkap] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    if (needsSetup) {
      if (password !== confirmPassword) {
        setError('Konfirmasi password tidak cocok.');
        return;
      }
      setLoading(true);
      try {
        const res = await api.post<{ token: string; user: UserAccount }>('/api/auth/setup', {
          username,
          namaLengkap,
          password,
        });
        setAuthToken(res.token);
        onAuthenticated(res.user);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Gagal membuat akun Pimpinan.');
      } finally {
        setLoading(false);
      }
      return;
    }

    setLoading(true);
    try {
      const res = await api.post<{ token: string; user: UserAccount }>('/api/auth/login', {
        username,
        password,
      });
      setAuthToken(res.token);
      onAuthenticated(res.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal login.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
        <div className="islamic-pattern-surface px-7 pt-7 pb-5 border-b border-slate-200 text-center">
          <BrandLogo className="mb-4" />
          <h1 className="font-display text-xl font-bold text-slate-900">
            {needsSetup
              ? 'Aktivasi Akun Pimpinan Utama'
              : 'Masuk ADAM INTERNASIONAL'}
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            {needsSetup
              ? 'Buat akun Pimpinan terlebih dahulu untuk mengelola seluruh divisi, agen, dan operasional sistem.'
              : 'Silakan masuk menggunakan username dan password divisi atau akun agen Anda.'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="p-7 space-y-4">
          {error && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs font-medium text-red-700">
              {error}
            </div>
          )}

          {needsSetup && (
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Nama Lengkap Pimpinan
              </label>
              <input
                type="text"
                required
                value={namaLengkap}
                onChange={(e) => setNamaLengkap(e.target.value)}
                placeholder="Contoh: H. Faisal Adam"
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F5132]/20 focus:border-[#0F5132]"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">
              Username
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder={needsSetup ? 'pimpinan' : 'Masukkan username divisi / agen'}
                className="w-full pl-10 pr-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F5132]/20 focus:border-[#0F5132]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                minLength={needsSetup ? 6 : 1}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimal 6 karakter"
                className="w-full pl-10 pr-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F5132]/20 focus:border-[#0F5132]"
              />
            </div>
          </div>

          {needsSetup && (
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Konfirmasi Password
              </label>
              <div className="relative">
                <ShieldCheck className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Ulangi password"
                  className="w-full pl-10 pr-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F5132]/20 focus:border-[#0F5132]"
                />
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 px-4 bg-[#0F5132] hover:bg-[#0B462C] disabled:opacity-60 text-white font-medium text-sm rounded-lg transition-colors whitespace-nowrap"
          >
            {loading
              ? 'Memproses...'
              : needsSetup
                ? 'Aktifkan Akun Pimpinan & Masuk'
                : 'Masuk ke Sistem'}
          </button>

          {!needsSetup && (
            <p className="text-xs text-slate-500 text-center pt-2">
              Akses fitur menyesuaikan hak divisi atau akun agen yang dibuat oleh Pimpinan.
            </p>
          )}
        </form>
      </div>
    </div>
  );
}

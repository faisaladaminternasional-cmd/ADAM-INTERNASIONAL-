import { Menu, RefreshCw } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { AuthScreen } from './components/AuthScreen';
import { Sidebar } from './components/Sidebar';
import { api, setAuthToken } from './lib/api';
import {
  canRoleAccessSection,
  getDefaultSectionForRole,
  NAV_GROUPS,
  NavSectionId,
  ROLE_LABELS,
} from './lib/rbac';
import { CrmSnapshot, UserAccount } from './types/crm';
import { DashboardView } from './views/DashboardView';
import { GudangViews } from './views/GudangViews';
import { LayananViews } from './views/LayananViews';
import { ManifestViews } from './views/ManifestViews';
import { OperasionalViews } from './views/OperasionalViews';
import { SuratViews } from './views/SuratViews';
import { TravelViews } from './views/TravelViews';
import { UsersView } from './views/UsersView';

export default function App() {
  const [authStatusLoading, setAuthStatusLoading] = useState(true);
  const [needsSetup, setNeedsSetup] = useState(false);
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(null);
  const [activeSection, setActiveSection] = useState<NavSectionId>('dashboard');
  const [snapshot, setSnapshot] = useState<CrmSnapshot | null>(null);
  const [loadingData, setLoadingData] = useState(false);
  const [dataError, setDataError] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    api
      .get<{ needsSetup: boolean; envAdminConfigured: boolean }>('/api/auth/status')
      .then((res) => {
        setNeedsSetup(res.needsSetup);
      })
      .catch(() => {
        setNeedsSetup(false);
      })
      .finally(() => {
        setAuthStatusLoading(false);
      });
  }, []);

  const fetchSnapshot = useCallback(async () => {
    setLoadingData(true);
    setDataError('');
    try {
      const data = await api.get<CrmSnapshot>('/api/crm/snapshot');
      setSnapshot(data);
    } catch (err) {
      setDataError(err instanceof Error ? err.message : 'Gagal memuat data CRM.');
    } finally {
      setLoadingData(false);
    }
  }, []);

  const handleAuthenticated = async (user: UserAccount) => {
    setNeedsSetup(false);
    setCurrentUser(user);
    setActiveSection(getDefaultSectionForRole(user.role));
    await fetchSnapshot();
  };

  const handleLogout = () => {
    setAuthToken(null);
    setCurrentUser(null);
    setSnapshot(null);
  };

  if (authStatusLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <div className="text-sm font-medium text-slate-600">
          Menyiapkan ADAM INTERNASIONAL...
        </div>
      </div>
    );
  }

  if (!currentUser) {
    return <AuthScreen needsSetup={needsSetup} onAuthenticated={handleAuthenticated} />;
  }

  const effectiveSection = canRoleAccessSection(currentUser.role, activeSection)
    ? activeSection
    : getDefaultSectionForRole(currentUser.role);

  const currentBreadcrumb = (() => {
    for (const g of NAV_GROUPS) {
      const item = g.items.find((i) => i.id === effectiveSection);
      if (item) return `${g.label} / ${item.label}`;
    }
    return 'ADAM INTERNASIONAL — Integrated Travel Management';
  })();

  return (
    <div className="min-h-screen flex">
      <Sidebar
        user={currentUser}
        activeSection={effectiveSection}
        onSelect={setActiveSection}
        onLogout={handleLogout}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar */}
        <header className="bg-white/95 backdrop-blur-xs border-b border-slate-200 px-5 py-3.5 flex items-center justify-between gap-4 sticky top-0 z-30 no-print">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 text-slate-700 hover:bg-slate-100 rounded-lg"
              aria-label="Buka menu navigasi"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="text-xs font-medium text-slate-600 truncate">
              {currentBreadcrumb}
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <span className="hidden sm:inline text-xs text-slate-500 whitespace-nowrap">
              {ROLE_LABELS[currentUser.role]}
            </span>
            <button
              type="button"
              onClick={fetchSnapshot}
              disabled={loadingData}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loadingData ? 'animate-spin' : ''}`} />
              Muat Ulang
            </button>
          </div>
        </header>

        {/* Main Viewport */}
        <main className="flex-1 p-5 lg:p-8 max-w-[1360px] w-full mx-auto">
          {dataError && (
            <div className="mb-4 p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs font-medium text-red-700 no-print">
              {dataError}
            </div>
          )}

          {!snapshot ? (
            <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-sm text-slate-500">
              Memuat data sistem...
            </div>
          ) : (
            <>
              {effectiveSection === 'dashboard' && (
                <DashboardView data={snapshot} onNavigate={setActiveSection} />
              )}

              {effectiveSection === 'admin_akun' && (
                <UsersView currentUser={currentUser} agens={snapshot.agens} />
              )}

              {(effectiveSection === 'travel_pendaftaran' ||
                effectiveSection === 'travel_jamaah' ||
                effectiveSection === 'travel_dokumen' ||
                effectiveSection === 'travel_agen') && (
                <TravelViews
                  section={effectiveSection}
                  data={snapshot}
                  currentUser={currentUser}
                  onRefresh={fetchSnapshot}
                  onNavigateToJamaah={() => setActiveSection('travel_jamaah')}
                />
              )}

              {(effectiveSection === 'ops_paket' ||
                effectiveSection === 'ops_keberangkatan' ||
                effectiveSection === 'ops_maskapai' ||
                effectiveSection === 'ops_hotel' ||
                effectiveSection === 'ops_laporan') && (
                <OperasionalViews
                  section={effectiveSection}
                  data={snapshot}
                  currentUser={currentUser}
                  onRefresh={fetchSnapshot}
                />
              )}

              {(effectiveSection === 'surat_paspor' ||
                effectiveSection === 'surat_cuti' ||
                effectiveSection === 'surat_tour_leader') && (
                <SuratViews
                  key={effectiveSection}
                  section={effectiveSection}
                  data={snapshot}
                  onRefresh={fetchSnapshot}
                />
              )}

              {(effectiveSection === 'manifest_data' || effectiveSection === 'manifest_rekap') && (
                <ManifestViews section={effectiveSection} data={snapshot} />
              )}

              {(effectiveSection === 'layanan_mitra' ||
                effectiveSection === 'layanan_data' ||
                effectiveSection === 'layanan_pembelian' ||
                effectiveSection === 'layanan_setoran') && (
                <LayananViews
                  section={effectiveSection}
                  data={snapshot}
                  onRefresh={fetchSnapshot}
                />
              )}

              {(effectiveSection === 'gudang_produk' ||
                effectiveSection === 'gudang_opname' ||
                effectiveSection === 'gudang_pembelian' ||
                effectiveSection === 'gudang_pengeluaran' ||
                effectiveSection === 'gudang_supplier') && (
                <GudangViews
                  section={effectiveSection}
                  data={snapshot}
                  onRefresh={fetchSnapshot}
                />
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}

import {
  BookOpen,
  Building2,
  ClipboardCheck,
  FileCheck2,
  FileText,
  Handshake,
  LayoutDashboard,
  LogOut,
  Package,
  Plane,
  Receipt,
  Shield,
  ShoppingBag,
  Truck,
  UserCheck,
  UserPlus,
  Users,
  Wallet,
  Warehouse,
  X,
} from 'lucide-react';
import { ReactNode } from 'react';
import { NAV_GROUPS, NavSectionId, ROLE_LABELS } from '../lib/rbac';
import { UserAccount } from '../types/crm';
import { BrandLogo } from './BrandLogo';

interface SidebarProps {
  user: UserAccount;
  activeSection: NavSectionId;
  onSelect: (id: NavSectionId) => void;
  onLogout: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const ITEM_ICONS: Record<NavSectionId, ReactNode> = {
  dashboard: <LayoutDashboard className="w-4 h-4 shrink-0" />,
  admin_akun: <Shield className="w-4 h-4 shrink-0" />,
  travel_pendaftaran: <UserPlus className="w-4 h-4 shrink-0" />,
  travel_jamaah: <Users className="w-4 h-4 shrink-0" />,
  travel_dokumen: <FileCheck2 className="w-4 h-4 shrink-0" />,
  travel_agen: <UserCheck className="w-4 h-4 shrink-0" />,
  ops_paket: <BookOpen className="w-4 h-4 shrink-0" />,
  ops_keberangkatan: <Plane className="w-4 h-4 shrink-0" />,
  ops_maskapai: <Plane className="w-4 h-4 shrink-0" />,
  ops_hotel: <Building2 className="w-4 h-4 shrink-0" />,
  ops_laporan: <Receipt className="w-4 h-4 shrink-0" />,
  surat_paspor: <FileText className="w-4 h-4 shrink-0" />,
  surat_cuti: <FileText className="w-4 h-4 shrink-0" />,
  surat_tour_leader: <FileText className="w-4 h-4 shrink-0" />,
  manifest_data: <ClipboardCheck className="w-4 h-4 shrink-0" />,
  manifest_rekap: <Users className="w-4 h-4 shrink-0" />,
  layanan_mitra: <Handshake className="w-4 h-4 shrink-0" />,
  layanan_data: <Package className="w-4 h-4 shrink-0" />,
  layanan_pembelian: <ShoppingBag className="w-4 h-4 shrink-0" />,
  layanan_setoran: <Wallet className="w-4 h-4 shrink-0" />,
  gudang_produk: <Warehouse className="w-4 h-4 shrink-0" />,
  gudang_opname: <ClipboardCheck className="w-4 h-4 shrink-0" />,
  gudang_pembelian: <ShoppingBag className="w-4 h-4 shrink-0" />,
  gudang_pengeluaran: <Truck className="w-4 h-4 shrink-0" />,
  gudang_supplier: <Building2 className="w-4 h-4 shrink-0" />,
};

export function Sidebar({
  user,
  activeSection,
  onSelect,
  onLogout,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const visibleGroups = NAV_GROUPS.map((g) => ({
    ...g,
    items: g.items.filter((item) => item.allowedRoles.includes(user.role)),
  })).filter((g) => g.items.length > 0);

  const sidebarBody = (
    <div className="flex flex-col h-full bg-white border-r border-slate-200 w-[268px]">
      <div className="relative px-4 py-4 border-b border-slate-200 flex items-center justify-center">
        <BrandLogo />
        <button
          type="button"
          onClick={onCloseMobile}
          className="lg:hidden absolute right-3 top-3 p-1.5 text-slate-500 hover:text-slate-900 rounded-lg"
          aria-label="Tutup menu"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
        {visibleGroups.map((group) => (
          <div key={group.id}>
            <div className="px-2.5 mb-1.5">
              <div className="text-xs font-semibold text-slate-900">{group.label}</div>
              <div className="text-[11px] text-slate-500">{group.subtitle}</div>
            </div>
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const active = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onSelect(item.id);
                      onCloseMobile();
                    }}
                    className={`w-full flex items-center gap-2.5 px-2.5 py-2 text-[13px] rounded-lg transition-colors text-left ${
                      active
                        ? 'bg-[#0F5132] text-white font-medium'
                        : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                    }`}
                  >
                    {ITEM_ICONS[item.id]}
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <div className="p-3.5 border-t border-slate-200 bg-slate-50/70">
        <div className="mb-2.5 px-1">
          <div className="text-xs font-semibold text-slate-900 truncate">{user.namaLengkap}</div>
          <div className="text-[11px] text-slate-500 truncate">{ROLE_LABELS[user.role]}</div>
        </div>
        <button
          type="button"
          onClick={onLogout}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-100 rounded-lg transition-colors"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Keluar</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block shrink-0 no-print">{sidebarBody}</aside>
      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex no-print">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 h-full">{sidebarBody}</div>
        </div>
      )}
    </>
  );
}

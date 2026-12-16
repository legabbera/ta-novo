'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Bot,
  CreditCard,
  LayoutDashboard,
  LogOut,
  Users,
  Wrench,
  Globe,
} from 'lucide-react';
import { ThemeToggle } from '@/components/ui/theme-toggle';
import { useTaNovo } from '@/components/providers';
import { TimeFilter } from '@/types/tanovo';

const NAV_ITEMS = [
  { href: '/dashboard', label: 'Pátio & KPIs', icon: LayoutDashboard },
  { href: '/servicos', label: 'Serviços & Estoque', icon: Wrench },
  { href: '/pagamentos', label: 'Pagamentos', icon: CreditCard },
  { href: '/crm', label: 'CRM & Fidelidade', icon: Users },
  { href: '/whatsapp-ia', label: 'WhatsApp', icon: Bot },
];

const FILTERS: TimeFilter[] = ['Hoje', 'Semana', 'Mês', 'Ano'];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { timeFilter, setTimeFilter, aiEnabled } = useTaNovo();

  return (
    <div className="flex min-h-screen bg-canvas text-text-primary">
      {/* Sidebar Desktop */}
      <aside className="hidden w-64 shrink-0 flex-col justify-between border-r border-subtle bg-surface p-5 lg:flex">
        <div>
          <Link href="/dashboard" className="flex items-center pb-6">
            <img
              src="/logo-cor.png"
              alt="Lava a Jato Tá Novo"
              className="block h-10 w-auto object-contain dark:hidden"
            />
            <img
              src="/logo-branca.png"
              alt="Lava a Jato Tá Novo"
              className="hidden h-10 w-auto object-contain dark:block"
            />
          </Link>

          <nav className="space-y-1.5">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-bold transition ${
                    active
                      ? 'bg-accent-primary text-white shadow-md shadow-accent-primary/20'
                      : 'text-text-muted hover:bg-subtle/60 hover:text-text-primary'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.label}</span>
                  {item.href === '/whatsapp-ia' && (
                    <span
                      className={`ml-auto h-2 w-2 rounded-full ${
                        aiEnabled ? 'bg-emerald-400' : 'bg-amber-400'
                      }`}
                    />
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="space-y-2 border-t border-subtle pt-4">
          <Link
            href="/"
            className="flex items-center gap-2.5 rounded-xl px-3.5 py-2 text-xs font-bold text-text-muted transition hover:bg-subtle/60 hover:text-text-primary"
          >
            <Globe className="h-4 w-4" /> Ver Landing Page
          </Link>
          <Link
            href="/login"
            className="flex items-center gap-2.5 rounded-xl px-3.5 py-2 text-xs font-bold text-red-500 transition hover:bg-red-500/10"
          >
            <LogOut className="h-4 w-4" /> Sair do Painel
          </Link>
        </div>
      </aside>

      {/* Área Principal */}
      <div className="flex min-w-0 flex-1 flex-col pb-20 lg:pb-0">
        {/* Top Header */}
        <header className="sticky top-0 z-30 flex flex-wrap items-center justify-between gap-3 border-b border-subtle bg-surface/90 px-4 py-3 backdrop-blur-md sm:px-6">
          <div className="flex items-center lg:hidden">
            <img
              src="/logo-cor.png"
              alt="Lava a Jato Tá Novo"
              className="block h-8 w-auto object-contain dark:hidden"
            />
            <img
              src="/logo-branca.png"
              alt="Lava a Jato Tá Novo"
              className="hidden h-8 w-auto object-contain dark:block"
            />
          </div>

          {/* Filtro Temporal Global */}
          <div className="inline-flex rounded-xl border border-subtle bg-canvas p-1">
            {FILTERS.map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setTimeFilter(f)}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                  timeFilter === f
                    ? 'bg-accent-primary text-white shadow-sm'
                    : 'text-text-muted hover:text-text-primary'
                }`}
              >
                {f}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2.5">
            <span className="hidden items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-bold text-emerald-700 dark:text-emerald-300 sm:inline-flex">
              <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
              WhatsApp {aiEnabled ? 'Ativo' : 'Pausado'}
            </span>
            <ThemeToggle />
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1600px] flex-1 p-4 sm:p-6">{children}</main>
      </div>

      {/* Bottom Navigation Mobile */}
      <nav className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-subtle bg-surface py-2 lg:hidden">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center gap-1 text-[10px] font-bold ${
                active ? 'text-accent-primary' : 'text-text-muted'
              }`}
            >
              <Icon className="h-5 w-5" />
              <span>{item.label.split(' ')[0]}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}

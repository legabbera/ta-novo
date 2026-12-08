'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Bot,
  Car,
  Clock,
  Droplets,
  MapPin,
  MessageCircle,
  ShieldCheck,
  Sparkles,
  ArrowRight,
} from 'lucide-react';
import { ThemeToggle } from '@/components/ui/theme-toggle';
import { LoyaltyCard } from '@/components/loyalty/loyalty-card';
import { SERVICE_CATALOG, formatBRL } from '@/lib/mock-data';
import { VehicleClass } from '@/types/tanovo';

const CLASSES: { id: VehicleClass; label: string }[] = [
  { id: 'Hatch', label: 'Hatch' },
  { id: 'Sedan', label: 'Sedan' },
  { id: 'SUV', label: 'SUV' },
  { id: 'Pickup', label: 'Caminhonete / Utilitário' },
];

export default function LandingPage() {
  const [selectedClass, setSelectedClass] = useState<VehicleClass>('SUV');
  const [demoStamps, setDemoStamps] = useState(7);

  const handleSmoothScroll = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    const target = document.getElementById(id);
    if (!target) return;
    const headerOffset = 80;
    const targetY = target.getBoundingClientRect().top + window.scrollY - headerOffset;
    const startY = window.scrollY;
    const distance = targetY - startY;
    const duration = 680;
    let startTime: number | null = null;

    const easeInOutCubic = (t: number) =>
      t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

    const step = (timestamp: number) => {
      if (startTime === null) startTime = timestamp;
      const elapsed = timestamp - startTime;
      const progress = Math.min(elapsed / duration, 1);
      window.scrollTo(0, startY + distance * easeInOutCubic(progress));
      if (progress < 1) requestAnimationFrame(step);
    };

    requestAnimationFrame(step);
  };

  const featuredServices = SERVICE_CATALOG.filter((s) =>
    ['srv-externa', 'srv-aspiracao', 'srv-completa', 'srv-vitrificacao'].includes(s.id)
  );

  return (
    <div className="min-h-screen bg-canvas text-text-primary">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-subtle bg-surface/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent-primary text-white shadow-md">
              <Droplets className="h-5 w-5" />
            </div>
            <div>
              <div className="font-display text-lg font-extrabold leading-none tracking-tight">
                Tá Novo
              </div>
              <div className="text-[11px] font-medium text-text-muted">
                Estética Automotiva
              </div>
            </div>
          </div>

          <nav className="hidden items-center gap-6 text-sm font-semibold text-text-muted md:flex">
            <a
              href="#servicos"
              onClick={(e) => handleSmoothScroll(e, 'servicos')}
              className="transition hover:text-accent-primary"
            >
              Serviços & Preços
            </a>
            <a
              href="#fidelidade"
              onClick={(e) => handleSmoothScroll(e, 'fidelidade')}
              className="transition hover:text-accent-primary"
            >
              Clube Tá Novo
            </a>
            <a
              href="#localizacao"
              onClick={(e) => handleSmoothScroll(e, 'localizacao')}
              className="transition hover:text-accent-primary"
            >
              Localização
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <ThemeToggle />
            <Link
              href="/login"
              className="rounded-xl border border-subtle bg-surface px-4 py-2 text-xs font-bold text-text-primary transition hover:border-accent-primary hover:text-accent-primary sm:text-sm"
            >
              Acessar Sistema / Demo
            </Link>
          </div>
        </div>
      </header>

      {/* 1. HERO SECTION (Split Assimétrico) */}
      <section className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:py-20">
        <div className="lg:col-span-7">
          <div className="inline-flex items-center gap-2 rounded-full border border-accent-secondary/40 bg-surface px-3.5 py-1.5 text-xs font-bold text-accent-primary shadow-sm">
            <Bot className="h-4 w-4" />
            Agendamento Inteligente via WhatsApp IA &bull; Sem Filas
          </div>

          <h1 className="mt-5 font-display text-4xl font-extrabold leading-[1.1] tracking-tight text-text-primary sm:text-5xl">
            Seu carro com brilho de concessionária.{' '}
            <span className="text-accent-primary">
              Sem filas, com agendamento inteligente.
            </span>
          </h1>

          <p className="mt-5 max-w-2xl text-base leading-relaxed text-text-muted sm:text-lg">
            Atendimento instantâneo pelo WhatsApp com IA e cuidado sob medida para o seu
            veículo — incluindo preferências gravadas no perfil, como{' '}
            <strong className="text-text-primary">acabamento fosco sem silicone</strong> no
            painel e acompanhamento em tempo real.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3.5">
            <a
              href="https://wa.me/5521999990000?text=Ol%C3%A1!%20Quero%20agendar%20uma%20lavagem%20no%20Lava%20a%20Jato%20T%C3%A1%20Novo!"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl bg-accent-primary px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-accent-primary/25 transition hover:opacity-95"
            >
              <MessageCircle className="h-4 w-4" />
              Agendar pelo WhatsApp
            </a>
            <Link
              href="/login"
              className="inline-flex items-center gap-2 rounded-xl border border-subtle bg-surface px-6 py-3.5 text-sm font-bold text-text-primary transition hover:border-accent-primary hover:text-accent-primary"
            >
              Acessar Sistema / Demo
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        {/* Visual: Card Flutuante simulando status ao vivo do box */}
        <div className="lg:col-span-5">
          <div className="relative rounded-3xl border border-accent-secondary/40 bg-surface p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-2 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
                Box 02 &bull; Ao Vivo
              </span>
              <span className="font-data text-xs font-bold text-text-muted">XYZ-1B90</span>
            </div>

            <div className="mt-5 flex items-center gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-accent-primary/15 text-accent-primary">
                <Car className="h-7 w-7" />
              </div>
              <div>
                <h3 className="font-display text-lg font-extrabold">Honda Civic</h3>
                <p className="text-xs font-medium text-text-muted">
                  Lavagem Completa &bull; Estação de Acabamento
                </p>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              <span className="inline-flex items-center gap-1 rounded-lg border border-red-500/40 bg-red-500/15 px-2.5 py-1 text-xs font-extrabold text-red-600 dark:text-red-300">
                🚫 SEM SILICONE NO PAINEL
              </span>
              <span className="inline-flex items-center gap-1 rounded-lg bg-accent-secondary/20 px-2.5 py-1 text-xs font-bold text-text-primary">
                ✨ Acabamento Fosco UV
              </span>
            </div>

            <div className="mt-5">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="text-text-muted">Progresso do serviço</span>
                <span className="font-data text-accent-primary">85% concluído</span>
              </div>
              <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-subtle">
                <div className="h-full w-[85%] rounded-full bg-gradient-to-r from-[#007f91] to-[#68b9b5]" />
              </div>
            </div>

            <div className="mt-5 flex items-center justify-between rounded-xl bg-canvas px-3.5 py-2.5 text-xs">
              <span className="font-semibold text-text-muted">Previsão de entrega</span>
              <span className="font-data font-bold text-emerald-600 dark:text-emerald-400">
                ~8 min • Aviso automático no Zap
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 2. CATÁLOGO MODULAR DE SERVIÇOS & CLASSES */}
      <section id="servicos" className="border-y border-subtle bg-surface/60 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <span className="text-xs font-extrabold uppercase tracking-widest text-accent-primary">
                Catálogo Modular
              </span>
              <h2 className="mt-1 font-display text-3xl font-extrabold">
                Escolha o porte do seu veículo
              </h2>
            </div>

            {/* Seletor Interativo de Porte */}
            <div className="inline-flex flex-wrap gap-1.5 rounded-2xl border border-subtle bg-canvas p-1.5">
              {CLASSES.map((cls) => (
                <button
                  key={cls.id}
                  type="button"
                  onClick={() => setSelectedClass(cls.id)}
                  className={`rounded-xl px-4 py-2 text-xs font-bold transition sm:text-sm ${
                    selectedClass === cls.id
                      ? 'bg-accent-primary text-white shadow'
                      : 'text-text-muted hover:text-text-primary'
                  }`}
                >
                  {cls.label}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {featuredServices.map((srv) => (
              <div
                key={srv.id}
                className={`relative flex flex-col justify-between rounded-2xl border p-6 transition ${
                  srv.popular
                    ? 'border-accent-primary bg-surface shadow-xl'
                    : 'border-subtle bg-surface hover:border-accent-secondary'
                }`}
              >
                {srv.popular && (
                  <span className="absolute -top-3 right-4 rounded-full bg-accent-primary px-3 py-0.5 text-[10px] font-extrabold uppercase text-white">
                    Mais Pedido
                  </span>
                )}
                <div>
                  <h3 className="font-display text-lg font-extrabold">{srv.name}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-text-muted">{srv.shortDesc}</p>
                </div>

                <div className="mt-6 border-t border-subtle pt-4">
                  <div className="flex items-baseline justify-between">
                    <span className="text-xs font-semibold text-text-muted">
                      Porte {selectedClass}
                    </span>
                    <span className="font-data text-2xl font-extrabold text-accent-primary">
                      {formatBRL(srv.prices[selectedClass])}
                    </span>
                  </div>
                  <div className="mt-2 flex items-center gap-1 text-[11px] text-text-muted">
                    <Clock className="h-3.5 w-3.5" /> Tempo médio: {srv.durationMin} min
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. CARTÃO FIDELIDADE DIGITAL "CLUBE TÁ NOVO" */}
      <section id="fidelidade" className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-widest text-accent-primary">
              <Sparkles className="h-4 w-4" /> Programa de Fidelidade
            </span>
            <h2 className="mt-2 font-display text-3xl font-extrabold">
              Clube Tá Novo: 10 selos = 1 Lavagem Completa Grátis + Cera Técnica
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-text-muted sm:text-base">
              Esqueça cartão de papel perdido no porta-luvas. A cada visita, seu selo é
              registrado automaticamente pela placa do carro e enviado no seu WhatsApp junto
              com suas preferências salvas (ex.: sem silicone no painel).
            </p>
            <div className="mt-5 flex flex-wrap gap-3 text-xs font-bold text-text-primary">
              <span className="inline-flex items-center gap-1.5 rounded-xl bg-surface px-3 py-2 border border-subtle">
                <ShieldCheck className="h-4 w-4 text-emerald-500" /> Preferências salvas no perfil
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-xl bg-surface px-3 py-2 border border-subtle">
                <MessageCircle className="h-4 w-4 text-accent-primary" /> Comprovante automático no Zap
              </span>
            </div>
          </div>

          <div className="lg:col-span-6">
            <LoyaltyCard
              customerName="Seu Nome Aqui"
              stamps={demoStamps}
              interactive
              onStampClick={() => setDemoStamps((s) => (s >= 10 ? 1 : s + 1))}
            />
          </div>
        </div>
      </section>

      {/* 4. RODAPÉ & LOCALIZAÇÃO RÁPIDA */}
      <footer id="localizacao" className="border-t border-subtle bg-surface py-12">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 md:grid-cols-3">
          <div>
            <div className="flex items-center gap-2">
              <Droplets className="h-5 w-5 text-accent-primary" />
              <span className="font-display text-lg font-extrabold">Lava a Jato Tá Novo</span>
            </div>
            <p className="mt-2 text-xs text-text-muted">
              Av. das Américas, 4200 — Barra da Tijuca, Rio de Janeiro/RJ
            </p>
            <p className="mt-1 flex items-center gap-1.5 text-xs text-text-muted">
              <Clock className="h-3.5 w-3.5 text-accent-primary" /> Seg a Sáb: 08h às 19h &bull; Dom: 08h às 14h
            </p>
          </div>

          <div className="flex flex-col justify-center">
            <div className="inline-flex w-fit items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-xs font-bold text-emerald-700 dark:text-emerald-300">
              <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-emerald-500" />
              Pátio Livre — Tempo médio: 35 min
            </div>
            <p className="mt-2 flex items-center gap-1 text-xs text-text-muted">
              <MapPin className="h-3.5 w-3.5" /> Estacionamento coberto com Wi-Fi e café
            </p>
          </div>

          <div className="flex flex-col items-start justify-center gap-2 md:items-end">
            <Link
              href="/login"
              className="rounded-xl bg-accent-primary px-5 py-2.5 text-xs font-bold text-white transition hover:opacity-90"
            >
              Área Administrativa / Demo →
            </Link>
            <span className="text-[11px] text-text-muted">
              © 2026 Lava a Jato Tá Novo • Todos os direitos reservados
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}

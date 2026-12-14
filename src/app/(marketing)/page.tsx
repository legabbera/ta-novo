'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Bot,
  Car,
  CheckCircle2,
  Clock,
  MapPin,
  MessageCircle,
  ShieldCheck,
  Sparkles,
  ArrowRight,
  Radio,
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
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 36);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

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
      {/* CABEÇALHO FIXO COM OVERLAY / TRANSPARÊNCIA AO ROLAR */}
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
          scrolled
            ? 'border-b border-subtle bg-surface/80 shadow-md backdrop-blur-md dark:bg-[#0b191e]/85'
            : 'border-b border-white/10 bg-[#0b191e]/25 backdrop-blur-sm'
        }`}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
          <a
            href="#topo"
            onClick={(e) => handleSmoothScroll(e, 'topo')}
            className="flex items-center"
            aria-label="Lava a Jato Tá Novo"
          >
            {scrolled ? (
              <>
                <img
                  src="/logo-cor.png"
                  alt="Lava a Jato Tá Novo"
                  className="block h-10 w-auto object-contain dark:hidden sm:h-11"
                />
                <img
                  src="/logo-branca.png"
                  alt="Lava a Jato Tá Novo"
                  className="hidden h-10 w-auto object-contain dark:block sm:h-11"
                />
              </>
            ) : (
              <img
                src="/logo-branca.png"
                alt="Lava a Jato Tá Novo"
                className="h-10 w-auto object-contain drop-shadow sm:h-11"
              />
            )}
          </a>

          <nav
            className={`hidden items-center gap-6 text-sm font-semibold md:flex ${
              scrolled ? 'text-text-muted' : 'text-white/90'
            }`}
          >
            <a
              href="#acompanhamento"
              onClick={(e) => handleSmoothScroll(e, 'acompanhamento')}
              className={`transition ${
                scrolled ? 'hover:text-accent-primary' : 'hover:text-[#68b9b5]'
              }`}
            >
              Box Ao Vivo
            </a>
            <a
              href="#servicos"
              onClick={(e) => handleSmoothScroll(e, 'servicos')}
              className={`transition ${
                scrolled ? 'hover:text-accent-primary' : 'hover:text-[#68b9b5]'
              }`}
            >
              Serviços & Preços
            </a>
            <a
              href="#fidelidade"
              onClick={(e) => handleSmoothScroll(e, 'fidelidade')}
              className={`transition ${
                scrolled ? 'hover:text-accent-primary' : 'hover:text-[#68b9b5]'
              }`}
            >
              Clube Tá Novo
            </a>
            <a
              href="#localizacao"
              onClick={(e) => handleSmoothScroll(e, 'localizacao')}
              className={`transition ${
                scrolled ? 'hover:text-accent-primary' : 'hover:text-[#68b9b5]'
              }`}
            >
              Localização
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <ThemeToggle />
            <Link
              href="/login"
              className={`rounded-xl px-4 py-2 text-xs font-bold transition sm:text-sm ${
                scrolled
                  ? 'border border-subtle bg-surface text-text-primary hover:border-accent-primary hover:text-accent-primary'
                  : 'border border-white/25 bg-white/10 text-white backdrop-blur-md hover:bg-white/20'
              }`}
            >
              Acessar Sistema / Demo
            </Link>
          </div>
        </div>
      </header>

      {/* 1. HERO SECTION (ESCURA COM VÍDEO DE LAVAGEM DE CARRO E OVERLAY SUAVE) */}
      <section
        id="topo"
        className="relative flex min-h-[88vh] items-center overflow-hidden bg-[#0b191e] pt-24 text-white"
      >
        {/* Vídeo de fundo em loop */}
        <video
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          className="absolute inset-0 h-full w-full object-cover"
        >
          <source
            src="https://videos.pexels.com/video-files/6873161/6873161-uhd_2560_1440_25fps.mp4"
            type="video/mp4"
          />
          <source
            src="https://videos.pexels.com/video-files/4488707/4488707-hd_1920_1080_25fps.mp4"
            type="video/mp4"
          />
        </video>

        {/* Overlay bem suave para manter o vídeo visível e o texto cristalino */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#0b191e]/55 via-[#0b191e]/35 to-[#0b191e]/75" />

        <div className="relative z-10 mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:py-28">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-bold text-[#68b9b5] backdrop-blur-md">
              <Bot className="h-4 w-4" />
              Agendamento Inteligente via WhatsApp IA &bull; Sem Filas
            </div>

            <h1 className="mt-6 font-display text-4xl font-extrabold leading-[1.08] tracking-tight text-white drop-shadow sm:text-5xl lg:text-6xl">
              Seu carro com brilho de concessionária.{' '}
              <span className="text-[#68b9b5]">
                Sem filas, com agendamento inteligente.
              </span>
            </h1>

            <p className="mt-6 max-w-2xl text-base leading-relaxed text-white/85 sm:text-lg">
              Atendimento instantâneo pelo WhatsApp com IA e cuidado sob medida para o seu
              veículo — incluindo preferências gravadas no perfil, como{' '}
              <strong className="text-white">acabamento fosco sem silicone</strong> no painel e
              acompanhamento em tempo real no box.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-3.5">
              <a
                href="https://wa.me/5521999990000?text=Ol%C3%A1!%20Quero%20agendar%20uma%20lavagem%20no%20Lava%20a%20Jato%20T%C3%A1%20Novo!"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-[#007f91] px-6 py-3.5 text-sm font-bold text-white shadow-xl shadow-[#007f91]/30 transition hover:bg-[#00a3ba]"
              >
                <MessageCircle className="h-4 w-4" />
                Agendar pelo WhatsApp
              </a>
              <Link
                href="/login"
                className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-6 py-3.5 text-sm font-bold text-white backdrop-blur-md transition hover:bg-white/20"
              >
                Acessar Sistema / Demo
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 2. NOVA SEÇÃO EM 2 COLUNAS: BOX 02 AO VIVO (SEÇÃO CLARA) */}
      <section id="acompanhamento" className="bg-canvas py-20 text-text-primary">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-12">
          {/* Coluna Esquerda */}
          <div className="lg:col-span-6">
            <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-widest text-accent-primary">
              <Radio className="h-4 w-4 animate-pulse" /> Transparência em Tempo Real
            </span>
            <h2 className="mt-2 font-display text-3xl font-extrabold leading-tight sm:text-4xl">
              Acompanhe o seu carro no box sem precisar sair de onde estiver
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-text-muted sm:text-base">
              Assim que o seu veículo entra no pátio do <strong>Tá Novo</strong>, o sistema
              exibe no painel do operador todas as suas preferências salvas — e avisa
              automaticamente no seu WhatsApp no instante em que o carro ficar pronto.
            </p>

            <div className="mt-6 space-y-3">
              <div className="flex items-start gap-3 rounded-2xl border border-subtle bg-surface p-3.5">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-500" />
                <div>
                  <div className="text-sm font-bold text-text-primary">
                    Preferências de acabamento sempre visíveis
                  </div>
                  <div className="text-xs text-text-muted">
                    Restrições como <strong>Sem Silicone no Painel</strong> ou{' '}
                    <strong>Cera Fosca UV</strong> ficam destacadas em vermelho para a equipe.
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-2xl border border-subtle bg-surface p-3.5">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-accent-primary" />
                <div>
                  <div className="text-sm font-bold text-text-primary">
                    Aviso automático de retirada no WhatsApp
                  </div>
                  <div className="text-xs text-text-muted">
                    Chega de esperar no pátio sem saber a hora. Receba o progresso e o alerta
                    final direto no celular.
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Coluna Direita: Card Box 02 Ao Vivo */}
          <div className="lg:col-span-6">
            <div className="relative rounded-3xl border border-accent-secondary/40 bg-surface p-6 shadow-2xl sm:p-8">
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
        </div>
      </section>

      {/* 3. CATÁLOGO MODULAR DE SERVIÇOS & CLASSES (SEÇÃO ESCURA) */}
      <section
        id="servicos"
        className="border-y border-white/10 bg-[#16333b] py-20 text-white dark:bg-[#071216]"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <span className="text-xs font-extrabold uppercase tracking-widest text-[#68b9b5]">
                Catálogo Modular
              </span>
              <h2 className="mt-1 font-display text-3xl font-extrabold text-white">
                Escolha o porte do seu veículo
              </h2>
            </div>

            {/* Seletor Interativo de Porte */}
            <div className="inline-flex flex-wrap gap-1.5 rounded-2xl border border-white/15 bg-white/5 p-1.5 backdrop-blur-sm">
              {CLASSES.map((cls) => (
                <button
                  key={cls.id}
                  type="button"
                  onClick={() => setSelectedClass(cls.id)}
                  className={`rounded-xl px-4 py-2 text-xs font-bold transition sm:text-sm ${
                    selectedClass === cls.id
                      ? 'bg-[#00a3ba] text-white shadow'
                      : 'text-white/75 hover:text-white'
                  }`}
                >
                  {cls.label}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {featuredServices.map((srv) => (
              <div
                key={srv.id}
                className={`relative flex flex-col justify-between rounded-2xl border p-6 transition ${
                  srv.popular
                    ? 'border-[#68b9b5] bg-white/10 shadow-2xl'
                    : 'border-white/10 bg-white/5 hover:border-[#68b9b5]/60'
                }`}
              >
                {srv.popular && (
                  <span className="absolute -top-3 right-4 rounded-full bg-[#00a3ba] px-3 py-0.5 text-[10px] font-extrabold uppercase text-white">
                    Mais Pedido
                  </span>
                )}
                <div>
                  <h3 className="font-display text-lg font-extrabold text-white">{srv.name}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-white/75">{srv.shortDesc}</p>
                </div>

                <div className="mt-6 border-t border-white/10 pt-4">
                  <div className="flex items-baseline justify-between">
                    <span className="text-xs font-semibold text-white/70">
                      Porte {selectedClass}
                    </span>
                    <span className="font-data text-2xl font-extrabold text-[#68b9b5]">
                      {formatBRL(srv.prices[selectedClass])}
                    </span>
                  </div>
                  <div className="mt-2 flex items-center gap-1 text-[11px] text-white/70">
                    <Clock className="h-3.5 w-3.5" /> Tempo médio: {srv.durationMin} min
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. CARTÃO FIDELIDADE DIGITAL "CLUBE TÁ NOVO" (SEÇÃO CLARA) */}
      <section id="fidelidade" className="bg-canvas py-20 text-text-primary">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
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
                <span className="inline-flex items-center gap-1.5 rounded-xl border border-subtle bg-surface px-3 py-2">
                  <ShieldCheck className="h-4 w-4 text-emerald-500" /> Preferências salvas no perfil
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-xl border border-subtle bg-surface px-3 py-2">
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
        </div>
      </section>

      {/* 5. RODAPÉ & LOCALIZAÇÃO RÁPIDA (SEÇÃO ESCURA) */}
      <footer
        id="localizacao"
        className="border-t border-white/10 bg-[#0b191e] py-14 text-white"
      >
        <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 md:grid-cols-3">
          <div>
            <img
              src="/logo-branca.png"
              alt="Lava a Jato Tá Novo"
              className="h-10 w-auto object-contain"
            />
            <p className="mt-3 text-xs text-white/70">
              Av. das Américas, 4200 — Barra da Tijuca, Rio de Janeiro/RJ
            </p>
            <p className="mt-1.5 flex items-center gap-1.5 text-xs text-white/70">
              <Clock className="h-3.5 w-3.5 text-[#68b9b5]" /> Seg a Sáb: 08h às 19h &bull; Dom: 08h às 14h
            </p>
          </div>

          <div className="flex flex-col justify-center">
            <div className="inline-flex w-fit items-center gap-2 rounded-xl border border-emerald-400/30 bg-emerald-500/15 px-4 py-2.5 text-xs font-bold text-emerald-300">
              <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-emerald-400" />
              Pátio Livre — Tempo médio: 35 min
            </div>
            <p className="mt-2.5 flex items-center gap-1 text-xs text-white/70">
              <MapPin className="h-3.5 w-3.5 text-[#68b9b5]" /> Estacionamento coberto com Wi-Fi e café
            </p>
          </div>

          <div className="flex flex-col items-start justify-center gap-2.5 md:items-end">
            <Link
              href="/login"
              className="rounded-xl bg-[#007f91] px-5 py-2.5 text-xs font-bold text-white transition hover:bg-[#00a3ba]"
            >
              Área Administrativa / Demo →
            </Link>
            <span className="text-[11px] text-white/60">
              © 2026 Lava a Jato Tá Novo • Todos os direitos reservados
            </span>
          </div>
        </div>

        <div className="mx-auto mt-10 max-w-7xl border-t border-white/10 px-4 pt-5 text-center sm:px-6">
          <p className="text-xs text-white/60">
            Desenvolvido por:{" "}
            <a
              href="https://intelligence-ia.vercel.app/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-mono text-white/80 underline-offset-4 transition hover:text-[#68b9b5] hover:underline"
            >
              © 2026 intelligencIA. Todos os direitos reservados.
            </a>
          </p>
        </div>
      </footer>
    </div>
  );
}

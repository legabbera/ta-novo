'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Droplets, Lock, Mail, Sparkles, Star, Zap, ArrowLeft } from 'lucide-react';
import { ThemeToggle } from '@/components/ui/theme-toggle';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(true);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    router.push('/dashboard');
  };

  const handleDemoLogin = () => {
    setEmail('gestor@tanovo.com.br');
    setPassword('demo2026');
    setTimeout(() => {
      router.push('/dashboard');
    }, 180);
  };

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* Metade Esquerda (50% Desktop — Brand Showcase) */}
      <div className="bg-water-pattern relative hidden flex-col justify-between p-12 text-white lg:flex">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/15 backdrop-blur-md">
            <Droplets className="h-6 w-6 text-[#68b9b5]" />
          </div>
          <div>
            <div className="font-display text-xl font-extrabold tracking-tight">
              Lava a Jato Tá Novo
            </div>
            <div className="text-xs text-white/75">Estética Automotiva de Precisão</div>
          </div>
        </div>

        <div className="max-w-md">
          <h1 className="font-display text-4xl font-extrabold leading-tight">
            Gestão de pátio, preferência de acabamento e WhatsApp IA em um só cockpit.
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-white/80">
            Nunca mais erre um acabamento (como <b>Sem Silicone no Painel</b>) e avise o
            cliente automaticamente no segundo em que o carro ficar pronto.
          </p>

          {/* 3 Métricas Simuladas ao Vivo em Cards Glassmorphism */}
          <div className="mt-8 grid gap-3">
            <div className="flex items-center justify-between rounded-2xl border border-white/15 bg-white/10 px-4 py-3 backdrop-blur-md">
              <span className="text-xs font-medium text-white/85">Carros renovados este mês</span>
              <span className="font-data text-lg font-bold text-[#68b9b5]">1.420</span>
            </div>
            <div className="flex items-center justify-between rounded-2xl border border-white/15 bg-white/10 px-4 py-3 backdrop-blur-md">
              <span className="text-xs font-medium text-white/85">Satisfação no atendimento</span>
              <span className="inline-flex items-center gap-1 font-data text-lg font-bold text-amber-300">
                <Star className="h-4 w-4 fill-amber-300" /> 4.9★
              </span>
            </div>
            <div className="flex items-center justify-between rounded-2xl border border-white/15 bg-white/10 px-4 py-3 backdrop-blur-md">
              <span className="text-xs font-medium text-white/85">Agendamentos via WhatsApp IA</span>
              <span className="inline-flex items-center gap-1 font-data text-lg font-bold text-emerald-300">
                <Sparkles className="h-4 w-4" /> 68% auto
              </span>
            </div>
          </div>
        </div>

        <div className="text-xs text-white/60">
          © 2026 Lava a Jato Tá Novo • Painel Operacional v2.4
        </div>
      </div>

      {/* Metade Direita (50% Desktop — Autenticação) */}
      <div className="flex flex-col justify-between bg-canvas p-6 sm:p-12">
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-text-muted transition hover:text-accent-primary"
          >
            <ArrowLeft className="h-4 w-4" /> Voltar ao Site
          </Link>
          <ThemeToggle />
        </div>

        <div className="mx-auto w-full max-w-md rounded-3xl border border-subtle bg-surface p-8 shadow-xl">
          <div className="mb-6">
            <h2 className="font-display text-2xl font-extrabold text-text-primary">
              Entrar no Painel
            </h2>
            <p className="mt-1 text-sm text-text-muted">
              Acesse o controle de pátio, CRM e automação WhatsApp IA.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-bold text-text-primary">
                E-mail ou Usuário
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-text-muted" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="gestor@tanovo.com.br"
                  className="w-full rounded-xl border border-subtle bg-canvas py-2.5 pl-10 pr-4 text-sm text-text-primary outline-none focus:border-accent-primary"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold text-text-primary">Senha</label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-text-muted" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-subtle bg-canvas py-2.5 pl-10 pr-4 text-sm text-text-primary outline-none focus:border-accent-primary"
                />
              </div>
            </div>

            <label className="flex items-center gap-2 text-xs font-medium text-text-muted">
              <input
                type="checkbox"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
                className="h-4 w-4 rounded accent-accent-primary"
              />
              Lembrar acesso neste dispositivo
            </label>

            <button
              type="submit"
              className="w-full rounded-xl bg-accent-primary py-3 text-sm font-bold text-white shadow-md transition hover:opacity-95"
            >
              Entrar no Sistema
            </button>
          </form>

          <div className="my-5 flex items-center gap-3 text-xs text-text-muted">
            <div className="h-px flex-1 bg-subtle" />
            <span>ou teste agora</span>
            <div className="h-px flex-1 bg-subtle" />
          </div>

          <button
            type="button"
            onClick={handleDemoLogin}
            className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-accent-secondary bg-accent-secondary/15 py-3 text-sm font-extrabold text-text-primary transition hover:bg-accent-secondary/25"
          >
            <Zap className="h-4 w-4 text-accent-primary" />
            ⚡ Entrar no Modo Demonstração (1 Clique)
          </button>
        </div>

        <div className="text-center text-xs text-text-muted">
          Acesso seguro • Modo Demo populado com 7 veículos ao vivo no pátio
        </div>
      </div>
    </div>
  );
}

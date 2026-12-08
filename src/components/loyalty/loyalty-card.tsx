'use client';

import { Sparkles, Check, Gift } from 'lucide-react';

interface LoyaltyCardProps {
  customerName?: string;
  stamps: number;
  interactive?: boolean;
  onStampClick?: () => void;
}

export function LoyaltyCard({
  customerName = 'Fernanda Lima',
  stamps = 7,
  interactive = false,
  onStampClick,
}: LoyaltyCardProps) {
  const clamped = Math.max(0, Math.min(10, stamps));
  const remaining = 10 - clamped;

  return (
    <div
      onClick={interactive ? onStampClick : undefined}
      className={`relative overflow-hidden rounded-2xl border border-accent-secondary/40 bg-water-pattern p-6 text-white shadow-2xl transition-transform duration-300 ${
        interactive ? 'cursor-pointer hover:-translate-y-1 hover:shadow-accent-primary/30' : ''
      }`}
    >
      <div className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-white/10 blur-2xl" />
      <div className="flex items-start justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-white">
            <Sparkles className="h-3.5 w-3.5 text-[#68b9b5]" /> Clube Tá Novo
          </span>
          <h3 className="mt-2 font-display text-xl font-extrabold tracking-tight">
            Cartão Fidelidade Digital
          </h3>
          <p className="text-xs text-white/80">Titular: {customerName}</p>
        </div>
        <div className="text-right">
          <div className="font-data text-2xl font-bold">{clamped}/10</div>
          <div className="text-[11px] text-white/75">selos ativos</div>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-5 gap-2.5">
        {Array.from({ length: 10 }).map((_, idx) => {
          const filled = idx < clamped;
          const isReward = idx === 9;
          return (
            <div
              key={idx}
              className={`flex h-11 items-center justify-center rounded-xl border text-xs font-bold transition ${
                filled
                  ? 'border-emerald-300/60 bg-emerald-400/25 text-white shadow-inner'
                  : isReward
                  ? 'border-amber-300/60 bg-amber-400/20 text-amber-200'
                  : 'border-white/20 bg-white/10 text-white/50'
              }`}
            >
              {filled ? (
                <Check className="h-5 w-5 text-emerald-300" />
              ) : isReward ? (
                <Gift className="h-5 w-5 text-amber-300" />
              ) : (
                <span className="font-data">{idx + 1}</span>
              )}
            </div>
          );
        })}
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-white/15 pt-3 text-xs text-white/85">
        <span>
          {remaining === 0
            ? '🏆 Prêmio liberado: 1 Lavagem Completa + Enceramento!'
            : `Faltam ${remaining} lavagem(ns) para ganhar 1 Completa + Cera Técnica!`}
        </span>
        {interactive && (
          <span className="rounded-md bg-white/15 px-2 py-0.5 text-[10px] font-bold">
            Clique p/ simular
          </span>
        )}
      </div>
    </div>
  );
}

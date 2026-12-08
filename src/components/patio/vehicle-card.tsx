'use client';

import { ArrowRight, CalendarClock, MessageCircle, ShieldAlert } from 'lucide-react';
import { SectorId, VehicleOrder } from '@/types/tanovo';
import { formatBRL } from '@/lib/mock-data';

const NEXT_SECTOR: Record<SectorId, SectorId | null> = {
  triagem: 'lavagem',
  lavagem: 'acabamento',
  acabamento: 'pronto',
  pronto: null,
};

const NEXT_LABEL: Record<SectorId, string> = {
  triagem: 'Enviar p/ Lavagem',
  lavagem: 'Enviar p/ Acabamento',
  acabamento: 'Marcar Pronto',
  pronto: 'Concluído',
};

interface VehicleCardProps {
  order: VehicleOrder;
  onAdvance?: (id: string, next: SectorId) => void;
}

export function VehicleCard({ order, onAdvance }: VehicleCardProps) {
  const next = NEXT_SECTOR[order.sector];
  const waMsg = encodeURIComponent(
    order.sector === 'pronto'
      ? `Olá ${order.customerName}! 🚘✨ Seu ${order.model} (${order.plate}) já está TÁ NOVO e aguardando retirada no Lava a Jato Tá Novo!`
      : `Olá ${order.customerName}! Aqui é do Lava a Jato Tá Novo sobre o seu ${order.model} (${order.plate}).`
  );

  return (
    <div className="group rounded-2xl border border-subtle bg-surface p-4 shadow-sm transition hover:border-accent-primary/60 hover:shadow-md">
      {/* Cabeçalho: Placa + Classe + Origem */}
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <span className="font-data rounded-md border border-subtle bg-canvas px-2 py-0.5 text-xs font-bold tracking-wider text-text-primary">
              {order.plate}
            </span>
            <span className="rounded-full bg-subtle px-2 py-0.5 text-[10px] font-bold text-text-primary">
              {order.vehicleClass}
            </span>
          </div>
          <h4 className="mt-1.5 font-display text-sm font-bold text-text-primary">
            {order.model}
          </h4>
        </div>
        <span className="font-data text-xs font-bold text-accent-primary">
          {formatBRL(order.price)}
        </span>
      </div>

      {/* Cliente e Serviço */}
      <div className="mt-2 text-xs text-text-muted">
        <div className="font-semibold text-text-primary">{order.customerName}</div>
        <div className="mt-0.5 flex items-center justify-between gap-2">
          <span>{order.service}</span>
          <span className="font-data text-[11px]">{order.scheduledTime}</span>
        </div>
      </div>

      {/* Tags de Preferência / Restrição Crítica */}
      {order.tags.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {order.tags.map((tag) => (
            <span
              key={tag.id}
              className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[10.5px] font-extrabold tracking-tight ${
                tag.critical
                  ? 'border border-red-500/40 bg-red-500/15 text-red-600 dark:text-red-300'
                  : 'border border-accent-secondary/40 bg-accent-secondary/15 text-text-primary'
              }`}
            >
              {tag.critical && <ShieldAlert className="h-3 w-3 shrink-0" />}
              {tag.label}
            </span>
          ))}
        </div>
      )}

      {/* Validade / Pacote / Garantia */}
      <div className="mt-3 flex items-center gap-1.5 rounded-lg bg-canvas px-2.5 py-1.5 text-[11px] text-text-muted">
        <CalendarClock className="h-3.5 w-3.5 shrink-0 text-accent-primary" />
        <span className="truncate">{order.validityLabel}</span>
      </div>

      {/* Ações */}
      <div className="mt-3 flex items-center gap-2 border-t border-subtle pt-3">
        <a
          href={`https://wa.me/${order.customerPhone}?text=${waMsg}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-8 items-center justify-center gap-1 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2.5 text-[11px] font-bold text-emerald-700 transition hover:bg-emerald-500/20 dark:text-emerald-300"
          title="Chamar cliente no WhatsApp"
        >
          <MessageCircle className="h-3.5 w-3.5" />
          Zap
        </a>
        {next && onAdvance ? (
          <button
            type="button"
            onClick={() => onAdvance(order.id, next)}
            className="inline-flex h-8 flex-1 items-center justify-center gap-1 rounded-lg bg-accent-primary px-2.5 text-[11px] font-bold text-white transition hover:opacity-90"
          >
            {NEXT_LABEL[order.sector]}
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        ) : (
          <span className="inline-flex h-8 flex-1 items-center justify-center rounded-lg bg-emerald-500/15 px-2.5 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
            ✅ Pronto p/ Retirada
          </span>
        )}
      </div>
    </div>
  );
}

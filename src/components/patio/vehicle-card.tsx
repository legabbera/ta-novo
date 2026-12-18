'use client';

import { useState } from 'react';
import {
  ArrowRight,
  Backpack,
  CalendarClock,
  Check,
  MessageCircle,
  Pause,
  Play,
  Plus,
  RotateCcw,
  ShieldAlert,
  Timer,
  UserCheck,
} from 'lucide-react';
import { SectorId, VehicleOrder } from '@/types/tanovo';
import { formatBRL } from '@/lib/mock-data';
import { useTaNovo } from '@/components/providers';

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

function formatTimer(totalSec: number): string {
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

interface VehicleCardProps {
  order: VehicleOrder;
  onAdvance?: (id: string, next: SectorId) => void;
}

export function VehicleCard({ order, onAdvance }: VehicleCardProps) {
  const {
    washers,
    toggleOrderTimer,
    resetOrderTimer,
    assignWasher,
    addBelonging,
    toggleBelongingReturned,
  } = useTaNovo();
  const [addingBelonging, setAddingBelonging] = useState(false);
  const [belongingDesc, setBelongingDesc] = useState('');
  const [belongingLoc, setBelongingLoc] = useState('');
  const next = NEXT_SECTOR[order.sector];

  const elapsed = order.elapsedSeconds ?? 0;
  const targetMin = order.targetMinutes ?? 45;
  const targetSec = targetMin * 60;
  const pct = targetSec > 0 ? elapsed / targetSec : 0;
  const isOverdue = elapsed > targetSec;
  const isWarning = !isOverdue && pct >= 0.8;
  const overdueMin = Math.max(1, Math.ceil((elapsed - targetSec) / 60));

  const timerStyle = isOverdue
    ? 'border-red-500/40 bg-red-500/10 text-red-600 dark:text-red-300'
    : isWarning
      ? 'border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-300'
      : 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300';

  const belongings = order.belongings ?? [];
  const pendingBelongings = belongings.filter((b) => !b.returned);

  const handleSaveBelonging = (e: React.FormEvent) => {
    e.preventDefault();
    if (!belongingDesc.trim()) return;
    addBelonging(order.id, {
      description: belongingDesc,
      location: belongingLoc,
      foundBy: order.washerName || 'Lavador',
    });
    setBelongingDesc('');
    setBelongingLoc('');
    setAddingBelonging(false);
  };

  const belongingsNote =
    pendingBelongings.length > 0
      ? ` Obs: guardamos com segurança no balcão (${pendingBelongings
          .map((b) => b.description)
          .join(', ')}) encontrado(s) no veículo.`
      : '';

  const waMsg = encodeURIComponent(
    order.sector === 'pronto'
      ? `Olá ${order.customerName}! 🚘✨ Seu ${order.model} (${order.plate}) já está TÁ NOVO e aguardando retirada no Lava a Jato Tá Novo!${belongingsNote}`
      : `Olá ${order.customerName}! Aqui é do Lava a Jato Tá Novo sobre o seu ${order.model} (${order.plate}).${belongingsNote}`
  );

  return (
    <div className="group rounded-2xl border border-subtle bg-surface p-4 shadow-sm transition hover:border-accent-primary/60 hover:shadow-md">
      {/* Cabeçalho: Placa + Classe + Valor */}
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

      {/* Controle de Tempo & Lavador */}
      <div className="mt-3 space-y-2 rounded-xl border border-subtle bg-canvas p-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-[11px] font-bold text-text-muted">
            <UserCheck className="h-3.5 w-3.5 text-accent-primary" />
            <select
              aria-label="Selecionar lavador"
              value={order.washerId ?? ''}
              onChange={(e) => assignWasher(order.id, e.target.value)}
              className="bg-transparent text-[11px] font-bold text-text-primary outline-none cursor-pointer"
            >
              <option value="">Sem lavador</option>
              {washers.map((w) => (
                <option key={w.id} value={w.id}>
                  {w.name}
                </option>
              ))}
            </select>
          </div>

          <span className="font-data text-[10px] font-semibold text-text-muted">
            Meta {targetMin}m
          </span>
        </div>

        <div className={`flex items-center justify-between gap-2 rounded-lg border px-2 py-1.5 ${timerStyle}`}>
          <div className="flex items-center gap-1.5">
            <Timer
              className={`h-3.5 w-3.5 ${order.timerRunning ? 'animate-pulse' : ''}`}
            />
            <span className="font-data text-xs font-extrabold tabular-nums">
              {formatTimer(elapsed)}
            </span>
            {isOverdue && (
              <span className="rounded bg-red-500/20 px-1 py-0.5 font-data text-[9px] font-extrabold">
                +{overdueMin}m
              </span>
            )}
          </div>

          {order.sector !== 'pronto' && (
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => toggleOrderTimer(order.id)}
                title={order.timerRunning ? 'Pausar cronômetro' : 'Iniciar cronômetro'}
                className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-surface/80 text-text-primary transition hover:bg-surface"
              >
                {order.timerRunning ? (
                  <Pause className="h-3 w-3" />
                ) : (
                  <Play className="h-3 w-3" />
                )}
              </button>
              <button
                type="button"
                onClick={() => resetOrderTimer(order.id)}
                title="Zerar cronômetro"
                className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-surface/80 text-text-muted transition hover:bg-surface hover:text-text-primary"
              >
                <RotateCcw className="h-3 w-3" />
              </button>
            </div>
          )}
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

      {/* Pertences encontrados no veículo */}
      <div className="mt-3 rounded-xl border border-subtle bg-canvas p-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-[11px] font-bold text-text-primary">
            <Backpack className="h-3.5 w-3.5 text-amber-500" />
            <span>Pertences no Veículo</span>
            {pendingBelongings.length > 0 && (
              <span className="rounded-full bg-amber-500/20 px-1.5 py-0.5 font-data text-[9.5px] font-extrabold text-amber-700 dark:text-amber-300">
                {pendingBelongings.length} pendente{pendingBelongings.length > 1 ? 's' : ''}
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={() => setAddingBelonging((v) => !v)}
            className="inline-flex items-center gap-0.5 rounded-md border border-subtle bg-surface px-1.5 py-0.5 text-[10px] font-bold text-accent-primary hover:border-accent-primary"
          >
            <Plus className="h-3 w-3" />
            {addingBelonging ? 'Fechar' : 'Registrar'}
          </button>
        </div>

        {addingBelonging && (
          <form onSubmit={handleSaveBelonging} className="mt-2 space-y-1.5">
            <input
              type="text"
              value={belongingDesc}
              onChange={(e) => setBelongingDesc(e.target.value)}
              placeholder="Ex: Óculos, carteira, carregador..."
              className="w-full rounded-lg border border-subtle bg-surface px-2 py-1 text-[11px] outline-none focus:border-accent-primary"
              required
            />
            <div className="flex gap-1.5">
              <input
                type="text"
                value={belongingLoc}
                onChange={(e) => setBelongingLoc(e.target.value)}
                placeholder="Onde achou? (ex: Banco trás)"
                className="min-w-0 flex-1 rounded-lg border border-subtle bg-surface px-2 py-1 text-[11px] outline-none focus:border-accent-primary"
              />
              <button
                type="submit"
                className="rounded-lg bg-accent-primary px-2.5 py-1 text-[10.5px] font-bold text-white"
              >
                Salvar
              </button>
            </div>
          </form>
        )}

        {belongings.length > 0 && (
          <ul className="mt-2 space-y-1">
            {belongings.map((item) => (
              <li
                key={item.id}
                className={`flex items-start justify-between gap-2 rounded-lg border px-2 py-1.5 text-[11px] ${
                  item.returned
                    ? 'border-emerald-500/20 bg-emerald-500/5 text-text-muted line-through'
                    : 'border-amber-500/30 bg-amber-500/10 text-text-primary'
                }`}
              >
                <div className="min-w-0 flex-1">
                  <p className="font-bold leading-tight">{item.description}</p>
                  <p className="text-[10px] text-text-muted">
                    {item.location ? `${item.location} • ` : ''}
                    {item.foundBy ? `${item.foundBy} • ` : ''}
                    {item.foundAt}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => toggleBelongingReturned(order.id, item.id)}
                  title={item.returned ? 'Marcar como pendente' : 'Marcar como devolvido'}
                  className={`inline-flex shrink-0 items-center gap-0.5 rounded-md px-1.5 py-0.5 text-[10px] font-bold ${
                    item.returned
                      ? 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300'
                      : 'bg-surface text-text-primary hover:bg-emerald-500/20'
                  }`}
                >
                  <Check className="h-3 w-3" />
                  {item.returned ? 'Devolvido' : 'Devolver'}
                </button>
              </li>
            ))}
          </ul>
        )}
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

'use client';

import { useState } from 'react';
import { Car, MessageCircle, ShieldAlert, Sparkles } from 'lucide-react';
import { useTaNovo } from '@/components/providers';
import { LoyaltyCard } from '@/components/loyalty/loyalty-card';
import { CrmStage } from '@/types/tanovo';
import { formatBRL } from '@/lib/mock-data';

const STAGES: { id: CrmStage; label: string; color: string }[] = [
  { id: 'novo_lead', label: 'Novo Lead (WhatsApp)', color: 'border-amber-500/40' },
  { id: 'orcamento', label: 'Orçamento Enviado', color: 'border-sky-500/40' },
  { id: 'agendado', label: 'Agendado', color: 'border-[#007f91]/50' },
  { id: 'recorrente', label: 'Recorrente (Clube Tá Novo)', color: 'border-emerald-500/50' },
];

export default function CrmPage() {
  const { customers, addStamp } = useTaNovo();
  const [selectedId, setSelectedId] = useState(customers[0]?.id || 'cli-1');

  const selected = customers.find((c) => c.id === selectedId) || customers[0];

  const waLoyaltyMsg = selected
    ? encodeURIComponent(
        `Olá ${selected.name}! 🌟 Seu Cartão Fidelidade *Clube Tá Novo* foi atualizado: você está com *${selected.stamps}/10 selos*! Faltam apenas ${Math.max(
          0,
          10 - selected.stamps
        )} lavagens para ganhar 1 Lavagem Completa + Cera Técnica Grátis!`
      )
    : '';

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold sm:text-3xl">
          CRM, Preferências Salvas & Clube Tá Novo
        </h1>
        <p className="text-sm text-text-muted">
          Funil comercial do WhatsApp até clientes recorrentes, com preferências de acabamento gravadas automaticamente.
        </p>
      </div>

      {/* Funil Kanban (4 colunas) */}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {STAGES.map((stage) => {
          const list = customers.filter((c) => c.stage === stage.id);
          return (
            <div
              key={stage.id}
              className={`rounded-2xl border-t-4 border border-subtle bg-surface p-3.5 shadow-sm ${stage.color}`}
            >
              <div className="mb-3 flex items-center justify-between">
                <span className="text-xs font-extrabold uppercase tracking-wide">
                  {stage.label}
                </span>
                <span className="font-data rounded-full bg-canvas px-2 py-0.5 text-xs font-bold">
                  {list.length}
                </span>
              </div>
              <div className="space-y-2.5">
                {list.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setSelectedId(c.id)}
                    className={`w-full rounded-xl border p-3 text-left transition ${
                      selected?.id === c.id
                        ? 'border-accent-primary bg-accent-primary/10'
                        : 'border-subtle bg-canvas/60 hover:border-accent-secondary'
                    }`}
                  >
                    <div className="font-bold text-sm text-text-primary">{c.name}</div>
                    <div className="mt-0.5 font-data text-[11px] text-text-muted">
                      {c.vehicles[0]?.plate} • {c.vehicles[0]?.model}
                    </div>
                    <div className="mt-2 flex items-center justify-between text-[11px]">
                      <span className="font-bold text-accent-primary">⭐ {c.stamps}/10 selos</span>
                      <span className="font-data text-text-muted">{formatBRL(c.totalSpent)}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Ficha Completa do Cliente Selecionado */}
      {selected && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-4 rounded-2xl border border-subtle bg-surface p-6 shadow-sm lg:col-span-7">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="font-display text-xl font-extrabold">{selected.name}</h2>
                <p className="font-data text-xs text-text-muted">WhatsApp: +{selected.phone}</p>
              </div>
              <a
                href={`https://wa.me/${selected.phone}?text=${waLoyaltyMsg}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-emerald-700"
              >
                <MessageCircle className="h-4 w-4" /> Enviar Cartão no WhatsApp
              </a>
            </div>

            {/* Preferências Salvas Automaticamente */}
            <div className="rounded-xl border border-subtle bg-canvas/60 p-4">
              <div className="text-xs font-extrabold uppercase tracking-wider text-text-muted">
                Preferências Salvas Automaticamente (Alerta na OS)
              </div>
              <div className="mt-2 flex flex-wrap gap-2">
                {selected.savedPreferences.length === 0 ? (
                  <span className="text-xs text-text-muted">Nenhuma restrição registrada ainda.</span>
                ) : (
                  selected.savedPreferences.map((pref) => (
                    <span
                      key={pref.id}
                      className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-extrabold ${
                        pref.critical
                          ? 'border border-red-500/40 bg-red-500/15 text-red-600 dark:text-red-300'
                          : 'bg-accent-secondary/20 text-text-primary'
                      }`}
                    >
                      {pref.critical && <ShieldAlert className="h-3.5 w-3.5" />}
                      {pref.label}
                    </span>
                  ))
                )}
              </div>
            </div>

            {/* Veículos */}
            <div>
              <h3 className="mb-2 text-xs font-extrabold uppercase text-text-muted">
                Veículos Cadastrados
              </h3>
              <div className="grid gap-2 sm:grid-cols-2">
                {selected.vehicles.map((v) => (
                  <div
                    key={v.plate}
                    className="flex items-center gap-3 rounded-xl border border-subtle bg-canvas/50 p-3"
                  >
                    <Car className="h-5 w-5 text-accent-primary" />
                    <div>
                      <div className="font-data text-xs font-bold">{v.plate}</div>
                      <div className="text-xs text-text-muted">
                        {v.model} • {v.color} ({v.vehicleClass})
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Histórico */}
            <div>
              <h3 className="mb-2 text-xs font-extrabold uppercase text-text-muted">
                Histórico de Serviços & Validades
              </h3>
              {selected.history.length === 0 ? (
                <p className="text-xs text-text-muted">Ainda sem serviços concluídos.</p>
              ) : (
                <div className="space-y-2">
                  {selected.history.map((h, i) => (
                    <div
                      key={i}
                      className="flex items-center justify-between rounded-xl border border-subtle bg-canvas/50 px-3.5 py-2.5 text-xs"
                    >
                      <div>
                        <div className="font-bold text-text-primary">{h.service}</div>
                        <div className="text-text-muted">
                          {h.date} {h.validity ? `• ${h.validity}` : ''}
                        </div>
                      </div>
                      <span className="font-data font-bold text-accent-primary">
                        {formatBRL(h.price)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Cartão Fidelidade 10 Selos */}
          <div className="flex flex-col justify-between gap-4 lg:col-span-5">
            <LoyaltyCard
              customerName={selected.name}
              stamps={selected.stamps}
              interactive
              onStampClick={() => addStamp(selected.id)}
            />
            <button
              type="button"
              onClick={() => addStamp(selected.id)}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-accent-primary py-3 text-sm font-bold text-white shadow transition hover:opacity-95"
            >
              <Sparkles className="h-4 w-4" /> Carimbar +1 Selo no Clube Tá Novo
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

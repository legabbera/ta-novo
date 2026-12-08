'use client';

import { AlertTriangle, Minus, Package, Plus, ShieldAlert, Sparkles } from 'lucide-react';
import { SERVICE_CATALOG, SERVICE_MODIFIERS, formatBRL } from '@/lib/mock-data';
import { useTaNovo } from '@/components/providers';

export default function ServicosPage() {
  const { inventory, updateInventoryQty } = useTaNovo();

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-extrabold sm:text-3xl">
          Catálogo de Serviços, Preços & Estoque de Insumos
        </h1>
        <p className="text-sm text-text-muted">
          Matriz de preços por classe de veículo, modificadores obrigatórios de acabamento e nível de estoque em tempo real.
        </p>
      </div>

      {/* 1. Matriz de Preços por Classe x Tipo de Serviço */}
      <section className="rounded-2xl border border-subtle bg-surface p-5 shadow-sm">
        <h2 className="mb-4 font-display text-lg font-extrabold">
          Matriz de Preços por Porte do Veículo
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead>
              <tr className="border-b border-subtle text-xs uppercase text-text-muted">
                <th className="py-3 pr-4">Serviço</th>
                <th className="px-3 py-3">Tempo</th>
                <th className="px-3 py-3 text-right">Hatch</th>
                <th className="px-3 py-3 text-right">Sedan</th>
                <th className="px-3 py-3 text-right">SUV</th>
                <th className="pl-3 py-3 text-right">Caminhonete</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-subtle/60">
              {SERVICE_CATALOG.map((srv) => (
                <tr key={srv.id} className="hover:bg-canvas/60">
                  <td className="py-3.5 pr-4">
                    <div className="font-bold text-text-primary">{srv.name}</div>
                    <div className="text-xs text-text-muted">{srv.shortDesc}</div>
                  </td>
                  <td className="font-data px-3 py-3.5 text-xs text-text-muted">
                    {srv.durationMin} min
                  </td>
                  <td className="font-data px-3 py-3.5 text-right font-bold">
                    {formatBRL(srv.prices.Hatch)}
                  </td>
                  <td className="font-data px-3 py-3.5 text-right font-bold">
                    {formatBRL(srv.prices.Sedan)}
                  </td>
                  <td className="font-data px-3 py-3.5 text-right font-bold text-accent-primary">
                    {formatBRL(srv.prices.SUV)}
                  </td>
                  <td className="font-data pl-3 py-3.5 text-right font-bold">
                    {formatBRL(srv.prices.Pickup)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 2. Modificadores de Preferência */}
      <section className="rounded-2xl border border-subtle bg-surface p-5 shadow-sm">
        <div className="mb-4 flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-accent-primary" />
          <h2 className="font-display text-lg font-extrabold">
            Modificadores de Preferência & Restrições de Acabamento
          </h2>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {SERVICE_MODIFIERS.map((mod) => (
            <div
              key={mod.id}
              className={`rounded-xl border p-4 ${
                mod.highlightOnOrder
                  ? 'border-red-500/35 bg-red-500/5'
                  : 'border-subtle bg-canvas/50'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="font-bold text-text-primary">{mod.name}</div>
                <span className="font-data rounded-lg bg-surface px-2 py-0.5 text-xs font-bold text-accent-primary border border-subtle">
                  {mod.extraPrice === 0 ? 'R$ 0,00' : `+ ${formatBRL(mod.extraPrice)}`}
                </span>
              </div>
              <p className="mt-1.5 text-xs text-text-muted">{mod.description}</p>
              {mod.highlightOnOrder && (
                <div className="mt-2 inline-flex items-center gap-1 text-[11px] font-bold text-red-600 dark:text-red-300">
                  <ShieldAlert className="h-3.5 w-3.5" /> Destaque obrigatório na Ordem de Serviço
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* 3. Controle de Estoque de Insumos */}
      <section className="rounded-2xl border border-subtle bg-surface p-5 shadow-sm">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Package className="h-5 w-5 text-accent-primary" />
            <h2 className="font-display text-lg font-extrabold">
              Controle de Estoque de Insumos
            </h2>
          </div>
          <span className="text-xs font-bold text-amber-600 dark:text-amber-400">
            {inventory.filter((i) => i.quantity <= i.minQuantity).length} alerta(s) de reposição
          </span>
        </div>

        <div className="space-y-3">
          {inventory.map((item) => {
            const ratio = item.quantity / Math.max(item.minQuantity * 2, 1);
            const pct = Math.min(100, Math.round(ratio * 100));
            const isLow = item.quantity <= item.minQuantity;
            const isWarn = !isLow && item.quantity <= item.minQuantity * 1.4;

            const barColor = isLow
              ? 'bg-red-500'
              : isWarn
              ? 'bg-amber-500'
              : 'bg-emerald-500';

            return (
              <div
                key={item.id}
                className="flex flex-col justify-between gap-3 rounded-xl border border-subtle bg-canvas/50 p-4 sm:flex-row sm:items-center"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-text-primary">{item.name}</span>
                    {isLow && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-red-500/15 px-2 py-0.5 text-[10px] font-extrabold text-red-600 dark:text-red-300">
                        <AlertTriangle className="h-3 w-3" /> Estoque Mínimo
                      </span>
                    )}
                  </div>
                  <div className="mt-1 flex items-center gap-3 text-xs text-text-muted">
                    <span>Categoria: {item.category}</span>
                    <span>
                      Mínimo: <strong className="font-data">{item.minQuantity} {item.unit}</strong>
                    </span>
                  </div>
                  <div className="mt-2 h-2 w-full max-w-md overflow-hidden rounded-full bg-subtle">
                    <div className={`h-full rounded-full transition-all ${barColor}`} style={{ width: `${pct}%` }} />
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => updateInventoryQty(item.id, -1)}
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-subtle bg-surface hover:border-accent-primary"
                    aria-label="Diminuir quantidade"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="font-data min-w-[78px] text-center text-sm font-extrabold">
                    {item.quantity} {item.unit}
                  </span>
                  <button
                    type="button"
                    onClick={() => updateInventoryQty(item.id, 1)}
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-subtle bg-surface hover:border-accent-primary"
                    aria-label="Aumentar quantidade"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

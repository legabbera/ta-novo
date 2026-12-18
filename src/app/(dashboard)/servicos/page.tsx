'use client';

import { useState } from 'react';
import {
  AlertTriangle,
  Minus,
  Package,
  Plus,
  ShieldAlert,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { formatBRL } from '@/lib/mock-data';
import { useTaNovo } from '@/components/providers';

export default function ServicosPage() {
  const {
    inventory,
    updateInventoryQty,
    addInventoryItem,
    deleteInventoryItem,
    services,
    addService,
    deleteService,
    modifiers,
    addModifier,
    deleteModifier,
  } = useTaNovo();

  // 1. Formulário Novo Serviço
  const [showAddService, setShowAddService] = useState(false);
  const [srvName, setSrvName] = useState('');
  const [srvDesc, setSrvDesc] = useState('');
  const [srvDuration, setSrvDuration] = useState('45');
  const [srvHatch, setSrvHatch] = useState('65');
  const [srvSedan, setSrvSedan] = useState('75');
  const [srvSuv, setSrvSuv] = useState('95');
  const [srvPickup, setSrvPickup] = useState('110');

  // 2. Formulário Novo Modificador
  const [showAddModifier, setShowAddModifier] = useState(false);
  const [modName, setModName] = useState('');
  const [modDesc, setModDesc] = useState('');
  const [modExtra, setModExtra] = useState('0');
  const [modHighlight, setModHighlight] = useState(true);

  // 3. Formulário Novo Insumo
  const [showAddInventory, setShowAddInventory] = useState(false);
  const [invName, setInvName] = useState('');
  const [invDesc, setInvDesc] = useState('');
  const [invCategory, setInvCategory] = useState('Lavagem');
  const [invQty, setInvQty] = useState('10');
  const [invMin, setInvMin] = useState('4');
  const [invUnit, setInvUnit] = useState<'Litros' | 'Unid' | 'Kg'>('Litros');

  const handleAddService = (e: React.FormEvent) => {
    e.preventDefault();
    if (!srvName.trim()) return;
    addService({
      name: srvName.trim(),
      shortDesc: srvDesc.trim() || 'Serviço personalizado de estética automotiva.',
      durationMin: Number(srvDuration) || 45,
      prices: {
        Hatch: Number(srvHatch.replace(',', '.')) || 0,
        Sedan: Number(srvSedan.replace(',', '.')) || 0,
        SUV: Number(srvSuv.replace(',', '.')) || 0,
        Pickup: Number(srvPickup.replace(',', '.')) || 0,
      },
    });
    setSrvName('');
    setSrvDesc('');
    setShowAddService(false);
  };

  const handleAddModifier = (e: React.FormEvent) => {
    e.preventDefault();
    if (!modName.trim()) return;
    addModifier({
      name: modName.trim(),
      description: modDesc.trim() || 'Preferência ou restrição registrada na OS.',
      extraPrice: Number(modExtra.replace(',', '.')) || 0,
      highlightOnOrder: modHighlight,
    });
    setModName('');
    setModDesc('');
    setModExtra('0');
    setShowAddModifier(false);
  };

  const handleAddInventory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!invName.trim()) return;
    addInventoryItem({
      name: invName.trim(),
      description: invDesc.trim() || undefined,
      category: invCategory.trim() || 'Geral',
      quantity: Number(invQty) || 0,
      minQuantity: Number(invMin) || 1,
      unit: invUnit,
    });
    setInvName('');
    setInvDesc('');
    setShowAddInventory(false);
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-extrabold sm:text-3xl">
          Catálogo de Serviços, Preços &amp; Estoque de Insumos
        </h1>
        <p className="text-sm text-text-muted">
          Matriz de preços por classe de veículo, modificadores obrigatórios de acabamento e nível de estoque em tempo real.
        </p>
      </div>

      {/* 1. Matriz de Preços por Classe x Tipo de Serviço */}
      <section className="rounded-2xl border border-subtle bg-surface p-5 shadow-sm">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-lg font-extrabold">
            Matriz de Preços por Porte do Veículo
          </h2>
          <button
            type="button"
            onClick={() => setShowAddService((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-accent-primary px-3.5 py-2 text-xs font-bold text-white shadow-sm transition hover:opacity-95"
          >
            <Plus className="h-3.5 w-3.5" />
            {showAddService ? 'Fechar' : 'Adicionar Serviço'}
          </button>
        </div>

        {showAddService && (
          <form
            onSubmit={handleAddService}
            className="mb-5 grid grid-cols-1 gap-3 rounded-xl border border-accent-primary/40 bg-canvas p-4 sm:grid-cols-2 lg:grid-cols-4"
          >
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-bold text-text-muted">Nome do Serviço *</label>
              <input
                type="text"
                required
                value={srvName}
                onChange={(e) => setSrvName(e.target.value)}
                placeholder="Ex: Lavagem de Motor a Seco"
                className="w-full rounded-xl border border-subtle bg-surface px-3 py-2 text-sm outline-none focus:border-accent-primary"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-bold text-text-muted">Descrição</label>
              <input
                type="text"
                value={srvDesc}
                onChange={(e) => setSrvDesc(e.target.value)}
                placeholder="Ex: Limpeza técnica sem água sob pressão + proteção de plásticos."
                className="w-full rounded-xl border border-subtle bg-surface px-3 py-2 text-sm outline-none focus:border-accent-primary"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-text-muted">Tempo (min)</label>
              <input
                type="number"
                min={5}
                value={srvDuration}
                onChange={(e) => setSrvDuration(e.target.value)}
                className="font-data w-full rounded-xl border border-subtle bg-surface px-3 py-2 text-sm outline-none focus:border-accent-primary"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-text-muted">Hatch (R$)</label>
              <input
                type="text"
                value={srvHatch}
                onChange={(e) => setSrvHatch(e.target.value)}
                className="font-data w-full rounded-xl border border-subtle bg-surface px-3 py-2 text-sm outline-none focus:border-accent-primary"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-text-muted">Sedan (R$)</label>
              <input
                type="text"
                value={srvSedan}
                onChange={(e) => setSrvSedan(e.target.value)}
                className="font-data w-full rounded-xl border border-subtle bg-surface px-3 py-2 text-sm outline-none focus:border-accent-primary"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-text-muted">SUV (R$)</label>
              <input
                type="text"
                value={srvSuv}
                onChange={(e) => setSrvSuv(e.target.value)}
                className="font-data w-full rounded-xl border border-subtle bg-surface px-3 py-2 text-sm outline-none focus:border-accent-primary"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-text-muted">Caminhonete (R$)</label>
              <input
                type="text"
                value={srvPickup}
                onChange={(e) => setSrvPickup(e.target.value)}
                className="font-data w-full rounded-xl border border-subtle bg-surface px-3 py-2 text-sm outline-none focus:border-accent-primary"
              />
            </div>
            <div className="flex items-end sm:col-span-2 lg:col-span-3">
              <button
                type="submit"
                className="rounded-xl bg-accent-primary px-5 py-2 text-xs font-bold text-white shadow-sm hover:opacity-95"
              >
                Salvar Serviço na Matriz
              </button>
            </div>
          </form>
        )}

        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] text-left text-sm">
            <thead>
              <tr className="border-b border-subtle text-xs uppercase text-text-muted">
                <th className="py-3 pr-4">Serviço</th>
                <th className="px-3 py-3">Tempo</th>
                <th className="px-3 py-3 text-right">Hatch</th>
                <th className="px-3 py-3 text-right">Sedan</th>
                <th className="px-3 py-3 text-right">SUV</th>
                <th className="px-3 py-3 text-right">Caminhonete</th>
                <th className="pl-2 py-3 text-right">Ação</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-subtle/60">
              {services.map((srv) => (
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
                  <td className="font-data px-3 py-3.5 text-right font-bold">
                    {formatBRL(srv.prices.Pickup)}
                  </td>
                  <td className="pl-2 py-3.5 text-right">
                    <button
                      type="button"
                      onClick={() => deleteService(srv.id)}
                      title="Remover serviço"
                      className="rounded-lg p-1.5 text-red-500 hover:bg-red-500/10"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 2. Modificadores de Preferência */}
      <section className="rounded-2xl border border-subtle bg-surface p-5 shadow-sm">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-accent-primary" />
            <h2 className="font-display text-lg font-extrabold">
              Modificadores de Preferência &amp; Restrições de Acabamento
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setShowAddModifier((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-accent-primary px-3.5 py-2 text-xs font-bold text-white shadow-sm transition hover:opacity-95"
          >
            <Plus className="h-3.5 w-3.5" />
            {showAddModifier ? 'Fechar' : 'Adicionar Modificador'}
          </button>
        </div>

        {showAddModifier && (
          <form
            onSubmit={handleAddModifier}
            className="mb-4 grid grid-cols-1 gap-3 rounded-xl border border-accent-primary/40 bg-canvas p-4 sm:grid-cols-3"
          >
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-bold text-text-muted">Nome *</label>
              <input
                type="text"
                required
                value={modName}
                onChange={(e) => setModName(e.target.value)}
                placeholder="Ex: 🚫 Não aplicar cera nos vidros"
                className="w-full rounded-xl border border-subtle bg-surface px-3 py-2 text-sm outline-none focus:border-accent-primary"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-text-muted">Valor Extra (R$)</label>
              <input
                type="text"
                value={modExtra}
                onChange={(e) => setModExtra(e.target.value)}
                className="font-data w-full rounded-xl border border-subtle bg-surface px-3 py-2 text-sm outline-none focus:border-accent-primary"
              />
            </div>
            <div className="sm:col-span-3">
              <label className="mb-1 block text-xs font-bold text-text-muted">Descrição *</label>
              <input
                type="text"
                required
                value={modDesc}
                onChange={(e) => setModDesc(e.target.value)}
                placeholder="Ex: Usar apenas limpa-vidros neutro para evitar reflexo noturno."
                className="w-full rounded-xl border border-subtle bg-surface px-3 py-2 text-sm outline-none focus:border-accent-primary"
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 sm:col-span-3">
              <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-text-primary">
                <input
                  type="checkbox"
                  checked={modHighlight}
                  onChange={(e) => setModHighlight(e.target.checked)}
                  className="h-4 w-4 rounded accent-accent-primary"
                />
                Destaque obrigatório na Ordem de Serviço
              </label>
              <button
                type="submit"
                className="rounded-xl bg-accent-primary px-5 py-2 text-xs font-bold text-white shadow-sm"
              >
                Salvar Modificador
              </button>
            </div>
          </form>
        )}

        <div className="grid gap-3 sm:grid-cols-2">
          {modifiers.map((mod) => (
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
                <div className="flex items-center gap-1.5">
                  <span className="font-data rounded-lg border border-subtle bg-surface px-2 py-0.5 text-xs font-bold text-accent-primary">
                    {mod.extraPrice === 0 ? 'R$ 0,00' : `+ ${formatBRL(mod.extraPrice)}`}
                  </span>
                  <button
                    type="button"
                    onClick={() => deleteModifier(mod.id)}
                    title="Remover modificador"
                    className="rounded-lg p-1 text-red-500 hover:bg-red-500/10"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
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
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Package className="h-5 w-5 text-accent-primary" />
            <h2 className="font-display text-lg font-extrabold">
              Controle de Estoque de Insumos
            </h2>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs font-bold text-amber-600 dark:text-amber-400">
              {inventory.filter((i) => i.quantity <= i.minQuantity).length} alerta(s) de reposição
            </span>
            <button
              type="button"
              onClick={() => setShowAddInventory((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-accent-primary px-3.5 py-2 text-xs font-bold text-white shadow-sm transition hover:opacity-95"
            >
              <Plus className="h-3.5 w-3.5" />
              {showAddInventory ? 'Fechar' : 'Adicionar Insumo'}
            </button>
          </div>
        </div>

        {showAddInventory && (
          <form
            onSubmit={handleAddInventory}
            className="mb-4 grid grid-cols-1 gap-3 rounded-xl border border-accent-primary/40 bg-canvas p-4 sm:grid-cols-3"
          >
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-bold text-text-muted">
                Nome do Insumo *
              </label>
              <input
                type="text"
                required
                value={invName}
                onChange={(e) => setInvName(e.target.value)}
                placeholder="Ex: APC Multiuso Concentrado"
                className="w-full rounded-xl border border-subtle bg-surface px-3 py-2 text-sm outline-none focus:border-accent-primary"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-text-muted">Categoria</label>
              <input
                type="text"
                value={invCategory}
                onChange={(e) => setInvCategory(e.target.value)}
                placeholder="Ex: Acabamento"
                className="w-full rounded-xl border border-subtle bg-surface px-3 py-2 text-sm outline-none focus:border-accent-primary"
              />
            </div>
            <div className="sm:col-span-3">
              <label className="mb-1 block text-xs font-bold text-text-muted">
                Descrição / Diluição ou Uso
              </label>
              <input
                type="text"
                value={invDesc}
                onChange={(e) => setInvDesc(e.target.value)}
                placeholder="Ex: Diluição 1:10 para painéis, estofados e caixas de roda."
                className="w-full rounded-xl border border-subtle bg-surface px-3 py-2 text-sm outline-none focus:border-accent-primary"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-text-muted">Qtd. Atual</label>
              <input
                type="number"
                min={0}
                value={invQty}
                onChange={(e) => setInvQty(e.target.value)}
                className="font-data w-full rounded-xl border border-subtle bg-surface px-3 py-2 text-sm outline-none focus:border-accent-primary"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-text-muted">Estoque Mínimo</label>
              <input
                type="number"
                min={1}
                value={invMin}
                onChange={(e) => setInvMin(e.target.value)}
                className="font-data w-full rounded-xl border border-subtle bg-surface px-3 py-2 text-sm outline-none focus:border-accent-primary"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-text-muted">Unidade</label>
              <select
                value={invUnit}
                onChange={(e) => setInvUnit(e.target.value as 'Litros' | 'Unid' | 'Kg')}
                className="w-full rounded-xl border border-subtle bg-surface px-3 py-2 text-sm outline-none focus:border-accent-primary"
              >
                <option value="Litros">Litros</option>
                <option value="Unid">Unid</option>
                <option value="Kg">Kg</option>
              </select>
            </div>
            <div className="flex justify-end sm:col-span-3">
              <button
                type="submit"
                className="rounded-xl bg-accent-primary px-5 py-2 text-xs font-bold text-white shadow-sm"
              >
                Salvar Insumo
              </button>
            </div>
          </form>
        )}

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
                  {item.description && (
                    <p className="mt-0.5 text-xs text-text-muted">{item.description}</p>
                  )}
                  <div className="mt-1 flex items-center gap-3 text-xs text-text-muted">
                    <span>Categoria: {item.category}</span>
                    <span>
                      Mínimo:{' '}
                      <strong className="font-data">
                        {item.minQuantity} {item.unit}
                      </strong>
                    </span>
                  </div>
                  <div className="mt-2 h-2 w-full max-w-md overflow-hidden rounded-full bg-subtle">
                    <div
                      className={`h-full rounded-full transition-all ${barColor}`}
                      style={{ width: `${pct}%` }}
                    />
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
                  <button
                    type="button"
                    onClick={() => deleteInventoryItem(item.id)}
                    title="Remover insumo"
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-subtle bg-surface text-red-500 hover:bg-red-500/10"
                    aria-label="Remover insumo"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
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

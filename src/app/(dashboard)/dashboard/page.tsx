'use client';

import { useState } from 'react';
import {
  Award,
  Bot,
  CalendarCheck,
  Car,
  Clock,
  Plus,
  Timer,
  TrendingUp,
  Users,
  X,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useTaNovo } from '@/components/providers';
import { KPI_BY_PERIOD, formatBRL } from '@/lib/mock-data';
import { SectorBoard } from '@/components/patio/sector-board';
import { VehicleClass } from '@/types/tanovo';

const SERVICE_PRESETS: Record<string, number> = {
  'Lavagem Completa': 75,
  'Lavagem Simples': 50,
  'Só Aspiração': 35,
  'Higienização Interna': 180,
  'Polimento Técnico': 350,
};

export default function DashboardPage() {
  const { timeFilter, orders, washers, addOrder, showToast } = useTaNovo();
  const kpi = KPI_BY_PERIOD[timeFilter];
  const liveWaiting = orders.filter((o) => o.sector === 'triagem').length;
  const activeTimers = orders.filter((o) => o.timerRunning).length;

  const [modalOpen, setModalOpen] = useState(false);
  const [plate, setPlate] = useState('');
  const [model, setModel] = useState('');
  const [vehicleClass, setVehicleClass] = useState<VehicleClass>('Sedan');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [service, setService] = useState('Lavagem Completa');
  const [price, setPrice] = useState('75');
  const [noSilicone, setNoSilicone] = useState(false);
  const [uvFosco, setUvFosco] = useState(false);
  const [ceraLiquida, setCeraLiquida] = useState(false);

  const handleNewCarSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!plate.trim() || !model.trim()) {
      showToast('⚠️ Informe pelo menos a placa e o modelo do carro.');
      return;
    }

    const tags = [];
    if (noSilicone) {
      tags.push({ id: 'no-silicone', label: '🚫 SEM SILICONE NO PAINEL', critical: true });
    }
    if (uvFosco) {
      tags.push({ id: 'uv-fosco', label: '✨ Proteção UV Fosca' });
    }
    if (ceraLiquida) {
      tags.push({ id: 'cera', label: '💧 Cera Líquida' });
    }

    const now = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    addOrder({
      plate: plate.trim().toUpperCase(),
      model: model.trim(),
      vehicleClass,
      customerName: customerName.trim() || 'Cliente Balcão',
      customerPhone: customerPhone.replace(/\D/g, '') || '5521999990000',
      service,
      price: Number(price.replace(',', '.')) || 75,
      sector: 'triagem',
      tags,
      validityLabel: 'Entrada Balcão',
      origin: 'Balcão',
      scheduledTime: now,
      progress: 10,
    });

    setPlate('');
    setModel('');
    setCustomerName('');
    setCustomerPhone('');
    setNoSilicone(false);
    setUvFosco(false);
    setCeraLiquida(false);
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
            Cockpit Operacional & Pátio Ao Vivo
          </h1>
          <p className="text-sm text-text-muted">
            Período selecionado: <strong className="text-text-primary">{timeFilter}</strong> &bull;
            Acompanhe os 4 setores e preferências de acabamento em tempo real.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-accent-primary px-4 py-2.5 text-sm font-extrabold text-white shadow-md shadow-accent-primary/25 transition hover:opacity-95"
        >
          <Plus className="h-4 w-4" /> Nova Entrada de Carro
        </button>
      </div>

      {/* 6 KPIs Principais */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {/* 1. Carros Lavados */}
        <div className="rounded-2xl border border-subtle bg-surface p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-text-muted">Carros Lavados</span>
            <Car className="h-4 w-4 text-accent-primary" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-data text-2xl font-extrabold">{kpi.washed}</span>
            <span className="rounded-md bg-emerald-500/15 px-1.5 py-0.5 text-[11px] font-bold text-emerald-600 dark:text-emerald-300">
              {kpi.washedDelta}
            </span>
          </div>
          {/* Mini-sparkline */}
          <div className="mt-3 flex h-6 items-end gap-1">
            {kpi.sparkline.map((v, i) => {
              const max = Math.max(...kpi.sparkline, 1);
              return (
                <div
                  key={i}
                  className="flex-1 rounded-t bg-accent-secondary/70"
                  style={{ height: `${Math.max(20, Math.round((v / max) * 100))}%` }}
                />
              );
            })}
          </div>
        </div>

        {/* 2. Carros Aguardando */}
        <div className="rounded-2xl border border-subtle bg-surface p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-text-muted">Aguardando (Fila)</span>
            <Clock className="h-4 w-4 text-amber-500" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-data text-2xl font-extrabold text-amber-600 dark:text-amber-400">
              {liveWaiting}
            </span>
            <span className="text-xs text-text-muted">no pátio</span>
          </div>
          <p className="mt-3 text-xs text-text-muted">
            Espera média: <strong className="font-data text-text-primary">{kpi.avgWaitMin} min</strong>
          </p>
        </div>

        {/* 3. Carros Agendados */}
        <div className="rounded-2xl border border-subtle bg-surface p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-text-muted">Carros Agendados</span>
            <CalendarCheck className="h-4 w-4 text-accent-primary" />
          </div>
          <div className="mt-2 font-data text-2xl font-extrabold">{kpi.scheduled}</div>
          <div className="mt-3 flex items-center gap-2 text-[11px] font-bold">
            <span className="rounded-md bg-accent-primary/15 px-2 py-0.5 text-accent-primary">
              WhatsApp: {kpi.scheduledAi}
            </span>
            <span className="rounded-md bg-subtle px-2 py-0.5 text-text-primary">
              Balcão: {kpi.scheduledCounter}
            </span>
          </div>
        </div>

        {/* 4. Clientes Ativos & Faturamento */}
        <div className="rounded-2xl border border-subtle bg-surface p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-text-muted">Faturamento & Clientes</span>
            <Users className="h-4 w-4 text-emerald-500" />
          </div>
          <div className="mt-2 font-data text-2xl font-extrabold text-emerald-600 dark:text-emerald-400">
            {formatBRL(kpi.revenue)}
          </div>
          <p className="mt-3 text-xs text-text-muted">
            <strong className="font-data text-text-primary">{kpi.activeCustomers}</strong> clientes &bull; Ticket{' '}
            <strong className="font-data text-text-primary">{formatBRL(kpi.avgTicket)}</strong>
          </p>
        </div>

        {/* 5. Conversão WhatsApp */}
        <div className="rounded-2xl border border-subtle bg-surface p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-text-muted">Conversão WhatsApp</span>
            <Bot className="h-4 w-4 text-accent-secondary" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-data text-2xl font-extrabold text-accent-primary">
              {kpi.aiConversionPct}%
            </span>
            <span className="text-xs text-text-muted">({kpi.aiSales} vendas)</span>
          </div>
          <p className="mt-3 text-xs text-text-muted">
            <strong className="font-data text-text-primary">{kpi.aiChats}</strong> atendimentos via WhatsApp
          </p>
        </div>

        {/* 6. Tempo Médio & SLA (Cronômetro) */}
        <div className="rounded-2xl border border-subtle bg-surface p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-text-muted">Tempo Médio & SLA</span>
            <Timer className="h-4 w-4 text-accent-primary" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-data text-2xl font-extrabold text-text-primary">
              {kpi.avgWashMin}m
            </span>
            <span className="rounded-md bg-emerald-500/15 px-1.5 py-0.5 text-[11px] font-bold text-emerald-600 dark:text-emerald-300">
              {kpi.slaPct}% SLA
            </span>
          </div>
          <p className="mt-3 text-xs text-text-muted">
            <strong className="font-data text-accent-primary">{activeTimers}</strong> cronômetros ativos agora
          </p>
        </div>
      </div>

      {/* Gráfico Recharts + Produtividade por Lavador */}
      <div className="grid gap-5 lg:grid-cols-12">
        <div className="rounded-2xl border border-subtle bg-surface p-5 shadow-sm lg:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="font-display text-base font-extrabold">
                Desempenho de Faturamento ({timeFilter})
              </h2>
              <p className="text-xs text-text-muted">
                Evolução consolidada por período selecionado
              </p>
            </div>
            <TrendingUp className="h-5 w-5 text-accent-primary" />
          </div>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={kpi.chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(109,130,134,0.2)" />
                <XAxis dataKey="label" stroke="var(--text-muted)" fontSize={12} />
                <YAxis stroke="var(--text-muted)" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--bg-surface)',
                    borderColor: 'var(--bg-subtle)',
                    borderRadius: 12,
                    fontSize: 12,
                  }}
                />
                <Bar dataKey="faturamento" name="Faturamento (R$)" fill="#007f91" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Produtividade por Lavador */}
        <div className="rounded-2xl border border-subtle bg-surface p-5 shadow-sm lg:col-span-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="font-display text-base font-extrabold">
                Produtividade por Lavador
              </h2>
              <p className="text-xs text-text-muted">
                Tempo médio, carros concluídos e pontualidade (SLA)
              </p>
            </div>
            <Award className="h-5 w-5 text-accent-primary" />
          </div>

          <div className="space-y-2.5">
            {washers.map((w) => {
              const activeOrder = orders.find(
                (o) => o.washerId === w.id && o.timerRunning
              );
              return (
                <div
                  key={w.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-subtle bg-canvas px-3 py-2.5"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-accent-primary/15 font-display text-xs font-extrabold text-accent-primary">
                      {w.avatarInitials}
                    </div>
                    <div className="min-w-0">
                      <div className="truncate text-xs font-extrabold text-text-primary">
                        {w.name}
                      </div>
                      <div className="truncate text-[11px] text-text-muted">
                        {activeOrder ? (
                          <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                            ● Em serviço: {activeOrder.plate}
                          </span>
                        ) : (
                          <span>○ Livre no pátio</span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-3 text-right">
                    <div>
                      <div className="font-data text-xs font-extrabold text-text-primary">
                        {w.completedToday} carros
                      </div>
                      <div className="font-data text-[10.5px] text-text-muted">
                        Média {w.avgMinutesToday}m
                      </div>
                    </div>
                    <span
                      className={`font-data rounded-lg px-2 py-1 text-[11px] font-extrabold ${
                        w.slaPctToday >= 90
                          ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                          : 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                      }`}
                    >
                      {w.slaPctToday}%
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Pátio Ao Vivo — 4 Setores */}
      <div>
        <div className="mb-3 flex items-center justify-between">
          <div>
            <h2 className="font-display text-lg font-extrabold">
              Pátio Ao Vivo — Separação por Setor Operacional
            </h2>
            <p className="text-xs text-text-muted">
              Clique para avançar o veículo de box. Ao mover para <b>Pronto</b>, o aviso automático de WhatsApp é disparado.
            </p>
          </div>
        </div>
        <SectorBoard />
      </div>

      {/* Modal: Nova Entrada de Carro */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl border border-subtle bg-surface p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-subtle pb-3">
              <div>
                <h2 className="font-display text-lg font-extrabold">🚘 Nova Entrada de Carro</h2>
                <p className="text-xs text-text-muted">
                  O veículo entra imediatamente no Setor 1 (Triagem / Fila).
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1.5 text-text-muted hover:bg-subtle hover:text-text-primary"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleNewCarSubmit} className="mt-4 space-y-3.5">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-bold text-text-muted">Placa *</label>
                  <input
                    type="text"
                    required
                    placeholder="Ex: ABC-1D23"
                    value={plate}
                    onChange={(e) => setPlate(e.target.value)}
                    className="w-full rounded-xl border border-subtle bg-canvas px-3 py-2 font-data text-sm uppercase text-text-primary outline-none focus:border-accent-primary"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-text-muted">Modelo *</label>
                  <input
                    type="text"
                    required
                    placeholder="Ex: Honda Civic"
                    value={model}
                    onChange={(e) => setModel(e.target.value)}
                    className="w-full rounded-xl border border-subtle bg-canvas px-3 py-2 text-sm text-text-primary outline-none focus:border-accent-primary"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-bold text-text-muted">Porte</label>
                  <select
                    value={vehicleClass}
                    onChange={(e) => setVehicleClass(e.target.value as VehicleClass)}
                    className="w-full rounded-xl border border-subtle bg-canvas px-3 py-2 text-sm text-text-primary outline-none focus:border-accent-primary"
                  >
                    <option value="Hatch">Hatch</option>
                    <option value="Sedan">Sedan</option>
                    <option value="SUV">SUV</option>
                    <option value="Pickup">Pickup</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-text-muted">Valor (R$)</label>
                  <input
                    type="text"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className="w-full rounded-xl border border-subtle bg-canvas px-3 py-2 font-data text-sm text-text-primary outline-none focus:border-accent-primary"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-text-muted">Serviço</label>
                <select
                  value={service}
                  onChange={(e) => {
                    const val = e.target.value;
                    setService(val);
                    if (SERVICE_PRESETS[val]) setPrice(String(SERVICE_PRESETS[val]));
                  }}
                  className="w-full rounded-xl border border-subtle bg-canvas px-3 py-2 text-sm text-text-primary outline-none focus:border-accent-primary"
                >
                  {Object.keys(SERVICE_PRESETS).map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-bold text-text-muted">Nome do Cliente</label>
                  <input
                    type="text"
                    placeholder="Ex: Carlos Silva"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full rounded-xl border border-subtle bg-canvas px-3 py-2 text-sm text-text-primary outline-none focus:border-accent-primary"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-text-muted">WhatsApp</label>
                  <input
                    type="text"
                    placeholder="(21) 99999-0000"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    className="w-full rounded-xl border border-subtle bg-canvas px-3 py-2 text-sm text-text-primary outline-none focus:border-accent-primary"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold text-text-muted">
                  Alertas & Preferências
                </label>
                <div className="flex flex-wrap gap-2">
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-red-500/30 bg-red-500/10 px-2.5 py-1.5 text-xs font-bold text-red-600 dark:text-red-300">
                    <input
                      type="checkbox"
                      checked={noSilicone}
                      onChange={(e) => setNoSilicone(e.target.checked)}
                    />
                    🚫 SEM SILICONE NO PAINEL
                  </label>
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-subtle bg-canvas px-2.5 py-1.5 text-xs font-bold text-text-primary">
                    <input
                      type="checkbox"
                      checked={uvFosco}
                      onChange={(e) => setUvFosco(e.target.checked)}
                    />
                    ✨ Proteção UV Fosca
                  </label>
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-subtle bg-canvas px-2.5 py-1.5 text-xs font-bold text-text-primary">
                    <input
                      type="checkbox"
                      checked={ceraLiquida}
                      onChange={(e) => setCeraLiquida(e.target.checked)}
                    />
                    💧 Cera Líquida
                  </label>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-subtle px-4 py-2 text-xs font-bold text-text-muted hover:text-text-primary"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-accent-primary px-5 py-2 text-xs font-extrabold text-white shadow-md shadow-accent-primary/25 transition hover:opacity-95"
                >
                  Registrar Entrada no Pátio
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

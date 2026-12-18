'use client';

import { useState } from 'react';
import {
  Award,
  Backpack,
  Bot,
  CalendarCheck,
  Car,
  Check,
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
import { SectorId, VehicleClass } from '@/types/tanovo';

const SERVICE_PRESETS: Record<string, { prices: Record<VehicleClass, number>; durationMin: number }> = {
  'Lavagem Completa': {
    prices: { Hatch: 65, Sedan: 75, SUV: 95, Pickup: 110 },
    durationMin: 45,
  },
  'Lavagem Simples': {
    prices: { Hatch: 45, Sedan: 50, SUV: 65, Pickup: 75 },
    durationMin: 30,
  },
  'Só Aspiração': {
    prices: { Hatch: 35, Sedan: 40, SUV: 50, Pickup: 55 },
    durationMin: 20,
  },
  'Higienização Interna': {
    prices: { Hatch: 160, Sedan: 180, SUV: 220, Pickup: 250 },
    durationMin: 90,
  },
  'Polimento Técnico': {
    prices: { Hatch: 300, Sedan: 350, SUV: 420, Pickup: 480 },
    durationMin: 120,
  },
};

export default function DashboardPage() {
  const {
    timeFilter,
    orders,
    washers,
    addOrder,
    addBelonging,
    toggleBelongingReturned,
    showToast,
  } = useTaNovo();
  const kpi = KPI_BY_PERIOD[timeFilter];
  const liveWaiting = orders.filter((o) => o.sector === 'triagem').length;
  const activeTimers = orders.filter((o) => o.timerRunning).length;

  // Registro rápido de pertences no painel
  const [belOrderId, setBelOrderId] = useState(orders[0]?.id ?? '');
  const [belDesc, setBelDesc] = useState('');
  const [belLoc, setBelLoc] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [plate, setPlate] = useState('');
  const [model, setModel] = useState('');
  const [vehicleClass, setVehicleClass] = useState<VehicleClass>('Sedan');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [service, setService] = useState('Lavagem Completa');
  const [price, setPrice] = useState('75');
  const [targetMinutes, setTargetMinutes] = useState('45');
  const [washerId, setWasherId] = useState('');
  const [initialSector, setInitialSector] = useState<SectorId>('triagem');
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

    const selectedWasher = washers.find((w) => w.id === washerId);
    const startTimerNow = initialSector === 'lavagem';
    const now = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

    addOrder({
      plate: plate.trim().toUpperCase(),
      model: model.trim(),
      vehicleClass,
      customerName: customerName.trim() || 'Cliente Balcão',
      customerPhone: customerPhone.replace(/\D/g, '') || '5521999990000',
      service,
      price: Number(price.replace(',', '.')) || 75,
      sector: initialSector,
      tags,
      validityLabel: 'Entrada Balcão',
      origin: 'Balcão',
      scheduledTime: now,
      progress: initialSector === 'lavagem' ? 50 : 10,
      washerId: selectedWasher?.id,
      washerName: selectedWasher?.name,
      targetMinutes: Number(targetMinutes) || 45,
      elapsedSeconds: 0,
      timerRunning: startTimerNow,
      timerStartedAt: startTimerNow ? Date.now() : null,
    });

    setPlate('');
    setModel('');
    setCustomerName('');
    setCustomerPhone('');
    setWasherId('');
    setInitialSector('triagem');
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

      {/* Achados & Pertences nos Veículos */}
      <section className="rounded-2xl border border-subtle bg-surface p-5 shadow-sm">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400">
              <Backpack className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-lg font-extrabold">
                Pertences Encontrados nos Veículos
              </h2>
              <p className="text-xs text-text-muted">
                Registre objetos encontrados pelos lavadores e controle a devolução ao cliente.
              </p>
            </div>
          </div>
          <span className="rounded-full bg-amber-500/15 px-3 py-1 text-xs font-bold text-amber-700 dark:text-amber-300">
            {orders.reduce(
              (acc, o) => acc + (o.belongings ?? []).filter((b) => !b.returned).length,
              0
            )}{' '}
            pendente(s) de devolução
          </span>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!belOrderId || !belDesc.trim()) return;
            const targetOrder = orders.find((o) => o.id === belOrderId);
            addBelonging(belOrderId, {
              description: belDesc,
              location: belLoc,
              foundBy: targetOrder?.washerName || 'Lavador',
            });
            setBelDesc('');
            setBelLoc('');
          }}
          className="mb-4 grid grid-cols-1 gap-2.5 rounded-xl border border-subtle bg-canvas p-3.5 sm:grid-cols-4"
        >
          <select
            value={belOrderId}
            onChange={(e) => setBelOrderId(e.target.value)}
            className="rounded-xl border border-subtle bg-surface px-3 py-2 text-xs font-bold outline-none focus:border-accent-primary"
          >
            {orders.map((o) => (
              <option key={o.id} value={o.id}>
                {o.plate} • {o.model} ({o.customerName})
              </option>
            ))}
          </select>
          <input
            type="text"
            required
            value={belDesc}
            onChange={(e) => setBelDesc(e.target.value)}
            placeholder="Pertence (ex: Óculos, carteira, chave...)"
            className="rounded-xl border border-subtle bg-surface px-3 py-2 text-xs outline-none focus:border-accent-primary"
          />
          <input
            type="text"
            value={belLoc}
            onChange={(e) => setBelLoc(e.target.value)}
            placeholder="Local (ex: Banco de trás / Console)"
            className="rounded-xl border border-subtle bg-surface px-3 py-2 text-xs outline-none focus:border-accent-primary"
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-accent-primary px-4 py-2 text-xs font-bold text-white shadow-sm hover:opacity-95"
          >
            <Plus className="h-3.5 w-3.5" /> Registrar Pertence
          </button>
        </form>

        <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
          {orders.flatMap((o) =>
            (o.belongings ?? []).map((item) => (
              <div
                key={item.id}
                className={`flex items-center justify-between gap-3 rounded-xl border p-3 text-xs ${
                  item.returned
                    ? 'border-emerald-500/25 bg-emerald-500/5 text-text-muted'
                    : 'border-amber-500/35 bg-amber-500/10 text-text-primary'
                }`}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-data rounded bg-surface px-1.5 py-0.5 text-[10px] font-bold">
                      {o.plate}
                    </span>
                    <span className={`font-bold ${item.returned ? 'line-through' : ''}`}>
                      {item.description}
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] text-text-muted">
                    {o.model} ({o.customerName})
                    {item.location ? ` • ${item.location}` : ''}
                    {item.foundBy ? ` • Achado por ${item.foundBy}` : ''} ({item.foundAt})
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => toggleBelongingReturned(o.id, item.id)}
                  className={`inline-flex shrink-0 items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-bold ${
                    item.returned
                      ? 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300'
                      : 'bg-surface text-text-primary shadow-sm hover:bg-emerald-500/20'
                  }`}
                >
                  <Check className="h-3.5 w-3.5" />
                  {item.returned ? 'Devolvido' : 'Marcar Devolvido'}
                </button>
              </div>
            ))
          )}
        </div>
      </section>

      {/* Modal: Nova Entrada de Carro */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-subtle bg-surface p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-subtle pb-3">
              <div>
                <h2 className="font-display text-lg font-extrabold">🚘 Nova Entrada de Carro</h2>
                <p className="text-xs text-text-muted">
                  Cadastre o veículo, defina o lavador responsável e escolha se entra na fila ou direto na lavagem.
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

            <form onSubmit={handleNewCarSubmit} className="mt-4 space-y-4">
              {/* Etapa 1: Veículo e Serviço */}
              <div className="space-y-3 rounded-xl border border-subtle bg-canvas/50 p-3.5">
                <div className="text-[11px] font-extrabold uppercase tracking-wider text-accent-primary">
                  1. Veículo &amp; Serviço
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-xs font-bold text-text-muted">Placa *</label>
                    <input
                      type="text"
                      required
                      placeholder="Ex: ABC-1D23"
                      value={plate}
                      onChange={(e) => setPlate(e.target.value)}
                      className="w-full rounded-xl border border-subtle bg-surface px-3 py-2 font-data text-sm uppercase text-text-primary outline-none focus:border-accent-primary"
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
                      className="w-full rounded-xl border border-subtle bg-surface px-3 py-2 text-sm text-text-primary outline-none focus:border-accent-primary"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-xs font-bold text-text-muted">Porte</label>
                    <select
                      value={vehicleClass}
                      onChange={(e) => {
                        const nextClass = e.target.value as VehicleClass;
                        setVehicleClass(nextClass);
                        const preset = SERVICE_PRESETS[service];
                        if (preset) setPrice(String(preset.prices[nextClass]));
                      }}
                      className="w-full rounded-xl border border-subtle bg-surface px-3 py-2 text-sm text-text-primary outline-none focus:border-accent-primary"
                    >
                      <option value="Hatch">Hatch</option>
                      <option value="Sedan">Sedan</option>
                      <option value="SUV">SUV</option>
                      <option value="Pickup">Pickup</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold text-text-muted">Serviço</label>
                    <select
                      value={service}
                      onChange={(e) => {
                        const val = e.target.value;
                        setService(val);
                        const preset = SERVICE_PRESETS[val];
                        if (preset) {
                          setPrice(String(preset.prices[vehicleClass]));
                          setTargetMinutes(String(preset.durationMin));
                        }
                      }}
                      className="w-full rounded-xl border border-subtle bg-surface px-3 py-2 text-sm text-text-primary outline-none focus:border-accent-primary"
                    >
                      {Object.keys(SERVICE_PRESETS).map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-xs font-bold text-text-muted">Valor (R$)</label>
                    <input
                      type="text"
                      value={price}
                      onChange={(e) => setPrice(e.target.value)}
                      className="w-full rounded-xl border border-subtle bg-surface px-3 py-2 font-data text-sm text-text-primary outline-none focus:border-accent-primary"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold text-text-muted">Meta de Tempo (min)</label>
                    <input
                      type="number"
                      min={10}
                      max={240}
                      value={targetMinutes}
                      onChange={(e) => setTargetMinutes(e.target.value)}
                      className="w-full rounded-xl border border-subtle bg-surface px-3 py-2 font-data text-sm text-text-primary outline-none focus:border-accent-primary"
                    />
                  </div>
                </div>
              </div>

              {/* Etapa 2: Lavador Responsável & Setor */}
              <div className="space-y-3 rounded-xl border border-subtle bg-canvas/50 p-3.5">
                <div className="text-[11px] font-extrabold uppercase tracking-wider text-accent-primary">
                  2. Lavador Responsável &amp; Início
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-bold text-text-muted">
                      Lavador Responsável
                    </label>
                    <select
                      value={washerId}
                      onChange={(e) => setWasherId(e.target.value)}
                      className="w-full rounded-xl border border-subtle bg-surface px-3 py-2 text-sm text-text-primary outline-none focus:border-accent-primary"
                    >
                      <option value="">Definir depois na fila</option>
                      {washers.map((w) => {
                        const busy = orders.find((o) => o.washerId === w.id && o.timerRunning);
                        return (
                          <option key={w.id} value={w.id}>
                            {w.name} {busy ? `(Em serviço: ${busy.plate})` : '(Livre)'}
                          </option>
                        );
                      })}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold text-text-muted">
                      Entrar em qual setor?
                    </label>
                    <select
                      value={initialSector}
                      onChange={(e) => setInitialSector(e.target.value as SectorId)}
                      className="w-full rounded-xl border border-subtle bg-surface px-3 py-2 text-sm text-text-primary outline-none focus:border-accent-primary"
                    >
                      <option value="triagem">1. Triagem / Fila (Aguardando)</option>
                      <option value="lavagem">2. Lavagem (Iniciar cronômetro já)</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Etapa 3: Cliente & Alertas */}
              <div className="space-y-3 rounded-xl border border-subtle bg-canvas/50 p-3.5">
                <div className="text-[11px] font-extrabold uppercase tracking-wider text-accent-primary">
                  3. Cliente &amp; Preferências
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-xs font-bold text-text-muted">Nome do Cliente</label>
                    <input
                      type="text"
                      placeholder="Ex: Carlos Silva"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      className="w-full rounded-xl border border-subtle bg-surface px-3 py-2 text-sm text-text-primary outline-none focus:border-accent-primary"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold text-text-muted">WhatsApp</label>
                    <input
                      type="text"
                      placeholder="(21) 99999-0000"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      className="w-full rounded-xl border border-subtle bg-surface px-3 py-2 text-sm text-text-primary outline-none focus:border-accent-primary"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-bold text-text-muted">
                    Alertas &amp; Preferências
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
                    <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-subtle bg-surface px-2.5 py-1.5 text-xs font-bold text-text-primary">
                      <input
                        type="checkbox"
                        checked={uvFosco}
                        onChange={(e) => setUvFosco(e.target.checked)}
                      />
                      ✨ Proteção UV Fosca
                    </label>
                    <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-subtle bg-surface px-2.5 py-1.5 text-xs font-bold text-text-primary">
                      <input
                        type="checkbox"
                        checked={ceraLiquida}
                        onChange={(e) => setCeraLiquida(e.target.checked)}
                      />
                      💧 Cera Líquida
                    </label>
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-1">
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
                  {initialSector === 'lavagem'
                    ? 'Registrar & Iniciar Lavagem'
                    : 'Registrar na Fila (Triagem)'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

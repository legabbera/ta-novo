'use client';

import {
  Award,
  Bot,
  CalendarCheck,
  Car,
  Clock,
  Timer,
  TrendingUp,
  Users,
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

export default function DashboardPage() {
  const { timeFilter, orders, washers } = useTaNovo();
  const kpi = KPI_BY_PERIOD[timeFilter];
  const liveWaiting = orders.filter((o) => o.sector === 'triagem').length;
  const activeTimers = orders.filter((o) => o.timerRunning).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
            Cockpit Operacional & Pátio Ao Vivo
          </h1>
          <p className="text-sm text-text-muted">
            Período selecionado: <strong className="text-text-primary">{timeFilter}</strong> &bull;
            Acompanhe os 4 setores e preferências de acabamento em tempo real.
          </p>
        </div>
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
              IA: {kpi.scheduledAi}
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

        {/* 5. Conversão WhatsApp & IA */}
        <div className="rounded-2xl border border-subtle bg-surface p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-text-muted">Conversão WhatsApp IA</span>
            <Bot className="h-4 w-4 text-accent-secondary" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-data text-2xl font-extrabold text-accent-primary">
              {kpi.aiConversionPct}%
            </span>
            <span className="text-xs text-text-muted">({kpi.aiSales} vendas)</span>
          </div>
          <p className="mt-3 text-xs text-text-muted">
            <strong className="font-data text-text-primary">{kpi.aiChats}</strong> atendimentos pela IA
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
    </div>
  );
}

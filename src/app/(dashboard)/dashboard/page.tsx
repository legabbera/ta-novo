'use client';

import {
  Bot,
  CalendarCheck,
  Car,
  Clock,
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
  const { timeFilter, orders } = useTaNovo();
  const kpi = KPI_BY_PERIOD[timeFilter];
  const liveWaiting = orders.filter((o) => o.sector === 'triagem').length;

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

      {/* 5 KPIs Principais */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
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
      </div>

      {/* Gráfico Recharts de Volume & Faturamento */}
      <div className="rounded-2xl border border-subtle bg-surface p-5 shadow-sm">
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

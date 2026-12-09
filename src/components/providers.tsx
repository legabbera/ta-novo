'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { ThemeProvider } from 'next-themes';
import {
  CustomerProfile,
  InventoryItem,
  SectorId,
  Tenant,
  TimeFilter,
  VehicleOrder,
  Washer,
} from '@/types/tanovo';
import {
  INITIAL_CUSTOMERS,
  INITIAL_INVENTORY,
  INITIAL_ORDERS,
  INITIAL_WASHERS,
} from '@/lib/mock-data';
import { DEFAULT_TENANT } from '@/lib/tenant';

interface TaNovoContextValue {
  tenant: Tenant;
  timeFilter: TimeFilter;
  setTimeFilter: (t: TimeFilter) => void;
  orders: VehicleOrder[];
  washers: Washer[];
  moveOrder: (orderId: string, nextSector: SectorId) => void;
  addOrder: (order: Omit<VehicleOrder, 'id'>) => void;
  toggleOrderTimer: (orderId: string) => void;
  resetOrderTimer: (orderId: string) => void;
  assignWasher: (orderId: string, washerId: string) => void;
  inventory: InventoryItem[];
  updateInventoryQty: (id: string, delta: number) => void;
  customers: CustomerProfile[];
  addStamp: (customerId: string) => void;
  aiEnabled: boolean;
  setAiEnabled: (v: boolean) => void;
  toastMessage: string | null;
  showToast: (msg: string) => void;
}

const TaNovoContext = createContext<TaNovoContextValue | null>(null);

export function Providers({ children }: { children: React.ReactNode }) {
  const [tenant] = useState<Tenant>(DEFAULT_TENANT);
  const [timeFilter, setTimeFilter] = useState<TimeFilter>('Hoje');
  const [orders, setOrders] = useState<VehicleOrder[]>(INITIAL_ORDERS);
  const [washers, setWashers] = useState<Washer[]>(INITIAL_WASHERS);
  const [inventory, setInventory] = useState<InventoryItem[]>(INITIAL_INVENTORY);
  const [customers, setCustomers] = useState<CustomerProfile[]>(INITIAL_CUSTOMERS);
  const [aiEnabled, setAiEnabled] = useState<boolean>(true);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Tick de 1 segundo para atualizar os cronômetros ativos no pátio
  useEffect(() => {
    const interval = setInterval(() => {
      setOrders((prev) =>
        prev.map((o) =>
          o.timerRunning
            ? { ...o, elapsedSeconds: (o.elapsedSeconds ?? 0) + 1 }
            : o
        )
      );
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
    }, 3500);
  };

  const moveOrder = (orderId: string, nextSector: SectorId) => {
    const progressMap: Record<SectorId, number> = {
      triagem: 15,
      lavagem: 50,
      acabamento: 80,
      pronto: 100,
    };
    setOrders((prev) =>
      prev.map((o) => {
        if (o.id !== orderId) return o;
        if (nextSector === 'pronto') {
          // Para o cronômetro automaticamente e atualiza a produtividade do lavador
          if (o.washerId) {
            const finalMin = Math.max(1, Math.round((o.elapsedSeconds ?? 1800) / 60));
            const target = o.targetMinutes ?? 45;
            const onTime = finalMin <= target;
            setWashers((ws) =>
              ws.map((w) => {
                if (w.id !== o.washerId) return w;
                const nextCount = w.completedToday + 1;
                const nextAvg = Math.round(
                  (w.avgMinutesToday * w.completedToday + finalMin) / nextCount
                );
                const nextSla = Math.round(
                  (w.slaPctToday * w.completedToday + (onTime ? 100 : 0)) / nextCount
                );
                return {
                  ...w,
                  completedToday: nextCount,
                  avgMinutesToday: nextAvg,
                  slaPctToday: nextSla,
                };
              })
            );
          }
          showToast(
            `✅ ${o.model} (${o.plate}) PRONTO! Cronômetro encerrado e WhatsApp IA disparado para ${o.customerName}.`
          );
          return {
            ...o,
            sector: nextSector,
            progress: progressMap[nextSector],
            timerRunning: false,
          };
        }

        if (nextSector === 'lavagem') {
          showToast(
            `⏱️ ${o.model} (${o.plate}) entrou no Box de Lavagem — cronômetro iniciado!`
          );
          return {
            ...o,
            sector: nextSector,
            progress: progressMap[nextSector],
            timerRunning: true,
          };
        }

        showToast(`🚘 ${o.model} (${o.plate}) avançou de setor!`);
        return { ...o, sector: nextSector, progress: progressMap[nextSector] };
      })
    );
  };

  const toggleOrderTimer = (orderId: string) => {
    setOrders((prev) =>
      prev.map((o) => {
        if (o.id !== orderId) return o;
        const nextRunning = !o.timerRunning;
        showToast(
          nextRunning
            ? `▶ Cronômetro iniciado: ${o.model} (${o.plate})`
            : `⏸ Cronômetro pausado: ${o.model} (${o.plate})`
        );
        return { ...o, timerRunning: nextRunning };
      })
    );
  };

  const resetOrderTimer = (orderId: string) => {
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId ? { ...o, elapsedSeconds: 0, timerRunning: false } : o
      )
    );
  };

  const assignWasher = (orderId: string, washerId: string) => {
    const found = washers.find((w) => w.id === washerId);
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? {
              ...o,
              washerId: found?.id,
              washerName: found?.name,
            }
          : o
      )
    );
    if (found) {
      showToast(`👤 Lavador ${found.name} atribuído ao veículo.`);
    }
  };

  const addOrder = (order: Omit<VehicleOrder, 'id'>) => {
    const novo: VehicleOrder = {
      ...order,
      id: `ord-${Date.now()}`,
      tenantId: tenant.id,
      targetMinutes: order.targetMinutes ?? 45,
      elapsedSeconds: order.elapsedSeconds ?? 0,
      timerRunning: order.timerRunning ?? false,
    };
    setOrders((prev) => [novo, ...prev]);
    showToast(`🎉 Novo agendamento: ${novo.model} (${novo.plate}) adicionado ao Pátio!`);
  };

  const updateInventoryQty = (id: string, delta: number) => {
    setInventory((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, quantity: Math.max(0, item.quantity + delta) } : item
      )
    );
  };

  const addStamp = (customerId: string) => {
    setCustomers((prev) =>
      prev.map((c) => {
        if (c.id !== customerId) return c;
        const nextStamps = c.stamps >= 10 ? 1 : c.stamps + 1;
        showToast(
          nextStamps === 10
            ? `🏆 ${c.name} completou 10/10 selos no Clube Tá Novo! Lavagem Grátis liberada!`
            : `⭐ Selo adicionado para ${c.name} (${nextStamps}/10).`
        );
        return { ...c, stamps: nextStamps };
      })
    );
  };

  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="light"
      enableSystem={false}
      storageKey="tanovo-theme"
    >
      <TaNovoContext.Provider
        value={{
          tenant,
          timeFilter,
          setTimeFilter,
          orders,
          washers,
          moveOrder,
          addOrder,
          toggleOrderTimer,
          resetOrderTimer,
          assignWasher,
          inventory,
          updateInventoryQty,
          customers,
          addStamp,
          aiEnabled,
          setAiEnabled,
          toastMessage,
          showToast,
        }}
      >
        {children}
        {toastMessage && (
          <div className="fixed bottom-5 right-5 z-50 max-w-sm rounded-xl border border-accent-secondary/40 bg-[#16333b] px-4 py-3 text-sm font-medium text-white shadow-2xl">
            {toastMessage}
          </div>
        )}
      </TaNovoContext.Provider>
    </ThemeProvider>
  );
}

export function useTaNovo() {
  const ctx = useContext(TaNovoContext);
  if (!ctx) throw new Error('useTaNovo deve ser usado dentro de Providers');
  return ctx;
}

'use client';

import React, { createContext, useContext, useState } from 'react';
import { ThemeProvider } from 'next-themes';
import {
  CustomerProfile,
  InventoryItem,
  SectorId,
  TimeFilter,
  VehicleOrder,
} from '@/types/tanovo';
import {
  INITIAL_CUSTOMERS,
  INITIAL_INVENTORY,
  INITIAL_ORDERS,
} from '@/lib/mock-data';

interface TaNovoContextValue {
  timeFilter: TimeFilter;
  setTimeFilter: (t: TimeFilter) => void;
  orders: VehicleOrder[];
  moveOrder: (orderId: string, nextSector: SectorId) => void;
  addOrder: (order: Omit<VehicleOrder, 'id'>) => void;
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
  const [timeFilter, setTimeFilter] = useState<TimeFilter>('Hoje');
  const [orders, setOrders] = useState<VehicleOrder[]>(INITIAL_ORDERS);
  const [inventory, setInventory] = useState<InventoryItem[]>(INITIAL_INVENTORY);
  const [customers, setCustomers] = useState<CustomerProfile[]>(INITIAL_CUSTOMERS);
  const [aiEnabled, setAiEnabled] = useState<boolean>(true);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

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
          showToast(
            `✅ ${o.model} (${o.plate}) movido para PRONTO! Mensagem WhatsApp IA disparada para ${o.customerName}.`
          );
        } else {
          showToast(`🚘 ${o.model} (${o.plate}) avançou de setor!`);
        }
        return { ...o, sector: nextSector, progress: progressMap[nextSector] };
      })
    );
  };

  const addOrder = (order: Omit<VehicleOrder, 'id'>) => {
    const novo: VehicleOrder = { ...order, id: `ord-${Date.now()}` };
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
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false} storageKey="tanovo-theme">
      <TaNovoContext.Provider
        value={{
          timeFilter,
          setTimeFilter,
          orders,
          moveOrder,
          addOrder,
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

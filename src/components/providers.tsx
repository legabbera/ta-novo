'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { ThemeProvider } from 'next-themes';
import {
  CardTerminal,
  CustomerProfile,
  FoundBelonging,
  InventoryItem,
  PaymentTransaction,
  PixConfig,
  SectorId,
  ServiceCatalogItem,
  ServiceModifier,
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
  SERVICE_CATALOG,
  SERVICE_MODIFIERS,
} from '@/lib/mock-data';
import { DEFAULT_TENANT } from '@/lib/tenant';
import { iniciarEscudoAntiClonagem } from '@/utils/anti-clonagem';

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
  addBelonging: (
    orderId: string,
    item: { description: string; location?: string; foundBy?: string }
  ) => void;
  toggleBelongingReturned: (orderId: string, belongingId: string) => void;
  inventory: InventoryItem[];
  updateInventoryQty: (id: string, delta: number) => void;
  addInventoryItem: (item: Omit<InventoryItem, 'id'>) => void;
  deleteInventoryItem: (id: string) => void;
  services: ServiceCatalogItem[];
  addService: (srv: Omit<ServiceCatalogItem, 'id'>) => void;
  deleteService: (id: string) => void;
  modifiers: ServiceModifier[];
  addModifier: (mod: Omit<ServiceModifier, 'id'>) => void;
  deleteModifier: (id: string) => void;
  customers: CustomerProfile[];
  addStamp: (customerId: string) => void;
  aiEnabled: boolean;
  setAiEnabled: (v: boolean) => void;
  pixConfig: PixConfig;
  updatePixConfig: (cfg: PixConfig) => void;
  terminals: CardTerminal[];
  addTerminal: (terminal: Omit<CardTerminal, 'id' | 'createdAt'>) => void;
  toggleTerminal: (id: string) => void;
  deleteTerminal: (id: string) => void;
  transactions: PaymentTransaction[];
  addTransaction: (tx: Omit<PaymentTransaction, 'id' | 'createdAt'>) => void;
  markTransactionPaid: (id: string) => void;
  toastMessage: string | null;
  showToast: (msg: string) => void;
}

const DEFAULT_PIX_CONFIG: PixConfig = {
  keyType: 'cnpj',
  key: '48.123.456/0001-90',
  merchantName: 'Lava a Jato Ta Novo',
  merchantCity: 'Rio de Janeiro',
  gatewayMode: 'estatico',
  autoConfirmWebhook: true,
};

const INITIAL_TERMINALS: CardTerminal[] = [
  {
    id: 'term-1',
    name: 'Point Balcão 01',
    provider: 'Mercado Pago Point',
    serialNumber: 'MP-8841209',
    usage: 'balcao',
    debitFee: 1.99,
    creditFee: 4.74,
    installmentFee: 5.31,
    active: true,
    createdAt: '2026-12-08T09:00:00',
  },
  {
    id: 'term-2',
    name: 'Ton Box Pátio',
    provider: 'Ton / Stone',
    serialNumber: 'TON-302914',
    usage: 'box',
    debitFee: 1.39,
    creditFee: 3.15,
    installmentFee: 4.59,
    active: true,
    createdAt: '2026-12-08T09:30:00',
  },
];

const INITIAL_TRANSACTIONS: PaymentTransaction[] = [
  {
    id: 'tx-101',
    plate: 'BRA2E19',
    customerName: 'Rafael Mendes',
    description: 'Lavagem Detalhada + Cera Líquida',
    method: 'pix',
    grossAmount: 110,
    feeAmount: 0,
    netAmount: 110,
    status: 'pago',
    createdAt: '16/12/2026 10:42',
  },
  {
    id: 'tx-102',
    plate: 'KLM9A44',
    customerName: 'Juliana Costa',
    description: 'Higienização Interna Completa',
    method: 'credito',
    terminalId: 'term-1',
    terminalName: 'Point Balcão 01',
    grossAmount: 240,
    feeAmount: 11.38,
    netAmount: 228.62,
    status: 'pago',
    createdAt: '16/12/2026 11:15',
  },
  {
    id: 'tx-103',
    plate: 'RIO4J88',
    customerName: 'Bruno Almeida',
    description: 'Lavagem Simples (SUV)',
    method: 'pix',
    grossAmount: 85,
    feeAmount: 0,
    netAmount: 85,
    status: 'pendente',
    createdAt: '16/12/2026 13:20',
  },
];

const PAYMENTS_STORAGE_KEY = 'tanovo-payments-v1';
const CATALOG_STORAGE_KEY = 'tanovo-catalog-v1';

const TaNovoContext = createContext<TaNovoContextValue | null>(null);

export function Providers({ children }: { children: React.ReactNode }) {
  const [tenant] = useState<Tenant>(DEFAULT_TENANT);
  const [timeFilter, setTimeFilter] = useState<TimeFilter>('Hoje');
  const [orders, setOrders] = useState<VehicleOrder[]>(INITIAL_ORDERS);
  const [washers, setWashers] = useState<Washer[]>(INITIAL_WASHERS);
  const [inventory, setInventory] = useState<InventoryItem[]>(INITIAL_INVENTORY);
  const [services, setServices] = useState<ServiceCatalogItem[]>(SERVICE_CATALOG);
  const [modifiers, setModifiers] = useState<ServiceModifier[]>(SERVICE_MODIFIERS);
  const [catalogLoaded, setCatalogLoaded] = useState<boolean>(false);
  const [customers, setCustomers] = useState<CustomerProfile[]>(INITIAL_CUSTOMERS);
  const [aiEnabled, setAiEnabled] = useState<boolean>(true);
  const [pixConfig, setPixConfig] = useState<PixConfig>(DEFAULT_PIX_CONFIG);
  const [terminals, setTerminals] = useState<CardTerminal[]>(INITIAL_TERMINALS);
  const [transactions, setTransactions] = useState<PaymentTransaction[]>(INITIAL_TRANSACTIONS);
  const [paymentsLoaded, setPaymentsLoaded] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Ativa blindagem client-side anti-scraper e anti-clonagem
  useEffect(() => {
    iniciarEscudoAntiClonagem();
  }, []);

  // Carrega dados de pagamentos/maquininhas salvos localmente
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(PAYMENTS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed.pixConfig) setPixConfig(parsed.pixConfig);
        if (Array.isArray(parsed.terminals)) setTerminals(parsed.terminals);
        if (Array.isArray(parsed.transactions)) setTransactions(parsed.transactions);
      }
    } catch {
      // ignora erro de leitura do localStorage
    } finally {
      setPaymentsLoaded(true);
    }
  }, []);

  useEffect(() => {
    if (!paymentsLoaded) return;
    try {
      window.localStorage.setItem(
        PAYMENTS_STORAGE_KEY,
        JSON.stringify({ pixConfig, terminals, transactions })
      );
    } catch {
      // ignora erro de escrita do localStorage
    }
  }, [pixConfig, terminals, transactions, paymentsLoaded]);

  // Carrega e persiste catálogo de serviços, modificadores e estoque
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(CATALOG_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed.services)) setServices(parsed.services);
        if (Array.isArray(parsed.modifiers)) setModifiers(parsed.modifiers);
        if (Array.isArray(parsed.inventory)) setInventory(parsed.inventory);
      }
    } catch {
      // ignora erro
    } finally {
      setCatalogLoaded(true);
    }
  }, []);

  useEffect(() => {
    if (!catalogLoaded) return;
    try {
      window.localStorage.setItem(
        CATALOG_STORAGE_KEY,
        JSON.stringify({ services, modifiers, inventory })
      );
    } catch {
      // ignora erro
    }
  }, [services, modifiers, inventory, catalogLoaded]);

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
            `✅ ${o.model} (${o.plate}) PRONTO! Cronômetro encerrado e WhatsApp disparado para ${o.customerName}.`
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

  const addBelonging = (
    orderId: string,
    item: { description: string; location?: string; foundBy?: string }
  ) => {
    const desc = item.description.trim();
    if (!desc) return;
    const novo: FoundBelonging = {
      id: `bel-${Date.now()}`,
      description: desc,
      location: item.location?.trim() || undefined,
      foundBy: item.foundBy?.trim() || undefined,
      foundAt: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
      returned: false,
    };
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId ? { ...o, belongings: [novo, ...(o.belongings ?? [])] } : o
      )
    );
    showToast(`🎒 Pertence registrado no veículo: "${desc}".`);
  };

  const toggleBelongingReturned = (orderId: string, belongingId: string) => {
    setOrders((prev) =>
      prev.map((o) => {
        if (o.id !== orderId) return o;
        return {
          ...o,
          belongings: (o.belongings ?? []).map((b) =>
            b.id === belongingId ? { ...b, returned: !b.returned } : b
          ),
        };
      })
    );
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

  const addInventoryItem = (item: Omit<InventoryItem, 'id'>) => {
    const novo: InventoryItem = { ...item, id: `inv-${Date.now()}` };
    setInventory((prev) => [novo, ...prev]);
    showToast(`📦 Insumo "${novo.name}" adicionado ao estoque!`);
  };

  const deleteInventoryItem = (id: string) => {
    setInventory((prev) => prev.filter((i) => i.id !== id));
    showToast('🗑️ Insumo removido.');
  };

  const addService = (srv: Omit<ServiceCatalogItem, 'id'>) => {
    const novo: ServiceCatalogItem = { ...srv, id: `srv-${Date.now()}` };
    setServices((prev) => [...prev, novo]);
    showToast(`✨ Serviço "${novo.name}" adicionado à matriz de preços!`);
  };

  const deleteService = (id: string) => {
    setServices((prev) => prev.filter((s) => s.id !== id));
    showToast('🗑️ Serviço removido.');
  };

  const addModifier = (mod: Omit<ServiceModifier, 'id'>) => {
    const novo: ServiceModifier = { ...mod, id: `mod-${Date.now()}` };
    setModifiers((prev) => [...prev, novo]);
    showToast(`🛡️ Modificador "${novo.name}" adicionado!`);
  };

  const deleteModifier = (id: string) => {
    setModifiers((prev) => prev.filter((m) => m.id !== id));
    showToast('🗑️ Modificador removido.');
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

  const updatePixConfig = (cfg: PixConfig) => {
    setPixConfig(cfg);
    showToast('✅ Configurações de Pix e Gateway salvas!');
  };

  const addTerminal = (terminal: Omit<CardTerminal, 'id' | 'createdAt'>) => {
    const novo: CardTerminal = {
      ...terminal,
      id: `term-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    setTerminals((prev) => [novo, ...prev]);
    showToast(`💳 Maquininha "${novo.name}" (${novo.provider}) adicionada!`);
  };

  const toggleTerminal = (id: string) => {
    setTerminals((prev) =>
      prev.map((t) => (t.id === id ? { ...t, active: !t.active } : t))
    );
  };

  const deleteTerminal = (id: string) => {
    setTerminals((prev) => prev.filter((t) => t.id !== id));
    showToast('🗑️ Maquininha removida.');
  };

  const addTransaction = (tx: Omit<PaymentTransaction, 'id' | 'createdAt'>) => {
    const novo: PaymentTransaction = {
      ...tx,
      id: `tx-${Date.now()}`,
      createdAt: new Date().toLocaleString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }),
    };
    setTransactions((prev) => [novo, ...prev]);
    showToast(
      novo.status === 'pago'
        ? `✅ Recebimento de R$ ${novo.grossAmount.toFixed(2)} registrado!`
        : `⏳ Cobrança de R$ ${novo.grossAmount.toFixed(2)} gerada (aguardando pagamento).`
    );
  };

  const markTransactionPaid = (id: string) => {
    setTransactions((prev) =>
      prev.map((t) => (t.id === id ? { ...t, status: 'pago' } : t))
    );
    showToast('✅ Pagamento confirmado e conciliado no caixa!');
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
          addBelonging,
          toggleBelongingReturned,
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
          customers,
          addStamp,
          aiEnabled,
          setAiEnabled,
          pixConfig,
          updatePixConfig,
          terminals,
          addTerminal,
          toggleTerminal,
          deleteTerminal,
          transactions,
          addTransaction,
          markTransactionPaid,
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

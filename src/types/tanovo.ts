export type VehicleClass = 'Hatch' | 'Sedan' | 'SUV' | 'Pickup';

export type SectorId = 'triagem' | 'lavagem' | 'acabamento' | 'pronto';

export type TimeFilter = 'Hoje' | 'Semana' | 'Mês' | 'Ano';

export type CrmStage = 'novo_lead' | 'orcamento' | 'agendado' | 'recorrente';

/** Estrutura Multi-Tenant preparada para SaaS (tanovo.app.br/[slug]) */
export interface Tenant {
  id: string;
  slug: string; // ex: 'tanovo-barra', 'lavajato-premium'
  name: string;
  document: string; // CNPJ ou CPF
  plan: 'starter' | 'pro' | 'enterprise';
  active: boolean;
}

/** Lavador / Operador de Pátio para controle de tempo e produtividade */
export interface Washer {
  id: string;
  tenantId: string;
  name: string;
  role: string;
  avatarInitials: string;
  completedToday: number;
  avgMinutesToday: number;
  slaPctToday: number;
}

export interface PreferenceTag {
  id: string;
  label: string;
  critical?: boolean; // Destaque vermelho/âmbar (ex: SEM SILICONE NO PAINEL)
}

export interface FoundBelonging {
  id: string;
  description: string;
  location?: string;
  foundBy?: string;
  foundAt: string;
  returned: boolean;
}

export interface VehicleOrder {
  id: string;
  tenantId?: string;
  plate: string;
  model: string;
  vehicleClass: VehicleClass;
  customerName: string;
  customerPhone: string;
  service: string;
  price: number;
  sector: SectorId;
  tags: PreferenceTag[];
  validityLabel: string;
  origin: 'WhatsApp IA' | 'Balcão';
  scheduledTime: string;
  progress: number;
  /** Controle de Tempo / Cronômetro por Lavador */
  washerId?: string;
  washerName?: string;
  targetMinutes?: number; // Meta de tempo do serviço (SLA)
  elapsedSeconds?: number; // Segundos acumulados antes da última pausa
  timerRunning?: boolean;
  timerStartedAt?: number | null; // Timestamp (ms) de quando deu Play
  /** Pertences encontrados pelos lavadores dentro do veículo */
  belongings?: FoundBelonging[];
}

export interface ServiceCatalogItem {
  id: string;
  name: string;
  shortDesc: string;
  durationMin: number;
  prices: Record<VehicleClass, number>;
  popular?: boolean;
}

export interface ServiceModifier {
  id: string;
  name: string;
  description: string;
  extraPrice: number;
  highlightOnOrder: boolean;
}

export interface InventoryItem {
  id: string;
  name: string;
  description?: string;
  category: string;
  quantity: number;
  minQuantity: number;
  unit: 'Litros' | 'Unid' | 'Kg';
}

export interface CustomerVehicle {
  plate: string;
  model: string;
  color: string;
  vehicleClass: VehicleClass;
}

export interface CustomerHistoryItem {
  date: string;
  service: string;
  price: number;
  validity?: string;
}

export interface CustomerProfile {
  id: string;
  name: string;
  phone: string;
  stage: CrmStage;
  stamps: number; // 0 a 10 (Clube Tá Novo)
  savedPreferences: PreferenceTag[];
  vehicles: CustomerVehicle[];
  history: CustomerHistoryItem[];
  totalSpent: number;
}

export interface KpiPeriodSnapshot {
  washed: number;
  washedDelta: string;
  sparkline: number[];
  waiting: number;
  avgWaitMin: number;
  scheduled: number;
  scheduledAi: number;
  scheduledCounter: number;
  activeCustomers: number;
  revenue: number;
  avgTicket: number;
  aiChats: number;
  aiConversionPct: number;
  aiSales: number;
  avgWashMin: number;
  slaPct: number;
  chartData: { label: string; lavagens: number; faturamento: number }[];
}

export type PixKeyType = 'cnpj' | 'cpf' | 'celular' | 'email' | 'aleatoria';

export type PixGatewayMode = 'estatico' | 'mercadopago' | 'asaas' | 'efi';

export interface PixConfig {
  keyType: PixKeyType;
  key: string;
  merchantName: string;
  merchantCity: string;
  gatewayMode: PixGatewayMode;
  autoConfirmWebhook: boolean;
}

export type CardGatewayProvider =
  | 'Mercado Pago Point'
  | 'Ton / Stone'
  | 'PagBank'
  | 'InfinitePay'
  | 'Cielo'
  | 'SumUp'
  | 'Getnet';

export interface CardTerminal {
  id: string;
  name: string;
  provider: CardGatewayProvider;
  serialNumber?: string;
  usage: 'balcao' | 'box' | 'ambos';
  debitFee: number;
  creditFee: number;
  installmentFee: number;
  active: boolean;
  createdAt: string;
}

export type PaymentMethodType = 'pix' | 'credito' | 'debito' | 'dinheiro';

export interface PaymentTransaction {
  id: string;
  orderId?: string;
  plate?: string;
  customerName: string;
  description: string;
  method: PaymentMethodType;
  terminalId?: string;
  terminalName?: string;
  grossAmount: number;
  feeAmount: number;
  netAmount: number;
  status: 'pago' | 'pendente';
  createdAt: string;
  pixPayload?: string;
}

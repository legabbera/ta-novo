export type VehicleClass = 'Hatch' | 'Sedan' | 'SUV' | 'Pickup';

export type SectorId = 'triagem' | 'lavagem' | 'acabamento' | 'pronto';

export type TimeFilter = 'Hoje' | 'Semana' | 'Mês' | 'Ano';

export type CrmStage = 'novo_lead' | 'orcamento' | 'agendado' | 'recorrente';

export interface PreferenceTag {
  id: string;
  label: string;
  critical?: boolean; // Destaque vermelho/âmbar (ex: SEM SILICONE NO PAINEL)
}

export interface VehicleOrder {
  id: string;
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
  chartData: { label: string; lavagens: number; faturamento: number }[];
}

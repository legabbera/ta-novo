'use client';

import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Copy,
  CreditCard,
  DollarSign,
  Plus,
  Printer,
  QrCode,
  Send,
  ShieldCheck,
  Smartphone,
  Trash2,
  Wifi,
  X,
} from 'lucide-react';
import { useTaNovo } from '@/components/providers';
import { formatBRL, generatePixPayload } from '@/lib/pix';
import {
  CardGatewayProvider,
  PaymentMethodType,
  PixGatewayMode,
  PixKeyType,
} from '@/types/tanovo';

const GATEWAY_PROVIDERS: CardGatewayProvider[] = [
  'Mercado Pago Point',
  'Ton / Stone',
  'PagBank',
  'InfinitePay',
  'Cielo',
  'SumUp',
  'Getnet',
];

const PIX_GATEWAY_OPTIONS: { id: PixGatewayMode; label: string; desc: string }[] = [
  {
    id: 'estatico',
    label: 'Pix Direto (Chave Estática)',
    desc: 'Zero taxa de gateway. Gera BR Code oficial com sua chave para o cliente pagar na hora.',
  },
  {
    id: 'mercadopago',
    label: 'Mercado Pago Pix Automático',
    desc: 'Gera Pix dinâmico com baixa automática via webhook assim que o banco confirmar.',
  },
  {
    id: 'asaas',
    label: 'Asaas Pix / Cobrança',
    desc: 'Conciliação automática por placa/OS com disparo de link no WhatsApp.',
  },
  {
    id: 'efi',
    label: 'Efí Bank (Gerencianet)',
    desc: 'Pix imediato com tarifa reduzida e QR Code dinâmico por atendimento.',
  },
];

export default function PagamentosPage() {
  const {
    orders,
    pixConfig,
    updatePixConfig,
    terminals,
    addTerminal,
    toggleTerminal,
    deleteTerminal,
    transactions,
    addTransaction,
    markTransactionPaid,
    showToast,
  } = useTaNovo();

  // Estado local da configuração Pix
  const [keyType, setKeyType] = useState<PixKeyType>(pixConfig.keyType);
  const [pixKey, setPixKey] = useState(pixConfig.key);
  const [merchantName, setMerchantName] = useState(pixConfig.merchantName);
  const [merchantCity, setMerchantCity] = useState(pixConfig.merchantCity);
  const [gatewayMode, setGatewayMode] = useState<PixGatewayMode>(pixConfig.gatewayMode);
  const [autoConfirmWebhook, setAutoConfirmWebhook] = useState(pixConfig.autoConfirmWebhook);

  // Gerador de Cobrança Pix rápida
  const [selectedOrderId, setSelectedOrderId] = useState<string>('');
  const [pixAmount, setPixAmount] = useState<string>('85');
  const [pixCustomer, setPixCustomer] = useState<string>('Cliente Balcão');
  const [pixPlate, setPixPlate] = useState<string>('');
  const [generatedPix, setGeneratedPix] = useState<string>('');
  const [qrFailed, setQrFailed] = useState<boolean>(false);

  // Placa de Impressão A4 Pix (PDF)
  const [showA4Modal, setShowA4Modal] = useState<boolean>(false);
  const [a4Title, setA4Title] = useState<string>('PAGUE AQUI COM PIX');
  const [a4Subtitle, setA4Subtitle] = useState<string>(
    'Balcão • Box de Lavagem • Estética Automotiva'
  );

  // Formulário Nova Maquininha
  const [showAddTerminal, setShowAddTerminal] = useState(false);
  const [termName, setTermName] = useState('');
  const [termProvider, setTermProvider] = useState<CardGatewayProvider>('Mercado Pago Point');
  const [termSerial, setTermSerial] = useState('');
  const [termUsage, setTermUsage] = useState<'balcao' | 'box' | 'ambos'>('ambos');
  const [termDebit, setTermDebit] = useState('1.99');
  const [termCredit, setTermCredit] = useState('4.74');
  const [termInstallment, setTermInstallment] = useState('5.31');

  // Lançamento Rápido (Maquininha / Dinheiro / Pix)
  const [payOrderId, setPayOrderId] = useState<string>('');
  const [payMethod, setPayMethod] = useState<PaymentMethodType>('credito');
  const [payTerminalId, setPayTerminalId] = useState<string>(terminals[0]?.id ?? '');
  const [payAmount, setPayAmount] = useState<string>('110');
  const [payCustomer, setPayCustomer] = useState<string>('');
  const [payDescription, setPayDescription] = useState<string>('Lavagem Detalhada');

  const kpis = useMemo(() => {
    const paid = transactions.filter((t) => t.status === 'pago');
    const pending = transactions.filter((t) => t.status === 'pendente');
    const receivedGross = paid.reduce((acc, t) => acc + t.grossAmount, 0);
    const receivedNet = paid.reduce((acc, t) => acc + t.netAmount, 0);
    const pendingTotal = pending.reduce((acc, t) => acc + t.grossAmount, 0);
    const activeTerminals = terminals.filter((t) => t.active);
    const avgCreditFee =
      activeTerminals.length > 0
        ? activeTerminals.reduce((acc, t) => acc + t.creditFee, 0) / activeTerminals.length
        : 0;
    return {
      receivedGross,
      receivedNet,
      pendingTotal,
      pendingCount: pending.length,
      activeCount: activeTerminals.length,
      avgCreditFee,
    };
  }, [transactions, terminals]);

  const handleSavePixConfig = (e: React.FormEvent) => {
    e.preventDefault();
    updatePixConfig({
      keyType,
      key: pixKey.trim(),
      merchantName: merchantName.trim() || 'Lava a Jato Ta Novo',
      merchantCity: merchantCity.trim() || 'Rio de Janeiro',
      gatewayMode,
      autoConfirmWebhook,
    });
  };

  const handleSelectPixOrder = (orderId: string) => {
    setSelectedOrderId(orderId);
    const found = orders.find((o) => o.id === orderId);
    if (found) {
      setPixAmount(String(found.price));
      setPixCustomer(found.customerName);
      setPixPlate(found.plate);
    }
  };

  const handleGeneratePix = () => {
    const amount = Number(pixAmount.replace(',', '.')) || 0;
    if (!pixKey.trim()) {
      showToast('⚠️ Informe a Chave Pix do lava a jato antes de gerar a cobrança.');
      return;
    }
    if (amount <= 0) {
      showToast('⚠️ Informe um valor maior que R$ 0,00.');
      return;
    }
    const payload = generatePixPayload({
      key: pixKey,
      merchantName,
      merchantCity,
      amount,
      txid: pixPlate ? `TANOVO${pixPlate}` : `TANOVO${Date.now().toString().slice(-6)}`,
      description: pixPlate ? `Lavagem ${pixPlate}` : 'Lava a Jato Ta Novo',
    });
    setGeneratedPix(payload);
    setQrFailed(false);

    addTransaction({
      orderId: selectedOrderId || undefined,
      plate: pixPlate || undefined,
      customerName: pixCustomer || 'Cliente Balcão',
      description: pixPlate ? `Pix Lavagem (${pixPlate})` : 'Cobrança Pix Balcão',
      method: 'pix',
      grossAmount: amount,
      feeAmount: 0,
      netAmount: amount,
      status: 'pendente',
      pixPayload: payload,
    });
  };

  const handleCopyPix = async () => {
    if (!generatedPix) return;
    try {
      await navigator.clipboard.writeText(generatedPix);
      showToast('📋 Código Pix Copia e Cola copiado!');
    } catch {
      showToast('⚠️ Não foi possível copiar automaticamente. Selecione e copie o código.');
    }
  };

  const handleSendPixWhatsApp = () => {
    if (!generatedPix) return;
    const found = orders.find((o) => o.id === selectedOrderId);
    const phone = found?.customerPhone.replace(/\D/g, '') || '';
    const amount = Number(pixAmount.replace(',', '.')) || 0;
    const msg = encodeURIComponent(
      `Olá ${pixCustomer}! Segue o Pix do Lava a Jato Tá Novo no valor de ${formatBRL(amount)}${
        pixPlate ? ` (Placa ${pixPlate})` : ''
      }:\n\n${generatedPix}`
    );
    window.open(phone ? `https://wa.me/55${phone}?text=${msg}` : `https://wa.me/?text=${msg}`, '_blank');
  };

  const staticBoardPixPayload = useMemo(() => {
    if (!pixKey.trim()) return '';
    return generatePixPayload({
      key: pixKey,
      merchantName,
      merchantCity,
      txid: 'TANOVOPLACA',
      description: 'Lava a Jato Ta Novo',
    });
  }, [pixKey, merchantName, merchantCity]);

  const handleOpenA4Board = () => {
    if (!pixKey.trim()) {
      showToast('⚠️ Preencha sua Chave Pix antes de gerar a placa A4.');
      return;
    }
    setShowA4Modal(true);
  };

  const handlePrintA4Pdf = () => {
    document.body.classList.add('printing-pix-a4');
    const cleanup = () => {
      document.body.classList.remove('printing-pix-a4');
      window.removeEventListener('afterprint', cleanup);
    };
    window.addEventListener('afterprint', cleanup);
    window.print();
    setTimeout(cleanup, 1500);
  };

  const handleAddTerminal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!termName.trim()) {
      showToast('⚠️ Informe um apelido para a maquininha (ex: Point Balcão 01).');
      return;
    }
    addTerminal({
      name: termName.trim(),
      provider: termProvider,
      serialNumber: termSerial.trim() || undefined,
      usage: termUsage,
      debitFee: Number(termDebit) || 0,
      creditFee: Number(termCredit) || 0,
      installmentFee: Number(termInstallment) || 0,
      active: true,
    });
    setTermName('');
    setTermSerial('');
    setShowAddTerminal(false);
  };

  const handleRegisterPayment = (e: React.FormEvent) => {
    e.preventDefault();
    const gross = Number(payAmount.replace(',', '.')) || 0;
    if (gross <= 0) {
      showToast('⚠️ Informe um valor válido.');
      return;
    }
    const foundOrder = orders.find((o) => o.id === payOrderId);
    const selectedTerm = terminals.find((t) => t.id === payTerminalId);

    let feePct = 0;
    if (payMethod === 'debito' && selectedTerm) feePct = selectedTerm.debitFee;
    if (payMethod === 'credito' && selectedTerm) feePct = selectedTerm.creditFee;

    const feeAmount = Number(((gross * feePct) / 100).toFixed(2));
    const netAmount = Number((gross - feeAmount).toFixed(2));

    addTransaction({
      orderId: foundOrder?.id,
      plate: foundOrder?.plate,
      customerName: payCustomer.trim() || foundOrder?.customerName || 'Cliente Balcão',
      description: payDescription.trim() || foundOrder?.service || 'Atendimento Balcão',
      method: payMethod,
      terminalId: payMethod === 'credito' || payMethod === 'debito' ? selectedTerm?.id : undefined,
      terminalName:
        payMethod === 'credito' || payMethod === 'debito' ? selectedTerm?.name : undefined,
      grossAmount: gross,
      feeAmount,
      netAmount,
      status: 'pago',
    });

    setPayOrderId('');
    setPayCustomer('');
  };

  return (
    <div className="space-y-6">
      {/* Cabeçalho */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">Pagamentos, Pix &amp; Maquininhas</h1>
          <p className="text-sm text-text-muted">
            Configure sua chave Pix, conecte gateways de maquininha e concilie os recebimentos do pátio.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleOpenA4Board}
            className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-2.5 text-sm font-bold text-emerald-700 transition hover:bg-emerald-500/20 dark:text-emerald-300"
          >
            <Printer className="h-4 w-4" />
            Placa A4 Pix (PDF)
          </button>
          <button
            type="button"
            onClick={() => setShowAddTerminal((prev) => !prev)}
            className="inline-flex items-center gap-2 rounded-xl bg-accent-primary px-4 py-2.5 text-sm font-bold text-white shadow-md shadow-accent-primary/20 transition hover:opacity-95"
          >
            <Plus className="h-4 w-4" />
            Adicionar Maquininha
          </button>
        </div>
      </div>

      {/* KPIs Financeiros */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-subtle bg-surface p-4">
          <div className="flex items-center justify-between text-xs font-bold text-text-muted">
            <span>RECEBIDO (BRUTO)</span>
            <DollarSign className="h-4 w-4 text-emerald-500" />
          </div>
          <p className="font-data mt-2 text-2xl font-extrabold text-emerald-600 dark:text-emerald-400">
            {formatBRL(kpis.receivedGross)}
          </p>
          <p className="mt-1 text-xs text-text-muted">
            Líquido pós-taxas: <span className="font-data font-bold">{formatBRL(kpis.receivedNet)}</span>
          </p>
        </div>

        <div className="rounded-2xl border border-subtle bg-surface p-4">
          <div className="flex items-center justify-between text-xs font-bold text-text-muted">
            <span>AGUARDANDO PAGAMENTO</span>
            <Clock className="h-4 w-4 text-amber-500" />
          </div>
          <p className="font-data mt-2 text-2xl font-extrabold text-amber-600 dark:text-amber-400">
            {formatBRL(kpis.pendingTotal)}
          </p>
          <p className="mt-1 text-xs text-text-muted">{kpis.pendingCount} cobrança(s) pendente(s)</p>
        </div>

        <div className="rounded-2xl border border-subtle bg-surface p-4">
          <div className="flex items-center justify-between text-xs font-bold text-text-muted">
            <span>MAQUININHAS ATIVAS</span>
            <Smartphone className="h-4 w-4 text-accent-primary" />
          </div>
          <p className="font-data mt-2 text-2xl font-extrabold">{kpis.activeCount}</p>
          <p className="mt-1 text-xs text-text-muted">{terminals.length} cadastrada(s) no gateway</p>
        </div>

        <div className="rounded-2xl border border-subtle bg-surface p-4">
          <div className="flex items-center justify-between text-xs font-bold text-text-muted">
            <span>TAXA MÉDIA CRÉDITO</span>
            <CreditCard className="h-4 w-4 text-accent-secondary" />
          </div>
          <p className="font-data mt-2 text-2xl font-extrabold">{kpis.avgCreditFee.toFixed(2)}%</p>
          <p className="mt-1 text-xs text-text-muted">Pix direto com 0,00% de taxa</p>
        </div>
      </div>

      {/* Modal/Painel Adicionar Maquininha */}
      {showAddTerminal && (
        <form
          onSubmit={handleAddTerminal}
          className="rounded-2xl border-2 border-accent-primary/40 bg-surface p-5 shadow-lg"
        >
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-extrabold">Nova Maquininha / Gateway POS</h2>
              <p className="text-xs text-text-muted">
                Cadastre sua maquininha física ou gateway para calcular taxas automaticamente no caixa.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowAddTerminal(false)}
              className="rounded-lg border border-subtle px-3 py-1 text-xs font-bold text-text-muted hover:text-text-primary"
            >
              Fechar
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-bold text-text-muted">
                Apelido da Maquininha *
              </label>
              <input
                type="text"
                value={termName}
                onChange={(e) => setTermName(e.target.value)}
                placeholder="Ex: Point Balcão 02"
                className="w-full rounded-xl border border-subtle bg-canvas px-3 py-2 text-sm outline-none focus:border-accent-primary"
                required
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-text-muted">
                Gateway / Operadora *
              </label>
              <select
                value={termProvider}
                onChange={(e) => setTermProvider(e.target.value as CardGatewayProvider)}
                className="w-full rounded-xl border border-subtle bg-canvas px-3 py-2 text-sm outline-none focus:border-accent-primary"
              >
                {GATEWAY_PROVIDERS.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-text-muted">
                Serial / Terminal ID (Opcional)
              </label>
              <input
                type="text"
                value={termSerial}
                onChange={(e) => setTermSerial(e.target.value)}
                placeholder="Ex: MP-9940123"
                className="font-data w-full rounded-xl border border-subtle bg-canvas px-3 py-2 text-sm outline-none focus:border-accent-primary"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-text-muted">Local de Uso</label>
              <select
                value={termUsage}
                onChange={(e) => setTermUsage(e.target.value as 'balcao' | 'box' | 'ambos')}
                className="w-full rounded-xl border border-subtle bg-canvas px-3 py-2 text-sm outline-none focus:border-accent-primary"
              >
                <option value="ambos">Ambos (Balcão &amp; Pátio)</option>
                <option value="balcao">Somente Balcão / Caixa</option>
                <option value="box">Box / Pátio (Móvel)</option>
              </select>
            </div>

            <div className="grid grid-cols-3 gap-2 md:col-span-2">
              <div>
                <label className="mb-1 block text-xs font-bold text-text-muted">Débito (%)</label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={termDebit}
                  onChange={(e) => setTermDebit(e.target.value)}
                  className="font-data w-full rounded-xl border border-subtle bg-canvas px-3 py-2 text-sm outline-none focus:border-accent-primary"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-text-muted">Crédito 1x (%)</label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={termCredit}
                  onChange={(e) => setTermCredit(e.target.value)}
                  className="font-data w-full rounded-xl border border-subtle bg-canvas px-3 py-2 text-sm outline-none focus:border-accent-primary"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-text-muted">Parcelado (%)</label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={termInstallment}
                  onChange={(e) => setTermInstallment(e.target.value)}
                  className="font-data w-full rounded-xl border border-subtle bg-canvas px-3 py-2 text-sm outline-none focus:border-accent-primary"
                />
              </div>
            </div>
          </div>

          <div className="mt-4 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAddTerminal(false)}
              className="rounded-xl border border-subtle px-4 py-2 text-xs font-bold text-text-muted hover:text-text-primary"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-accent-primary px-5 py-2 text-xs font-bold text-white shadow-sm"
            >
              <CheckCircle2 className="h-4 w-4" />
              Salvar Maquininha
            </button>
          </div>
        </form>
      )}

      {/* Grid Principal: Pix + Gateway Maquininhas */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Coluna Esquerda: Configuração Pix + Gerador QR */}
        <section className="space-y-6 xl:col-span-6">
          {/* Configuração Pix */}
          <form
            onSubmit={handleSavePixConfig}
            className="rounded-2xl border border-subtle bg-surface p-5"
          >
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                  <QrCode className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-base font-extrabold">Recebimento via Pix</h2>
                  <p className="text-xs text-text-muted">
                    Chave padrão do lava a jato e modo de integração
                  </p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-1 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                <ShieldCheck className="h-3.5 w-3.5" />
                Taxa 0%
              </span>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-bold text-text-muted">Tipo da Chave</label>
                <select
                  value={keyType}
                  onChange={(e) => setKeyType(e.target.value as PixKeyType)}
                  className="w-full rounded-xl border border-subtle bg-canvas px-3 py-2 text-sm outline-none focus:border-accent-primary"
                >
                  <option value="cnpj">CNPJ</option>
                  <option value="cpf">CPF</option>
                  <option value="celular">Celular</option>
                  <option value="email">E-mail</option>
                  <option value="aleatoria">Chave Aleatória</option>
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-bold text-text-muted">Chave Pix</label>
                <input
                  type="text"
                  value={pixKey}
                  onChange={(e) => setPixKey(e.target.value)}
                  placeholder="Digite sua chave Pix"
                  className="font-data w-full rounded-xl border border-subtle bg-canvas px-3 py-2 text-sm outline-none focus:border-accent-primary"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-bold text-text-muted">
                  Nome do Recebedor (Extrato)
                </label>
                <input
                  type="text"
                  value={merchantName}
                  onChange={(e) => setMerchantName(e.target.value)}
                  className="w-full rounded-xl border border-subtle bg-canvas px-3 py-2 text-sm outline-none focus:border-accent-primary"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-text-muted">Cidade</label>
                <input
                  type="text"
                  value={merchantCity}
                  onChange={(e) => setMerchantCity(e.target.value)}
                  className="w-full rounded-xl border border-subtle bg-canvas px-3 py-2 text-sm outline-none focus:border-accent-primary"
                />
              </div>
            </div>

            <div className="mt-4">
              <label className="mb-2 block text-xs font-bold text-text-muted">
                Modo de Processamento Pix
              </label>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {PIX_GATEWAY_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setGatewayMode(opt.id)}
                    className={`rounded-xl border p-3 text-left transition ${
                      gatewayMode === opt.id
                        ? 'border-accent-primary bg-accent-primary/10'
                        : 'border-subtle bg-canvas hover:border-accent-secondary'
                    }`}
                  >
                    <p className="text-xs font-extrabold">{opt.label}</p>
                    <p className="mt-0.5 text-[11px] leading-snug text-text-muted">{opt.desc}</p>
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-subtle pt-4">
              <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-text-muted">
                <input
                  type="checkbox"
                  checked={autoConfirmWebhook}
                  onChange={(e) => setAutoConfirmWebhook(e.target.checked)}
                  className="h-4 w-4 rounded accent-accent-primary"
                />
                Baixa automática no caixa ao confirmar pagamento
              </label>
              <button
                type="submit"
                className="rounded-xl bg-accent-primary px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:opacity-95"
              >
                Salvar Config Pix
              </button>
            </div>
          </form>

          {/* Gerador de Cobrança Pix Instantânea */}
          <div className="rounded-2xl border border-subtle bg-surface p-5">
            <h3 className="text-base font-extrabold">Gerar Cobrança Pix (Balcão / WhatsApp)</h3>
            <p className="mt-0.5 text-xs text-text-muted">
              Selecione um veículo do pátio ou digite o valor para gerar o Pix Copia e Cola na hora.
            </p>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-bold text-text-muted">
                  Vincular Veículo do Pátio (Opcional)
                </label>
                <select
                  value={selectedOrderId}
                  onChange={(e) => handleSelectPixOrder(e.target.value)}
                  className="w-full rounded-xl border border-subtle bg-canvas px-3 py-2 text-sm outline-none focus:border-accent-primary"
                >
                  <option value="">-- Avulso / Balcão --</option>
                  {orders.map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.plate} • {o.model} ({o.customerName}) - {formatBRL(o.price)}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-text-muted">Valor (R$)</label>
                <input
                  type="text"
                  value={pixAmount}
                  onChange={(e) => setPixAmount(e.target.value)}
                  className="font-data w-full rounded-xl border border-subtle bg-canvas px-3 py-2 text-sm font-bold outline-none focus:border-accent-primary"
                />
              </div>
            </div>

            <button
              type="button"
              onClick={handleGeneratePix}
              className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700"
            >
              <QrCode className="h-4 w-4" />
              Gerar QR Code &amp; Pix Copia e Cola
            </button>

            {generatedPix && (
              <div className="mt-4 rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-4">
                <div className="flex flex-col items-center gap-4 sm:flex-row">
                  {!qrFailed && (
                    <div className="shrink-0 rounded-xl bg-white p-2 shadow-sm">
                      <img
                        src={`https://api.qrserver.com/v1/create-qr-code/?size=140x140&data=${encodeURIComponent(
                          generatedPix
                        )}`}
                        alt="QR Code Pix"
                        width={128}
                        height={128}
                        onError={() => setQrFailed(true)}
                        className="h-32 w-32"
                      />
                    </div>
                  )}
                  <div className="min-w-0 flex-1 space-y-2">
                    <p className="text-xs font-extrabold text-emerald-700 dark:text-emerald-300">
                      Pix pronto • {formatBRL(Number(pixAmount.replace(',', '.')) || 0)}
                    </p>
                    <textarea
                      readOnly
                      value={generatedPix}
                      rows={3}
                      className="font-data w-full rounded-lg border border-subtle bg-canvas p-2 text-[11px] outline-none"
                    />
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={handleCopyPix}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-accent-primary px-3 py-1.5 text-xs font-bold text-white"
                      >
                        <Copy className="h-3.5 w-3.5" /> Copiar Código
                      </button>
                      <button
                        type="button"
                        onClick={handleSendPixWhatsApp}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white"
                      >
                        <Send className="h-3.5 w-3.5" /> Enviar no WhatsApp
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Coluna Direita: Gateway Maquininhas + Lançar Pagamento */}
        <section className="space-y-6 xl:col-span-6">
          {/* Lista de Maquininhas */}
          <div className="rounded-2xl border border-subtle bg-surface p-5">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent-primary/15 text-accent-primary">
                  <CreditCard className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-base font-extrabold">Gateway &amp; Maquininhas</h2>
                  <p className="text-xs text-text-muted">
                    Terminais conectados ao caixa do Tá Novo
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowAddTerminal(true)}
                className="inline-flex items-center gap-1 rounded-xl border border-accent-primary/40 px-3 py-1.5 text-xs font-bold text-accent-primary hover:bg-accent-primary/10"
              >
                <Plus className="h-3.5 w-3.5" /> Nova
              </button>
            </div>

            {terminals.length === 0 ? (
              <div className="rounded-xl border border-dashed border-subtle p-6 text-center text-xs text-text-muted">
                Nenhuma maquininha cadastrada. Clique em &ldquo;Adicionar Maquininha&rdquo; para conectar seu gateway.
              </div>
            ) : (
              <div className="space-y-3">
                {terminals.map((term) => (
                  <div
                    key={term.id}
                    className={`rounded-xl border p-4 transition ${
                      term.active
                        ? 'border-subtle bg-canvas'
                        : 'border-subtle/60 bg-canvas/50 opacity-65'
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-extrabold">{term.name}</span>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                              term.active
                                ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                                : 'bg-zinc-500/15 text-text-muted'
                            }`}
                          >
                            {term.active ? 'Ativa' : 'Inativa'}
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs text-text-muted">
                          {term.provider}
                          {term.serialNumber ? ` • Serial ${term.serialNumber}` : ''} • Uso:{' '}
                          <strong className="uppercase">{term.usage}</strong>
                        </p>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            showToast(
                              `📶 Ping enviado para ${term.name} (${term.provider}) — terminal pronto!`
                            )
                          }
                          title="Testar conexão"
                          className="rounded-lg border border-subtle p-1.5 text-text-muted hover:border-accent-primary hover:text-accent-primary"
                        >
                          <Wifi className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleTerminal(term.id)}
                          className="rounded-lg border border-subtle px-2.5 py-1 text-[11px] font-bold text-text-muted hover:text-text-primary"
                        >
                          {term.active ? 'Pausar' : 'Ativar'}
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteTerminal(term.id)}
                          title="Remover maquininha"
                          className="rounded-lg border border-subtle p-1.5 text-red-500 hover:bg-red-500/10"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="mt-3 grid grid-cols-3 gap-2 border-t border-subtle pt-2.5 text-center">
                      <div>
                        <span className="block text-[10px] font-bold text-text-muted">DÉBITO</span>
                        <span className="font-data text-xs font-extrabold">{term.debitFee}%</span>
                      </div>
                      <div>
                        <span className="block text-[10px] font-bold text-text-muted">CRÉDITO 1X</span>
                        <span className="font-data text-xs font-extrabold">{term.creditFee}%</span>
                      </div>
                      <div>
                        <span className="block text-[10px] font-bold text-text-muted">PARCELADO</span>
                        <span className="font-data text-xs font-extrabold">
                          {term.installmentFee}%
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Registrar Recebimento Rápido */}
          <form
            onSubmit={handleRegisterPayment}
            className="rounded-2xl border border-subtle bg-surface p-5"
          >
            <h3 className="text-base font-extrabold">Registrar Recebimento no Caixa</h3>
            <p className="mt-0.5 text-xs text-text-muted">
              Lance pagamentos em maquininha, Pix ou dinheiro com cálculo automático da taxa.
            </p>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-bold text-text-muted">
                  Veículo do Pátio (Opcional)
                </label>
                <select
                  value={payOrderId}
                  onChange={(e) => {
                    const id = e.target.value;
                    setPayOrderId(id);
                    const found = orders.find((o) => o.id === id);
                    if (found) {
                      setPayAmount(String(found.price));
                      setPayCustomer(found.customerName);
                      setPayDescription(`${found.service} (${found.plate})`);
                    }
                  }}
                  className="w-full rounded-xl border border-subtle bg-canvas px-3 py-2 text-sm outline-none focus:border-accent-primary"
                >
                  <option value="">-- Avulso / Balcão --</option>
                  {orders.map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.plate} • {o.model} - {formatBRL(o.price)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-text-muted">Forma</label>
                <select
                  value={payMethod}
                  onChange={(e) => setPayMethod(e.target.value as PaymentMethodType)}
                  className="w-full rounded-xl border border-subtle bg-canvas px-3 py-2 text-sm outline-none focus:border-accent-primary"
                >
                  <option value="credito">Cartão de Crédito</option>
                  <option value="debito">Cartão de Débito</option>
                  <option value="pix">Pix</option>
                  <option value="dinheiro">Dinheiro</option>
                </select>
              </div>

              {(payMethod === 'credito' || payMethod === 'debito') && (
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-bold text-text-muted">
                    Maquininha Utilizada
                  </label>
                  <select
                    value={payTerminalId}
                    onChange={(e) => setPayTerminalId(e.target.value)}
                    className="w-full rounded-xl border border-subtle bg-canvas px-3 py-2 text-sm outline-none focus:border-accent-primary"
                  >
                    {terminals
                      .filter((t) => t.active)
                      .map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.name} ({t.provider}) —{' '}
                          {payMethod === 'debito' ? `Débito ${t.debitFee}%` : `Crédito ${t.creditFee}%`}
                        </option>
                      ))}
                  </select>
                </div>
              )}

              <div>
                <label className="mb-1 block text-xs font-bold text-text-muted">Cliente</label>
                <input
                  type="text"
                  value={payCustomer}
                  onChange={(e) => setPayCustomer(e.target.value)}
                  placeholder="Nome do cliente"
                  className="w-full rounded-xl border border-subtle bg-canvas px-3 py-2 text-sm outline-none focus:border-accent-primary"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-text-muted">Valor (R$)</label>
                <input
                  type="text"
                  value={payAmount}
                  onChange={(e) => setPayAmount(e.target.value)}
                  className="font-data w-full rounded-xl border border-subtle bg-canvas px-3 py-2 text-sm font-bold outline-none focus:border-accent-primary"
                />
              </div>
            </div>

            <button
              type="submit"
              className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-accent-primary px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:opacity-95"
            >
              <CheckCircle2 className="h-4 w-4" />
              Confirmar Recebimento
            </button>
          </form>
        </section>
      </div>

      {/* Histórico de Lançamentos */}
      <section className="rounded-2xl border border-subtle bg-surface p-5">
        <h2 className="mb-4 text-base font-extrabold">Últimos Recebimentos &amp; Cobranças</h2>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] text-left text-sm">
            <thead>
              <tr className="border-b border-subtle text-[11px] font-bold uppercase text-text-muted">
                <th className="pb-2.5">Data / Hora</th>
                <th className="pb-2.5">Cliente / Placa</th>
                <th className="pb-2.5">Método / Maquininha</th>
                <th className="pb-2.5 text-right">Bruto</th>
                <th className="pb-2.5 text-right">Taxa</th>
                <th className="pb-2.5 text-right">Líquido</th>
                <th className="pb-2.5 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-subtle/60">
              {transactions.map((tx) => (
                <tr key={tx.id} className="hover:bg-canvas/50">
                  <td className="font-data py-3 text-xs text-text-muted">{tx.createdAt}</td>
                  <td className="py-3">
                    <p className="font-bold">{tx.customerName}</p>
                    <p className="text-xs text-text-muted">
                      {tx.plate ? `${tx.plate} • ` : ''}
                      {tx.description}
                    </p>
                  </td>
                  <td className="py-3 text-xs">
                    <span className="rounded-lg bg-canvas px-2 py-1 font-bold uppercase">
                      {tx.method}
                    </span>
                    {tx.terminalName && (
                      <span className="ml-1.5 text-text-muted">({tx.terminalName})</span>
                    )}
                  </td>
                  <td className="font-data py-3 text-right font-bold">
                    {formatBRL(tx.grossAmount)}
                  </td>
                  <td className="font-data py-3 text-right text-xs text-red-500">
                    {tx.feeAmount > 0 ? `- ${formatBRL(tx.feeAmount)}` : 'R$ 0,00'}
                  </td>
                  <td className="font-data py-3 text-right font-extrabold text-emerald-600 dark:text-emerald-400">
                    {formatBRL(tx.netAmount)}
                  </td>
                  <td className="py-3 text-right">
                    {tx.status === 'pago' ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-1 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                        <CheckCircle2 className="h-3 w-3" /> Pago
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => markTransactionPaid(tx.id)}
                        className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-1 text-[11px] font-bold text-amber-700 hover:bg-amber-500/25 dark:text-amber-300"
                      >
                        <Clock className="h-3 w-3" /> Confirmar Pgto
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Modal Placa de Impressão A4 (.PDF) com QR Code Pix */}
      {showA4Modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/70 p-4 backdrop-blur-sm">
          <div className="w-full max-w-3xl rounded-2xl border border-subtle bg-surface p-5 shadow-2xl">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-extrabold">Placa de Impressão A4 — QR Code Pix (PDF)</h2>
                <p className="text-xs text-text-muted">
                  Clique em &ldquo;Imprimir / Salvar PDF&rdquo; e escolha <strong>Salvar como PDF</strong> (formato A4).
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handlePrintA4Pdf}
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-extrabold text-white shadow-sm hover:bg-emerald-700"
                >
                  <Printer className="h-4 w-4" />
                  Imprimir / Salvar PDF (A4)
                </button>
                <button
                  type="button"
                  onClick={() => setShowA4Modal(false)}
                  className="rounded-xl border border-subtle p-2 text-text-muted hover:text-text-primary"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-bold text-text-muted">
                  Título da Placa
                </label>
                <input
                  type="text"
                  value={a4Title}
                  onChange={(e) => setA4Title(e.target.value)}
                  className="w-full rounded-xl border border-subtle bg-canvas px-3 py-2 text-sm font-bold outline-none focus:border-accent-primary"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-text-muted">
                  Subtítulo / Local
                </label>
                <input
                  type="text"
                  value={a4Subtitle}
                  onChange={(e) => setA4Subtitle(e.target.value)}
                  className="w-full rounded-xl border border-subtle bg-canvas px-3 py-2 text-sm outline-none focus:border-accent-primary"
                />
              </div>
            </div>

            {/* Folha A4 de Impressão */}
            <div className="max-h-[68vh] overflow-y-auto rounded-xl border border-subtle bg-zinc-200 p-4 dark:bg-zinc-900">
              <div
                id="pix-a4-print-sheet"
                className="mx-auto flex w-full max-w-[560px] flex-col items-center justify-between rounded-2xl border-4 border-[#007f91] bg-white p-8 text-[#16333b] shadow-xl"
                style={{ minHeight: '760px' }}
              >
                {/* Topo Marca */}
                <div className="flex w-full flex-col items-center text-center">
                  <img
                    src="/logo-cor.png"
                    alt="Lava a Jato Tá Novo"
                    className="h-16 w-auto object-contain"
                  />
                  <span className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[#007f91]/10 px-4 py-1 text-xs font-extrabold tracking-widest text-[#007f91]">
                    PIX • PAGAMENTO INSTANTÂNEO
                  </span>
                  <h3 className="mt-3 text-3xl font-black tracking-tight text-[#16333b]">
                    {a4Title || 'PAGUE AQUI COM PIX'}
                  </h3>
                  <p className="mt-1 text-sm font-semibold text-[#6d8286]">{a4Subtitle}</p>
                </div>

                {/* QR Code Central */}
                <div className="my-6 flex flex-col items-center">
                  <div className="rounded-3xl border-4 border-[#16333b] bg-white p-4 shadow-md">
                    {staticBoardPixPayload ? (
                      <img
                        src={`https://api.qrserver.com/v1/create-qr-code/?size=320x320&margin=4&data=${encodeURIComponent(
                          staticBoardPixPayload
                        )}`}
                        alt="QR Code Pix A4"
                        width={260}
                        height={260}
                        className="h-64 w-64"
                      />
                    ) : (
                      <div className="flex h-64 w-64 items-center justify-center text-xs text-zinc-500">
                        Configure sua chave Pix
                      </div>
                    )}
                  </div>
                  <p className="mt-3 text-xs font-bold uppercase tracking-wider text-[#007f91]">
                    Aponte a câmera do app do seu banco
                  </p>
                </div>

                {/* Dados da Chave + Passo a Passo */}
                <div className="w-full space-y-4">
                  <div className="rounded-2xl border border-[#d3e8e3] bg-[#eff8f7] p-4 text-center">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#6d8286]">
                      Chave Pix ({keyType.toUpperCase()})
                    </p>
                    <p className="font-data mt-1 text-lg font-black text-[#16333b]">{pixKey}</p>
                    <p className="mt-1 text-xs font-semibold text-[#16333b]">
                      {merchantName} &bull; {merchantCity}
                    </p>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-center text-[11px] font-bold text-[#16333b]">
                    <div className="rounded-xl border border-[#d3e8e3] p-2.5">
                      <span className="block text-base font-black text-[#007f91]">1</span>
                      Abra o app do seu banco
                    </div>
                    <div className="rounded-xl border border-[#d3e8e3] p-2.5">
                      <span className="block text-base font-black text-[#007f91]">2</span>
                      Escolha Pix QR Code
                    </div>
                    <div className="rounded-xl border border-[#d3e8e3] p-2.5">
                      <span className="block text-base font-black text-[#007f91]">3</span>
                      Digite o valor e confirme
                    </div>
                  </div>

                  <p className="pt-2 text-center text-[11px] font-semibold text-[#6d8286]">
                    Lava a Jato Tá Novo &bull; Obrigado pela preferência!
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

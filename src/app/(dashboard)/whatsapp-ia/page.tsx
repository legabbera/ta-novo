'use client';

import { useState } from 'react';
import { Bot, CheckCircle2, QrCode, Send, Sparkles } from 'lucide-react';
import { useTaNovo } from '@/components/providers';

interface SimMessage {
  sender: 'cliente' | 'ia';
  text: string;
  time: string;
}

const INITIAL_CHAT: SimMessage[] = [
  {
    sender: 'ia',
    text: 'Olá! 👋 Sou a IA do *Lava a Jato Tá Novo*. Como posso deixar seu carro brilhando hoje? Você pode pedir preços, escolher "só aspiração" ou "lavagem completa sem silicone"!',
    time: '14:10',
  },
];

export default function WhatsappIaPage() {
  const { aiEnabled, setAiEnabled, addOrder, showToast } = useTaNovo();
  const [messages, setMessages] = useState<SimMessage[]>(INITIAL_CHAT);
  const [input, setInput] = useState('');
  const [autoReadyMsg, setAutoReadyMsg] = useState(
    '🚘✨ Seu carro Tá Novo! Pode vir buscar no Box 04. Obrigado pela preferência!'
  );

  const sendMessage = (textToSend: string) => {
    const clean = textToSend.trim();
    if (!clean) return;
    const now = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

    const userMsg: SimMessage = { sender: 'cliente', text: clean, time: now };
    let reply =
      'Perfeito! Temos horário livre hoje às 15h30. Deseja confirmar o agendamento? Se preferir *Sem Silicone no Painel*, já deixo registrado no seu perfil!';

    const lower = clean.toLowerCase();
    if (lower.includes('aspiração') || lower.includes('aspiracao')) {
      reply =
        '✨ *Só Aspiração & Higienização Interna* sai por R$ 35 (Hatch), R$ 40 (Sedan) ou R$ 50 (SUV). Já agendei um horário para você no Pátio (Setor 1)!';
      addOrder({
        plate: 'WPP-8A21',
        model: 'Fiat Argo',
        vehicleClass: 'Hatch',
        customerName: 'Cliente WhatsApp IA',
        customerPhone: '5521999887766',
        service: 'Só Aspiração',
        price: 35,
        sector: 'triagem',
        tags: [{ id: 'no-silicone', label: '🚫 SEM SILICONE NO PAINEL', critical: true }],
        validityLabel: 'Agendado via WhatsApp IA',
        origin: 'WhatsApp IA',
        scheduledTime: '15:30',
        progress: 10,
      });
    } else if (lower.includes('silicone') || lower.includes('suv') || lower.includes('completa')) {
      reply =
        '🚘 *Lavagem Completa para SUV* sai por *R$ 95,00* (50 min). Anotei sua preferência obrigatória: *🚫 SEM SILICONE NO PAINEL (acabamento fosco UV)* e já reservei seu box no Dashboard!';
      addOrder({
        plate: 'IAX-9F02',
        model: 'Jeep Renegade',
        vehicleClass: 'SUV',
        customerName: 'Lead WhatsApp IA',
        customerPhone: '5521998776655',
        service: 'Lavagem Completa',
        price: 95,
        sector: 'triagem',
        tags: [
          { id: 'no-silicone', label: '🚫 SEM SILICONE NO PAINEL', critical: true },
          { id: 'uv-fosco', label: '✨ Proteção UV Fosca' },
        ],
        validityLabel: 'Agendado via WhatsApp IA',
        origin: 'WhatsApp IA',
        scheduledTime: '16:00',
        progress: 10,
      });
    }

    setMessages((prev) => [...prev, userMsg, { sender: 'ia', text: reply, time: now }]);
    setInput('');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold sm:text-3xl">
          WhatsApp & Atendimento Inteligente por IA
        </h1>
        <p className="text-sm text-text-muted">
          Gerencie a instância do bot, teste agendamentos ao vivo direto no Pátio e configure avisos automáticos de carro pronto.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Coluna Esquerda: Status da Conexão & Regras */}
        <div className="space-y-5 lg:col-span-5">
          <div className="rounded-2xl border border-subtle bg-surface p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-300">
                  <Bot className="h-5 w-5" />
                </div>
                <div>
                  <div className="font-display text-sm font-extrabold">Tá Novo Bot v2.4</div>
                  <div className="flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                    <CheckCircle2 className="h-3.5 w-3.5" /> Instância Conectada
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setAiEnabled(!aiEnabled);
                  showToast(!aiEnabled ? '🤖 IA WhatsApp ativada!' : '⏸️ IA WhatsApp pausada.');
                }}
                className={`rounded-xl px-4 py-2 text-xs font-extrabold transition ${
                  aiEnabled
                    ? 'bg-emerald-600 text-white'
                    : 'border border-subtle bg-canvas text-text-muted'
                }`}
              >
                {aiEnabled ? 'IA Ativa' : 'IA Pausada'}
              </button>
            </div>

            <div className="mt-4 flex items-center gap-3 rounded-xl border border-dashed border-subtle bg-canvas/60 p-3.5 text-xs text-text-muted">
              <QrCode className="h-10 w-10 shrink-0 text-accent-primary" />
              <div>
                <strong className="text-text-primary">Sessão WhatsApp Business ativa</strong>
                <div>Número conectado: +55 (21) 99999-0000 • Webhook sincronizado.</div>
              </div>
            </div>
          </div>

          {/* Regras da IA */}
          <div className="rounded-2xl border border-subtle bg-surface p-5 shadow-sm">
            <h2 className="font-display text-base font-extrabold">
              Regras de Automação & Aviso de Retirada
            </h2>
            <p className="mt-1 text-xs text-text-muted">
              Disparada automaticamente quando um veículo é movido para o <b>Setor 4 (Pronto)</b>:
            </p>
            <textarea
              rows={3}
              value={autoReadyMsg}
              onChange={(e) => setAutoReadyMsg(e.target.value)}
              className="mt-3 w-full rounded-xl border border-subtle bg-canvas p-3 text-xs text-text-primary outline-none focus:border-accent-primary"
            />
            <button
              type="button"
              onClick={() => showToast('✅ Mensagem automática de "Carro Pronto" salva!')}
              className="mt-3 w-full rounded-xl bg-accent-primary py-2.5 text-xs font-bold text-white transition hover:opacity-95"
            >
              Salvar Regras da IA
            </button>
          </div>
        </div>

        {/* Coluna Direita: Simulador de Chat ao Vivo */}
        <div className="flex flex-col rounded-2xl border border-subtle bg-surface shadow-sm lg:col-span-7">
          <div className="flex items-center justify-between border-b border-subtle px-5 py-3.5">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-accent-primary" />
              <span className="font-display text-sm font-extrabold">
                Simulador de Atendimento WhatsApp IA (Ao Vivo)
              </span>
            </div>
            <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
              Grava direto no Dashboard
            </span>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto p-5" style={{ minHeight: 320, maxHeight: 420 }}>
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`flex ${m.sender === 'cliente' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[82%] rounded-2xl px-4 py-2.5 text-xs leading-relaxed shadow-sm ${
                    m.sender === 'cliente'
                      ? 'bg-accent-primary text-white'
                      : 'border border-subtle bg-canvas text-text-primary'
                  }`}
                >
                  <div>{m.text}</div>
                  <div className="mt-1 text-right text-[10px] opacity-70">{m.time}</div>
                </div>
              </div>
            ))}
          </div>

          {/* Atalhos rápidos de simulação */}
          <div className="flex flex-wrap gap-2 border-t border-subtle bg-canvas/50 px-4 py-2.5">
            <button
              type="button"
              onClick={() => sendMessage('Quero agendar lavagem completa sem silicone para SUV')}
              className="rounded-full border border-accent-secondary/50 bg-surface px-3 py-1 text-[11px] font-bold text-text-primary hover:border-accent-primary"
            >
              ✨ &quot;Lavagem completa sem silicone SUV&quot;
            </button>
            <button
              type="button"
              onClick={() => sendMessage('Quero agendar só aspiração para hoje')}
              className="rounded-full border border-accent-secondary/50 bg-surface px-3 py-1 text-[11px] font-bold text-text-primary hover:border-accent-primary"
            >
              🧹 &quot;Só aspiração para hoje&quot;
            </button>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
            className="flex gap-2 border-t border-subtle p-3.5"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Digite como cliente no WhatsApp..."
              className="flex-1 rounded-xl border border-subtle bg-canvas px-3.5 py-2.5 text-xs text-text-primary outline-none focus:border-accent-primary"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-accent-primary px-4 py-2.5 text-xs font-bold text-white transition hover:opacity-95"
            >
              <Send className="h-3.5 w-3.5" /> Enviar
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

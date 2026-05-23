/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { Client, ProjectStage, NicheType, Report, FileAttachment, ClientPostNote } from "../types";
import { calculateMetrics } from "../utils";
import { NICHE_BENCHMARKS } from "../types";
import { 
  ArrowLeft, 
  Calendar, 
  Sparkles, 
  FileText, 
  Plus, 
  PlusCircle,
  FileUp, 
  Image as ImageIcon, 
  StickyNote, 
  AlertTriangle, 
  ArrowUpRight, 
  CheckCircle, 
  Printer, 
  Trash2, 
  Activity,
  UserCheck,
  Briefcase,
  RefreshCw,
  TrendingUp,
  DollarSign,
  Percent,
  Search,
  Upload,
  Layers,
  HelpCircle,
  X,
  Edit,
  Download,
  Folder
} from "lucide-react";

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend
} from "recharts";

interface ClientDetailsProps {
  client: Client;
  onBack: () => void;
  onUpdateClientStage: (clientId: string, stage: ProjectStage) => void;
  onAddClientNote: (clientId: string, note: Omit<ClientPostNote, 'id' | 'createdAt'>) => void;
  onDeleteClientNote: (clientId: string, noteId: string) => void;
  onAddClientDocument: (clientId: string, doc: { name: string; content: string }) => void;
  onDeleteClientDocument: (clientId: string, docId: string) => void;
  onAddClientReport: (clientId: string, report: Omit<Report, 'id'>) => void;
  onDeleteClientReport: (clientId: string, reportId: string) => void;
  onAddClientAttachmentSimulated: (clientId: string, reportId: string, attachment: Omit<FileAttachment, 'id' | 'uploadedAt'>) => void;
  onUpdateClient: (clientId: string, updatedFields: Partial<Client>) => void;
}

export default function ClientDetails({
  client,
  onBack,
  onUpdateClientStage,
  onAddClientNote,
  onDeleteClientNote,
  onAddClientDocument,
  onDeleteClientDocument,
  onAddClientReport,
  onDeleteClientReport,
  onAddClientAttachmentSimulated,
  onUpdateClient
}: ClientDetailsProps) {
  
  const [activeTab, setActiveTab] = useState<'stage' | 'notes' | 'documents' | 'reports' | 'dashboards'>('stage');

  // Supporting states for visual dashboards subfolder & uploads
  const [selectedDashboardMetric, setSelectedDashboardMetric] = useState<string>("spend");
  const [secondaryDashboardMetrics, setSecondaryDashboardMetrics] = useState<string[]>(["revenue"]);
  const [uploadedFileType, setUploadedFileType] = useState<'image' | 'pdf' | 'txt' | null>(null);
  const [uploadedFileName, setUploadedFileName] = useState<string>("");
  const [uploadedFileContent, setUploadedFileContent] = useState<string>("");

  // Notes Form State
  const [noteTitle, setNoteTitle] = useState("");
  const [noteContent, setNoteContent] = useState("");

  // Documents Form State
  const [docName, setDocName] = useState("");
  const [docContent, setDocContent] = useState("");

  // Report Creation States
  const [isCreatingReport, setIsCreatingReport] = useState(false);
  const [reportType, setReportType] = useState<'weekly' | 'monthly'>('weekly');
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [notes, setNotes] = useState("");

  // Raw metrics inputs
  const [impressions, setImpressions] = useState(50000);
  const [clicks, setClicks] = useState(1000);
  const [spend, setSpend] = useState(1500);
  const [leads, setLeads] = useState(120);
  const [conversions, setConversions] = useState(30);
  const [revenue, setRevenue] = useState(4500);

  // File Attachment Forms (for Reports)
  const [selectedReportIdForAttached, setSelectedReportIdForAttached] = useState<string | null>(null);
  const [attachmentName, setAttachmentName] = useState("");
  const [attachmentType, setAttachmentType] = useState<'pdf' | 'image' | 'doc'>('pdf');
  const [attachedUrl, setAttachedUrl] = useState("");

  // Editable Target Benchmarks inside the UI
  const [customCtr, setCustomCtr] = useState<string>("");
  const [customCpc, setCustomCpc] = useState<string>("");
  const [customRoas, setCustomRoas] = useState<string>("");
  const [customConvRate, setCustomConvRate] = useState<string>("");
  const [customCpa, setCustomCpa] = useState<string>("");

  // Customizable Historical Values
  const [customHistSpend, setCustomHistSpend] = useState<string>("");
  const [customHistRevenue, setCustomHistRevenue] = useState<string>("");
  const [customHistClicks, setCustomHistClicks] = useState<string>("");
  const [customHistImpressions, setCustomHistImpressions] = useState<string>("");
  const [isHistCustomOpen, setIsHistCustomOpen] = useState(false);

  // Editing Reports Inline State
  const [editingReportId, setEditingReportId] = useState<string | null>(null);
  const [editRepStart, setEditRepStart] = useState("");
  const [editRepEnd, setEditRepEnd] = useState("");
  const [editRepImps, setEditRepImps] = useState(0);
  const [editRepClicks, setEditRepClicks] = useState(0);
  const [editRepSpend, setEditRepSpend] = useState(0);
  const [editRepLeads, setEditRepLeads] = useState(0);
  const [editRepConvs, setEditRepConvs] = useState(0);
  const [editRepRev, setEditRepRev] = useState(0);
  const [editRepNotes, setEditRepNotes] = useState("");

  // Temporary niche select state for previewing "Estatísticas Médias da Indústria" as a hidden selective list
  const [industrySelect, setIndustrySelect] = useState<NicheType>(client.niche);
  const [isIndustryDropdownOpen, setIsIndustryDropdownOpen] = useState(false);

  // Local media upload state
  const [uploadSelectedImage, setUploadSelectedImage] = useState<string | null>(null);
  const [uploadProgressMsg, setUploadProgressMsg] = useState("");

  // AI loading and outputs
  const [isAiLoading, setIsAiLoading] = useState<string | null>(null); // reportId or null

  // Fetch standard benchmarks of the selected look up industry
  const currentIndustryBenchmark = NICHE_BENCHMARKS[industrySelect];
  const originalNicheBenchmark = NICHE_BENCHMARKS[client.niche];

  // Map goals of this specific client, prioritizing custom user overrides
  const targetCtr = client.customCtr !== undefined ? client.customCtr : originalNicheBenchmark.avgCtr;
  const targetCpc = client.customCpc !== undefined ? client.customCpc : originalNicheBenchmark.avgCpc;
  const targetRoas = client.customRoas !== undefined ? client.customRoas : originalNicheBenchmark.avgRoas;
  const targetConvRate = client.customConvRate !== undefined ? client.customConvRate : originalNicheBenchmark.avgConvRate;
  const targetCpa = client.customCpa !== undefined ? client.customCpa : originalNicheBenchmark.avgCpa;

  // Initialize editable metas input states
  useEffect(() => {
    setCustomCtr(client.customCtr !== undefined ? String(client.customCtr) : "");
    setCustomCpc(client.customCpc !== undefined ? String(client.customCpc) : "");
    setCustomRoas(client.customRoas !== undefined ? String(client.customRoas) : "");
    setCustomConvRate(client.customConvRate !== undefined ? String(client.customConvRate) : "");
    setCustomCpa(client.customCpa !== undefined ? String(client.customCpa) : "");

    setCustomHistSpend(client.customHistoricalSpend !== undefined ? String(client.customHistoricalSpend) : "");
    setCustomHistRevenue(client.customHistoricalRevenue !== undefined ? String(client.customHistoricalRevenue) : "");
    setCustomHistClicks(client.customHistoricalClicks !== undefined ? String(client.customHistoricalClicks) : "");
    setCustomHistImpressions(client.customHistoricalImpressions !== undefined ? String(client.customHistoricalImpressions) : "");
  }, [
    client.id, 
    client.customCtr, 
    client.customCpc, 
    client.customRoas, 
    client.customConvRate, 
    client.customCpa,
    client.customHistoricalSpend,
    client.customHistoricalRevenue,
    client.customHistoricalClicks,
    client.customHistoricalImpressions
  ]);

  // Sync state if niche changes
  useEffect(() => {
    setIndustrySelect(client.niche);
  }, [client.niche]);

  // Handle saving target overrides
  const saveCustomGoals = () => {
    onUpdateClient(client.id, {
      customCtr: customCtr.trim() !== "" ? parseFloat(customCtr) : undefined,
      customCpc: customCpc.trim() !== "" ? parseFloat(customCpc) : undefined,
      customRoas: customRoas.trim() !== "" ? parseFloat(customRoas) : undefined,
      customConvRate: customConvRate.trim() !== "" ? parseFloat(customConvRate) : undefined,
      customCpa: customCpa.trim() !== "" ? parseFloat(customCpa) : undefined,
    });
    alert("Metas balizadoras personalizadas salvas com sucesso para este cliente!");
  };

  const saveCustomHistoricalAdjustments = () => {
    onUpdateClient(client.id, {
      customHistoricalSpend: customHistSpend.trim() !== "" ? parseFloat(customHistSpend) : undefined,
      customHistoricalRevenue: customHistRevenue.trim() !== "" ? parseFloat(customHistRevenue) : undefined,
      customHistoricalClicks: customHistClicks.trim() !== "" ? parseFloat(customHistClicks) : undefined,
      customHistoricalImpressions: customHistImpressions.trim() !== "" ? parseFloat(customHistImpressions) : undefined,
    });
    alert("Dados históricos consolidados ajustados com sucesso!");
  };

  const handleGenerateIaMeetingReport = () => {
    let reportTitle = "";
    let reportContent = "";

    if (client.stage === ProjectStage.ATRACAO) {
      reportTitle = `🤖 [IA Generated] Reunião de Alinhamento: Etapa ATRAÇÃO (Nicho ${client.niche})`;
      reportContent = `🤖 SHARKSALES AI - DIRETRIZ DE REUNIÃO DE ALINHAMENTO GERAL
Etapa do Projeto: ATRAÇÃO (Nicho: ${client.niche})
Gerado em: ${new Date().toLocaleString()}

O principal gargalo desta etapa é a aquisição de tráfego qualificado e o aumento do interesse inicial (CTR). 

📌 PAUTA DA REUNIÃO SUGERIDA:
1. Alinhamento de Oferta Irresistível: Definir um produto/serviço de entrada de baixa barreira (Ímã de Contatos) para atrair leads frios.
2. Planejamento de Produção Criativa (Vídeo de Gancho rápido): Mapear criativos dinâmicos focando em problemas reais da persona nas primeiras 3 segundos.
3. Raio de Cobertura Geográfica: Auditar exatamente a localização das campanhas para blindar apenas pontos de alta densidade financeira.

📋 INFORMAÇÕES QUE DEVEM SER COLETADAS DO CLIENTE:
• Faixa etária e gênero predominante dos clientes mais lucrativos da história do cliente.
• Capacidade máxima semanal de absorção de novos leads pela equipe de atendimento comercial.
• Diferencial estético/da marca que faça o lead parar a rolagem das redes sociais.`;
    } else if (client.stage === ProjectStage.CONFIANCA) {
      reportTitle = `🤖 [IA Generated] Reunião de Alinhamento: Etapa CONFIANÇA (Nicho ${client.niche})`;
      reportContent = `🤖 SHARKSALES AI - DIRETRIZ DE REUNIÃO DE ALINHAMENTO GERAL
Etapa do Projeto: CONFIANÇA (Nicho: ${client.niche})
Gerado em: ${new Date().toLocaleString()}

Nesta etapa, o foco principal é remover a fricção de compra e construir robusta validação de autoridade e segurança no atendimento comercial.

📌 PAUTA DA REUNIÃO SUGERIDA:
1. Auditoria no Tempo de Resposta (SLA): Garantir que o lead receba o primeiro contato comercial em no máximo 10 minutos após o cadastro.
2. Alinhamento de Depoimentos e Provas Sociais: Coletar prints de WhatsApp ou vídeos curtos de satisfação para usar em campanhas de remarketing.
3. Auditoria do Funil Comercial: Identificar onde os leads estão engasgando no pipeline de vendas (fase de orçamento, análise de crédito, etc).

📋 INFORMAÇÕES QUE DEVEM SER COLETADAS DO CLIENTE:
• Gravação ou exemplos de conversas reais de fechamento que deram certo.
• Principais objeções ou desculpas levantadas pelos clientes no momento do não-fechamento.
• Certificações, prêmios ou dados estatísticos que comprovem a autoridade de mercado do cliente.`;
    } else {
      reportTitle = `🤖 [IA Generated] Reunião de Alinhamento: Etapa CONVERSÃO (Nicho ${client.niche})`;
      reportContent = `🤖 SHARKSALES AI - DIRETRIZ DE REUNIÃO DE ALINHAMENTO GERAL
Etapa do Projeto: CONVERSÃO (Nicho: ${client.niche})
Gerado em: ${new Date().toLocaleString()}

Aqui trabalhamos a escala horizontal de vendas, focando primariamente em maximizar o ROAS, campanhas de público quente e cross-selling.

📌 PAUTA DA REUNIÃO SUGERIDA:
1. Gargalos na Finalização do Pedido: Analisar a taxa de conversão final e auditar formas de pagamento (Pix vs Cartão vs Boleto Parcelado).
2. Oferta de Combos ou Incremento de Ticket Médio: Estruturar cupons por faixa de compra ou incentivar promoções progressivas ("leve mais por menos").
3. Remarketing Ativo no Carrinho Abandonado: Desenvolver sequências persuasivas para recuperar clientes que desistiram do checkout de última hora.

📋 INFORMAÇÕES QUE DEVEM SER COLETADAS DO CLIENTE:
• Taxa de abandono de carrinho registrada nativamente nos sistemas do cliente no último ciclo (%).
• Lista de produtos com estoque elevado e alta margem de lucro para queima estratégica em campanhas.
• Histórico de reclamações de pós-venda que impactam o cancelamento ou chargebacks de compras.`;
    }

    onAddClientDocument(client.id, { name: reportTitle, content: reportContent });
  };

  const handleGenerateOnboardingReport = () => {
    const reportTitle = `🤖 [IA Onboarding] Roteiro de Reunião Inicial - ${client.name}`;
    const reportContent = `🤖 SHARK DEEP AI - DIRETRIZ DE REUNIÃO DE ONBOARDING (KICK-OFF)
Cliente: ${client.name} | Nicho: ${client.niche}
Gerado em: ${new Date().toLocaleString()}

O onboarding inicial é o pilar de alinhamento de expectativas e obtenção dos acessos de canais.

📌 PAUTA DA REUNIÃO SUGERIDA (KICK-OFF DE TRÁFEGO):
1. Alinhamento de SLA e Comunicação: Formalizar o horário de atendimento comercial, canais oficiais (WhatsApp/Slack) e prazos de aprovação de criativos.
2. Definição do Perfil de Cliente Ideal (ICP): Mapear em detalhe as dores, medos, idade, classe socioeconômica e hábitos do público comprador.
3. Configuração Técnica de Mídias: Validar compartilhamento de contas de anúncio (Meta BM, Google Ads), pixel, API de conversões e conexões do catálogo de produtos.
4. Histórico de Vendas Anterior: Investigar dados anteriores de faturamento, anúncios antigos que já rodaram e ofertas validadas.

📋 INFORMAÇÕES QUE DEVEM SER COLETADAS DO CLIENTE:
• ID ou convites aceitos nas mídias de anúncio do cliente.
• Lista de materiais de marca, fotos, logotipos e manual de identidade visual.
• Expectativa palpável de faturamento no ciclo dos primeiros 30 a 60 dias.
• Principais concorrentes do nicho que o cliente admira ou monitora.`;

    onAddClientDocument(client.id, { name: reportTitle, content: reportContent });
    alert("Pronto! O roteiro de Onboarding foi gerado e adicionado à pasta do cliente!");
  };

  const handleGenerateWeeklyReportTemplate = () => {
    const reportTitle = `🤖 [IA Semanal] Roteiro de Reunião de Acompanhamento - ${client.name}`;
    const reportContent = `🤖 SHARK DEEP AI - DIRETRIZ DE REUNIÃO SEMANAL (ALINHAMENTO & AJUSTE)
Cliente: ${client.name} | Nicho: ${client.niche}
Gerado em: ${new Date().toLocaleString()}

Esta pauta garante a manutenção constante da sintonia operacional e a ágil tomada de decisão frente aos números capturados.

📌 PAUTA DA REUNIÃO SUGERIDA:
1. Revisão Semanal de Métricas: Verificar o investimento realizado contra faturamento/leads capturados no período anterior.
2. Diagnóstico de Criativos Ativos: Identificar criativos campeões que mantêm o CTR alto e planejar a desativação daqueles com saturação (fadiga de relevância).
3. Feedback Qualitativo Comercial (WhatsApp/CRM): Coletar o retorno da equipe de atendimento sobre a temperatura e propensão de vendas dos leads enviados.
4. Ajuste Direcional de Investimento: Planear aumentos pontuais de verba de até 20% para escalabilidade, ou controle de gastos em horários críticos.

📋 INFORMAÇÕES QUE DEVEM SER COLETADAS DO CLIENTE:
• De todos os leads enviados na semana, quantos de fato responderam e quantos viraram orçamentos qualificados.
• Eventuais problemas com quedas ou instabilidades no site do cliente ou no WhatsApp comercial.
• Necessidades pontuais de divulgação de novas ofertas rápidas ou liquidações de estoque.`;

    onAddClientDocument(client.id, { name: reportTitle, content: reportContent });
    alert("Pronto! Roteiro de Reunião Semanal adicionado aos documentos da pasta!");
  };

  const handleGenerateClientReportFormat = () => {
    const reportTitle = `🤖 [IA Formato] Template de Relatório Executivo - ${client.name}`;
    const reportContent = `🤖 SHARK DEEP AI - TEMPLATE DE RELATÓRIO DO CONTROLADOR DE TRÁFEGO
Modelo Recomendado para Envio ao Cliente: ${client.name}

Utilize este formato estruturado para enviar boletins informativos e resumos cirúrgicos ao seu cliente pelo WhatsApp ou e-mail.

---

📊 BOLETIM DE PERFORMANCE - SHARK DEEP PERFORMANCE
Cliente sob foco: ${client.name} | Etapa Atual: ${client.stage}

✅ 1. BALANÇO FINANCEIRO DO PERÍODO
• Investimento Realizado: R$ (Inserir)
• Retorno de Faturamento Gerado (ROAS): (Inserir)x
• Custo Médio por Resultado (CPA/CPL): R$ (Inserir)
• Cliques Gerais Registrados (CTR): (Inserir)%

🎯 2. DIAGNÓSTICO DO GESTOR DE TRÁFEGO DE ELITE
[IA Insight]: Na última semana o nicho ${client.niche} apresentou flutuações. Conseguimos otimizar a CTR modificando a chamada das campanhas de entrada.

🔥 3. PRÓXIMOS PASSOS E PLANO DE ESCALABILIDADE (Ação imediata):
- [ ] Ativar novas variações de vídeos focando em remarketing e público engajado.
- [ ] Subir verba de forma parcelada nas campanhas de público quente no final de semana.
- [ ] Implementar o novo roteiro com gatilhos de segurança no WhatsApp comercial.`;

    onAddClientDocument(client.id, { name: reportTitle, content: reportContent });
    alert("Pronto! O Template de Formato de Relatório Executivo foi gerado no catálogo do cliente!");
  };

  // Calculations for Client Summary Dashboard (since day 1 to current) with custom offsets
  const reportCount = client.reports.length;
  const baseSpend = client.reports.reduce((acc, r) => acc + (r.metrics.spend || 0), 0);
  const histSpend = baseSpend + (client.customHistoricalSpend !== undefined ? client.customHistoricalSpend : 0);
  
  const baseRevenue = client.reports.reduce((acc, r) => acc + (r.metrics.revenue || 0), 0);
  const histRevenue = baseRevenue + (client.customHistoricalRevenue !== undefined ? client.customHistoricalRevenue : 0);
  
  const histRoas = histSpend > 0 ? histRevenue / histSpend : 0;
  
  const baseClicks = client.reports.reduce((acc, r) => acc + (r.metrics.clicks || 0), 0);
  const histClicks = baseClicks + (client.customHistoricalClicks !== undefined ? client.customHistoricalClicks : 0);
  
  const baseImpressions = client.reports.reduce((acc, r) => acc + (r.metrics.impressions || 0), 0);
  const histImpressions = baseImpressions + (client.customHistoricalImpressions !== undefined ? client.customHistoricalImpressions : 0);
  
  const histCtr = histImpressions > 0 ? (histClicks / histImpressions) * 100 : 0;
  const histCpc = histClicks > 0 ? histSpend / histClicks : 0;

  const histConversions = client.reports.reduce((acc, r) => acc + (r.metrics.conversions || 0), 0);
  const histLeads = client.reports.reduce((acc, r) => acc + (r.metrics.leads || 0), 0);
  const histCpa = histConversions > 0 ? histSpend / histConversions : (histLeads > 0 ? histSpend / histLeads : 0);

  let earliestDateText = "Fase Inicial";
  if (client.reports.length > 0) {
    const dates = client.reports.map(r => new Date(r.startDate).getTime());
    const minDateTs = Math.min(...dates);
    earliestDateText = new Date(minDateTs).toLocaleDateString();
  }

  // Visual dashboards timeline data and metrics helper
  const timelineData = React.useMemo(() => {
    if (!client.reports || client.reports.length === 0) return [];
    return [...client.reports]
      .sort((a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime())
      .map((report) => {
        const { spend, revenue, clicks, impressions, leads, conversions } = report.metrics;
        const ctr = report.metrics.ctr || (clicks && impressions ? (clicks / impressions) * 100 : 0);
        const cpc = report.metrics.cpc || (clicks && spend ? (spend / clicks) : 0);
        const roas = report.metrics.roas || (spend && revenue ? (revenue / spend) : 0);
        const convRate = (conversions && clicks) ? (conversions / clicks) * 100 : 0;
        const cpa = (conversions && spend) ? (spend / conversions) : 0;

        return {
          name: new Date(report.endDate).toLocaleDateString('pt-BR'),
          period: `${new Date(report.startDate).toLocaleDateString('pt-BR', {day: '2-digit', month: '2-digit'})} a ${new Date(report.endDate).toLocaleDateString('pt-BR', {day: '2-digit', month: '2-digit'})}`,
          spend: Math.round(spend || 0),
          revenue: Math.round(revenue || 0),
          clicks: Math.round(clicks || 0),
          impressions: Math.round(impressions || 0),
          leads: Math.round(leads || 0),
          conversions: Math.round(conversions || 0),
          ctr: parseFloat(ctr.toFixed(2)),
          cpc: parseFloat(cpc.toFixed(2)),
          roas: parseFloat(roas.toFixed(2)),
          conversion_rate: parseFloat(convRate.toFixed(2)),
          cpa: parseFloat(cpa.toFixed(2))
        };
      });
  }, [client.reports]);

  const METRICS_DICTIONARY: Record<string, { label: string; color: string; prefix: string; suffix: string }> = React.useMemo(() => ({
    spend: { label: "Investimento Realizado", color: "#f59e0b", prefix: "R$ ", suffix: "" },
    revenue: { label: "Faturamento Bruto", color: "#10b981", prefix: "R$ ", suffix: "" },
    clicks: { label: "Cliques de Entrada", color: "#3b82f6", prefix: "", suffix: " cliques" },
    impressions: { label: "Impressões de Anúncio", color: "#8b5cf6", prefix: "", suffix: " imp" },
    leads: { label: "Contatos Capturados (Leads)", color: "#ec4899", prefix: "", suffix: " leads" },
    conversions: { label: "Vendas Diretas", color: "#e11d48", prefix: "", suffix: " vendas" },
    ctr: { label: "Clive Value Ratio (CTR %)", color: "#06b6d4", prefix: "", suffix: "%" },
    cpc: { label: "Custo por Clique (CPC)", color: "#f43f5e", prefix: "R$ ", suffix: "" },
    roas: { label: "Retorno da Verba (ROAS)", color: "#a855f7", prefix: "", suffix: "x" },
    conversion_rate: { label: "Taxa de Conversão comercial (%)", color: "#14b8a6", prefix: "", suffix: "%" },
    cpa: { label: "Custo por Adquirente (CPA)", color: "#ef4444", prefix: "R$ ", suffix: "" }
  }), []);

  const handlePopulateDemoReports = () => {
    const demoReports = [
      {
        type: 'weekly' as const,
        startDate: '2026-05-01',
        endDate: '2026-05-07',
        metrics: { spend: 800, revenue: 2400, clicks: 640, impressions: 22000, leads: 82, conversions: 24, ctr: 2.9, cpc: 1.25, roas: 3.0, conversionRate: 3.75, cpa: 33.3 },
        notes: "Semana inicial de testes de criativos. Público de interesse focado em empresários demonstrou ótimo desempenho.",
        attachments: []
      },
      {
        type: 'weekly' as const,
        startDate: '2026-05-08',
        endDate: '2026-05-14',
        metrics: { spend: 1200, revenue: 3800, clicks: 910, impressions: 29000, leads: 115, conversions: 35, ctr: 3.14, cpc: 1.31, roas: 3.17, conversionRate: 3.84, cpa: 34.2 },
        notes: "Escala horizontal de verba nos criativos vencedores direcionando tráfego qualificado para WhatsApp comercial.",
        attachments: []
      },
      {
        type: 'weekly' as const,
        startDate: '2026-05-15',
        endDate: '2026-05-21',
        metrics: { spend: 1500, revenue: 5120, clicks: 1220, impressions: 38000, leads: 154, conversions: 46, ctr: 3.21, rsb: 1.25, cpc: 1.23, roas: 3.41, conversionRate: 3.77, cpa: 32.6 },
        notes: "Excelente performance de remarketing dinâmico de público quente para incentivo de finalização de pedidos.",
        attachments: []
      }
    ];

    demoReports.forEach(rep => {
      onAddClientReport(client.id, rep);
    });
    alert("Pronto! 3 relatórios de amostragem foram adicionados na base local. Agora você pode analisar os gráficos dinâmicos!");
  };

  const handleSaveNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteTitle.trim() || !noteContent.trim()) return;
    onAddClientNote(client.id, { title: noteTitle, content: noteContent });
    setNoteTitle("");
    setNoteContent("");
  };

  const handleSaveDoc = (e: React.FormEvent) => {
    e.preventDefault();
    if (!docName.trim() || !docContent.trim()) return;
    onAddClientDocument(client.id, { name: docName, content: docContent });
    setDocName("");
    setDocContent("");
  };

  const handleCreateReport = (e: React.FormEvent) => {
    e.preventDefault();
    if (!startDate || !endDate) {
      alert("Por favor selecione datas inicial e final para o ciclo de tráfego.");
      return;
    }

    const calculated = calculateMetrics({
      impressions,
      clicks,
      spend,
      leads,
      conversions,
      revenue
    });

    onAddClientReport(client.id, {
      clientId: client.id,
      type: reportType,
      startDate,
      endDate,
      metrics: calculated,
      notes,
      attachments: []
    });

    setIsCreatingReport(false);
    setNotes("");
    setImpressions(50000);
    setClicks(1000);
    setSpend(1500);
    setLeads(120);
    setConversions(30);
    setRevenue(4500);
  };

  const startEditingReport = (rep: Report) => {
    setEditingReportId(rep.id);
    setEditRepStart(rep.startDate);
    setEditRepEnd(rep.endDate);
    setEditRepImps(rep.metrics.impressions);
    setEditRepClicks(rep.metrics.clicks);
    setEditRepSpend(rep.metrics.spend);
    setEditRepLeads(rep.metrics.leads);
    setEditRepConvs(rep.metrics.conversions);
    setEditRepRev(rep.metrics.revenue);
    setEditRepNotes(rep.notes || "");
  };

  const saveReportInlineEdit = (repId: string) => {
    const calculated = calculateMetrics({
      impressions: editRepImps,
      clicks: editRepClicks,
      spend: editRepSpend,
      leads: editRepLeads,
      conversions: editRepConvs,
      revenue: editRepRev
    });

    const updatedReports = client.reports.map(r => {
      if (r.id === repId) {
        return {
          ...r,
          startDate: editRepStart,
          endDate: editRepEnd,
          metrics: calculated,
          notes: editRepNotes
        };
      }
      return r;
    });

    onUpdateClient(client.id, { reports: updatedReports });
    setEditingReportId(null);
  };

  const handleAttachFileToReport = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedReportIdForAttached || !attachmentName.trim()) return;

    let finalUrl = attachedUrl.trim();
    if (!finalUrl) {
      finalUrl = attachmentType === 'image' 
        ? "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=300&q=80"
        : "#";
    }

    onAddClientAttachmentSimulated(client.id, selectedReportIdForAttached, {
      name: attachmentName,
      type: attachmentType,
      url: finalUrl
    });

    setSelectedReportIdForAttached(null);
    setAttachmentName("");
    setAttachedUrl("");
  };

  // Convert uploaded image file path directly down to base64 structure, with PDF & text document support
  const handleLocalFolderMediaUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const fileType = file.type;
    const fileName = file.name;

    setUploadedFileName(fileName);

    if (fileType.startsWith("image/")) {
      setUploadProgressMsg("Processando foto...");
      setUploadedFileType("image");
      const reader = new FileReader();
      reader.onload = () => {
        const base64Url = reader.result as string;
        setUploadSelectedImage(base64Url);
        setUploadedFileContent("");
        setUploadProgressMsg(`Foto "${fileName}" carregada com sucesso! Escolha o destino abaixo:`);
      };
      reader.readAsDataURL(file);
    } else if (fileType === "application/pdf") {
      setUploadProgressMsg("Processando arquivo PDF...");
      setUploadedFileType("pdf");
      const reader = new FileReader();
      reader.onload = () => {
        const base64Url = reader.result as string;
        setUploadSelectedImage(base64Url); // Save base64 preview structure
        setUploadedFileContent(`[DOCUMENTO PDF INTEGRADO]\nArquivo: ${fileName}\nTamanho: ${(file.size / 1024).toFixed(1)} KB\n\nEste PDF foi arquivado e indexado com êxito na pasta do cliente.`);
        setUploadProgressMsg(`Documento PDF "${fileName}" carregado com sucesso!`);
      };
      reader.readAsDataURL(file);
    } else {
      // Treat as text/document
      setUploadProgressMsg("Processando documento de texto...");
      setUploadedFileType("txt");
      const reader = new FileReader();
      reader.onload = () => {
        const textContent = reader.result as string;
        setUploadSelectedImage("https://images.unsplash.com/photo-1586281380349-632531db7ed4?auto=format&fit=crop&w=150&q=80"); // beautiful document icon
        setUploadedFileContent(textContent);
        setUploadProgressMsg(`Documento de texto "${fileName}" carregado com sucesso!`);
      };
      reader.readAsText(file);
    }
  };

  const applyMediaAsCover = () => {
    if (!uploadSelectedImage) return;
    onUpdateClient(client.id, { coverImageUrl: uploadSelectedImage });
    alert("A imagem de capa da pasta do cliente foi atualizada!");
    setUploadSelectedImage(null);
    setUploadProgressMsg("");
    setUploadedFileType(null);
  };

  const applyMediaAsCatalogDoc = () => {
    if (!uploadSelectedImage && !uploadedFileContent) return;
    
    let docNameStr = uploadedFileName || "documento_upload_" + new Date().getTime();
    let docContentStr = "";

    if (uploadedFileType === "image") {
      docContentStr = "[IMAGEM EM ANEXO BASE64] Banner / Criativo catalogado do projeto para verificação estratégica.";
    } else if (uploadedFileType === "pdf") {
      docContentStr = uploadedFileContent || "PDF em anexo pronto para visualização.";
    } else {
      docContentStr = uploadedFileContent || "Documento catalogado.";
    }

    onAddClientDocument(client.id, {
      name: docNameStr,
      content: docContentStr
    });
    
    alert("Documento inserido com sucesso na pasta do cliente!");
    setUploadSelectedImage(null);
    setUploadedFileContent("");
    setUploadProgressMsg("");
    setUploadedFileType(null);
  };

  const applyMediaAsReportAttachment = () => {
    if (!uploadSelectedImage) return;
    if (client.reports.length === 0) {
      alert("Por favor, crie um relatório de período para poder anexar criativos a ele.");
      return;
    }
    const lastReportId = client.reports[client.reports.length - 1].id;
    onAddClientAttachmentSimulated(client.id, lastReportId, {
      name: uploadedFileName || "criativo_painel_anuncio.png",
      type: uploadedFileType === "pdf" ? "pdf" : "image",
      url: uploadSelectedImage
    });
    alert("Arquivo anexado com sucesso ao relatório de tráfego mais recente!");
    setUploadSelectedImage(null);
    setUploadedFileContent("");
    setUploadProgressMsg("");
    setUploadedFileType(null);
  };

  const runAiAnalysisOnReport = async (report: Report) => {
    setIsAiLoading(report.id);
    try {
      const resp = await fetch("/api/gemini/analyze-report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clientName: client.name,
          niche: client.niche,
          nicheCustomDescription: client.nicheCustomDescription,
          stage: client.stage,
          metrics: report.metrics,
          benchmark: {
            avgCtr: targetCtr,
            avgCpc: targetCpc,
            avgRoas: targetRoas,
            avgConvRate: targetConvRate,
            avgCpa: targetCpa,
            description: originalNicheBenchmark.description
          }
        })
      });

      if (!resp.ok) throw new Error("Erro de resposta do servidor.");
      const data = await resp.json();

      report.aiAnalysisOutput = data.analysis;
      report.analysisDate = new Date().toLocaleDateString();
      
      onUpdateClient(client.id, { reports: [...client.reports] });
    } catch (err) {
      console.error(err);
      alert("Falha ao processar as métricas através do robô de IA.");
    } finally {
      setIsAiLoading(null);
    }
  };

  const triggerPdfPrint = (reportId: string) => {
    const reportElem = document.getElementById(`print_report_${reportId}`);
    if (!reportElem) return;

    const originalContent = document.body.innerHTML;
    const printContent = reportElem.innerHTML;

    const style = document.createElement('style');
    style.innerHTML = `
      @media print {
        body { background-color: white !important; color: black !important; padding: 20px !important; }
        .no-print { display: none !important; }
        .text-white { color: black !important; }
        .bg-slate-900, .bg-slate-950, .bg-slate-900\\/50 { background: white !important; border: 1px solid #ddd !important; }
        .text-cyan-400, .text-emerald-400 { color: #000 !important; font-weight: bold !important; }
        .border-slate-800 { border-color: #eee !important; }
      }
    `;
    document.head.appendChild(style);
    
    window.print();
    document.head.removeChild(style);
  };

  return (
    <div id="client_detail_cabinet" className="space-y-6">
      
      {/* 1. Project Cover Banner with Real-time Stage Text Status & Selector */}
      <div className="relative min-h-[200px] w-full rounded-2xl overflow-hidden border border-slate-800 bg-slate-950 flex flex-col justify-end p-6 select-none">
        <img 
          src={client.coverImageUrl || "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=600&q=80"} 
          alt={client.name} 
          className="absolute inset-0 w-full h-full object-cover opacity-40 pointer-events-none"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/30 to-transparent pointer-events-none"></div>
        
        {/* Dynamic Stage Badge & Changer overlaid on top-right of the banner */}
        <div className="absolute top-4 right-4 z-10 font-mono flex flex-col items-end gap-1.5">
          <span className={`px-2.5 py-1 text-[10px] font-black uppercase tracking-wider rounded border shadow-lg ${
            client.stage === ProjectStage.ATRACAO 
              ? 'bg-amber-500 text-slate-950 border-amber-300' 
              : client.stage === ProjectStage.CONFIANCA
              ? 'bg-cyan-500 text-slate-950 border-cyan-300'
              : 'bg-emerald-500 text-slate-950 border-emerald-300'
          }`}>
            Etapa Atual: {client.stage}
          </span>
          
          <div className="flex gap-1 bg-slate-900/95 p-1 rounded-md border border-slate-800 backdrop-blur-sm shadow-md">
            {Object.values(ProjectStage).map((st) => (
              <button
                key={st}
                onClick={() => onUpdateClientStage(client.id, st)}
                className={`px-2 py-0.5 text-[8px] font-black uppercase tracking-wider rounded transition-all cursor-pointer ${
                  client.stage === st
                    ? 'bg-cyan-500 text-slate-950 font-extrabold shadow-sm'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800'
                }`}
                title={`Mudar para etapa ${st}`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        {/* Back button on top-left of the banner */}
        <div className="absolute top-4 left-4 z-10 flex items-center gap-2">
          <button
            onClick={onBack}
            className="p-2 bg-slate-900/90 hover:bg-slate-800 text-slate-400 hover:text-white border border-slate-800 rounded-lg transition-colors cursor-pointer flex-shrink-0 backdrop-blur-sm"
            title="Voltar"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
        </div>

        <div className="relative z-10 space-y-1 mt-10">
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="text"
              value={client.name}
              onChange={(e) => onUpdateClient(client.id, { name: e.target.value })}
              className="bg-transparent text-white font-sans text-xl md:text-2xl font-black border-b border-transparent hover:border-slate-850 focus:border-cyan-500 focus:outline-none py-0.5"
              title="Edite o nome do cliente diretamente"
            />
            <span className="text-[10px] uppercase font-mono bg-cyan-950/80 text-cyan-400 border border-cyan-800/40 px-2.5 py-1 rounded-full backdrop-blur-sm">
              {client.niche}
            </span>
          </div>
          
          <div className="flex items-center gap-1.5">
            <span className="text-[11px] text-slate-400 font-mono">Descrição do Funil:</span>
            <input
              type="text"
              value={client.nicheCustomDescription}
              onChange={(e) => onUpdateClient(client.id, { nicheCustomDescription: e.target.value })}
              className="bg-transparent text-xs text-slate-300 border-b border-transparent hover:border-slate-800 focus:border-cyan-500 focus:outline-none w-80 md:w-120 font-sans py-0.5"
              title="Editar descrição do nicho"
              placeholder="Insira a descrição"
            />
          </div>
        </div>
      </div>

      {/* 1.5. Configuração de Verba e Budget do Projeto */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
        <div className="flex items-center gap-2 border-b border-slate-850 pb-3">
          <DollarSign className="w-5 h-5 text-amber-500" />
          <div className="flex-1">
            <h3 className="text-xs text-white uppercase font-mono tracking-wider font-extrabold flex items-center gap-1.5">
              Planejamento de Orçamento & Verbas de Tráfego
            </h3>
            <p className="text-[11px] text-slate-400">
              Ajuste as diretrizes e limites financeiros estabelecidos para o projeto. As alterações são sincronizadas em tempo real.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Verba Semanal */}
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-850/80 flex flex-col justify-between group hover:border-amber-500/30 transition-all">
            <span className="text-[10px] text-slate-500 font-mono uppercase tracking-wider block mb-1">Verba Semanal Projetada</span>
            <div className="flex items-center gap-1.5 bg-slate-900/60 px-2 py-1 rounded border border-slate-800 focus-within:border-cyan-500 transition-colors">
              <span className="text-xs text-slate-500 font-mono font-bold">R$</span>
              <input
                type="number"
                min="0"
                placeholder="Insira o valor por semana"
                value={client.weeklyBudget !== undefined ? client.weeklyBudget : ""}
                onChange={(e) => onUpdateClient(client.id, { weeklyBudget: e.target.value ? Number(e.target.value) : undefined })}
                className="w-full bg-transparent text-white text-xs font-bold font-mono focus:outline-none py-0.5 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                title="Clique e edite o valor da verba semanal"
              />
            </div>
            <p className="text-[9px] text-slate-500 mt-2 leading-tight">Valor sugerido de investimento para veiculação a cada 7 dias corridos.</p>
          </div>

          {/* Verba Mensal */}
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-850/80 flex flex-col justify-between group hover:border-cyan-500/30 transition-all">
            <span className="text-[10px] text-slate-500 font-mono uppercase tracking-wider block mb-1">Verba Mensal Projetada</span>
            <div className="flex items-center gap-1.5 bg-slate-900/60 px-2 py-1 rounded border border-slate-800 focus-within:border-cyan-500 transition-colors">
              <span className="text-xs text-slate-500 font-mono font-bold">R$</span>
              <input
                type="number"
                min="0"
                placeholder="Insira o valor por mês"
                value={client.monthlyBudget !== undefined ? client.monthlyBudget : ""}
                onChange={(e) => onUpdateClient(client.id, { monthlyBudget: e.target.value ? Number(e.target.value) : undefined })}
                className="w-full bg-transparent text-white text-xs font-bold font-mono focus:outline-none py-0.5 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                title="Clique e edite o valor da verba mensal"
              />
            </div>
            <p className="text-[9px] text-slate-500 mt-2 leading-tight">Alocação financeira principal para captação de leads e campanhas durante 30 dias.</p>
          </div>

          {/* Budget Total */}
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-850/80 flex flex-col justify-between group hover:border-emerald-500/30 transition-all">
            <span className="text-[10px] text-slate-500 font-mono uppercase tracking-wider block mb-1">Budget Total Aprovado (Geral)</span>
            <div className="flex items-center gap-1.5 bg-slate-900/60 px-2 py-1 rounded border border-slate-800 focus-within:border-cyan-500 transition-colors">
              <span className="text-xs text-slate-500 font-mono font-bold">R$</span>
              <input
                type="number"
                min="0"
                placeholder="Insira o budget geral"
                value={client.totalBudget !== undefined ? client.totalBudget : ""}
                onChange={(e) => onUpdateClient(client.id, { totalBudget: e.target.value ? Number(e.target.value) : undefined })}
                className="w-full bg-transparent text-white text-xs font-black font-mono focus:outline-none py-0.5 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                title="Clique e edite o valor do budget global do contrato"
              />
            </div>
            <p className="text-[9px] text-slate-500 mt-2 leading-tight">Limite financeiro máximo acumulado para o contrato total do cliente na agência.</p>
          </div>
        </div>
      </div>

      {/* 2. REQUISITO: DASHBOARD COM UM RESUMO DE TUDO DESDE O DIA 1 ATÉ O DIA ATUAL */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-850 pb-3">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-cyan-400" />
            <div>
              <h3 className="text-xs text-white uppercase font-mono tracking-wider font-extrabold flex items-center gap-1.5">
                Resumo Consolidado de Tráfego Paid (Total Histórico)
              </h3>
              <p className="text-[10px] text-slate-400">
                Métricas de referência acumuladas desde o primeiro dia de dados (<strong className="text-cyan-400">{earliestDateText}</strong>) até <strong className="text-cyan-400">hoje</strong>.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsHistCustomOpen(!isHistCustomOpen)}
              className="px-2.5 py-1 text-[10px] font-mono border border-cyan-800 rounded bg-cyan-950/40 text-cyan-400 hover:bg-cyan-950/80 transition-all flex items-center gap-1 cursor-pointer"
            >
              <Edit className="w-3 h-3" /> {isHistCustomOpen ? "FECHAR AJUSTES" : "PERSONALIZAR TOTAIS"}
            </button>
          </div>
        </div>

        {/* Collapsible custom input drawer for historical total customizations */}
        {isHistCustomOpen && (
          <div className="bg-slate-950 p-4 rounded-xl border border-cyan-500/25 space-y-4 animate-fadeIn">
            <div className="flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-cyan-400" />
              <h4 className="text-[10px] font-mono uppercase text-white tracking-wider font-extrabold">Ajustes & Offsets Manuais do Histórico de Tráfego</h4>
            </div>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Adicione valores iniciais ou ajustes manuais históricos que serão adicionados ao somatório automático gerado pelos relatórios salvos. Útil para herdar métricas de outras ferramentas ou ajustar faturamentos offline.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
              <div>
                <label className="block text-[10px] font-mono uppercase text-slate-500 mb-1">Ajuste de Investimento (R$)</label>
                <div className="flex items-center gap-1 bg-slate-900 px-2 py-1 rounded border border-slate-800 focus-within:border-cyan-500">
                  <span className="text-[10px] text-slate-500 font-mono font-bold">R$</span>
                  <input
                    type="number"
                    placeholder="Adicionar investimento"
                    value={customHistSpend}
                    onChange={(e) => setCustomHistSpend(e.target.value)}
                    className="w-full bg-transparent text-white text-xs font-mono focus:outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[10px] font-mono uppercase text-slate-500 mb-1">Ajuste de Receita (R$)</label>
                <div className="flex items-center gap-1 bg-slate-900 px-2 py-1 rounded border border-slate-800 focus-within:border-cyan-500">
                  <span className="text-[10px] text-slate-500 font-mono font-bold">R$</span>
                  <input
                    type="number"
                    placeholder="Adicionar receita"
                    value={customHistRevenue}
                    onChange={(e) => setCustomHistRevenue(e.target.value)}
                    className="w-full bg-transparent text-white text-xs font-mono focus:outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[10px] font-mono uppercase text-slate-500 mb-1">Ajuste de Cliques</label>
                <input
                  type="number"
                  placeholder="Ex: 5000"
                  value={customHistClicks}
                  onChange={(e) => setCustomHistClicks(e.target.value)}
                  className="w-full bg-slate-900 px-2 py-1 rounded border border-slate-800 text-white text-xs font-mono focus:outline-none focus:border-cyan-500"
                />
              </div>
              <div>
                <label className="block text-[10px] font-mono uppercase text-slate-500 mb-1">Ajuste de Impressões</label>
                <input
                  type="number"
                  placeholder="Ex: 120000"
                  value={customHistImpressions}
                  onChange={(e) => setCustomHistImpressions(e.target.value)}
                  className="w-full bg-slate-900 px-2 py-1 rounded border border-slate-800 text-white text-xs font-mono focus:outline-none focus:border-cyan-500"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => {
                  setCustomHistSpend("");
                  setCustomHistRevenue("");
                  setCustomHistClicks("");
                  setCustomHistImpressions("");
                }}
                className="px-3 py-1 text-[10px] font-mono border border-slate-800 text-slate-400 hover:text-white rounded animate-pulse"
              >
                Limpar Campos
              </button>
              <button
                onClick={saveCustomHistoricalAdjustments}
                className="px-3 py-1 text-[10px] font-mono bg-cyan-500 text-slate-950 font-black rounded hover:bg-cyan-400 transition-colors cursor-pointer"
              >
                Salvar Ajustes
              </button>
            </div>
          </div>
        )}

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 flex flex-col justify-between">
            <span className="text-[10px] text-slate-500 font-mono uppercase">Investido Total</span>
            <div className="mt-1">
              <span className="text-white text-base font-bold font-sans">
                R$ {histSpend.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
              <p className="text-[9px] text-slate-500 mt-0.5">Faturamento real investido</p>
            </div>
          </div>

          <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 flex flex-col justify-between">
            <span className="text-[10px] text-slate-500 font-mono uppercase">Receita Gerada</span>
            <div className="mt-1">
              <span className="text-emerald-400 text-base font-bold font-sans">
                R$ {histRevenue.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
              <p className="text-[9px] text-slate-500 mt-0.5">Retorno bruto em faturamento</p>
            </div>
          </div>

          <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 flex flex-col justify-between">
            <span className="text-[10px] text-slate-500 font-mono uppercase">ROAS Médio</span>
            <div className="mt-1">
              <span className="text-cyan-400 text-base font-black font-mono">
                {histRoas.toFixed(2)}x
              </span>
              <p className="text-[9px] text-slate-500 mt-0.5">Multiplicador de receita</p>
            </div>
          </div>

          <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 flex flex-col justify-between">
            <span className="text-[10px] text-slate-500 font-mono uppercase font-bold">CTR Geral</span>
            <div className="mt-1">
              <span className="text-white text-base font-bold font-mono">
                {histCtr.toFixed(2)}%
              </span>
              <p className="text-[9px] text-slate-500 mt-0.5">Cliques / Impressoes</p>
            </div>
          </div>

          <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 flex flex-col justify-between">
            <div className="flex items-center gap-1 justify-between">
              <span className="text-[10px] text-slate-500 font-mono uppercase">CPC Geral</span>
              <span className="group relative cursor-pointer">
                <HelpCircle className="w-3 h-3 text-slate-500" />
                <span className="absolute bottom-5 left-1/2 -translate-x-1/2 bg-slate-950 text-slate-300 text-[10px] font-sans p-2 rounded-md shadow-2xl border border-slate-800 w-56 hidden group-hover:block z-50">
                  O Custo Por Clique (CPC) mede o valor investido sobre as visitas diretas.
                </span>
              </span>
            </div>
            <div className="mt-1">
              <span className="text-white text-base font-bold font-mono">
                R$ {histCpc.toFixed(2)}
              </span>
              <p className="text-[9px] text-slate-500 mt-0.5">Custo médio do clique</p>
            </div>
          </div>

          <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 flex flex-col justify-between">
            <div className="flex items-center gap-1 justify-between">
              <span className="text-[10px] text-slate-500 font-mono uppercase">CPA Geral</span>
              <span className="group relative cursor-pointer">
                <HelpCircle className="w-3 h-3 text-slate-500" />
                <span className="absolute bottom-5 left-1/2 -translate-x-1/2 bg-slate-950 text-slate-300 text-[10px] font-sans p-2 rounded-md shadow-2xl border border-slate-800 w-56 hidden group-hover:block z-50">
                  O Custo Por Aquisição (CPA) indica a média investida para cada venda direta ou captação de lead.
                </span>
              </span>
            </div>
            <div className="mt-1">
              <span className="text-cyan-400 text-base font-bold font-mono">
                R$ {histCpa.toFixed(2)}
              </span>
              <p className="text-[9px] text-slate-500 mt-0.5">Média por conversão</p>
            </div>
          </div>
        </div>

        {/* INTEGRATED BUDGET AND PLANNING CONTROLS PANEL */}
        {(client.totalBudget !== undefined || client.monthlyBudget !== undefined || client.weeklyBudget !== undefined) && (
          <div className="bg-slate-950/80 p-4 rounded-xl border border-slate-850/80 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <h4 className="text-[11px] font-mono uppercase font-black tracking-wider text-slate-300 flex items-center gap-2">
                <DollarSign className="w-4 h-4 text-amber-500" /> Alinhamento com Planejamento de Orçamento & Verbas
              </h4>
              <span className="text-[9px] font-mono text-slate-500 uppercase">Monitoramento em Relação ao Planejamento Financeiro</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Total Budget Gauge */}
              {client.totalBudget !== undefined ? (
                <div className="space-y-2">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-400 font-mono">Orçamento Total do Contrato:</span>
                    <span className="text-white font-bold font-mono">
                      R$ {client.totalBudget.toLocaleString('pt-BR')}
                    </span>
                  </div>
                  {/* Progress bar */}
                  <div className="w-full bg-slate-900 rounded-full h-2 overflow-hidden border border-slate-800/80">
                    <div 
                      className={`h-full rounded-full transition-all duration-500 ${
                        (histSpend / client.totalBudget) > 0.9 
                          ? 'bg-rose-500 shadow-[0_0_8px_rgba(239,68,68,0.5)]' 
                          : (histSpend / client.totalBudget) > 0.7
                          ? 'bg-amber-500'
                          : 'bg-cyan-500 shadow-[0_0_8px_rgba(34,211,238,0.5)]'
                      }`} 
                      style={{ width: `${Math.min(100, (histSpend / client.totalBudget) * 100)}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-[10px] font-mono text-slate-500">
                    <span>{((histSpend / client.totalBudget) * 100).toFixed(1)}% Consumido</span>
                    <span>
                      R$ {Math.max(0, client.totalBudget - histSpend).toLocaleString('pt-BR', { maximumFractionDigits: 0 })} Restantes
                    </span>
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-center border border-slate-900 rounded-xl p-3 text-[10px] text-slate-600 font-mono">
                  Nenhum budget total configurado
                </div>
              )}

              {/* Monthly Budget Check */}
              {client.monthlyBudget !== undefined ? (
                <div className="space-y-2">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-400 font-mono">Projetado por Ciclo Mensal:</span>
                    <span className="text-white font-bold font-mono">
                      R$ {client.monthlyBudget.toLocaleString('pt-BR')}
                    </span>
                  </div>
                  {/* Progress bar */}
                  <div className="w-full bg-slate-900 rounded-full h-2 overflow-hidden border border-slate-800/80">
                    <div 
                      className="h-full bg-purple-500 shadow-[0_0_8px_rgba(168,85,247,0.5)] rounded-full transition-all duration-500" 
                      style={{ width: `${Math.min(100, (histSpend / client.monthlyBudget) * 100)}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-[10px] font-mono text-slate-500">
                    <span>Consumido vs Verba Mensal: {((histSpend / client.monthlyBudget) * 100).toFixed(1)}%</span>
                    <span>
                      R$ {Math.max(0, client.monthlyBudget - histSpend).toLocaleString('pt-BR', { maximumFractionDigits: 0 })} Restantes do Mês
                    </span>
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-center border border-slate-900 rounded-xl p-3 text-[10px] text-slate-600 font-mono">
                  Nenhuma verba mensal configurada
                </div>
              )}

              {/* Weekly Velocity Tracker */}
              {client.weeklyBudget !== undefined ? (
                <div className="space-y-2">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-400 font-mono">Alvo por Margem Semanal:</span>
                    <span className="text-white font-bold font-mono">
                      R$ {client.weeklyBudget.toLocaleString('pt-BR')}
                    </span>
                  </div>
                  {/* Progress bar */}
                  <div className="w-full bg-slate-900 rounded-full h-2 overflow-hidden border border-slate-800/80">
                    <div 
                      className="h-full bg-amber-500 rounded-full transition-all duration-500" 
                      style={{ width: `${Math.min(100, (histSpend / (client.weeklyBudget * 4.33)) * 100)}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-[10px] font-mono text-slate-500">
                    <span>Média de Ritmo Semanal: {((histSpend / (client.weeklyBudget * 4.33)) * 100).toFixed(1)}% consumido</span>
                    <span>Meta: R$ {client.weeklyBudget.toLocaleString('pt-BR')} / semana</span>
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-center border border-slate-900 rounded-xl p-3 text-[10px] text-slate-600 font-mono">
                  Nenhuma verba semanal configurada
                </div>
              )}
            </div>
          </div>
        )}

        {/* Cost per conversion / brief click summary detail info block */}
        <div className="bg-slate-950 p-3 rounded-lg border border-slate-850 flex items-start gap-2 text-xs text-slate-400">
          <HelpCircle className="w-4 h-4 text-cyan-400 flex-shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            <strong className="text-slate-300">Dica analítica:</strong> O tráfego capturado resultou em um CTR geral de <strong className="text-white">{histCtr.toFixed(2)}%</strong>. O custo médio do clique é <strong className="text-white">R$ {histCpc.toFixed(2)}</strong>. Ao otimizar criativos para clique de alta qualidade, o Custo de Conversão (CPA/CPL) tende a cair trazendo melhor estabilidade de faturamento ao cliente.
          </p>
        </div>
      </div>

      {/* Tabs list bar */}
      <div className="flex border-b border-slate-800 bg-slate-900/20 p-1 rounded-lg">
        <button
          onClick={() => setActiveTab('stage')}
          className={`flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-mono uppercase font-bold transition-all border-b-2 ${
            activeTab === 'stage' 
              ? 'border-cyan-500 text-cyan-400 bg-slate-900/50' 
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Briefcase className="w-4 h-4" /> Diretrizes de Tráfego
        </button>
        <button
          onClick={() => setActiveTab('notes')}
          className={`flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-mono uppercase font-bold transition-all border-b-2 ${
            activeTab === 'notes' 
              ? 'border-cyan-500 text-cyan-400 bg-slate-900/50' 
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <StickyNote className="w-4 h-4" /> Notas ({client.notes.length})
        </button>
        <button
          onClick={() => setActiveTab('documents')}
          className={`flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-mono uppercase font-bold transition-all border-b-2 ${
            activeTab === 'documents' 
              ? 'border-cyan-500 text-cyan-400 bg-slate-900/50' 
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <FileText className="w-4 h-4" /> Documentos & Uploads ({client.documents?.length || 0})
        </button>
        <button
          onClick={() => setActiveTab('reports')}
          className={`flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-mono uppercase font-bold transition-all border-b-2 tracking-wider ${
            activeTab === 'reports' 
              ? 'border-cyan-500 text-cyan-400 bg-slate-900/50' 
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Activity className="w-4 h-4" /> Relatórios de Tráfego ({client.reports.length})
        </button>
        <button
          onClick={() => setActiveTab('dashboards')}
          className={`flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-mono uppercase font-bold transition-all border-b-2 tracking-wider ${
            activeTab === 'dashboards' 
              ? 'border-cyan-500 text-cyan-400 bg-slate-900/50' 
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Folder className="w-4 h-4 text-cyan-400" /> 📂 Subpasta: Dashboards Visuais (PDF)
        </button>
      </div>

      {/* TAB 1: PHASE EXPLANATION & METHODOLOGY */}
      {activeTab === 'stage' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fadeIn">
          <div className="lg:col-span-2 bg-slate-900 border border-slate-800 p-6 rounded-xl space-y-6">
            <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
              <UserCheck className="w-5 h-5 text-cyan-400" />
              <h3 className="text-sm font-bold text-white uppercase font-mono tracking-wider">
                Definição de Métricas por Ciclo do Projeto
              </h3>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              Confira abaixo as diretrizes metodológicas recomendadas com base nas melhores práticas do mercado para as etapas de Atração, Confiança e Conversão:
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className={`p-4 rounded-xl border transition-all ${client.stage === ProjectStage.ATRACAO ? 'bg-amber-955/20 border-amber-500/50 ring-1 ring-amber-500/20 shadow-md' : 'bg-slate-950 border-slate-900 opacity-60'}`}>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-white uppercase font-mono">1. Atração</span>
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
                </div>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  Foco na distribuição massiva de conteúdo, aumento de topo de funil, testes A/B de posicionamento e públicos de interesses frios.
                  <br /><strong>Métrica Guia:</strong> CTR, CPM e Visualização de Vídeo.
                </p>
              </div>

              <div className={`p-4 rounded-xl border transition-all ${client.stage === ProjectStage.CONFIANCA ? 'bg-cyan-955/20 border-cyan-500/50 ring-1 ring-cyan-500/20 shadow-md' : 'bg-slate-950 border-slate-900 opacity-60'}`}>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-white uppercase font-mono">2. Confiança</span>
                  <span className="w-1.5 h-1.5 rounded-full bg-cyan-500"></span>
                </div>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  Geração ativa de leads, nutrição via e-mail ou WhatsApp, depoimentos e provas sociais direcionados ao meio do funil.
                  <br /><strong>Métrica Guia:</strong> CPL (Custo por Lead), Taxa de Opt-in.
                </p>
              </div>

              <div className={`p-4 rounded-xl border transition-all ${client.stage === ProjectStage.CONVERSAO ? 'bg-emerald-955/20 border-emerald-500/50 ring-1 ring-emerald-500/20 shadow-md' : 'bg-slate-950 border-slate-900 opacity-60'}`}>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-white uppercase font-mono">3. Conversão</span>
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                </div>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  Ofertas irresistíveis diretas para páginas de checkout, públicos mornos, carrinhos abandonados e remarketing agressivo.
                  <br /><strong>Métrica Guia:</strong> ROAS, CAC e Volume de Vendas.
                </p>
              </div>
            </div>

            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
              <h4 className="text-xs font-bold text-slate-200">Por que gerenciar as frentes de trabalho por etapas?</h4>
              <p className="text-[11px] text-slate-401 leading-relaxed">
                Cada fase exige que o analista de tráfego focalize seu olhar em indicadores específicos. Tentar focar no ROAS durante a fase de Atração, ou julgar o CPM durante a Conversão gera frustrações desnecessárias. O alinhamento das expectativas comerciais protege as campanhas de pausas prematuras.
              </p>
            </div>
          </div>

          {/* Sidebar Benchmarks reference WITH ACCORDION SELECT & EDITABLE TARGET SETS */}
          <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl h-fit space-y-5">
            <div>
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <h3 className="text-xs font-bold text-white uppercase font-mono tracking-wider">
                  Estatísticas da Indústria
                </h3>
                
                {/* LISTA OCULTA DROPDOWN SELECT TRIGGER */}
                <button
                  onClick={() => setIsIndustryDropdownOpen(!isIndustryDropdownOpen)}
                  className="text-[11px] text-cyan-400 hover:text-cyan-300 font-mono flex items-center gap-1 uppercase cursor-pointer"
                >
                  {isIndustryDropdownOpen ? "Fechar Lista ✖" : "Selecionar Área ▾"}
                </button>
              </div>

              {isIndustryDropdownOpen && (
                <div className="mt-2 bg-slate-950 border border-slate-800 rounded-lg p-2 space-y-1 z-20 relative animate-fadeIn">
                  <span className="text-[10px] text-slate-500 font-mono block p-1">Escolha a Área de Atuação do Cliente:</span>
                  {Object.values(NicheType).map((nt) => (
                    <button
                      key={nt}
                      onClick={() => {
                        setIndustrySelect(nt);
                        setIsIndustryDropdownOpen(false);
                      }}
                      className={`w-full text-left px-2 py-1.5 text-xs rounded transition-colors ${
                        industrySelect === nt ? 'bg-cyan-500 text-slate-950 font-bold' : 'text-slate-300 hover:bg-slate-900'
                      }`}
                    >
                      {nt}
                    </button>
                  ))}
                </div>
              )}

              <div className="mt-3 bg-slate-950 p-3 rounded border border-slate-850 space-y-1">
                <span className="text-[9px] text-slate-500 font-mono block">ÁREA SELECIONADA: {industrySelect}</span>
                <p className="text-xs text-slate-300 leading-normal font-sans italic">
                  "{currentIndustryBenchmark.description}"
                </p>
                <div className="pt-2 text-[9px] text-slate-500 font-mono">
                  Fonte: Benchmark Nacional Tráfego Pago / Shark 360 (*)
                </div>
              </div>
            </div>

            {/* REQUISITO: METAS BALIZADORAS DO NICHO (Totalmente editáveis e customizáveis) */}
            <div className="space-y-3">
              <div className="border-b border-slate-800 pb-1.5 flex items-center justify-between">
                <span className="text-[10px] uppercase font-mono text-slate-400 font-bold">Metas Balizadoras do Nicho:</span>
                <span className="text-[9px] text-slate-500 font-mono italic">balizador não limitador</span>
              </div>

              {/* Informative text about best practices */}
              <p className="text-[10px] text-slate-500 leading-normal">
                Insira metas personalizadas abaixo de acordo com a verba do cliente. Estes campos atualizarão imediatamente o balizador de todos os relatórios deste cliente!
              </p>

              <div className="space-y-2.5 text-xs">
                <div>
                  <label className="block text-[10px] text-slate-400 font-mono mb-0.5">CTR ALVO (%)</label>
                  <input
                    type="number"
                    step="0.1"
                    placeholder={`Média da área: ${currentIndustryBenchmark.avgCtr}%`}
                    value={customCtr}
                    onChange={(e) => setCustomCtr(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 text-slate-200 text-xs rounded px-2.5 py-1.5 focus:outline-none focus:border-cyan-500 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-[10px] text-slate-400 font-mono mb-0.5">CPC TETO (R$)</label>
                  <input
                    type="number"
                    step="0.01"
                    placeholder={`Média da área: R$ ${currentIndustryBenchmark.avgCpc}`}
                    value={customCpc}
                    onChange={(e) => setCustomCpc(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 text-slate-200 text-xs rounded px-2.5 py-1.5 focus:outline-none focus:border-cyan-500 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-[10px] text-slate-400 font-mono mb-0.5">ROAS MINIMO (x)</label>
                  <input
                    type="number"
                    step="0.1"
                    placeholder={`Média da área: ${currentIndustryBenchmark.avgRoas}x`}
                    value={customRoas}
                    onChange={(e) => setCustomRoas(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 text-slate-200 text-xs rounded px-2.5 py-1.5 focus:outline-none focus:border-cyan-500 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-[10px] text-slate-400 font-mono mb-0.5">TAXA DE CONV. METRIC (%)</label>
                  <input
                    type="number"
                    step="0.1"
                    placeholder={`Média da área: ${currentIndustryBenchmark.avgConvRate}%`}
                    value={customConvRate}
                    onChange={(e) => setCustomConvRate(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 text-slate-200 text-xs rounded px-2.5 py-1.5 focus:outline-none focus:border-cyan-500 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-[10px] text-slate-400 font-mono mb-0.5">META DE CPA (R$)</label>
                  <input
                    type="number"
                    step="0.1"
                    placeholder={`Média da área: R$ ${currentIndustryBenchmark.avgCpa}`}
                    value={customCpa}
                    onChange={(e) => setCustomCpa(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 text-slate-200 text-xs rounded px-2.5 py-1.5 focus:outline-none focus:border-cyan-500 font-mono"
                  />
                </div>

                <button
                  type="button"
                  onClick={saveCustomGoals}
                  className="w-full py-1.5 rounded bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold uppercase font-mono text-xs cursor-pointer shadow-md"
                >
                  Salvar Metas do Projeto
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: FIELD NOTES */}
      {activeTab === 'notes' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fadeIn">
          {/* Create Note */}
          <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl h-fit">
            <h3 className="text-xs font-bold text-white uppercase font-mono tracking-wider border-b border-slate-800 pb-2.5 mb-4 flex items-center gap-1.5">
              <StickyNote className="w-4 h-4 text-cyan-400" /> Adicionar Notas do Projeto
            </h3>
            
            <form onSubmit={handleSaveNote} className="space-y-3">
              <div>
                <label className="block text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-1">Título da Nota</label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Alinhamento de criativos estáticos"
                  value={noteTitle}
                  onChange={(e) => setNoteTitle(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-1">Conteúdo</label>
                <textarea
                  required
                  rows={4}
                  placeholder="Dicas de copywriting, ganchos validados ou observações do criativo do cliente."
                  value={noteContent}
                  onChange={(e) => setNoteContent(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2 rounded bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs font-mono uppercase transition-colors flex items-center justify-center gap-1 cursor-pointer"
              >
                <PlusCircle className="w-4 h-4" /> Gravar Nota de Campo
              </button>
            </form>
          </div>

          {/* Notes list */}
          <div className="lg:col-span-2 space-y-3 pb-8">
            <h3 className="text-xs font-bold text-white uppercase font-mono tracking-wider">Histórico de Notas</h3>
            {client.notes.length === 0 ? (
              <div className="text-center py-12 bg-slate-900 border border-slate-800 rounded-xl text-slate-500 text-xs">
                Nenhuma nota de campo adicionada para este cliente.
              </div>
            ) : (
              client.notes.map((note) => (
                <div key={note.id} className="bg-slate-900 border border-slate-800 p-4 rounded-xl flex items-start justify-between gap-4 shadow">
                  <div className="space-y-1">
                    <span className="text-[9px] text-slate-500 font-mono block">Criado em: {new Date(note.createdAt).toLocaleDateString()}</span>
                    <h4 className="text-xs font-bold text-white">{note.title}</h4>
                    <p className="text-xs text-slate-400 leading-relaxed font-sans mt-1.5 whitespace-pre-wrap">{note.content}</p>
                  </div>
                  <button
                    onClick={() => onDeleteClientNote(client.id, note.id)}
                    className="p-1 rounded bg-slate-950 hover:bg-rose-950 text-slate-500 hover:text-rose-400 border border-slate-850 cursor-pointer"
                    title="Excluir nota"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* TAB 3: DOCUMENTS CATALOG & MULTI UPLOADER ZONE */}
      {activeTab === 'documents' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fadeIn">
          {/* Create Doc & Upload Zone */}
          <div className="space-y-4">
            <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl">
              <h3 className="text-xs font-bold text-white uppercase font-mono tracking-wider border-b border-slate-800 pb-2.5 mb-4 flex items-center gap-1.5">
                <FileUp className="w-4 h-4 text-cyan-400" /> Catalogar Documento Interno
              </h3>
              
              <form onSubmit={handleSaveDoc} className="space-y-3">
                <div>
                  <label className="block text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-1">Nome do Documento / Anexo</label>
                  <input
                    type="text"
                    required
                    placeholder="Ex: briefing_influenciadores_maio.pdf"
                    value={docName}
                    onChange={(e) => setDocName(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-1">Resumo / Conteúdo ou Link</label>
                  <textarea
                    required
                    rows={4}
                    placeholder="Insira notas de briefings ou cole especificações técnicas de criativos."
                    value={docContent}
                    onChange={(e) => setDocContent(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-2 rounded bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs font-mono uppercase transition-colors flex items-center justify-center gap-1 cursor-pointer"
                >
                  <PlusCircle className="w-4 h-4" /> Catalogar Documento
                </button>
              </form>
            </div>

            {/* REQUISITO: UPLOAD DE BANNERS, CAPAS E IMAGENS NAS PASTAS DO PROJETO */}
            <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl space-y-4">
              <h3 className="text-xs font-bold text-white uppercase font-mono tracking-wider border-b border-slate-800 pb-2 flex items-center gap-1.5">
                <FileUp className="w-4 h-4 text-cyan-400" /> Upload de Fotos & Documentos (Texto/PDF)
              </h3>

              <div className="border border-dashed border-slate-800 hover:border-slate-500 rounded bg-slate-950 p-6 flex flex-col items-center justify-center text-center relative cursor-pointer transition-colors">
                <input
                  type="file"
                  accept="image/*,application/pdf,text/plain"
                  onChange={handleLocalFolderMediaUpload}
                  className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                />
                <Upload className="w-8 h-8 text-slate-600 mb-2" />
                <span className="text-xs text-slate-300 font-bold block mb-1">Arraste ou clique para enviar arquivo</span>
                <span className="text-[10px] text-slate-505 font-mono">Suporta Fotos (PNG/JPG), PDFs e TXTs</span>
              </div>

              {uploadProgressMsg && (
                <div className="text-xs font-mono text-cyan-400 bg-cyan-950/20 px-3 py-2 rounded border border-cyan-900/40 text-center">
                  {uploadProgressMsg}
                </div>
              )}

              {uploadSelectedImage && (
                <div className="bg-slate-950 p-3 rounded-lg border border-slate-850 space-y-3">
                  <div className="aspect-video w-full rounded overflow-hidden">
                    <img src={uploadSelectedImage} alt="Preview" className="w-full h-full object-cover" />
                  </div>

                  <div className="grid grid-cols-1 gap-1.5 text-xs">
                    <button
                      onClick={applyMediaAsCover}
                      className="w-full py-1.5 rounded bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-800 text-[11px] font-mono cursor-pointer"
                    >
                      🖼️ Definir como Capa da Pasta
                    </button>
                    <button
                      onClick={applyMediaAsCatalogDoc}
                      className="w-full py-1.5 rounded bg-slate-900 hover:bg-slate-800 text-indigo-400 border border-slate-800 text-[11px] font-mono cursor-pointer"
                    >
                      📁 Catalogar em Documentos
                    </button>
                    <button
                      onClick={applyMediaAsReportAttachment}
                      className="w-full py-1.5 rounded bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 text-[11px] font-mono cursor-pointer"
                    >
                      📎 Anexar no Relatório Recente
                    </button>
                    <button
                      onClick={() => { setUploadSelectedImage(null); setUploadProgressMsg(""); }}
                      className="w-full py-1 rounded bg-rose-950/40 text-rose-400 text-[10px] font-mono cursor-pointer"
                    >
                      Cancelar e Limpar
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Docs list */}
          <div className="lg:col-span-2 space-y-4 pb-8">
            <div className="bg-gradient-to-br from-slate-900 via-slate-900 to-cyan-950/25 border border-cyan-500/20 rounded-xl p-5 space-y-4 shadow-[0_0_15px_rgba(34,211,238,0.03)]">
              <div className="flex items-center gap-1.5 border-b border-cyan-500/10 pb-2.5">
                <Sparkles className="w-4 h-4 text-cyan-400 animate-pulse" />
                <h4 className="text-[11px] font-mono uppercase tracking-wider text-white font-extrabold">Gerador de Diretrizes, Pautas & Reuniões com IA</h4>
              </div>
              
              <div className="space-y-1.5 text-xs text-slate-300">
                <p className="leading-relaxed text-left">
                  Gerador inteligente de rotas estratégicas. Gere os roteiros e formatos com base na etapa atual do projeto do cliente (<span className="text-cyan-400 font-extrabold uppercase font-mono">{client.stage}</span>) e o nicho de mercado (<span className="text-white font-bold">{client.niche}</span>).
                </p>
                <p className="text-[10px] text-slate-400 font-mono text-left">
                  * Os documentos gerados serão anexados diretamente na subpasta de documentos catalogados abaixo. Vinculado à Conta Google: <span className="text-emerald-400 font-bold">lojadopih@gmail.com</span>
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-2 pt-2">
                <button
                  onClick={handleGenerateIaMeetingReport}
                  className="py-2.5 px-3 rounded bg-cyan-950 hover:bg-cyan-900 text-cyan-400 hover:text-cyan-350 border border-cyan-800 hover:border-cyan-600 text-[10px] font-mono uppercase font-black tracking-wider transition-all cursor-pointer flex items-center justify-center gap-1.5 shadow"
                  title="Gera pauta de alinhamento com base na etapa atual do funil"
                >
                  ⚡ Alinhamento Geral Por Etapa
                </button>

                <button
                  onClick={handleGenerateOnboardingReport}
                  className="py-2.5 px-3 rounded bg-slate-900 hover:bg-slate-800 text-purple-400 hover:text-purple-350 border border-purple-900/40 hover:border-purple-600 text-[10px] font-mono uppercase font-black tracking-wider transition-all cursor-pointer flex items-center justify-center gap-1.5 shadow"
                  title="Gera pauta completa de Onboarding (Kick-off) para novos clientes"
                >
                  🤝 Roteiro de Onboarding
                </button>

                <button
                  onClick={handleGenerateWeeklyReportTemplate}
                  className="py-2.5 px-3 rounded bg-slate-900 hover:bg-slate-800 text-amber-500 hover:text-amber-400 border border-amber-900/40 hover:border-amber-600 text-[10px] font-mono uppercase font-black tracking-wider transition-all cursor-pointer flex items-center justify-center gap-1.5 shadow"
                  title="Gera guia semanal de acompanhamento comercial e otimização de verbas"
                >
                  📅 Reunião Semanal
                </button>

                <button
                  onClick={handleGenerateClientReportFormat}
                  className="py-2.5 px-3 rounded bg-slate-900 hover:bg-slate-800 text-emerald-400 hover:text-emerald-350 border border-emerald-950 hover:border-emerald-600 text-[10px] font-mono uppercase font-black tracking-wider transition-all cursor-pointer flex items-center justify-center gap-1.5 shadow"
                  title="Gera template resumido formatado para envio direto aos clientes via WhatsApp/Email"
                >
                  📊 Formato de Relatório Envio
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between border-b border-slate-850 pb-2">
              <h3 className="text-xs font-bold text-white uppercase font-mono tracking-wider">Documentos Ativos da Pasta</h3>
              <span className="text-[10px] font-mono text-slate-500">Filtrado pela Pasta</span>
            </div>

            {!client.documents || client.documents.length === 0 ? (
              <div className="text-center py-12 bg-slate-900 border border-slate-800 rounded-xl text-slate-500 text-xs">
                Nenhum briefing ou PDF anexado ao catálogo.
              </div>
            ) : (
              client.documents.map((doc) => (
                <div key={doc.id} className="bg-slate-900 border border-slate-800 p-4 rounded-xl flex items-start justify-between gap-4 shadow hover:border-slate-700 transition-all">
                  <div className="space-y-1.5 w-full">
                    <span className="text-[9px] text-slate-500 font-mono block">Catalogado: {new Date(doc.uploadedAt).toLocaleDateString()} ás {new Date(doc.uploadedAt).toLocaleTimeString()}</span>
                    <h4 className="text-xs font-bold text-white flex items-center gap-1.5 border-b border-slate-850 pb-1.5">
                      <FileText className="w-4 h-4 text-cyan-400 flex-shrink-0" /> {doc.name}
                    </h4>
                    <p className="text-xs text-slate-300 mt-2 font-mono whitespace-pre-wrap leading-relaxed bg-slate-950/70 p-3.5 rounded border border-slate-850 select-text overflow-x-auto text-[11px]">
                      {doc.content}
                    </p>
                  </div>
                  <button
                    onClick={() => onDeleteClientDocument(client.id, doc.id)}
                    className="p-1 rounded bg-slate-950 hover:bg-rose-950 text-slate-500 hover:text-rose-400 border border-slate-850 cursor-pointer flex-shrink-0"
                    title="Excluir documento"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* TAB 4: REPORTS LIST & INSIGHTS GENERATION */}
      {activeTab === 'reports' && (
        <div className="space-y-6 animate-fadeIn pb-12">
          
          {/* Create new analysis triggers header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-900 border border-slate-800 p-4 rounded-xl">
            <div>
              <h3 className="text-xs font-bold text-white uppercase font-mono tracking-wider">Ciclos de Medição e Relatórios</h3>
              <p className="text-[11px] text-slate-400">Emita relatórios de performance semanais ou mensais para os clientes e receba feedbacks da IA.</p>
            </div>
            
            <button
              onClick={() => setIsCreatingReport(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs font-mono uppercase transition-colors self-start sm:self-auto cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Novo Relatório de Período
            </button>
          </div>

          {/* Slide-out form for report generation */}
          {isCreatingReport && (
            <form onSubmit={handleCreateReport} className="p-6 bg-slate-900 border border-slate-800 rounded-xl space-y-4 shadow-2xl relative">
              <div className="border-b border-slate-800 pb-2.5">
                <h3 className="text-xs font-bold text-white uppercase font-mono tracking-wider">
                  Configurar Novo Ciclo de Métricas de Tráfego
                </h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-1">Tipo de Relatório</label>
                  <select
                    value={reportType}
                    onChange={(e) => setReportType(e.target.value as any)}
                    className="w-full bg-slate-950 border border-slate-800 text-slate-200 text-xs rounded px-2.5 py-1.5"
                  >
                    <option value="weekly">Semanal</option>
                    <option value="monthly">Mensal</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-1">Data Início</label>
                  <input
                    type="date"
                    required
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 text-slate-200 text-xs rounded px-2.5 py-1.5 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-1">Data Fim</label>
                  <input
                    type="date"
                    required
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 text-slate-200 text-xs rounded px-2.5 py-1.5 font-mono"
                  />
                </div>
              </div>

              {/* Raw Input grid metrics */}
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 pt-2">
                <div>
                  <label className="block text-[10px] font-mono uppercase tracking-wider text-slate-500 mb-0.5">Impressões</label>
                  <input
                    type="number"
                    value={impressions}
                    onChange={(e) => setImpressions(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-800 text-slate-200 text-xs rounded px-2 py-1 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-mono uppercase tracking-wider text-slate-500 mb-0.5">Cliques</label>
                  <input
                    type="number"
                    value={clicks}
                    onChange={(e) => setClicks(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-800 text-slate-200 text-xs rounded px-2 py-1 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-mono uppercase tracking-wider text-slate-500 mb-0.5">Investimento (R$)</label>
                  <input
                    type="number"
                    value={spend}
                    onChange={(e) => setSpend(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-800 text-slate-200 text-xs rounded px-2 py-1 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-mono uppercase tracking-wider text-slate-500 mb-0.5">Leads Gerados</label>
                  <input
                    type="number"
                    value={leads}
                    onChange={(e) => setLeads(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-800 text-slate-200 text-xs rounded px-2 py-1 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-mono uppercase tracking-wider text-slate-500 mb-0.5">Vendas (Volume)</label>
                  <input
                    type="number"
                    value={conversions}
                    onChange={(e) => setConversions(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-800 text-slate-200 text-xs rounded px-2 py-1 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-mono uppercase tracking-wider text-slate-500 mb-0.5">Faturamento (R$)</label>
                  <input
                    type="number"
                    value={revenue}
                    onChange={(e) => setRevenue(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-800 text-slate-200 text-xs rounded px-2 py-1 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-1">Observações do Ciclo comercial</label>
                <textarea
                  rows={2}
                  placeholder="Comentários sobre mudanças no criativo, pausamos canais frios..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 text-slate-200 text-xs rounded px-3 py-1.5 focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="flex gap-2 justify-end">
                <button
                  type="button"
                  onClick={() => setIsCreatingReport(false)}
                  className="px-3 py-1.5 rounded border border-slate-800 hover:bg-slate-950 text-slate-400 text-xs font-mono uppercase"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-cyan-500 text-slate-950 font-bold rounded text-xs font-mono uppercase"
                >
                  Salvar Ciclo de Tráfego
                </button>
              </div>
            </form>
          )}

          {/* Reports Catalog Feed WITH EDITABLE REPORT FIELDS */}
          {client.reports.length === 0 ? (
            <div className="text-center py-12 bg-slate-900 border border-slate-800 rounded-xl text-slate-500 text-xs">
              Nenhum relatório emitido para este cliente. Defina métricas clicando em "Novo Relatório" acima.
            </div>
          ) : (
            [...client.reports].sort((a,b) => new Date(b.endDate).getTime() - new Date(a.endDate).getTime()).map((report) => {
              // Priority given to overridden customizable client definitions
              const pathRoasAlert = report.metrics.roas !== undefined && report.metrics.roas < targetRoas;
              const pathCpcAlert = report.metrics.cpc !== undefined && report.metrics.cpc > targetCpc;
              const pathCtrAlert = report.metrics.ctr !== undefined && report.metrics.ctr < targetCtr;

              const isAttachedFormActive = selectedReportIdForAttached === report.id;
              const isEditingThisReport = editingReportId === report.id;

              return (
                <div 
                  key={report.id} 
                  id={`print_report_${report.id}`}
                  className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-xl"
                >
                  {/* Report Card Header */}
                  <div className="p-4 bg-slate-950 border-b border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-0.5 rounded text-[9px] uppercase font-mono tracking-wider font-bold ${
                        report.type === 'weekly' ? 'bg-indigo-950 text-indigo-300' : 'bg-pink-950 text-pink-300'
                      }`}>
                        Relatório {report.type === 'weekly' ? 'Semanal' : 'Mensal'}
                      </span>
                      <span className="text-xs text-slate-400 font-mono flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" /> 
                        {isEditingThisReport ? (
                          <div className="flex items-center gap-1">
                            <input
                              type="date"
                              value={editRepStart}
                              onChange={(e) => setEditRepStart(e.target.value)}
                              className="bg-slate-900 text-white text-[11px] px-1 py-0.5 rounded border border-slate-800"
                            />
                            <span>a</span>
                            <input
                              type="date"
                              value={editRepEnd}
                              onChange={(e) => setEditRepEnd(e.target.value)}
                              className="bg-slate-900 text-white text-[11px] px-1 py-0.5 rounded border border-slate-800"
                            />
                          </div>
                        ) : (
                          <>{new Date(report.startDate).toLocaleDateString()} a {new Date(report.endDate).toLocaleDateString()}</>
                        )}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 no-print">
                      {isEditingThisReport ? (
                        <>
                          <button
                            onClick={() => saveReportInlineEdit(report.id)}
                            className="px-2.5 py-1 rounded bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-[11px] font-mono cursor-pointer"
                          >
                            Salvar Edição
                          </button>
                          <button
                            onClick={() => setEditingReportId(null)}
                            className="px-2.5 py-1 rounded bg-slate-900 text-slate-400 text-[11px] font-mono"
                          >
                            Cancelar
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            onClick={() => startEditingReport(report)}
                            className="p-1.5 rounded bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-800 transition-colors flex items-center gap-1 text-[11px] font-mono cursor-pointer"
                            title="Editar todas as métricas deste período"
                          >
                            <Edit className="w-3.5 h-3.5 text-cyan-400" /> Editar
                          </button>

                          <button
                            onClick={() => triggerPdfPrint(report.id)}
                            className="p-1.5 rounded bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-800 transition-colors flex items-center gap-1 text-[11px] font-mono cursor-pointer"
                            title="Exportar Relatório PDF em formato de impressão"
                          >
                            <Printer className="w-3.5 h-3.5" /> Exportar PDF
                          </button>

                          <button
                            onClick={() => runAiAnalysisOnReport(report)}
                            disabled={isAiLoading === report.id}
                            className="p-1.5 px-2.5 rounded bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-[11px] font-mono flex items-center gap-1 transition-all cursor-pointer disabled:opacity-50"
                            title="Acionar analista virtual de anúncios"
                          >
                            <Sparkles className="w-3.5 h-3.5" /> {isAiLoading === report.id ? "Analisando..." : "Diagnosticar por IA"}
                          </button>

                          <button
                            onClick={() => onDeleteClientReport(client.id, report.id)}
                            className="p-1.5 rounded bg-slate-900 hover:bg-rose-950 text-slate-500 hover:text-rose-400 border border-slate-800 transition-colors cursor-pointer"
                            title="Excluir período"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Body Metrics Grid WITH EDITABLE FORM ZONE IF SELECTED */}
                  <div className="p-5">
                    {isEditingThisReport ? (
                      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 bg-slate-950 p-4 rounded-xl border border-slate-800">
                        <div>
                          <label className="block text-[10px] text-slate-500 font-mono mb-0.5">Impressões</label>
                          <input
                            type="number"
                            value={editRepImps}
                            onChange={(e) => setEditRepImps(Number(e.target.value))}
                            className="w-full bg-slate-900 text-white rounded px-2 py-1 text-xs border border-slate-800"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] text-slate-500 font-mono mb-0.5">Cliques</label>
                          <input
                            type="number"
                            value={editRepClicks}
                            onChange={(e) => setEditRepClicks(Number(e.target.value))}
                            className="w-full bg-slate-900 text-white rounded px-2 py-1 text-xs border border-slate-800"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] text-slate-500 font-mono mb-0.5">Investido (R$)</label>
                          <input
                            type="number"
                            value={editRepSpend}
                            onChange={(e) => setEditRepSpend(Number(e.target.value))}
                            className="w-full bg-slate-900 text-white rounded px-2 py-1 text-xs border border-slate-800"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] text-slate-500 font-mono mb-0.5">Leads</label>
                          <input
                            type="number"
                            value={editRepLeads}
                            onChange={(e) => setEditRepLeads(Number(e.target.value))}
                            className="w-full bg-slate-900 text-white rounded px-2 py-1 text-xs border border-slate-800"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] text-slate-500 font-mono mb-0.5">Vendas</label>
                          <input
                            type="number"
                            value={editRepConvs}
                            onChange={(e) => setEditRepConvs(Number(e.target.value))}
                            className="w-full bg-slate-900 text-white rounded px-2 py-1 text-xs border border-slate-800"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] text-slate-500 font-mono mb-0.5">Faturamento</label>
                          <input
                            type="number"
                            value={editRepRev}
                            onChange={(e) => setEditRepRev(Number(e.target.value))}
                            className="w-full bg-slate-900 text-white rounded px-2 py-1 text-xs border border-slate-800"
                          />
                        </div>
                        <div className="col-span-2 md:col-span-3 lg:col-span-6 mt-1">
                          <label className="block text-[10px] text-slate-500 font-mono mb-0.5">Observações do período</label>
                          <textarea
                            value={editRepNotes}
                            onChange={(e) => setEditRepNotes(e.target.value)}
                            className="w-full bg-slate-900 text-white rounded px-2 py-1 text-xs border border-slate-800"
                            rows={2}
                          />
                        </div>
                      </div>
                    ) : (
                      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5 font-mono">
                        <div className="bg-slate-950 p-3 rounded border border-slate-850">
                          <span className="text-[10px] text-slate-500 block">INVESTIMENTO</span>
                          <strong className="text-white text-sm font-sans block mt-0.5">
                            R$ {report.metrics.spend.toLocaleString('pt-BR')}
                          </strong>
                        </div>

                        <div className="bg-slate-950 p-3 rounded border border-slate-850">
                          <span className="text-[10px] text-slate-500 block font-mono">FATURAMENTO</span>
                          <strong className="text-white text-sm font-sans block mt-0.5">
                            R$ {report.metrics.revenue.toLocaleString('pt-BR')}
                          </strong>
                        </div>

                        {/* CTR Check alert with editable custom targets benchmark references */}
                        <div className={`p-3 rounded border ${pathCtrAlert ? 'bg-amber-950/10 border-amber-500/30' : 'bg-slate-950 border-slate-850'}`}>
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] text-slate-500 block">TAXA CTR</span>
                            {pathCtrAlert && <AlertTriangle className="w-3.5 h-3.5 text-amber-500" title={`Abaixo do mínimo esperado para este cliente (${targetCtr}%)`} />}
                          </div>
                          <strong className={`${pathCtrAlert ? 'text-amber-400' : 'text-cyan-400'} text-sm block mt-0.5`}>
                            {(report.metrics.ctr || 0).toFixed(2)}%
                          </strong>
                          <span className="text-[8px] text-slate-600 block mt-0.5">Meta: {targetCtr}%</span>
                        </div>

                        {/* CPC Check Alert with editable custom targets benchmark references */}
                        <div className={`p-3 rounded border ${pathCpcAlert ? 'bg-rose-950/10 border-rose-500/30' : 'bg-slate-950 border-slate-850'}`}>
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] text-slate-500 block">CPC CLIQUE</span>
                            {pathCpcAlert && <AlertTriangle className="w-3.5 h-3.5 text-rose-500" title={`Acima do teto estipulado para o cliente (R$ ${targetCpc})`} />}
                          </div>
                          <strong className={`${pathCpcAlert ? 'text-rose-400' : 'text-white'} text-sm block mt-0.5`}>
                            R$ {(report.metrics.cpc || 0).toFixed(2)}
                          </strong>
                          <span className="text-[8px] text-slate-600 block mt-0.5">Teto: R$ {targetCpc}</span>
                        </div>

                        {/* Leads / Conv rate */}
                        <div className="bg-slate-950 p-3 rounded border border-slate-850">
                          <span className="text-[10px] text-slate-500 block">CONVERSÕES</span>
                          <strong className="text-white text-sm font-sans block mt-0.5">
                            {report.metrics.conversions} <span className="text-slate-500 text-xs">({report.metrics.leads} leads)</span>
                          </strong>
                        </div>

                        {/* ROAS Check Alert with editable custom targets benchmark references */}
                        <div className={`p-3 rounded border ${pathRoasAlert ? 'bg-rose-950/10 border-rose-500/30' : 'bg-slate-950 border-slate-850'}`}>
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] text-slate-500 block">RETORNO ROAS</span>
                            {pathRoasAlert && <AlertTriangle className="w-3.5 h-3.5 text-rose-500" title={`Abaixo de meta de retorno cadastrada (${targetRoas}x)`} />}
                          </div>
                          <strong className={`${pathRoasAlert ? 'text-rose-400 font-bold' : 'text-emerald-400 font-bold'} text-sm block mt-0.5`}>
                            {(report.metrics.roas || 0).toFixed(2)}x
                          </strong>
                          <span className="text-[8px] text-slate-600 block mt-0.5">Meta: {targetRoas}x</span>
                        </div>
                      </div>
                    )}

                    {/* Report Text Notes */}
                    {report.notes && (
                      <div className="mt-4 p-3 bg-slate-950/45 border border-slate-850 rounded-lg text-xs text-slate-400 leading-relaxed font-sans text-left">
                        <strong className="text-slate-300 font-mono block mb-1">NOTAS DO RELATÓRIO:</strong>
                        <p className="whitespace-pre-line">{report.notes}</p>
                      </div>
                    )}

                    {/* Attachments listing / simulated upload screenshots files */}
                    <div className="mt-4 pt-4 border-t border-slate-850 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] uppercase font-mono text-slate-500">Documentos e Prints de Fotos Vinculares ({report.attachments?.length || 0})</span>
                        
                        <button
                          onClick={() => setSelectedReportIdForAttached(isAttachedFormActive ? null : report.id)}
                          className="no-print text-[10px] text-cyan-400 hover:text-cyan-300 font-mono flex items-center gap-1 cursor-pointer"
                        >
                          <PlusCircle className="w-3 h-3" /> Anexar Prints / PDFs
                        </button>
                      </div>

                      {isAttachedFormActive && (
                        <form onSubmit={handleAttachFileToReport} className="no-print p-4 bg-slate-950 rounded-lg border border-slate-850 space-y-3">
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                            <div>
                              <label className="block text-[10px] font-mono text-slate-500 mb-1">Nome do arquivo / Print:</label>
                              <input
                                type="text"
                                required
                                placeholder="Ex: print_conversao_facebook_w2.png"
                                value={attachmentName}
                                onChange={(e) => setAttachmentName(e.target.value)}
                                className="w-full bg-slate-900 border border-slate-800 rounded px-2 py-1 text-xs text-slate-200"
                              />
                            </div>

                            <div>
                              <label className="block text-[10px] font-mono text-slate-500 mb-1">Tipo de Documento:</label>
                              <select
                                value={attachmentType}
                                onChange={(e) => setAttachmentType(e.target.value as any)}
                                className="w-full bg-slate-900 border border-slate-800 rounded px-2 py-1 text-xs text-slate-200"
                              >
                                <option value="image">Print / Foto</option>
                                <option value="pdf">PDF</option>
                                <option value="doc">Documento Geral</option>
                              </select>
                            </div>

                            <div>
                              <label className="block text-[10px] font-mono text-slate-500 mb-1 font-sans">Simular URL ou Base64 (Opcional):</label>
                              <input
                                type="text"
                                placeholder="Gera print de ilustração caso vazio"
                                value={attachedUrl}
                                onChange={(e) => setAttachedUrl(e.target.value)}
                                className="w-full bg-slate-900 border border-slate-800 rounded px-2 py-1 text-xs text-slate-200"
                              />
                            </div>
                          </div>

                          <div className="flex justify-end gap-1.5 pt-1">
                            <button
                              type="button"
                              onClick={() => setSelectedReportIdForAttached(null)}
                              className="px-2.5 py-1 rounded bg-slate-900 text-slate-400 text-[11px] font-mono"
                            >
                              Cancelar
                            </button>
                            <button
                              type="submit"
                              className="px-3 py-1 bg-cyan-500 rounded text-slate-950 font-bold text-[11px] font-mono uppercase"
                            >
                              Anexar na Pasta
                            </button>
                          </div>
                        </form>
                      )}

                      {report.attachments && report.attachments.length > 0 && (
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                          {report.attachments.map((att) => (
                            <div key={att.id} className="bg-slate-950/80 p-2 rounded-lg border border-slate-850 flex items-center justify-between gap-2">
                              <div className="flex items-center gap-1.5 truncate">
                                {att.type === 'image' ? (
                                  <ImageIcon className="w-4 h-4 text-pink-400 flex-shrink-0" />
                                ) : (
                                  <FileText className="w-4 h-4 text-indigo-400 flex-shrink-0" />
                                )}
                                <div className="truncate text-left">
                                  <a 
                                    href={att.url} 
                                    target="_blank" 
                                    rel="no-referrer"
                                    className="text-[10px] text-slate-300 hover:text-cyan-400 block truncate font-mono"
                                  >
                                    {att.name}
                                  </a>
                                  <span className="text-[8px] text-slate-600 font-mono">Sincronizado</span>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* AI Feedback Output */}
                    {report.aiAnalysisOutput && (
                      <div className="mt-5 p-4 bg-slate-950 border border-cyan-500/10 rounded-xl space-y-3 relative text-left">
                        <div className="flex items-center gap-1.5 border-b border-slate-850 pb-2 bg-gradient-to-r from-cyan-950/20 to-transparent">
                          <Sparkles className="w-4 h-4 text-cyan-400 animate-pulse" />
                          <h4 className="text-[11px] font-bold text-cyan-400 font-mono uppercase tracking-wider">
                            Estrutura de Devolutiva de Analista IA de Tráfego ({report.analysisDate || 'Ativa'})
                          </h4>
                        </div>

                        <div className="text-xs text-slate-300 space-y-2.5 leading-relaxed font-sans max-h-72 overflow-y-auto pr-1">
                          {report.aiAnalysisOutput.split('\n').map((line, idx) => {
                            const trimmed = line.trim();
                            if (trimmed.startsWith('###')) {
                              return <h5 key={idx} className="text-xs font-bold text-white uppercase font-sans mt-3 border-b border-slate-900 pb-0.5">{trimmed.replace('###', '')}</h5>;
                            }
                            if (trimmed.startsWith('####')) {
                              return <h6 key={idx} className="text-[11px] font-bold text-cyan-400 font-mono mt-2.5 uppercase">{trimmed.replace('####', '')}</h6>;
                            }
                            if (trimmed.startsWith('*')) {
                              return <li key={idx} className="ml-4 list-disc text-slate-300 leading-relaxed mt-1" dangerouslySetInnerHTML={{ __html: trimmed.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>').replace(/^\*\s*/, '') }}></li>;
                            }
                            return <p key={idx} className="text-slate-401" dangerouslySetInnerHTML={{ __html: line.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') }}></p>;
                          })}
                        </div>
                      </div>
                    )}

                    {/* Pending AI Loading skeleton */}
                    {isAiLoading === report.id && (
                      <div className="mt-5 p-4 bg-slate-950 border border-indigo-500/20 rounded-xl flex items-center justify-center gap-2 py-10 animate-pulse text-xs font-mono text-cyan-400">
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        <span>Mapeando conversões de páginas e gerando devolutivas estratégicas...</span>
                      </div>
                    )}

                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* TAB 5: VISUAL DASHBOARDS SUBFOLDER */}
      {activeTab === 'dashboards' && (
        <div className="space-y-6 animate-fadeIn pb-12 text-left">
          {/* Subfolder Path indicator style */}
          <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl flex items-center justify-between gap-4 print:hidden">
            <div className="flex items-center gap-2">
              <Folder className="w-5 h-5 text-cyan-400" />
              <div className="text-left">
                <span className="text-[10px] text-slate-500 font-mono block uppercase tracking-wider">Subpasta Virtual Protegida</span>
                <span className="text-xs font-bold text-white font-mono uppercase tracking-wider">
                  📂 diretório_clientes / {client.name.toLowerCase().replace(/\s+/g, '_')} / dashboards_visuais
                </span>
              </div>
            </div>
            
            <button
              onClick={() => window.print()}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs font-mono uppercase transition-colors cursor-pointer"
            >
              <Printer className="w-4 h-4" /> Exportar para PDF / Imprimir
            </button>
          </div>

          {timelineData.length === 0 ? (
            <div className="bg-slate-900 border border-slate-800 p-8 rounded-xl text-center space-y-4 max-w-xl mx-auto">
              <TrendingUp className="w-12 h-12 text-slate-600 mx-auto animate-pulse" />
              <h4 className="text-sm font-bold text-white uppercase font-mono">Subpasta de Dashboards Deserta</h4>
              <p className="text-xs text-slate-400 leading-relaxed font-mono">
                Atualmente, este cliente não possui períodos ou relatórios de tráfego salvos na plataforma. Para ver os gráficos analíticos interativos e baixar o PDF consolidado, faça a alimentação de dados.
              </p>
              <div className="pt-2 border-t border-slate-800 flex flex-col gap-2">
                <button
                  onClick={() => setActiveTab('reports')}
                  className="px-4 py-2 bg-cyan-950 border border-cyan-800 hover:border-cyan-500 text-cyan-400 hover:text-cyan-300 font-mono text-[10px] font-black uppercase tracking-wider rounded transition-all cursor-pointer"
                >
                  ⚡ Ir Criar Nova Métricas na Aba Relatórios
                </button>
                <button
                  onClick={handlePopulateDemoReports}
                  className="px-4 py-2 bg-slate-100/5 hover:bg-slate-100/10 border border-slate-800 hover:border-slate-500 text-slate-300 hover:text-white font-mono text-[10px] uppercase rounded transition-all cursor-pointer"
                >
                  ⚡ Alimentar Histórico de Demonstração (3 Semanas)
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              
              {/* Selector toolbar */}
              <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl space-y-4 print:hidden">
                <p className="text-xs text-slate-401 font-mono uppercase tracking-wider mb-2 border-b border-slate-800/80 pb-1.5 flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5 text-cyan-400" /> Campo Seletor de Métricas & Filtros do Gráfico
                </p>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {/* Primary selector */}
                  <div>
                    <label className="block text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-1.5">
                      Métrica Principal (Gráfico de Área)
                    </label>
                    <select
                      value={selectedDashboardMetric}
                      onChange={(e) => setSelectedDashboardMetric(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 text-slate-300 text-xs rounded px-2.5 py-2 font-mono cursor-pointer focus:border-cyan-500 focus:outline-none"
                    >
                      {Object.keys(METRICS_DICTIONARY).map((m) => (
                        <option key={m} value={m}>
                          {METRICS_DICTIONARY[m].label}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Secondary/Comparison checkboxes list */}
                  <div className="md:col-span-2">
                    <label className="block text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-1.5">
                      Adicionar Métricas para Comparação Linear
                    </label>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                      {Object.keys(METRICS_DICTIONARY).map((m) => (
                        <label 
                          key={m} 
                          className={`flex items-center gap-1.5 p-1.5 border rounded cursor-pointer transition-colors text-[9px] font-mono select-none ${
                            secondaryDashboardMetrics.includes(m)
                              ? 'bg-cyan-950/45 text-cyan-400 border-cyan-800'
                              : m === selectedDashboardMetric
                              ? 'bg-slate-950/20 text-slate-600 border-slate-850 cursor-not-allowed opacity-50'
                              : 'bg-slate-950/40 text-slate-400 border-slate-800/80 hover:bg-slate-950'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={secondaryDashboardMetrics.includes(m)}
                            disabled={m === selectedDashboardMetric}
                            onChange={() => {
                              if (secondaryDashboardMetrics.includes(m)) {
                                setSecondaryDashboardMetrics(secondaryDashboardMetrics.filter((item) => item !== m));
                              } else {
                                setSecondaryDashboardMetrics([...secondaryDashboardMetrics, m]);
                              }
                            }}
                            className="rounded text-cyan-500 border-slate-800 focus:ring-0 w-3 h-3 cursor-pointer"
                          />
                          <span className="truncate">{m.toUpperCase()}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* REPORT CARD DESIGN / PRINT-SCOPED LAYOUT */}
              <div id="shark-pdf-dashboard-area" className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-6 shadow-xl relative overflow-hidden print:bg-white print:text-slate-950 print:border-none print:shadow-none print:p-0">
                
                {/* Print layout top branding */}
                <div className="hidden print:flex items-center justify-between border-b-2 border-slate-900 pb-4 mb-4 text-slate-950">
                  <div className="text-left">
                    <h2 className="text-xl font-black tracking-wider text-slate-950 font-mono">SHARK DEEP PERFORMANCE REPORT</h2>
                    <p className="text-xs text-slate-600 font-mono">Relatório Analítico Consolidado de Tráfego Pago</p>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-bold text-slate-950 block">{client.name}</span>
                    <span className="text-[10px] text-slate-500 font-mono">{client.niche} | Etapa {client.stage}</span>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-slate-850 pb-4 print:border-slate-300">
                  <div className="text-left">
                    <span className="text-[9px] text-cyan-400 font-mono uppercase tracking-[0.2em] block print:text-slate-500">Dashboards Consolidados</span>
                    <h3 className="text-lg font-black text-white uppercase font-sans tracking-tight print:text-slate-950 mt-0.5">
                      Evolução de: {METRICS_DICTIONARY[selectedDashboardMetric]?.label}
                    </h3>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-slate-400 font-mono bg-slate-950/45 px-3 py-1.5 rounded border border-slate-850 print:bg-slate-100 print:text-slate-800 print:border-slate-350">
                    <Calendar className="w-3.5 h-3.5 text-cyan-400 print:text-slate-500" />
                    <span>Dados acumulados ({timelineData.length} ciclos)</span>
                  </div>
                </div>

                {/* Primary Chart Container with Glow */}
                <div className="h-80 w-full relative bg-slate-950/30 p-4 rounded-xl border border-slate-850/50 print:bg-transparent print:border-slate-300">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={timelineData}>
                      <defs>
                        <linearGradient id="primaryColorGlow" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor={METRICS_DICTIONARY[selectedDashboardMetric]?.color || "#06b6d4"} stopOpacity={0.4}/>
                          <stop offset="95%" stopColor={METRICS_DICTIONARY[selectedDashboardMetric]?.color || "#06b6d4"} stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                      <XAxis dataKey="name" stroke="#64748b" fontSize={10} fontClassName="font-mono animate-none" />
                      <YAxis stroke="#64748b" fontSize={10} fontClassName="font-mono animate-none" />
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#020617', borderColor: '#1e293b', borderRadius: '8px', color: '#f8fafc' }}
                        labelClassName="font-mono text-cyan-400 text-xs"
                      />
                      <Legend verticalAlign="top" height={36} />
                      <Area 
                        name={METRICS_DICTIONARY[selectedDashboardMetric]?.label}
                        type="monotone" 
                        dataKey={selectedDashboardMetric} 
                        stroke={METRICS_DICTIONARY[selectedDashboardMetric]?.color || "#06b6d4"} 
                        strokeWidth={3}
                        fillOpacity={1} 
                        fill="url(#primaryColorGlow)" 
                      />

                      {secondaryDashboardMetrics.map((m) => {
                        if (m === selectedDashboardMetric) return null;
                        return (
                          <Line
                            key={m}
                            name={METRICS_DICTIONARY[m]?.label}
                            type="monotone"
                            dataKey={m}
                            stroke={METRICS_DICTIONARY[m]?.color || "#3b82f6"}
                            strokeWidth={2}
                            dot={{ r: 3 }}
                          />
                        );
                      })}
                    </AreaChart>
                  </ResponsiveContainer>
                </div>

                {/* Metrics Breakdown Checklist */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4 border-t border-slate-850 print:border-slate-350">
                  <div className="bg-slate-950/40 p-4 rounded-xl border border-slate-850/60 text-left print:bg-slate-50 print:border-slate-300">
                    <span className="text-[9px] text-slate-500 uppercase tracking-wider font-mono block">Investimento Total</span>
                    <strong className="text-lg font-black text-amber-500 font-mono block mt-1 print:text-slate-900">
                      R$ {timelineData.reduce((acc, current) => acc + current.spend, 0).toLocaleString('pt-BR')}
                    </strong>
                    <span className="text-[9px] text-slate-500 font-mono mt-0.5 block">Verba auditada</span>
                  </div>

                  <div className="bg-slate-950/40 p-4 rounded-xl border border-slate-850/60 text-left print:bg-slate-50 print:border-slate-300">
                    <span className="text-[9px] text-slate-500 uppercase tracking-wider font-mono block">Faturamento Bruto</span>
                    <strong className="text-lg font-black text-emerald-400 font-mono block mt-1 print:text-slate-900">
                      R$ {timelineData.reduce((acc, current) => acc + current.revenue, 0).toLocaleString('pt-BR')}
                    </strong>
                    <span className="text-[9px] text-emerald-500 font-mono mt-0.5 block">ROAS Médio: {(timelineData.reduce((acc, current) => acc + current.roas, 0) / timelineData.length).toFixed(2)}x</span>
                  </div>

                  <div className="bg-slate-950/40 p-4 rounded-xl border border-slate-850/60 text-left print:bg-slate-50 print:border-slate-300">
                    <span className="text-[9px] text-slate-500 uppercase tracking-wider font-mono block">Cliques Combinados</span>
                    <strong className="text-lg font-black text-blue-400 font-mono block mt-1 print:text-slate-900">
                      {timelineData.reduce((acc, current) => acc + current.clicks, 0).toLocaleString('pt-BR')}
                    </strong>
                    <span className="text-[9px] text-cyan-400 font-mono mt-0.5 block font-sans">Média CTR: {(timelineData.reduce((acc, current) => acc + current.ctr, 0) / timelineData.length).toFixed(2)}%</span>
                  </div>

                  <div className="bg-slate-950/40 p-4 rounded-xl border border-slate-850/60 text-left print:bg-slate-50 print:border-slate-300">
                    <span className="text-[9px] text-slate-500 uppercase tracking-wider font-mono block">Vendas & Leads</span>
                    <strong className="text-lg font-black text-pink-400 font-mono block mt-1 print:text-slate-900">
                      {timelineData.reduce((acc, current) => acc + current.conversions, 0)} vnds | {timelineData.reduce((acc, current) => acc + current.leads, 0)} leads
                    </strong>
                    <span className="text-[9px] text-rose-500 font-mono mt-0.5 block">CPA Médio: R$ {(timelineData.reduce((acc, current) => acc + current.cpa, 0) / timelineData.length).toFixed(2)}</span>
                  </div>
                </div>

                {/* Tactical IA Context Summary within PDF Scope */}
                <div className="bg-slate-950/65 p-4 rounded-xl border border-cyan-500/10 text-left space-y-2 mt-4 print:bg-slate-50 print:border-slate-300">
                  <div className="flex items-center gap-1.5 friendliness-layout">
                    <Sparkles className="w-4 h-4 text-cyan-400 print:text-slate-800 animate-pulse" />
                    <h5 className="text-[10px] font-mono text-cyan-400 font-extrabold uppercase tracking-wide print:text-slate-900">Mapeamento Táctico - Shark Deep AI</h5>
                  </div>
                  <p className="text-xs text-slate-300 font-mono leading-relaxed print:text-slate-700">
                    Com base no histórico analítico do nicho <span className="text-cyan-400 font-black print:text-slate-900">{client.niche}</span> registrado de forma cronológica, as flutuações das campanhas permanecem estáveis no patamar de escala. Recomenda-se vigiar a flutuação do <strong className="text-white print:text-slate-950">CPC</strong> e calibrar a conversão comercial no ciclo comercial ativo.
                  </p>
                </div>

                {/* Print-only footer */}
                <div className="hidden print:block border-t border-slate-300 pt-3 text-center text-[10px] text-slate-500 font-mono">
                  Sincronizado via Shark Deep Platform - 2026 | Desenvolvido por © Shark Sales Brasil
                </div>
              </div>
            </div>
          )}
        </div>
      )}

    </div>
  );
}

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Client, ProjectStage, NicheType, MetricData, Report } from "./types";

// Calculates paid traffic metrics derived from basics
export function calculateMetrics(raw: {
  impressions: number;
  clicks: number;
  spend: number;
  leads: number;
  conversions: number;
  revenue: number;
}): MetricData {
  const { impressions, clicks, spend, leads, conversions, revenue } = raw;
  const ctr = impressions > 0 ? (clicks / impressions) * 100 : 0;
  const cpc = clicks > 0 ? spend / clicks : 0;
  const cpa = conversions > 0 ? spend / conversions : (leads > 0 ? spend / leads : 0);
  const conversionRate = clicks > 0 ? (conversions / clicks) * 100 : 0;
  const roas = spend > 0 ? revenue / spend : 0;

  return {
    impressions,
    clicks,
    spend,
    leads,
    conversions,
    revenue,
    ctr,
    cpc,
    cpa,
    conversionRate,
    roas
  };
}

// Generate default template data with zeroed metrics for clean client setup on launch
export function getInitialClients(): Client[] {
  const now = new Date();
  
  return [
    {
      id: "client-1",
      name: "Master Cursos Integrados",
      niche: NicheType.EDUCACIONAL,
      nicheCustomDescription: "Escola de pós-graduação executiva e preparatórios para concursos públicos de alto ticket.",
      stage: ProjectStage.CONFIANCA,
      coverImageUrl: "https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&w=600&q=80",
      createdAt: now.toISOString(),
      weeklyBudget: 0,
      monthlyBudget: 0,
      totalBudget: 0,
      notes: [],
      documents: [
        {
          id: "doc-init-1",
          name: "🤖 [IA] Relatório: Roteiro de Reunião (Etapa Confiança)",
          content: `🤖 SHARKSALES AI - DIRETRIZ DE REUNIÃO DE ALINHAMENTO
Etapa do Projeto: CONFIANÇA (Nicho Educacional)

Esta reunião é estratégica para fortalecer a autoridade e diminuir o Custo por Aquisição (CPA) de matrículas de alto ticket.

📌 PAUTA DA REUNIÃO SUGERIDA:
1. Auditoria do Tempo de Resposta: Validar se a equipe comercial do WhatsApp está atendendo em até 10 minutos após o cadastro.
2. Planejamento de Provas Sociais: Coletar novidades sobre alunos aprovados para produção de criativos com forte gatilho de validação social.
3. Tratamento de Objeções: Analisar o roteiro de vendas para quebrar argumentos de preço alto e indispesabilidade de tempo.

📋 INFORMAÇÕES QUE DEVEM SER COLETADAS:
• Taxa média de conversão atual de lead para agendamento comercial (%).
• Lista das 3 principais objeções de fechamento relatadas pelos vendedores.
• Histórico de depoimentos em texto ou vídeo gerados nas últimas duas semanas.`,
          uploadedAt: now.toISOString()
        }
      ],
      reports: []
    },
    {
      id: "client-2",
      name: "Clínica Sorella - Estética Avançada",
      niche: NicheType.SAUDE_ESTETICA,
      nicheCustomDescription: "Clínica de harmonização facial, depilação a laser e tratamentos estéticos premium localizada em São Paulo.",
      stage: ProjectStage.ATRACAO,
      coverImageUrl: "https://images.unsplash.com/photo-1512290923902-8a9f81dc236c?auto=format&fit=crop&w=600&q=80",
      createdAt: now.toISOString(),
      weeklyBudget: 0,
      monthlyBudget: 0,
      totalBudget: 0,
      notes: [],
      documents: [
        {
          id: "doc-init-2",
          name: "🤖 [IA] Relatório: Roteiro de Reunião (Etapa Atração)",
          content: `🤖 SHARKSALES AI - DIRETRIZ DE REUNIÃO DE ALINHAMENTO
Etapa do Projeto: ATRAÇÃO (Saúde & Estética)

O objetivo principal desta reunião é garantir ampla atratividade local, alto engajamento visual e melhoria técnica das taxas de clique (CTR).

📌 PAUTA DA REUNIÃO SUGERIDA:
1. Alinhamento de Oferta Irresistível: Definir um procedimento de entrada de rápida aprovação (ex: análise digital de colágeno gratuita) para novos clientes.
2. Planejamento Criativo: Definir cronograma para fotos reais da clínica, closes de procedimentos éticos de rejuvenescimento e filmagens rápidas.
3. Configuração de Geolocalização: Ajustar o raio de anúncios de tráfego pago para cobrir exatamente bairros nobres a um raio de 5km no entorno da clínica.

📋 INFORMAÇÕES QUE DEVEM SER COLETADAS:
• Capacidade e horários ociosos da agenda clínica para acolher novos atendimentos na semana.
• Ticket médio de compras dos tratamentos prioritários (toxina botulínica, preenchedores, estimuladores).
• Relação de bairros paulistanos de maior origem histórica de clientes.`,
          uploadedAt: now.toISOString()
        }
      ],
      reports: []
    },
    {
      id: "client-3",
      name: "Nordic Wear - Moda Minimalista",
      niche: NicheType.ECOMMERCE,
      nicheCustomDescription: "E-commerce de moda ecológica premium de visual escandinavo com foco em vestuário de linho e algodão orgânico.",
      stage: ProjectStage.CONVERSAO,
      coverImageUrl: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=600&q=80",
      createdAt: now.toISOString(),
      weeklyBudget: 0,
      monthlyBudget: 0,
      totalBudget: 0,
      notes: [],
      documents: [
        {
          id: "doc-init-3",
          name: "🤖 [IA] Relatório: Roteiro de Reunião (Etapa Conversão)",
          content: `🤖 SHARKSALES AI - DIRETRIZ DE REUNIÃO DE ALINHAMENTO
Etapa do Projeto: CONVERSÃO (E-commerce)

Reunião focada exclusivamente no Retorno sobre Investimento Publicitário (ROAS) direto, otimização das micro-conversões e remarketing massivo.

📌 PAUTA DA REUNIÃO SUGERIDA:
1. Gargalos de Checkout Abandono: Analisar por que clientes adicionam ao carrinho mas travam no pagamento (auditar valor de frete e prazos).
2. Proposta de Cross-sell / Upsell: Ativar regras de frete grátis incremental ou cupons por faixas de compra (Exemplo: Ganhe R$ 30 a partir de R$ 300).
3. Campanhas de Catálogo Dinâmico: Alinhamento das imagens de alta definição dos produtos para exibição inteligente de remarketing personalizado.

📋 INFORMAÇÕES QUE DEVEM SER COLETADAS:
• Índice de abandono de carrinho registrado na plataforma do e-commerce no último mês (%).
• Proporção das compras efetuadas via Pix vs Cartão de Crédito.
• Produtos com excesso de grade e alta margem parados em estoque para campanha de liquidação.`,
          uploadedAt: now.toISOString()
        }
      ],
      reports: []
    }
  ];
}

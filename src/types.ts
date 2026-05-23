/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export enum ProjectStage {
  ATRACAO = "Atração",
  CONFIANCA = "Confiança",
  CONVERSAO = "Conversão"
}

export enum NicheType {
  EDUCACIONAL = "Educacional",
  SAUDE_ESTETICA = "Saúde/Estética",
  ECOMMERCE = "E-commerce",
  IMOBILIARIO = "Imobiliário",
  NEGOCIOS_LOCAIS = "Negócios Locais",
  INFOPRODUTOS = "Infoprodutos / Lançamentos",
  OUTRO = "Outro"
}

export interface MetricData {
  impressions: number;
  clicks: number;
  spend: number;
  leads: number;
  conversions: number;
  revenue: number;
  
  // Calculated
  ctr?: number; // clicks / impressions * 100
  cpc?: number; // spend / clicks
  cpa?: number; // spend / conversions or leads
  conversionRate?: number; // conversions / clicks * 100
  roas?: number; // revenue / spend
}

export interface FileAttachment {
  id: string;
  name: string;
  type: 'pdf' | 'image' | 'doc';
  url: string; // Base64 or objectUrl
  size?: string;
  uploadedAt: string;
}

export interface ClientPostNote {
  id: string;
  title: string;
  content: string;
  createdAt: string;
}

export interface Report {
  id: string;
  clientId: string;
  type: 'weekly' | 'monthly';
  startDate: string;
  endDate: string;
  metrics: MetricData;
  notes: string;
  attachments: FileAttachment[];
  aiAnalysisOutput?: string;
  analysisDate?: string;
}

export interface Client {
  id: string;
  name: string;
  niche: NicheType;
  nicheCustomDescription: string;
  stage: ProjectStage;
  coverImageUrl?: string;
  createdAt: string;
  notes: ClientPostNote[];
  reports: Report[];
  documents: { id: string; name: string; content: string; url?: string; uploadedAt: string }[];
  customCtr?: number;
  customCpc?: number;
  customRoas?: number;
  customConvRate?: number;
  customCpa?: number;
  weeklyBudget?: number;
  monthlyBudget?: number;
  totalBudget?: number;
  customHistoricalSpend?: number;
  customHistoricalRevenue?: number;
  customHistoricalClicks?: number;
  customHistoricalImpressions?: number;
}

export interface NicheBenchmark {
  niche: NicheType;
  avgCtr: number;       // %
  avgCpc: number;       // R$
  avgRoas: number;      // Value
  avgConvRate: number;  // %
  avgCpa: number;       // R$
  description: string;
}

export const NICHE_BENCHMARKS: Record<NicheType, NicheBenchmark> = {
  [NicheType.EDUCACIONAL]: {
    niche: NicheType.EDUCACIONAL,
    avgCtr: 1.8,
    avgCpc: 1.45,
    avgRoas: 3.2,
    avgConvRate: 11.5,
    avgCpa: 15.00,
    description: "Altamente dependente de captação de Leads bem qualificados para matrículas ou venda de cursos online."
  },
  [NicheType.SAUDE_ESTETICA]: {
    niche: NicheType.SAUDE_ESTETICA,
    avgCtr: 2.2,
    avgCpc: 2.50,
    avgRoas: 2.8,
    avgConvRate: 7.0,
    avgCpa: 35.00,
    description: "Excelente CTR voltado para o desejo estético; necessita de forte segmentação local e criativos éticos."
  },
  [NicheType.ECOMMERCE]: {
    niche: NicheType.ECOMMERCE,
    avgCtr: 1.4,
    avgCpc: 0.85,
    avgRoas: 4.5,
    avgConvRate: 2.1,
    avgCpa: 45.00,
    description: "Foco integral em ROAS direto e campanhas de catálogo dinâmico de alta performance."
  },
  [NicheType.IMOBILIARIO]: {
    niche: NicheType.IMOBILIARIO,
    avgCtr: 2.5,
    avgCpc: 4.20,
    avgRoas: 6.0,
    avgConvRate: 4.5,
    avgCpa: 90.00,
    description: "CPC elevado com altíssimo valor de retorno. A qualidade e velocidade de atendimento no CRM é crítica."
  },
  [NicheType.NEGOCIOS_LOCAIS]: {
    niche: NicheType.NEGOCIOS_LOCAIS,
    avgCtr: 3.1,
    avgCpc: 1.10,
    avgRoas: 3.0,
    avgConvRate: 15.0,
    avgCpa: 12.00,
    description: "Campanhas de clique para o WhatsApp e visitas físicas. CTR maior devido à intimidade local e proximidade."
  },
  [NicheType.INFOPRODUTOS]: {
    niche: NicheType.INFOPRODUTOS,
    avgCtr: 2.0,
    avgCpc: 1.70,
    avgRoas: 3.8,
    avgConvRate: 9.5,
    avgCpa: 18.00,
    description: "Vendas quentes via página de vendas ou captação de leads para lançamentos clássicos ou perpétuos."
  },
  [NicheType.OUTRO]: {
    niche: NicheType.OUTRO,
    avgCtr: 1.8,
    avgCpc: 1.80,
    avgRoas: 3.0,
    avgConvRate: 5.0,
    avgCpa: 25.00,
    description: "Segmento genérico personalizável. Ideal para calcular dados gerais e múltiplos novos nichos."
  }
};

export interface CrmIntegrationSettings {
  activeCrm: 'hubspot' | 'activecampaign' | 'rdstation' | 'webhook' | 'none';
  apiKey: string;
  webhookUrl: string;
  syncWithSales: boolean;
  status: 'connected' | 'disconnected';
}

export interface CrmLeadPayload {
  name: string;
  email: string;
  phone?: string;
  clientName: string;
  segment: string;
  stage: string;
  conversionValue: number;
  kpiAlert?: string;
}

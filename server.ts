import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";
import { createServer as createViteServer } from "vite";

// Load environment variables
dotenv.config();

const app = express();
app.use(express.json({ limit: '10mb' }));

const PORT = 3000;

// Initialize Google Gemini SDK Client safely
// Set User-Agent as 'aistudio-build' for AI Studio validation telemetry
let ai: GoogleGenAI | null = null;
const API_KEY = process.env.GEMINI_API_KEY;

if (API_KEY) {
  try {
    ai = new GoogleGenAI({
      apiKey: API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
    console.log("Gemini API initialized successfully server-side.");
  } catch (error) {
    console.error("Failed to initialize Gemini API Client:", error);
  }
} else {
  console.warn("⚠️ Warning: GEMINI_API_KEY is missing. AI strategy and report analysis will run in high-quality simulated mock analyst mode.");
}

// ----------------------------------------------------
// API ENDPOINTS
// ----------------------------------------------------

// API Health Check
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    hasApiKey: !!process.env.GEMINI_API_KEY,
    timestamp: new Date().toISOString()
  });
});

// Endpoint 1: Analyze strategy copy, graphics description for Nudity, Compliance or Legality risks inside Meta & Google Ads
app.post("/api/gemini/analyze-strategy", async (req, res) => {
  const { strategyText, niche, nicheDescription, stage } = req.body;

  if (!strategyText) {
    return res.status(400).json({ error: "strategyText é obrigatório para análise." });
  }

  const promptText = `
Você é o Diretor de Operações de Tráfego e Especialista de Compliance em Políticas de Anúncios (da Meta Ads e do Google Ads).
Sua missão é auditar meticulosamente a estratégia/copys/criativos enviados por um gestor de anúncios para o cliente deles.

DADOS DO CLIENTE:
- Nicho: ${niche || 'Não especificado'}
- Descrição do Nicho: ${nicheDescription || 'Não fornecida'}
- Fase do Projeto Atual: ${stage || 'Conversão'}

CONTEÚDO DA ESTRATÉGIA ATIVA / COPYS / DESCRIÇÃO DOS CRIATIVOS:
"""
${strategyText}
"""

POR FAVOR, FAÇA UMA AUDITORIA RIGOROSA BASEADA NAS DIRETRIZES DE POLÍTICAS DE PUBLICIDADE DA META E DO GOOGLE ADS.
Sua análise deve trazer os tópicos:

1. ⚠️ ANÁLISE DE COMPLIANCE & RISCO DE BANIMENTO (Meta / Google):
   - Avalie se há promessas irrealistas de ganho, promessa mágica de cura, marketing multinível implícito, armas, drogas, ou alegações de antes-e-depois que causam reprovações frequentes.
   - Avalie especificamente se há risco de alegação de "nudez", "conteúdo adulto" ou "sugestivo", analisando a descrição do vestuário, proposta estética ou linguajar.
   - Forneça uma classificação de risco agregada: "BAIXO", "MÉDIO" ou "ALTO".

2. 🚦 VEREDICTO DE APELAÇÃO (O que será barrado e por quê):
   - Detalhe pontos específicos que violam as regras da plataforma (ex: "Uso da palavra 'X' associada à promessa financeira direta", ou "Garantias absolutas de emagrecimento").

3. 🛠️ REFORMULAÇÃO SEGURA (Como mudar o criativo para evitar o bloqueio mantendo a conversão):
   - Re escreva alternativas ou dê orientações de como camuflar ou suavizar expressões de alto risco sem perder o poder de conversão comercial.

Formate a resposta ricamente em Markdown limpo, usando títulos claros e listas com marcadores elegantes.
`;

  if (ai) {
    try {
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: promptText,
        config: {
          systemInstruction: "Você é um especialista altamente gabaritado de Compliance de Tráfego Pago para Google Ads e Meta Ads. Responda em português do Brasil de maneira executiva e cirúrgica.",
        }
      });
      return res.json({ analysis: response.text });
    } catch (error: any) {
      console.error("Gemini strategy analysis error:", error);
      return res.status(500).json({ error: "Erro na chamada do Gemini API", details: error.message });
    }
  } else {
    // Elegant fallback simulation representing state-of-the-art policy compliance
    const isEroticNiche = strategyText.toLowerCase().includes("nude") || strategyText.toLowerCase().includes("sensual") || strategyText.toLowerCase().includes("sex") || strategyText.toLowerCase().includes("adult");
    const isPromiseNiche = strategyText.toLowerCase().includes("faturar") || strategyText.toLowerCase().includes("fique rico") || strategyText.toLowerCase().includes("garantido") || strategyText.toLowerCase().includes("cura") || strategyText.toLowerCase().includes("100% de certeza");
    
    let analysisFallback = `### 🦈 Auditoria Premium de Compliance (Modo Demonstrativo por Ausência de Chave API)

Parabéns por auditar sua campanha de tráfego pago para o nicho **${niche}**. Aqui está o relatório preliminar de segurança comercial:

#### ⚠️ ANÁLISE DE COMPLIANCE & RISCO DE BANIMENTO:
* **Classificação de Risco**: ${isEroticNiche || isPromiseNiche ? "ALTO RISCO" : "BAIXO/MÉDIO RISCO"}
* **Nudez/Conteúdo Adulto**: ${isEroticNiche ? "Alerta identificado! Palavras-chave sugestivas detectadas na copy. A Meta Ads possui robôs de rastreamento OCR de pele e textos que punem severamente apelos eróticos ou decotes profundos." : "Nenhum indício explícito de nudez ou conteúdo sugestivo encontrado."}
* **Políticas Adicionais**: ${isPromiseNiche ? "Detecção de promessas de ganho fácil ou milagres. Viola a política de Práticas Comerciais Inaceitáveis da Meta e Atividade Irrealista do Google Ads." : "Garantias dentro da zona cinza das diretrizes. Adequado para aprovação rápida."}

#### 🚦 VEREDICTO DE APELAÇÃO:
* **Ponto de Atenção**: O algoritmo da Meta foca em landing pages consistentes. Se prometer uma coisa no anúncio e a página for sensacionalista, a conta cai num banimento de 'Circunvenção de Sistemas'.
* **Ação Recomendada**: Evite direcionamento pessoal ("Você quer emagrecer?") e foque na marca ou no benefício genérico em terceira pessoa.

#### 🛠️ REFORMULAÇÃO SEGURA SUGERIDA:
* *Copy Original*: "Seu texto sugerido na auditoria possui alta probabilidade de bloqueio automático por robôs."
* *Alternativa Segura*: "Apresentamos o método estruturado baseado em estudos de caso reais para o segmento de ${niche}. Acesse o portfólio de aplicações."

*(Para habilitar o cérebro completo de IA jurídica de tráfego, adicione a chave GEMINI_API_KEY no painel de Secrets).*`;
    
    return res.json({ analysis: analysisFallback });
  }
});


// Endpoint 2: Analyze actual performance statistics vs core segment benchmarks
app.post("/api/gemini/analyze-report", async (req, res) => {
  const { clientName, niche, nicheCustomDescription, stage, metrics, benchmark } = req.body;

  if (!metrics) {
    return res.status(400).json({ error: "Dados métricos são requeridos para análise estatística." });
  }

  const promptText = `
Você é o Chief Performance Officer (CPO) da agência digital de elite SharkSales.
Sua responsabilidade é avaliar o desempenho das métricas de tráfego pago de um cliente e fornecer um plano de ação tático.

FICHA DO PROJETO COMERCIAL:
- Cliente: ${clientName}
- Segmento de Atuação: ${niche}
- Descrição de Produto/Serviço: ${nicheCustomDescription || 'Vendas ou geração de leads direta.'}
- Fase do Funil Atual: ${stage}

MÉTRICAS ATUAIS OBSERVADAS NA CAMPANHA:
- Investimento Total: R$ ${metrics.spend}
- Impressões: ${metrics.impressions}
- Cliques: ${metrics.clicks}
- CTR Atual: ${metrics.ctr?.toFixed(2)} %
- CPC Atual: R$ ${metrics.cpc?.toFixed(2)}
- Leads Captados: ${metrics.leads}
- Conversões/Clientes Novos: ${metrics.conversions}
- Receita Gerada: R$ ${metrics.revenue}
- CAC Observado: R$ ${metrics.cpa?.toFixed(2)}
- Taxa de Conversão da Página: ${metrics.conversionRate?.toFixed(2)} %
- ROAS Realizado: ${metrics.roas?.toFixed(2)}x

MÉTRICAS MÉDIAS DE REFERÊNCIA (BENCHMARK) PARA O NICHO ${niche}:
- CTR esperado: ${benchmark.avgCtr}%
- CPC esperado: R$ ${benchmark.avgCpc}
- ROAS esperado: ${benchmark.avgRoas}x
- Taxa de Conversão esperada: ${benchmark.avgConvRate}%
- Custo por Lead/Aquisição esperado: R$ ${benchmark.avgCpa}

FORNEÇA UMA DEVOLUTIVA ANALÍTICA E ESTATÍSTICA INCLUINDO:
1. 🧠 ANÁLISE COMPARATIVA DOS INDICADORES DE KPI:
   - Compare cada KPI da campanha com a média estatística do nicho.
   - Diagnostique onde está o gargalo principal (CTR baixo = problema no criativo/público? Conversão baixa = problema de oferta/copy de checkout ou velocidade da página? CAC alto = leilão inflacionado ou segmentação excessivamente nichada?).

2. 🚨 PONTOS DE ATENÇÃO DO PROJETO (Ações corretivas de urgência):
   - Alerte explicitamente se algum indicador-chave está abaixo do benchmark (exemplo: ROAS menor que ${benchmark.avgRoas}x ou CPC muito maior que R$ ${benchmark.avgCpc}).

3. 💵 OTIMIZAÇÃO DE DISTRIBUIÇÃO DE VERBA (Budget Allocation):
   - Sugira como remanejar o orçamento mensal com base na fase atual do projeto (${stage}).

4. 💡 INSIGHTS ESTRATÉGICOS E SUGESTÕES DE MELHORIAS NAS CAMPANHAS:
   - Apresente 3 ideias práticas de criativos e testes de público específicos para as dores do público-alvo reveladas pelo nicho (${nicheDescription || niche}).

Insira conclusões impactantes para inspirar o cliente a confiar nas tomadas de decisão. Formate em Markdown bem espaçado e arrojado.
`;

  if (ai) {
    try {
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: promptText,
        config: {
          systemInstruction: "Você é um analista matemático e tático de mídias de alta performance. Seu tom é focado em escala, lucratividade, clareza e autoridade técnica.",
        }
      });
      return res.json({ analysis: response.text });
    } catch (error: any) {
      console.error("Gemini report analysis error:", error);
      return res.status(500).json({ error: "Erro gerando insights com Gemini API", details: error.message });
    }
  } else {
    // Elegant statistical calculation logic when API Key is pending
    const ctrDiff = (metrics.ctr || 0) - benchmark.avgCtr;
    const cpcDiff = (metrics.cpc || 0) - benchmark.avgCpc;
    const roasDiff = (metrics.roas || 0) - benchmark.avgRoas;
    
    let diagnosis = "";
    if (ctrDiff < 0) {
      diagnosis += `* **Fadiga de Criativos (CTR abaixo da média):** O seu CTR está **${Math.abs(ctrDiff).toFixed(2)}% abaixo do benchmark**. Isso aponta saturação ou desinteresse do público. Recomenda-se urgência na produção de novos vídeos em formato UGC (User Generated Content).\n`;
    } else {
      diagnosis += `* **Excelente CTR (Atração Saudável):** Seu CTR de **${metrics.ctr?.toFixed(2)}%** supera o esperado do nicho. Excelente trabalho na etapa de atenção.\n`;
    }
    
    if (cpcDiff > 0) {
      diagnosis += `* **Custo por Clique Inflacionado:** Seu CPC está **R$ ${cpcDiff.toFixed(2)} acima da média**. Isso indica leilão muito concorrido na segmentação escolhida ou baixa classificação de qualidade do anúncio.\n`;
    }
    
    if (roasDiff < 0) {
      diagnosis += `* **ROAS sob Alerta:** Seu ROAS de **${metrics.roas?.toFixed(2)}x** está aquém dos **${benchmark.avgRoas}x** recomendados para máxima lucratividade do modelo de negócio.\n`;
    } else {
      diagnosis += `* **ROAS Excepcional:** Margens saudáveis atingidas no período de medição.\n`;
    }

    let mockResponse = `### 🦈 Diagnóstico Estatístico de Tráfego - Relatório Mensal/Semanal

Análise realizada para o nicho **${niche}** (fase de **${stage}**).

#### 📊 DIAGNÓSTICO DE COORTES COMPARATIVAS:
${diagnosis}

#### 🚨 PONTOS DE ATENÇÃO DETECTADOS COM MAIOR PRIORIDADE:
1. **Verificação de Funil**: Caso a conversão da página esteja abaixo de **${benchmark.avgConvRate}%**, revise a velocidade de carregamento no celular e se o botão do WhatsApp/Checkout está posicionado logo na primeira dobra.
2. **Alertas KPI Ativos**: ${metrics.spend > 0 && (metrics.roas || 0) < benchmark.avgRoas ? "🚨 ALERTA: Retorno sobre Investimento (ROAS) comprometido. Reduza verbas de públicos secundários e centralize no Retargeting imediato." : "✅ Indicadores dentro do índice saudável."}

#### 🛠️ SUGESTÕES E DIRETRIZES DE ESCALA:
- **Estruturação de Teste A/B de Públicos**: Aloque 20% do orçamento para segmentar públicos de interesse indireto para rejuvenescer o pixel.
- **Copywriting**: Utilize gatilhos mentais fortes de reciprocidade para o nicho educacional e autoridade científica regulada para saúde.

*(Ative o GEMINI_API_KEY no projeto para receber as recomendações em tempo real personalizadas para este cliente específico via Inteligência Artificial de Alta Performance).*`;

    return res.json({ analysis: mockResponse });
  }
});


// CRM Webhook Simulator for instant lead syncing
app.post("/api/crm-sync", (req, res) => {
  const { lead, settings } = req.body;
  console.log("Recebida requisição de sincronização com CRM Externo:", settings.activeCrm, lead);
  
  // Real response demonstrating compliance and output format
  return res.json({
    success: true,
    crmReferenced: settings.activeCrm,
    syncedAt: new Date().toISOString(),
    transactionId: "TX_" + Math.random().toString(36).substr(2, 9).toUpperCase(),
    message: `Lead ${lead.name} sincronizado de forma consistente com o ambiente ${settings.activeCrm?.toUpperCase()}!`
  });
});


// ----------------------------------------------------
// VITE OR STATIC FRONTEND ASSETS ROUTING (ORDER MATTERS)
// ----------------------------------------------------

async function start() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("Vite development middleware integrated successfully with Express.");
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
    console.log("Static production assets configured of SPA.");
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server starting smoothly on http://0.0.0.0:${PORT}`);
  });
}

start();

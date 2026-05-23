/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { Client, ProjectStage, NicheType } from "../types";
import { ShieldAlert, CheckCircle2, AlertOctagon, HelpCircle, Send, Sparkles, RefreshCw } from "lucide-react";

interface CampaignAnalyzerProps {
  clients: Client[];
}

export default function CampaignAnalyzer({ clients }: CampaignAnalyzerProps) {
  const [selectedClientId, setSelectedClientId] = useState<string>("custom");
  const [customNiche, setCustomNiche] = useState<NicheType>(NicheType.EDUCACIONAL);
  const [customDescription, setCustomDescription] = useState("");
  const [customStage, setCustomStage] = useState<ProjectStage>(ProjectStage.ATRACAO);

  const [strategyText, setStrategyText] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Auto populate niche descriptions if a client is selected
  const activeClient = clients.find(c => c.id === selectedClientId);

  const handleRunAudit = async () => {
    if (!strategyText.trim()) {
      setErrorMsg("Por favor, preencha o campo de texto da estratégia para prosseguir.");
      return;
    }

    setIsAnalyzing(true);
    setAnalysisResult(null);
    setErrorMsg(null);

    const payload = {
      strategyText,
      niche: activeClient ? activeClient.niche : customNiche,
      nicheDescription: activeClient ? activeClient.nicheCustomDescription : customDescription,
      stage: activeClient ? activeClient.stage : customStage
    };

    try {
      const resp = await fetch("/api/gemini/analyze-strategy", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (!resp.ok) {
        throw new Error("Falha no servidor ao processar análise.");
      }

      const data = await resp.json();
      setAnalysisResult(data.analysis);
    } catch (err: any) {
      console.error(err);
      setErrorMsg("Ocorreu um erro ao chamar a auditoria de IA. Certifique-se de que o servidor está compilado e rodando.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div id="strategy_analyzer_dock" className="space-y-6">
      
      {/* Intro Header */}
      <div className="bg-slate-900/60 border border-slate-900/80 p-6 rounded-xl shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4 select-none">
        <div className="space-y-1 text-left">
          <h2 className="text-xl font-black text-white flex items-center gap-2 font-display uppercase tracking-wider">
            <ShieldAlert className="w-5 h-5 text-amber-500 animate-pulse" /> Scanner Multidimensional Antiban IA
          </h2>
          <p className="text-xs text-slate-400">
            Submeta copys de anúncios, abordagens ou descrições estratégicas para rastreamento preventivo de rejeição vinculando seu perfil Google ativo (<span className="text-emerald-400 font-bold">lojadopih@gmail.com</span>).
          </p>
        </div>
        <div className="flex flex-col sm:flex-row items-end sm:items-center gap-2">
          <div className="flex items-center gap-1.5 px-2.5 py-1 bg-emerald-950/50 border border-emerald-500/20 rounded text-[10px] text-emerald-400 font-mono font-bold tracking-wider uppercase">
            <Sparkles className="w-3.5 h-3.5 text-emerald-400 animate-pulse" /> GOOGLE IA CONNECTED
          </div>
          <div className="flex items-center gap-1.5 px-3 py-1 bg-slate-950 border border-slate-800/80 rounded text-[10px] text-amber-400 font-mono font-bold tracking-wider uppercase">
            <CheckCircle2 className="w-3.5 h-3.5 text-amber-500" /> POLÍTICAS ATIVAS
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        
        {/* Left column: Setup parameters & Inputs */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-slate-900/60 border border-slate-900/80 p-5 rounded-xl space-y-4 shadow-xl">
            <h3 className="text-[10px] font-bold text-white uppercase font-mono tracking-wider border-b border-slate-850 pb-2.5">
              1. DADOS DE COMPLIANCE DO ANUNCIANTE
            </h3>

            {/* Select existing client or custom testing */}
            <div>
              <label className="block text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-1">
                Vincular a um Cliente Existente:
              </label>
              <select
                value={selectedClientId}
                onChange={(e) => setSelectedClientId(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 text-slate-200 text-xs rounded-lg px-2.5 py-2 focus:outline-none focus:border-cyan-500 font-mono"
              >
                <option value="custom">👤 Teste Avulso (Sem pasta vinculada)</option>
                {clients.map(c => (
                  <option key={c.id} value={c.id}>👤 {c.name} ({c.niche})</option>
                ))}
              </select>
            </div>

            {/* Custom fields if not linked */}
            {selectedClientId === "custom" && (
              <div className="space-y-3 pt-2 border-t border-slate-800/60">
                <div>
                  <label className="block text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-1">
                    Nicho para teste:
                  </label>
                  <select
                    value={customNiche}
                    onChange={(e) => setCustomNiche(e.target.value as NicheType)}
                    className="w-full bg-slate-950 border border-slate-800 text-slate-200 text-xs rounded-lg px-2.5 py-2 font-mono focus:outline-none focus:border-cyan-500"
                  >
                    {Object.values(NicheType).map(n => (
                      <option key={n} value={n}>{n}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-1">
                    Descrição do nicho / produto:
                  </label>
                  <textarea
                    rows={2}
                    placeholder="Descreva as dores que este produto atende..."
                    value={customDescription}
                    onChange={(e) => setCustomDescription(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 text-slate-200 text-xs rounded-lg px-3 py-2 focus:outline-none focus:border-cyan-500"
                  />
                </div>
              </div>
            )}

            {activeClient && (
              <div className="bg-slate-950 p-3 rounded border border-slate-850 text-xs">
                <p className="text-[10px] text-slate-500 font-mono text-cyan-400 uppercase">Pasta de Destino Selecionada ✅</p>
                <p className="font-bold text-slate-200 mt-1">{activeClient.name}</p>
                <p className="text-slate-400 text-[11px] leading-relaxed mt-1">
                  <strong>Segmento:</strong> {activeClient.niche} <br />
                  <strong>Jornada do Cliente:</strong> {activeClient.stage}
                </p>
              </div>
            )}
          </div>

          <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl space-y-3 shadow-xl">
            <h3 className="text-xs font-bold text-white uppercase font-mono tracking-wider">
              2. Formulário de Inteligência de Anúncios
            </h3>
            
            <div>
              <label className="block text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-1">
                Estratégia, Copy ou Roteiro do Vídeo:
              </label>
              <textarea
                rows={6}
                required
                placeholder="Insira as copys ou roteiros de ofertas. Cole ganchos de criativos de alta promessa. Ex: 'Ganhe R$ 5.000 em 3 dias com nosso novo robô garantido! Vídeo mostra decote profundo da apresentadora e prints de extratos bancários.'"
                value={strategyText}
                onChange={(e) => setStrategyText(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 text-slate-200 text-xs rounded-lg px-3 py-2.5 focus:outline-none focus:border-cyan-500 font-mono placeholder:text-slate-600"
              />
            </div>

            <button
              onClick={handleRunAudit}
              disabled={isAnalyzing || !strategyText.trim()}
              className="w-full py-2.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs font-mono uppercase transition-colors shadow-lg shadow-cyan-500/15 flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isAnalyzing ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Auditando Campanhas por IA...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Rodar Auditoria Antiban IA</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Right column: Results outputs */}
        <div className="lg:col-span-3">
          <div className="bg-slate-900 border border-slate-800 p-6 rounded-xl shadow-xl h-full flex flex-col justify-between min-h-[450px]">
            <div>
              <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
                <h3 className="text-xs font-bold text-white uppercase font-mono tracking-wider flex items-center gap-1.5">
                  <AlertOctagon className="w-4 h-4 text-cyan-400" /> Relatório Detalhado de Blindagem de Conta
                </h3>
                <span className="text-[10px] text-slate-500 font-mono">
                  {analysisResult ? 'Análise Concluída' : 'Aguardando Entrada'}
                </span>
              </div>

              {errorMsg && (
                <div className="p-3 bg-rose-950/30 border border-rose-900/50 rounded-lg text-rose-300 text-xs leading-relaxed">
                  ⚠️ {errorMsg}
                </div>
              )}

              {isAnalyzing && (
                <div className="flex flex-col items-center justify-center py-20 text-center space-y-3">
                  <div className="relative">
                    <div className="w-12 h-12 rounded-full border-4 border-slate-800 border-t-cyan-500 animate-spin"></div>
                    <ShieldAlert className="w-5 h-5 text-amber-500 absolute top-3.5 left-3.5" />
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs text-slate-300 font-mono uppercase tracking-wider font-bold">Auditor Virtual SharkSales</p>
                    <p className="text-[11px] text-slate-500">Varrendo cópias contra políticas Meta v42 e Diretrizes de Alegações do Google...</p>
                  </div>
                </div>
              )}

              {!isAnalyzing && !analysisResult && !errorMsg && (
                <div className="flex flex-col items-center justify-center py-24 text-center border border-dashed border-slate-800 rounded-lg p-3">
                  <HelpCircle className="w-10 h-10 text-slate-700 mb-2" />
                  <p className="text-xs text-slate-300 font-bold uppercase tracking-wider font-mono">Pronto para Análise</p>
                  <p className="text-[11px] text-slate-500 mt-1 max-w-sm">
                    Cole suas copys, descrições visuais ou argumentos de criativos à esquerda e clique em "Rodar Auditoria" para receber as sugestões táticas e classificação de perigo contra bloqueios.
                  </p>
                </div>
              )}

              {analysisResult && (
                <div className="prose prose-invert max-w-none text-xs text-slate-300 space-y-3 max-h-[450px] overflow-y-auto pr-2">
                  {analysisResult.split('\n').map((line, i) => {
                    const cleanLine = line.trim();
                    if (cleanLine.startsWith('###')) {
                      return <h4 key={i} className="text-sm font-bold text-white mt-4 first:mt-0 font-sans border-b border-slate-800 pb-1">{cleanLine.replace('###', '')}</h4>;
                    }
                    if (cleanLine.startsWith('####')) {
                      return <h5 key={i} className="text-xs font-bold text-cyan-400 mt-3 first:mt-0 font-mono uppercase">{cleanLine.replace('####', '')}</h5>;
                    }
                    if (cleanLine.startsWith('*')) {
                      return <li key={i} className="ml-4 list-disc text-slate-300 leading-relaxed mt-1" dangerouslySetInnerHTML={{ __html: cleanLine.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>').replace(/^\*\s*/, '') }}></li>;
                    }
                    return <p key={i} className="leading-relaxed text-slate-400" dangerouslySetInnerHTML={{ __html: line.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') }}></p>;
                  })}
                </div>
              )}
            </div>

            <div className="border-t border-slate-800 pt-4 mt-6 text-[10px] text-slate-500 flex items-center justify-between">
              <span>* Baseado em diretrizes reais atualizadas para Meta Ads e Google Ads.</span>
              <span>v1.2.0</span>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}

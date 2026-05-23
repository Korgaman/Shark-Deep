/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { CrmIntegrationSettings, CrmLeadPayload, NicheType } from "../types";
import { Link2, Unlink, Settings, Send, CheckCircle, RefreshCw, Layers, Copy, Terminal } from "lucide-react";

export default function CrmIntegration() {
  const [settings, setSettings] = useState<CrmIntegrationSettings>({
    activeCrm: 'webhook',
    apiKey: "shk_live_a89bc348de7ef61a0928a3f8901",
    webhookUrl: "https://api.sharksales.com.br/v1/webhooks/traffic-receiver",
    syncWithSales: true,
    status: 'connected'
  });

  const [testLead, setTestLead] = useState<CrmLeadPayload>({
    name: "Carlos Eduardo da Silva",
    email: "carlos.silva@parceiro.com.br",
    phone: "11988887766",
    clientName: "Nordic Wear - Moda Minimalista",
    segment: "E-commerce",
    stage: "Conversão",
    conversionValue: 489.90,
    kpiAlert: "Nenhum"
  });

  const [isSyncing, setIsSyncing] = useState(false);
  const [syncLogs, setSyncLogs] = useState<{ time: string; msg: string; type: 'success' | 'info' | 'warn' }[]>([
    { time: "18:40:02", msg: "Ambiente CRM inicializado em modo escuta ativa.", type: 'info' }
  ]);

  const handleCreateWebhookTest = async () => {
    setIsSyncing(true);
    setSyncLogs(prev => [...prev, { time: new Date().toLocaleTimeString(), msg: `Disparando gatilho de lead para ${settings.activeCrm}...`, type: 'info' }]);

    try {
      const resp = await fetch("/api/crm-sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lead: testLead, settings })
      });

      if (!resp.ok) throw new Error("Erro na integração.");
      const data = await resp.json();

      setSyncLogs(prev => [
        ...prev,
        { time: new Date().toLocaleTimeString(), msg: `ID de Transação: ${data.transactionId} registrado.`, type: 'success' },
        { time: new Date().toLocaleTimeString(), msg: data.message, type: 'success' }
      ]);
    } catch {
      setSyncLogs(prev => [...prev, { time: new Date().toLocaleTimeString(), msg: "Falha de conexão com a máquina receptora externa do CRM.", type: 'warn' }]);
    } finally {
      setIsSyncing(false);
    }
  };

  const codeSnippet = `// Integração via API de Tráfego Pago - Exemplo em TypeScript / Node.js
import axios from 'axios';

async function sendTrafficReportToCRM(reportData: any) {
  const apiEndpoint = '${settings.webhookUrl || 'https://api.seucrm.com/v1/leads'}';
  const credentials = '${settings.apiKey || 'YOUR_API_KEY'}';

  try {
    const response = await axios.post(apiEndpoint, {
      source: "SharkSales_Traffic_Portal",
      client: reportData.clientName,
      niche: reportData.niche,
      metrics: {
        spend: reportData.spend,
        clicks: reportData.clicks,
        ctr: reportData.ctr,
        roas: reportData.roas
      },
      kpiAlerts: reportData.alerts || []
    }, {
      headers: {
        'Authorization': \`Bearer \${credentials}\`,
        'Content-Type': 'application/json'
      }
    });

    console.log("Sincronização concluída com sucesso:", response.data.id);
  } catch (error) {
    console.error("Erro ao transmitir indicadores para o CRM:", error);
  }
}`;

  return (
    <div id="crm_dock" className="space-y-6">
      
      {/* Intro Header */}
      <div className="bg-slate-900 border border-slate-800 p-6 rounded-xl shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-xl font-bold text-white flex items-center gap-2 font-mono uppercase tracking-wider">
            <Link2 className="w-5 h-5 text-cyan-400" /> Sincronização Inteligente via API & CRM
          </h2>
          <p className="text-xs text-slate-400">
            Conecte suas contas de tráfego de forma automatizada ao RD Station, HubSpot, ActiveCampaign ou dispare webhooks em tempo real JSON.
          </p>
        </div>
        <div className="flex items-center gap-1.5 px-3 py-1 bg-cyan-950/40 border border-cyan-900/40 rounded text-xs text-cyan-400 font-mono">
          <Layers className="w-3.5 h-3.5 text-cyan-400" /> APIs Prontas para Escala
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        
        {/* Left Column: Settings Panel */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl space-y-4 shadow-xl">
            <h3 className="text-xs font-bold text-white uppercase font-mono tracking-wider border-b border-slate-800 pb-2.5 flex items-center gap-1.5">
              <Settings className="w-4 h-4 text-cyan-400" /> Ajustes de Conexão CRM
            </h3>

            {/* Platform select */}
            <div>
              <label className="block text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-1">
                Plataforma de CRM Destino:
              </label>
              <select
                value={settings.activeCrm}
                onChange={(e) => setSettings({ ...settings, activeCrm: e.target.value as any })}
                className="w-full bg-slate-950 border border-slate-800 text-slate-200 text-xs rounded-lg px-2.5 py-2 focus:outline-none focus:border-cyan-500 font-mono"
              >
                <option value="rdstation">🎯 RD Station Marketing</option>
                <option value="hubspot">🧡 HubSpot CRM</option>
                <option value="activecampaign">✉️ ActiveCampaign Studio</option>
                <option value="webhook">🔌 Webhook Genérico (JSON)</option>
                <option value="none">❌ Desativar Integração Externa</option>
              </select>
            </div>

            {settings.activeCrm !== 'none' && (
              <div className="space-y-3 pt-2">
                <div>
                  <label className="block text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-1">
                    API Key Interna / Token Bearer:
                  </label>
                  <input
                    type="password"
                    value={settings.apiKey}
                    onChange={(e) => setSettings({ ...settings, apiKey: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 text-slate-200 text-xs rounded-lg px-3 py-2 focus:outline-none focus:border-cyan-500 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-1">
                    Mapeamento Webhook URL de Entrada:
                  </label>
                  <input
                    type="url"
                    value={settings.webhookUrl}
                    onChange={(e) => setSettings({ ...settings, webhookUrl: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 text-slate-200 text-xs rounded-lg px-3 py-2 focus:outline-none focus:border-cyan-500 font-mono"
                  />
                </div>

                <div className="flex items-center gap-2 pt-2">
                  <input
                    id="sync_sales_checker"
                    type="checkbox"
                    checked={settings.syncWithSales}
                    onChange={(e) => setSettings({ ...settings, syncWithSales: e.target.checked })}
                    className="rounded border-slate-800 text-cyan-500 focus:ring-cyan-500 bg-slate-950"
                  />
                  <label htmlFor="sync_sales_checker" className="text-xs text-slate-400 cursor-pointer">
                    Sincronizar avisos de KPIs críticos no CRM
                  </label>
                </div>
              </div>
            )}
          </div>

          <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl space-y-3 shadow-xl">
            <h3 className="text-xs font-bold text-white uppercase font-mono tracking-wider flex items-center justify-between">
              <span>Disparador de Leads (Simulador)</span>
              <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
            </h3>
            
            <div className="space-y-2.5 text-xs text-slate-300">
              <div>
                <label className="block text-[10px] uppercase font-mono text-slate-500">Nome do Lead:</label>
                <input
                  type="text"
                  value={testLead.name}
                  onChange={(e) => setTestLead({ ...testLead, name: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-1 text-slate-300"
                />
              </div>

              <div>
                <label className="block text-[10px] uppercase font-mono text-slate-500">E-mail do Lead:</label>
                <input
                  type="email"
                  value={testLead.email}
                  onChange={(e) => setTestLead({ ...testLead, email: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-1 text-slate-300"
                />
              </div>

              <div className="grid grid-cols-2 gap-1.5 ">
                <div>
                  <label className="block text-[10px] uppercase font-mono text-slate-500">Valor de Venda (R$):</label>
                  <input
                    type="number"
                    value={testLead.conversionValue}
                    onChange={(e) => setTestLead({ ...testLead, conversionValue: Number(e.target.value) })}
                    className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-1 text-slate-300"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase font-mono text-slate-500">Alerta de KPI:</label>
                  <select
                    value={testLead.kpiAlert}
                    onChange={(e) => setTestLead({ ...testLead, kpiAlert: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded px-1.5 py-1 text-slate-300"
                  >
                    <option value="Nenhum">Nenhum</option>
                    <option value="ROAS_Baixo">ROAS Abaixo do Esperado</option>
                    <option value="CPC_Alto">CPC Acima do Limite</option>
                  </select>
                </div>
              </div>

              <button
                onClick={handleCreateWebhookTest}
                disabled={isSyncing || settings.activeCrm === 'none'}
                className="mt-2 w-full py-2 rounded bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold uppercase text-[11px] font-mono transition-colors flex items-center justify-center gap-1 shrink-0 cursor-pointer disabled:opacity-50"
              >
                {isSyncing ? (
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Send className="w-3.5 h-3.5" />
                )}
                Sincronizar Lead via API
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: API Code & Real-Time Sync Terminal logs */}
        <div className="lg:col-span-3 space-y-4">
          
          {/* Realtime API logs */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-xl">
            <div className="p-3 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
              <span className="text-xs font-bold text-white uppercase font-mono tracking-wider flex items-center gap-1.5">
                <Terminal className="w-3.5 h-3.5 text-cyan-400" /> Console de Transmissão de Métricas
              </span>
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            </div>
            
            <div className="p-4 bg-slate-950 font-mono text-[11px] space-y-1 h-32 overflow-y-auto max-h-32 text-slate-400">
              {syncLogs.map((log, idx) => (
                <div key={idx} className="flex items-start gap-1">
                  <span className="text-slate-600">[{log.time}]</span>
                  <span className={
                    log.type === 'success' ? 'text-emerald-400' :
                    log.type === 'warn' ? 'text-rose-400' : 'text-slate-300'
                  }>
                    {log.msg}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Code documentation snippet */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-3 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <h3 className="text-xs font-bold text-white uppercase font-mono tracking-wider">
                Documentação de Endpoint Direto da API
              </h3>
              <button 
                onClick={() => {
                  navigator.clipboard.writeText(codeSnippet);
                  alert("Código TypeScript copiado para a área de transferência!");
                }}
                className="text-[10px] text-cyan-400 hover:text-cyan-300 font-mono flex items-center gap-1"
                title="Copiar código"
              >
                <Copy className="w-3 h-3" /> Copiar Código
              </button>
            </div>

            <p className="text-xs text-slate-400">
              Use estes métodos para fazer chamadas diretas a partir do seu CRM ou landing page para alimentar de forma contínua o banco e gerar alertas automáticos.
            </p>

            <pre className="bg-slate-950 p-4 rounded-lg overflow-x-auto text-[10px] font-mono text-emerald-400/90 leading-relaxed max-h-56">
              <code>{codeSnippet}</code>
            </pre>
          </div>

        </div>

      </div>

    </div>
  );
}

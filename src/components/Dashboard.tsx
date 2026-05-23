/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from "react";
import { Client, Report, NICHE_BENCHMARKS, NicheType } from "../types";
import { 
  TrendingUp, 
  DollarSign, 
  MousePointer, 
  Eye, 
  Target, 
  AlertTriangle, 
  Wifi, 
  WifiOff, 
  User, 
  Layers, 
  ArrowUpRight, 
  Calendar,
  Sparkles,
  BarChart2
} from "lucide-react";
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar,
  Legend
} from "recharts";

interface DashboardProps {
  clients: Client[];
  role: 'admin' | 'analyst' | 'client';
  setRole: (role: 'admin' | 'analyst' | 'client') => void;
  isOffline: boolean;
  setIsOffline: (offline: boolean) => void;
  onSelectClient: (clientId: string) => void;
}

export default function Dashboard({ 
  clients, 
  role, 
  setRole, 
  isOffline, 
  setIsOffline,
  onSelectClient
}: DashboardProps) {
  const [selectedClientFilter, setSelectedClientFilter] = useState<string>("all");
  const [chartMetric, setChartMetric] = useState<'spend' | 'revenue' | 'roas' | 'ctr' | 'cpc'>('revenue');

  // Filter clients/reports
  const filteredClients = useMemo(() => {
    if (selectedClientFilter === "all") return clients;
    return clients.filter(c => c.id === selectedClientFilter);
  }, [clients, selectedClientFilter]);

  // Consolidate report metrics for stats
  const stats = useMemo(() => {
    let totalSpend = 0;
    let totalRevenue = 0;
    let totalImpressions = 0;
    let totalClicks = 0;
    let totalLeads = 0;
    let totalConversions = 0;

    filteredClients.forEach(client => {
      client.reports.forEach(report => {
        totalSpend += report.metrics.spend;
        totalRevenue += report.metrics.revenue;
        totalImpressions += report.metrics.impressions;
        totalClicks += report.metrics.clicks;
        totalLeads += report.metrics.leads;
        totalConversions += report.metrics.conversions;
      });
    });

    const ctr = totalImpressions > 0 ? (totalClicks / totalImpressions) * 100 : 0;
    const cpc = totalClicks > 0 ? totalSpend / totalClicks : 0;
    const roas = totalSpend > 0 ? totalRevenue / totalSpend : 0;
    const cpa = totalConversions > 0 ? totalSpend / totalConversions : (totalLeads > 0 ? totalSpend / totalLeads : 0);

    return {
      totalSpend,
      totalRevenue,
      totalImpressions,
      totalClicks,
      totalLeads,
      totalConversions,
      ctr,
      cpc,
      roas,
      cpa
    };
  }, [filteredClients]);

  // Prepare chart timeline data
  const chartData = useMemo(() => {
    // Gather all reports, sort by end date
    const allReportsWithDates: { date: string; clientName: string; spend: number; revenue: number; roas: number; ctr: number; cpc: number }[] = [];
    
    filteredClients.forEach(client => {
      client.reports.forEach(report => {
        allReportsWithDates.push({
          date: report.endDate,
          clientName: client.name,
          spend: report.metrics.spend,
          revenue: report.metrics.revenue,
          roas: report.metrics.roas || 0,
          ctr: report.metrics.ctr || 0,
          cpc: report.metrics.cpc || 0
        });
      });
    });

    // Sort chronologically
    return allReportsWithDates.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  }, [filteredClients]);

  // KPI Auto-Alert Engine: compares reports against corresponding niche standards
  const kpiAlerts = useMemo(() => {
    const alerts: { clientName: string; clientId: string; metricName: string; value: number; limit: number; diffPercent: number; type: 'danger' | 'warning' }[] = [];

    clients.forEach(client => {
      const benchmark = NICHE_BENCHMARKS[client.niche];
      if (!benchmark) return;

      // Check current metrics in the latest report, if any
      const latestReport = client.reports.length > 0
        ? [...client.reports].sort((a, b) => new Date(b.endDate).getTime() - new Date(a.endDate).getTime())[0]
        : null;

      if (!latestReport || !latestReport.metrics) return;

      const { ctr, cpc, roas } = latestReport.metrics;

      // 1. ROAS test
      if (roas !== undefined && roas < benchmark.avgRoas) {
        const diffPercent = ((benchmark.avgRoas - roas) / benchmark.avgRoas) * 100;
        alerts.push({
          clientName: client.name,
          clientId: client.id,
          metricName: "ROAS",
          value: roas,
          limit: benchmark.avgRoas,
          diffPercent,
          type: diffPercent > 25 ? 'danger' : 'warning'
        });
      }

      // 2. CPC test
      if (cpc !== undefined && cpc > benchmark.avgCpc) {
        const diffPercent = ((cpc - benchmark.avgCpc) / benchmark.avgCpc) * 100;
        alerts.push({
          clientName: client.name,
          clientId: client.id,
          metricName: "Custo por Clique (CPC)",
          value: cpc,
          limit: benchmark.avgCpc,
          diffPercent,
          type: diffPercent > 20 ? 'danger' : 'warning'
        });
      }

      // 3. CTR test
      if (ctr !== undefined && ctr < benchmark.avgCtr) {
        const diffPercent = ((benchmark.avgCtr - ctr) / benchmark.avgCtr) * 100;
        alerts.push({
          clientName: client.name,
          clientId: client.id,
          metricName: "CTR (Taxa de Cliques)",
          value: ctr,
          limit: benchmark.avgCtr,
          diffPercent,
          type: diffPercent > 15 ? 'danger' : 'warning'
        });
      }
    });

    return alerts;
  }, [clients]);

  return (
    <div id="dashboard_hq" className="space-y-6 relative">
      
      {/* Upper Meta-Controls Grid */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-950 border border-slate-900 p-4 rounded-xl shadow-2xl relative select-none">
        <div className="flex flex-wrap items-center gap-3">
          <label className="text-[10px] text-slate-500 font-mono flex items-center gap-1.5 uppercase font-bold tracking-wider">
            <User className="w-3.5 h-3.5 text-cyan-400" /> PERFIL DE ACESSO:
          </label>
          <div className="inline-flex rounded-lg shadow-sm bg-slate-900 border border-slate-800 p-0.5">
            <button
              onClick={() => setRole('admin')}
              className={`px-3 py-1 text-[10px] font-mono uppercase tracking-wider rounded font-bold transition-all cursor-pointer ${role === 'admin' ? 'bg-cyan-500 text-slate-950 font-black' : 'text-slate-400 hover:text-slate-200'}`}
            >
              COMERCIAL
            </button>
            <button
              onClick={() => setRole('analyst')}
              className={`px-3 py-1 text-[10px] font-mono uppercase tracking-wider rounded font-bold transition-all cursor-pointer ${role === 'analyst' ? 'bg-cyan-500 text-slate-950 font-black' : 'text-slate-400 hover:text-slate-200'}`}
            >
              ANALISTA
            </button>
            <button
              onClick={() => setRole('client')}
              className={`px-3 py-1 text-[10px] font-mono uppercase tracking-wider rounded font-bold transition-all cursor-pointer ${role === 'client' ? 'bg-cyan-500 text-slate-950 font-black' : 'text-slate-400 hover:text-slate-200'}`}
            >
              ESPECTADOR
            </button>
          </div>
        </div>

        {/* Offline Toggle Simulator */}
        <div className="flex items-center gap-4 self-end md:self-auto">
          <button
            onClick={() => setIsOffline(!isOffline)}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-lg border font-mono text-[9px] uppercase tracking-wider font-bold transition-all cursor-pointer ${
              isOffline 
                ? 'bg-rose-950/20 text-rose-400 border-rose-800' 
                : 'bg-slate-900 text-slate-300 border-slate-800 hover:border-slate-700'
            }`}
            title="Clique para alternar o modo de rede simulação local"
          >
            {isOffline ? (
              <>
                <WifiOff className="w-3.5 h-3.5 text-rose-400 animate-pulse" />
                <span>OFFLINE LOCALSTATE</span>
              </>
            ) : (
              <>
                <Wifi className="w-3.5 h-3.5 text-emerald-400" />
                <span>ON-GRID SYNCHRONIZED</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Main KPI Ribbons */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Investimento */}
        <div className="bg-slate-900/60 border border-slate-900/80 p-5 rounded-xl flex items-center justify-between group hover:border-cyan-500/30 transition-all shadow-md select-none">
          <div className="space-y-1">
            <p className="text-[10px] text-slate-500 font-mono uppercase tracking-wider font-bold">Investimento Total</p>
            <h3 className="text-xl md:text-2xl font-black font-display text-white">
              {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(stats.totalSpend)}
            </h3>
            <span className="text-[9px] text-slate-600 block font-mono">SOMATÓRIA DE TODAS AS CONTAS</span>
          </div>
          <div className="w-9 h-9 rounded bg-slate-950/50 flex items-center justify-center text-slate-400 border border-slate-800 group-hover:border-slate-700 transition-colors">
            <DollarSign className="w-4 h-4 text-cyan-400" />
          </div>
        </div>

        {/* Faturamento */}
        <div className="bg-slate-900/60 border border-slate-900/80 p-5 rounded-xl flex items-center justify-between group hover:border-cyan-500/30 transition-all shadow-md select-none">
          <div className="space-y-1">
            <p className="text-[10px] text-slate-500 font-mono uppercase tracking-wider font-bold">Receita Gerada</p>
            <h3 className="text-xl md:text-2xl font-black font-display text-white">
              {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(stats.totalRevenue)}
            </h3>
            <span className="text-[9px] text-emerald-400 font-mono flex items-center gap-1">
              <TrendingUp className="w-3 h-3 text-emerald-400" /> RETORNO CONVERTIDO
            </span>
          </div>
          <div className="w-9 h-9 rounded bg-slate-950/50 flex items-center justify-center text-slate-400 border border-slate-800 group-hover:border-slate-700 transition-colors">
            <ArrowUpRight className="w-4 h-4 text-emerald-400" />
          </div>
        </div>

        {/* ROAS GERAL */}
        <div className="bg-slate-900/60 border border-slate-900/80 p-5 rounded-xl flex items-center justify-between group hover:border-cyan-500/30 transition-all shadow-md select-none">
          <div className="space-y-1">
            <p className="text-[10px] text-slate-500 font-mono uppercase tracking-wider font-bold">ROAS Médio</p>
            <h3 className="text-xl md:text-2xl font-black font-display text-cyan-400 group-hover:text-cyan-300 transition-colors">
              {stats.roas.toFixed(2)}x
            </h3>
            <span className="text-[9px] text-slate-600 block font-mono">RETORNO SOBRE O INVESTIMENTO</span>
          </div>
          <div className="w-9 h-9 rounded bg-slate-950/50 flex items-center justify-center text-slate-400 border border-slate-800 group-hover:border-slate-700 transition-colors">
            <Target className="w-4 h-4 text-cyan-400" />
          </div>
        </div>

        {/* Custo Por Clique */}
        <div className="bg-slate-900/60 border border-slate-900/80 p-5 rounded-xl flex items-center justify-between group hover:border-cyan-500/30 transition-all shadow-md select-none">
          <div className="space-y-1">
            <p className="text-[10px] text-slate-500 font-mono uppercase tracking-wider font-bold">Taxa de Cliques & CPC</p>
            <h3 className="text-xl md:text-2xl font-black font-display text-white">
              {stats.ctr.toFixed(2)}% <span className="text-slate-500 text-xs font-normal">({new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(stats.cpc)})</span>
            </h3>
            <span className="text-[9px] text-slate-600 block font-mono">MÉDIAS PONDERADAS DE TRAFEGO</span>
          </div>
          <div className="w-9 h-9 rounded bg-slate-950/50 flex items-center justify-center text-slate-400 border border-slate-800 group-hover:border-slate-700 transition-colors">
            <MousePointer className="w-4 h-4 text-amber-500" />
          </div>
        </div>
      </div>

      {/* Main Two-Column Control Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-start">
        
        {/* Left Aspect: Analytics & Curvatures of Scale */}
        <div className="xl:col-span-2 space-y-6">
          {/* Recharts Trend Panel */}
          <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl shadow-xl flex flex-col justify-between min-h-[460px]">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
              <div className="min-w-0">
                <h3 className="text-sm font-bold text-white uppercase font-mono tracking-wider flex items-center gap-1.5 whitespace-nowrap">
                  <BarChart2 className="w-4 h-4 text-cyan-400 shrink-0" /> Curva de Evolução & Desempenho
                </h3>
                <p className="text-[11px] text-slate-400 whitespace-nowrap">Dados consolidados extraídos dos reports aprovados</p>
              </div>

              <div className="flex items-center gap-1.5 self-start sm:self-auto shrink-0">
                <select
                  value={selectedClientFilter}
                  onChange={(e) => setSelectedClientFilter(e.target.value)}
                  className="bg-slate-950 border border-slate-800 text-[10px] text-slate-300 rounded px-2 py-1 focus:outline-none focus:border-cyan-500 font-mono w-[110px] sm:w-[130px] truncate"
                >
                  <option value="all">📁 Todos</option>
                  {clients.map(c => (
                    <option key={c.id} value={c.id}>👤 {c.name}</option>
                  ))}
                </select>

                <select
                  value={chartMetric}
                  onChange={(e) => setChartMetric(e.target.value as any)}
                  className="bg-slate-950 border border-slate-800 text-[10px] text-slate-300 rounded px-2 py-1 focus:outline-none focus:border-cyan-505 font-mono w-[115px] sm:w-[130px]"
                >
                  <option value="revenue">💵 Receita</option>
                  <option value="spend">📉 Verba</option>
                  <option value="roas">🎯 ROAS</option>
                  <option value="ctr">🖱️ CTR</option>
                  <option value="cpc">💸 CPC</option>
                </select>
              </div>
            </div>

            <div className="h-80 mt-2">
              {chartData.length === 0 ? (
                <div className="w-full h-full flex items-center justify-center text-slate-500 text-sm border border-dashed border-slate-800 rounded font-mono">
                  Sem relatórios suficientes no período para projetar a curva de métricas.
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis 
                      dataKey="date" 
                      stroke="#64748b" 
                      fontSize={10} 
                      fontFamily="monospace"
                      tickFormatter={(val) => {
                        try {
                          const d = new Date(val);
                          return `${d.getDate()}/${d.getMonth()+1}`;
                        } catch {
                          return val;
                        }
                      }} 
                    />
                    <YAxis stroke="#64748b" fontSize={10} fontFamily="monospace" />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#020617', borderColor: '#1e293b', borderRadius: '8px' }}
                      labelStyle={{ color: '#94a3b8', fontSize: '11px', fontFamily: 'monospace' }}
                      itemStyle={{ fontSize: '12px' }}
                      formatter={(value: any, name: string) => {
                        if (name === "spend" || name === "revenue" || name === "cpc") {
                          return [`R$ ${Number(value).toFixed(2)}`, name.toUpperCase()];
                        }
                        if (name === "ctr") return [`${Number(value).toFixed(2)}%`, "CTR"];
                        if (name === "roas") return [`${Number(value).toFixed(2)}x`, "ROAS"];
                        return [value, name];
                      }}
                    />
                    <Line 
                      type="monotone" 
                      dataKey={chartMetric} 
                      stroke="#14b8a6" 
                      strokeWidth={2.5} 
                      dot={{ r: 4 }} 
                      activeDot={{ r: 6 }} 
                      shadow="0 0 10px rgba(20, 184, 166, 0.5)"
                    />
                  </LineChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>
        </div>

        {/* Right Aspect: Monitoring, Diagnostics & Market Benchmarks */}
        <div className="space-y-6">
          
          {/* KPI Auto-Alert Section */}
          <div className="bg-slate-900 border border-slate-805 rounded-xl overflow-hidden shadow-xl">
            <div className="p-4 bg-slate-950 border-b border-slate-800 flex items-center justify-between select-none">
              <div className="flex items-center gap-2 text-left">
                <AlertTriangle className="w-4 h-4 text-amber-500" />
                <div>
                  <h3 className="text-xs font-bold text-white uppercase font-mono tracking-wider">
                    Compliance & Alertas KPI IA
                  </h3>
                  <span className="text-[9px] text-emerald-400 font-mono block">Google Connected: lojadopih@gmail.com</span>
                </div>
              </div>
              <span className="px-2 py-0.5 rounded text-[9px] bg-slate-800 text-slate-400 font-mono font-bold">
                {kpiAlerts.length} ALERTAS
              </span>
            </div>
            
            <div className="p-4">
              {kpiAlerts.length === 0 ? (
                <div className="text-center py-8 text-slate-500 text-xs font-mono">
                  ✨ Estabilidade máxima garantida. Todas as contas seguem conformidade pré-aprovada.
                </div>
              ) : (
                <div className="space-y-3 max-h-[280px] overflow-y-auto pr-1">
                  {kpiAlerts.map((alert, i) => (
                    <div 
                      key={i} 
                      className={`p-3 rounded-lg border flex flex-col justify-between transition-all hover:border-slate-700 ${
                        alert.type === 'danger'
                          ? 'bg-rose-950/10 border-rose-900/30 text-rose-200'
                          : 'bg-amber-950/10 border-amber-900/30 text-amber-200'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-1.5 mb-1 select-none">
                          <span className="text-xs font-bold text-white truncate max-w-[140px]">
                            {alert.clientName}
                          </span>
                          <span className={`text-[8px] uppercase px-1.5 py-0.2 rounded font-mono font-bold ${
                            alert.type === 'danger' ? 'bg-rose-900/60 text-white' : 'bg-amber-900/60 text-white'
                          }`}>
                            {alert.type === 'danger' ? 'Crítico' : 'Desvio'}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-400">
                          Métrica <strong className="text-slate-200 font-mono">{alert.metricName}</strong> abaixo do padrão.
                        </p>
                      </div>

                      <div className="mt-2.5 pt-2.5 border-t border-slate-900/60 flex items-center justify-between text-[11px] select-none">
                        <div>
                          <p className="text-[9px] text-slate-500 font-mono">Atual</p>
                          <p className="font-bold text-white font-mono">{alert.metricName.includes("CPC") ? `R$ ${alert.value.toFixed(2)}` : `${alert.value.toFixed(2)}${alert.metricName.includes("ROAS") ? 'x' : '%'}`}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-[9px] text-slate-500 font-mono">Nicho</p>
                          <p className="text-slate-400 font-mono font-bold">{alert.metricName.includes("CPC") ? `R$ ${alert.limit.toFixed(2)}` : `${alert.limit.toFixed(2)}${alert.metricName.includes("ROAS") ? 'x' : '%'}`}</p>
                        </div>
                      </div>

                      <button 
                        onClick={() => onSelectClient(alert.clientId)}
                        className="mt-3 w-full text-center text-[9px] py-1 rounded bg-slate-950/90 hover:bg-slate-950 text-cyan-400 hover:text-white transition-colors uppercase tracking-wider font-mono font-bold cursor-pointer"
                      >
                        Localizar Conta
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Niche Benchmark Reference Panel */}
          <div className="bg-slate-900 border border-slate-805 p-5 rounded-xl shadow-xl flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-1.5 mb-2 select-none">
                <Sparkles className="w-4 h-4 text-cyan-400" />
                <h3 className="text-xs font-bold text-white uppercase font-mono tracking-wider">
                  Médias da Indústria
                </h3>
              </div>
              <p className="text-[11px] text-slate-400 mb-4 leading-relaxed">
                Referência para calibração de performance compilada pela SharkSales.
              </p>

              <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
                {Object.values(NICHE_BENCHMARKS).map((bench, idx) => (
                  <div key={idx} className="bg-slate-950 p-2.5 rounded border border-slate-800 text-xs">
                    <div className="flex items-center justify-between mb-1 select-none">
                      <span className="font-bold text-white font-sans">{bench.niche}</span>
                      <span className="text-[10px] text-cyan-400 font-mono font-bold">ROAS: {bench.avgRoas}x</span>
                    </div>
                    <p className="text-[10px] text-slate-500 mb-2 leading-relaxed">
                      {bench.description}
                    </p>
                    <div className="grid grid-cols-3 gap-1 pt-1.5 border-t border-slate-900/80 text-[9px] font-mono text-slate-400 select-none">
                      <div>
                        CTR: <strong className="text-slate-200">{bench.avgCtr}%</strong>
                      </div>
                      <div>
                        CPC: <strong className="text-slate-200">R${bench.avgCpc}</strong>
                      </div>
                      <div>
                        Conv: <strong className="text-slate-200">{bench.avgConvRate}%</strong>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-3 border-t border-slate-800 text-[9px] text-slate-500 leading-relaxed mt-4 select-none">
              * Atualizações sincronizadas automaticamente com o segmento de atuação correspondente do CRM.
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}

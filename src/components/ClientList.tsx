/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { Client, NicheType, ProjectStage } from "../types";
import { 
  Folder, 
  Plus, 
  Edit, 
  Trash2, 
  Calendar, 
  Target, 
  Upload,
  Search,
  ArrowRight,
  ArrowLeft,
  Briefcase,
  Users
} from "lucide-react";

interface ClientListProps {
  clients: Client[];
  onSelectClient: (clientId: string) => void;
  onAddClient: (client: Omit<Client, 'id' | 'createdAt' | 'reports' | 'notes' | 'documents'>) => void;
  onDeleteClient: (id: string) => void;
  onUpdateClient: (clientId: string, updatedFields: Partial<Client>) => void;
}

const PRESET_COVERS = [
  { name: "Tech Blue", url: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=600&q=80" },
  { name: "Growth Modern", url: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=600&q=80" },
  { name: "Dark Office", url: "https://images.unsplash.com/photo-1497215728101-856f4ea42174?auto=format&fit=crop&w=600&q=80" },
  { name: "Minimal Store", url: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=600&q=80" },
  { name: "Wellness Green", url: "https://images.unsplash.com/photo-1512290923902-8a9f81dc236c?auto=format&fit=crop&w=600&q=80" },
  { name: "Classic Gold/Black", url: "https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=600&q=80" }
];

export default function ClientList({ 
  clients, 
  onSelectClient, 
  onAddClient, 
  onDeleteClient,
  onUpdateClient 
}: ClientListProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [isAdding, setIsAdding] = useState(false);
  
  // New Client Form states (excluding 'stage' field)
  const [name, setName] = useState("");
  const [niche, setNiche] = useState<NicheType>(NicheType.EDUCACIONAL);
  const [nicheCustomDescription, setNicheCustomDescription] = useState("");
  const [coverImageUrl, setCoverImageUrl] = useState(PRESET_COVERS[0].url);
  const [customCoverUrl, setCustomCoverUrl] = useState("");
  const [weeklyBudget, setWeeklyBudget] = useState("");
  const [monthlyBudget, setMonthlyBudget] = useState("");
  const [totalBudget, setTotalBudget] = useState("");

  // Edit inline states
  const [editingClientId, setEditingClientId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editDesc, setEditDesc] = useState("");
  const [editWeeklyBudget, setEditWeeklyBudget] = useState("");
  const [editMonthlyBudget, setEditMonthlyBudget] = useState("");
  const [editTotalBudget, setEditTotalBudget] = useState("");

  const filteredClients = clients.filter(c => 
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.niche.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.nicheCustomDescription.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    // Default stage is ATRACAO (Attraction)
    onAddClient({
      name,
      niche,
      nicheCustomDescription: nicheCustomDescription.trim() || "Cliente geral de tráfego pago.",
      stage: ProjectStage.ATRACAO,
      coverImageUrl: customCoverUrl.trim() || coverImageUrl,
      weeklyBudget: weeklyBudget ? Number(weeklyBudget) : undefined,
      monthlyBudget: monthlyBudget ? Number(monthlyBudget) : undefined,
      totalBudget: totalBudget ? Number(totalBudget) : undefined
    });

    // Reset fields
    setName("");
    setNiche(NicheType.EDUCACIONAL);
    setNicheCustomDescription("");
    setCoverImageUrl(PRESET_COVERS[0].url);
    setCustomCoverUrl("");
    setWeeklyBudget("");
    setMonthlyBudget("");
    setTotalBudget("");
    setIsAdding(false);
  };

  const startEditing = (client: Client) => {
    setEditingClientId(client.id);
    setEditName(client.name);
    setEditDesc(client.nicheCustomDescription);
    setEditWeeklyBudget(client.weeklyBudget !== undefined ? String(client.weeklyBudget) : "");
    setEditMonthlyBudget(client.monthlyBudget !== undefined ? String(client.monthlyBudget) : "");
    setEditTotalBudget(client.totalBudget !== undefined ? String(client.totalBudget) : "");
  };

  const saveInlineEdit = (id: string) => {
    onUpdateClient(id, {
      name: editName,
      nicheCustomDescription: editDesc,
      weeklyBudget: editWeeklyBudget ? Number(editWeeklyBudget) : undefined,
      monthlyBudget: editMonthlyBudget ? Number(editMonthlyBudget) : undefined,
      totalBudget: editTotalBudget ? Number(editTotalBudget) : undefined
    });
    setEditingClientId(null);
  };

  // Cover image local file reader upload function
  const handleCoverUploadFile = (clientId: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const base64Url = reader.result as string;
      onUpdateClient(clientId, { coverImageUrl: base64Url });
    };
    reader.readAsDataURL(file);
  };

  const handleCreateCoverUploadFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const base64Url = reader.result as string;
      setCustomCoverUrl(base64Url);
    };
    reader.readAsDataURL(file);
  };

  // Drag and Drop events for Columns
  const handleDragStart = (e: React.DragEvent, clientId: string) => {
    e.dataTransfer.setData("text/plain", clientId);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent, targetStage: ProjectStage) => {
    e.preventDefault();
    const clientId = e.dataTransfer.getData("text/plain");
    if (clientId) {
      onUpdateClient(clientId, { stage: targetStage });
    }
  };

  // Three Core stages setup (Attraction, Trust, Conversation)
  const COLUMNS = [
    { 
      id: ProjectStage.ATRACAO, 
      title: "Attraction (Atração)", 
      subtitle: "Geração de consciência, clique e captação de tráfego morno",
      glowColor: "border-amber-500/30 text-amber-400 bg-amber-500/10",
      accent: "amber-500"
    },
    { 
      id: ProjectStage.CONFIANCA, 
      title: "Trust (Confiança)", 
      subtitle: "Nurturing, relacionamento e qualificação ativa de leads",
      glowColor: "border-cyan-500/30 text-cyan-400 bg-cyan-500/10",
      accent: "cyan-500"
    },
    { 
      id: ProjectStage.CONVERSAO, 
      title: "Conversation (Conversão)", 
      subtitle: "Decisão final de compra, remarketing e maximização de ROAS",
      glowColor: "border-emerald-500/30 text-emerald-400 bg-emerald-500/10",
      accent: "emerald-500"
    }
  ];

  return (
    <div id="clients_folder_dock" className="space-y-6">
      
      {/* Top action header area */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 select-none">
        <div>
          <h2 className="text-xl font-black text-white flex items-center gap-2.5 font-display uppercase tracking-wider">
            <Users className="w-5 h-5 text-cyan-400" /> Jornada do Cliente & Alocação de Força
          </h2>
          <p className="text-xs text-slate-400">Pastas de projetos organizadas estrategicamente de acordo com o estágio de maturidade do funil de tráfego.</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-slate-500" />
            <input
              type="text"
              placeholder="Buscar cliente ou nicho..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-8 bg-slate-900 border border-slate-800 text-[10px] text-white rounded-lg px-3 py-2 w-full sm:w-60 focus:outline-none focus:border-cyan-500 font-mono"
            />
          </div>

          <button
            onClick={() => setIsAdding(!isAdding)}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-cyan-500 text-slate-950 font-bold text-[10px] font-mono hover:bg-cyan-400 transition-colors uppercase cursor-pointer shadow-[0_0_15px_rgba(34,211,238,0.2)]"
          >
            <Plus className="w-4 h-4 text-slate-950" /> Novo Cliente
          </button>
        </div>
      </div>

      {/* Add Client Form (Excluding any stage selectors) */}
      {isAdding && (
        <div className="p-6 bg-slate-900/60 border border-slate-900/80 rounded-xl space-y-4 shadow-2xl relative transition-all">
          <div className="border-b border-slate-800 pb-3">
            <h3 className="text-[10px] text-white font-mono uppercase tracking-wider flex items-center gap-2">
              <Plus className="w-4 h-4 text-cyan-400" /> CONFIGURAR NOVO CLIENTE NA JORNADA DE EXECUÇÃO
            </h3>
          </div>

          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-3">
              <div>
                <label className="block text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-1">
                  Nome do Cliente / Empresa *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Master Cursos"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 text-slate-200 text-xs rounded-lg px-3 py-2 focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-1">
                  Nicho de Atuação
                </label>
                <select
                  value={niche}
                  onChange={(e) => setNiche(e.target.value as NicheType)}
                  className="w-full bg-slate-950 border border-slate-800 text-slate-200 text-xs rounded-lg px-2.5 py-2 focus:outline-none focus:border-cyan-500"
                >
                  {Object.values(NicheType).map((n) => (
                    <option key={n} value={n}>{n}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-1">
                  Breve Descrição do Nicho, Produto ou Funil *
                </label>
                <textarea
                  required
                  rows={2}
                  placeholder="Ex: Escola de inglês focada em intercâmbio rápido..."
                  value={nicheCustomDescription}
                  onChange={(e) => setNicheCustomDescription(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 text-slate-200 text-xs rounded-lg px-3 py-2 focus:outline-none focus:border-cyan-500"
                ></textarea>
                <p className="text-[10px] text-slate-500 italic mt-1 leading-tight">Todos os novos clientes ingressam automaticamente no estágio de Atração para calibração inicial.</p>
              </div>

              <div className="grid grid-cols-3 gap-2 pt-3 border-t border-slate-800/60">
                <div>
                  <label className="block text-[9px] font-mono uppercase tracking-wider text-slate-400 mb-1" title="Verba Semanal">
                    Verba Semanal (R$)
                  </label>
                  <input
                    type="number"
                    min="0"
                    placeholder="Ex: 1500"
                    value={weeklyBudget}
                    onChange={(e) => setWeeklyBudget(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 text-slate-200 text-xs rounded-lg px-2 py-1.5 focus:outline-none focus:border-cyan-500 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[9px] font-mono uppercase tracking-wider text-slate-400 mb-1" title="Verba Mensal">
                    Verba Mensal (R$)
                  </label>
                  <input
                    type="number"
                    min="0"
                    placeholder="Ex: 6000"
                    value={monthlyBudget}
                    onChange={(e) => setMonthlyBudget(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 text-slate-200 text-xs rounded-lg px-2 py-1.5 focus:outline-none focus:border-cyan-500 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[9px] font-mono uppercase tracking-wider text-slate-400 mb-1" title="Budget Total">
                    Budget Total (R$)
                  </label>
                  <input
                    type="number"
                    min="0"
                    placeholder="Ex: 24000"
                    value={totalBudget}
                    onChange={(e) => setTotalBudget(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 text-slate-200 text-xs rounded-lg px-2 py-1.5 focus:outline-none focus:border-cyan-500 font-mono"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-1">
                  Selecione ou Faça Upload da Capa da Pasta
                </label>
                <div className="grid grid-cols-3 gap-1.5 mb-2">
                  {PRESET_COVERS.map((preset, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        setCoverImageUrl(preset.url);
                        setCustomCoverUrl("");
                      }}
                      className={`relative aspect-video rounded-md overflow-hidden border transition-all ${
                        coverImageUrl === preset.url && !customCoverUrl
                          ? 'border-cyan-400 ring-2 ring-cyan-500/20 shadow-lg'
                          : 'border-slate-850 hover:border-slate-500'
                      }`}
                    >
                      <img src={preset.url} alt={preset.name} className="w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-slate-950/40 flex items-end p-1">
                        <span className="text-[8px] text-white font-mono leading-none truncate">{preset.name}</span>
                      </div>
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[10px] text-slate-500 mb-0.5">
                      URL da Imagem de Capa:
                    </label>
                    <input
                      type="url"
                      placeholder="https://..."
                      value={customCoverUrl}
                      onChange={(e) => setCustomCoverUrl(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 text-slate-200 text-[11px] rounded px-2 py-1 focus:outline-none focus:border-cyan-500 font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-slate-500 mb-0.5">
                      Fazer Upload Local:
                    </label>
                    <div className="relative flex items-center justify-center border border-dashed border-slate-800 hover:border-slate-500 rounded bg-slate-950 px-2 py-1 transition-colors cursor-pointer text-center">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleCreateCoverUploadFile}
                        className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                      />
                      <span className="text-[10px] text-slate-400 block font-mono">
                        {customCoverUrl.startsWith('data:') ? '✅ Carregado!' : '📤 Selecionar Imagem'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex gap-2 pt-2 justify-end">
                <button
                  type="button"
                  onClick={() => setIsAdding(false)}
                  className="px-3 py-1.5 rounded bg-slate-950 border border-slate-850 hover:bg-slate-900 text-slate-400 font-medium text-xs font-mono uppercase transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs font-mono uppercase transition-colors"
                >
                  Criar Pasta
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* Main Multi-Stage Customer Path Columns (Attraction, Trust, Conversation) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {COLUMNS.map((col) => {
          const colClients = filteredClients.filter(c => c.stage === col.id);

          return (
            <div
              key={col.id}
              onDragOver={handleDragOver}
              onDrop={(e) => handleDrop(e, col.id)}
              className="bg-slate-900/60 border border-slate-800/80 rounded-xl p-4 flex flex-col min-h-[550px] space-y-4"
            >
              {/* Column Header */}
              <div className="border-b border-slate-805 pb-3">
                <div className="flex items-center justify-between">
                  <span className={`px-2.5 py-1 rounded text-xs font-mono uppercase font-black border ${col.glowColor}`}>
                    {col.title}
                  </span>
                  <span className="text-xs font-mono text-slate-400 bg-slate-950 border border-slate-850 px-2 py-0.5 rounded">
                    {colClients.length} {colClients.length === 1 ? 'cliente' : 'clientes'}
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 mt-2 font-sans italic leading-tight">
                  {col.subtitle}
                </p>
              </div>

              {/* Column List Body Area */}
              <div className="space-y-4 flex-1 overflow-y-auto">
                {colClients.length === 0 ? (
                  <div className="text-center py-16 border border-dashed border-slate-850 rounded-xl flex flex-col items-center justify-center text-slate-500">
                    <Folder className="w-10 h-10 opacity-30 mb-2 text-slate-600" />
                    <span className="text-xs font-mono text-slate-500">Arraste uma pasta ou crie um cliente</span>
                  </div>
                ) : (
                  colClients.map((client) => {
                    const isEditingThis = editingClientId === client.id;
                    const lastReport = client.reports.length > 0
                      ? client.reports[client.reports.length - 1]
                      : null;

                    return (
                      <div
                        key={client.id}
                        draggable
                        onDragStart={(e) => handleDragStart(e, client.id)}
                        className="group relative bg-slate-950 border border-slate-850 hover:border-cyan-500/50 rounded-lg overflow-hidden transition-all shadow-md flex flex-col cursor-grab active:cursor-grabbing"
                      >
                        {/* Card Image Cover Top */}
                        <div className="h-32 relative bg-slate-950 overflow-hidden">
                          <img
                            src={client.coverImageUrl || PRESET_COVERS[0].url}
                            alt={client.name}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent"></div>

                          {/* Dynamic Stage Banner Overlay */}
                          <div className="absolute top-2 left-2 z-10 font-mono">
                            <span className={`px-2 py-0.5 text-[9px] font-black uppercase tracking-wider rounded border shadow-lg ${
                              client.stage === ProjectStage.ATRACAO 
                                ? 'bg-amber-500 text-slate-950 border-amber-300' 
                                : client.stage === ProjectStage.CONFIANCA
                                ? 'bg-cyan-500 text-slate-950 border-cyan-300'
                                : 'bg-emerald-500 text-slate-950 border-emerald-300'
                            }`}>
                              {client.stage}
                            </span>
                          </div>

                          {/* Hover Overlay Cover upload & trash */}
                          <div className="absolute inset-0 bg-slate-950/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-between p-2">
                            <div className="flex justify-between items-start">
                              <span className="text-[8px] bg-slate-950 text-slate-300 border border-slate-800 px-1 py-0.5 rounded font-mono uppercase">
                                Capa da pasta:
                              </span>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  if (confirm(`Excluir permanentemente a pasta do cliente "${client.name}"?`)) {
                                    onDeleteClient(client.id);
                                  }
                                }}
                                className="p-1 rounded bg-rose-955/90 text-rose-400 hover:bg-rose-900 hover:text-white transition-colors cursor-pointer"
                                title="Deletar pasta"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            </div>
                            <div className="relative cursor-pointer self-start">
                              <label className="px-1.5 py-0.5 rounded bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-[9px] font-mono uppercase font-bold flex items-center gap-1 cursor-pointer">
                                <Upload className="w-2 h-2" /> Alterar foto
                                <input
                                  type="file"
                                  accept="image/*"
                                  onChange={(e) => handleCoverUploadFile(client.id, e)}
                                  className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                                />
                              </label>
                            </div>
                          </div>
                        </div>

                        {/* Card Body Area */}
                        <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                          {isEditingThis ? (
                            <div className="space-y-2 bg-slate-900 p-2 rounded border border-slate-800">
                              <input
                                type="text"
                                value={editName}
                                onChange={(e) => setEditName(e.target.value)}
                                className="w-full bg-slate-950 text-white border border-slate-800 rounded px-2 py-1 text-xs"
                                placeholder="Nome do cliente"
                              />
                              <textarea
                                value={editDesc}
                                onChange={(e) => setEditDesc(e.target.value)}
                                className="w-full bg-slate-950 text-white border border-slate-800 rounded px-2 py-1 text-xs"
                                placeholder="Descrição"
                                rows={2}
                              />
                              <div className="grid grid-cols-3 gap-1 pt-1.5 border-t border-slate-800/80">
                                <div>
                                  <span className="block text-[8px] font-mono text-slate-400 uppercase mb-0.5">Semanal</span>
                                  <input
                                    type="number"
                                    placeholder="Sem."
                                    value={editWeeklyBudget}
                                    onChange={(e) => setEditWeeklyBudget(e.target.value)}
                                    className="w-full bg-slate-950 text-white border border-slate-800 rounded px-1.5 py-0.5 text-[10px] font-mono focus:outline-none focus:border-cyan-500"
                                  />
                                </div>
                                <div>
                                  <span className="block text-[8px] font-mono text-slate-400 uppercase mb-0.5">Mensal</span>
                                  <input
                                    type="number"
                                    placeholder="Mens."
                                    value={editMonthlyBudget}
                                    onChange={(e) => setEditMonthlyBudget(e.target.value)}
                                    className="w-full bg-slate-950 text-white border border-slate-800 rounded px-1.5 py-0.5 text-[10px] font-mono focus:outline-none focus:border-cyan-500"
                                  />
                                </div>
                                <div>
                                  <span className="block text-[8px] font-mono text-slate-400 uppercase mb-0.5">Total</span>
                                  <input
                                    type="number"
                                    placeholder="Total"
                                    value={editTotalBudget}
                                    onChange={(e) => setEditTotalBudget(e.target.value)}
                                    className="w-full bg-slate-950 text-white border border-slate-800 rounded px-1.5 py-0.5 text-[10px] font-mono focus:outline-none focus:border-cyan-500"
                                  />
                                </div>
                              </div>
                              <div className="flex items-center gap-2 justify-end pt-1">
                                <button
                                  onClick={() => setEditingClientId(null)}
                                  className="text-[9px] font-mono text-slate-400 hover:text-white uppercase"
                                >
                                  Cancelar
                                </button>
                                <button
                                  onClick={() => saveInlineEdit(client.id)}
                                  className="text-[9px] font-mono text-cyan-400 hover:text-cyan-300 uppercase font-bold"
                                >
                                  Salvar
                                </button>
                              </div>
                            </div>
                          ) : (
                            <div className="space-y-1">
                              <div className="flex items-start justify-between gap-1">
                                <span className="text-[9px] text-cyan-400 font-mono tracking-wider uppercase bg-cyan-950/40 border border-cyan-800/20 px-1.5 py-0.5 rounded">
                                  {client.niche}
                                </span>
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    startEditing(client);
                                  }}
                                  className="text-slate-500 hover:text-white transition-colors"
                                  title="Editar"
                                >
                                  <Edit className="w-3.5 h-3.5" />
                                </button>
                              </div>
                              <h3 className="text-sm font-bold text-white group-hover:text-cyan-400 transition-colors font-sans truncate">
                                {client.name}
                              </h3>
                              <p className="text-[11px] text-slate-400 line-clamp-2 leading-relaxed italic">
                                "{client.nicheCustomDescription}"
                              </p>

                              {/* Budget visualization panel */}
                              {(client.weeklyBudget !== undefined || client.monthlyBudget !== undefined || client.totalBudget !== undefined) && (
                                <div className="grid grid-cols-3 gap-1 bg-slate-900/40 p-1.5 rounded border border-slate-900 text-[9px] font-mono mt-2 leading-tight select-none">
                                  <div className="text-center">
                                    <span className="text-[7.5px] text-slate-500 block uppercase font-bold tracking-tight">V. Semanal</span>
                                    <span className="text-amber-400 font-bold">
                                      {client.weeklyBudget !== undefined ? `R$ ${client.weeklyBudget.toLocaleString('pt-BR')}` : '---'}
                                    </span>
                                  </div>
                                  <div className="text-center border-x border-slate-905">
                                    <span className="text-[7.5px] text-slate-500 block uppercase font-bold tracking-tight">V. Mensal</span>
                                    <span className="text-cyan-400 font-bold">
                                      {client.monthlyBudget !== undefined ? `R$ ${client.monthlyBudget.toLocaleString('pt-BR')}` : '---'}
                                    </span>
                                  </div>
                                  <div className="text-center">
                                    <span className="text-[7.5px] text-slate-500 block uppercase font-bold tracking-tight">Budget</span>
                                    <span className="text-emerald-400 font-extrabold">
                                      {client.totalBudget !== undefined ? `R$ ${client.totalBudget.toLocaleString('pt-BR')}` : '---'}
                                    </span>
                                  </div>
                                </div>
                              )}
                            </div>
                          )}

                          {/* Mini metrics bar */}
                          <div className="pt-2 border-t border-slate-900 text-[10px] font-mono text-slate-500 flex items-center justify-between">
                            <span className="flex items-center gap-0.5">
                              <Calendar className="w-2.5 h-2.5" /> {client.reports.length} Ciclos
                            </span>
                            {lastReport ? (
                              <span className="flex items-center gap-0.5 text-emerald-400">
                                <Target className="w-2.5 h-2.5" /> ROAS: {(lastReport.metrics.roas || 0).toFixed(2)}x
                              </span>
                            ) : (
                              <span className="text-slate-600">Sem dados</span>
                            )}
                          </div>

                          {/* Dynamic client positioning arrows (replaces raw input selectors) as custom navigation */}
                          <div className="border-t border-slate-900 pt-2 flex items-center justify-between text-[10px]">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                onSelectClient(client.id);
                              }}
                              className="text-[10px] text-cyan-400 hover:text-cyan-300 font-mono font-bold uppercase transition-colors"
                            >
                              Acessar Pasta
                            </button>

                            <div className="flex gap-1">
                              {col.id !== ProjectStage.ATRACAO && (
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    onUpdateClient(client.id, {
                                      stage: col.id === ProjectStage.CONVERSAO ? ProjectStage.CONFIANCA : ProjectStage.ATRACAO
                                    });
                                  }}
                                  className="p-1 rounded bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200 cursor-pointer font-mono"
                                  title="Mover para estágio anterior"
                                >
                                  ◀
                                </button>
                              )}
                              {col.id !== ProjectStage.CONVERSAO && (
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    onUpdateClient(client.id, {
                                      stage: col.id === ProjectStage.ATRACAO ? ProjectStage.CONFIANCA : ProjectStage.CONVERSAO
                                    });
                                  }}
                                  className="p-1 rounded bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200 cursor-pointer font-mono"
                                  title="Avançar na jornada"
                                >
                                  ▶
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

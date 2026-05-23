/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { Client, ProjectStage, NicheType, Report, FileAttachment, ClientPostNote } from "./types";
import { getInitialClients } from "./utils";
import Dashboard from "./components/Dashboard";
import ClientList from "./components/ClientList";
import ClientDetails from "./components/ClientDetails";
import CampaignAnalyzer from "./components/CampaignAnalyzer";
import CrmIntegration from "./components/CrmIntegration";
import { 
  Terminal, 
  Folder, 
  ShieldAlert, 
  Settings, 
  Menu, 
  X, 
  ChevronRight, 
  Wifi, 
  WifiOff,
  UserCheck,
  Zap
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export default function App() {
  // Global state loaded from localStorage for persistent offline-first support
  const [clients, setClients] = useState<Client[]>([]);
  const [selectedClientId, setSelectedClientId] = useState<string | null>(null);
  
  // Navigation tabs of the high-performance paid traffic platform
  const [activeTab, setActiveTab] = useState<'dashboard' | 'clients' | 'antiban' | 'api'>('dashboard');
  
  // Google profile integration state linked to premium AI models
  const [googleUser, setGoogleUser] = useState({
    email: "lojadopih@gmail.com",
    name: "Pih",
    avatar: "L"
  });
  const [showGoogleToast, setShowGoogleToast] = useState(true);

  // Role selector (multiuser simulated environments)
  const [role, setRole] = useState<'admin' | 'analyst' | 'client'>(() => {
    return (localStorage.getItem("shk_access_role") as any) || 'admin';
  });

  // Offline simulate
  const [isOffline, setIsOffline] = useState<boolean>(false);
  const [menuOpen, setMenuOpen] = useState(false);

  // Load clients on mount from localStorage or seed with empty data profile
  useEffect(() => {
    const saved = localStorage.getItem("shk_traffic_clients_v2");
    if (saved) {
      try {
        setClients(JSON.parse(saved));
      } catch {
        const initial = getInitialClients();
        setClients(initial);
        localStorage.setItem("shk_traffic_clients_v2", JSON.stringify(initial));
      }
    } else {
      const initial = getInitialClients();
      setClients(initial);
      localStorage.setItem("shk_traffic_clients_v2", JSON.stringify(initial));
    }
  }, []);

  // Save clients on state mutate
  const saveClientsToCache = (updated: Client[]) => {
    setClients(updated);
    localStorage.setItem("shk_traffic_clients_v2", JSON.stringify(updated));
  };

  useEffect(() => {
    localStorage.setItem("shk_access_role", role);
  }, [role]);

  // MUTATIONS: Adding a Client
  const handleAddClient = (newClient: Omit<Client, 'id' | 'createdAt' | 'reports' | 'notes' | 'documents'>) => {
    const fresh: Client = {
      ...newClient,
      id: "client-" + Math.random().toString(36).substr(2, 9),
      createdAt: new Date().toISOString(),
      reports: [],
      notes: [],
      documents: []
    };
    const updated = [...clients, fresh];
    saveClientsToCache(updated);
  };

  // MUTATIONS: Deleting a Client
  const handleDeleteClient = (id: string) => {
    const updated = clients.filter(c => c.id !== id);
    if (selectedClientId === id) {
      setSelectedClientId(null);
      setActiveTab('clients');
    }
    saveClientsToCache(updated);
  };

  // MUTATIONS: General update for client fields (custom benchmarks, files, banner overrides, details)
  const handleUpdateClient = (clientId: string, updatedFields: Partial<Client>) => {
    const updated = clients.map(c => {
      if (c.id === clientId) {
        return { ...c, ...updatedFields };
      }
      return c;
    });
    saveClientsToCache(updated);
  };

  // MUTATIONS: Updating Fase do Projeto (ProjectStage)
  const handleUpdateClientStage = (clientId: string, stage: ProjectStage) => {
    const updated = clients.map(c => {
      if (c.id === clientId) {
        return { ...c, stage };
      }
      return c;
    });
    saveClientsToCache(updated);
  };

  // MUTATIONS: Add notes to a client folder
  const handleAddClientNote = (clientId: string, noteData: Omit<ClientPostNote, 'id' | 'createdAt'>) => {
    const updated = clients.map(c => {
      if (c.id === clientId) {
        const newNote: ClientPostNote = {
          ...noteData,
          id: "note-" + Math.random().toString(36).substr(2, 9),
          createdAt: new Date().toISOString()
        };
        return {
          ...c,
          notes: [newNote, ...c.notes]
        };
      }
      return c;
    });
    saveClientsToCache(updated);
  };

  // MUTATIONS: Delete client note
  const handleDeleteClientNote = (clientId: string, noteId: string) => {
    const updated = clients.map(c => {
      if (c.id === clientId) {
        return {
          ...c,
          notes: c.notes.filter(n => n.id !== noteId)
        };
      }
      return c;
    });
    saveClientsToCache(updated);
  };

  // MUTATIONS: Add catalog document
  const handleAddClientDocument = (clientId: string, docData: { name: string; content: string }) => {
    const updated = clients.map(c => {
      if (c.id === clientId) {
        const newDoc = {
          id: "doc-" + Math.random().toString(36).substr(2, 9),
          name: docData.name,
          content: docData.content,
          uploadedAt: new Date().toISOString()
        };
        return {
          ...c,
          documents: [...(c.documents || []), newDoc]
        };
      }
      return c;
    });
    saveClientsToCache(updated);
  };

  // MUTATIONS: Delete catalog document
  const handleDeleteClientDocument = (clientId: string, docId: string) => {
    const updated = clients.map(c => {
      if (c.id === clientId) {
        return {
          ...c,
          documents: (c.documents || []).filter(d => d.id !== docId)
        };
      }
      return c;
    });
    saveClientsToCache(updated);
  };

  // MUTATIONS: Add Weekly/Monthly report
  const handleAddClientReport = (clientId: string, reportData: Omit<Report, 'id'>) => {
    const updated = clients.map(c => {
      if (c.id === clientId) {
        const freshReport: Report = {
          ...reportData,
          id: "rep-" + Math.random().toString(36).substr(2, 9)
        };
        return {
          ...c,
          reports: [...c.reports, freshReport]
        };
      }
      return c;
    });
    saveClientsToCache(updated);
  };

  // MUTATIONS: Remove report
  const handleDeleteClientReport = (clientId: string, reportId: string) => {
    const updated = clients.map(c => {
      if (c.id === clientId) {
        return {
          ...c,
          reports: c.reports.filter(r => r.id !== reportId)
        };
      }
      return c;
    });
    saveClientsToCache(updated);
  };

  // MUTATIONS: Attach screenshot/pdf mock file inside report
  const handleAddClientAttachmentSimulated = (clientId: string, reportId: string, attData: Omit<FileAttachment, 'id' | 'uploadedAt'>) => {
    const updated = clients.map(c => {
      if (c.id === clientId) {
        const updatedReports = c.reports.map(r => {
          if (r.id === reportId) {
            const newAttachment: FileAttachment = {
              ...attData,
              id: "att-" + Math.random().toString(36).substr(2, 9),
              uploadedAt: new Date().toISOString()
            };
            return {
              ...r,
              attachments: [...(r.attachments || []), newAttachment]
            };
          }
          return r;
        });
        return {
          ...c,
          reports: updatedReports
        };
      }
      return c;
    });
    saveClientsToCache(updated);
  };

  const activeClient = clients.find(c => c.id === selectedClientId);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-cyan-500 selection:text-slate-950 relative overflow-x-hidden">
      
      {/* Absolute High-Tech Ambient BG Layer 1: Stars & Deep space imagery already set in body */}
      
      {/* Ambient Gas Nebula Glows explaining deep cosmic depth */}
      <div className="absolute top-[10%] right-[15%] w-[500px] h-[500px] rounded-full bg-cyan-500/[0.08] blur-[100px] pointer-events-none z-0 animate-nebula-slow-1"></div>
      <div className="absolute bottom-[20%] left-[10%] w-[600px] h-[600px] rounded-full bg-purple-600/[0.06] blur-[140px] pointer-events-none z-0 animate-nebula-slow-2"></div>
      <div className="absolute top-[40%] left-[45%] w-[400px] h-[400px] rounded-full bg-indigo-500/[0.04] blur-[120px] pointer-events-none z-0"></div>

      {/* Absolute High-Tech Ambient BG Grid with static neon deep space glow */}
      <div className="absolute inset-0 high-tech-grid opacity-[1.0] pointer-events-none z-0"></div>
      
      {/* Secondary deeper/denser ambient grid layer targeting perspective parallax */}
      <div className="absolute inset-0 depth-micro-grid opacity-[0.7] pointer-events-none z-0"></div>
      
      {/* Top Cybernetic Colored Accent Beam */}
      <div className="h-[2px] w-full bg-gradient-to-r from-transparent via-cyan-500 to-transparent relative z-50"></div>
      
      {/* Premium header inspired by high-end enterprise SAAS design */}
      <header className="sticky top-0 z-50 bg-slate-950/80 backdrop-blur-md border-b border-slate-900/80 shadow-[0_1px_30px_rgba(0,0,0,0.9)] px-6 lg:px-12 py-3.5 relative">
        <div className="max-w-[1440px] mx-auto w-full flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-slate-900 flex items-center justify-center text-cyan-400 font-black shadow-[0_0_15px_rgba(34,211,238,0.15)] border border-slate-800">
              <Zap className="w-5 h-5 text-cyan-400 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-1.5 leading-none">
                <span className="text-sm font-black tracking-[0.15em] text-white font-display">SHARK</span>
                <span className="text-sm font-black tracking-normal text-cyan-400 font-mono">DEEP</span>
              </div>
              <span className="text-[8px] text-slate-500 font-mono block tracking-[0.2em] uppercase font-bold mt-1">HIGH-PERFORMANCE TRAFFIC DECK</span>
            </div>
          </div>

          {/* Core Wide Minimalist Navigation */}
          <nav className="hidden md:flex items-center gap-1 bg-slate-900/60 p-1 rounded-lg border border-slate-800/80">
            <button
              onClick={() => { setActiveTab('dashboard'); setSelectedClientId(null); }}
              className={`px-4 py-1.5 text-[10px] font-mono uppercase tracking-wider font-bold rounded transition-all cursor-pointer ${
                activeTab === 'dashboard' 
                  ? 'bg-cyan-500 text-slate-950 shadow-md font-extrabold' 
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
              }`}
            >
              PAINEL GERAL
            </button>
            <button
              onClick={() => { setActiveTab('clients'); }}
              className={`px-4 py-1.5 text-[10px] font-mono uppercase tracking-wider font-bold rounded transition-all cursor-pointer ${
                activeTab === 'clients' 
                  ? 'bg-cyan-500 text-slate-950 shadow-md font-extrabold' 
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
              }`}
            >
              PROJETOS & VERBAS
            </button>
            <button
              onClick={() => { setActiveTab('antiban'); setSelectedClientId(null); }}
              className={`px-4 py-1.5 text-[10px] font-mono uppercase tracking-wider font-bold rounded transition-all cursor-pointer ${
                activeTab === 'antiban' 
                  ? 'bg-cyan-500 text-slate-950 shadow-md font-extrabold' 
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
              }`}
            >
              IA ANTIBAN
            </button>
            <button
              onClick={() => { setActiveTab('api'); setSelectedClientId(null); }}
              className={`px-4 py-1.5 text-[10px] font-mono uppercase tracking-wider font-bold rounded transition-all cursor-pointer ${
                activeTab === 'api' 
                  ? 'bg-cyan-500 text-slate-950 shadow-md font-extrabold' 
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
              }`}
            >
              INTEGRACÕES CRM
            </button>
          </nav>

          {/* Simulated user state in header */}
          <div className="hidden sm:flex items-center gap-2.5">
            <span className="text-[9px] text-slate-550 font-mono uppercase flex items-center gap-1">
              {isOffline ? <WifiOff className="w-2 h-2 text-rose-500 animate-pulse" /> : <Wifi className="w-2 h-2 text-emerald-500" />}
              {isOffline ? 'OFFLINE' : 'LATENCY: OPTIMAL'}
            </span>
            
            {/* Google Profile connection info linked to AI functionalities */}
            <div className="flex items-center gap-2 bg-slate-900/90 border border-emerald-500/30 px-3 py-1.5 rounded-lg text-[10px] font-mono text-emerald-400 font-bold shadow-[0_0_15px_rgba(16,185,129,0.05)] select-none">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <span className="flex items-center gap-1">
                <svg className="w-3.5 h-3.5 text-emerald-400" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12.24 10.285V13.4h6.86c-.277 1.56-1.602 4.585-6.86 4.585-4.54 0-8.24-3.765-8.24-8.4s3.7-8.4 8.24-8.4c2.58 0 4.307 1.095 5.298 2.045l2.465-2.37C18.285 1.15 15.545 0 12.24 0 5.58 0 0 5.37 0 12s5.58 12 12.24 12c6.96 0 11.57-4.89 11.57-11.79 0-.795-.085-1.4-.195-1.925H12.24z"/>
                </svg>
                lojadopih@gmail.com
              </span>
            </div>

            <div className="bg-slate-900 border border-slate-800/80 px-2.5 py-1.5 rounded-lg text-[9px] font-mono text-cyan-400 flex items-center gap-1 uppercase tracking-wider font-bold">
              <UserCheck className="w-3 h-3 text-cyan-500" /> {role === 'admin' ? 'DIRETORIA' : role === 'analyst' ? 'ANALISTA' : 'ESPECTADOR'}
            </div>
          </div>

          {/* Mobile menu trigger */}
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="md:hidden p-2 rounded bg-slate-900 border border-slate-800 text-slate-400 hover:text-white"
          >
            {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </header>

      {/* Mobile Nav overlay */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="md:hidden z-40 bg-slate-950 border-b border-slate-900 py-4 px-4 space-y-2.5 font-mono shadow-2xl absolute w-full top-[69px]"
          >
            <button
              onClick={() => { setActiveTab('dashboard'); setSelectedClientId(null); setMenuOpen(false); }}
              className="w-full text-left p-2.5 rounded hover:bg-slate-900 text-xs text-slate-300 font-bold"
            >
              📊 Painel Geral
            </button>
            <button
              onClick={() => { setActiveTab('clients'); setMenuOpen(false); }}
              className="w-full text-left p-2.5 rounded hover:bg-slate-900 text-xs text-slate-300 font-bold"
            >
              📁 Clientes & Capas
            </button>
            <button
              onClick={() => { setActiveTab('antiban'); setSelectedClientId(null); setMenuOpen(false); }}
              className="w-full text-left p-2.5 rounded hover:bg-slate-900 text-xs text-slate-300 font-bold"
            >
              🛡️ Scanner Antiban IA
            </button>
            <button
              onClick={() => { setActiveTab('api'); setSelectedClientId(null); setMenuOpen(false); }}
              className="w-full text-left p-2.5 rounded hover:bg-slate-900 text-xs text-slate-300 font-bold"
            >
              🔌 API & CRM Integrador
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Container Area */}
      <main className="flex-1 w-full px-6 lg:px-12 py-6 md:py-8">
        <div className="max-w-[1440px] mx-auto w-full font-sans">
          
          {/* Connected Google Profile Notification Banner */}
          {showGoogleToast && (
            <div className="mb-6 bg-gradient-to-r from-emerald-950/40 via-slate-900 to-slate-950 border border-emerald-500/25 p-4 rounded-xl shadow-lg relative overflow-hidden flex flex-col sm:flex-row sm:items-center justify-between gap-4 select-none">
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-lg bg-emerald-950 border border-emerald-500/35 text-emerald-400 mt-0.5 sm:mt-0 flex-shrink-0">
                  <svg className="w-5 h-5 text-emerald-400 fill-current" viewBox="0 0 24 24">
                    <path d="M12.24 10.285V13.4h6.86c-.277 1.56-1.602 4.585-6.86 4.585-4.54 0-8.24-3.765-8.24-8.4s3.7-8.4 8.24-8.4c2.58 0 4.307 1.095 5.298 2.045l2.465-2.37C18.285 1.15 15.545 0 12.24 0 5.58 0 0 5.37 0 12s5.58 12 12.24 12c6.96 0 11.57-4.89 11.57-11.79 0-.795-.085-1.4-.195-1.925H12.24z"/>
                  </svg>
                </div>
                <div className="space-y-1 text-left">
                  <h4 className="text-xs font-mono uppercase tracking-wider text-emerald-400 font-black flex items-center gap-1.5">
                    Perfil Google Ativo & Sincronizado
                  </h4>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Sua conta <strong className="text-white">lojadopih@gmail.com</strong> foi autenticada com sucesso! Os recursos de inteligência artificial do painel foram vinculados especificamente de acordo com o seu perfil analítico conectado.
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0 self-end sm:self-auto">
                <span className="px-2.5 py-1 rounded bg-emerald-950 border border-emerald-800 text-[9px] font-mono font-bold text-emerald-400 uppercase">
                  IA VINCULADA ✅
                </span>
                <button
                  onClick={() => setShowGoogleToast(false)}
                  className="p-1 text-slate-500 hover:text-slate-300 transition-colors uppercase font-mono text-[10px] tracking-wider"
                  title="Fechar Notificação"
                >
                  <X className="w-4 h-4 text-emerald-500" />
                </button>
              </div>
            </div>
          )}

          {/* Offline Warning strip */}
          {isOffline && (
            <div className="mb-6 p-3 rounded-lg bg-rose-950/20 border border-rose-800/80 text-rose-300 text-xs font-mono flex items-center gap-1.5 animate-pulse">
              <WifiOff className="w-4 h-4 flex-shrink-0 text-rose-400" />
              <span>SISTEMA DE TRÁFEGO OFFLINE COM CONEXÃO LOCAL: Novos dados estão sendo armazenados localmente e serão sincronizados após restabelecer a rede com seu CRM.</span>
            </div>
          )}

          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab + (selectedClientId || "")}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              {/* RENDER DASHBOARD TAB */}
              {activeTab === 'dashboard' && (
                <Dashboard
                  clients={clients}
                  role={role}
                  setRole={setRole}
                  isOffline={isOffline}
                  setIsOffline={setIsOffline}
                  onSelectClient={(clientId) => {
                    setSelectedClientId(clientId);
                    setActiveTab('clients');
                  }}
                />
              )}

              {/* RENDER PROJECTS/CLIENTS TAB */}
              {activeTab === 'clients' && (
                <>
                  {/* Router inside Client Folder: either clients list gallery, or detailed folder view */}
                  {selectedClientId && activeClient ? (
                    <ClientDetails
                      client={activeClient}
                      onBack={() => setSelectedClientId(null)}
                      onUpdateClientStage={handleUpdateClientStage}
                      onAddClientNote={handleAddClientNote}
                      onDeleteClientNote={handleDeleteClientNote}
                      onAddClientDocument={handleAddClientDocument}
                      onDeleteClientDocument={handleDeleteClientDocument}
                      onAddClientReport={handleAddClientReport}
                      onDeleteClientReport={handleDeleteClientReport}
                      onAddClientAttachmentSimulated={handleAddClientAttachmentSimulated}
                      onUpdateClient={handleUpdateClient}
                    />
                  ) : (
                    <ClientList
                      clients={clients}
                      onSelectClient={(id) => setSelectedClientId(id)}
                      onAddClient={handleAddClient}
                      onDeleteClient={handleDeleteClient}
                      onUpdateClient={handleUpdateClient}
                    />
                  )}
                </>
              )}

              {/* RENDER ANTIBAN SECURITY SCANNER TAB */}
              {activeTab === 'antiban' && (
                <CampaignAnalyzer clients={clients} />
              )}

              {/* RENDER CRM API INTEGRATOR TABS */}
              {activeTab === 'api' && (
                <CrmIntegration />
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>

      {/* Styled Footer */}
      <footer className="mt-auto py-6 border-t border-slate-900/60 bg-slate-950 text-slate-500 px-6 lg:px-12">
        <div className="max-w-[1440px] mx-auto w-full text-center text-xs font-mono">
          2026 | Desenvolvido por © Shark Sales Brasil | CNPJ: 65.555.420.0001/80 | Todos os direitos reservados.
        </div>
      </footer>

    </div>
  );
}

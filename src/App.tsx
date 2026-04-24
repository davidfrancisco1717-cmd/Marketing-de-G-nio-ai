import React, { useState, useEffect } from 'react';
import { TOOLS } from './constants';
import { Tool, User, HistoryItem, AppState } from './types';
import { generateMarketingContent } from './services/geminiService';

export default function App() {
  const [state, setState] = useState<AppState>({
    user: null,
    history: [],
    currentTool: null,
    currentFilterCat: null,
    currentPage: 'tools',
  });

  const [authTab, setAuthTab] = useState<'login' | 'register'>('login');
  const [authError, setAuthError] = useState('');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationResult, setGenerationResult] = useState('');
  const [fieldValues, setFieldValues] = useState<Record<string, string>>({});
  const [toast, setToast] = useState<{ msg: string; type: string } | null>(null);

  // Stripe Mock State
  const [isStripeOpen, setIsStripeOpen] = useState(false);
  const [currentPlan, setCurrentPlan] = useState<{ name: string; price: string; amount: number } | null>(null);
  const [stripeSuccess, setStripeSuccess] = useState(false);

  useEffect(() => {
    const session = localStorage.getItem('mgai_session');
    if (session) {
      const user = JSON.parse(session);
      setState(prev => ({ ...prev, user, history: user.history || [] }));
    }
  }, []);

  const saveToLocalStorage = (user: User, history: HistoryItem[]) => {
    const updatedUser = { ...user, history };
    localStorage.setItem('mgai_session', JSON.stringify(updatedUser));
    const allUsers = JSON.parse(localStorage.getItem('mgai_users') || '{}');
    if (user.email !== 'demo@genios.ai') {
      allUsers[user.email] = { ...allUsers[user.email], ...updatedUser };
      localStorage.setItem('mgai_users', JSON.stringify(allUsers));
    }
  };

  const showToast = (msg: string, type: string = '') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const email = (document.getElementById('login-email') as HTMLInputElement).value.trim();
    const pass = (document.getElementById('login-password') as HTMLInputElement).value;
    
    if (!email || !pass) return setAuthError('Preencha email e senha.');
    
    const users = JSON.parse(localStorage.getItem('mgai_users') || '{}');
    const user = users[email];
    
    if (!user || user.password !== pass) return setAuthError('Email ou senha incorretos.');
    
    const loggedUser: User = { name: user.name, email: user.email, plan: user.plan || 'free', gens: user.gens ?? 6, maxGens: user.maxGens ?? 6 };
    setState(prev => ({ ...prev, user: loggedUser, history: user.history || [] }));
    saveToLocalStorage(loggedUser, user.history || []);
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    const name = (document.getElementById('reg-name') as HTMLInputElement).value.trim();
    const email = (document.getElementById('reg-email') as HTMLInputElement).value.trim();
    const pass = (document.getElementById('reg-password') as HTMLInputElement).value;

    if (!name || !email || !pass) return setAuthError('Preencha todos os campos.');
    if (pass.length < 6) return setAuthError('Senha mínima de 6 caracteres.');

    const users = JSON.parse(localStorage.getItem('mgai_users') || '{}');
    if (users[email]) return setAuthError('Email já cadastrado.');

    const newUser = { name, email, password: pass, gens: 6, maxGens: 6, history: [], plan: 'free' };
    users[email] = newUser;
    localStorage.setItem('mgai_users', JSON.stringify(users));
    
    const loggedUser: User = { name, email, plan: 'free', gens: 6, maxGens: 6 };
    setState(prev => ({ ...prev, user: loggedUser, history: [] }));
    saveToLocalStorage(loggedUser, []);
  };

  const demoLogin = () => {
    const user: User = { name: 'Usuário Demo', email: 'demo@genios.ai', plan: 'free', gens: 6, maxGens: 6 };
    setState(prev => ({ ...prev, user, history: [] }));
    localStorage.setItem('mgai_session', JSON.stringify(user));
  };

  const logout = () => {
    localStorage.removeItem('mgai_session');
    setState({ user: null, history: [], currentTool: null, currentFilterCat: null, currentPage: 'tools' });
  };

  const runGeneration = async () => {
    if (!state.user || state.user.gens <= 0) {
      setState(prev => ({ ...prev, currentTool: null }));
      return;
    }
    
    setIsGenerating(true);
    setGenerationResult('');
    
    try {
      const tool = state.currentTool!;
      const prompt = tool.prompt(fieldValues);
      const result = await generateMarketingContent(prompt);
      
      setGenerationResult(result);
      
      const newHistoryItem: HistoryItem = {
        id: Date.now(),
        tool: tool.name,
        icon: tool.icon,
        preview: result.slice(0, 100),
        content: result,
        ts: new Date().toLocaleString('pt-BR'),
      };
      
      const updatedHistory = [newHistoryItem, ...state.history].slice(0, 50);
      const updatedUser: User = { ...state.user, gens: Math.max(0, state.user.gens - 1) };
      
      setState(prev => ({ ...prev, user: updatedUser, history: updatedHistory }));
      saveToLocalStorage(updatedUser, updatedHistory);
      
    } catch (error) {
      showToast('Erro ao gerar conteúdo.', 'error');
    } finally {
      setIsGenerating(false);
    }
  };

  const handlePlanSelection = (name: string, price: string, amount: number) => {
    setCurrentPlan({ name, price, amount });
    setStripeSuccess(false);
    setIsStripeOpen(true);
  };

  const processStripe = () => {
    if (!currentPlan || !state.user) return;
    
    setTimeout(() => {
      let updatedUser = { ...state.user };
      if (currentPlan.name.includes('Starter')) { updatedUser.plan = 'starter'; updatedUser.gens = 60; updatedUser.maxGens = 60; }
      else if (currentPlan.name.includes('Pro')) { updatedUser.plan = 'pro'; updatedUser.gens = 200; updatedUser.maxGens = 200; }
      else if (currentPlan.name.includes('Ultimate')) { updatedUser.plan = 'ultimate'; updatedUser.gens = 400; updatedUser.maxGens = 400; }
      else if (currentPlan.name.includes('Pay')) { updatedUser.gens += 10; }
      
      setState(prev => ({ ...prev, user: updatedUser }));
      saveToLocalStorage(updatedUser, state.history);
      setStripeSuccess(true);
    }, 1500);
  };

  if (!state.user) {
    return (
      <div id="screen-auth" className="screen active flex items-center justify-center min-h-screen bg-[radial-gradient(ellipse_80%_60%_at_50%_-10%,rgba(14,165,233,0.18)_0%,transparent_70%),radial-gradient(ellipse_50%_40%_at_80%_100%,rgba(168,85,247,0.12)_0%,transparent_60%),var(--bg)]">
        <div className="auth-wrap w-full max-w-[440px] p-5">
          <div className="auth-logo text-center mb-8">
            <div className="logo-mark inline-flex items-center justify-center w-16 height-16 bg-gradient-to-br from-[var(--blue)] to-[var(--cyan)] rounded-[16px] text-[30px] mb-[14px] shadow-[0_0_40px_var(--blue-glow)]" style={{height: '64px'}}>🧠</div>
            <h1 className="font-display text-[24px] font-black bg-gradient-to-r from-[var(--blue)] to-[var(--cyan)] bg-clip-text text-transparent tracking-[-0.5px]">Marketing de Gênios AI</h1>
            <p className="text-[var(--text-muted)] text-[14px] mt-1">Transforme suas ideias em vendas com IA</p>
          </div>
          <div className="auth-card bg-[var(--surface)] border border-[var(--border)] rounded-[var(--radius-lg)] p-8">
            <div className="auth-tabs flex gap-1 bg-[var(--surface2)] rounded-[10px] p-1 mb-6">
              <button className={`auth-tab flex-1 p-[9px] rounded-[8px] cursor-pointer text-[14px] font-semibold transition-all ${authTab === 'login' ? 'active' : 'text-[var(--text-muted)] bg-transparent'}`} onClick={() => { setAuthTab('login'); setAuthError(''); }}>Entrar</button>
              <button className={`auth-tab flex-1 p-[9px] rounded-[8px] cursor-pointer text-[14px] font-semibold transition-all ${authTab === 'register' ? 'active' : 'text-[var(--text-muted)] bg-transparent'}`} onClick={() => { setAuthTab('register'); setAuthError(''); }}>Criar Conta</button>
            </div>
            {authError && <div className="auth-error bg-[rgba(239,68,68,0.1)] border border-[rgba(239,68,68,0.3)] rounded-[var(--radius)] p-[10px_14px] text-[#fca5a5] text-[13px] mb-4">{authError}</div>}
            
            {authTab === 'login' ? (
              <form onSubmit={handleLogin}>
                <div className="form-group mb-4"><label className="block text-[12px] font-bold text-[var(--text-muted)] mb-[6px] uppercase tracking-[.06em]">Email</label><input type="email" id="login-email" className="w-full p-[12px_14px] bg-[var(--surface2)] border border-[var(--border)] rounded-[var(--radius)] text-[var(--text)] outline-none focus:border-[var(--blue)] focus:shadow-[0_0_0_3px_var(--blue-dim)] transition-all" placeholder="seu@email.com" /></div>
                <div className="form-group mb-4"><label className="block text-[12px] font-bold text-[var(--text-muted)] mb-[6px] uppercase tracking-[.06em]">Senha</label><input type="password" id="login-password" className="w-full p-[12px_14px] bg-[var(--surface2)] border border-[var(--border)] rounded-[var(--radius)] text-[var(--text)] outline-none focus:border-[var(--blue)] focus:shadow-[0_0_0_3px_var(--blue-dim)] transition-all" placeholder="••••••••" /></div>
                <button type="submit" className="btn-primary w-full p-[13px] bg-gradient-to-r from-[var(--blue)] to-[var(--cyan)] rounded-[var(--radius)] text-white text-[15px] font-bold cursor-pointer transition-all tracking-[.02em] hover:translate-y-[-1px] hover:shadow-[0_6px_24px_var(--blue-glow)]">Entrar</button>
                <div className="auth-divider text-center text-[var(--text-dim)] text-[13px] my-[14px] relative before:content-[''] before:absolute before:top-1/2 before:w-[40%] before:h-[1px] before:bg-[var(--border)] before:left-0 after:content-[''] after:absolute after:top-1/2 after:w-[40%] after:h-[1px] after:bg-[var(--border)] after:right-0">ou</div>
                <button type="button" className="btn-primary w-full p-[13px] bg-[var(--surface2)] border border-[var(--border)] rounded-[var(--radius)] text-[var(--text)] text-[15px] font-bold cursor-pointer transition-all tracking-[.02em] hover:translate-y-[-1px] hover:shadow-lg" onClick={demoLogin}>🚀 Entrar como Demo</button>
              </form>
            ) : (
              <form onSubmit={handleRegister}>
                <div className="form-group mb-4"><label className="block text-[12px] font-bold text-[var(--text-muted)] mb-[6px] uppercase tracking-[.06em]">Nome</label><input type="text" id="reg-name" className="w-full p-[12px_14px] bg-[var(--surface2)] border border-[var(--border)] rounded-[var(--radius)] text-[var(--text)] outline-none focus:border-[var(--blue)]" placeholder="Seu nome" /></div>
                <div className="form-group mb-4"><label className="block text-[12px] font-bold text-[var(--text-muted)] mb-[6px] uppercase tracking-[.06em]">Email</label><input type="email" id="reg-email" className="w-full p-[12px_14px] bg-[var(--surface2)] border border-[var(--border)] rounded-[var(--radius)] text-[var(--text)] outline-none focus:border-[var(--blue)]" placeholder="seu@email.com" /></div>
                <div className="form-group mb-4"><label className="block text-[12px] font-bold text-[var(--text-muted)] mb-[6px] uppercase tracking-[.06em]">Senha</label><input type="password" id="reg-password" className="w-full p-[12px_14px] bg-[var(--surface2)] border border-[var(--border)] rounded-[var(--radius)] text-[var(--text)] outline-none focus:border-[var(--blue)]" placeholder="Mín. 6 caracteres" /></div>
                <button type="submit" className="btn-primary w-full p-[13px] bg-gradient-to-r from-[var(--blue)] to-[var(--cyan)] rounded-[var(--radius)] text-white text-[15px] font-bold cursor-pointer transition-all hover:translate-y-[-1px] hover:shadow-[0_6px_24px_var(--blue-glow)]">Criar Conta Grátis ✨</button>
              </form>
            )}
          </div>
        </div>
      </div>
    );
  }

  const filteredTools = state.currentFilterCat ? TOOLS.filter(t => t.cat === state.currentFilterCat) : TOOLS;

  return (
    <div id="screen-app" className="screen active flex min-h-screen">
      <div className={`sidebar-overlay ${isSidebarOpen ? 'block' : 'hidden'} fixed inset-0 bg-black/60 z-[99] lg:hidden`} onClick={() => setIsSidebarOpen(false)}></div>
      
      <aside className={`sidebar w-[260px] min-h-screen bg-[var(--surface)] border-r border-[var(--border)] flex flex-col fixed left-0 top-0 bottom-0 z-[100] transition-transform lg:translate-x-0 ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="sidebar-logo p-[20px_20px_16px] border-b border-[var(--border)]">
          <div className="brand flex items-center gap-[10px]">
            <div className="brand-icon w-9 h-9 bg-gradient-to-br from-[var(--blue)] to-[var(--cyan)] rounded-[10px] flex items-center justify-center text-[18px]">🧠</div>
            <div>
              <div className="brand-text font-display font-black text-[14px] bg-gradient-to-r from-[var(--blue)] to-[var(--cyan)] bg-clip-text text-transparent leading-[1.1]">Marketing de Gênios</div>
              <div className="brand-sub text-[10px] text-[var(--text-dim)] tracking-[.08em] uppercase">AI Platform</div>
            </div>
          </div>
        </div>

        <div className="gen-counter m-4 bg-[var(--surface2)] rounded-[var(--radius)] p-[14px] border border-[var(--border)]">
          <div className="gen-counter-top flex justify-between items-center mb-2">
            <span className="gen-label text-[11px] font-bold uppercase tracking-[.08em] text-[var(--text-muted)]">Gerações Restantes</span>
            <span className={`gen-count text-[22px] font-extrabold font-display ${state.user.gens === 0 ? 'zero text-[var(--red)]' : state.user.gens <= 2 ? 'low text-[var(--orange)]' : 'text-[var(--blue)]'}`}>{state.user.gens}</span>
          </div>
          <div className="gen-bar h-[5px] bg-[var(--border)] rounded-[3px] overflow-hidden">
            <div className={`gen-fill h-full transition-all duration-400 ${state.user.gens === 0 ? 'zero' : state.user.gens <= 2 ? 'low' : ''}`} style={{ width: `${(state.user.gens / state.user.maxGens) * 100}%` }}></div>
          </div>
        </div>

        <nav className="sidebar-nav p-[8px_12px] flex-1 overflow-y-auto">
          <div className="nav-section-label text-[10px] font-bold uppercase tracking-[.1em] text-[var(--text-dim)] p-[10px_8px_6px]">Principal</div>
          <button className={`nav-item w-full flex items-center gap-[10px] p-[9px_10px] rounded-[9px] text-[13px] font-medium transition-all mb-[1px] text-left ${state.currentPage === 'tools' ? 'active' : 'text-[var(--text-muted)] hover:bg-[var(--surface2)] hover:text-white'}`} onClick={() => { setState(prev => ({ ...prev, currentPage: 'tools' })); setIsSidebarOpen(false); }}>
            <span className="nav-icon w-5 text-center text-[15px]">⚡</span> Ferramentas
          </button>
          <button className={`nav-item w-full flex items-center gap-[10px] p-[9px_10px] rounded-[9px] text-[13px] font-medium transition-all mb-[1px] text-left ${state.currentPage === 'history' ? 'active' : 'text-[var(--text-muted)] hover:bg-[var(--surface2)] hover:text-white'}`} onClick={() => { setState(prev => ({ ...prev, currentPage: 'history' })); setIsSidebarOpen(false); }}>
            <span className="nav-icon w-5 text-center text-[15px]">📋</span> Histórico
          </button>
          <button className={`nav-item w-full flex items-center gap-[10px] p-[9px_10px] rounded-[9px] text-[13px] font-medium transition-all mb-[1px] text-left ${state.currentPage === 'pricing' ? 'active' : 'text-[var(--text-muted)] hover:bg-[var(--surface2)] hover:text-white'}`} onClick={() => { setState(prev => ({ ...prev, currentPage: 'pricing' })); setIsSidebarOpen(false); }}>
            <span className="nav-icon w-5 text-center text-[15px]">💎</span> Planos <span className="nav-badge ml-auto text-[10px] bg-[var(--blue)] text-white p-[1px_6px] rounded-[20px] font-bold">Ver</span>
          </button>

          <div className="nav-section-label text-[10px] font-bold uppercase tracking-[.1em] text-[var(--text-dim)] p-[10px_8px_6px] mt-2">Categorias</div>
          <button className={`nav-item w-full flex items-center gap-[10px] p-[9px_10px] rounded-[9px] text-[13px] font-medium transition-all mb-[1px] text-left ${state.currentFilterCat === 'video' ? 'active' : 'text-[var(--text-muted)] hover:bg-[var(--surface2)]'}`} onClick={() => setState(prev => ({ ...prev, currentFilterCat: prev.currentFilterCat === 'video' ? null : 'video', currentPage: 'tools' }))}>
            <span className="nav-icon w-5 text-center text-[15px]">🎬</span> Vídeos & Reels
          </button>
          <button className={`nav-item w-full flex items-center gap-[10px] p-[9px_10px] rounded-[9px] text-[13px] font-medium transition-all mb-[1px] text-left ${state.currentFilterCat === 'social' ? 'active' : 'text-[var(--text-muted)] hover:bg-[var(--surface2)]'}`} onClick={() => setState(prev => ({ ...prev, currentFilterCat: prev.currentFilterCat === 'social' ? null : 'social', currentPage: 'tools' }))}>
            <span className="nav-icon w-5 text-center text-[15px]">📱</span> Redes Sociais
          </button>
          <button className={`nav-item w-full flex items-center gap-[10px] p-[9px_10px] rounded-[9px] text-[13px] font-medium transition-all mb-[1px] text-left ${state.currentFilterCat === 'copy' ? 'active' : 'text-[var(--text-muted)] hover:bg-[var(--surface2)]'}`} onClick={() => setState(prev => ({ ...prev, currentFilterCat: prev.currentFilterCat === 'copy' ? null : 'copy', currentPage: 'tools' }))}>
            <span className="nav-icon w-5 text-center text-[15px]">✍️</span> Copywriting
          </button>
          <button className={`nav-item w-full flex items-center gap-[10px] p-[9px_10px] rounded-[9px] text-[13px] font-medium transition-all mb-[1px] text-left ${state.currentFilterCat === 'strategy' ? 'active' : 'text-[var(--text-muted)] hover:bg-[var(--surface2)]'}`} onClick={() => setState(prev => ({ ...prev, currentFilterCat: prev.currentFilterCat === 'strategy' ? null : 'strategy', currentPage: 'tools' }))}>
            <span className="nav-icon w-5 text-center text-[15px]">🎯</span> Estratégia
          </button>
          <button className="nav-item w-full flex items-center gap-[10px] p-[9px_10px] rounded-[9px] text-[13px] font-medium transition-all mb-[1px] text-left text-[var(--text-muted)] hover:bg-[var(--surface2)]" onClick={() => setState(prev => ({ ...prev, currentFilterCat: null, currentPage: 'tools' }))}>
            <span className="nav-icon w-5 text-center text-[15px]">🔄</span> Todas
          </button>
        </nav>

        <div className="sidebar-footer p-3 border-t border-[var(--border)]">
          <div className="user-pill flex items-center gap-[10px] p-[10px] bg-[var(--surface2)] rounded-[var(--radius)] cursor-pointer hover:bg-[var(--border)] transition-all">
            <div className="user-avatar w-8 h-8 bg-gradient-to-br from-[var(--blue)] to-[var(--purple)] rounded-full flex items-center justify-center text-[13px] font-extrabold text-white">{(state.user.name || 'U')[0].toUpperCase()}</div>
            <div className="user-info flex-1 min-w-0">
              <div className="user-name text-[13px] font-semibold truncate">{state.user.name}</div>
              <div className="user-plan text-[11px] text-[var(--text-muted)] capitalize">Plano {state.user.plan}</div>
            </div>
            <button className="logout-btn text-[16px] text-[var(--text-dim)] cursor-pointer hover:text-white transition-all bg-transparent border-none" onClick={logout}>⏻</button>
          </div>
        </div>
      </aside>

      <main className="main-content lg:ml-[260px] flex-1 flex flex-col min-h-screen">
        <header className="topbar p-[16px_28px] flex items-center justify-between border-b border-[var(--border)] bg-[var(--surface)] sticky top-0 z-50">
          <div className="flex items-center gap-3">
            <button className="hamburger lg:hidden text-[var(--text)] text-[22px]" onClick={() => setIsSidebarOpen(true)}>☰</button>
            <div className="topbar-title font-display text-[20px] font-extrabold">
              {state.currentPage === 'tools' && <>Ferramentas <span className="text-[var(--blue)]">AI</span></>}
              {state.currentPage === 'history' && <>Histórico</>}
              {state.currentPage === 'pricing' && <>Planos & <span className="text-[var(--blue)]">Preços</span></>}
            </div>
          </div>
          <button className="btn-upgrade p-[8px_18px] bg-gradient-to-r from-[var(--blue)] to-[var(--cyan)] rounded-[8px] text-white text-[13px] font-bold cursor-pointer transition-all hover:translate-y-[-1px] hover:shadow-[0_4px_16px_var(--blue-glow)]" onClick={() => setState(prev => ({ ...prev, currentPage: 'pricing' }))}>✨ Upgrade</button>
        </header>

        <div className="page-content p-[16px] lg:p-[28px] flex-1">
          {state.currentPage === 'tools' && (
            <div className="page active">
              <div className="section-header mb-5">
                <h2 className="font-display text-[22px] font-extrabold mb-1">🚀 Ferramentas de Criação</h2>
                <p className="text-[var(--text-muted)] text-[14px]">Clique em qualquer ferramenta para gerar conteúdo com IA instantaneamente</p>
              </div>
              <div className="tools-grid grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-[14px]">
                {filteredTools.map(tool => (
                  <div key={tool.id} className="tool-card group bg-[var(--surface)] border border-[var(--border)] rounded-[var(--radius-lg)] p-5 cursor-pointer transition-all relative overflow-hidden hover:border-[var(--blue)] hover:translate-y-[-2px] hover:shadow-[0_8px_24px_rgba(0,0,0,0.4)]" onClick={() => { setState(prev => ({ ...prev, currentTool: tool })); setFieldValues({}); setGenerationResult(''); }}>
                    {tool.badge && <span className={`tool-badge absolute top-3 right-3 text-[9px] font-extrabold p-[2px_7px] rounded-[20px] uppercase tracking-[.06em] ${tool.badge === 'hot' ? 'bg-[rgba(239,68,68,0.15)] text-[#f87171]' : 'bg-[rgba(16,185,129,0.15)] text-[#34d399]'}`}>{tool.badge === 'hot' ? '🔥 Hot' : '✨ Novo'}</span>}
                    <div className={`tool-icon w-11 h-11 rounded-[12px] flex items-center justify-center text-[22px] mb-3 ${tool.color} bg-opacity-10`}>{tool.icon}</div>
                    <div className="tool-name text-[14px] font-bold mb-1">{tool.name}</div>
                    <div className="tool-desc text-[12px] text-[var(--text-muted)] leading-[1.4]">{tool.desc}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {state.currentPage === 'history' && (
            <div className="page active">
              <div className="section-header mb-5">
                <h2 className="font-display text-[22px] font-extrabold mb-1">📋 Histórico de Gerações</h2>
                <p className="text-[var(--text-muted)] text-[14px]">Seus conteúdos gerados recentemente</p>
              </div>
              {state.history.length === 0 ? (
                <div className="history-empty text-center py-[60px] px-5 text-[var(--text-dim)]">
                  <div className="empty-icon text-[48px] mb-3 opacity-50">📋</div>
                  <p>Nenhuma geração ainda.<br />Use uma ferramenta para começar!</p>
                </div>
              ) : (
                <div id="history-list">
                  {state.history.map(item => (
                    <div key={item.id} className="history-item bg-[var(--surface)] border border-[var(--border)] rounded-[var(--radius)] p-4 mb-[10px] cursor-pointer transition-all hover:border-[var(--blue)]" onClick={() => { setState(prev => ({ ...prev, currentTool: TOOLS.find(t => t.name === item.tool) || null })); setGenerationResult(item.content); }}>
                      <div className="history-item-header flex items-center gap-[10px] mb-[6px]">
                        <span>{item.icon}</span>
                        <span className="history-tool-badge text-[11px] font-bold p-[2px_8px] rounded-[6px] bg-[var(--blue-dim)] text-[var(--blue)]">{item.tool}</span>
                        <span className="history-time text-[11px] text-[var(--text-dim)] ml-auto">{item.ts}</span>
                      </div>
                      <div className="history-preview text-[13px] text-[var(--text-muted)] truncate">{item.preview}...</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {state.currentPage === 'pricing' && (
            <div className="page active">
              <div className="section-header mb-5">
                <h2 className="font-display text-[22px] font-extrabold mb-1">💎 Escolha seu Plano</h2>
                <p className="text-[var(--text-muted)] text-[14px]">Escale sua produção de conteúdo com IA</p>
              </div>
              <div className="plans-grid grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {[
                  { name: 'Starter', price: '$9,99', amount: 9.99, features: ['60 gerações por mês', 'Todas as ferramentas', 'Suporte básico'], xFeatures: ['Rollover de gerações'] },
                  { name: 'Pro', price: '$19,99', amount: 19.99, features: ['200 gerações por mês', 'Geração mais rápida', 'Suporte prioritário', 'Todas as ferramentas'], featured: true },
                  { name: 'Ultimate', price: '$29,99', amount: 29.99, features: ['400 gerações por mês', 'Prioridade máxima', 'Tarefas pesadas', 'Atualizações premium'] }
                ].map(plan => (
                  <div key={plan.name} className={`plan-card bg-[var(--surface)] border border-[var(--border)] rounded-[var(--radius-lg)] p-7 relative transition-all hover:-translate-y-[3px] hover:shadow-[0_12px_32px_rgba(0,0,0,0.5)] ${plan.featured ? 'featured border-[var(--blue)] shadow-[0_0_0_1px_var(--blue),0_0_40px_var(--blue-glow)]' : ''}`}>
                    {plan.featured && <div className="plan-badge absolute -top-3 left-1/2 -translate-x-1/2 bg-gradient-to-r from-[var(--blue)] to-[var(--cyan)] text-white text-[11px] font-extrabold p-[3px_14px] rounded-[20px] uppercase tracking-[.08em] whitespace-nowrap">⭐ Mais Popular</div>}
                    <div className={`plan-name font-display text-[18px] font-extrabold mb-[6px] ${plan.featured ? 'text-[var(--blue)]' : ''}`}>{plan.name}</div>
                    <div className="plan-price my-[14px] mb-[18px]">
                      <span className={`amount text-[36px] font-black font-display ${plan.featured ? 'text-[var(--blue)]' : ''}`}>{plan.price}</span>
                      <span className="period text-[var(--text-muted)] text-[14px]">/mês</span>
                    </div>
                    <ul className="plan-features mb-6">
                      {plan.features.map(f => (
                        <li key={f} className="text-[13px] py-[6px] border-b border-[var(--border)] text-[var(--text-muted)] flex items-center gap-2">
                          <span className="check text-[var(--green)]">✓</span> {f}
                        </li>
                      ))}
                      {plan.xFeatures?.map(f => (
                        <li key={f} className="text-[13px] py-[6px] border-b border-[var(--border)] text-[var(--text-muted)] flex items-center gap-2">
                          <span className="check text-[var(--text-dim)]">✗</span> <span className="text-[var(--text-dim)]">{f}</span>
                        </li>
                      ))}
                    </ul>
                    <button className={`btn-plan w-full p-3 rounded-[var(--radius)] text-[14px] font-bold cursor-pointer transition-all ${plan.featured ? 'featured bg-gradient-to-r from-[var(--blue)] to-[var(--cyan)] border-none text-white hover:shadow-[0_6px_20px_var(--blue-glow)]' : 'bg-[var(--surface2)] border border-[var(--border)] text-[var(--text)] hover:border-[var(--blue)] hover:text-[var(--blue)]'}`} onClick={() => handlePlanSelection(plan.name, plan.price, plan.amount)}>Assinar {plan.name}</button>
                  </div>
                ))}
              </div>
              <div className="ppu-card bg-gradient-to-br from-[rgba(245,158,11,0.08)] to-[rgba(251,191,36,0.04)] border border-[rgba(245,158,11,0.3)] rounded-[var(--radius-lg)] p-6 flex flex-col sm:flex-row items-center gap-5 mt-5">
                <div className="ppu-icon text-[40px]">⚡</div>
                <div className="ppu-info text-center sm:text-left">
                  <h3 className="font-display text-[17px] font-extrabold text-[var(--orange)] mb-1">Pacote Extra – Pay Per Use</h3>
                  <p className="text-[13px] text-[var(--text-muted)]">Gerações avulsas quando precisar. Cobrança automática Stripe.<br /><strong className="text-[var(--orange)]">$0,10 por geração adicional</strong></p>
                </div>
                <button className="btn-ppu sm:ml-auto p-[10px_20px] bg-[rgba(245,158,11,0.15)] border border-[rgba(245,158,11,0.4)] rounded-[var(--radius)] text-[var(--orange)] text-[13px] font-bold cursor-pointer transition-all hover:bg-[rgba(245,158,11,0.25)] whitespace-nowrap" onClick={() => handlePlanSelection('Pay Per Use (10 gen)', '$1,00', 1.00)}>Comprar Gerações</button>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* TOOL MODAL */}
      {state.currentTool && (
        <div className="modal-backdrop fixed inset-0 bg-black/75 z-[200] flex items-center justify-center p-5 backdrop-blur-[4px] open" onClick={(e) => (e.target as HTMLElement).id === 'modal-backdrop' && setState(prev => ({ ...prev, currentTool: null }))} id="modal-backdrop">
          <div className="modal bg-[var(--surface)] border border-[var(--border)] rounded-[var(--radius-lg)] w-full max-w-[640px] max-height-[90vh] overflow-y-auto animate-[modalIn_0.2s_ease]">
            <div className="modal-header p-[20px_24px] border-b border-[var(--border)] flex items-center justify-between">
              <div className="flex items-center gap-[10px]">
                <span className="text-[22px]">{state.currentTool.icon}</span>
                <h3 className="font-display text-[18px] font-extrabold">{state.currentTool.name}</h3>
              </div>
              <button className="modal-close bg-transparent border-none text-[var(--text-muted)] text-[22px] cursor-pointer" onClick={() => setState(prev => ({ ...prev, currentTool: null }))}>×</button>
            </div>
            <div className="modal-body p-6">
              <div className="space-y-4">
                {state.currentTool.fields.map((field, idx) => (
                  <div key={field.key} className="form-group">
                    <label className="block text-[12px] font-bold text-[var(--text-muted)] mb-[6px] uppercase tracking-[.06em]">{field.label}</label>
                    {field.type === 'select' ? (
                      <select className="w-full p-[12px_14px] bg-[var(--surface2)] border border-[var(--border)] rounded-[var(--radius)] text-[var(--text)] outline-none focus:border-[var(--blue)]" value={fieldValues[field.key] || ''} onChange={e => setFieldValues(prev => ({ ...prev, [field.key]: e.target.value }))}>
                        <option value="">Selecione...</option>
                        {field.options?.map(o => <option key={o} value={o}>{o}</option>)}
                      </select>
                    ) : (
                      <input type="text" className="w-full p-[12px_14px] bg-[var(--surface2)] border border-[var(--border)] rounded-[var(--radius)] text-[var(--text)] outline-none focus:border-[var(--blue)]" placeholder={field.placeholder} value={fieldValues[field.key] || ''} onChange={e => setFieldValues(prev => ({ ...prev, [field.key]: e.target.value }))} />
                    )}
                  </div>
                ))}
              </div>

              {(isGenerating || generationResult) && (
                <div id="result-section" className="mt-4">
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-[12px] font-bold uppercase tracking-[.05em] text-[var(--text-muted)]">Resultado Gerado pela IA</label>
                  </div>
                  <div className={`result-box bg-[var(--surface2)] border border-[var(--border)] rounded-[var(--radius)] p-4 text-[14px] leading-[1.7] whitespace-pre-wrap min-h-[120px] text-[var(--text)] relative ${isGenerating ? 'loading flex items-center justify-center' : ''}`} id="result-box">
                    {isGenerating ? (
                      <><span className="typing-dot"></span><span className="typing-dot"></span><span className="typing-dot"></span></>
                    ) : (
                      <>
                        <button className="copy-btn absolute top-[10px] right-[10px] p-[5px_12px] bg-[var(--surface)] border border-[var(--border)] rounded-[6px] text-[var(--text-muted)] text-[12px] cursor-pointer hover:border-[var(--blue)] hover:text-[var(--blue)]" onClick={() => { navigator.clipboard.writeText(generationResult); showToast('✅ Copiado!', 'success'); }}>📋 Copiar</button>
                        {generationResult}
                      </>
                    )}
                  </div>
                </div>
              )}
            </div>
            <div className="modal-footer p-[16px_24px] border-t border-[var(--border)] flex gap-2 justify-end">
              <button className="btn-secondary p-[10px_20px] bg-[var(--surface2)] border border-[var(--border)] rounded-[var(--radius)] text-[var(--text-muted)] text-[14px] font-semibold cursor-pointer hover:border-[var(--blue)] hover:text-white" onClick={() => setState(prev => ({ ...prev, currentTool: null }))}>Cancelar</button>
              <button className="btn-generate p-[10px_24px] bg-gradient-to-r from-[var(--blue)] to-[var(--cyan)] rounded-[var(--radius)] text-white text-[14px] font-bold cursor-pointer flex items-center gap-2 hover:shadow-[0_4px_16px_var(--blue-glow)] disabled:opacity-60 disabled:cursor-not-allowed" onClick={runGeneration} disabled={isGenerating}>
                {isGenerating ? <span>⏳ Gerando...</span> : <span>✨ Gerar com IA</span>}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* BLOCKER OVERLAY */}
      {state.user.gens <= 0 && state.currentPage === 'tools' && (
        <div className="blocker-overlay fixed inset-0 bg-[rgba(3,7,18,0.92)] z-[300] flex items-center justify-center p-5 backdrop-blur-[8px] open">
          <div className="blocker-card bg-[var(--surface)] border border-[rgba(239,68,68,0.3)] rounded-[var(--radius-lg)] p-10 max-w-[440px] w-full text-center animate-[modalIn_0.3s_ease]">
            <div className="blocker-icon text-[56px] mb-4">🚫</div>
            <h2 className="font-display text-[22px] font-black mb-[10px]">Limite Atingido</h2>
            <p className="text-[var(--text-muted)] text-[14px] line-height-[1.6] mb-6">Você usou todas as suas <strong>{state.user.maxGens} gerações gratuitas</strong>.<br />Escolha um plano para continuar criando conteúdo incrível com IA.</p>
            <button className="btn-cta w-full p-[13px] bg-gradient-to-r from-[var(--blue)] to-[var(--cyan)] rounded-[var(--radius)] text-white text-[15px] font-bold cursor-pointer hover:shadow-[0_6px_24px_var(--blue-glow)]" onClick={() => setState(prev => ({ ...prev, currentPage: 'pricing' }))}>Ver Planos ✨</button>
          </div>
        </div>
      )}

      {/* STRIPE MOCK OVERLAY */}
      {isStripeOpen && (
        <div className="stripe-overlay fixed inset-0 bg-black/85 z-[400] flex items-center justify-center p-5 backdrop-blur-[6px] open" onClick={(e) => (e.target as HTMLElement).id === 'stripe-overlay' && setIsStripeOpen(false)} id="stripe-overlay">
          <div className="stripe-modal bg-white rounded-[16px] w-full max-w-[440px] overflow-hidden animate-[modalIn_0.25s_ease]">
            {!stripeSuccess ? (
              <div id="stripe-form-wrap">
                <div className="stripe-header bg-[#635bff] p-5 text-white">
                  <div className="stripe-logo-txt text-[20px] font-black tracking-wider mb-1">stripe</div>
                  <div className="stripe-plan-nm text-[14px] opacity-90">{currentPlan?.name}</div>
                  <div className="stripe-price-txt text-[32px] font-black">{currentPlan?.price}</div>
                </div>
                <div className="stripe-body p-6 text-[#1a1a1a]">
                  <div className="stripe-secure flex items-center gap-[6px] text-[11px] text-[#9ca3af] mb-4">🔒 Pagamento 100% seguro via Stripe</div>
                  <div className="stripe-field mb-[14px]">
                    <label className="block text-[11px] font-bold text-[#6b7280] mb-[5px] uppercase tracking-[.05em]">Email</label>
                    <input type="email" className="w-full p-[11px_14px] border border-[#e5e7eb] rounded-[8px] text-[14px] outline-none focus:border-[#635bff]" placeholder="seu@email.com" defaultValue={state.user.email} />
                  </div>
                  <div className="stripe-field mb-[14px]">
                    <label className="block text-[11px] font-bold text-[#6b7280] mb-[5px] uppercase tracking-[.05em]">Número do Cartão</label>
                    <input type="text" className="w-full p-[11px_14px] border border-[#e5e7eb] rounded-[8px] text-[14px] outline-none focus:border-[#635bff]" placeholder="4242 4242 4242 4242" />
                  </div>
                  <div className="stripe-row grid grid-cols-2 gap-3 mb-[14px]">
                    <div className="stripe-field">
                      <label className="block text-[11px] font-bold text-[#6b7280] mb-[5px] uppercase tracking-[.05em]">Validade</label>
                      <input type="text" className="w-full p-[11px_14px] border border-[#e5e7eb] rounded-[8px] text-[14px]" placeholder="MM/AA" />
                    </div>
                    <div className="stripe-field">
                      <label className="block text-[11px] font-bold text-[#6b7280] mb-[5px] uppercase tracking-[.05em]">CVV</label>
                      <input type="text" className="w-full p-[11px_14px] border border-[#e5e7eb] rounded-[8px] text-[14px]" placeholder="123" />
                    </div>
                  </div>
                  <button className="btn-stripe-pay w-full p-[14px] bg-[#635bff] rounded-[10px] text-white text-[15px] font-bold cursor-pointer hover:bg-[#4f46e5] disabled:bg-gray-400" onClick={processStripe}>💳 Pagar Agora</button>
                  <button className="stripe-cancel-btn block text-center w-full mt-3 text-[13px] text-[#9ca3af] cursor-pointer" onClick={() => setIsStripeOpen(false)}>Cancelar</button>
                </div>
              </div>
            ) : (
              <div className="stripe-success text-center p-10">
                <div className="s-icon text-[56px] mb-[14px]">🎉</div>
                <h3 className="text-[20px] font-black text-[#111] mb-2">Pagamento Aprovado!</h3>
                <p className="text-[#6b7280] text-[14px] mb-6">Seu pacote foi ativado com sucesso! Boas criações!</p>
                <button className="btn-stripe-done p-[12px_28px] bg-[#635bff] rounded-[10px] text-white text-[14px] font-bold cursor-pointer" onClick={() => { setIsStripeOpen(false); showToast('🎉 Plano ativado!', 'success'); }}>Continuar Criando ✨</button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TOAST */}
      {toast && (
        <div className={`toast fixed bottom-6 right-6 bg-[var(--surface2)] border border-[var(--border)] rounded-[var(--radius)] p-[14px_18px] text-[14px] font-medium z-[500] flex items-center gap-[10px] animate-[toastIn_0.3s_ease] max-w-[340px] ${toast.type === 'success' ? 'border-[var(--green)]' : toast.type === 'error' ? 'border-[var(--red)]' : ''}`}>
          {toast.msg}
        </div>
      )}
    </div>
  );
}

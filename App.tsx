
import React, { useState, useEffect, useMemo } from 'react';
import { 
  LayoutDashboard, 
  FileText, 
  Users, 
  Settings, 
  Plus, 
  Menu,
  ShieldCheck,
  LogOut,
  BarChart3
} from 'lucide-react';
import { 
  ProductionOrder, 
  Client, 
  Technician
} from './types';
import { supabase } from './lib/supabase';
import Dashboard from './components/Dashboard';
import OPList from './components/OPList';
import OPForm from './components/OPForm';
import ClientList from './components/ClientList';
import TechnicianList from './components/TechnicianList';
import OPDetail from './components/OPDetail';
import InspectionsScreen from './components/InspectionsScreen';
import AnalyticsScreen from './components/AnalyticsScreen';
import Login from './components/Login';

const App: React.FC = () => {
  const [user, setUser] = useState<{ email: string } | null>(null);
  const [view, setView] = useState<'dashboard' | 'ops' | 'clients' | 'techs' | 'inspections' | 'analytics' | 'create-op' | 'edit-op' | 'op-detail'>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [ops, setOps] = useState<ProductionOrder[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [techs, setTechs] = useState<Technician[]>([]);
  const [selectedOpId, setSelectedOpId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // Inicializa sessão e busca dados
  useEffect(() => {
    const initSession = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        setUser({ email: session.user.email! });
        await fetchData();
      }
      setLoading(false);
    };

    initSession();

    const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        setUser({ email: session.user.email! });
        fetchData();
      } else {
        setUser(null);
      }
    });

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [opsRes, clientsRes, techsRes] = await Promise.all([
        supabase.from('production_orders').select('*').order('created_at', { ascending: false }),
        supabase.from('clients').select('*').order('name'),
        supabase.from('technicians').select('*').order('name')
      ]);

      if (opsRes.data) {
        const mappedOps = opsRes.data.map(op => ({
          ...op,
          clientId: op.client_id,
          partType: op.part_type,
          deliveryDate: op.delivery_date,
          activeSteps: op.active_steps,
          currentStepIndex: op.current_step_index,
          createdAt: op.created_at
        }));
        setOps(mappedOps);
      }
      if (clientsRes.data) setClients(clientsRes.data);
      if (techsRes.data) setTechs(techsRes.data);
    } catch (err) {
      console.error('Erro ao buscar dados:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = (userData: { email: string }) => {
    setUser(userData);
    setView('dashboard');
    fetchData();
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setOps([]);
    setClients([]);
    setTechs([]);
  };

  const addOP = async (newOp: ProductionOrder) => {
    const dbOp = {
      id: newOp.id,
      client_id: newOp.clientId,
      part_type: newOp.partType,
      quantity: newOp.quantity,
      delivery_date: newOp.deliveryDate,
      priority: newOp.priority,
      active_steps: newOp.activeSteps,
      // Fix: currentStepIndex is the correct property name on the ProductionOrder type
      current_step_index: newOp.currentStepIndex,
      logs: newOp.logs,
      inspections: newOp.inspections,
      attachments: newOp.attachments,
      status: newOp.status
    };

    const { error } = await supabase.from('production_orders').insert([dbOp]);
    if (!error) {
      setOps(prev => [newOp, ...prev]);
      setView('ops');
    } else {
      console.error('Erro ao criar OP:', error);
      alert('Erro ao salvar no banco de dados.');
    }
  };

  const updateOP = async (updatedOp: ProductionOrder) => {
    const dbOp = {
      client_id: updatedOp.clientId,
      part_type: updatedOp.partType,
      quantity: updatedOp.quantity,
      delivery_date: updatedOp.deliveryDate,
      priority: updatedOp.priority,
      active_steps: updatedOp.activeSteps,
      // Fix: currentStepIndex is the correct property name on the ProductionOrder type
      current_step_index: updatedOp.currentStepIndex,
      logs: updatedOp.logs,
      inspections: updatedOp.inspections,
      attachments: updatedOp.attachments,
      status: updatedOp.status
    };

    const { error } = await supabase.from('production_orders').update(dbOp).eq('id', updatedOp.id);
    if (!error) {
      setOps(prev => prev.map(op => op.id === updatedOp.id ? updatedOp : op));
      setView('ops');
    } else {
      console.error('Erro ao atualizar OP:', error);
    }
  };

  const deleteOP = async (id: string) => {
    if (!confirm('Tem certeza que deseja excluir esta Ordem de Produção? Esta ação não pode ser desfeita.')) return;
    
    const { error } = await supabase.from('production_orders').delete().eq('id', id);
    if (!error) {
      setOps(prev => prev.filter(op => op.id !== id));
      if (selectedOpId === id) setSelectedOpId(null);
      setView('ops');
    } else {
      console.error('Erro ao excluir OP:', error);
      alert('Erro ao excluir a ordem do banco de dados.');
    }
  };

  const addClient = async (client: Client) => {
    const { error } = await supabase.from('clients').insert([client]);
    if (!error) setClients(prev => [...prev, client]);
  };

  const updateClient = async (updatedClient: Client) => {
    const { error } = await supabase.from('clients').update(updatedClient).eq('id', updatedClient.id);
    if (!error) setClients(prev => prev.map(c => c.id === updatedClient.id ? updatedClient : c));
  };

  const removeClient = async (id: string) => {
    const { error } = await supabase.from('clients').delete().eq('id', id);
    if (!error) setClients(prev => prev.filter(c => c.id !== id));
  };

  const addTech = async (tech: Technician) => {
    const { error } = await supabase.from('technicians').insert([tech]);
    if (!error) setTechs(prev => [...prev, tech]);
  };

  const updateTech = async (updatedTech: Technician) => {
    const { error } = await supabase.from('technicians').update(updatedTech).eq('id', updatedTech.id);
    if (!error) setTechs(prev => prev.map(t => t.id === updatedTech.id ? updatedTech : t));
  };

  const removeTech = async (id: string) => {
    const { error } = await supabase.from('technicians').delete().eq('id', id);
    if (!error) setTechs(prev => prev.filter(t => t.id !== id));
  };

  const activeOp = useMemo(() => ops.find(o => o.id === selectedOpId), [ops, selectedOpId]);

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'ops', label: 'Ordens de Produção', icon: FileText },
    { id: 'inspections', label: 'Qualidade', icon: ShieldCheck },
    { id: 'analytics', label: 'Indicadores', icon: BarChart3 },
    { id: 'clients', label: 'Clientes', icon: Users },
    { id: 'techs', label: 'Técnicos', icon: Settings },
  ];

  if (!user) {
    return <Login onLogin={handleLogin} />;
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-gsv-orange border-t-transparent rounded-full animate-spin"></div>
          <p className="text-slate-500 font-bold uppercase tracking-widest text-[10px]">Carregando GSV Montagens...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-slate-50">
      {sidebarOpen && (
        <div className="fixed inset-0 bg-slate-900/50 z-40 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      <aside className={`
        fixed inset-y-0 left-0 z-50 w-64 bg-gsv-blue border-r border-slate-800 transform transition-transform duration-300 lg:translate-x-0 lg:static lg:inset-0
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="flex flex-col h-full">
          <div className="p-6 flex items-center gap-3">
            <div className="bg-gsv-orange p-2 rounded-lg">
              <Settings className="text-white" size={24} />
            </div>
            <div>
              <h1 className="text-lg font-black text-white leading-tight tracking-tight">GSV</h1>
              <p className="text-[10px] font-bold text-gsv-orange uppercase tracking-widest">Montagens</p>
            </div>
          </div>

          <nav className="flex-1 px-4 space-y-1 mt-4">
            {navItems.map(item => (
              <button
                key={item.id}
                onClick={() => { setView(item.id as any); setSidebarOpen(false); }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                  view === item.id 
                  ? 'bg-gsv-orange text-white font-semibold' 
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <item.icon size={20} />
                <span className="text-sm">{item.label}</span>
              </button>
            ))}
          </nav>

          <div className="p-4 border-t border-slate-800">
            <button 
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-red-400 hover:bg-red-950/30 transition-all font-semibold"
            >
              <LogOut size={20} />
              <span className="text-sm">Sair do Sistema</span>
            </button>
          </div>
        </div>
      </aside>

      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 sticky top-0 z-30">
          <div className="flex items-center gap-4">
            <button className="lg:hidden p-2 text-slate-500" onClick={() => setSidebarOpen(true)}>
              <Menu size={24} />
            </button>
            <h2 className="text-sm font-black text-gsv-blue uppercase tracking-widest">
              {navItems.find(n => n.id === view)?.label || 'Detalhes'}
            </h2>
          </div>
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setView('create-op')}
              className="hidden sm:flex items-center gap-2 bg-gsv-orange hover:bg-[#d96a2f] text-white px-4 py-2 rounded-lg transition-colors text-xs font-black uppercase tracking-widest shadow-lg shadow-gsv-orange/20"
            >
              <Plus size={18} />
              Nova OP
            </button>
            <div className="flex flex-col text-right hidden md:block">
              <p className="text-[10px] font-black text-slate-400 uppercase leading-none">Usuário</p>
              <p className="text-xs font-bold text-slate-700">{user.email}</p>
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-auto p-4 md:p-8">
          {view === 'dashboard' && <Dashboard ops={ops} clients={clients} onOpClick={(id) => { setSelectedOpId(id); setView('op-detail'); }} />}
          {view === 'ops' && (
            <OPList 
              ops={ops} 
              onOpClick={(id) => { setSelectedOpId(id); setView('op-detail'); }} 
              onEdit={(id) => { setSelectedOpId(id); setView('edit-op'); }}
              onDelete={deleteOP}
              onNew={() => setView('create-op')}
            />
          )}
          {view === 'create-op' && (
            <OPForm 
              clients={clients} 
              onSubmit={addOP} 
              onCancel={() => setView('ops')} 
              nextOpId={`OP-2025-${(ops.length + 1).toString().padStart(3, '0')}`}
            />
          )}
          {view === 'edit-op' && activeOp && (
            <OPForm 
              initialData={activeOp}
              clients={clients} 
              onSubmit={updateOP} 
              onCancel={() => setView('ops')} 
              nextOpId={activeOp.id}
            />
          )}
          {view === 'clients' && <ClientList clients={clients} onAdd={addClient} onUpdate={updateClient} onDelete={removeClient} />}
          {view === 'techs' && <TechnicianList techs={techs} onAdd={addTech} onUpdate={updateTech} onDelete={removeTech} />}
          {view === 'inspections' && <InspectionsScreen ops={ops} techs={techs} onUpdate={updateOP} onOpClick={(id) => { setSelectedOpId(id); setView('op-detail'); }} />}
          {view === 'analytics' && <AnalyticsScreen ops={ops} />}
          {view === 'op-detail' && activeOp && (
            <OPDetail 
              op={activeOp} 
              clients={clients}
              techs={techs}
              onUpdate={updateOP} 
              onDelete={() => deleteOP(activeOp.id)}
              onBack={() => setView('ops')} 
            />
          )}
        </div>
      </main>
    </div>
  );
};

export default App;


import React, { useMemo } from 'react';
import { ProductionOrder, Client, Priority, InspectionResult } from '../types';
import { Clock, CheckCircle2, AlertTriangle, TrendingUp, ChevronRight, Package, LayoutGrid, ShieldCheck, Activity } from 'lucide-react';
import { PRIORITY_COLORS, PRODUCTION_STEPS } from '../constants';

interface DashboardProps {
  ops: ProductionOrder[];
  clients: Client[];
  onOpClick: (id: string) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ ops, clients, onOpClick }) => {
  const stats = useMemo(() => {
    const total = ops.length;
    const completed = ops.filter(o => o.status === 'Concluído').length;
    const inProduction = ops.filter(o => o.status === 'Em Produção' || o.status === 'Aguardando Inspeção').length;
    const pendingInspections = ops.filter(o => o.status === 'Aguardando Inspeção').length;

    return { total, completed, inProduction, pendingInspections };
  }, [ops]);

  const pipeline = useMemo(() => {
    return PRODUCTION_STEPS.map(step => ({
      ...step,
      ops: ops.filter(o => {
        if (o.status === 'Concluído') return false;
        return o.activeSteps[o.currentStepIndex] === step.id;
      })
    }));
  }, [ops]);

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          label="Total de OPs" 
          value={stats.total} 
          icon={<LayoutGrid className="text-gsv-blue" />} 
          color="bg-slate-50" 
        />
        <StatCard 
          label="Na Produção" 
          value={stats.inProduction} 
          icon={<Activity className="text-gsv-orange" />} 
          color="bg-orange-50" 
        />
        <StatCard 
          label="Qualidade" 
          value={stats.pendingInspections} 
          icon={<ShieldCheck className="text-amber-600" />} 
          color="bg-amber-50" 
        />
        <StatCard 
          label="Finalizadas" 
          value={stats.completed} 
          icon={<CheckCircle2 className="text-slate-600" />} 
          color="bg-slate-100" 
        />
      </div>

      <div className="space-y-4">
        <div className="flex justify-between items-center px-2">
          <h3 className="text-sm font-black text-gsv-blue flex items-center gap-2 uppercase tracking-widest">
            <TrendingUp size={18} className="text-gsv-orange" />
            Fluxo Operacional GSV
          </h3>
        </div>
        <div className="flex gap-4 overflow-x-auto pb-6 custom-scrollbar">
          {pipeline.map(step => (
            <div key={step.id} className="flex-shrink-0 w-80 bg-slate-100/50 rounded-[2.5rem] p-4 border border-slate-200">
              <div className="flex justify-between items-center mb-4 px-3">
                <h4 className="font-black text-slate-700 uppercase text-[9px] tracking-[0.2em] flex items-center gap-3">
                  <span className="w-8 h-8 rounded-2xl bg-white flex items-center justify-center text-[10px] font-black border border-slate-200 shadow-sm text-gsv-orange">{step.ops.length}</span>
                  {step.name}
                </h4>
              </div>
              
              <div className="space-y-3">
                {step.ops.map(op => (
                  <div 
                    key={op.id}
                    onClick={() => onOpClick(op.id)}
                    className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all cursor-pointer group"
                  >
                    <div className="flex justify-between items-start mb-2">
                      <span className="font-black text-gsv-blue group-hover:text-gsv-orange transition-colors tracking-tight text-base">{op.id}</span>
                      <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase ${PRIORITY_COLORS[op.priority]}`}>
                        {op.priority}
                      </span>
                    </div>
                    <p className="text-[10px] text-slate-500 font-bold uppercase truncate mb-4 leading-relaxed">{op.partType}</p>
                    
                    <div className="flex justify-between items-center pt-3 border-t border-slate-50">
                       <p className="text-[9px] font-black text-slate-400 truncate max-w-[100px] uppercase tracking-wider">{clients.find(c => c.id === op.clientId)?.name}</p>
                       {op.status === 'Aguardando Inspeção' ? (
                         <div className="flex items-center gap-1 text-[8px] font-black text-amber-500 bg-amber-50 px-2.5 py-1 rounded-full border border-amber-100">
                           <ShieldCheck size={10} /> LAUDO
                         </div>
                       ) : (
                         <div className="flex items-center gap-1 text-[8px] font-black text-gsv-orange bg-orange-50 px-2.5 py-1 rounded-full border border-orange-100">
                           <Activity size={10} /> ATIVO
                         </div>
                       )}
                    </div>
                  </div>
                ))}
                {step.ops.length === 0 && (
                  <div className="py-12 text-center border-2 border-dashed border-slate-200 rounded-[2rem] opacity-40">
                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Posto Vazio</p>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const StatCard = ({ label, value, icon, color }: { label: string, value: string | number, icon: React.ReactNode, color: string }) => (
  <div className="bg-white p-6 rounded-[2rem] border border-slate-200 shadow-sm flex items-center gap-5 hover:shadow-lg transition-all border-b-4 border-b-slate-100">
    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shadow-inner ${color}`}>
      {React.cloneElement(icon as React.ReactElement, { size: 28 })}
    </div>
    <div className="min-w-0">
      <p className="text-[9px] text-slate-400 font-black uppercase tracking-[0.2em] mb-1">{label}</p>
      <p className="text-2xl font-black text-gsv-blue tracking-tight">{value}</p>
    </div>
  </div>
);

export default Dashboard;

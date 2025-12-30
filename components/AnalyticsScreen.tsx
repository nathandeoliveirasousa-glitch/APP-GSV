
import React, { useMemo } from 'react';
import { ProductionOrder, InspectionResult, Priority } from '../types';
import { 
  TrendingUp, 
  ShieldCheck, 
  Clock, 
  CheckCircle2, 
  BarChart3,
  Zap,
  Target,
  Timer
} from 'lucide-react';
import { PRODUCTION_STEPS } from '../constants';

interface AnalyticsScreenProps {
  ops: ProductionOrder[];
}

const AnalyticsScreen: React.FC<AnalyticsScreenProps> = ({ ops }) => {
  const stats = useMemo(() => {
    const today = new Date();
    
    // 1. Qualidade: Taxa de Aprovação
    const totalInspections = ops.reduce((acc, o) => acc + o.inspections.length, 0);
    const approvedInspections = ops.reduce((acc, o) => acc + o.inspections.filter(i => i.result === InspectionResult.APPROVED).length, 0);
    const approvalRate = totalInspections > 0 ? (approvedInspections / totalInspections) * 100 : 0;

    // 2. Entregas: Atraso vs Pontual
    const totalOpen = ops.filter(o => o.status !== 'Concluído').length;
    const lateOps = ops.filter(o => o.status !== 'Concluído' && new Date(o.deliveryDate) < today).length;
    const punctualityRate = totalOpen > 0 ? ((totalOpen - lateOps) / totalOpen) * 100 : 100;

    // 3. Performance Média por Etapa (Minutos) - Removido estimado
    const stepPerformance = PRODUCTION_STEPS.map(step => {
      const logs = ops.flatMap(o => o.logs.filter(l => l.stepId === step.id && l.actualDuration));
      const avgDuration = logs.length > 0 
        ? logs.reduce((acc, l) => acc + (l.actualDuration || 0), 0) / logs.length 
        : 0;
      return {
        name: step.name,
        avgDuration: Math.round(avgDuration),
      };
    });

    const maxStepDuration = Math.max(...stepPerformance.map(s => s.avgDuration), 1);

    // 4. Tempo Médio de Produção (Total em horas para concluídas)
    const completedOps = ops.filter(o => o.status === 'Concluído');
    const avgProductionTimeHours = completedOps.length > 0
      ? completedOps.reduce((acc, o) => {
          const lastLog = o.logs[o.logs.length - 1];
          if (lastLog && lastLog.endTime) {
            const start = new Date(o.createdAt).getTime();
            const end = new Date(lastLog.endTime).getTime();
            return acc + (end - start) / (1000 * 60 * 60);
          }
          return acc;
        }, 0) / completedOps.length
      : 0;

    // 5. Carga por Prioridade
    const priorityCount = {
      [Priority.URGENT]: ops.filter(o => o.priority === Priority.URGENT).length,
      [Priority.HIGH]: ops.filter(o => o.priority === Priority.HIGH).length,
      [Priority.MEDIUM]: ops.filter(o => o.priority === Priority.MEDIUM).length,
      [Priority.LOW]: ops.filter(o => o.priority === Priority.LOW).length,
    };

    return { 
      totalInspections, 
      approvalRate, 
      lateOps, 
      punctualityRate, 
      stepPerformance, 
      priorityCount, 
      totalOps: ops.length,
      avgProductionTimeHours,
      maxStepDuration
    };
  }, [ops]);

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="bg-gsv-blue text-white p-10 rounded-[2.5rem] shadow-xl relative overflow-hidden">
        <div className="relative z-10">
          <h2 className="text-3xl font-black mb-2 tracking-tighter">Business Intelligence GSV</h2>
          <p className="text-slate-400 max-w-md font-bold text-xs uppercase tracking-widest">
            Análise em tempo real de produtividade, qualidade e prazos.
          </p>
        </div>
        <BarChart3 className="absolute -right-12 -bottom-12 text-slate-800 opacity-20" size={300} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <KPIButton 
          icon={<ShieldCheck className="text-emerald-500" />} 
          label="Taxa de Aprovação" 
          value={`${stats.approvalRate.toFixed(1)}%`}
          subtext={`${stats.totalInspections} inspeções realizadas`}
          progress={stats.approvalRate}
          progressColor="bg-emerald-500"
        />
        <KPIButton 
          icon={<Clock className="text-gsv-orange" />} 
          label="Ordens em Atraso" 
          value={stats.lateOps}
          subtext={`De ${ops.filter(o => o.status !== 'Concluído').length} ordens abertas`}
          progress={stats.punctualityRate}
          progressColor="bg-gsv-orange"
          invertProgress
        />
        <KPIButton 
          icon={<Target className="text-blue-500" />} 
          label="Capacidade Operacional" 
          value={stats.totalOps}
          subtext="Volume total histórico"
          progress={Math.min(100, (stats.totalOps / 50) * 100)}
          progressColor="bg-blue-500"
        />
        <KPIButton 
          icon={<Timer className="text-amber-500" />} 
          label="Tempo Médio de Produção" 
          value={`${stats.avgProductionTimeHours.toFixed(1)}h`}
          subtext="Média entre início e fim (OPs Concluídas)"
          progress={Math.min(100, (stats.avgProductionTimeHours / 48) * 100)} // Escala base 48h
          progressColor="bg-amber-500"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Gráfico de Desempenho por Etapa */}
        <div className="lg:col-span-2 bg-white rounded-[2.5rem] border border-slate-200 p-8 shadow-sm">
          <h3 className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-8 flex items-center gap-2">
            <TrendingUp size={16} className="text-gsv-orange" />
            Performance Média por Etapa (Minutos)
          </h3>
          <div className="space-y-6">
            {stats.stepPerformance.map(step => (
              <div key={step.name} className="space-y-2">
                <div className="flex justify-between items-center text-xs font-bold text-slate-700">
                  <span className="uppercase tracking-tight">{step.name}</span>
                  <span className="text-gsv-blue font-black">{step.avgDuration} min</span>
                </div>
                <div className="w-full bg-slate-100 h-3 rounded-full overflow-hidden flex">
                  <div 
                    className="h-full rounded-full transition-all duration-1000 bg-gsv-blue"
                    style={{ width: `${(step.avgDuration / stats.maxStepDuration) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Carga por Prioridade */}
        <div className="bg-white rounded-[2.5rem] border border-slate-200 p-8 shadow-sm">
          <h3 className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-8 flex items-center gap-2">
            <Zap size={16} className="text-amber-500" />
            Distribuição de Carga
          </h3>
          <div className="space-y-6">
            {Object.entries(stats.priorityCount).map(([p, count]) => (
              <div key={p} className="flex items-center gap-4">
                <div className="flex-1">
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-[10px] font-black uppercase text-slate-500 tracking-tight">{p}</span>
                    <span className="text-xs font-black text-gsv-blue">{count}</span>
                  </div>
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div 
                      className={`h-full transition-all duration-1000 ${
                        p === Priority.URGENT ? 'bg-red-500' : 
                        p === Priority.HIGH ? 'bg-orange-400' : 
                        p === Priority.MEDIUM ? 'bg-blue-500' : 'bg-slate-400'
                      }`}
                      style={{ width: `${((count as number) / (stats.totalOps || 1)) * 100}%` }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-10 p-6 bg-slate-50 rounded-3xl border border-slate-100">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest text-center mb-2">Conclusão de Qualidade</p>
            <div className="flex justify-center items-end gap-1 h-20">
              <div className="w-8 bg-emerald-500 rounded-t-lg transition-all" style={{ height: `${stats.approvalRate}%` }}></div>
              <div className="w-8 bg-red-400 rounded-t-lg transition-all" style={{ height: `${100 - stats.approvalRate}%` }}></div>
            </div>
            <div className="flex justify-center gap-4 mt-4 text-[8px] font-black uppercase tracking-tighter">
              <span className="flex items-center gap-1"><div className="w-2 h-2 bg-emerald-500 rounded-full"></div> APROV</span>
              <span className="flex items-center gap-1"><div className="w-2 h-2 bg-red-400 rounded-full"></div> REPR</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

interface KPIProps {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  subtext: string;
  progress: number;
  progressColor: string;
  invertProgress?: boolean;
}

const KPIButton = ({ icon, label, value, subtext, progress, progressColor }: KPIProps) => (
  <div className="bg-white p-8 rounded-[2rem] border border-slate-200 shadow-sm flex flex-col justify-between hover:shadow-lg transition-all group">
    <div className="flex justify-between items-start mb-4">
      <div className="p-3 bg-slate-50 rounded-2xl group-hover:scale-110 transition-transform">
        {React.cloneElement(icon as React.ReactElement, { size: 24 })}
      </div>
    </div>
    <div>
      <p className="text-[9px] text-slate-400 font-black uppercase tracking-[0.2em] mb-1">{label}</p>
      <p className="text-3xl font-black text-gsv-blue tracking-tighter mb-1">{value}</p>
      <p className="text-[10px] text-slate-500 font-bold uppercase tracking-tight leading-tight">{subtext}</p>
    </div>
    <div className="mt-6">
      <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
        <div 
          className={`h-full transition-all duration-1000 ${progressColor}`}
          style={{ width: `${Math.min(100, progress)}%` }}
        />
      </div>
    </div>
  </div>
);

export default AnalyticsScreen;

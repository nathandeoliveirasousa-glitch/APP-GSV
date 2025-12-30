
import React, { useState } from 'react';
import { ProductionOrder, StepStatus, Technician, InspectionResult, InspectionRecord } from '../types';
import { PRODUCTION_STEPS } from '../constants';
import { ShieldCheck, ChevronRight, Camera, X, AlertCircle, CheckCircle, Search, ClipboardList, History, LayoutList, Maximize2 } from 'lucide-react';

const formatDate = (dateStr: string) => {
  return new Date(dateStr).toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' });
};

interface InspectionsScreenProps {
  ops: ProductionOrder[];
  techs: Technician[];
  onUpdate: (op: ProductionOrder) => void;
  onOpClick: (id: string) => void;
}

const InspectionsScreen: React.FC<InspectionsScreenProps> = ({ ops, techs, onUpdate, onOpClick }) => {
  const [activeTab, setActiveTab] = useState<'pending' | 'history'>('pending');
  const [filter, setFilter] = useState('');
  const [selectedOpId, setSelectedOpId] = useState<string | null>(null);
  const [inspectionPhoto, setInspectionPhoto] = useState<string | null>(null);
  const [viewingPhoto, setViewingPhoto] = useState<string | null>(null);

  const inspectionQueue = ops.filter(op => {
    const isWaiting = op.status === 'Aguardando Inspeção';
    const matchesFilter = op.id.toLowerCase().includes(filter.toLowerCase()) || op.partType.toLowerCase().includes(filter.toLowerCase());
    return isWaiting && matchesFilter;
  });

  const inspectionHistory = ops.flatMap(op => 
    op.inspections.map(insp => ({ ...insp, opId: op.id, partType: op.partType }))
  ).sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

  const handleSaveInspection = (op: ProductionOrder, result: InspectionResult, notes: string, inspectorId: string) => {
    const currentStepId = op.activeSteps[op.currentStepIndex];
    const inspector = techs.find(t => t.id === inspectorId);
    
    const newInspection: InspectionRecord = {
      stepId: currentStepId,
      result,
      notes,
      inspectorName: inspector?.name || 'Sistema',
      timestamp: new Date().toISOString(),
      photoUrl: inspectionPhoto || undefined
    };

    const isLastStep = op.currentStepIndex === op.activeSteps.length - 1;

    const updatedLogs = op.logs.map(l => {
        if (l.stepId === currentStepId && l.status === StepStatus.WAITING_INSPECTION) {
            return { ...l, status: result === InspectionResult.APPROVED ? StepStatus.COMPLETED : StepStatus.REWORK };
        }
        return l;
    });

    if (result === InspectionResult.APPROVED) {
        const nextIndex = isLastStep ? op.currentStepIndex : op.currentStepIndex + 1;
        onUpdate({
          ...op,
          inspections: [...op.inspections, newInspection],
          currentStepIndex: nextIndex,
          logs: updatedLogs,
          status: isLastStep ? 'Concluído' : 'Em Produção'
        });
    } else {
        onUpdate({
          ...op,
          inspections: [...op.inspections, newInspection],
          logs: updatedLogs,
          status: 'Em Produção'
        });
    }
    
    setSelectedOpId(null);
    setInspectionPhoto(null);
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const reader = new FileReader();
      reader.onloadend = () => setInspectionPhoto(reader.result as string);
      reader.readAsDataURL(e.target.files[0]);
    }
  };

  const activeOp = ops.find(o => o.id === selectedOpId);

  return (
    <div className="space-y-6">
      <div className="bg-gsv-blue text-white p-10 rounded-[2.5rem] shadow-xl relative overflow-hidden">
        <div className="relative z-10">
          <h2 className="text-3xl font-black mb-2 tracking-tighter">Centro de Qualidade GSV</h2>
          <p className="text-slate-400 max-w-md font-bold text-xs uppercase tracking-widest">Controle técnico e histórico de conformidade de montagem.</p>
        </div>
        <ShieldCheck className="absolute -right-12 -bottom-12 text-slate-800 opacity-20" size={300} />
      </div>

      <div className="flex bg-white p-1 rounded-2xl border border-slate-200 w-fit">
        <button 
          onClick={() => setActiveTab('pending')}
          className={`px-8 py-3 rounded-xl font-black text-[10px] uppercase tracking-widest flex items-center gap-2 transition-all ${
            activeTab === 'pending' ? 'bg-gsv-blue text-white shadow-lg shadow-gsv-blue/10' : 'text-slate-400 hover:text-slate-600'
          }`}
        >
          <LayoutList size={16} /> Fila Pendente ({inspectionQueue.length})
        </button>
        <button 
          onClick={() => setActiveTab('history')}
          className={`px-8 py-3 rounded-xl font-black text-[10px] uppercase tracking-widest flex items-center gap-2 transition-all ${
            activeTab === 'history' ? 'bg-gsv-blue text-white shadow-lg shadow-gsv-blue/10' : 'text-slate-400 hover:text-slate-600'
          }`}
        >
          <History size={16} /> Histórico GSV
        </button>
      </div>

      {activeTab === 'pending' ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {inspectionQueue.map(op => {
            const stepId = op.activeSteps[op.currentStepIndex];
            const step = PRODUCTION_STEPS.find(s => s.id === stepId);
            return (
              <div key={op.id} className="bg-white rounded-[2rem] border border-slate-200 p-8 flex items-start gap-8 hover:shadow-2xl transition-all border-l-8 border-l-gsv-orange shadow-sm group">
                 <div className="flex-1 space-y-6">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="text-3xl font-black text-gsv-blue leading-none mb-2">{op.id}</h3>
                        <p className="text-slate-400 font-bold uppercase text-[9px] tracking-[0.2em] truncate">{op.partType}</p>
                      </div>
                      <button onClick={() => onOpClick(op.id)} className="p-3 bg-slate-50 rounded-2xl text-slate-300 hover:text-gsv-orange hover:bg-orange-50 transition-all">
                        <ChevronRight size={24}/>
                      </button>
                    </div>
                    
                    <div className="bg-slate-50 p-5 rounded-[1.5rem] border border-slate-100 flex items-center gap-5">
                      <div className="w-14 h-14 rounded-2xl bg-orange-100 text-gsv-orange flex items-center justify-center font-black text-xl shadow-inner">
                          {stepId}
                      </div>
                      <div>
                          <p className="text-[9px] font-black uppercase text-slate-400 tracking-widest">Etapa de Avaliação</p>
                          <p className="text-xl font-black text-slate-800 leading-tight tracking-tight">{step?.name}</p>
                      </div>
                    </div>

                    <button 
                      onClick={() => setSelectedOpId(op.id)}
                      className="w-full py-5 bg-gsv-blue text-white rounded-2xl font-black uppercase tracking-widest text-xs shadow-xl shadow-gsv-blue/10 hover:bg-slate-900 active:scale-95 transition-all flex items-center justify-center gap-3"
                    >
                      <ClipboardList size={20}/> Gerar Laudo Técnico
                    </button>
                 </div>
              </div>
            );
          })}

          {inspectionQueue.length === 0 && (
             <div className="col-span-full py-24 text-center bg-white rounded-[2.5rem] border-2 border-dashed border-slate-200 shadow-sm">
               <CheckCircle className="text-emerald-500 mx-auto mb-6" size={56} />
               <p className="text-gsv-blue font-black text-2xl tracking-tight">Tudo em Conformidade!</p>
               <p className="text-slate-400 font-bold text-[10px] uppercase tracking-widest mt-2">Nenhuma inspeção pendente no momento.</p>
             </div>
          )}
        </div>
      ) : (
        <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-sm overflow-hidden">
           <div className="overflow-x-auto">
             <table className="w-full text-left">
               <thead>
                 <tr className="bg-slate-50 text-[10px] font-black uppercase text-slate-400 tracking-widest border-b">
                   <th className="px-8 py-5">Data/Hora</th>
                   <th className="px-8 py-5">OP / Referência</th>
                   <th className="px-8 py-5">Posto</th>
                   <th className="px-8 py-5">Veredito</th>
                   <th className="px-8 py-5">Responsável</th>
                   <th className="px-8 py-5 text-center">Fotos</th>
                 </tr>
               </thead>
               <tbody className="divide-y divide-slate-100">
                 {inspectionHistory.map((insp, idx) => (
                   <tr key={idx} className="hover:bg-slate-50 transition-all group">
                     <td className="px-8 py-5 text-xs font-bold text-slate-500">
                       {formatDate(insp.timestamp)}
                     </td>
                     <td className="px-8 py-5">
                       <p className="text-base font-black text-gsv-blue">{insp.opId}</p>
                       <p className="text-[10px] text-slate-400 font-bold uppercase truncate max-w-[150px]">{insp.partType}</p>
                     </td>
                     <td className="px-8 py-5 font-black text-xs text-slate-700 uppercase">
                       {PRODUCTION_STEPS.find(s => s.id === insp.stepId)?.name}
                     </td>
                     <td className="px-8 py-5">
                       <span className={`px-2.5 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest ${
                         insp.result === InspectionResult.APPROVED ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'
                       }`}>
                         {insp.result}
                       </span>
                     </td>
                     <td className="px-8 py-5 text-[10px] font-black text-slate-600 uppercase">
                       {insp.inspectorName}
                     </td>
                     <td className="px-8 py-5 text-center">
                       {insp.photoUrl ? (
                         <button 
                            onClick={() => setViewingPhoto(insp.photoUrl!)}
                            className="p-2.5 bg-slate-100 rounded-xl text-slate-400 hover:text-gsv-orange hover:bg-orange-50 transition-all"
                         >
                           <Camera size={20}/>
                         </button>
                       ) : (
                         <span className="text-[10px] text-slate-300 font-bold uppercase">N/A</span>
                       )}
                     </td>
                   </tr>
                 ))}
                 {inspectionHistory.length === 0 && (
                   <tr>
                     <td colSpan={6} className="px-8 py-20 text-center text-slate-300 font-bold uppercase text-xs">Nenhum registro encontrado.</td>
                   </tr>
                 )}
               </tbody>
             </table>
           </div>
        </div>
      )}

      {selectedOpId && activeOp && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-md">
           <div className="bg-white rounded-[2.5rem] w-full max-w-lg shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
              <div className="p-8 bg-gsv-blue border-b border-slate-800 flex justify-between items-center">
                <div>
                  <h2 className="text-2xl font-black text-white">Inspeção Técnica GSV</h2>
                  <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-1">{activeOp.id} • {PRODUCTION_STEPS.find(s => s.id === activeOp.activeSteps[activeOp.currentStepIndex])?.name}</p>
                </div>
                <button onClick={() => { setSelectedOpId(null); setInspectionPhoto(null); }} className="p-3 bg-white/10 rounded-full text-white transition-all"><X size={20}/></button>
              </div>

              <div className="p-10 space-y-8">
                <div className="grid grid-cols-2 gap-4">
                  <button 
                    onClick={() => (document.getElementById('res-val') as HTMLInputElement).value = InspectionResult.APPROVED}
                    className="py-6 rounded-3xl border-2 font-black text-[10px] uppercase tracking-widest focus:bg-emerald-50 focus:border-emerald-500 focus:text-emerald-700 transition-all flex flex-col items-center gap-3 group"
                  >
                    <CheckCircle className="text-slate-300 group-focus:text-emerald-500" size={32} /> Aprovado
                  </button>
                  <button 
                    onClick={() => (document.getElementById('res-val') as HTMLInputElement).value = InspectionResult.REJECTED}
                    className="py-6 rounded-3xl border-2 font-black text-[10px] uppercase tracking-widest focus:bg-red-50 focus:border-red-500 focus:text-red-700 transition-all flex flex-col items-center gap-3 group"
                  >
                    <AlertCircle className="text-slate-300 group-focus:text-red-500" size={32} /> Reprovado
                  </button>
                  <input type="hidden" id="res-val" defaultValue={InspectionResult.APPROVED} />
                </div>

                <div className="space-y-4">
                   <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-1">Anexo Fotográfico</label>
                   <div className="flex gap-4">
                      <label className="w-24 h-24 bg-slate-50 border-2 border-dashed border-slate-200 rounded-3xl flex items-center justify-center cursor-pointer hover:border-gsv-orange hover:bg-orange-50 transition-all text-slate-300">
                        <Camera size={28}/>
                        <input type="file" accept="image/*" className="hidden" onChange={handlePhotoUpload} />
                      </label>
                      {inspectionPhoto && (
                        <div className="relative w-24 h-24 rounded-3xl overflow-hidden border-2 border-gsv-orange shadow-lg">
                          <img src={inspectionPhoto} className="w-full h-full object-cover" />
                          <button onClick={() => setInspectionPhoto(null)} className="absolute top-1 right-1 bg-white/90 p-1.5 rounded-lg text-red-500 shadow-sm"><X size={14}/></button>
                        </div>
                      )}
                   </div>
                </div>

                <div className="space-y-2">
                   <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-1">Observações Técnicas</label>
                   <textarea id="insp-notes" className="w-full p-5 bg-slate-50 border border-slate-200 rounded-2xl h-32 outline-none font-bold text-slate-700 text-sm" placeholder="Descreva os pontos de atenção..."></textarea>
                </div>

                <div className="space-y-2">
                   <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-1">Inspetor Solicitado</label>
                   <select id="insp-tech" className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none font-black text-gsv-blue text-xs uppercase">
                     {techs.map(t => <option key={t.id} value={t.id}>{t.name} ({t.role})</option>)}
                   </select>
                </div>

                <button 
                  onClick={() => {
                    const r = (document.getElementById('res-val') as HTMLInputElement).value as InspectionResult;
                    const n = (document.getElementById('insp-notes') as HTMLTextAreaElement).value;
                    const t = (document.getElementById('insp-tech') as HTMLSelectElement).value;
                    handleSaveInspection(activeOp, r, n, t);
                  }}
                  className="w-full py-5 bg-gsv-orange text-white rounded-[1.5rem] font-black uppercase tracking-[0.2em] text-xs shadow-2xl shadow-gsv-orange/20 hover:scale-[1.02] active:scale-95 transition-all"
                >
                  Confirmar e Assinar
                </button>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

export default InspectionsScreen;

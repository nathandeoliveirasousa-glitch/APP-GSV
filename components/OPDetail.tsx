
import React, { useState } from 'react';
import { 
  ProductionOrder, 
  Client, 
  Technician, 
  StepStatus, 
  InspectionResult,
  InspectionRecord,
  Attachment,
  StepLog
} from '../types';
import { PRODUCTION_STEPS, PRIORITY_COLORS } from '../constants';
import { 
  ArrowLeft, 
  Clock, 
  Calendar, 
  User, 
  CheckCircle2, 
  AlertCircle, 
  Camera,
  Play,
  Square,
  ClipboardCheck,
  ShieldCheck,
  TrendingUp,
  Edit2,
  Paperclip,
  X,
  Plus,
  FileText,
  Search,
  Maximize2,
  Download,
  Package,
  Trash2
} from 'lucide-react';

const formatDate = (dateStr: string | undefined) => {
  if (!dateStr) return '---';
  return new Date(dateStr).toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' });
};

const toLocalDateTimeInput = (dateStr: string | undefined) => {
  if (!dateStr) return "";
  const date = new Date(dateStr);
  const tzOffset = date.getTimezoneOffset() * 60000;
  const localISOTime = new Date(date.getTime() - tzOffset).toISOString().slice(0, 16);
  return localISOTime;
};

interface OPDetailProps {
  op: ProductionOrder;
  clients: Client[];
  techs: Technician[];
  onUpdate: (op: ProductionOrder) => void;
  onDelete: () => void;
  onBack: () => void;
}

const OPDetail: React.FC<OPDetailProps> = ({ op, clients, techs, onUpdate, onDelete, onBack }) => {
  const [showInspectionForm, setShowInspectionForm] = useState(false);
  const [editTimeStep, setEditTimeStep] = useState<number | null>(null);
  const [inspectionPhoto, setInspectionPhoto] = useState<string | null>(null);
  const [viewingPhoto, setViewingPhoto] = useState<string | null>(null);
  const client = clients.find(c => c.id === op.clientId);

  const currentStepId = op.activeSteps[op.currentStepIndex];
  const currentStep = PRODUCTION_STEPS.find(s => s.id === currentStepId);
  
  const handleStartStep = () => {
    const newLog: StepLog = {
      stepId: currentStepId,
      startTime: new Date().toISOString(),
      status: StepStatus.IN_PROGRESS,
    };
    onUpdate({ ...op, status: 'Em Produção', logs: [...op.logs, newLog] });
  };

  const handleCompleteStep = () => {
    const now = new Date();
    const logIndex = op.logs.findIndex(l => l.stepId === currentStepId && l.status === StepStatus.IN_PROGRESS);
    if (logIndex === -1) return;

    const startTime = new Date(op.logs[logIndex].startTime!);
    const durationMin = Math.round((now.getTime() - startTime.getTime()) / 60000);

    const updatedLogs = [...op.logs];
    updatedLogs[logIndex] = { 
      ...updatedLogs[logIndex], 
      endTime: now.toISOString(), 
      status: StepStatus.WAITING_INSPECTION,
      actualDuration: durationMin
    };

    onUpdate({ 
      ...op, 
      status: 'Aguardando Inspeção',
      logs: updatedLogs 
    });
    
    setShowInspectionForm(true);
  };

  const handleSaveInspection = (result: InspectionResult, notes: string, inspectorId: string) => {
    const inspector = techs.find(t => t.id === inspectorId);
    const newInspection: InspectionRecord = {
      stepId: currentStepId,
      result,
      notes,
      inspectorName: inspector?.name || 'Desconhecido',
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
    
    setShowInspectionForm(false);
    setInspectionPhoto(null);
  };

  const handleTimeUpdate = (stepId: number, start: string, end: string) => {
    const startDate = new Date(start);
    const endDate = new Date(end);
    const duration = Math.round((endDate.getTime() - startDate.getTime()) / 60000);

    const updatedLogs = op.logs.map(l => {
      if (l.stepId === stepId) {
        return { ...l, startTime: startDate.toISOString(), endTime: endDate.toISOString(), actualDuration: duration };
      }
      return l;
    });

    onUpdate({ ...op, logs: updatedLogs });
    setEditTimeStep(null);
  };

  const handleAddAttachment = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onloadend = () => {
        const newAtt: Attachment = {
          id: Math.random().toString(36).substr(2, 9),
          name: file.name,
          url: reader.result as string,
          type: file.type,
          timestamp: new Date().toISOString()
        };
        onUpdate({ ...op, attachments: [...op.attachments, newAtt] });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleInspectionPhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onloadend = () => {
        setInspectionPhoto(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="space-y-6 pb-20">
      <div className="flex justify-between items-center">
        <button onClick={onBack} className="flex items-center gap-2 text-slate-400 hover:text-gsv-blue font-black text-xs uppercase tracking-widest transition-colors">
          <ArrowLeft size={16} /> Voltar para lista
        </button>
        <button 
          onClick={onDelete}
          className="flex items-center gap-2 text-red-400 hover:text-red-600 font-black text-xs uppercase tracking-widest transition-colors"
        >
          <Trash2 size={16} /> Excluir O.P.
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-white rounded-[2rem] border border-slate-200 shadow-sm p-8">
            <div className="flex justify-between items-start mb-8">
              <div>
                <span className={`px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest ${PRIORITY_COLORS[op.priority]}`}>
                  {op.priority}
                </span>
                <h1 className="text-4xl font-black text-gsv-blue mt-3 tracking-tighter">{op.id}</h1>
                <p className="text-slate-500 font-bold uppercase text-[10px] tracking-widest mt-1">{op.partType}</p>
              </div>
              <div className="text-right">
                <p className="text-[10px] text-slate-400 uppercase font-black tracking-widest">Estado Atual</p>
                <p className={`text-xl font-black uppercase tracking-tighter mt-1 ${
                  op.status === 'Aguardando Inspeção' ? 'text-amber-500' : 
                  op.status === 'Concluído' ? 'text-emerald-600' : 'text-gsv-orange'
                }`}>
                  {op.status}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 pt-8 border-t border-slate-100">
              <InfoItem label="Cliente" value={client?.name || 'N/A'} icon={<User size={14}/>}/>
              <InfoItem label="Qtd." value={`${op.quantity} un`} icon={<Package size={14}/>}/>
              <InfoItem label="Abertura" value={new Date(op.createdAt).toLocaleDateString('pt-BR')} icon={<Calendar size={14}/>}/>
              <InfoItem label="Entrega" value={new Date(op.deliveryDate).toLocaleDateString('pt-BR')} icon={<Clock size={14}/>}/>
            </div>
          </div>

          <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-sm p-10">
            <h3 className="font-black text-gsv-blue mb-10 flex items-center gap-3 uppercase text-xs tracking-widest">
              <ClipboardCheck size={22} className="text-gsv-orange" />
              Linha de Montagem GSV
            </h3>
            <div className="relative space-y-12 pl-4">
              {op.activeSteps.map((stepId, idx) => {
                const step = PRODUCTION_STEPS.find(s => s.id === stepId);
                const isCurrent = idx === op.currentStepIndex && op.status !== 'Concluído';
                const isCompleted = idx < op.currentStepIndex || op.status === 'Concluído';
                const log = op.logs.find(l => l.stepId === stepId);
                
                return (
                  <div key={stepId} className="flex gap-8 items-start relative group">
                    {idx < op.activeSteps.length - 1 && (
                      <div className={`absolute left-[23px] top-12 bottom-[-48px] w-[2px] ${isCompleted ? 'bg-emerald-500' : 'bg-slate-100'}`} />
                    )}
                    
                    <div className={`w-12 h-12 rounded-2xl shrink-0 flex items-center justify-center z-10 font-black text-base transition-all ${
                      isCurrent && op.status === 'Aguardando Inspeção' ? 'bg-amber-500 text-white shadow-xl ring-8 ring-amber-50 scale-110' :
                      isCurrent ? 'bg-gsv-orange text-white shadow-xl ring-8 ring-orange-50 scale-110' : 
                      isCompleted ? 'bg-emerald-500 text-white' : 
                      'bg-slate-100 text-slate-400 border border-slate-200 shadow-inner'
                    }`}>
                      {isCompleted ? <CheckCircle2 size={24} /> : stepId}
                    </div>

                    <div className="flex-1 pt-1.5">
                      <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-4">
                        <div>
                          <p className={`font-black text-xl tracking-tight ${isCurrent ? 'text-gsv-blue' : isCompleted ? 'text-slate-700' : 'text-slate-400'}`}>
                            {step?.name}
                          </p>
                          {log?.startTime && (
                            <div className="mt-3 flex flex-wrap gap-4">
                               <div className="flex items-center gap-2 text-[9px] text-slate-400 font-black uppercase tracking-widest bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-100">
                                 <Clock size={12} className="text-gsv-orange" /> Início: <span className="text-slate-700">{formatDate(log.startTime)}</span>
                               </div>
                               {log.endTime && (
                                 <div className="flex items-center gap-2 text-[9px] text-slate-400 font-black uppercase tracking-widest bg-emerald-50 px-3 py-1.5 rounded-lg border border-emerald-100">
                                   <CheckCircle2 size={12} className="text-emerald-500" /> Fim: <span className="text-slate-700">{formatDate(log.endTime)}</span>
                                 </div>
                               )}
                            </div>
                          )}
                          {log?.status === StepStatus.WAITING_INSPECTION && op.status !== 'Concluído' && (
                            <span className="inline-block mt-4 px-4 py-1.5 rounded-xl bg-amber-50 text-amber-600 text-[8px] font-black uppercase tracking-widest border border-amber-100 shadow-sm">
                              Aguardando Laudo Técnico
                            </span>
                          )}
                        </div>
                        
                        <div className="flex gap-2 shrink-0">
                          {log && (
                            <button 
                               onClick={() => setEditTimeStep(stepId)}
                               className="p-3 text-slate-300 hover:text-gsv-blue hover:bg-slate-50 rounded-[1rem] transition-all"
                               title="Ajustar Tempos"
                            >
                               <Edit2 size={18} />
                            </button>
                          )}
                          {isCurrent && op.status !== 'Concluído' && (
                            <div className="flex gap-2">
                              {log?.status === StepStatus.IN_PROGRESS ? (
                                <button onClick={handleCompleteStep} className="bg-gsv-blue text-white px-6 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest flex items-center gap-2 hover:bg-slate-900 transition-all shadow-xl shadow-gsv-blue/20">
                                  <Square size={14} fill="white" /> Finalizar
                                </button>
                              ) : log?.status === StepStatus.WAITING_INSPECTION ? (
                                <button onClick={() => setShowInspectionForm(true)} className="bg-amber-500 text-white px-6 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest flex items-center gap-2 hover:bg-amber-600 transition-all shadow-xl shadow-amber-500/10">
                                  <ShieldCheck size={14} /> Inspecionar
                                </button>
                              ) : (
                                <button onClick={handleStartStep} className="bg-gsv-orange text-white px-6 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest flex items-center gap-2 hover:bg-[#d96a2f] transition-all shadow-xl shadow-gsv-orange/20">
                                  <Play size={14} fill="currentColor" /> Iniciar
                                </button>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="space-y-8">
          <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-sm p-8">
            <h3 className="font-black text-gsv-blue mb-8 flex items-center gap-3 uppercase text-[10px] tracking-widest">
              <ShieldCheck size={22} className="text-gsv-blue" />
              Certificações de Qualidade
            </h3>
            <div className="space-y-6">
              {op.inspections.length > 0 ? op.inspections.map((insp, i) => (
                <div key={i} className="p-6 rounded-3xl border bg-slate-50 border-slate-100 relative group hover:shadow-lg transition-all border-l-4 border-l-gsv-blue">
                  <div className="flex justify-between items-start mb-4">
                    <p className="text-[9px] font-black uppercase text-slate-400 tracking-widest">
                      {PRODUCTION_STEPS.find(s => s.id === insp.stepId)?.name}
                    </p>
                    <span className={`text-[8px] font-black px-3 py-1 rounded-full uppercase tracking-widest ${
                      insp.result === InspectionResult.APPROVED ? 'bg-emerald-600 text-white' : 'bg-red-600 text-white'
                    }`}>
                      {insp.result}
                    </span>
                  </div>
                  {insp.photoUrl && (
                    <div className="mb-4 rounded-2xl overflow-hidden border border-slate-200 relative group cursor-pointer shadow-sm" onClick={() => setViewingPhoto(insp.photoUrl!)}>
                        <img src={insp.photoUrl} className="w-full h-40 object-cover transition-transform duration-500 group-hover:scale-110" alt="Evidência" />
                        <div className="absolute inset-0 bg-gsv-blue/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-[2px]">
                            <Maximize2 size={24} className="text-white" />
                        </div>
                    </div>
                  )}
                  <p className="text-xs font-bold text-slate-700 italic leading-relaxed bg-white/80 p-4 rounded-2xl border border-slate-100">"{insp.notes}"</p>
                  <div className="flex justify-between items-center mt-5 pt-4 border-t border-slate-200">
                    <div className="flex flex-col">
                      <p className="text-[8px] text-slate-400 font-black uppercase tracking-widest">Inspetor</p>
                      <p className="text-[10px] text-gsv-blue font-black uppercase">{insp.inspectorName}</p>
                    </div>
                    <p className="text-[9px] text-slate-400 font-bold">{new Date(insp.timestamp).toLocaleDateString('pt-BR')}</p>
                  </div>
                </div>
              )) : (
                <div className="p-16 text-center text-slate-300 border-2 border-dashed border-slate-100 rounded-[2rem] italic text-xs font-bold uppercase tracking-widest">
                  Nenhum laudo emitido
                </div>
              )}
            </div>
          </div>

          <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-sm p-8">
            <div className="flex justify-between items-center mb-6">
              <h3 className="font-black text-gsv-blue flex items-center gap-3 uppercase text-[10px] tracking-widest">
                <Paperclip size={18} className="text-slate-400" />
                Anexos GSV
              </h3>
              <label className="cursor-pointer p-2 bg-slate-50 text-gsv-orange rounded-xl hover:bg-orange-50 transition-all border border-slate-100">
                <Plus size={18} />
                <input type="file" className="hidden" onChange={handleAddAttachment} />
              </label>
            </div>
            <div className="grid grid-cols-3 gap-3">
               {op.attachments.map(att => (
                 <div key={att.id} className="relative aspect-square rounded-2xl overflow-hidden border border-slate-100 group shadow-sm bg-slate-50 hover:shadow-lg transition-all">
                    {att.type.startsWith('image/') ? (
                      <img src={att.url} alt={att.name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center p-2 text-center">
                        <FileText size={20} className="text-slate-300 mb-1" />
                        <span className="text-[7px] font-black text-slate-500 break-all uppercase leading-tight">{att.name}</span>
                      </div>
                    )}
                    <button 
                      onClick={() => onUpdate({ ...op, attachments: op.attachments.filter(a => a.id !== att.id)})}
                      className="absolute top-1 right-1 p-1 bg-white/95 text-red-500 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity shadow-sm"
                    >
                      <X size={12} />
                    </button>
                    <a href={att.url} download={att.name} className="absolute inset-0 z-0" />
                 </div>
               ))}
            </div>
            {op.attachments.length === 0 && (
              <p className="text-center text-[10px] font-bold text-slate-300 uppercase py-6">Sem arquivos vinculados</p>
            )}
          </div>
        </div>
      </div>

      {/* MODAL: LIGHTBOX */}
      {viewingPhoto && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/95 backdrop-blur-lg transition-all animate-in fade-in duration-300">
            <button 
                onClick={() => setViewingPhoto(null)} 
                className="absolute top-8 right-8 p-4 bg-white/10 hover:bg-white/20 text-white rounded-full transition-all border border-white/10"
            >
                <X size={28} />
            </button>
            <div className="max-w-5xl max-h-[90vh] animate-in zoom-in-95 duration-300">
                <img src={viewingPhoto} className="max-w-full max-h-[85vh] rounded-3xl shadow-[0_0_100px_rgba(0,0,0,0.5)] object-contain border border-white/20" alt="Evidência" />
            </div>
        </div>
      )}

      {/* MODAL: INSPECTION FORM */}
      {showInspectionForm && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-md">
           <div className="bg-white rounded-[2.5rem] w-full max-w-lg shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
              <div className="p-8 bg-gsv-blue border-b border-slate-800 flex justify-between items-center">
                <div>
                  <h2 className="text-2xl font-black text-white">Laudo Técnico GSV</h2>
                  <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-1">{op.id} • {currentStep?.name}</p>
                </div>
                <button onClick={() => { setShowInspectionForm(false); setInspectionPhoto(null); }} className="p-3 bg-white/10 rounded-full text-white hover:bg-white/20 transition-all"><X size={20}/></button>
              </div>

              <div className="p-10 space-y-8">
                <div className="grid grid-cols-2 gap-4">
                  <button 
                    onClick={() => {
                        handleSaveInspection(InspectionResult.APPROVED, (document.getElementById('insp-notes-modal') as HTMLTextAreaElement).value, (document.getElementById('insp-tech-modal') as HTMLSelectElement).value);
                    }}
                    className="py-6 rounded-3xl border-2 border-slate-100 hover:border-emerald-500 hover:bg-emerald-50 font-black text-xs uppercase tracking-widest transition-all flex flex-col items-center gap-3 group"
                  >
                    <CheckCircle2 className="text-slate-300 group-hover:text-emerald-500" size={32} /> Aprovado
                  </button>
                  <button 
                    onClick={() => {
                        handleSaveInspection(InspectionResult.REJECTED, (document.getElementById('insp-notes-modal') as HTMLTextAreaElement).value, (document.getElementById('insp-tech-modal') as HTMLSelectElement).value);
                    }}
                    className="py-6 rounded-3xl border-2 border-slate-100 hover:border-red-500 hover:bg-red-50 font-black text-xs uppercase tracking-widest transition-all flex flex-col items-center gap-3 group"
                  >
                    <AlertCircle className="text-slate-300 group-hover:text-red-500" size={32} /> Reprovado
                  </button>
                </div>

                <div className="space-y-4">
                   <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-1">Captura de Evidência</label>
                   <div className="flex gap-4">
                      <label className="w-24 h-24 bg-slate-50 border-2 border-dashed border-slate-200 rounded-3xl flex items-center justify-center cursor-pointer hover:border-gsv-orange hover:bg-orange-50 transition-all text-slate-300">
                        <Camera size={28}/>
                        <input type="file" accept="image/*" className="hidden" onChange={handleInspectionPhoto} />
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
                   <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-1">Relatório de Conformidade</label>
                   <textarea id="insp-notes-modal" className="w-full p-5 bg-slate-50 border border-slate-200 rounded-2xl h-32 outline-none focus:ring-4 focus:ring-gsv-orange/10 transition-all font-bold text-slate-700 text-sm" placeholder="Descreva os detalhes da análise..."></textarea>
                </div>

                <div className="space-y-2">
                   <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-1">Inspetor Responsável</label>
                   <select id="insp-tech-modal" className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-4 focus:ring-gsv-orange/10 transition-all font-black text-gsv-blue uppercase text-xs">
                     {techs.map(t => <option key={t.id} value={t.id}>{t.name} ({t.role})</option>)}
                   </select>
                </div>
              </div>
           </div>
        </div>
      )}

      {/* MODAL: TIME UPDATE */}
      {editTimeStep !== null && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-md">
          <div className="bg-white rounded-[2.5rem] w-full max-w-md shadow-2xl overflow-hidden">
            <div className="p-8 bg-gsv-blue border-b border-slate-800 flex justify-between items-center">
              <div>
                <h2 className="text-2xl font-black text-white">Retificação de Tempo</h2>
                <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-1">
                  {PRODUCTION_STEPS.find(s => s.id === editTimeStep)?.name}
                </p>
              </div>
              <button onClick={() => setEditTimeStep(null)} className="p-2.5 bg-white/10 rounded-full text-white transition-all"><X size={20}/></button>
            </div>
            <div className="p-10 space-y-8">
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-1">Novo Horário de Início</label>
                <input 
                  type="datetime-local" 
                  id="edit-start"
                  defaultValue={toLocalDateTimeInput(op.logs.find(l => l.stepId === editTimeStep)?.startTime)}
                  className="w-full p-5 bg-slate-50 border border-slate-200 rounded-2xl outline-none font-black text-gsv-blue"
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-1">Novo Horário de Término</label>
                <input 
                  type="datetime-local" 
                  id="edit-end"
                  defaultValue={toLocalDateTimeInput(op.logs.find(l => l.stepId === editTimeStep)?.endTime)}
                  className="w-full p-5 bg-slate-50 border border-slate-200 rounded-2xl outline-none font-black text-gsv-blue"
                />
              </div>
              <button 
                onClick={() => {
                  const start = (document.getElementById('edit-start') as HTMLInputElement).value;
                  const end = (document.getElementById('edit-end') as HTMLInputElement).value;
                  handleTimeUpdate(editTimeStep, start, end);
                }}
                className="w-full py-5 bg-gsv-orange text-white rounded-2xl font-black uppercase tracking-widest text-xs shadow-xl shadow-gsv-orange/20 hover:scale-[1.02] active:scale-95 transition-all"
              >
                Atualizar Cronometria
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const InfoItem = ({ label, value, icon }: { label: string, value: string, icon: React.ReactNode }) => (
  <div>
    <p className="text-[9px] text-slate-400 uppercase font-black flex items-center gap-2 mb-1.5 tracking-widest">
      {icon} {label}
    </p>
    <p className="text-sm font-black text-gsv-blue truncate">{value}</p>
  </div>
);

export default OPDetail;

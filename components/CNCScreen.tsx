
import React, { useState } from 'react';
import { ProductionOrder, StepStatus } from '../types';
import { Scissors, Play, CheckCircle, Clock, Search, ChevronRight, Plus, ListFilter, AlertCircle } from 'lucide-react';

interface CNCScreenProps {
  ops: ProductionOrder[];
  onUpdate: (op: ProductionOrder) => void;
  onOpClick: (id: string) => void;
}

const CNCScreen: React.FC<CNCScreenProps> = ({ ops, onUpdate, onOpClick }) => {
  const [filter, setFilter] = useState('');
  const [showAddRequest, setShowAddRequest] = useState(false);
  const [selectedOpForRequest, setSelectedOpForRequest] = useState('');

  // OPs que têm o passo de corte (ID 4) mas ainda não começaram ou estão em andamento
  const cncQueue = ops.filter(op => {
    const isCncInvolved = op.activeSteps.includes(4);
    const isCompleted = op.logs.some(l => l.stepId === 4 && l.endTime);
    const matchesFilter = op.id.toLowerCase().includes(filter.toLowerCase()) || op.partType.toLowerCase().includes(filter.toLowerCase());
    return isCncInvolved && !isCompleted && matchesFilter;
  });

  // OPs que poderiam ser solicitadas (estão abertas e têm passo 4, mas não estão na fila ativa/em produção ainda)
  const opsAvailableToRequest = ops.filter(op => 
    op.activeSteps.includes(4) && 
    op.status === 'Aberto' && 
    !op.logs.some(l => l.stepId === 4)
  );

  const handleStartCorte = (op: ProductionOrder) => {
    const newLog = {
      stepId: 4,
      startTime: new Date().toISOString(),
      status: StepStatus.IN_PROGRESS,
    };
    
    onUpdate({
      ...op,
      status: 'Em Produção',
      logs: [...op.logs, newLog]
    });
  };

  const handleEndCorte = (op: ProductionOrder) => {
    const now = new Date();
    const currentLog = op.logs.find(l => l.stepId === 4 && !l.endTime);
    if (!currentLog) return;

    const startTime = new Date(currentLog.startTime!);
    const durationMin = Math.round((now.getTime() - startTime.getTime()) / 60000);

    const updatedLogs = op.logs.map(l => 
      (l.stepId === 4 && !l.endTime) 
      ? { ...l, endTime: now.toISOString(), status: StepStatus.COMPLETED, actualDuration: durationMin } 
      : l
    );

    onUpdate({
      ...op,
      currentStepIndex: op.currentStepIndex + 1,
      logs: updatedLogs
    });
  };

  const handleAddRequest = () => {
    const op = ops.find(o => o.id === selectedOpForRequest);
    if (op) {
      // Marcar como em produção e talvez mover o index se necessário, 
      // mas aqui apenas sinalizamos que ela está "Solicitada" para o terminal
      onUpdate({
        ...op,
        status: 'Em Produção'
      });
      setShowAddRequest(false);
      setSelectedOpForRequest('');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Area */}
      <div className="bg-slate-900 text-white p-8 rounded-3xl shadow-xl overflow-hidden relative">
        <div className="relative z-10">
          <h2 className="text-3xl font-bold mb-2">Terminal de Corte CNC</h2>
          <p className="text-slate-400 max-w-lg">Gerenciamento de fila de corte. Adicione novas solicitações de O.P.s abertas ou controle as peças em processamento.</p>
          <button 
            onClick={() => setShowAddRequest(true)}
            className="mt-6 bg-emerald-500 hover:bg-emerald-600 text-white px-6 py-3 rounded-2xl font-bold flex items-center gap-2 transition-all shadow-lg shadow-emerald-500/30 active:scale-95"
          >
            <Plus size={20} />
            Adicionar Solicitação
          </button>
        </div>
        <Scissors className="absolute -right-8 -bottom-8 text-slate-800" size={240} />
      </div>

      {/* Filter and Queue Header */}
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
        <div className="relative w-full md:max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input 
             type="text" 
             placeholder="Buscar na fila de corte..." 
             className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-100 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500"
             value={filter}
             onChange={(e) => setFilter(e.target.value)}
          />
        </div>
        <div className="flex items-center gap-2 text-slate-500 font-medium">
          <ListFilter size={18} />
          <span>{cncQueue.length} ordens na fila</span>
        </div>
      </div>

      {/* Grid of OPs */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {cncQueue.length > 0 ? cncQueue.map(op => {
          const activeCorteLog = op.logs.find(l => l.stepId === 4 && !l.endTime);
          const isProcessing = !!activeCorteLog;
          
          return (
            <div key={op.id} className={`bg-white rounded-3xl border p-6 flex flex-col sm:flex-row gap-6 transition-all duration-300 ${isProcessing ? 'border-blue-500 ring-4 ring-blue-50' : 'border-slate-200 shadow-sm hover:shadow-md'}`}>
              <div className="flex-1 space-y-4">
                <div className="flex justify-between items-start">
                   <div>
                    <h3 className="text-2xl font-black text-slate-900 leading-tight">{op.id}</h3>
                    <p className="text-slate-500 font-semibold">{op.partType}</p>
                  </div>
                  <button onClick={() => onOpClick(op.id)} className="p-2 bg-slate-100 rounded-xl text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 transition-all">
                    <ChevronRight size={22} />
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100">
                    <p className="text-[10px] text-slate-400 uppercase font-black mb-1">Qtd.</p>
                    <p className="text-lg font-bold text-slate-800">{op.quantity} un</p>
                  </div>
                  <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100">
                    <p className="text-[10px] text-slate-400 uppercase font-black mb-1">Prioridade</p>
                    <p className={`text-lg font-bold ${op.priority === 'Urgente' ? 'text-red-600' : 'text-emerald-600'}`}>{op.priority}</p>
                  </div>
                </div>

                {isProcessing && (
                  <div className="flex items-center gap-3 py-2 px-4 rounded-xl bg-blue-50 text-blue-700 font-bold border border-blue-100 animate-pulse">
                    <Clock size={18} />
                    <span className="text-sm">Processando desde {new Date(activeCorteLog.startTime!).toLocaleTimeString()}</span>
                  </div>
                )}
              </div>

              <div className="sm:w-48 flex items-end">
                {isProcessing ? (
                  <button 
                    onClick={() => handleEndCorte(op)}
                    className="w-full h-16 bg-slate-900 text-white rounded-2xl font-black text-lg hover:bg-black transition-all flex items-center justify-center gap-2 active:scale-95 shadow-lg"
                  >
                    <CheckCircle size={24} /> Finalizar
                  </button>
                ) : (
                  <button 
                    onClick={() => handleStartCorte(op)}
                    className="w-full h-16 bg-emerald-600 text-white rounded-2xl font-black text-lg hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-600/20 flex items-center justify-center gap-2 active:scale-95"
                  >
                    <Play size={24} fill="currentColor" /> Iniciar
                  </button>
                )}
              </div>
            </div>
          );
        }) : (
          <div className="col-span-full py-24 text-center bg-white rounded-3xl border-2 border-dashed border-slate-200">
             <Scissors className="mx-auto mb-4 text-slate-200 opacity-50" size={80} />
             <p className="text-slate-400 font-bold text-xl">Nenhuma ordem pendente na fila de corte.</p>
             <p className="text-slate-400 text-sm mt-2">Clique em "Adicionar Solicitação" para incluir uma O.P. aberta.</p>
          </div>
        )}
      </div>

      {/* Modal: Adicionar Solicitação */}
      {showAddRequest && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-md">
          <div className="bg-white rounded-[2.5rem] w-full max-w-lg shadow-2xl overflow-hidden border border-white/20">
            <div className="p-8 bg-slate-50 border-b border-slate-200 flex justify-between items-center">
              <div>
                <h2 className="text-2xl font-black text-slate-800">Nova Solicitação</h2>
                <p className="text-sm text-slate-500 font-medium">Selecione uma O.P. para colocar na fila de corte</p>
              </div>
              <button onClick={() => setShowAddRequest(false)} className="p-2 bg-white rounded-full text-slate-400 hover:text-slate-600 shadow-sm border border-slate-200">
                <ChevronRight size={20} className="rotate-90" />
              </button>
            </div>
            <div className="p-8 space-y-6">
              <div className="space-y-3">
                <label className="text-sm font-black text-slate-700 uppercase flex items-center gap-2">
                   <Scissors size={14} className="text-emerald-500" /> Ordens de Produção Disponíveis
                </label>
                {opsAvailableToRequest.length > 0 ? (
                  <div className="max-h-60 overflow-y-auto pr-2 space-y-2 custom-scrollbar">
                    {opsAvailableToRequest.map(op => (
                      <button
                        key={op.id}
                        onClick={() => setSelectedOpForRequest(op.id)}
                        className={`w-full p-4 rounded-2xl text-left border-2 transition-all flex justify-between items-center ${
                          selectedOpForRequest === op.id 
                          ? 'border-emerald-500 bg-emerald-50 shadow-md ring-4 ring-emerald-100' 
                          : 'border-slate-100 bg-white hover:border-slate-200'
                        }`}
                      >
                        <div>
                          <p className="font-black text-slate-900">{op.id}</p>
                          <p className="text-xs text-slate-500 font-bold uppercase">{op.partType}</p>
                        </div>
                        {selectedOpForRequest === op.id && <CheckCircle size={20} className="text-emerald-500" />}
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center p-8 bg-amber-50 rounded-3xl border border-amber-100 text-amber-700">
                    <AlertCircle size={32} className="mb-2 opacity-50" />
                    <p className="text-sm font-bold text-center">Nenhuma O.P. aberta com etapa de corte disponível para solicitação imediata.</p>
                  </div>
                )}
              </div>

              <div className="flex gap-4 pt-4">
                <button 
                  disabled={!selectedOpForRequest}
                  onClick={handleAddRequest}
                  className={`flex-1 py-4 rounded-2xl font-black text-lg transition-all shadow-xl flex items-center justify-center gap-2 ${
                    selectedOpForRequest 
                    ? 'bg-emerald-600 text-white hover:bg-emerald-700 shadow-emerald-600/20 active:scale-95' 
                    : 'bg-slate-100 text-slate-300 cursor-not-allowed'
                  }`}
                >
                  Confirmar Solicitação
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CNCScreen;

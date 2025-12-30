
import React, { useState, useEffect } from 'react';
import { Client, Priority, ProductionOrder, StepStatus, Attachment } from '../types';
import { PRODUCTION_STEPS } from '../constants';
import { Calendar, Package, ChevronRight, X, User, Paperclip, Plus, ListOrdered, ArrowRight } from 'lucide-react';

interface OPFormProps {
  initialData?: ProductionOrder;
  clients: Client[];
  onSubmit: (op: ProductionOrder) => void;
  onCancel: () => void;
  nextOpId: string;
}

const OPForm: React.FC<OPFormProps> = ({ initialData, clients, onSubmit, onCancel, nextOpId }) => {
  const [formData, setFormData] = useState({
    clientId: initialData?.clientId || '',
    partType: initialData?.partType || '',
    quantity: initialData?.quantity || 1,
    deliveryDate: initialData?.deliveryDate || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    priority: initialData?.priority || Priority.MEDIUM,
  });
  
  const [selectedStepsSequence, setSelectedStepsSequence] = useState<number[]>(initialData?.activeSteps || []);
  const [attachments, setAttachments] = useState<Attachment[]>(initialData?.attachments || []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedStepsSequence.length === 0) {
      alert("Selecione pelo menos uma etapa para a produção.");
      return;
    }

    const newOp: ProductionOrder = {
      ...(initialData || {
        currentStepIndex: 0,
        logs: [],
        inspections: [],
        createdAt: new Date().toISOString(),
        status: 'Aberto'
      }),
      id: nextOpId,
      clientId: formData.clientId,
      partType: formData.partType,
      quantity: formData.quantity,
      deliveryDate: formData.deliveryDate,
      priority: formData.priority,
      activeSteps: selectedStepsSequence,
      attachments: attachments,
    };
    onSubmit(newOp);
  };

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onloadend = () => {
        const newAttachment: Attachment = {
          id: Math.random().toString(36).substr(2, 9),
          name: file.name,
          url: reader.result as string,
          type: file.type,
          timestamp: new Date().toISOString()
        };
        setAttachments([...attachments, newAttachment]);
      };
      reader.readAsDataURL(file);
    }
  };

  const addStepToSequence = (id: number) => {
    if (!selectedStepsSequence.includes(id)) {
      setSelectedStepsSequence([...selectedStepsSequence, id]);
    }
  };

  const removeStepFromSequence = (id: number) => {
    setSelectedStepsSequence(selectedStepsSequence.filter(sid => sid !== id));
  };

  const availableSteps = PRODUCTION_STEPS.filter(s => !selectedStepsSequence.includes(s.id));

  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-xl overflow-hidden">
        <div className="p-8 bg-gsv-blue border-b border-slate-800 flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-black text-white">{initialData ? 'Editar' : 'Nova'} Ordem de Produção</h2>
            <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-1">Planejamento e Sequenciamento GSV</p>
          </div>
          <div className="text-right">
            <p className="text-[10px] text-slate-400 uppercase font-black tracking-widest">Código</p>
            <p className="text-2xl font-mono font-black text-gsv-orange">{nextOpId}</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-10 space-y-10">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase flex items-center gap-2 tracking-[0.15em] ml-1">
                <User size={12} className="text-gsv-orange" /> Cliente Solicitante
              </label>
              <select 
                required
                className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-gsv-orange/10 focus:border-gsv-orange outline-none transition-all font-bold text-slate-700"
                value={formData.clientId}
                onChange={e => setFormData({...formData, clientId: e.target.value})}
              >
                <option value="">Selecione o cliente...</option>
                {clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase flex items-center gap-2 tracking-[0.15em] ml-1">
                <Package size={12} className="text-gsv-orange" /> Item para Montagem
              </label>
              <input 
                required
                type="text"
                placeholder="Ex: Estrutura Metálica GSV-200"
                className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-gsv-orange/10 focus:border-gsv-orange outline-none transition-all font-bold text-slate-700 placeholder:font-medium"
                value={formData.partType}
                onChange={e => setFormData({...formData, partType: e.target.value})}
              />
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.15em] ml-1">Quantidade</label>
              <input 
                required
                type="number"
                min="1"
                className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-gsv-orange/10 outline-none font-black text-slate-700"
                value={formData.quantity}
                onChange={e => setFormData({...formData, quantity: parseInt(e.target.value)})}
              />
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase flex items-center gap-2 tracking-[0.15em] ml-1">
                <Calendar size={12} className="text-gsv-orange" /> Prazo de Entrega
              </label>
              <input 
                required
                type="date"
                className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-gsv-orange/10 outline-none font-bold text-slate-700"
                value={formData.deliveryDate}
                onChange={e => setFormData({...formData, deliveryDate: e.target.value})}
              />
            </div>

            <div className="space-y-2 md:col-span-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.15em] ml-1">Nível de Prioridade</label>
              <div className="flex gap-4">
                {Object.values(Priority).map(p => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setFormData({...formData, priority: p})}
                    className={`flex-1 py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest border-2 transition-all ${
                      formData.priority === p 
                      ? 'bg-gsv-orange/5 border-gsv-orange text-gsv-orange shadow-lg shadow-gsv-orange/10' 
                      : 'bg-white border-slate-100 text-slate-400 hover:border-slate-200'
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-6 bg-slate-50 p-8 rounded-[2.5rem] border border-slate-100">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-gsv-blue text-white rounded-2xl shadow-lg shadow-gsv-blue/10"><ListOrdered size={22}/></div>
              <div>
                <h3 className="font-black text-gsv-blue uppercase text-xs tracking-widest">Sequenciamento de Etapas</h3>
                <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider mt-0.5">Defina a ordem do processo produtivo.</p>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex flex-wrap gap-3 min-h-[80px] p-6 bg-white rounded-3xl border-2 border-dashed border-slate-200 items-center">
                {selectedStepsSequence.map((stepId, index) => {
                  const step = PRODUCTION_STEPS.find(s => s.id === stepId);
                  return (
                    <div key={stepId} className="flex items-center gap-3 group animate-in fade-in slide-in-from-left-2 duration-300">
                      <div className="relative bg-gsv-blue text-white pl-4 pr-12 py-3 rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-xl shadow-gsv-blue/10">
                        <span className="text-gsv-orange mr-3">#{index + 1}</span> {step?.name}
                        <button 
                          type="button"
                          onClick={() => removeStepFromSequence(stepId)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 hover:bg-white/20 rounded-xl transition-colors"
                        >
                          <X size={14} />
                        </button>
                      </div>
                      {index < selectedStepsSequence.length - 1 && <ArrowRight size={18} className="text-slate-300" />}
                    </div>
                  );
                })}
                {selectedStepsSequence.length === 0 && (
                  <p className="text-xs text-slate-400 font-bold italic uppercase tracking-widest mx-auto">Clique nas etapas abaixo para montar o fluxo</p>
                )}
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {availableSteps.map(step => (
                <button
                  key={step.id}
                  type="button"
                  onClick={() => addStepToSequence(step.id)}
                  className="px-5 py-2.5 bg-white border border-slate-200 rounded-2xl text-[10px] font-black uppercase tracking-widest text-slate-500 hover:border-gsv-orange hover:text-gsv-orange hover:shadow-sm transition-all flex items-center gap-2"
                >
                  <Plus size={14} /> {step.name}
                </button>
              ))}
            </div>
          </div>

          <div className="pt-8 border-t border-slate-100 flex gap-4 justify-end">
            <button 
              type="button"
              onClick={onCancel}
              className="px-10 py-4 text-slate-400 font-black text-[10px] uppercase tracking-[0.2em] hover:text-slate-900 transition-colors"
            >
              Cancelar
            </button>
            <button 
              type="submit"
              className="bg-gsv-blue text-white px-14 py-5 rounded-[1.5rem] font-black text-xs uppercase tracking-[0.2em] shadow-2xl shadow-gsv-blue/20 hover:bg-slate-900 hover:scale-[1.02] active:scale-95 transition-all"
            >
              {initialData ? 'Atualizar' : 'Iniciar'} Produção
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default OPForm;


import React, { useState } from 'react';
import { ProductionOrder, Priority } from '../types';
import { Search, Plus, Filter, Calendar, Package, Edit2, Trash2 } from 'lucide-react';
import { PRIORITY_COLORS } from '../constants';

interface OPListProps {
  ops: ProductionOrder[];
  onOpClick: (id: string) => void;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
  onNew: () => void;
}

const OPList: React.FC<OPListProps> = ({ ops, onOpClick, onEdit, onDelete, onNew }) => {
  const [search, setSearch] = useState('');

  const filteredOps = ops.filter(op => 
    op.id.toLowerCase().includes(search.toLowerCase()) ||
    op.partType.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center">
        <div className="relative w-full sm:max-w-md">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input 
            type="text"
            placeholder="Pesquisar O.P. ou Item..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-12 pr-4 py-3 bg-white border border-slate-200 rounded-2xl focus:ring-4 focus:ring-gsv-orange/10 focus:border-gsv-orange outline-none transition-all font-medium text-sm"
          />
        </div>
        <button 
          onClick={onNew}
          className="bg-gsv-orange text-white px-8 py-3 rounded-2xl font-black text-xs uppercase tracking-widest flex items-center gap-2 hover:bg-[#d96a2f] transition-all shadow-xl shadow-gsv-orange/20 active:scale-95"
        >
          <Plus size={18} />
          Nova Produção
        </button>
      </div>

      <div className="bg-white rounded-[2rem] border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50 text-slate-400 text-[10px] font-black uppercase tracking-widest border-b">
                <th className="px-8 py-5">Código / Cliente</th>
                <th className="px-8 py-5">Peça / Item</th>
                <th className="px-8 py-5">Qtd.</th>
                <th className="px-8 py-5">Prazo</th>
                <th className="px-8 py-5">Prioridade</th>
                <th className="px-8 py-5">Status / Progresso</th>
                <th className="px-8 py-5 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredOps.map(op => {
                const progress = op.status === 'Concluído' 
                  ? 100 
                  : Math.round((op.currentStepIndex / op.activeSteps.length) * 100);
                
                return (
                  <tr 
                    key={op.id} 
                    onClick={() => onOpClick(op.id)}
                    className="hover:bg-slate-50/80 transition-colors cursor-pointer group"
                  >
                    <td className="px-8 py-5">
                      <div className="flex flex-col">
                        <span className="font-black text-gsv-blue group-hover:text-gsv-orange transition-colors text-base">{op.id}</span>
                        <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">{op.clientId}</span>
                      </div>
                    </td>
                    <td className="px-8 py-5">
                      <div className="flex items-center gap-3">
                        <Package size={16} className="text-slate-300" />
                        <span className="text-sm font-bold text-slate-700">{op.partType}</span>
                      </div>
                    </td>
                    <td className="px-8 py-5 font-black text-sm text-gsv-blue">
                      {op.quantity} un
                    </td>
                    <td className="px-8 py-5">
                      <div className="flex items-center gap-2">
                        <Calendar size={14} className="text-slate-300" />
                        <span className="text-xs font-bold text-slate-600">{new Date(op.deliveryDate).toLocaleDateString('pt-BR')}</span>
                      </div>
                    </td>
                    <td className="px-8 py-5">
                      <span className={`px-2.5 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest ${PRIORITY_COLORS[op.priority]}`}>
                        {op.priority}
                      </span>
                    </td>
                    <td className="px-8 py-5 min-w-[200px]">
                      <div className="space-y-2">
                        <div className="flex justify-between items-center text-[9px] font-black tracking-widest uppercase">
                          <span className={`${op.status === 'Concluído' ? 'text-emerald-600' : 'text-gsv-orange'}`}>{op.status}</span>
                          <span className="text-slate-400">{progress}%</span>
                        </div>
                        <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                          <div 
                            className={`h-full rounded-full transition-all duration-1000 ${op.status === 'Concluído' ? 'bg-emerald-500' : 'bg-gsv-orange'}`} 
                            style={{ width: `${progress}%` }} 
                          />
                        </div>
                      </div>
                    </td>
                    <td className="px-8 py-5 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button 
                          onClick={(e) => { e.stopPropagation(); onEdit(op.id); }}
                          className="p-2 text-slate-400 hover:text-gsv-blue hover:bg-slate-100 rounded-lg transition-all"
                          title="Editar OP"
                        >
                          <Edit2 size={16} />
                        </button>
                        <button 
                          onClick={(e) => { e.stopPropagation(); onDelete(op.id); }}
                          className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
                          title="Excluir OP"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {filteredOps.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-8 py-20 text-center text-slate-400 italic font-medium">
                    Nenhuma ordem de produção encontrada.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default OPList;

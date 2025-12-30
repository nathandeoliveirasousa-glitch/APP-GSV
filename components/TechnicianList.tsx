
import React, { useState } from 'react';
import { Technician } from '../types';
import { HardHat, Plus, X, Trash2, Edit2 } from 'lucide-react';

interface TechnicianListProps {
  techs: Technician[];
  onAdd: (tech: Technician) => void;
  onUpdate: (tech: Technician) => void;
  onDelete: (id: string) => void;
}

const TechnicianList: React.FC<TechnicianListProps> = ({ techs, onAdd, onUpdate, onDelete }) => {
  const [showModal, setShowModal] = useState(false);
  const [editingTech, setEditingTech] = useState<Technician | null>(null);
  const [formData, setFormData] = useState({ name: '', role: '' });

  const handleOpenAdd = () => {
    setEditingTech(null);
    setFormData({ name: '', role: '' });
    setShowModal(true);
  };

  const handleOpenEdit = (tech: Technician) => {
    setEditingTech(tech);
    setFormData({ name: tech.name, role: tech.role });
    setShowModal(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingTech) {
      onUpdate({ ...editingTech, ...formData });
    } else {
      onAdd({
        id: 't' + Math.random().toString(36).substr(2, 5),
        ...formData,
        status: 'Ativo'
      });
    }
    setFormData({ name: '', role: '' });
    setShowModal(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-bold text-slate-800">Equipe Técnica</h3>
        <button 
          onClick={handleOpenAdd}
          className="bg-blue-600 text-white px-4 py-2 rounded-xl font-bold text-sm flex items-center gap-2 hover:bg-blue-700 transition-all"
        >
          <Plus size={18} /> Novo Técnico
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {techs.map(tech => (
          <div key={tech.id} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex items-start gap-4 relative group">
            <div className="absolute top-4 right-4 flex gap-1 opacity-0 group-hover:opacity-100 transition-all">
              <button 
                onClick={() => handleOpenEdit(tech)}
                className="p-1.5 text-slate-300 hover:text-blue-500 hover:bg-blue-50 rounded-lg transition-all"
                title="Editar Técnico"
              >
                <Edit2 size={16} />
              </button>
              <button 
                onClick={() => onDelete(tech.id)}
                className="p-1.5 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
                title="Excluir Técnico"
              >
                <Trash2 size={16} />
              </button>
            </div>
            <div className="bg-slate-50 p-3 rounded-xl text-slate-600">
              <HardHat size={24} />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex justify-between items-start">
                <h3 className="font-bold text-slate-900 pr-12 truncate">{tech.name}</h3>
                <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                  tech.status === 'Ativo' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'
                }`}>
                  {tech.status}
                </span>
              </div>
              <p className="text-sm text-slate-500 mt-1">{tech.role}</p>
            </div>
          </div>
        ))}
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-3xl w-full max-w-md shadow-2xl overflow-hidden">
            <div className="p-6 bg-slate-50 border-b flex justify-between">
              <h2 className="font-bold text-lg">{editingTech ? 'Editar Técnico' : 'Adicionar Novo Técnico'}</h2>
              <button onClick={() => setShowModal(false)}><X size={20}/></button>
            </div>
            <form onSubmit={handleSubmit} className="p-8 space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase text-slate-400">Nome Completo</label>
                <input 
                  required placeholder="Nome..."
                  className="w-full p-3 bg-slate-50 border rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                  value={formData.name}
                  onChange={e => setFormData({...formData, name: e.target.value})}
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase text-slate-400">Cargo / Especialidade</label>
                <input 
                  required placeholder="Ex: Soldador TIG"
                  className="w-full p-3 bg-slate-50 border rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                  value={formData.role}
                  onChange={e => setFormData({...formData, role: e.target.value})}
                />
              </div>
              <button className="w-full bg-blue-600 text-white py-3 rounded-xl font-bold hover:bg-blue-700 transition-all">
                {editingTech ? 'Salvar Alterações' : 'Salvar Cadastro'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default TechnicianList;

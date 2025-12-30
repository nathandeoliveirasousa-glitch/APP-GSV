
import React, { useState } from 'react';
import { Client } from '../types';
import { User, MapPin, Phone, Plus, X, Trash2, Edit2 } from 'lucide-react';

interface ClientListProps {
  clients: Client[];
  onAdd: (client: Client) => void;
  onUpdate: (client: Client) => void;
  onDelete: (id: string) => void;
}

const ClientList: React.FC<ClientListProps> = ({ clients, onAdd, onUpdate, onDelete }) => {
  const [showModal, setShowModal] = useState(false);
  const [editingClient, setEditingClient] = useState<Client | null>(null);
  const [formData, setFormData] = useState({ name: '', contact: '', address: '' });

  const handleOpenAdd = () => {
    setEditingClient(null);
    setFormData({ name: '', contact: '', address: '' });
    setShowModal(true);
  };

  const handleOpenEdit = (client: Client) => {
    setEditingClient(client);
    setFormData({ name: client.name, contact: client.contact, address: client.address });
    setShowModal(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingClient) {
      onUpdate({ ...editingClient, ...formData });
    } else {
      onAdd({
        id: Math.random().toString(36).substr(2, 9),
        ...formData
      });
    }
    setFormData({ name: '', contact: '', address: '' });
    setShowModal(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-bold text-slate-800">Diretório de Clientes</h3>
        <button 
          onClick={handleOpenAdd}
          className="bg-emerald-600 text-white px-4 py-2 rounded-xl font-bold text-sm flex items-center gap-2 hover:bg-emerald-700 transition-all"
        >
          <Plus size={18} /> Novo Cliente
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {clients.map(client => (
          <div key={client.id} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm hover:shadow-md transition-shadow relative group">
            <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-all">
              <button 
                onClick={() => handleOpenEdit(client)}
                className="p-2 text-slate-300 hover:text-blue-500 hover:bg-blue-50 rounded-lg"
                title="Editar Cliente"
              >
                <Edit2 size={18} />
              </button>
              <button 
                onClick={() => onDelete(client.id)}
                className="p-2 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-lg"
                title="Excluir Cliente"
              >
                <Trash2 size={18} />
              </button>
            </div>
            <div className="flex items-center gap-4 mb-4">
              <div className="w-12 h-12 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
                {client.name.substring(0, 1)}
              </div>
              <div className="min-w-0">
                <h3 className="font-bold text-slate-900 truncate pr-16">{client.name}</h3>
                <p className="text-xs text-slate-400">ID: {client.id}</p>
              </div>
            </div>
            <div className="space-y-3">
              <div className="flex items-start gap-3 text-sm text-slate-600">
                <Phone size={16} className="text-slate-400 shrink-0 mt-0.5" />
                <span>{client.contact}</span>
              </div>
              <div className="flex items-start gap-3 text-sm text-slate-600">
                <MapPin size={16} className="text-slate-400 shrink-0 mt-0.5" />
                <span className="line-clamp-2">{client.address}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-3xl w-full max-w-md shadow-2xl overflow-hidden">
            <div className="p-6 bg-slate-50 border-b flex justify-between">
              <h2 className="font-bold text-lg">{editingClient ? 'Editar Cliente' : 'Adicionar Novo Cliente'}</h2>
              <button onClick={() => setShowModal(false)}><X size={20}/></button>
            </div>
            <form onSubmit={handleSubmit} className="p-8 space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase text-slate-400">Nome do Cliente / Empresa</label>
                <input 
                  required placeholder="Nome..."
                  className="w-full p-3 bg-slate-50 border rounded-xl outline-none focus:ring-2 focus:ring-emerald-500"
                  value={formData.name}
                  onChange={e => setFormData({...formData, name: e.target.value})}
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase text-slate-400">Contato</label>
                <input 
                  required placeholder="WhatsApp/Telefone..."
                  className="w-full p-3 bg-slate-50 border rounded-xl outline-none focus:ring-2 focus:ring-emerald-500"
                  value={formData.contact}
                  onChange={e => setFormData({...formData, contact: e.target.value})}
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase text-slate-400">Endereço Completo</label>
                <textarea 
                  required placeholder="Endereço..."
                  className="w-full p-3 bg-slate-50 border rounded-xl h-24 outline-none focus:ring-2 focus:ring-emerald-500"
                  value={formData.address}
                  onChange={e => setFormData({...formData, address: e.target.value})}
                />
              </div>
              <button className="w-full bg-emerald-600 text-white py-3 rounded-xl font-bold hover:bg-emerald-700 transition-all">
                {editingClient ? 'Salvar Alterações' : 'Salvar Cliente'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ClientList;

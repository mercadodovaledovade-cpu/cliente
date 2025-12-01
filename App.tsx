import React, { useState, useEffect, useMemo } from 'react';
import { Customer, CustomerStatus } from './types';
import CustomerForm from './components/CustomerForm';
import CustomerList from './components/CustomerList';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { Users, Plus, LayoutDashboard, Database } from 'lucide-react';

const LOCAL_STORAGE_KEY = 'crm_customers_data';

const App: React.FC = () => {
  const [customers, setCustomers] = useState<Customer[]>(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  });
  
  const [view, setView] = useState<'list' | 'form'>('list');
  const [editingId, setEditingId] = useState<string | null>(null);

  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(customers));
  }, [customers]);

  // Statistics Calculation
  const stats = useMemo(() => {
    const total = customers.length;
    const active = customers.filter(c => c.status === CustomerStatus.ACTIVE).length;
    const inactive = customers.filter(c => c.status === CustomerStatus.INACTIVE).length;
    const prospect = customers.filter(c => c.status === CustomerStatus.PROSPECT).length;
    
    return {
        total,
        data: [
            { name: 'Ativos', value: active, color: '#22c55e' }, // Green-500
            { name: 'Inativos', value: inactive, color: '#94a3b8' }, // Gray-400
            { name: 'Prospects', value: prospect, color: '#eab308' }, // Yellow-500
        ].filter(d => d.value > 0)
    };
  }, [customers]);

  const handleSave = (customerData: Omit<Customer, 'id' | 'createdAt'>) => {
    if (editingId) {
      setCustomers(prev => prev.map(c => 
        c.id === editingId ? { ...c, ...customerData } : c
      ));
    } else {
      const newCustomer: Customer = {
        ...customerData,
        id: crypto.randomUUID(),
        createdAt: new Date().toISOString()
      };
      setCustomers(prev => [newCustomer, ...prev]);
    }
    setView('list');
    setEditingId(null);
  };

  const handleEdit = (customer: Customer) => {
    setEditingId(customer.id);
    setView('form');
  };

  const handleDelete = (id: string) => {
    if (confirm('Tem certeza que deseja excluir este cliente?')) {
      setCustomers(prev => prev.filter(c => c.id !== id));
    }
  };

  const editingCustomer = useMemo(() => 
    customers.find(c => c.id === editingId), 
  [customers, editingId]);

  return (
    <div className="min-h-screen pb-20">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-blue-600 p-1.5 rounded-lg">
                <Users className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-xl font-bold text-gray-800 tracking-tight">CRM Inteligente</h1>
          </div>
          
          {view === 'list' && (
             <button
                onClick={() => { setEditingId(null); setView('form'); }}
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors shadow-md shadow-blue-200 flex items-center gap-2"
            >
                <Plus className="w-4 h-4" />
                <span className="hidden sm:inline">Novo Cliente</span>
                <span className="sm:hidden">Novo</span>
            </button>
          )}
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Dashboard / Stats Section (Only on List view) */}
        {view === 'list' && customers.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                {/* Quick Stat Cards */}
                <div className="col-span-1 md:col-span-2 grid grid-cols-3 gap-4">
                     <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex flex-col justify-center items-center md:items-start">
                        <span className="text-gray-400 text-xs font-semibold uppercase tracking-wider mb-1">Total</span>
                        <span className="text-3xl font-bold text-gray-800">{stats.total}</span>
                     </div>
                     <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex flex-col justify-center items-center md:items-start">
                        <span className="text-green-600/80 text-xs font-semibold uppercase tracking-wider mb-1">Ativos</span>
                        <span className="text-3xl font-bold text-green-600">{customers.filter(c => c.status === CustomerStatus.ACTIVE).length}</span>
                     </div>
                      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex flex-col justify-center items-center md:items-start">
                        <span className="text-yellow-600/80 text-xs font-semibold uppercase tracking-wider mb-1">Prospects</span>
                        <span className="text-3xl font-bold text-yellow-600">{customers.filter(c => c.status === CustomerStatus.PROSPECT).length}</span>
                     </div>
                </div>

                {/* Mini Chart */}
                <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex items-center justify-between relative overflow-hidden">
                    <div className="z-10">
                        <h3 className="text-sm font-medium text-gray-500 mb-1">Distribuição</h3>
                        <p className="text-xs text-gray-400">Visão geral da base</p>
                    </div>
                    <div className="w-24 h-24">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={stats.data}
                                    innerRadius={25}
                                    outerRadius={35}
                                    paddingAngle={5}
                                    dataKey="value"
                                    stroke="none"
                                >
                                    {stats.data.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.color} />
                                    ))}
                                </Pie>
                                <Tooltip />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>
        )}

        {view === 'list' ? (
          <CustomerList 
            customers={customers}
            onEdit={handleEdit}
            onDelete={handleDelete}
          />
        ) : (
          <CustomerForm 
            initialData={editingCustomer}
            onSave={handleSave}
            onCancel={() => { setView('list'); setEditingId(null); }}
          />
        )}
      </main>
      
      {/* Mobile Footer info or decoration if needed, currently clean */}
    </div>
  );
};

export default App;
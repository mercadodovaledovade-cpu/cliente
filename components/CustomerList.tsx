import React, { useState } from 'react';
import { Customer, CustomerStatus, AiAnalysisResult } from '../types';
import { analyzeCustomerProfile } from '../services/geminiService';
import { 
  Edit, 
  Trash2, 
  MapPin, 
  Phone, 
  Mail, 
  Building2, 
  Search, 
  BrainCircuit, 
  ChevronDown, 
  ChevronUp,
  MoreVertical,
  Loader2
} from 'lucide-react';

interface CustomerListProps {
  customers: Customer[];
  onEdit: (customer: Customer) => void;
  onDelete: (id: string) => void;
}

const CustomerList: React.FC<CustomerListProps> = ({ customers, onEdit, onDelete }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [analysisMap, setAnalysisMap] = useState<Record<string, AiAnalysisResult | null>>({});
  const [analyzingId, setAnalyzingId] = useState<string | null>(null);

  const filteredCustomers = customers.filter(c => 
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.company.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleAnalyze = async (customer: Customer, e: React.MouseEvent) => {
    e.stopPropagation();
    if (analysisMap[customer.id]) {
        // Already analyzed, just toggle expand
        toggleExpand(customer.id);
        return;
    }

    setAnalyzingId(customer.id);
    try {
        const result = await analyzeCustomerProfile(customer);
        setAnalysisMap(prev => ({ ...prev, [customer.id]: result }));
        setExpandedId(customer.id);
    } catch (err) {
        console.error(err);
    } finally {
        setAnalyzingId(null);
    }
  };

  const toggleExpand = (id: string) => {
    setExpandedId(expandedId === id ? null : id);
  };

  const getStatusColor = (status: CustomerStatus) => {
    switch (status) {
      case CustomerStatus.ACTIVE: return 'bg-green-100 text-green-700 border-green-200';
      case CustomerStatus.INACTIVE: return 'bg-gray-100 text-gray-700 border-gray-200';
      case CustomerStatus.PROSPECT: return 'bg-yellow-100 text-yellow-700 border-yellow-200';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  if (customers.length === 0) {
    return (
      <div className="text-center py-20 bg-white rounded-xl shadow-sm border border-gray-200">
        <div className="bg-blue-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
          <Building2 className="w-8 h-8 text-blue-500" />
        </div>
        <h3 className="text-xl font-semibold text-gray-800">Nenhum cliente cadastrado</h3>
        <p className="text-gray-500 mt-2">Comece adicionando seu primeiro cliente ou prospect.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Search Bar */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
        <input
          type="text"
          placeholder="Buscar clientes por nome, email ou empresa..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none shadow-sm transition-all"
        />
      </div>

      <div className="grid grid-cols-1 gap-4">
        {filteredCustomers.map((customer) => (
          <div 
            key={customer.id} 
            className={`bg-white rounded-xl border transition-all duration-200 overflow-hidden ${expandedId === customer.id ? 'shadow-md border-blue-200 ring-1 ring-blue-100' : 'shadow-sm border-gray-100 hover:border-blue-200'}`}
          >
            <div 
              className="p-5 cursor-pointer"
              onClick={() => toggleExpand(customer.id)}
            >
              <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
                
                {/* Main Info */}
                <div className="flex items-start gap-4">
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center text-lg font-bold shrink-0 ${
                     customer.status === CustomerStatus.ACTIVE ? 'bg-blue-100 text-blue-600' : 'bg-gray-100 text-gray-600'
                  }`}>
                    {customer.name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                      {customer.name}
                      <span className={`text-xs px-2.5 py-0.5 rounded-full border ${getStatusColor(customer.status)}`}>
                        {customer.status}
                      </span>
                    </h3>
                    <p className="text-sm text-gray-500 font-medium flex items-center gap-1">
                      <Building2 className="w-3.5 h-3.5" /> {customer.company}
                    </p>
                  </div>
                </div>

                {/* Contacts */}
                <div className="flex flex-col gap-1 text-sm text-gray-600 md:items-end">
                    <div className="flex items-center gap-2">
                        <Mail className="w-3.5 h-3.5 text-gray-400" />
                        {customer.email}
                    </div>
                    <div className="flex items-center gap-2">
                        <Phone className="w-3.5 h-3.5 text-gray-400" />
                        {customer.phone}
                    </div>
                </div>
              </div>

              {/* Action Bar (Visible on desktop, stacked on mobile) */}
              <div className="flex justify-between items-center mt-4 pt-4 border-t border-gray-50">
                 <div className="flex items-center gap-4 text-xs text-gray-400">
                    <span className="flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5" /> {customer.address}
                    </span>
                 </div>
                 
                 <div className="flex items-center gap-2">
                    <button
                        onClick={(e) => handleAnalyze(customer, e)}
                        className={`text-xs flex items-center gap-1 px-3 py-1.5 rounded-full transition-colors border ${
                            analysisMap[customer.id] 
                            ? 'bg-purple-50 text-purple-700 border-purple-200' 
                            : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
                        }`}
                        disabled={analyzingId === customer.id}
                    >
                        {analyzingId === customer.id ? (
                             <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                             <BrainCircuit className="w-3.5 h-3.5" />
                        )}
                        {analysisMap[customer.id] ? 'Análise Pronta' : 'Analisar (IA)'}
                    </button>
                    
                    <button 
                        onClick={(e) => { e.stopPropagation(); onEdit(customer); }}
                        className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-full transition-colors"
                        title="Editar"
                    >
                        <Edit className="w-4 h-4" />
                    </button>
                    <button 
                        onClick={(e) => { e.stopPropagation(); onDelete(customer.id); }}
                        className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-full transition-colors"
                        title="Excluir"
                    >
                        <Trash2 className="w-4 h-4" />
                    </button>
                     {expandedId === customer.id ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
                 </div>
              </div>
            </div>

            {/* Expanded AI Analysis Section */}
            {expandedId === customer.id && (
                <div className="px-5 pb-5 bg-gray-50/50">
                    {analysisMap[customer.id] ? (
                        <div className="bg-gradient-to-br from-white to-purple-50/30 rounded-lg p-4 border border-purple-100 mt-2">
                             <div className="flex items-center gap-2 mb-3">
                                <BrainCircuit className="w-5 h-5 text-purple-600" />
                                <h4 className="font-semibold text-gray-800">Insights da IA</h4>
                                <span className={`ml-auto text-xs px-2 py-0.5 rounded-full ${
                                    analysisMap[customer.id]?.sentiment === 'Positivo' ? 'bg-green-100 text-green-700' :
                                    analysisMap[customer.id]?.sentiment === 'Negativo' ? 'bg-red-100 text-red-700' :
                                    'bg-gray-100 text-gray-700'
                                }`}>
                                    Sentimento: {analysisMap[customer.id]?.sentiment}
                                </span>
                             </div>
                             
                             <p className="text-sm text-gray-600 mb-4 leading-relaxed">
                                {analysisMap[customer.id]?.summary}
                             </p>

                             <div className="space-y-2">
                                <h5 className="text-xs font-bold text-gray-500 uppercase tracking-wider">Ações Recomendadas</h5>
                                <ul className="space-y-1">
                                    {analysisMap[customer.id]?.actionItems.map((item, idx) => (
                                        <li key={idx} className="flex items-start gap-2 text-sm text-gray-700">
                                            <span className="w-1.5 h-1.5 bg-purple-400 rounded-full mt-1.5 shrink-0" />
                                            {item}
                                        </li>
                                    ))}
                                </ul>
                             </div>
                        </div>
                    ) : (
                         <div className="mt-4 p-4 text-center text-sm text-gray-500 bg-white rounded-lg border border-dashed border-gray-200">
                            <p>Clique em "Analisar (IA)" para gerar insights sobre este cliente baseados nas notas e histórico.</p>
                            <div className="mt-3 p-3 bg-gray-50 rounded text-left text-xs">
                                <strong>Notas Atuais:</strong> <br/>
                                {customer.notes || "Sem notas registradas."}
                            </div>
                         </div>
                    )}
                </div>
            )}
          </div>
        ))}
      </div>
      
      {filteredCustomers.length === 0 && searchTerm && (
        <div className="text-center py-10">
            <p className="text-gray-500">Nenhum cliente encontrado para "{searchTerm}"</p>
        </div>
      )}
    </div>
  );
};

export default CustomerList;
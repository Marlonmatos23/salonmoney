import React, { useState } from 'react';
import SalonCard from '../components/ui/SalonCard.jsx';
import useSalonData from '../hooks/useSalonData.js';

export default function MarketplacePage() {
  const { data: salons, isLoading, error } = useSalonData();
  const [searchTerm, setSearchTerm] = useState('');

  const filteredSalons = salons.filter(salon => 
    salon.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    salon.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
    salon.services.some(service => service.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="container mx-auto px-6 py-8">
      <div className="text-center mb-12">
        <h2 className="text-4xl font-extrabold text-gray-800">Encontre o salão perfeito</h2>
        <p className="text-gray-600 mt-2">Explore os melhores salões e barbearias perto de você.</p>
        <div className="mt-6">
            <input 
                type="text" 
                placeholder="Busque por nome, serviço ou local..." 
                className="w-full max-w-lg p-3 border border-gray-300 rounded-full shadow-sm focus:outline-none focus:ring-2 focus:ring-purple-500 transition-shadow"
                onChange={(e) => setSearchTerm(e.target.value)}
            />
        </div>
      </div>
      
      {isLoading && <p className="text-center">Carregando salões...</p>}
      {error && <p className="text-center text-red-500">Ocorreu um erro ao buscar os dados.</p>}
      
      {!isLoading && !error && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredSalons.length > 0 ? (
            filteredSalons.map(salon => (
              <SalonCard key={salon.id} salon={salon} />
            ))
          ) : (
            <p className="text-center col-span-full">Nenhum salão encontrado com o termo "{searchTerm}".</p>
          )}
        </div>
      )}
    </div>
  );
}

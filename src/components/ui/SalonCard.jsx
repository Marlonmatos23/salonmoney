import React from 'react';

export default function SalonCard({ salon }) {
  return (
    <div className="bg-white rounded-lg shadow-lg overflow-hidden transform hover:-translate-y-2 transition-transform duration-300 flex flex-col">
      <img 
        src={salon.imageUrl} 
        alt={`Foto do salão ${salon.name}`} 
        className="w-full h-48 object-cover"
        onError={(e) => { e.target.onerror = null; e.target.src='https://placehold.co/600x400/efefef/333?text=Imagem+Indispon%C3%ADvel'; }}
      />
      <div className="p-6 flex flex-col flex-grow">
        <h3 className="text-xl font-semibold text-gray-800 mb-2">{salon.name}</h3>
        <div className="flex items-center mb-3">
          <span className="text-yellow-500 mr-1">⭐</span>
          <span className="text-gray-700 font-bold">{salon.rating}</span>
        </div>
        <p className="text-gray-600 text-sm mb-4">{salon.location}</p>
        <div className="flex flex-wrap gap-2 mb-4">
            {salon.services.slice(0, 3).map(service => (
                <span key={service} className="bg-purple-100 text-purple-700 text-xs font-semibold px-2.5 py-1 rounded-full">{service}</span>
            ))}
        </div>
        <div className="mt-auto">
          <button className="w-full bg-purple-600 text-white font-bold py-2 px-4 rounded-full hover:bg-purple-700 transition-colors">
            Ver detalhes e agendar
          </button>
        </div>
      </div>
    </div>
  );
}

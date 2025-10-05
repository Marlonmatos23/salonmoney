import { useState, useEffect } from 'react';

const useSalonData = () => {
    const [salonData, setSalonData] = useState(null);

    useEffect(() => {
        // Aqui você poderia fazer uma chamada API ou algo para obter os dados
        setSalonData({
            professionals: ['João', 'Maria'],
            services: ['Corte de Cabelo', 'Manicure']
        });
    }, []);

    return salonData;
};

export default useSalonData;

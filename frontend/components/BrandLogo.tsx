import React, { useState } from 'react';

interface BrandLogoProps {
  className?: string;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ className = "w-16 h-16" }) => {
  const [imgState, setImgState] = useState<number>(0);
  
  // Intentará cargar estos archivos en orden. 
  // Asegúrate de que la imagen esté en la misma carpeta pública que el index.html
  const sources = ['./logo.jpg', './logo.png', './logo.jpeg'];

  if (imgState >= sources.length) {
    // Fallback vectorial fiel a la imagen original en caso de que el archivo no esté disponible en la ruta
    return (
      <svg viewBox="0 0 220 220" xmlns="http://www.w3.org/2000/svg" className={`drop-shadow-lg ${className}`}>
        {/* Cuadros blancos de fondo con bordes redondeados */}
        <rect x="25" y="25" width="80" height="80" rx="12" fill="#ffffff" />
        <rect x="115" y="25" width="80" height="80" rx="12" fill="#ffffff" />
        <rect x="25" y="115" width="80" height="80" rx="12" fill="#ffffff" />
        <rect x="115" y="115" width="80" height="80" rx="12" fill="#ffffff" />
        
        {/* Letras M y V en azul oscuro */}
        <text x="65" y="90" fontFamily="Arial, Helvetica, sans-serif" fontSize="75" fontWeight="900" fill="#001b4a" textAnchor="middle">M</text>
        <text x="155" y="180" fontFamily="Arial, Helvetica, sans-serif" fontSize="75" fontWeight="900" fill="#001b4a" textAnchor="middle">V</text>
        
        {/* Letra D con sombra gris y borde blanco grueso para el efecto de superposición */}
        <text x="115" y="140" fontFamily="Arial, Helvetica, sans-serif" fontSize="100" fontWeight="900" fill="#b0b0b0" textAnchor="middle" stroke="#ffffff" strokeWidth="12" strokeLinejoin="round">D</text>
        
        {/* Letra D principal en rojo brillante */}
        <text x="110" y="135" fontFamily="Arial, Helvetica, sans-serif" fontSize="100" fontWeight="900" fill="#ff0000" textAnchor="middle">D</text>
      </svg>
    );
  }

  return (
    <img 
      src={sources[imgState]} 
      alt="MUNDIAL DE VENTANAS" 
      className={`object-contain rounded-xl shadow-md bg-white ${className}`}
      onError={() => setImgState(prev => prev + 1)}
    />
  );
};

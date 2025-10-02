interface PlocLogoProps {
  size?: 'small' | 'medium' | 'large' | 'xlarge';
  className?: string;
}

export function PlocLogo({ size = 'medium', className = '' }: PlocLogoProps) {
  const sizes = {
    small: 'w-16 h-16',
    medium: 'w-28 h-28',
    large: 'w-44 h-44',
    xlarge: 'w-72 h-72',
  };

  return (
    <div className={`flex items-center justify-center ${className}`}>
      <img
        src="/ploc-logo.png"
        alt="PLOC"
        className={`${sizes[size]} object-contain drop-shadow-2xl`}
        onError={(e) => {
          // Fallback se a imagem não carregar
          e.currentTarget.style.display = 'none';
          const fallback = document.createElement('div');
          fallback.className = `${sizes[size]} bg-gradient-to-br from-red-500 via-orange-500 to-yellow-400 rounded-full flex items-center justify-center font-black text-white shadow-2xl border-4 border-white`;
          fallback.style.textShadow = '3px 3px 0px rgba(0,0,0,0.3)';
          fallback.style.fontFamily = 'Arial Black, sans-serif';
          fallback.textContent = 'PLOC';
          e.currentTarget.parentElement?.appendChild(fallback);
        }}
      />
    </div>
  );
}

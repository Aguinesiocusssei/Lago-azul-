interface LogoProps {
  onClick?: () => void;
  size?: 'sm' | 'md';
}

export function Logo({ onClick, size = 'md' }: LogoProps) {
  const iconSize = size === 'sm' ? 'w-9 h-9' : 'w-11 h-11';
  const scriptSize = size === 'sm' ? 'text-2xl' : 'text-[28px]';

  return (
    <button
      type="button"
      onClick={onClick}
      className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#00CFFF] rounded-lg"
      aria-label="Lagoa Azul Restaurante — Voltar ao início"
    >
      <svg
        viewBox="0 0 64 64"
        fill="none"
        className={`${iconSize} shrink-0`}
        aria-hidden="true"
      >
        {/* Crossed fork & spoon */}
        <path
          d="M16 50L44 22"
          stroke="#FF5500"
          strokeWidth="4.2"
          strokeLinecap="round"
        />
        <path
          d="M48 50L20 22"
          stroke="#FF5500"
          strokeWidth="4.2"
          strokeLinecap="round"
        />
        {/* Fork tines */}
        <path
          d="M42 14L48 20M45 11L51 17M39 17L45 23"
          stroke="#FF5500"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        {/* Spoon bowl */}
        <ellipse
          cx="17"
          cy="19"
          rx="5.5"
          ry="7.5"
          transform="rotate(-45 17 19)"
          fill="#FF5500"
        />
        {/* Chef Hat */}
        <path
          d="M22 25C17.5 25 14 21.5 14 17C14 13.3 16.5 10.2 19.9 9.3C21.3 6.2 24.4 4 28 4C29.5 4 30.9 4.4 32 5.1C33.1 4.4 34.5 4 36 4C39.6 4 42.7 6.2 44.1 9.3C47.5 10.2 50 13.3 50 17C50 21.5 46.5 25 42 25H22Z"
          fill="#FFFFFF"
          stroke="#FF5500"
          strokeWidth="3.2"
          strokeLinejoin="round"
        />
        <path
          d="M22 25H42V30C42 31.1 41.1 32 40 32H24C22.9 32 22 31.1 22 30V25Z"
          fill="#FF5500"
        />
      </svg>

      <div className="flex flex-col items-center leading-none">
        <span className={`font-script font-bold tracking-tight text-[#1A1A1A] ${scriptSize}`}>
          Lagoa Azul
        </span>
        <span className="text-[10px] font-extrabold tracking-[0.26em] text-[#FF5500] mt-0.5 uppercase">
          RESTAURANTE
        </span>
      </div>
    </button>
  );
}

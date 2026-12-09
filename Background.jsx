// Fundo de montanhas poligonais (roxo/azul), como no modelo
export default function Background() {
  return (
    <svg className="bg" viewBox="0 0 400 800" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1b1450" />
          <stop offset="1" stopColor="#0b0620" />
        </linearGradient>
      </defs>
      <rect width="400" height="800" fill="url(#sky)" />
      <polygon points="0,180 90,90 170,160 250,70 330,150 400,100 400,420 0,420" fill="#2c1f78" opacity=".75" />
      <polygon points="0,240 70,170 150,230 240,150 320,230 400,180 400,520 0,520" fill="#4a2aa8" opacity=".55" />
      <polygon points="0,330 110,240 190,320 280,230 400,330 400,640 0,640" fill="#2f4fd0" opacity=".35" />
      <polygon points="0,520 80,450 170,520 260,440 400,540 400,800 0,800" fill="#6c2bd9" opacity=".3" />
      <polygon points="0,640 120,580 220,650 320,590 400,650 400,800 0,800" fill="#0b0620" opacity=".85" />
    </svg>
  );
}

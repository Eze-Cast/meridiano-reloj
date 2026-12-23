const Astros = {
  MES_LUNAR: 29.530588853,
  LUNA_NUEVA: Date.UTC(2000, 0, 6, 18, 14),

  fase(fecha) {
    const dias = (fecha - Astros.LUNA_NUEVA) / 86400000;
    return (((dias / Astros.MES_LUNAR) % 1) + 1) % 1;
  },

  describir(fecha) {
    const fase = Astros.fase(fecha);
    const iluminada = Math.round(((1 - Math.cos(fase * Math.PI * 2)) / 2) * 100);
    const nombres = [
      [0.03, "Luna nueva"],
      [0.22, "Luna creciente"],
      [0.28, "Cuarto creciente"],
      [0.47, "Luna gibosa creciente"],
      [0.53, "Luna llena"],
      [0.72, "Luna gibosa menguante"],
      [0.78, "Cuarto menguante"],
      [0.97, "Luna menguante"],
      [1.01, "Luna nueva"],
    ];
    const [, nombre] = nombres.find(([limite]) => fase < limite);

    return { fase, iluminada, nombre };
  },
};

const Esfera = {
  punto(angulo, radio, centroX = 300, centroY = 300) {
    const radianes = ((angulo - 90) * Math.PI) / 180;
    return [centroX + Math.cos(radianes) * radio, centroY + Math.sin(radianes) * radio].map((valor) => valor.toFixed(2));
  },

  marcas(cantidad, desde, hasta, grosor, omitir = () => false, centro = [300, 300]) {
    return Array.from({ length: cantidad }, (_, i) => {
      if (omitir(i)) return "";
      const angulo = (i / cantidad) * 360;
      const [x1, y1] = Esfera.punto(angulo, desde, ...centro);
      const [x2, y2] = Esfera.punto(angulo, hasta, ...centro);
      return `<line class="trazo-dial" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke-width="${grosor}" />`;
    }).join("");
  },

  indices() {
    return Array.from({ length: 12 }, (_, i) => {
      const corto = i === 3 || i === 6 || i === 9;
      const alto = corto ? 20 : 56;
      const giro = `rotate(${i * 30} 300 300)`;
      if (i === 0) {
        return `<g transform="${giro}"><rect class="indice" x="286" y="48" width="11" height="${alto}" rx="1" /><rect class="indice" x="303" y="48" width="11" height="${alto}" rx="1" /></g>`;
      }
      return `<rect class="indice" x="294.5" y="48" width="11" height="${alto}" rx="1" transform="${giro}" />`;
    }).join("");
  },

  subesfera(x, y, numeros, divisiones) {
    const textos = numeros
      .map((numero, i) => {
        const [tx, ty] = Esfera.punto((i / numeros.length) * 360, 42, x, y);
        return `<text x="${tx}" y="${Number(ty) + 5}" font-size="15">${numero}</text>`;
      })
      .join("");

    return `
      <circle class="subesfera" cx="${x}" cy="${y}" r="66" />
      ${Esfera.marcas(divisiones, 57, 63, 1.2, () => false, [x, y])}
      ${textos}`;
  },

  luna() {
    const estrellas = [
      [-40, -14], [-26, -34], [-8, -12], [14, -44], [30, -16], [44, -26], [2, -30], [-48, 18], [-20, 34], [20, 22], [46, 14], [4, 46],
    ]
      .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.4" fill="#ffe9b8" />`)
      .join("");

    const cara = (y) => `
      <circle cx="0" cy="${y}" r="17" fill="url(#oro-luna)" />
      <circle cx="-5" cy="${y - 4}" r="3.4" fill="#d9a94e" opacity="0.6" />
      <circle cx="6" cy="${y + 5}" r="4.4" fill="#d9a94e" opacity="0.6" />
      <circle cx="5" cy="${y - 8}" r="2.2" fill="#d9a94e" opacity="0.6" />`;

    return `
      <circle class="subesfera" cx="300" cy="432" r="66" />
      ${Esfera.marcas(59, 58, 63, 1, () => false, [300, 432])}
      <g clip-path="url(#ventana-luna)">
        <rect x="240" y="370" width="120" height="70" fill="#0f1d3d" />
        <g transform="translate(300 436)">
          <g id="disco-luna">${estrellas}${cara(-31)}${cara(31)}</g>
        </g>
      </g>
      <path d="M249 436a51 51 0 0 1 102 0a20 20 0 0 1-40 0a11 11 0 0 0-22 0a20 20 0 0 1-40 0z" fill="none" stroke="rgb(255 255 255 / 0.35)" />
      <text id="dia" x="300" y="482" font-size="22"></text>`;
  },

  manecilla(id, ancho, largo, cola) {
    const medio = ancho / 2;
    return `
      <g id="${id}" filter="url(#sombra)">
        <path class="manecilla" d="M${300 - medio} ${300 + cola}L${300 - medio * 1.15} ${300 - largo * 0.72}L300 ${300 - largo}L${300 + medio * 1.15} ${300 - largo * 0.72}L${300 + medio} ${300 + cola}z" />
        <path d="M300 ${300 - largo * 0.3}V${300 - largo * 0.86}" stroke="#fff" stroke-width="${ancho * 0.28}" stroke-linecap="round" opacity="0.92" />
      </g>`;
  },

  manecillaChica(id, x, y, largo) {
    return `
      <g id="${id}" data-x="${x}" data-y="${y}">
        <path class="manecilla" d="M${x - 2.4} ${y + 13}L${x - 1.2} ${y - largo}h2.4L${x + 2.4} ${y + 13}z" />
        <circle class="manecilla" cx="${x}" cy="${y}" r="5" />
      </g>`;
  },

  dibujar(svg) {
    svg.innerHTML = `
      <defs>
        <linearGradient id="metal-indice" x1="0" x2="1">
          <stop class="metal-claro" offset="0" stop-color="#ffffff" />
          <stop class="metal-claro" offset="0.48" stop-color="#ffffff" />
          <stop class="metal-oscuro" offset="0.52" stop-color="#a9b0b5" />
          <stop class="metal-oscuro" offset="1" stop-color="#c9ced2" />
        </linearGradient>
        <linearGradient id="metal-manecilla" x1="0" x2="1">
          <stop class="metal-claro" offset="0.48" stop-color="#ffffff" />
          <stop class="metal-oscuro" offset="0.52" stop-color="#a4abb0" />
        </linearGradient>
        <radialGradient id="oro-luna" cx="0.38" cy="0.35">
          <stop offset="0" stop-color="#fff3cf" />
          <stop offset="1" stop-color="#e6bb62" />
        </radialGradient>
        <clipPath id="ventana-luna">
          <path d="M249 436a51 51 0 0 1 102 0a20 20 0 0 1-40 0a11 11 0 0 0-22 0a20 20 0 0 1-40 0z" />
        </clipPath>
        <filter id="sombra" x="-150%" y="-20%" width="400%" height="140%">
          <feDropShadow dx="2" dy="6" stdDeviation="4" flood-opacity="0.45" />
        </filter>
      </defs>

      ${Esfera.marcas(300, 283, 288, 0.8, (i) => i % 5 === 0)}
      ${Esfera.marcas(60, 276, 288, 2)}
      ${Esfera.indices()}
      <text x="300" y="152" font-size="31">Meridiano</text>
      <text x="300" y="174" font-size="14">Cronógrafo</text>
      ${Esfera.subesfera(168, 300, [60, 15, 30, 45], 60)}
      ${Esfera.subesfera(432, 300, [30, 10, 20], 30)}
      ${Esfera.luna()}
      ${Esfera.manecillaChica("segundero", 168, 300, 46)}
      ${Esfera.manecillaChica("crono-minutos", 432, 300, 46)}
      ${Esfera.manecilla("horario", 19, 158, 30)}
      ${Esfera.manecilla("minutero", 15, 244, 34)}
      <g id="crono-segundos" filter="url(#sombra)">
        <path class="acento" d="M298.4 366L299.2 26h1.6L301.6 366z" />
        <circle class="acento" cx="300" cy="352" r="9" />
        <circle class="acento" cx="300" cy="300" r="10" />
      </g>
      <circle class="manecilla" cx="300" cy="300" r="5" />`;
  },

  girar(id, angulo) {
    const pieza = document.getElementById(id);
    const { x = 300, y = 300 } = pieza.dataset;
    pieza.setAttribute("transform", `rotate(${angulo.toFixed(3)} ${x} ${y})`);
  },
};

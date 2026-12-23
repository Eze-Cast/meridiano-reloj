const CIUDADES = [
  { nombre: "Ciudad de México", zona: "America/Mexico_City" },
  { nombre: "Nueva York", zona: "America/New_York" },
  { nombre: "Buenos Aires", zona: "America/Argentina/Buenos_Aires" },
  { nombre: "Madrid", zona: "Europe/Madrid" },
  { nombre: "Dubái", zona: "Asia/Dubai" },
  { nombre: "Tokio", zona: "Asia/Tokyo" },
  { nombre: "Sídney", zona: "Australia/Sydney" },
];

const OPCIONES = {
  caratula: [
    ["verde", "Verde", "#1e4d3c"],
    ["azul", "Azul", "#1f3c68"],
    ["salmon", "Salmón", "#dd9c82"],
    ["vino", "Vino", "#6a1b31"],
  ],
  caja: [
    ["acero", "Acero", "linear-gradient(135deg, #f8f9fa, #8a9197)"],
    ["oro", "Oro", "linear-gradient(135deg, #fff3d6, #b58a45)"],
  ],
  correa: [
    ["cafe", "Café", "#70452a"],
    ["negra", "Negra", "#2c2a2a"],
    ["gris", "Gris", "#8d8f90"],
  ],
};

const COLORES_TEMA = { verde: "#cbd6cc", azul: "#c6d0de", salmon: "#efd3c8", vino: "#dcc7cd" };
const CLAVE = "meridiano-ajustes";
const DIA = 86400000;

const elemento = (id) => document.getElementById(id);
const reducido = matchMedia("(prefers-reduced-motion: reduce)").matches;
const guardados = leerAjustes();
const crono = { inicio: 0, acumulado: 0, activo: false };
const horario = { desde: 0, hasta: 0, inicio: -Infinity };

let ciudad = CIUDADES.find(({ zona }) => zona === guardados.zona) ?? CIUDADES[0];
let ultimoTexto = "";
let desfases = {};
let minutoDesfase = -1;

function leerAjustes() {
  try {
    return JSON.parse(localStorage.getItem(CLAVE)) || {};
  } catch {
    return {};
  }
}

function guardar(cambios) {
  Object.assign(guardados, cambios);
  localStorage.setItem(CLAVE, JSON.stringify(guardados));
}

function calcularDesfase(zona, instante) {
  const partes = new Intl.DateTimeFormat("en-US", {
    timeZone: zona,
    hourCycle: "h23",
    year: "numeric",
    month: "numeric",
    day: "numeric",
    hour: "numeric",
    minute: "numeric",
    second: "numeric",
  }).formatToParts(instante);
  const leer = (tipo) => Number(partes.find(({ type }) => type === tipo).value);
  const local = Date.UTC(leer("year"), leer("month") - 1, leer("day"), leer("hour"), leer("minute"), leer("second"));
  return local - Math.floor(instante / 1000) * 1000;
}

function horaLocal(zona, instante) {
  const minuto = Math.floor(instante / 60000);
  if (minuto !== minutoDesfase) {
    minutoDesfase = minuto;
    desfases = {};
  }
  desfases[zona] ??= calcularDesfase(zona, instante);
  return instante + desfases[zona];
}

function momentoDelDia(hora) {
  if (hora < 6) return "de la madrugada";
  if (hora < 12) return "de la mañana";
  if (hora < 19) return "de la tarde";
  return "de la noche";
}

function escribirHora(local, instante) {
  const fecha = new Date(local);
  const hora = fecha.getUTCHours();
  const minutos = String(fecha.getUTCMinutes()).padStart(2, "0");
  const enDoce = hora % 12 || 12;
  const texto = `${enDoce === 1 ? "Es la" : "Son las"} ${enDoce}:${minutos} ${momentoDelDia(hora)} en ${ciudad.nombre}`;
  if (texto === ultimoTexto) return;
  ultimoTexto = texto;

  const luna = Astros.describir(instante);
  const fechaEscrita = fecha.toLocaleDateString("es-MX", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });

  elemento("hora-escrita").textContent = texto;
  elemento("luna-escrita").textContent =
    `${fechaEscrita[0].toUpperCase()}${fechaEscrita.slice(1)}. ${luna.nombre}, iluminada al ${luna.iluminada}%.`;
  elemento("dia").textContent = fecha.getUTCDate();
  elemento("disco-luna").setAttribute("transform", `rotate(${(luna.fase - 0.5) * 180})`);
}

function tiempoCrono() {
  return crono.acumulado + (crono.activo ? performance.now() - crono.inicio : 0);
}

function pintarCrono() {
  const total = tiempoCrono();
  const minutos = Math.floor(total / 60000);
  const segundos = (total % 60000) / 1000;
  const decimas = Math.floor(segundos * 10) / 10;

  elemento("cronografo-tiempo").textContent = `${String(minutos).padStart(2, "0")}:${decimas.toFixed(1).padStart(4, "0")}`;
  Esfera.girar("crono-segundos", segundos * 6);
  Esfera.girar("crono-minutos", (total / 60000 / 30) * 360);
}

function alternarCrono() {
  if (crono.activo) crono.acumulado = tiempoCrono();
  else crono.inicio = performance.now();
  crono.activo = !crono.activo;
  elemento("crono-iniciar").textContent = crono.activo
    ? "Detener cronógrafo"
    : crono.acumulado
      ? "Continuar cronógrafo"
      : "Iniciar cronógrafo";
  hundir("pulsador-arriba");
}

function reiniciarCrono() {
  Object.assign(crono, { acumulado: 0, activo: false });
  elemento("crono-iniciar").textContent = "Iniciar cronógrafo";
  hundir("pulsador-abajo");
}

function hundir(id) {
  elemento(id).classList.add("hundido");
  setTimeout(() => elemento(id).classList.remove("hundido"), 130);
}

function anguloSuave(local, ahora) {
  const avance = Math.min((ahora - horario.inicio) / 1500, 1);
  const suave = 1 - (1 - avance) ** 4;
  const medioDia = DIA / 2;
  const meta = local % medioDia;
  horario.hasta = meta;
  if (avance >= 1) return meta;

  let diferencia = (meta - horario.desde) % medioDia;
  if (diferencia > medioDia / 2) diferencia -= medioDia;
  if (diferencia < -medioDia / 2) diferencia += medioDia;
  return horario.desde + diferencia * suave;
}

function cuadro(ahora) {
  const instante = Date.now();
  const local = horaLocal(ciudad.zona, instante);
  const visible = anguloSuave(local, ahora);
  const segundos = (local / 1000) % 60;

  Esfera.girar("horario", (visible / (DIA / 2)) * 360);
  Esfera.girar("minutero", (visible / 3600000) * 360);
  Esfera.girar("segundero", (reducido ? Math.floor(segundos) : Math.floor(segundos * 8) / 8) * 6);
  escribirHora(local, instante);
  pintarCrono();
  requestAnimationFrame(cuadro);
}

function elegirCiudad(nueva) {
  horario.desde = horario.hasta;
  horario.inicio = reducido ? -Infinity : performance.now();
  ciudad = nueva;
  guardar({ zona: nueva.zona });
  document.querySelectorAll("#ciudades button").forEach((boton, i) => {
    boton.setAttribute("aria-pressed", CIUDADES[i] === nueva);
  });
}

function construirOpciones() {
  Object.entries(OPCIONES).forEach(([grupo, valores]) => {
    const elegido = valores.some(([id]) => id === guardados[grupo]) ? guardados[grupo] : valores[0][0];
    aplicarOpcion(grupo, elegido);

    valores.forEach(([id, nombre, color]) => {
      const etiqueta = document.createElement("label");
      etiqueta.className = "muestra";
      etiqueta.title = nombre;
      etiqueta.innerHTML = `
        <input type="radio" name="${grupo}" value="${id}" aria-label="${nombre}" ${id === elegido ? "checked" : ""} />
        <span style="--color: ${color}"></span>`;
      etiqueta.querySelector("input").addEventListener("change", () => {
        aplicarOpcion(grupo, id);
        guardar({ [grupo]: id });
      });
      elemento(`opcion-${grupo}`).append(etiqueta);
    });
  });
}

function aplicarOpcion(grupo, id) {
  document.body.dataset[grupo] = id;
  if (grupo === "caratula") document.querySelector('[name="theme-color"]').content = COLORES_TEMA[id];
}

Esfera.dibujar(elemento("esfera"));
construirOpciones();

CIUDADES.forEach((opcion) => {
  const boton = document.createElement("button");
  boton.type = "button";
  boton.textContent = opcion.nombre;
  boton.setAttribute("aria-pressed", opcion === ciudad);
  boton.addEventListener("click", () => elegirCiudad(opcion));
  elemento("ciudades").append(boton);
});

["crono-iniciar", "pulsador-arriba"].forEach((id) => elemento(id).addEventListener("click", alternarCrono));
["crono-reiniciar", "pulsador-abajo"].forEach((id) => elemento(id).addEventListener("click", reiniciarCrono));

addEventListener("pointermove", ({ clientX, clientY }) => {
  if (reducido) return;
  const giro = 30 + (clientX / innerWidth - 0.5) * 70 + (clientY / innerHeight - 0.5) * 30;
  document.documentElement.style.setProperty("--brillo", `${giro.toFixed(1)}deg`);
});

horario.desde = (10 * 60 + 9) * 60000;
horario.inicio = reducido ? -Infinity : performance.now() + 250;
requestAnimationFrame(cuadro);

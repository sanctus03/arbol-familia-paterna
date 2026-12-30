// Funciones comunes: personas, parentescos, fechas y textos
const F = window.FAMILIA, $ = s => document.querySelector(s), P = {};
F.personas.forEach(p => P[p.id] = p);
// F.web solo existe en la web de las webs de una sola familia, que genera publicar/una-familia.mjs: en el centro están los hermanos y no hay un «yo»
const RAMAS = { r1: "Abuelo paterno", r2: "Abuela paterna", r3: "Abuelo materno", r4: "Abuela materna" };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const llano = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const vivo = p => p.vida !== "fallecido";
const cv = p => vivo(p) ? " vivo" : "";
const apellidos = p => p.apellidos || [p.ap1, p.ap2].filter(Boolean).join(" ");
const completo = p => p.nombre + " " + apellidos(p);
const nom = (id, t) => P[id] ? `<span role="button" tabindex="0" class="enlace${cv(P[id])}" data-p="${id}">${esc(t || completo(P[id]))}</span>` : esc(t || id);
const rico = t => esc(t).replace(/\{\{([^|}]+)\|([^}]+)\}\}/g, (_, i, x) => nom(i, x));
const lugar = id => F.lugares.find(l => l.id === id);
const fotoLugar = id => (F.fotosLugares || []).find(f => f.lugar === id);

// Numeración: 1 yo, 2 padre, 3 madre; los padres de n son 2n y 2n+1
const A = [];
(function sube(id, n) { if (!id || !P[id]) return; A[n] = P[id]; P[id].n ??= n; sube(P[id].padre, 2 * n); sube(P[id].madre, 2 * n + 1); })(F.yo, 1);
const gen = n => Math.floor(Math.log2(n));
// Solo los números que tienen a alguien: con veinte generaciones hay millones de huecos vacíos
const FILA = []; Object.keys(A).forEach(n => (FILA[gen(+n)] ??= []).push(+n));
const parejas = g => [...new Set((FILA[g] || []).map(n => n - n % 2))];
const ramaN = n => n < 2 ? null : n === 2 ? "r1" : n === 3 ? "r3" : "r" + (Math.floor(n / 2 ** (gen(n) - 2)) - 3);
const ramasN = n => n < 2 ? ["r1", "r2", "r3", "r4"] : n === 2 ? ["r1", "r2"] : n === 3 ? ["r3", "r4"] : [ramaN(n)];
const hijosDe = p => F.personas.filter(x => x.padre === p.id || x.madre === p.id);
const hermanos = p => p.padre || p.madre ? F.personas.filter(x => x !== p && ((p.padre && x.padre === p.padre) || (p.madre && x.madre === p.madre))) : [];
// Un hijo con los padres probables lleva su línea discontinua, aunque sus hermanos la tengan firme
const dudoso = p => !!(p && p.estados && p.estados.padres && !p.estados.padres[0].startsWith("confirmado"));
const deQuien = p => { if (p.n) return p; const s = hermanos(p).filter(h => h.n); return s.find(h => !dudoso(h)) || s[0]; };
const rama = p => { const a = deQuien(p); return a && a.n > 1 ? ramaN(a.n) : p.rama || null; };
const color = r => r ? `var(--${r})` : "var(--tinta)";
const ANTE = [["", ""], ["Padre", "Madre"], ["Abuelo", "Abuela"], ["Bisabuelo", "Bisabuela"], ["Tatarabuelo", "Tatarabuela"], ["Trastatarabuelo", "Trastatarabuela"]];
const FILAS = [F.web ? F.web.centro : "Nosotros", "Padres", "Abuelos", "Bisabuelos", "Tatarabuelos", "Trastatarabuelos"];
const NUM = { 6: "Seis", 7: "Siete", 8: "Ocho", 9: "Nueve", 10: "Diez", 11: "Once", 12: "Doce", 13: "Trece", 14: "Catorce", 15: "Quince", 16: "Dieciséis", 17: "Diecisiete", 18: "Dieciocho", 19: "Diecinueve", 20: "Veinte", 21: "Veintiuna", 22: "Veintidós", 23: "Veintitrés", 24: "Veinticuatro", 25: "Veinticinco", 26: "Veintiséis", 27: "Veintisiete", 28: "Veintiocho", 29: "Veintinueve", 30: "Treinta", 31: "Treinta y una" };
const nomFila = g => FILAS[g] || `${NUM[g] || g} generaciones atrás`;
function parentesco(p) {
  const m = p.sexo === "m" ? 1 : 0;
  if (p.sinColocar) return "Parentesco por averiguar";
  if (p.n === 1) return F.web ? `Un${m ? "a" : "o"} de los ${F.web.centro.toLowerCase()}` : "Yo";
  const lado = n => gen(n) < 2 ? "" : gen(n) === 2 ? (n < 6 ? (m ? " paterna" : " paterno") : (m ? " materna" : " materno")) : `, por la rama ${/Abuela/.test(RAMAS[ramaN(n)]) ? "de la " : "del "}${RAMAS[ramaN(n)].toLowerCase()}`;
  if (p.n) return (gen(p.n) < 6 ? ANTE[gen(p.n)][m] : `Antepasad${m ? "a" : "o"}, ${nomFila(gen(p.n)).toLowerCase()}`) + lado(p.n);
  const h = deQuien(p);
  if (!h) return p.parentesco || "Pariente";
  const g = gen(h.n);
  if (!g) return F.web ? parentesco({ ...p, n: 1 }) : m ? "Hermana" : "Hermano";
  if (g > 5) return `${m ? "Hermana" : "Hermano"} de ${h.nombre}, ${h.sexo === "m" ? "antepasada" : "antepasado"} de hace ${nomFila(g).toLowerCase().replace(" atrás", "")}${lado(h.n)}`;
  const quien = `, ${m ? "hermana" : "hermano"} ${g === 1 ? (F.web ? "de " + h.nombre : h.n === 2 ? "de mi padre" : "de mi madre") : (h.sexo === "m" ? "de la " : "del ") + ANTE[g][h.sexo === "m" ? 1 : 0].toLowerCase() + lado(h.n).replace(/^ (pa|ma)tern./, h.n < 6 ? (h.sexo === "m" ? " paterna" : " paterno") : (h.sexo === "m" ? " materna" : " materno"))}`;
  return (m ? "Tía" : "Tío") + (g === 1 ? "" : m ? " " + ANTE[g][1].toLowerCase() : " " + ANTE[g][0].toLowerCase()) + quien;
}
const MESES = "enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre".split(" ");
function fecha(o) {
  if (!o || !o.fecha) return "";
  const s = o.fecha.startsWith("--") ? ["", ...o.fecha.slice(2).split("-")] : o.fecha.split("-");
  const t = (s[2] ? +s[2] + " de " : "") + (s[1] ? MESES[s[1] - 1] : "") + (s[0] ? (s[1] ? " de " : "") + s[0] : " (falta el año)");
  return (o.aprox ? "hacia " : "") + t;
}
const anio = o => o && o.fecha && !o.fecha.startsWith("--") ? +o.fecha.slice(0, 4) : null;
const anios = p => { const n = anio(p.nac), d = anio(p.def); return (n ? (p.nac.aprox ? "h. " : "") + n : "") + (d ? (n ? " – " : "† ") + d : ""); };
const iniciales = p => p.nombre[0] + p.ap1.replace(/^de /, "")[0];
const bodaDe = p => p.boda || (P[p.pareja] || {}).boda;
const tieneApellido = a => F.personas.filter(p => p.ap1 === a || p.ap2 === a);
const E = document.createElement("canvas").getContext("2d");
function parte(t, fuente, ancho) {
  E.font = fuente + " Figtree, system-ui, sans-serif"; const r = []; let l = "";
  t.split(" ").forEach(w => { const x = l ? l + " " + w : w; if (l && E.measureText(x).width > ancho) { r.push(l); l = w; } else l = x; });
  if (l) r.push(l); return r;
}

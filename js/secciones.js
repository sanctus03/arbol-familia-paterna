const boton = (r, t, on, at) => `<button class="pildora" ${at}="${r}" aria-pressed="${on}"><span class="punto" style="--c:${color(r)}"></span>${t}</button>`;
const vacia = (id, nombre, frase) => { const s = $("#" + id); s.className = "vacia"; s.innerHTML = `<div class="dentro"><p><b>${nombre}.</b> ${frase}</p></div>`; };
const plural = (n, a, b) => `${n} ${n === 1 ? a : b}`;
const nacidos = () => F.personas.filter(p => anio(p.nac)).sort((a, b) => anio(a.nac) - anio(b.nac));

function portada() {
  const yo = P[F.yo], viejo = nacidos().find(p => !p.base || p.base[0] !== "sin confirmar");
  const grupos = {}; F.personas.filter(p => !p.n || p.sinColocar).forEach(p => { const h = deQuien(p); if (h && h.n === 1) return; const k = h ? h.id : /^Prim[oa],|^Hij[oa] de/.test(p.parentesco) ? "primos" : "zz"; (grupos[k] ||= []).push(p); });
  const orden = Object.keys(grupos).sort((a, b) => ((P[a] || {}).n || 999) - ((P[b] || {}).n || 999));
  const tit = k => k === "primos" ? F.web ? F.web.hijos : "Primos" : k === "zz" ? "Otras parejas" : P[k].n < 4 ? F.web ? `Hermanos de <span class="${cv(P[k])}">${esc(P[k].nombre)}</span>` : `Hermanos de ${P[k].n === 2 ? "mi padre" : "mi madre"}` : `Hermanos ${P[k].sexo === "m" ? "de la" : "del"} ${(ANTE[gen(P[k].n)] || ["Antepasado", "Antepasada"])[P[k].sexo === "m" ? 1 : 0].toLowerCase()} <span class="${cv(P[k])}">${esc(P[k].nombre)}</span>`;
  $("#arbol").innerHTML = `<div class="portada"><div class="dentro">
    <h1>Familia<br><span class="vivo">${esc(yo.ap1)}<br>${esc(yo.ap2)}</span></h1>
    <p>Somos ${F.personas.filter(p => !p.sinColocar).length} personas repartidas en ${F.lugares.length} lugares. Lo más antiguo que sabemos es de ${viejo.nac.aprox ? "hacia " : ""}${anio(viejo.nac)}${viejo.enlace === "probable" ? ", probablemente" : ""}.</p>
    <div class="mandos"><div class="ramas" role="group" aria-label="Resaltar una rama">${Object.keys(RAMAS).map(r => boton(r, RAMAS[r], false, "data-foco")).join("")}</div>
    <div class="selector" role="group" aria-label="Tipo de árbol"><button data-vista="clasico" aria-pressed="true">Árbol clásico</button><button data-vista="abanico" aria-pressed="false">Abanico</button></div></div></div></div>
    <div class="aviso" id="aviso" hidden><span>El árbol sigue hacia los lados: deslízalo para verlo entero.</span><button class="pildora irme" id="irme">${F.web ? "Ir al centro" : "Ir a mí"}</button></div>
    <p class="mas"><button class="pildora" id="mas" aria-expanded="false">Ver más generaciones</button></p>
    <div class="lienzo" id="lienzo" tabindex="-1"></div>
    <div class="debajo"><div class="dentro"><button class="masgente" id="masgente" aria-expanded="false" aria-controls="otros">${F.web ? "Hijos, tíos y otros parientes" : "Tíos, primos y otros parientes"}</button>
    <div class="otros" id="otros" hidden>${orden.map(k => `<div><h3><span class="punto" style="--c:${color(P[k] ? ramaN(P[k].n) : null)}"></span><span>${tit(k)}</span></h3><ul>${grupos[k].map(p => `<li>${nom(p.id, k === "zz" || (F.web && k === "primos") ? completo(p) : p.nombre)}</li>`).join("")}</ul></div>`).join("")}</div>
    <div class="leyenda">${Object.keys(RAMAS).map(r => `<span><i class="punto" style="--c:${color(r)}"></i>${RAMAS[r]}</span>`).join("")}<span><i class="mues"></i>Confirmado</span><span><i class="mues p"></i>Probable o sin nombre</span><span><i class="mues q">?</i>Faltan sus padres</span><span><svg width="26" height="16" fill="none" stroke="currentColor" stroke-width="1.700">${anillos(13, 8)}</svg>Pareja, con el año de la boda si se sabe</span></div></div></div>`;
}

// Una línea por familia que se abre y se cierra. La usan anécdotas, documentos y títulos
const apellidoRama = r => { const p = A[3 + +r[1]]; return p ? p.ap1.replace(/^de (?!la )/, "") : RAMAS[r]; };
const desplegable = (r, cuenta, dentro) => { const t = `<span class="cual"><h3>${esc(apellidoRama(r))}</h3><small>${RAMAS[r]}, ${cuenta}</small></span>`; return dentro ? `<details class="familia" data-rama="${r}" style="--c:var(--${r})"><summary>${t}</summary><div class="panel">${dentro}</div></details>` : `<div class="familia sin" style="--c:var(--${r})">${t}</div>`; };
const tituloDoc = id => F.documentos.find(d => d.id === id).titulo, botonDoc = (id, t) => `<span role="button" tabindex="0" class="enlace" data-doc="${id}">${esc(t)}</span>`;
const docsDe = p => F.documentos.filter(d => d.personas.includes(p.id)).sort((a, b) => a.anio - b.anio);
function anecdotas() {
  const c = Object.entries(F.anecdotas).flatMap(([tema, l]) => l.map(a => ({ ...a, tema })));
  if (!c.length) return vacia("anecdotas", "Anécdotas", "Todavía no hay ninguna.");
  const una = a => `<article class="anec"><small>${a.tema}</small><h4>${esc(a.titulo)}</h4><p>${rico(a.texto)}</p>${a.doc ? `<p>${[a.doc].flat().map((d, i, l) => botonDoc(d, l.length > 1 ? tituloDoc(d) : "Ver el documento")).join(", ")}</p>` : ""}</article>`;
  $("#anecdotas").innerHTML = `<div class="dentro"><h2>${F.titulos.anecdotas}</h2>${Object.keys(RAMAS).map(r => { const l = c.filter(a => a.rama === r); return desplegable(r, l.length ? plural(l.length, "anécdota", "anécdotas") : "todavía sin anécdotas", l.length && `<div class="anecs">${l.map(una).join("")}</div>`); }).join("")}</div>`;
}

const tapaDoc = d => d.tapa || (d.personas || d.quien || []).some(i => P[i] && vivo(P[i])) ? " vivo" : "";
const medio = f => f.tipo === "video" ? `<video src="${f.archivo}" preload="metadata" muted></video>` : f.tipo === "audio" ? `<p>Audio</p>` : `<img src="${f.archivo}" alt="" loading="lazy">`;
function fotos() {
  if (!F.fotos.length) return vacia("fotos", "Fotos", "Aún no hay fotos, vídeos ni audios de la familia.");
  $("#fotos").innerHTML = `<div class="dentro"><h2>${F.titulos.fotos || "Las caras de la familia"}</h2><div class="minis">${F.fotos.map((f, i) => `<button class="mini" data-foto="${i}"><span class="img${tapaDoc(f)}">${medio(f)}</span><b>${f.anio || "Sin fecha"}</b><span class="${tapaDoc(f)}">${(f.quien || []).map(q => esc(P[q].nombre)).join(", ")}</span>${f.lugar ? `<span class="anio">${lugar(f.lugar).nombre}</span>` : ""}</button>`).join("")}</div></div>`;
}

// Un papel de varias familias sale en cada una
const docsRama = r => F.documentos.filter(d => !r || d.ramas.includes(r)).sort((a, b) => a.anio - b.anio);
function documentos() {
  if (!F.documentos.length) return vacia("documentos", "Documentos", "Todavía no hay ninguno.");
  const mini = d => `<button class="mini" data-doc="${d.id}"><span class="img${tapaDoc(d)}">${d.paginas[0].img ? `<img src="${d.paginas[0].img}" alt="" loading="lazy">` : `<span class="copiado">${esc(d.paginas[0].texto)}</span>`}</span><b>${esc(d.titulo)}</b><span class="anio">${esc(d.fecha)}</span></button>`;
  $("#documentos").innerHTML = `<div class="dentro"><h2>${F.titulos.documentos}</h2>${Object.keys(RAMAS).map(r => { const l = docsRama(r); return desplegable(r, l.length ? plural(l.length, "documento", "documentos") : "todavía sin documentos", l.length && `<div class="minis">${l.map(mini).join("")}</div>`); }).join("")}</div>`;
}

// Visor
let vis = { l: [], i: 0, z: 1 };
// Si se abre desde una familia, las flechas pasan solo por los papeles de esa familia
function abreDoc(id, r) {
  vis = { l: docsRama(r).flatMap(d => d.paginas.map((p, k) => ({ d, p, k }))), i: 0, z: 1 };
  vis.i = vis.l.findIndex(x => x.d.id === id); pintaVisor(); cierraFicha(); $("#visor").showModal();
}
function abreFoto(i) {
  vis = { l: F.fotos.map(f => ({ d: { titulo: f.anio || "Foto", fecha: f.lugar ? lugar(f.lugar).nombre : "", que: f.texto || "", personas: f.quien || [], procede: "Archivo de la familia", paginas: [1] }, p: { img: f.archivo, tipo: f.tipo }, k: 0 })), i, z: 1 }; pintaVisor(); $("#visor").showModal();
}
function pintaVisor() {
  const { d, p, k } = vis.l[vis.i], m = p.marca, src = p.img;
  $("#visor").innerHTML = `<div class="hoja" tabindex="0"><div class="papel${tapaDoc(d)}" style="width:${vis.z * 100}%;max-width:${vis.z * 820}px">${p.tipo === "video" ? `<video src="${src}" controls></video>` : p.tipo === "audio" ? `<audio src="${src}" controls></audio>` : p.texto ? `<div class="copiado">${esc(p.texto)}</div>` : `<img src="${src}" alt="${esc(d.titulo)}">`}${m ? (Array.isArray(m[0]) ? m : [m]).map(x => `<div class="marca" style="left:${x[0]}%;top:${x[1]}%;width:${x[2]}%;height:${x[3]}%"></div>`).join("") : ""}</div></div>
  <aside><div class="botones"><button class="redondo" data-v="ant" aria-label="Anterior" ${vis.i ? "" : "disabled"}>←</button><button class="redondo" data-v="sig" aria-label="Siguiente" ${vis.i < vis.l.length - 1 ? "" : "disabled"}>→</button><button class="redondo" data-v="menos" aria-label="Alejar" ${vis.z > 1 ? "" : "disabled"}>−</button><button class="redondo" data-v="mas" aria-label="Acercar" ${vis.z < 3 ? "" : "disabled"}>+</button><button class="redondo" data-v="cierra" aria-label="Cerrar" autofocus>×</button></div>
  <div><h3>${esc(d.titulo)}</h3><small>${esc(d.fecha)}${d.paginas.length > 1 ? `. Hoja ${k + 1} de ${d.paginas.length}` : ""}</small></div>${p.pie ? `<p><strong>${esc(p.pie)}</strong></p>` : ""}<p>${rico(d.que)}</p>
  <div><small>De quién habla</small>${d.personas.map(i => nom(i)).join(", ")}</div><div><small>De dónde sale</small>${rico(d.procede)}</div></aside>`;
  const im = $("#visor .papel img"), q = $("#visor .marca"); // La hoja se abre en el trozo marcado
  if (im && q) im.decode().then(() => q.scrollIntoView({ block: "center", inline: "center", behavior: "instant" })).catch(() => {});
}
function mandoVisor(v) {
  if (v === "cierra") return $("#visor").close();
  if (v === "ant" && vis.i) { vis.i--; vis.z = 1; } if (v === "sig" && vis.i < vis.l.length - 1) { vis.i++; vis.z = 1; }
  if (v === "mas") vis.z = Math.min(3, vis.z + .5); if (v === "menos") vis.z = Math.max(1, vis.z - .5);
  pintaVisor(); const b = $(`#visor [data-v="${v}"]`); (b && !b.disabled ? b : $("#visor .hoja")).focus();
}

// Fuentes: todo lo leído
const usa = (p, k) => [(p.base || ["", "familia"])[1], ...Object.values(p.estados || {}).map(e => e[1]), ...["nac", "def", "boda", "oficio"].map(c => (p[c] || {}).fuente)].includes(k);
function fuentes() {
  const c = Object.entries(F.consultado || {}); if (!c.length) return vacia("fuentes", "Fuentes", "Todavía no hay ninguna.");
  $("#fuentes").innerHTML = `<div class="dentro"><h2>${F.titulos.fuentes}</h2><p class="entrada">Cada papel, estudio y página que hemos consultado, y qué ha dado.${F.web ? "" : " Las direcciones de internet están en la carpeta de notas."}</p>${c.map(([t, l]) => `<div class="leido"><h3>${t}</h3><div>${l.map(x => {
    const g = F.personas.filter(p => (x.claves || []).some(k => usa(p, k)));
    return `<article><h4${x.quien ? ` class="${cv(P[x.quien])}"` : ""}>${esc(x.titulo)}</h4>${x.autor ? `<small>${esc(x.autor)}</small>` : ""}<p>${rico(x.dio)}</p>${x.doc ? `<p>${x.doc.map(d => botonDoc(d, x.doc.length > 1 ? tituloDoc(d) : "Ver las hojas")).join(", ")}</p>` : ""}${g.length ? `<details><summary>${plural(g.length, "persona se apoya", "personas se apoyan")} en esto</summary><p>${g.map(p => nom(p.id)).join(", ")}</p></details>` : ""}</article>`;
  }).join("")}</div></div>`).join("")}</div>`;
}

// Títulos nobiliarios, por ramas
function titulos() {
  if (!$("#titulos")) return; // la web paterna no tiene
  const anios = p => { const a = anio(p.nac), b = anio(p.def); return a && b ? `${a}-${b}` : a ? `nació en ${a}` : b ? `murió en ${b}` : ""; };
  const uno = x => { const n = x.quien.length; return `<article><h4>${esc(x.titulo)}</h4><ul>${x.quien.map(i => { const p = P[i], a = anios(p), d = p.enlace === "probable" || (p.oficio && p.oficio.estado === "probable"); return `<li${d ? ' class="dudoso"' : ""}>${nom(i)}${a || d ? `<small>${[a, d && "probable"].filter(Boolean).join(", ")}</small>` : ""}</li>`; }).join("")}</ul>${x.nota ? `<p>${rico(x.nota)}</p>` : ""}</article>`; };
  const N = F.nobleza || {};
  $("#titulos").innerHTML = `<div class="dentro"><h2>${F.titulos.titulos}</h2><p class="entrada">Los títulos que llevaron nuestros antepasados, del más reciente al más antiguo. Algunos les llegaron por su boda. Que un antepasado tuviera un título no quiere decir que hoy lo tengamos nosotros.</p>${Object.keys(RAMAS).map(r => {
    const l = N[r] || [], t = l.filter(x => !x.senorio), s = l.filter(x => x.senorio);
    return desplegable(r, t.length ? plural(t.length, "título", "títulos") + (s.length ? " y " + plural(s.length, "señorío", "señoríos") : "") : "sin títulos", l.length && `<div class="nobles">${t.map(uno).join("")}</div>${s.length ? `<details class="lejos"><summary>Ver los señoríos</summary><p>Un señor mandaba en un pueblo o en unas tierras, pero no era un título como conde o marqués.</p><div class="nobles">${s.map(uno).join("")}</div></details>` : ""}`);
  }).join("")}</div>`;
}

// Recorrido
const SIMB = { nac: '<circle r="8" fill="var(--c)"/>', boda: '<path d="M0-10L10 0 0 10-10 0z" fill="var(--c)"/>', def: '<circle r="7" fill="var(--gris)" stroke="var(--c)" stroke-width="3"/>' };
let hechos = [], sueltos = 0, tocando = null;
function recorrido() {
  const cruz = p => `{{${p.id}|${completo(p)}}}`;
  F.personas.forEach(p => {
    [["nac", "Nace"], ["def", "Muere"]].forEach(([t, v]) => { const a = anio(p[t]); if (a) hechos.push({ a, m: +(p[t].fecha.split("-")[1] || 0), t, p, l: p[t].lugar, texto: `${v} ${cruz(p)}${p[t].lugar ? " en " + lugar(p[t].lugar).nombre : ""}${p[t].aprox ? " (fecha aproximada)" : ""}.` }); });
    const b = p.boda; if (anio(b)) hechos.push({ a: anio(b), m: 0, t: "boda", p, l: b.lugar, texto: `Se casan ${cruz(p)} y ${P[p.pareja] ? cruz(P[p.pareja]) : "su pareja"}.` });
  });
  sueltos = hechos.filter(h => !h.l).length;
  F.momentos.forEach(x => hechos.push({ a: x.anio, m: x.mes || 0, texto: x.texto }));
  hechos.sort((x, y) => x.a - y.a || x.m - y.m);
  if (!hechos.length) return vacia("recorrido", "Recorrido", "Hace falta alguna fecha para dibujarlo.");
  const a0 = hechos[0].a, a1 = hechos.at(-1).a, L = F.lugares.filter(l => hechos.some(h => h.l === l.id));
  $("#recorrido").innerHTML = `<div class="dentro"><h2>${a1 - a0} años de familia</h2><div class="gigante" id="ganio"></div><p class="frase" id="gfrase" aria-live="polite"></p>
  <div class="control"><button class="principal" id="gplay">Reproducir</button><input type="range" id="gbarra" min="${a0}" max="${a1}" value="${a0}" aria-label="Año"></div>
  ${L.map(l => `<div class="pista"><span>${l.nombre}</span><div class="via">${hechos.filter(h => h.l === l.id).map(h => `<svg width="24" height="24" viewBox="-12 -12 24 24" data-a="${h.a}" style="left:${2 + 96 * (h.a - a0) / (a1 - a0 || 1)}%;--c:${color(rama(h.p))}">${SIMB[h.t]}</svg>`).join("")}</div></div>`).join("")}
  <div class="leyenda"><span><svg width="20" height="20" viewBox="-12 -12 24 24" style="--c:var(--tinta)">${SIMB.nac}</svg>Nacimiento</span><span><svg width="20" height="20" viewBox="-12 -12 24 24" style="--c:var(--tinta)">${SIMB.boda}</svg>Boda</span><span><svg width="20" height="20" viewBox="-12 -12 24 24" style="--c:var(--tinta)">${SIMB.def}</svg>Muerte</span></div>
  ${sueltos ? `<p class="notapie">${plural(sueltos, "momento no tiene lugar conocido y no lleva", "momentos no tienen lugar conocido y no llevan")} fila.</p>` : ""}</div>`;
  ponAnio(a0);
}
function ponAnio(a, h) {
  h ||= hechos.filter(x => x.a <= a).at(-1);
  $("#ganio").textContent = a; $("#gbarra").value = a; $("#gfrase").innerHTML = (h.a < a ? `Lo último, en ${h.a}: ` : "") + rico(h.texto);
  document.querySelectorAll(".via svg").forEach(s => s.classList.toggle("luego", +s.dataset.a > a));
}
function para() { clearTimeout(tocando); tocando = null; if ($("#gplay")) $("#gplay").textContent = "Reproducir"; }
function toca() {
  if (tocando) return para();
  let i = hechos.findIndex(h => h.a > +$("#gbarra").value); if (i < 0) i = 0;
  $("#gplay").textContent = "Pausar";
  const paso = () => { ponAnio(hechos[i].a, hechos[i]); if (++i >= hechos.length) return para(); tocando = setTimeout(paso, 2600); };
  tocando = 1; paso();
}

// Lugares
function lugares() {
  if (!F.lugares.length) return vacia("lugares", "Lugares", "Todavía no hay ninguno.");
  const [c, ...o] = F.lugares, rad = Math.PI / 180;
  o.forEach(l => {
    const f1 = c.lat * rad, f2 = l.lat * rad, dl = (l.lon - c.lon) * rad;
    l.km = Math.round(6371 * Math.acos(Math.sin(f1) * Math.sin(f2) + Math.cos(f1) * Math.cos(f2) * Math.cos(dl)));
    l.rumbo = Math.atan2(Math.sin(dl) * Math.cos(f2), Math.cos(f1) * Math.sin(f2) - Math.sin(f1) * Math.cos(f2) * Math.cos(dl));
  });
  const dentro = o.filter(l => !l.fuera), mk = Math.max(...dentro.map(l => l.km)); o.forEach(l => { const r = 470 * Math.sqrt(l.km / mk); l.x = r * Math.sin(l.rumbo); l.y = -r * Math.cos(l.rumbo); });
  const xs = [0, ...dentro.map(l => l.x)], ys = [0, ...dentro.map(l => l.y)], x0 = Math.min(...xs) - 50, y0 = Math.min(...ys) - 50, w = Math.max(...xs) + 190 - x0, h = Math.max(...ys) + 60 - y0;
  const svg = `<svg viewBox="${x0} ${y0} ${w} ${h}" role="img" aria-label="Mapa esquemático">${[...dentro].sort((a, b) => b.km - a.km).map(l => { const d = Math.hypot(l.x, l.y), nx = -l.y / d, ny = l.x / d; return l.ramas.map((r, i) => { const k = (i - (l.ramas.length - 1) / 2) * 5; return `<path d="M${nx * k} ${ny * k}L${l.x + nx * k} ${l.y + ny * k}" stroke="${color(r)}" stroke-width="4"/>`; }).join(""); }).join("")}
  ${dentro.map(l => `<circle cx="${l.x}" cy="${l.y}" r="9" fill="var(--claro)"/><text x="${l.x + (l.rotulo ? l.rotulo[0] : l.x < 0 && l.y < 0 ? -16 : 16)}" y="${l.y + (l.rotulo ? l.rotulo[1] : l.y > 150 ? 6 : 1)}" text-anchor="${(l.rotulo ? l.rotulo[0] : l.x < 0 && l.y < 0 ? -1 : 1) < 0 ? "end" : "start"}" font-size="19" font-weight="700">${l.nombre}<tspan font-weight="400" font-size="16" dx="7">${l.km.toLocaleString("es-ES", { useGrouping: "always" })} km</tspan></text>`).join("")}
  <circle r="15" fill="var(--amarillo)"/><text x="26" y="8" font-size="24" font-weight="700">${c.nombre}</text></svg>`;
  const fl = F.fotosLugares || [];
  const s = $("#lugares"); s.classList.add("ciruela");
  s.innerHTML = `<div class="dentro"><h2>${F.titulos.lugares}</h2><div class="dosmapa"><div>${svg}<p class="notapie">La dirección es la real. Las distancias son en línea recta y en el dibujo las largas están encogidas.</p></div>
  <div>${F.lugares.map(l => `<div class="sitio"><h3>${l.ramas.map(r => `<span class="punto" style="--c:${color(r)}"></span>`).join("")}${l.nombre}${l.km ? `<small>${l.km.toLocaleString("es-ES", { useGrouping: "always" })} km</small>` : ""}</h3><p>${rico(l.texto)}</p></div>`).join("")}</div></div>
  ${fl.length ? `<div class="album">${fl.map(f => `<figure><img src="${f.archivo}" alt="${esc(f.texto)}" loading="lazy"><figcaption>${esc(f.texto)}<small>Foto de ${esc(f.autor)}, licencia ${esc(f.licencia)}</small></figcaption></figure>`).join("")}</div>` : ""}</div>`;
}

// Apellidos
function apellidosSec() {
  const g = [[{ a: A[2].ap1, n: 2, t: `Es el apellido del padre, {{${A[2].id}|${completo(A[2])}}}` }, { a: A[3].ap1, n: 3, t: `Es el apellido de la madre, {{${A[3].id}|${completo(A[3])}}}` }]];
  const TT = ["Del padre y de la madre", "De las abuelas", "De las bisabuelas", "De las tatarabuelas", "De las trastatarabuelas"];
  for (let k = 1; k <= maxGen(); k++) { const f = []; for (const n of k < 4 ? Array.from({ length: 2 ** k }, (_, i) => 2 ** k + i) : FILA[k]) { const p = A[n]; if (p && p.n !== n) continue; if (p && p.ap2) { const m = A[2 * n + 1]; f.push({ a: p.ap2, n: k === 1 ? 2 * n + 1 : n, t: m ? `Viene de {{${m.id}|${completo(m)}}}, madre de {{${p.id}|${p.nombre}}}` : `Viene de la madre de {{${p.id}|${completo(p)}}}, de quien aún no sabemos el nombre` }); } else if (k < 4) f.push({ a: "?", n: k === 1 ? 2 * n + 1 : n }); } if (f.some(x => x.t)) g.push(f); }
  const tot = g.flat().filter(x => x.t); F._ap = tot;
  const tapa = a => tieneApellido(a).every(vivo) ? " vivo" : "";
  $("#apellidos").innerHTML = `<div class="dentro"><h2>${new Set(tot.map(x => x.a)).size} apellidos conocidos</h2>${g.map((f, i) => `<div class="gen"><p>${TT[i] || nomFila(i + 1)}</p><div class="apes">${f.map(x => x.t ? `<button class="${tapa(x.a)}" data-ape="${tot.indexOf(x)}" aria-pressed="false" style="--c:${color(ramaN(x.n))}">${esc(x.a.replace(/^de (?!la )/, ""))}</button>` : `<span class="no" style="--c:${color(ramaN(x.n))}">?</span>`).join("")}</div></div>`).join("")}
  <p class="dequien" id="dequien" aria-live="polite">Pulsa un apellido para ver de quién viene.</p><p class="notapie">${esc(F.origenApellido)}</p></div>`;
}

// Plan
function plan() {
  const l = FILA.flat().filter(n => n > 1 && A[n].n === n).map(n => A[n]).map(p => {
    const f = []; const n = p.nac || {}, d = p.def || {};
    if (!anio(n)) f.push("el año en que nació"); else if (n.aprox) f.push("la fecha exacta en que nació"); if (!n.lugar) f.push("dónde nació");
    if (!anio(bodaDe(p))) f.push("la boda"); if (!vivo(p) && !anio(d)) f.push("cuándo y dónde murió"); if (p.vida === "sin confirmar" && gen(p.n) > 2) f.push("si ha fallecido");
    if (!p.padre && !p.madre) f.push("sus padres"); if (!p.pareja && gen(p.n) > 0) f.push("el nombre de su pareja");
    return { p, f, x: F.plan[p.id] || { donde: "En casa", paso: "Preguntarlo en la próxima comida familiar." } };
  }).filter(t => t.f.length);
  if (!l.length) return vacia("plan", "Plan", "No falta nada por ahora.");
  const sin = FILA.flat().filter(n => A[n].n === n && !A[2 * n] && !A[2 * n + 1]).length;
  $("#plan").innerHTML = `<div class="dentro"><h2>Faltan los padres de ${sin} antepasados</h2>${(() => { const ficha = ({ p, f, x }) => `<article class="tarea" style="--c:${color(rama(p))}"><h3 class="${cv(p)}">${esc(completo(p))}</h3><p><span>Falta</span> ${f.join(", ").replace(/, ([^,]*)$/, " y $1")}.</p><p><span>Dónde puede estar</span> ${rico(x.donde)}.</p><p><span>Siguiente paso</span> ${rico(x.paso)}</p></article>`, lejos = l.filter(t => gen(t.p.n) > 6); return `<div class="plan">${l.filter(t => gen(t.p.n) <= 6).map(ficha).join("")}</div>${lejos.length ? `<details class="lejos"><summary>Ver los ${lejos.length} más antiguos</summary><div class="plan">${lejos.map(ficha).join("")}</div></details>` : ""}`; })()}</div>`;
}

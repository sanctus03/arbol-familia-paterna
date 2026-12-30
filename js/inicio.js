// Ficha, buscador, ojo y botones
let vista = "clasico", foco = null, volver = null;
function dibuja(anima, centra) {
  const c = $("#lienzo"), s = c.scrollLeft; vista === "clasico" ? clasico(c, anima) : abanico(c);
  if (foco) c.querySelector("svg").dataset.foco = foco;
  if (anima) setTimeout(() => c.querySelector("svg.anima")?.classList.remove("anima"), 1300);
  const cabe = c.scrollWidth <= c.clientWidth + 1, corto = vista === "abanico" && maxGen() > TOPE; $("#aviso").hidden = cabe && !corto;
  $("#aviso span").textContent = corto ? "El abanico llega a seis generaciones; las demás están en el árbol clásico." : "El árbol sigue hacia los lados: deslízalo para verlo entero.";
  c.scrollLeft = centra === false ? s : centro(c);
}
// Abre o pliega las generaciones más antiguas. Si se dice una persona, la deja en el centro
function despliega(v, id) {
  entero = v; const b = $("#mas"); b.setAttribute("aria-expanded", v); b.textContent = v ? `Ver solo ${PLEGADO} generaciones` : `Ver las ${maxGen()} generaciones`;
  dibuja(false, false); const c = $("#lienzo"), g = id && c.querySelector(`[data-p="${id}"]`); g ? g.scrollIntoView({ block: "center", inline: "center", behavior: "instant" }) : c.scrollLeft = centro(c);
}
const centro = c => vista === "clasico" ? c.dataset.cx - c.clientWidth / 2 : (c.scrollWidth - c.clientWidth) / 2;
function estados(p) {
  const e = [], n = p.nac || {}, d = p.def || {}, pr = p.estados || {};
  const [bs, bf] = p.base || ["confirmado por la familia", "familia"], pon = (k, o = {}) => { if (!pr[k]) e.push([k, o.estado || bs, o.fuente || bf]); };
  pon(p.titulo ? "nombre y título" : "nombre");
  if (n.fecha) pon("nacimiento", n);
  if (p.padre || p.madre) pon("padres");
  if (p.pareja) pon("pareja");
  if (p.boda) pon("boda", p.boda);
  if (d.fecha || (p.vida === "fallecido" && !p.notaVida)) pon("fallecimiento", d);
  if (p.lugares) pon("lugares");
  if (p.oficio) pon("oficio", p.oficio);
  Object.entries(pr).forEach(([k, [s, f]]) => e.push([k, s, f]));
  const por = {}; e.forEach(([k, s, f]) => ((por[f] ||= {})[s] ||= []).push(k));
  return Object.entries(por).map(([f, o]) => `<p>${Object.entries(o).map(([s, k]) => `<b>${s[0].toUpperCase() + s.slice(1)}:</b> ${k.join(", ")}.`).join(" ")} Fuente: ${rico(F.fuentes[f])}.</p>`).join("");
}
function ficha(p) {
  const l = (p.nac || {}).lugar || (p.def || {}).lugar || (p.lugares || [])[0], fl = l && fotoLugar(l), propia = F.fotos.find(f => f.tipo === "foto" && f.quien.length === 1 && f.quien[0] === p.id), D = [];
  const lista = a => a.map(x => nom(x.id, x.nombre)).join(", "), en = o => o.lugar ? ", " + lugar(o.lugar).nombre : "";
  if (p.nac) D.push(["Nació", fecha(p.nac) + en(p.nac)]);
  if (p.def) D.push(["Murió", fecha(p.def) + en(p.def)]); else D.push(["Vida", p.notaVida || (p.vida === "fallecido" ? "Ha fallecido; falta la fecha" : p.vida === "vive" ? "Vive" : "No consta que haya fallecido; se trata como persona viva")]);
  if (p.lugares) D.push(["Lugares", p.lugares.map(x => lugar(x).nombre).join(", ")]);
  if (p.padre || p.madre) D.push(["Padres", [p.padre, p.madre].filter(Boolean).map(x => nom(x)).join(P[p.madre] && /^H?I/.test(P[p.madre].nombre) ? " e " : " y ")]);
  if (p.pareja) D.push(["Pareja", nom(p.pareja) + (anio(bodaDe(p)) ? `, casados ${bodaDe(p).aprox ? "hacia" : "en"} ${anio(bodaDe(p))}` : "")]);
  const h = hijosDe(p), s = hermanos(p); if (h.length) D.push(["Hijos", lista(h)]); if (s.length) D.push(["Hermanos", lista(s)]);
  if (p.oficio) D.push(["Oficio", esc(p.oficio.texto)]);
  const ds = docsDe(p); if (ds.length) D.push(["Papeles", ds.map(d => botonDoc(d.id, d.titulo)).join(", ")]);
  return `<button class="cerrar" data-cierra aria-label="Cerrar">×</button><div class="cab${propia || fl ? "" : " lisa"}" style="--c:${color(rama(p))}">${propia ? `<img class="${cv(p)}" src="${propia.archivo}" alt="">` : fl ? `<img src="${fl.archivo}" alt="${esc(fl.texto)}">` : ""}</div>
  ${!propia && fl ? `<p class="pie-foto">${lugar(l).nombre}. Foto de ${esc(fl.autor)}, ${esc(fl.licencia)}</p>` : ""}
  <div class="cuerpo"><div><h3 class="${cv(p)}">${esc(completo(p))}</h3><p class="kin"><span class="punto" style="--c:${color(rama(p))}"></span>${parentesco(p)}</p></div>
  <dl>${D.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join("")}</dl>${p.historia ? `<p>${rico(p.historia)}</p>` : ""}${p.eseDia ? `<p>${esc(p.eseDia.texto)} Fuente: ${rico(F.fuentes[p.eseDia.fuente])}.</p>` : ""}<div class="estados">${estados(p)}</div></div>`;
}
function abreFicha(id, desde) {
  const f = $("#ficha"), p = P[id]; if (!p) return;
  const dentro = desde && desde.closest("#ficha"); if (!dentro) volver = desde || null;
  if ($("#visor").open) $("#visor").close();
  f.innerHTML = ficha(p); f.hidden = false; f.scrollTop = 0;
  if (innerWidth > 860 && !dentro) {
    const r = desde ? desde.getBoundingClientRect() : { left: innerWidth / 2 - 195, right: innerWidth / 2 - 207, top: 120 }, w = 390, h = f.offsetHeight;
    let x = r.right + 12; if (x + w > innerWidth - 12) x = r.left - w - 12; x = Math.max(12, Math.min(x, innerWidth - w - 12));
    const y = Math.max(82, Math.min(r.top, innerHeight - h - 12)); f.style.left = x + scrollX + "px"; f.style.top = y + scrollY + "px";
  }
  f.focus({ preventScroll: true });
}
function cierraFicha() { const f = $("#ficha"); if (f.hidden) return; f.hidden = true; if (volver && volver.isConnected) volver.focus({ preventScroll: true }); volver = null; }
function irA(id) {
  if (vista === "clasico" && !entero && P[id] && gen(P[id].n || 1) > PLEGADO) despliega(true, id);
  const g = document.querySelector(`#lienzo [data-p="${id}"]`);
  if (!g) { $("#arbol").scrollIntoView({ behavior: "instant" }); return abreFicha(id); }
  g.scrollIntoView({ block: "center", inline: "center", behavior: "instant" }); abreFicha(id, g);
}
// Buscador
const inp = $("#busca"), sug = $("#sugerencias"); let sel = -1;
function sugiere() {
  const q = llano(inp.value.trim()).split(/\s+/).filter(Boolean), l = q.length ? F.personas.filter(p => { const t = llano(completo(p) + " " + (p.titulo || "")); return q.every(x => t.includes(x)); }).slice(0, 7) : [];
  sel = l.length ? 0 : -1; sug.hidden = !q.length; inp.setAttribute("aria-expanded", !!q.length);
  sug.innerHTML = q.length ? l.map((p, i) => `<li role="option" data-s="${p.id}" aria-selected="${!i}"><span class="${cv(p)}">${esc(completo(p))}</span><small>${parentesco(p)}</small></li>`).join("") || "<li>No hay nadie con ese nombre</li>" : "";
}
function elige(id) { inp.value = ""; sugiere(); inp.blur(); irA(id); }
inp.addEventListener("input", sugiere);
inp.addEventListener("keydown", e => {
  const o = [...sug.querySelectorAll("[data-s]")]; if (e.key === "Escape") { inp.value = ""; sugiere(); return; } if (!o.length) return;
  if (e.key === "Enter") { e.preventDefault(); elige(o[sel].dataset.s); }
  if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); sel = (sel + (e.key === "ArrowDown" ? 1 : -1) + o.length) % o.length; o.forEach((x, i) => x.setAttribute("aria-selected", i === sel)); }
});
// Ojo
function ojo(v) { document.body.classList.toggle("oculto", v); $("#ojo").setAttribute("aria-pressed", v); try { localStorage.setItem("ojo", v ? "1" : ""); } catch { } }
let ini = ""; try { ini = localStorage.getItem("ojo"); } catch { } ojo(!!ini);
// Montaje
portada(); anecdotas(); fotos(); documentos(); fuentes(); titulos(); recorrido(); lugares(); apellidosSec(); plan();
$("#mas").textContent = `Ver las ${maxGen()} generaciones`; $("#mas").hidden = maxGen() <= PLEGADO;
document.addEventListener("click", e => {
  const t = e.target.closest("[data-p],[data-doc],[data-foto],[data-foco],[data-vista],[data-filtro],[data-ape],[data-v],[data-s],[data-cierra],#ojo,#irme,#mas,[data-sigue],#masgente,#gplay"), d = t && t.dataset;
  if (!e.target.closest(".busca") && !sug.hidden) { inp.value = ""; sugiere(); }
  if (!t) { if (!e.target.closest("#ficha")) cierraFicha(); return; }
  if (d.p) return t.closest("#ficha") || t.closest("#visor") ? irA2(d.p, t) : abreFicha(d.p, t);
  if ("cierra" in d) return cierraFicha();
  if (d.doc) return abreDoc(d.doc);
  if (d.foto) return abreFoto(+d.foto);
  if (d.v) return mandoVisor(d.v);
  if (d.s) return elige(d.s);
  cierraFicha();
  if (d.foco) { foco = foco === d.foco ? null : d.foco; document.querySelectorAll("[data-foco]").forEach(b => b.tagName === "BUTTON" && b.setAttribute("aria-pressed", b.dataset.foco === foco)); const s = $("#lienzo svg"); foco ? s.dataset.foco = foco : delete s.dataset.foco; }
  if (d.vista) { vista = d.vista; $("#mas").hidden = vista !== "clasico"; document.querySelectorAll("[data-vista]").forEach(b => b.setAttribute("aria-pressed", b.dataset.vista === vista)); dibuja(true); }
  if ("filtro" in d) { filtroDoc = d.filtro || null; documentos(); $(`[data-filtro="${d.filtro}"]`).focus(); }
  if (d.ape) { document.querySelectorAll("[data-ape]").forEach(b => b.setAttribute("aria-pressed", b === t)); $("#dequien").innerHTML = rico(F._ap[d.ape].t) + "."; }
  if (t.id === "ojo") ojo(!document.body.classList.contains("oculto"));
  if (d.sigue) return despliega(true, A[d.sigue].id);
  if (t.id === "mas") { despliega(!entero, entero ? F.yo : A.at(-1).id); t.focus({ preventScroll: true }); }
  if (t.id === "irme") { const c = $("#lienzo"); c.scrollLeft = centro(c); c.querySelector(`[data-p="${F.yo}"]`).scrollIntoView({ block: "center", inline: "center" }); }
  if (t.id === "masgente") { const o = $("#otros"); o.hidden = !o.hidden; t.setAttribute("aria-expanded", !o.hidden); }
  if (t.id === "gplay") toca();
});
// Desde otra ficha: salta a la caja del árbol si existe; si no, cambia la ficha en su sitio
function irA2(id, t) { if ($("#visor").open) $("#visor").close(); document.querySelector(`#lienzo [data-p="${id}"]`) || (vista === "clasico" && gen(P[id].n || 1) > PLEGADO) ? irA(id) : t.closest("#ficha") ? abreFicha(id, t) : irA(id); }
document.addEventListener("keydown", e => {
  if (e.key === "Escape") { cierraFicha(); return; }
  if ((e.key === "Enter" || e.key === " ") && e.target.matches && e.target.matches("g[data-sigue]")) { e.preventDefault(); despliega(true, A[e.target.dataset.sigue].id); }
  if ((e.key === "Enter" || e.key === " ") && e.target.matches && e.target.matches("g[data-p],span[data-p]")) { e.preventDefault(); abreFicha(e.target.dataset.p, e.target); }
  if ((e.key === "Enter" || e.key === " ") && e.target.matches && e.target.matches("span[data-doc]")) { e.preventDefault(); e.target.click(); }
  if ($("#visor").open && e.target.tagName !== "INPUT") { if (e.key === "ArrowRight") mandoVisor("sig"); if (e.key === "ArrowLeft") mandoVisor("ant"); }
});
$("#gbarra") && $("#gbarra").addEventListener("input", e => { para(); ponAnio(+e.target.value); });
let ancho = innerWidth, espera; addEventListener("resize", () => { if (innerWidth === ancho) return; ancho = innerWidth; clearTimeout(espera); espera = setTimeout(() => { cierraFicha(); dibuja(false); }, 150); });
const obs = new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting) document.querySelectorAll(".barra nav a").forEach(a => a.classList.toggle("aqui", a.hash === "#" + x.target.id)); }), { rootMargin: "-45% 0px -50% 0px" });
document.querySelectorAll("main section").forEach(s => obs.observe(s));
Promise.all(["700 17px Figtree", "500 15px Figtree", "700 40px 'Familjen Grotesk'"].map(f => document.fonts.load(f))).catch(() => { }).then(() => dibuja(true));

// Dibuja el árbol clásico y el abanico
// La última fila con alguien que no salga ya en otra (los que se repiten no se dibujan dos veces)
const maxGen = () => { let g = gen(A.length - 1); while (g > 1 && !parejas(g).some(n => !repe(n))) g--; return g; };
// El árbol clásico se abre plegado en estas generaciones; el botón enseña las demás
const PLEGADO = 8; let entero = false;
// Pareja (o padre o madre sin pareja conocida) que ya sale en otro sitio del árbol: devuelve su número en ese otro sitio
const repe = n => { const a = A[n], b = A[n + 1]; return (a || b) && (!a || a.n !== n) && (!b || b.n !== n + 1) ? (a ? a.n : b.n - 1) : 0; };
const clases = rs => "rr " + rs.join(" ");
const anillos = (x, y) => `<circle cx="${x - 4}" cy="${y}" r="5.500"/><circle cx="${x + 4}" cy="${y}" r="5.500"/>`;
function sello(cx, y, p, q, g) {
  const b = anio(bodaDe(p || q)), t = b ? (g <= 2 ? "Casados en " + b : "" + b) : "", w = t ? 40 + parte.ancho(t, "600 14px") : 38;
  return `<g class="sello"><rect x="${cx - w / 2}" y="${y - 13}" width="${w}" height="26" rx="13"/>${anillos(cx - w / 2 + 19, y)}${t ? `<text x="${cx - w / 2 + 33}" y="${y + 5}" font-size="14">${t}</text>` : ""}</g>`;
}
parte.ancho = (t, f) => { E.font = f + " Figtree, system-ui, sans-serif"; return E.measureText(t).width; };
function contenido(p, w, g) {
  const s = g <= 1 ? 18 : g === 2 ? 17 : 15, L = [];
  parte(p.nombre, `700 ${s}px`, w - 16).forEach(t => L.push([t, s, 700, 1]));
  parte(p.titulo ? apellidos(p) + ", " + p.titulo[0].toLowerCase() + p.titulo.slice(1) : apellidos(p), `500 ${s - 2}px`, w - 16).forEach(t => L.push([t, s - 2, 500, 1]));
  if (anios(p)) L.push([anios(p), 14, 500, 0]);
  return { L, alto: L.reduce((a, l) => a + l[1] * 1.22, 0) + (g <= 2 ? 50 : 0) };
}
function pintaMitad(p, n, x, y, w, h, g, lado) {
  const r = 16, izq = lado !== "der", der = lado !== "izq";
  const d = `M${x + (izq ? r : 0)} ${y}H${x + w - (der ? r : 0)}${der ? `q${r} 0 ${r} ${r}` : ""}V${y + h - (der ? r : 0)}${der ? `q0 ${r} ${-r} ${r}` : ""}H${x + (izq ? r : 0)}${izq ? `q${-r} 0 ${-r} ${-r}` : ""}V${y + (izq ? r : 0)}${izq ? `q0 ${-r} ${r} ${-r}` : ""}z`;
  const c = x + w / 2;
  if (!p) return `<g class="hueco ${clases(ramasN(n))}" style="--c:${color(ramaN(n))}"><path class="caja" d="${d}"/><text x="${c}" y="${y + h / 2 + 4}" text-anchor="middle" font-size="24" font-weight="700">?</text></g>`;
  const { L, alto } = contenido(p, w, g); let ty = y + (h - 14 - alto) / 2 + 5, s = "";
  if (g <= 2) { s += `<circle class="ini" cx="${c}" cy="${ty + 20}" r="20"/><text x="${c}" y="${ty + 26}" text-anchor="middle" font-size="16" font-weight="700" class="${cv(p)}">${iniciales(p)}</text>`; ty += 50; }
  L.forEach(([t, z, b, tapa]) => { ty += z * 1.22; s += `<text x="${c}" y="${ty - z * .28}" text-anchor="middle" font-size="${z}" font-weight="${b}" class="${tapa ? cv(p) : ""}">${esc(t)}</text>`; });
  return `<g class="per ${clases(ramasN(n))}${p.enlace === "probable" ? " probable" : ""}" data-p="${p.id}" tabindex="0" role="button" style="--c:${n === 1 ? "var(--tinta)" : color(ramaN(n))}${n === 1 ? ";--sobre:var(--fondo)" : ""}"><path class="caja" d="${d}"/>${s}</g>`;
}
// Cuando una pareja tiene dos hijos en el árbol y uno queda muy lejos, la línea va recta por el hueco entre filas
function larga(x0, y0, x1, y1, r, prob) {
  const s = Math.sign(x1 - x0) * 60, m = y0 + 36;
  return `<path class="hilo rr ${r}${prob ? " probable" : ""}"${prob ? "" : ' pathLength="1"'} style="--c:${color(r)}" stroke-width="8" d="M${x0} ${y0}Q${x0} ${m} ${x0 + s} ${m}H${x1 - s}Q${x1} ${m} ${x1} ${y1}"/>`;
}
function curva(x0, y0, x1, y1, ramas, prob, alta) {
  const g = ramas.length > 1 ? 6 : 8, m0 = alta ? y0 + (y1 - y0) * .2 : (y0 + y1) / 2, inc = Math.sign(x1 - x0) * Math.min(1, Math.abs(x1 - x0) / 80);
  return ramas.map((r, i) => { const o = (i - (ramas.length - 1) / 2) * 6, m = m0 - o * inc * 1.3; return `<path class="hilo rr ${r}${prob ? " probable" : ""}" pathLength="${prob ? "" : 1}" style="--c:${color(r)}" stroke-width="${g}" d="M${x0 + o} ${y0}C${x0 + o} ${m} ${x1 + o} ${m} ${x1 + o} ${y1}"/>`; }).join("").replace(/ pathLength=""/g, "");
}
function clasico(cont, anima) {
  const cw = cont.clientWidth, G = entero ? maxGen() : Math.min(maxGen(), PLEGADO), hw = g => g <= 1 ? 200 : g === 2 ? 190 : g > 3 ? 122 : cw > 1500 ? 170 : 142, GAP = 26, M = 40, filas = [];
  const B = Math.max(cw / 2 - 24, 230), lados = [230, 230];
  for (let g = 1; g <= G; g++) {
    const f = parejas(g).filter(n => !repe(n)).map(n => ({ n, w: hw(g), hijo: n / 2 }));
    filas[g] = f;
    if (g > 1) [0, 1].forEach(l => { const k = f.filter(c => Math.floor(c.n / 2 ** (g - 1)) - 2 === l).length; if (k) lados[l] = Math.max(lados[l], k * hw(g) * 2 + (k - 1) * GAP + (g > 5 ? 64 : M)); });
  }
  // Cada lado ocupa lo suyo; si sobra sitio, se reparte para llenar la pantalla
  const mayor = Math.max(...lados), [HL, HR] = lados.map(h => mayor <= B ? B : h === mayor ? h : Math.max(h, 2 * B - mayor));
  const X = {};
  for (let g = 1; g <= G; g++) {
    if (g === 1) { filas[1].forEach(c => c.x = 0); }
    else [0, 1].forEach(l => {
      const f = filas[g].filter(c => Math.floor(c.n / 2 ** (g - 1)) - 2 === l), m = g > 5 ? 64 : M, lo = l ? m : -HL, hi = l ? HR : -m, q = 2 ** (g - 2);
      f.forEach(c => { const ideal = (l ? 0 : -HL) + ((c.n - 2 ** g) / 2 - l * q + .5) * ((l ? HR : HL) / q); c.x = g > PLEGADO ? X[c.hijo] : g > 3 ? (ideal + X[c.hijo]) / 2 : ideal; });
      f.forEach((c, i) => c.x = Math.max(c.x, i ? f[i - 1].x + 2 * c.w + GAP : lo + c.w));
      for (let i = f.length - 1; i >= 0; i--) f[i].x = Math.min(f[i].x, i < f.length - 1 ? f[i + 1].x - 2 * f[i].w - GAP : hi - f[i].w);
    });
    filas[g].forEach(c => { X[c.n] = c.x - c.w / 2; X[c.n + 1] = c.x + c.w / 2; });
  }
  const HUECO = 104, alto = []; let y = 56; const Y = [];
  for (let g = G; g >= 1; g--) {
    alto[g] = Math.max(...filas[g].flatMap(c => [A[c.n], A[c.n + 1]]).filter(Boolean).map(p => contenido(p, hw(g), g).alto)) + 38;
    Y[g] = y; y += alto[g] + HUECO;
  }
  const nos = [P[F.yo], ...hermanos(P[F.yo])].sort((a, b) => ((a.nac || {}).fecha || "z").localeCompare((b.nac || {}).fecha || "z"));
  const nw = 210, ng = 18, na = Math.max(...nos.map(p => contenido(p, nw, 1).alto)) + 30; Y[0] = y;
  const nx = i => (i - (nos.length - 1) / 2) * (nw + ng);
  let hilos = "", cajas = "", sellos = "", rot = "";
  const etiqueta = (t, yy) => { const w = parte.ancho(t, "600 15px") + 30; return `<g class="fila"><rect x="${-w / 2}" y="${yy}" width="${w}" height="30" rx="15"/><text x="0" y="${yy + 20}" text-anchor="middle" font-size="15">${t}</text></g>`; };
  for (let g = G; g >= 1; g--) {
    rot += etiqueta(nomFila(g), Y[g] - 44);
    // Si alguna línea de la fila se cruza con un «?», todas pasan por encima, para que no se junten entre ellas
    const baja = c => [c.hijo, ...filas[g - 1].flatMap(o => [o.n, o.n + 1]).filter(v => repe(2 * v) === c.n)];
    const enMedio = g > 1 && filas[g].some(c => baja(c).some(h => filas[g - 1].flatMap(o => [o.n, o.n + 1]).some(v => A[v] && !A[2 * v] && !A[2 * v + 1] && (X[v] - X[h]) * (X[v] - c.x) < 0)));
    filas[g].forEach(c => {
      const b = Y[g] + alto[g];
      [0, 1].forEach(i => {
        const n = c.n + i, x = X[n]; cajas += pintaMitad(A[n], n, x - c.w / 2, Y[g], c.w, alto[g], g, i ? "der" : "izq");
        if (A[n] && !A[2 * n] && !A[2 * n + 1]) sellos += `<g class="falta ${clases([ramaN(n)])}" style="--c:${color(ramaN(n))}"><path class="hilo" stroke-width="2" d="M${x} ${Y[g] - 14}V${Y[g]}"/><circle cx="${x}" cy="${Y[g] - 28}" r="14"/><text x="${x}" y="${Y[g] - 23}" text-anchor="middle" font-size="15">?</text></g>`;
        else if (A[n] && g === G && !(entero && repe(2 * n))) sellos += `<g class="falta sigue ${clases([ramaN(n)])}" data-sigue="${n}" tabindex="0" role="button" aria-label="Ver los antepasados de ${esc(A[n].nombre)}" style="--c:${color(ramaN(n))}"><path class="hilo" stroke-width="2" d="M${x} ${Y[g] - 14}V${Y[g]}"/><circle cx="${x}" cy="${Y[g] - 28}" r="14"/><text x="${x}" y="${Y[g] - 23}" text-anchor="middle" font-size="15">+</text></g>`;
        else if (A[n] && repe(2 * n) && gen(repe(2 * n)) !== g + 1) { // sus padres están dibujados en otra fila: se va a ellos con un botón
          const r = repe(2 * n), v = A[r] ? r : r + 1;
          sellos += `<g class="falta sigue ${clases([ramaN(n)])}" data-sigue="${v}" tabindex="0" role="button" aria-label="Ir a los padres de ${esc(A[n].nombre)}, que ya salen en otra fila" style="--c:${color(ramaN(n))}"><path class="hilo" stroke-width="2" d="M${x} ${Y[g] - 14}V${Y[g]}"/><rect x="${x - 52}" y="${Y[g] - 40}" width="104" height="26" rx="13"/><text x="${x}" y="${Y[g] - 22}" text-anchor="middle" font-size="14">Ver padres</text></g>`;
        }
      });
      sellos += `<g class="${clases([...new Set([...ramasN(c.n), ...ramasN(c.n + 1)])])}">${sello(c.x, b, A[c.n], A[c.n + 1], g)}</g>`;
      const rs = g === 1 ? ["r1", "r2", "r3", "r4"] : g === 2 ? ramasN(c.hijo) : [ramaN(c.hijo)], pr = [A[c.n], A[c.n + 1]].some(p => p && p.enlace === "probable"), pl = pr || dudoso(A[c.hijo]);
      if (g === 1) nos.forEach((p, i) => hilos += curva(c.x, b, nx(i), Y[0], rs, pr));
      else {
        hilos += curva(c.x, b, X[c.hijo], Y[g - 1], rs, pl, enMedio);
        for (const n of parejas(g)) if (X[n / 2] && repe(n) === c.n) { const pn = pr || dudoso(A[n / 2]); hilos += Math.abs(X[n / 2] - c.x) > 600 ? larga(c.x, b, X[n / 2], Y[g - 1], ramaN(n / 2), pn) : curva(c.x, b, X[n / 2], Y[g - 1], [ramaN(n / 2)], pn, enMedio); }
      }
    });
  }
  nos.forEach((p, i) => cajas += pintaMitad(p, 1, nx(i) - nw / 2, Y[0], nw, na, 1, "todo"));
  rot += etiqueta(nomFila(0), Y[0] + na + 14);
  const T = Y[0] + na + 54, W = HL + HR + 24;
  cont.dataset.cx = HL + 12;
  cont.innerHTML = `<svg class="${anima ? "anima" : ""}" width="${W}" height="${T}" viewBox="${-HL - 12} 0 ${W} ${T}" role="group" aria-label="Árbol clásico">${hilos}${cajas}${sellos}${rot}</svg>`;
}
const TOPE = 6; // el abanico no dibuja más generaciones: no se leerían
function abanico(cont) {
  const G = Math.min(maxGen(), TOPE), R = [92]; for (let g = 1; g <= G; g++) R.push(R[g - 1] + (G < 5 ? (g === 1 ? 104 : g < 4 ? 122 : 128) : (G < 6 ? [0, 96, 108, 108, 118, 146] : [0, 100, 112, 112, 126, 170, 232])[g] || 232));
  const top = R[G], pt = (r, a) => [r * Math.cos(a * Math.PI / 180), -r * Math.sin(a * Math.PI / 180)].map(v => v.toFixed(1)).join(" ");
  let s = "", defs = "", k = 0;
  const lineas = (p, r0, r1, a, da, n) => {
    if (gen(n) > 3) { // en los anillos de fuera el texto va a lo largo del radio
      const z = gen(n) === 4 ? 13 : gen(n) === 5 ? 12.5 : 11.5, w = r1 - r0 - 12, m = a - da / 2, izq = m > 90, rm = (r0 + r1) / 2;
      const lejos = gen(n) > 5, fe = anios(p); // en el último anillo las fechas van junto al nombre
      const L = [...parte(lejos && fe ? p.nombre + ", " + fe : p.nombre, `700 ${z}px`, w).map(t => [t, 700, 1]), ...parte(apellidos(p), `500 ${z - 1}px`, w).map(t => [t, 500, 1]), ...(fe && !lejos ? [[fe, 500, 0]] : [])];
      return `<g transform="rotate(${izq ? 180 - m : -m}) translate(${izq ? -rm : rm} 0)">${L.map(([t, b, tapa], i) => `<text y="${(i - (L.length - 1) / 2) * z * 1.12 + z * .34}" font-size="${b === 700 ? z : z - 1}" font-weight="${b}" class="${tapa ? cv(p) : ""}" text-anchor="middle">${esc(t)}</text>`).join("")}</g>`;
    }
    const rm = (r0 + r1) / 2, z = n === 1 ? 16 : gen(n) < 3 ? 16 : gen(n) === 3 ? 14 : 13, w = rm * da * Math.PI / 180 - 14;
    const L = [...parte(p.nombre, `700 ${z}px`, w).map(t => [t, 700, 1]), ...parte(apellidos(p), `500 ${z - 1}px`, w).map(t => [t, 500, 1]), ...(anios(p) ? [[anios(p), 500, 0]] : [])];
    return L.map(([t, b, tapa], i) => { const r = rm + (L.length / 2 - i) * z * 1.18 - z * .85, id = "arco" + k++; defs += `<path id="${id}" d="M${pt(r, a)}A${r} ${r} 0 0 1 ${pt(r, a - da)}"/>`; return `<text font-size="${b === 700 ? z : z - 1}" font-weight="${b}" class="${tapa ? cv(p) : ""}" text-anchor="middle"><textPath href="#${id}" startOffset="50%">${esc(t)}</textPath></text>`; }).join("");
  };
  for (let g = 1; g <= G; g++) for (let n = 2 ** g; n < 2 ** (g + 1); n++) {
    const p = A[n], da = 180 / 2 ** g, a = 180 - (n - 2 ** g) * da, r0 = R[g - 1] + 3, r1 = R[g];
    if (!p && !A[n >> 1]) continue;
    const d = `M${pt(r0, a)}L${pt(r1, a)}A${r1} ${r1} 0 0 1 ${pt(r1, a - da)}L${pt(r0, a - da)}A${r0} ${r0} 0 0 0 ${pt(r0, a)}z`, [cx, cy] = pt((r0 + r1) / 2, a - da / 2).split(" ");
    s += p ? `<g class="per ${clases(ramasN(n))}${p.enlace === "probable" ? " probable" : ""}" data-p="${p.id}" tabindex="0" role="button" style="--c:${color(ramaN(n))}"><path class="caja" stroke="var(--gris)" stroke-width="2" d="${d}"/>${lineas(p, r0, r1, a, da, n)}</g>`
      : `<g class="hueco ${clases(ramasN(n))}" style="--c:${color(ramaN(n))}"><path class="caja" d="${d}"/><text x="${cx}" y="${+cy + 6}" text-anchor="middle" font-size="18" font-weight="700">?</text></g>`;
  }
  const yo = P[F.yo], L = [...parte(yo.nombre, "700 16px", 130).map(t => [t, 700]), ...parte(apellidos(yo), "500 14px", 150).map(t => [t, 500])];
  s += `<g class="per rr r1 r2 r3 r4" data-p="${yo.id}" tabindex="0" role="button" style="--c:var(--tinta);--sobre:var(--fondo)"><path class="caja" d="M-89 0A89 89 0 0 1 89 0z"/>${L.map(([t, b], i) => `<text x="0" y="${-12 - (L.length - 1 - i) * 18}" text-anchor="middle" font-size="${b === 700 ? 16 : 14}" font-weight="${b}" class="vivo">${esc(t)}</text>`).join("")}</g>`;
  const W = 2 * top + 24;
  cont.innerHTML = `<svg width="${W}" height="${top + 24}" viewBox="${-W / 2} ${-top - 10} ${W} ${top + 24}" role="group" aria-label="Abanico"><defs>${defs}</defs>${s}</svg>`;
}

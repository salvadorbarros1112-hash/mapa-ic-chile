(async () => {
  "use strict";
  let D = window.IC_MAPA_DATOS;
  if (!D && window.IC_MAPA_GZIP && typeof DecompressionStream !== "undefined") {
    try {
      const bytes = Uint8Array.from(atob(window.IC_MAPA_GZIP), c => c.charCodeAt(0));
      const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip"));
      D = JSON.parse(await new Response(stream).text());
    } catch (error) { console.error("No se pudieron abrir los datos del mapa", error); }
  }
  if (!D) { window.sitioCargaFallo?.(); return; }
  for (const r of D.regiones) if (r.nombre === "Arica Parinacota") r.nombre = "Arica y Parinacota";
  const V2 = window.IC_MAPA_V2 || {pscv: {}, facilities: [], examRegion: {}, examCountry: {}};
  for (const r of D.regiones) Object.assign(r.m.pscv, V2.pscv[`r${r.id}`] || {});
  for (const c of D.comunas) Object.assign(c.m.pscv, V2.pscv[`c${c.id}`] || {});
  Object.assign(D.pais.pscv, V2.pscv.pais || {});
  if (V2.national && V2.regional) {
    for (const r of D.regiones) for (const fuente of ["egresos", "defunciones"])
      r.m[fuente] = V2.regional[r.id][fuente];
    for (const fuente of ["egresos", "defunciones"]) D.pais[fuente] = V2.national[fuente];
  }

  const $ = id => document.getElementById(id);
  const NS = "http://www.w3.org/2000/svg";
  const HOSP = V2.facilities.length ? V2.facilities : (window.IC_MAPA_HOSPITALES || {items: []}).items;
  const REL = window.IC_MAPA_RELIEVE || null;
  const universos = window.IC_MAPA_UNIVERSOS || {};
  const reducido = window.matchMedia("(prefers-reduced-motion: reduce)");
  let puntoFicha = null;
  let primeraFicha = true;
  function guardarPuntoFicha(e) { puntoFicha = e?.type === "click" ? {x: e.clientX, y: e.clientY} : null; }
  const fmt = (n, d = 0) => n == null || !Number.isFinite(n) ? "—" : n.toLocaleString("es-CL", {minimumFractionDigits: d, maximumFractionDigits: d});
  const regiones = new Map(D.regiones.map(x => [x.id, x]));
  const comunas = new Map(D.comunas.map(x => [x.id, x]));
  const estado = {region: null, comuna: null, capa: "egresos", factor: "hta", icVariable: "ic", definicion: "I50", periodo: "ultimo",
    sort: "nombre", dir: 1, hospitales: true, relieve: true, complejidad: "todos", examen: "todos", establecimiento: null};
  const paletas = {egresos: ["#ffffff", "#41ab5d", "#00381a"], defunciones: ["#ffffff", "#e3412f", "#5c0010"],
    ic: ["#ffffff", "#438cb7", "#123759"], factores: ["#ffffff", "#8a65b8", "#36185c"]};
  const SIN_DATO = "#c5ced4";
  const nombresFactor = {hta: "Hipertensión", dm2: "Diabetes tipo 2", dislipidemia: "Dislipidemia", obesidad: "Obesidad", sobrepeso: "Sobrepeso", fumador: "Fumador actual", erc: "ERC G3a a G5", riesgoalto: "Riesgo cardiovascular alto", infarto: "Antecedente de infarto", acv: "Antecedente de ACV", otraecv: "Otra enfermedad cardiovascular (incluye FA)"};
  const nombresDef = {I50: "I50", amplia: "Amplia"};
  const nombresCompl = {alta: "Alta complejidad", mediana: "Mediana complejidad", baja: "Baja complejidad", otro: "Otro establecimiento"};
  // dim_establecimiento (minsal.db, consulta de solo lectura por estab_id, 09-12-2026).
  const nivelesEstablecimiento = new Map([[122100,{"tipo":"Hospital","nivel":"Tercer Nivel"}],[122103,{"tipo":"Hospital","nivel":"Primer Nivel"}],[121120,{"tipo":"Hospital","nivel":"Primer Nivel"}],[126704,{"tipo":"Hospital","nivel":"Primer Nivel"}],[126102,{"tipo":"Hospital","nivel":"Primer Nivel"}],[126100,{"tipo":"Hospital","nivel":"Tercer Nivel"}],[126101,{"tipo":"Hospital","nivel":"Segundo Nivel"}],[125103,{"tipo":"Hospital","nivel":"Primer Nivel"}],[125102,{"tipo":"Hospital","nivel":"Primer Nivel"}],[125100,{"tipo":"Hospital","nivel":"Tercer Nivel"}],[125101,{"tipo":"Hospital","nivel":"Segundo Nivel"}],[125104,{"tipo":"Hospital","nivel":"Primer Nivel"}],[124140,{"tipo":"Hospital","nivel":"Primer Nivel"}],[124145,{"tipo":"Hospital","nivel":"Primer Nivel"}],[133165,{"tipo":"Hospital","nivel":"Primer Nivel"}],[200076,{"tipo":"Hospital","nivel":"Primer Nivel"}],[133170,{"tipo":"Hospital","nivel":"Primer Nivel"}],[133150,{"tipo":"Hospital","nivel":"Tercer Nivel"}],[133160,{"tipo":"Hospital","nivel":"Primer Nivel"}],[133155,{"tipo":"Hospital","nivel":"Segundo Nivel"}],[124130,{"tipo":"Hospital","nivel":"Primer Nivel"}],[124125,{"tipo":"Hospital","nivel":"Primer Nivel"}],[124105,{"tipo":"Hospital","nivel":"Tercer Nivel"}],[124110,{"tipo":"Hospital","nivel":"Primer Nivel"}],[124120,{"tipo":"Hospital","nivel":"Primer Nivel"}],[124115,{"tipo":"Hospital","nivel":"Primer Nivel"}],[123103,{"tipo":"Hospital","nivel":"Primer Nivel"}],[123101,{"tipo":"Hospital","nivel":"Segundo Nivel"}],[123102,{"tipo":"Hospital","nivel":"Primer Nivel"}],[123100,{"tipo":"Hospital","nivel":"Tercer Nivel"}],[123104,{"tipo":"Hospital","nivel":"Primer Nivel"}],[123105,{"tipo":"Hospital","nivel":"Primer Nivel"}],[122105,{"tipo":"Hospital","nivel":"Primer Nivel"}],[122104,{"tipo":"Hospital","nivel":"Segundo Nivel"}],[122106,{"tipo":"Hospital","nivel":"Primer Nivel"}],[122101,{"tipo":"Hospital","nivel":"Primer Nivel"}],[122102,{"tipo":"Hospital","nivel":"Primer Nivel"}],[122201,{"tipo":"Hospital","nivel":"Primer Nivel"}],[122200,{"tipo":"Hospital","nivel":"Primer Nivel"}],[121200,{"tipo":"Hospital","nivel":"Primer Nivel"}],[121121,{"tipo":"Hospital","nivel":"Segundo Nivel"}],[121118,{"tipo":"Hospital","nivel":"Primer Nivel"}],[121119,{"tipo":"Hospital","nivel":"Primer Nivel"}],[121117,{"tipo":"Hospital","nivel":"Segundo Nivel"}],[121113,{"tipo":"Hospital","nivel":"Primer Nivel"}],[121116,{"tipo":"Hospital","nivel":"Primer Nivel"}],[200717,{"tipo":"Hospital","nivel":"Segundo Nivel"}],[121201,{"tipo":"Hospital","nivel":"Primer Nivel"}],[121114,{"tipo":"Hospital","nivel":"Segundo Nivel"}],[121109,{"tipo":"Hospital","nivel":"Tercer Nivel"}],[121115,{"tipo":"Hospital","nivel":"Primer Nivel"}],[121112,{"tipo":"Hospital","nivel":"Primer Nivel"}],[121110,{"tipo":"Hospital","nivel":"Segundo Nivel"}],[129108,{"tipo":"Hospital","nivel":"Primer Nivel"}],[129107,{"tipo":"Hospital","nivel":"Primer Nivel"}],[121111,{"tipo":"Hospital","nivel":"Primer Nivel"}],[129104,{"tipo":"Hospital","nivel":"Segundo Nivel"}],[129106,{"tipo":"Hospital","nivel":"Tercer Nivel"}],[129101,{"tipo":"Hospital","nivel":"Primer Nivel"}],[128112,{"tipo":"Hospital","nivel":"Primer Nivel"}],[129103,{"tipo":"Hospital","nivel":"Primer Nivel"}],[129100,{"tipo":"Hospital","nivel":"Tercer Nivel"}],[128111,{"tipo":"Hospital","nivel":"Primer Nivel"}],[120102,{"tipo":"Hospital","nivel":"Primer Nivel"}],[120106,{"tipo":"Hospital","nivel":"Primer Nivel"}],[128110,{"tipo":"Hospital","nivel":"Primer Nivel"}],[120103,{"tipo":"Hospital","nivel":"Primer Nivel"}],[128109,{"tipo":"Hospital","nivel":"Segundo Nivel"}],[120101,{"tipo":"Hospital","nivel":"Tercer Nivel"}],[120105,{"tipo":"Hospital","nivel":"Primer Nivel"}],[128113,{"tipo":"Hospital","nivel":"Primer Nivel"}],[120107,{"tipo":"Hospital","nivel":"Primer Nivel"}],[118107,{"tipo":"Hospital","nivel":"Primer Nivel"}],[117104,{"tipo":"Hospital","nivel":"Primer Nivel"}],[120104,{"tipo":"Hospital","nivel":"Primer Nivel"}],[118106,{"tipo":"Hospital","nivel":"Tercer Nivel"}],[118105,{"tipo":"Hospital","nivel":"Tercer Nivel"}],[117107,{"tipo":"Hospital","nivel":"Primer Nivel"}],[118100,{"tipo":"Hospital","nivel":"Tercer Nivel"}],[118103,{"tipo":"Hospital","nivel":"Segundo Nivel"}],[118108,{"tipo":"Hospital","nivel":"Primer Nivel"}],[119100,{"tipo":"Hospital","nivel":"Tercer Nivel"}],[117103,{"tipo":"Hospital","nivel":"Primer Nivel"}],[119102,{"tipo":"Hospital","nivel":"Segundo Nivel"}],[119101,{"tipo":"Hospital","nivel":"Tercer Nivel"}],[117101,{"tipo":"Hospital","nivel":"Tercer Nivel"}],[117108,{"tipo":"Hospital","nivel":"Primer Nivel"}],[117102,{"tipo":"Hospital","nivel":"Tercer Nivel"}],[117106,{"tipo":"Hospital","nivel":"Primer Nivel"}],[116110,{"tipo":"Hospital","nivel":"Segundo Nivel"}],[116111,{"tipo":"Hospital","nivel":"Segundo Nivel"}],[116108,{"tipo":"Hospital","nivel":"Tercer Nivel"}],[116112,{"tipo":"Hospital","nivel":"Primer Nivel"}],[116109,{"tipo":"Hospital","nivel":"Segundo Nivel"}],[116105,{"tipo":"Hospital","nivel":"Tercer Nivel"}],[116107,{"tipo":"Hospital","nivel":"Segundo Nivel"}],[116102,{"tipo":"Hospital","nivel":"Primer Nivel"}],[116106,{"tipo":"Hospital","nivel":"Primer Nivel"}],[116100,{"tipo":"Hospital","nivel":"Tercer Nivel"}],[116104,{"tipo":"Hospital","nivel":"Primer Nivel"}],[116103,{"tipo":"Hospital","nivel":"Primer Nivel"}],[116101,{"tipo":"Hospital","nivel":"Primer Nivel"}],[115113,{"tipo":"Hospital","nivel":"Primer Nivel"}],[115108,{"tipo":"Hospital","nivel":"Primer Nivel"}],[115109,{"tipo":"Hospital","nivel":"Primer Nivel"}],[115110,{"tipo":"Hospital","nivel":"Segundo Nivel"}],[115107,{"tipo":"Hospital","nivel":"Tercer Nivel"}],[115105,{"tipo":"Hospital","nivel":"Primer Nivel"}],[115104,{"tipo":"Hospital","nivel":"Segundo Nivel"}],[115111,{"tipo":"Hospital","nivel":"Primer Nivel"}],[115103,{"tipo":"Hospital","nivel":"Primer Nivel"}],[115112,{"tipo":"Hospital","nivel":"Primer Nivel"}],[115106,{"tipo":"Hospital","nivel":"Primer Nivel"}],[115102,{"tipo":"Hospital","nivel":"Primer Nivel"}],[115100,{"tipo":"Hospital","nivel":"Tercer Nivel"}],[115114,{"tipo":"Hospital","nivel":"Primer Nivel"}],[115101,{"tipo":"Hospital","nivel":"Primer Nivel"}],[113150,{"tipo":"Hospital","nivel":"Segundo Nivel"}],[110150,{"tipo":"Hospital","nivel":"Tercer Nivel"}],[110130,{"tipo":"Hospital","nivel":"Segundo Nivel"}],[114102,{"tipo":"Hospital","nivel":"Segundo Nivel"}],[110140,{"tipo":"Hospital","nivel":"Segundo Nivel"}],[113190,{"tipo":"Hospital","nivel":"Tercer Nivel"}],[106103,{"tipo":"Hospital","nivel":"Tercer Nivel"}],[113180,{"tipo":"Hospital","nivel":"Tercer Nivel"}],[113170,{"tipo":"Hospital","nivel":"Segundo Nivel"}],[114101,{"tipo":"Hospital","nivel":"Tercer Nivel"}],[114204,{"tipo":"Hospital","nivel":"Segundo Nivel"}],[114103,{"tipo":"Hospital","nivel":"Tercer Nivel"}],[114105,{"tipo":"Hospital","nivel":"Tercer Nivel"}],[111101,{"tipo":"Hospital","nivel":"Tercer Nivel"}],[112101,{"tipo":"Hospital","nivel":"Tercer Nivel"}],[113160,{"tipo":"Hospital","nivel":"Segundo Nivel"}],[113100,{"tipo":"Hospital","nivel":"Tercer Nivel"}],[113130,{"tipo":"Hospital","nivel":"Tercer Nivel"}],[111100,{"tipo":"Hospital","nivel":"Tercer Nivel"}],[112105,{"tipo":"Hospital","nivel":"Tercer Nivel"}],[111195,{"tipo":"Hospital","nivel":"Tercer Nivel"}],[110100,{"tipo":"Hospital","nivel":"Tercer Nivel"}],[112103,{"tipo":"Hospital","nivel":"Tercer Nivel"}],[112104,{"tipo":"Hospital","nivel":"Tercer Nivel"}],[112100,{"tipo":"Hospital","nivel":"Tercer Nivel"}],[110110,{"tipo":"Hospital","nivel":"Tercer Nivel"}],[112106,{"tipo":"Hospital","nivel":"Tercer Nivel"}],[112102,{"tipo":"Hospital","nivel":"Tercer Nivel"}],[109102,{"tipo":"Hospital","nivel":"Tercer Nivel"}],[114104,{"tipo":"Hospital","nivel":"Tercer Nivel"}],[109103,{"tipo":"Hospital","nivel":"Tercer Nivel"}],[109100,{"tipo":"Hospital","nivel":"Tercer Nivel"}],[109101,{"tipo":"Hospital","nivel":"Tercer Nivel"}],[110120,{"tipo":"Hospital","nivel":"Tercer Nivel"}],[110160,{"tipo":"Hospital","nivel":"Primer Nivel"}],[106105,{"tipo":"Hospital","nivel":"Primer Nivel"}],[109104,{"tipo":"Hospital","nivel":"Primer Nivel"}],[106102,{"tipo":"Hospital","nivel":"Tercer Nivel"}],[107102,{"tipo":"Hospital","nivel":"Tercer Nivel"}],[106100,{"tipo":"Hospital","nivel":"Tercer Nivel"}],[107109,{"tipo":"Hospital","nivel":"Primer Nivel"}],[107100,{"tipo":"Hospital","nivel":"Tercer Nivel"}],[106104,{"tipo":"Hospital","nivel":"Segundo Nivel"}],[107104,{"tipo":"Hospital","nivel":"Primer Nivel"}],[107110,{"tipo":"Hospital","nivel":"Primer Nivel"}],[107101,{"tipo":"Hospital","nivel":"Tercer Nivel"}],[108102,{"tipo":"Hospital","nivel":"Primer Nivel"}],[108101,{"tipo":"Hospital","nivel":"Tercer Nivel"}],[107103,{"tipo":"Hospital","nivel":"Primer Nivel"}],[107108,{"tipo":"Hospital","nivel":"Primer Nivel"}],[108100,{"tipo":"Hospital","nivel":"Tercer Nivel"}],[108104,{"tipo":"Hospital","nivel":"Primer Nivel"}],[108105,{"tipo":"Hospital","nivel":"Segundo Nivel"}],[107105,{"tipo":"Hospital","nivel":"Primer Nivel"}],[107106,{"tipo":"Hospital","nivel":"Primer Nivel"}],[107107,{"tipo":"Hospital","nivel":"Primer Nivel"}],[105108,{"tipo":"Hospital","nivel":"Primer Nivel"}],[105104,{"tipo":"Hospital","nivel":"Primer Nivel"}],[105103,{"tipo":"Hospital","nivel":"Segundo Nivel"}],[105105,{"tipo":"Hospital","nivel":"Primer Nivel"}],[105102,{"tipo":"Hospital","nivel":"Tercer Nivel"}],[105106,{"tipo":"Hospital","nivel":"Primer Nivel"}],[105107,{"tipo":"Hospital","nivel":"Primer Nivel"}],[105101,{"tipo":"Hospital","nivel":"Tercer Nivel"}],[105100,{"tipo":"Hospital","nivel":"Tercer Nivel"}],[104103,{"tipo":"Hospital","nivel":"Segundo Nivel"}],[104104,{"tipo":"Hospital","nivel":"Primer Nivel"}],[104100,{"tipo":"Hospital","nivel":"Tercer Nivel"}],[112107,{"tipo":"Hospital","nivel":"Primer Nivel"}],[104102,{"tipo":"Hospital","nivel":"Primer Nivel"}],[104101,{"tipo":"Hospital","nivel":"Primer Nivel"}],[103103,{"tipo":"Hospital","nivel":"Primer Nivel"}],[103100,{"tipo":"Hospital","nivel":"Tercer Nivel"}],[103104,{"tipo":"Hospital","nivel":"Primer Nivel"}],[103101,{"tipo":"Hospital","nivel":"Tercer Nivel"}],[103102,{"tipo":"Hospital","nivel":"Primer Nivel"}],[102100,{"tipo":"Hospital","nivel":"Tercer Nivel"}],[101100,{"tipo":"Hospital","nivel":"Tercer Nivel"}],[201319,{"tipo":"Hospital","nivel":"Segundo Nivel"}],[110300,{"tipo":"Centro de Especialidades","nivel":"Segundo Nivel"}],[112300,{"tipo":"Centro de Especialidades","nivel":"Segundo Nivel"}],[122010,{"tipo":"Otro","nivel":"No Aplica"}],[200282,{"tipo":"Centro de Especialidades","nivel":"Segundo Nivel"}]]);
  const anios = {egresos: D.meta.egresos, defunciones: D.meta.defunciones};

  // ---------- Proyección: transversa de Mercator esférica, meridiano -71° (igual que mapa_web_capas.py) ----------
  const LON0 = REL?.lon0 ?? -71, RAD = Math.PI / 180;
  function proyectar(lon, lat) {
    const lam = (lon - LON0) * RAD, phi = lat * RAD;
    const b = Math.max(-0.999999, Math.min(0.999999, Math.cos(phi) * Math.sin(lam)));
    return [0.5 * Math.log((1 + b) / (1 - b)) / RAD, -Math.atan2(Math.tan(phi), Math.cos(lam)) / RAD];
  }

  // ---------- Datos ----------
  function periodo(fuente) { return estado.periodo === "acumulado" ? "acumulado" : String(anios[fuente].at(-1)); }
  function etiquetaPeriodo(fuente) {
    const a = anios[fuente];
    return estado.periodo === "acumulado" ? `${a[0]}–${a.at(-1)}${fuente === "egresos" ? " (sin 2020)" : ""}` : String(a.at(-1));
  }
  function metrica(entidad, fuente, defin = estado.definicion, per = periodo(fuente)) { return entidad.m[fuente][defin][per]; }
  const esPscv = () => estado.capa === "ic" || estado.capa === "factores";
  function capaValor(entidad) {
    if (!esPscv()) return metrica(entidad, estado.capa);
    if (estado.capa === "ic") return entidad.m.pscv[estado.icVariable];
    return entidad.m.pscv.factores[estado.factor];
  }
  function capaConteo(entidad) { return estado.capa === "ic" ? (estado.icVariable === "icdm2" ? {n: entidad.m.pscv.icdm2_base >= 5 ? entidad.m.pscv.icdm2_base : null, bajo5: entidad.m.pscv.icdm2_base < 5} : entidad.m.pscv.ic_total) : capaValor(entidad); }
  function capaTitulo() {
    if (estado.capa === "ic") return estado.icVariable === "icdm2" ? "IC con diabetes tipo 2 · junio 2026" : "IC bajo control en el PSCV · junio 2026";
    if (estado.capa === "factores") return `${nombresFactor[estado.factor]} en el PSCV · junio 2026`;
    return `${estado.capa === "egresos" ? "Egresos" : "Defunciones"} por IC · ${nombresDef[estado.definicion]} · ${etiquetaPeriodo(estado.capa)}`;
  }
  function capaUnidad() { return estado.capa === "ic" ? (estado.icVariable === "icdm2" ? "% de personas con IC bajo control" : "por 100 personas del PSCV") : estado.capa === "factores" ? "% de personas en el PSCV" : "por 100.000 personas, ajustada por edad"; }
  function unidadCorta() { return estado.capa === "ic" ? (estado.icVariable === "icdm2" ? "%" : "por 100") : estado.capa === "factores" ? "%" : "por 100.000"; }
  function mascara(entidad) { return entidad?.id && !comunas.has(entidad.id) && V2.mask?.includes(entidad.id); }
  function nombre(entidad) { return (entidad?.nombre || "Chile") + (mascara(entidad) ? "*" : ""); }
  function entidadSeleccionada() { return estado.comuna ? comunas.get(estado.comuna) : estado.region ? regiones.get(estado.region) : {nombre: "Chile", m: D.pais}; }
  function universo(entidad) { return universos[entidad.id ? (comunas.has(entidad.id) ? `c${entidad.id}` : `r${entidad.id}`) : "pais"]; }
  function nTexto(m) { return m?.bajo5 ? "<5" : fmt(m?.n); }
  function ratioTexto(m) { return m?.r == null ? "—" : `${fmt(m.r, 2)}×`; }
  function tasaTexto(m, unidad) { return m?.t == null ? "—" : `${fmt(m.t, 1)} ${unidad}`; }
  function node(tag, clase, texto) { const e = document.createElement(tag); if (clase) e.className = clase; if (texto != null) e.textContent = texto; return e; }
  function svg(tag, attrs = {}) { const e = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, String(v)); return e; }

  // ---------- Color ----------
  function hexRgb(h) { return [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); }
  function mix(a, b, t) { const aa = hexRgb(a), bb = hexRgb(b); return "#" + aa.map((v, i) => Math.round(v + (bb[i] - v) * t).toString(16).padStart(2, "0")).join(""); }
  function color(r) {
    if (r == null || !Number.isFinite(r) || r <= 0) return SIN_DATO;
    const x = Math.max(-1, Math.min(1, Math.log2(r)));
    const p = paletas[estado.capa];
    return x < 0 ? mix(p[0], p[1], x + 1) : mix(p[1], p[2], x);
  }

  // ---------- Geometría proyectada (una sola vez) ----------
  function anillosVisibles(polys) {
    // Chile continental: las comunas insulares quedan en tabla, selector y ficha.
    return (polys || []).filter(poly => poly.length && poly[0].some(p => p[0] > -78) && poly[0].some(p => p[1] > -56.5));
  }
  const formas = {region: new Map(), comuna: new Map()};
  function construirForma(polys) {
    const vis = anillosVisibles(polys);
    if (!vis.length) return null;
    let d = "", x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const poly of vis) for (const ring of poly) {
      ring.forEach((p, i) => {
        const [x, y] = proyectar(p[0], p[1]);
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
        d += (i ? "L" : "M") + x.toFixed(4) + "," + y.toFixed(4);
      });
      d += "Z";
    }
    return {d, b: {x0, y0, x1, y1}};
  }
  for (const r of D.regiones) { const f = construirForma(D.geoRegiones[String(r.id)]); if (f) formas.region.set(r.id, f); }
  for (const c of D.comunas) { const f = construirForma(D.geoComunas[String(c.id)]); if (f) formas.comuna.set(c.id, f); }
  const unir = bs => bs.reduce((a, b) => ({x0: Math.min(a.x0, b.x0), y0: Math.min(a.y0, b.y0), x1: Math.max(a.x1, b.x1), y1: Math.max(a.y1, b.y1)}), {x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity});
  const bboxPais = unir([...formas.region.values()].map(f => f.b));
  const hospitales = HOSP.map(h => { const [x, y] = proyectar(h.lon, h.lat); return {...h, x, y}; });

  // ---------- Estructura del SVG ----------
  const mapa = $("mapa"), area = $("mapa-area");
  const defs = svg("defs");
  const trama = svg("pattern", {id: "trama", patternUnits: "userSpaceOnUse", width: 1, height: 1, patternTransform: "rotate(45)"});
  const tramaLinea = svg("line", {x1: 0, y1: 0, x2: 0, y2: 1, stroke: "#2f4756", "stroke-opacity": .75});
  trama.append(tramaLinea);
  const recorte = svg("clipPath", {id: "recorte-tierra"});
  recorte.append(svg("path", {d: [...formas.region.values()].map(f => f.d).join("")}));
  // Recorte de los halos al territorio abierto: tapan rendijas internas sin desbordar hacia el mar o la región vecina.
  const recorteNivel = svg("clipPath", {id: "recorte-nivel"});
  const recorteNivelPath = svg("path");
  recorteNivel.append(recorteNivelPath);
  defs.append(trama, recorte, recorteNivel);
  const escena = svg("g", {class: "escena"});
  // Contorno del país bajo los rellenos: asoma solo hacia afuera y delimita las zonas blancas (≤0,5×).
  const contorno = svg("path", {d: recorte.firstChild.getAttribute("d"), class: "contorno", "pointer-events": "none"});
  const capaContexto = svg("g", {class: "contexto"});
  const capaNiveles = svg("g", {class: "niveles"});
  escena.append(contorno, capaContexto, capaNiveles);
  let imgRelieve = null;
  if (REL) {
    imgRelieve = svg("image", {href: "datos/relieve.webp", x: REL.x0, y: -REL.y1, width: REL.x1 - REL.x0, height: REL.y1 - REL.y0,
      preserveAspectRatio: "none", "clip-path": "url(#recorte-tierra)", class: "relieve", "pointer-events": "none", "aria-hidden": "true"});
    escena.append(imgRelieve);
  }
  const resalte = svg("path", {class: "resalte", "pointer-events": "none"});
  const seleccion = svg("path", {class: "seleccion", "pointer-events": "none"});
  const capaHosp = svg("g", {class: "hospitales"});
  mapa.append(defs, escena, seleccion, resalte, capaHosp);

  const SIMBOLOS = {
    alta: () => { const g = svg("g"); g.append(svg("rect", {x: -5.5, y: -5.5, width: 11, height: 11, rx: 2, class: "h-alta"}), svg("path", {d: "M0 -3.2V3.2M-3.2 0H3.2", class: "h-cruz"})); return g; },
    mediana: () => svg("path", {d: "M0 -5.4L5.4 0L0 5.4L-5.4 0Z", class: "h-mediana"}),
    baja: () => svg("circle", {r: 3, class: "h-baja"}),
    otro: () => svg("path", {d: "M0 -5.5L5.5 4.5H-5.5Z", class: "h-otro"}),
  };
  const marcas = [];
  for (const h of hospitales.slice().sort((a, b) => ({baja: 0, mediana: 1, alta: 2}[a.complejidad] - ({baja: 0, mediana: 1, alta: 2}[b.complejidad])))) {
    const g = svg("g", {class: `hosp hosp-${h.complejidad}`});
    g.append(svg("circle", {r: 9, class: "h-zona"}), (SIMBOLOS[h.complejidad] || SIMBOLOS.baja)());
    g.addEventListener("pointermove", e => { if (!arrastrando) mostrarTooltip(tooltipHospital(h), e); });
    g.addEventListener("pointerleave", ocultarTooltip);
    g.setAttribute("tabindex", "0"); g.setAttribute("role", "button"); g.setAttribute("aria-label", `${h.nombre}, NT-proBNP ${fmt(h.examenes?.nt || 0)}, ecocardiogramas ${fmt(h.examenes?.eco || 0)}`);
    const abrirEstablecimiento = e => { if (movido || !comunas.has(h.comuna)) return; guardarPuntoFicha(e); navegar(h.region, h.comuna, {desdeFuera: false}); estado.establecimiento = h.id; guardarPuntoFicha(e); pintarFicha(); };
    g.addEventListener("click", e => { e.stopPropagation(); abrirEstablecimiento(e); });
    g.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") {e.preventDefault(); abrirEstablecimiento(e);} });
    capaHosp.append(g); marcas.push({h, g});
  }

  // ---------- Cámara ----------
  // Acercamiento máximo: ~40 km en pantalla; más allá la geometría simplificada (~220 m) se nota.
  const ZOOM_MAX = 90;
  const cam = {cx: (bboxPais.x0 + bboxPais.x1) / 2, cy: (bboxPais.y0 + bboxPais.y1) / 2, k: 0.1, ajustada: true};
  let anim = null, objetivo = bboxPais;
  let escalaMarcas = null;
  let frameCam = null;
  // El tamaño solo cambia con ResizeObserver. Leerlo en cada tick de zoom fuerza layout
  // después de las escrituras SVG del tick anterior.
  let tamMapa = null, kPaisCache = null;
  function tam() {
    if (!tamMapa) { const r = mapa.getBoundingClientRect(); tamMapa = [Math.max(1, r.width), Math.max(1, r.height)]; }
    return tamMapa;
  }
  function encuadre(b, pad = 1.08) {
    const [W, H] = tam();
    return {cx: (b.x0 + b.x1) / 2, cy: (b.y0 + b.y1) / 2, k: Math.max((b.x1 - b.x0) / W, (b.y1 - b.y0) / H) * pad};
  }
  const kPais = () => kPaisCache ?? (kPaisCache = encuadre(bboxPais).k);
  function limitar(c) {
    const kp = kPais();
    c.k = Math.max(kp / ZOOM_MAX, Math.min(kp * 1.4, c.k));
    c.cx = Math.max(bboxPais.x0, Math.min(bboxPais.x1, c.cx));
    c.cy = Math.max(bboxPais.y0, Math.min(bboxPais.y1, c.cy));
    return c;
  }
  function aplicarCam() {
    const [W, H] = tam();
    mapa.setAttribute("viewBox", `${cam.cx - W * cam.k / 2} ${cam.cy - H * cam.k / 2} ${W * cam.k} ${H * cam.k}`);
    trama.setAttribute("width", 6 * cam.k); trama.setAttribute("height", 6 * cam.k);
    tramaLinea.setAttribute("y2", 6 * cam.k); tramaLinea.setAttribute("stroke-width", 1.1 * cam.k);
    // Símbolos algo menores en la vista país, para que no tapen el territorio.
    const kp = kPais(), z = Math.log2(kp / cam.k);
    const s = (cam.k * Math.max(.62, Math.min(1, .62 + .19 * z))).toPrecision(5);
    if (s !== escalaMarcas) {
      for (const {h, g} of marcas) g.setAttribute("transform", `translate(${h.x.toFixed(4)},${h.y.toFixed(4)}) scale(${s})`);
      escalaMarcas = s;
    }
    const todos = estado.region != null || cam.k < kp / 2.5;
    capaHosp.classList.toggle("solo-alta", !todos);
    mapa.classList.toggle("con-halo", z > 2.5);
    $("zoom-mas").disabled = cam.k <= kp / ZOOM_MAX * 1.001;
    $("zoom-menos").disabled = cam.k >= kp * 1.4 * 0.999;
  }
  function programarCam() {
    if (frameCam != null) return;
    frameCam = requestAnimationFrame(() => { frameCam = null; aplicarCam(); });
  }
  let destinoVuelo = null, objetivoRueda = null, tauRueda = 150;
  function cancelarVuelo() {
    if (anim) cancelAnimationFrame(anim);
    anim = null; destinoVuelo = null; objetivoRueda = null;
  }
  function volar(dest, dur = 300) {
    cancelarVuelo();
    dest = limitar({...dest});
    if (reducido.matches || dur === 0) { Object.assign(cam, dest); aplicarCam(); return; }
    destinoVuelo = dest;
    const a = {...cam}, t0 = performance.now();
    const lk0 = Math.log(a.k), lk1 = Math.log(dest.k);
    const paso = now => {
      const t = Math.min(1, (now - t0) / dur), e = t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      cam.k = Math.exp(lk0 + (lk1 - lk0) * e); cam.cx = a.cx + (dest.cx - a.cx) * e; cam.cy = a.cy + (dest.cy - a.cy) * e;
      aplicarCam();
      anim = t < 1 ? requestAnimationFrame(paso) : null;
      if (t === 1) destinoVuelo = null;
    };
    anim = requestAnimationFrame(paso);
  }
  function encuadrar(b, dur) { objetivo = b; cam.ajustada = true; volar(encuadre(b), dur); }
  function camaraZoom(base, f, sx, sy) {
    const [W, H] = tam();
    const mx = (sx ?? W / 2) - W / 2, my = (sy ?? H / 2) - H / 2;
    const px = base.cx + mx * base.k, py = base.cy + my * base.k;
    const c = limitar({cx: base.cx, cy: base.cy, k: base.k * f});
    c.cx = px - mx * c.k; c.cy = py - my * c.k;
    return limitar(c);
  }
  function zoomBoton(f) {
    const dest = camaraZoom(destinoVuelo || cam, f);
    cam.ajustada = false; volar(dest, 280);
  }

  // Rueda, arrastre y pellizco.
  mapa.addEventListener("wheel", e => {
    e.preventDefault(); ocultarTooltip();
    const r = mapa.getBoundingClientRect();
    const dy = e.deltaMode === 1 ? e.deltaY * 32 : e.deltaMode === 2 ? e.deltaY * 400 : e.deltaY;
    const f = Math.exp(Math.max(-120, Math.min(120, dy)) * 0.0022);
    const dest = camaraZoom(objetivoRueda || cam, f, e.clientX - r.left, e.clientY - r.top);
    cam.ajustada = false;
    if (reducido.matches) {
      cancelarVuelo(); Object.assign(cam, dest); programarCam(); return;
    }
    if (!objetivoRueda) cancelarVuelo();
    objetivoRueda = dest;
    tauRueda = Math.abs(dy) < 12 ? 45 : 150;
    if (anim) return;
    let anterior = performance.now();
    const paso = now => {
      const alpha = 1 - Math.exp(-(now - anterior) / tauRueda);
      anterior = now;
      const d = objetivoRueda;
      cam.k = Math.exp(Math.log(cam.k) + (Math.log(d.k) - Math.log(cam.k)) * alpha);
      cam.cx += (d.cx - cam.cx) * alpha; cam.cy += (d.cy - cam.cy) * alpha;
      const cerca = Math.abs(Math.log(cam.k / d.k)) < .0001 && Math.hypot(cam.cx - d.cx, cam.cy - d.cy) < cam.k * .1;
      if (cerca) { Object.assign(cam, d); objetivoRueda = null; anim = null; }
      else anim = requestAnimationFrame(paso);
      aplicarCam();
    };
    anim = requestAnimationFrame(paso);
  }, {passive: false});
  const punteros = new Map();
  let arrastre = null, pellizco = null, movido = false, arrastrando = false;
  mapa.addEventListener("pointerdown", e => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    punteros.set(e.pointerId, {x: e.clientX, y: e.clientY});
    cancelarVuelo();
    if (punteros.size === 1) { arrastre = {x: e.clientX, y: e.clientY, cx: cam.cx, cy: cam.cy}; movido = false; pellizco = null; }
    if (punteros.size === 2) {
      const [p, q] = [...punteros.values()], r = mapa.getBoundingClientRect(), [W, H] = tam();
      const mx = (p.x + q.x) / 2 - r.left - W / 2, my = (p.y + q.y) / 2 - r.top - H / 2;
      pellizco = {d: Math.hypot(p.x - q.x, p.y - q.y) || 1, k: cam.k, wx: cam.cx + mx * cam.k, wy: cam.cy + my * cam.k};
      arrastre = null;
    }
  });
  window.addEventListener("pointermove", e => {
    if (!punteros.has(e.pointerId)) return;
    punteros.set(e.pointerId, {x: e.clientX, y: e.clientY});
    if (pellizco && punteros.size === 2) {
      const [p, q] = [...punteros.values()], r = mapa.getBoundingClientRect(), [W, H] = tam();
      const k = cam.k = limitar({cx: cam.cx, cy: cam.cy, k: pellizco.k * pellizco.d / (Math.hypot(p.x - q.x, p.y - q.y) || 1)}).k;
      const mx = (p.x + q.x) / 2 - r.left - W / 2, my = (p.y + q.y) / 2 - r.top - H / 2;
      Object.assign(cam, limitar({cx: pellizco.wx - mx * k, cy: pellizco.wy - my * k, k}));
      cam.ajustada = false; movido = true; programarCam(); return;
    }
    if (!arrastre) return;
    const dx = e.clientX - arrastre.x, dy = e.clientY - arrastre.y;
    if (!movido && Math.hypot(dx, dy) < 5) return;
    if (!movido) { movido = true; arrastrando = true; area.classList.add("arrastrando"); ocultarTooltip(); }
    Object.assign(cam, limitar({cx: arrastre.cx - dx * cam.k, cy: arrastre.cy - dy * cam.k, k: cam.k}));
    cam.ajustada = false; programarCam();
  });
  const soltar = e => {
    if (!punteros.delete(e.pointerId)) return;
    if (punteros.size < 2) pellizco = null;
    if (punteros.size === 1) { const [p] = [...punteros.values()]; arrastre = {x: p.x, y: p.y, cx: cam.cx, cy: cam.cy}; }
    if (punteros.size === 0) { arrastre = null; arrastrando = false; area.classList.remove("arrastrando"); setTimeout(() => { movido = false; }, 0); }
  };
  window.addEventListener("pointerup", soltar);
  window.addEventListener("pointercancel", soltar);
  $("zoom-mas").addEventListener("click", () => zoomBoton(1 / 1.8));
  $("zoom-menos").addEventListener("click", () => zoomBoton(1.8));
  $("zoom-encuadre").addEventListener("click", () => encuadrar(objetivo, 300));
  new ResizeObserver(() => {
    const r = mapa.getBoundingClientRect();
    tamMapa = [Math.max(1, r.width), Math.max(1, r.height)]; kPaisCache = null;
    if (cam.ajustada) { cancelarVuelo(); Object.assign(cam, limitar(encuadre(objetivo))); }
    aplicarCam();
  }).observe(mapa);

  // ---------- Tooltip ----------
  function tooltipEntidad(entidad) {
    const t = [node("strong", null, nombre(entidad))];
    const m = capaValor(entidad), c = capaConteo(entidad);
    if (m?.t == null) t.push(node("span", null, c?.bajo5 ? "Menos de 5 casos" : "Sin dato"));
    else t.push(node("span", "tt-valor", `${fmt(m.t, 1)} ${unidadCorta()}`), node("span", null, `${ratioTexto(m)} el país · n ${nTexto(c)}`));
    return t;
  }
  function tooltipHospital(h) {
    const com = comunas.get(h.comuna);
    return [node("strong", null, h.nombre), node("span", "tt-valor", nombresCompl[h.complejidad] || "Complejidad sin dato"),
      node("span", null, `${com ? com.nombre : "Comuna " + h.comuna}${h.urgencia ? " · con urgencia" : ""}`)];
  }
  function mostrarTooltip(contenido, event, foco = false) {
    const t = $("tooltip"); t.replaceChildren(...contenido); t.hidden = false;
    const rect = area.getBoundingClientRect(), w = t.offsetWidth, h = t.offsetHeight;
    let x, y;
    if (foco) { x = (rect.width - w) / 2; y = 12; }
    else {
      x = event.clientX - rect.left + 14; y = event.clientY - rect.top + 14;
      if (x + w > rect.width - 6) x = event.clientX - rect.left - w - 14;
      if (y + h > rect.height - 6) y = event.clientY - rect.top - h - 14;
    }
    t.style.left = `${Math.max(6, Math.min(rect.width - w - 6, x))}px`;
    t.style.top = `${Math.max(6, Math.min(rect.height - h - 6, y))}px`;
  }
  function ocultarTooltip() { $("tooltip").hidden = true; }

  // ---------- Capas del mapa ----------
  let grupoNivel = null;
  const unidades = []; // {item, path, rayas}
  function construirNivel() {
    const nivel = estado.region ? "comuna" : "region";
    // Contexto: en la vista de región, el resto del país en gris (clic para cambiar de región).
    capaContexto.replaceChildren();
    // La geometría del INE viene simplificada polígono a polígono y deja rendijas entre vecinos al
    // acercar. Un halo del mismo color bajo cada polígono las cubre sin mover los bordes.
    const halosContexto = svg("g", {class: "halos", "pointer-events": "none", "clip-path": "url(#recorte-tierra)"});
    capaContexto.append(halosContexto);
    if (estado.region) for (const r of D.regiones) {
      if (r.id === estado.region || !formas.region.has(r.id)) continue;
      halosContexto.append(svg("path", {d: formas.region.get(r.id).d, class: "halo halo-contexto"}));
      const p = svg("path", {d: formas.region.get(r.id).d, class: "contexto-region"});
      p.addEventListener("pointermove", e => { if (!arrastrando) { resalte.setAttribute("d", formas.region.get(r.id).d); mostrarTooltip([node("strong", null, r.nombre), node("span", null, "Clic para abrir la región")], e); } });
      p.addEventListener("pointerleave", () => { resalte.removeAttribute("d"); ocultarTooltip(); });
      p.addEventListener("click", e => { if (!movido) { guardarPuntoFicha(e); navegar(r.id, null); } });
      capaContexto.append(p);
    }
    const viejo = grupoNivel;
    grupoNivel = svg("g", {class: "nivel"});
    unidades.length = 0;
    const items = estado.region ? D.comunas.filter(c => c.region === estado.region) : D.regiones;
    const rayas = svg("g", {class: "rayas", "pointer-events": "none"});
    recorteNivelPath.setAttribute("d", estado.region ? formas.region.get(estado.region)?.d ?? "" : recorte.firstChild.getAttribute("d"));
    const halos = svg("g", {class: "halos", "pointer-events": "none", "clip-path": "url(#recorte-nivel)"});
    grupoNivel.append(halos);
    for (const item of items) {
      const f = formas[nivel].get(item.id);
      if (!f) continue;
      const halo = svg("path", {d: f.d, class: "halo"});
      halos.append(halo);
      const p = svg("path", {d: f.d, class: "terr", tabindex: 0, role: "button", "fill-rule": "evenodd"});
      const seleccionar = () => nivel === "region" ? navegar(item.id, null) : navegar(estado.region, item.id);
      p.addEventListener("click", e => { if (!movido) { guardarPuntoFicha(e); seleccionar(); } });
      p.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); guardarPuntoFicha(e); seleccionar(); } });
      p.addEventListener("pointermove", e => { if (arrastrando) return; resalte.setAttribute("d", f.d); mostrarTooltip(tooltipEntidad(item), e); });
      p.addEventListener("pointerleave", () => { resalte.removeAttribute("d"); ocultarTooltip(); });
      p.addEventListener("focus", e => { resalte.setAttribute("d", f.d); mostrarTooltip(tooltipEntidad(item), e, true); });
      p.addEventListener("blur", () => { resalte.removeAttribute("d"); ocultarTooltip(); });
      const r = svg("path", {d: f.d, fill: "url(#trama)", "fill-rule": "evenodd"});
      rayas.append(r); grupoNivel.append(p);
      unidades.push({item, path: p, rayas: r, halo});
    }
    grupoNivel.append(rayas);
    capaNiveles.append(grupoNivel);
    if (viejo) {
      viejo.classList.add("saliendo"); viejo.setAttribute("pointer-events", "none"); viejo.setAttribute("aria-hidden", "true");
      for (const p of viejo.querySelectorAll("[role=button]")) { p.removeAttribute("role"); p.removeAttribute("tabindex"); }
      setTimeout(() => viejo.remove(), reducido.matches ? 0 : 260);
      if (!reducido.matches) { grupoNivel.classList.add("entrando"); requestAnimationFrame(() => requestAnimationFrame(() => grupoNivel.classList.remove("entrando"))); }
    }
    mapa.setAttribute("aria-label", `Mapa de ${estado.region ? regiones.get(estado.region).nombre : "Chile"} por ${nivel}`);
  }
  function recolorearTerritorio() {
    for (const {item, path, rayas, halo} of unidades) {
      const m = capaValor(item), n = capaConteo(item), c = color(m?.r);
      path.style.fill = c; halo.style.fill = c; halo.style.stroke = c;
      path.setAttribute("aria-label", `${item.nombre}: ${tasaTexto(m, unidadCorta())}; ${ratioTexto(m)} el país; n ${nTexto(n)}`);
      rayas.style.display = n?.n != null && n.n >= 5 && n.n < 20 ? "" : "none";
    }
    const f = estado.comuna && formas.comuna.get(estado.comuna);
    if (f) seleccion.setAttribute("d", f.d); else seleccion.removeAttribute("d");
  }
  function actualizarHospitales() {
    capaHosp.style.display = estado.hospitales ? "" : "none";
    for (const {h,g} of marcas) g.style.display = (estado.complejidad !== "todos" && h.complejidad !== estado.complejidad) || (estado.examen === "nt" && !h.examenes?.nt) || (estado.examen === "eco" && !h.examenes?.eco) || (estado.examen === "ambos" && !(h.examenes?.nt && h.examenes?.eco)) ? "none" : "";
  }
  function actualizarRelieve() {
    if (imgRelieve) imgRelieve.style.display = estado.relieve ? "" : "none";
  }
  function recolorear() { recolorearTerritorio(); actualizarHospitales(); actualizarRelieve(); }

  // ---------- Leyenda ----------
  function pintarLeyenda() {
    const e = $("leyenda"); e.replaceChildren();
    const esc = node("div", "escala"); const p = paletas[estado.capa];
    const bar = node("div", "escala-barra"); bar.style.background = `linear-gradient(90deg,${p[0]} 0%,${p[1]} 50%,${p[2]} 100%)`;
    const marc = node("div", "escala-marcas");
    for (const [t, pos] of [["≤0,5×", 0], ["1× país", 50], ["≥2×", 100]]) { const s = node("span", null, t); s.style.left = pos + "%"; marc.append(s); }
    esc.append(node("span", "escala-titulo", "Razón con el país"), bar, marc);
    e.append(esc);
    const items = node("div", "leyenda-items");
    const it = (cls, txt) => { const s = node("span", "leyenda-item"); s.append(node("i", "muestra " + cls), document.createTextNode(txt)); return s; };
    items.append(it("m-trama", "5 a 19 casos"), it("m-sin", "<5 casos o sin dato"));
    if (estado.hospitales && marcas.length) {
      const h = node("span", "leyenda-item leyenda-hosp");
      h.append(node("span", "leyenda-sub", "Establecimientos:"));
      for (const k of ["alta", "mediana", "baja", "otro"]) {
        const s = svg("svg", {viewBox: "-7 -7 14 14", width: 14, height: 14, "aria-hidden": "true", class: "hosp hosp-" + k}); s.append(SIMBOLOS[k]());
        const w = node("span", "simb"); w.append(s, document.createTextNode(k === "otro" ? "Otro establecimiento (no hospital)" : nombresCompl[k])); h.append(w);
      }
      items.append(h);
    }
    e.append(items);
  }

  // ---------- Ficha ----------
  function spark(serie, fuente) {
    const wrap = node("div", "serie-linea");
    const vals = anios[fuente].map(y => serie[String(y)]?.t);
    const valid = vals.filter(v => v != null);
    if (valid.length < 2) return wrap;
    let lo = Math.min(...valid), hi = Math.max(...valid); if (lo === hi) { lo -= 1; hi += 1; }
    const s = svg("svg", {viewBox: "0 0 128 22", role: "img", "aria-label": `Trayectoria ${anios[fuente].join(", ")}: ${vals.map(v => v == null ? "sin tasa" : fmt(v, 1)).join("; ")}`});
    const col = paletas[fuente][1]; let segmento = [];
    const flush = () => { if (segmento.length > 1) s.append(svg("polyline", {points: segmento.join(" "), fill: "none", stroke: col, "stroke-width": 2})); segmento = []; };
    vals.forEach((v, i) => { if (v == null) { flush(); return; } const x = 3 + i * 122 / (vals.length - 1), y = 19 - (v - lo) / (hi - lo) * 16; segmento.push(`${x.toFixed(1)},${y.toFixed(1)}`); s.append(svg("circle", {cx: x, cy: y, r: 1.65, fill: col})); });
    flush();
    const lab = node("span", "serie-anios", `${anios[fuente][0]}–${anios[fuente].at(-1)}`);
    wrap.append(lab, s); return wrap;
  }
  function indicador(titulo, m, unidad, {serie = null, fuente = null, conteo = m} = {}) {
    const box = node("div", "indicador");
    box.append(node("span", "nombre", titulo), node("span", "valor", m?.t == null ? (conteo?.bajo5 ? "<5 casos" : "—") : `${fmt(m.t, 1)} ${unidad}`));
    const det = node("div", "detalle");
    det.append(node("span", null, `n ${nTexto(conteo)}`), node("span", null, m?.r == null ? "" : `${ratioTexto(m)} el país`));
    box.append(det);
    if (serie) box.append(spark(serie, fuente));
    return box;
  }
  function hospitalesDe(entidad) {
    if (!entidad.id) return hospitales;
    return comunas.has(entidad.id) && entidad.region != null ? hospitales.filter(h => h.comuna === entidad.id) : hospitales.filter(h => h.region === entidad.id);
  }
  function barraProcedencia(e) {
    const clasificados = (e.cerrada || 0) + (e.abierta || 0) + (e.emergencia || 0);
    const box = node("div", "procedencia");
    if (!clasificados) { box.append(node("p", null, "Procedencia: no informa")); return box; }
    const barra = node("div", "procedencia-barra"); barra.setAttribute("role", "img");
    barra.setAttribute("aria-label", `Atención cerrada ${fmt(e.cerrada)}; atención abierta ${fmt(e.abierta)}; emergencia ${fmt(e.emergencia)}`);
    for (const [key, label] of [["cerrada", "Atención cerrada"], ["emergencia", "Emergencia"], ["abierta", "Atención abierta"]]) {
      const n = e[key] || 0, s = node("span", `p-${key}`); s.style.width = `${100*n/clasificados}%`; s.title = `${label}: ${fmt(n)} (${fmt(100*n/clasificados,1)} %)`; barra.append(s);
    }
    box.append(barra);
    const lista = node("ul", "procedencia-leyenda");
    for (const [key,label] of [["cerrada","Atención cerrada"],["emergencia","Emergencia"],["abierta","Atención abierta"]]) lista.append(node("li", `p-${key}`, `${label}: ${fmt(e[key] || 0)} · ${fmt(100*(e[key] || 0)/clasificados,1)} %`));
    box.append(lista, node("p", "procedencia-resumen", `${fmt(100*((e.cerrada || 0)+(e.emergencia || 0))/clasificados,1)} % no ambulatorio · ${fmt(clasificados)} con procedencia informada`));
    const resto = (e.nt || 0) - clasificados; if (resto > 0) box.append(node("p", "procedencia-resumen", `${fmt(resto)} determinaciones sin procedencia desagregada`));
    return box;
  }
  function fichaEstablecimiento(h) {
    const box = node("div", "ficha-contenido ficha-establecimiento");
    const dato = nivelesEstablecimiento.get(h.id);
    const nivelHospital = {"Primer Nivel": "baja complejidad", "Segundo Nivel": "mediana complejidad", "Tercer Nivel": "alta complejidad"};
    const tipo = dato?.tipo === "Hospital" ? `Hospital de ${nivelHospital[dato.nivel] || "nivel sin dato"}`
      : dato?.tipo === "Centro de Especialidades" ? `Centro de especialidades · ${dato.nivel === "Segundo Nivel" ? "segundo nivel" : "nivel sin dato"}`
      : `${dato?.tipo === "Otro" ? "Otro establecimiento" : dato?.tipo || "Establecimiento"} · nivel sin dato`;
    box.append(node("h2", null, h.nombre), node("p", "subtitulo", `${tipo} · ${comunas.get(h.comuna)?.nombre || "Comuna sin dato"}`));
    const s = node("section"), title = node("h3", null, "Exámenes realizados · 2025"); s.append(title);
    s.append(node("p", "procedencia-resumen", "Se cuentan donde se procesan, no donde se piden. El REM no registra quién solicitó el examen."));
    const e = h.examenes || {nt:0,eco:0};
    s.append(node("p", "examen-total", `NT-proBNP: ${fmt(e.nt || 0)} determinaciones`));
    if (e.nt) s.append(barraProcedencia(e)); else s.append(node("p", "procedencia-resumen", "Procedencia: no aplica"));
    s.append(node("p", "examen-total", `Ecocardiogramas de adulto: ${fmt(e.eco || 0)} exámenes`));
    box.append(s); return box;
  }
  function ficha(entidad, {compacta = false} = {}) {
    const cont = node("div", "ficha-contenido");
    cont.append(node("h2", null, nombre(entidad)));
    const esComuna = entidad.id && comunas.has(entidad.id) && entidad.region != null;
    let sub = esComuna ? regiones.get(entidad.region).nombre : entidad.id ? "Región" : "País";
    if (esComuna && !formas.comuna.has(entidad.id)) sub += entidad.id === 12202 ? " · sin polígono en la geometría del INE" : " · fuera del mapa continental";
    cont.append(node("p", "subtitulo", sub));
    for (const [fuente, tit] of [["egresos", "Egresos hospitalarios"], ["defunciones", "Defunciones"]]) {
      const sec = node("section"); const h = node("h3"); h.append(node("span", null, tit), node("span", "h3-nota", `${etiquetaPeriodo(fuente)} · por 100.000, ajustada`)); sec.append(h);
      for (const def of ["I50", "amplia"]) sec.append(indicador(nombresDef[def], metrica(entidad, fuente, def), "", {serie: entidad.m[fuente][def], fuente}));
      cont.append(sec);
    }
    if (esComuna && !compacta) cont.append(node("p", "procedencia-resumen", "Las razones comunales usan como referencia interna el país con Censo 2024; la cifra país visible usa INE base 2017."));
    const sec = node("section"); const h = node("h3"); h.append(node("span", null, "PSCV"), node("span", "h3-nota", "junio 2026")); sec.append(h);
    const ps = entidad.m.pscv;
    const personas = node("div", "indicador");
    personas.append(node("span", "nombre", "Personas en el programa"), node("span", "valor", nTexto(ps.personas)));
    const detP = node("div", "detalle"); detP.append(node("span", null, `${fmt(ps.establecimientos.total)} establecimientos con PSCV`)); personas.append(detP);
    sec.append(personas);
    sec.append(indicador("IC bajo control", ps.ic, "por 100", {conteo: ps.ic_total}));
    if (ps.icdm2) {
      const visible = ps.icdm2_base >= 5;
      sec.append(indicador("IC con diabetes tipo 2", ps.icdm2, "%", {conteo: {n:visible ? ps.icdm2_n : null,bajo5:!visible}}));
      sec.append(node("p", "procedencia-resumen", `Base IC con DM2: ${visible ? fmt(ps.icdm2_base) : "<5"} personas; ${fmt(ps.icdm2_estab)} de ${fmt(ps.establecimientos.total)} establecimientos con PSCV informan ambas filas.`));
    }
    for (const [key, tit] of Object.entries(nombresFactor)) sec.append(indicador(tit, ps.factores[key], "%"));
    cont.append(sec);
    if (!esComuna && V2.examCountry) {
      const e = entidad.id ? V2.examRegion[entidad.id] : V2.examCountry;
      const se = node("section"); se.append(node("h3", null, "Exámenes realizados · 2025"));
      se.append(node("p", "examen-total", `NT-proBNP: ${fmt(e?.nt || 0)} determinaciones`));
      se.append(barraProcedencia(e || {}));
      se.append(node("p", "examen-total", `Ecocardiogramas de adulto: ${fmt(e?.eco || 0)} exámenes`));
      cont.append(se);
    }
    if (!compacta) cont.append(node("p", "ficha-pie", `IC por 100: base común de ${fmt(universo(entidad))} personas en ${fmt(ps.establecimientos.ambos)} establecimientos que informan ambas casillas (informan IC ${fmt(ps.establecimientos.informan)} de ${fmt(ps.establecimientos.total)}).`));
    // Hospitales del SNSS
    const hs = hospitalesDe(entidad);
    if (marcas.length) {
      const sh = node("section"); const hh = node("h3"); hh.append(node("span", null, "Establecimientos en la capa"), node("span", "h3-nota", "DEIS, marzo 2026")); sh.append(hh);
      const cnt = node("p", "hosp-conteo");
      if (!hs.length) cnt.textContent = "Sin hospitales del SNSS en el territorio.";
      else for (const k of ["alta", "mediana", "baja", "otro"]) {
        const n = hs.filter(x => x.complejidad === k).length;
        const s = svg("svg", {viewBox: "-7 -7 14 14", width: 13, height: 13, "aria-hidden": "true", class: "hosp hosp-" + k}); s.append(SIMBOLOS[k]());
        const w = node("span", "hosp-n"); w.append(s, document.createTextNode(`${n} ${k}`)); cnt.append(w);
      }
      sh.append(cnt);
      if (hs.length && hs.length <= 40) {
        const orden = {alta: 0, mediana: 1, baja: 2, otro: 3};
        const lista = node("ul", "hosp-lista");
        for (const x of hs.slice().sort((a, b) => orden[a.complejidad] - orden[b.complejidad] || a.nombre.localeCompare(b.nombre, "es"))) {
          const li = node("li"); li.append(node("span", null, x.nombre), node("span", "hosp-tipo", x.complejidad)); lista.append(li);
        }
        if (esComuna || hs.length <= 6) sh.append(lista);
        else { const det = node("details"); det.append(node("summary", null, `Ver los ${hs.length} establecimientos`), lista); sh.append(det); }
      }
      cont.append(sh);
    }
    return cont;
  }

  // ---------- Tabla, CSV y comparación ----------
  function columnas() {
    const c = [{key: "nombre", label: estado.region ? "Comuna" : "Región", get: x => x.nombre, fmt: (x, row) => nombre(row)}];
    for (const f of ["egresos", "defunciones"]) for (const d of ["I50", "amplia"]) {
      const pre = `${f === "egresos" ? "Egr." : "Def."} ${nombresDef[d]} ${etiquetaPeriodo(f)}`;
      c.push({key: `${f}_${d}_n`, label: `${pre} · n`, get: x => metrica(x, f, d).n, fmt: (v, x) => nTexto(metrica(x, f, d))});
      c.push({key: `${f}_${d}_t`, label: `${pre} · por 100.000`, get: x => metrica(x, f, d).t, fmt: v => fmt(v, 1)});
      c.push({key: `${f}_${d}_r`, label: `${pre} · × país`, get: x => metrica(x, f, d).r, fmt: v => v == null ? "—" : `${fmt(v, 2)}×`});
    }
    c.push({key: "pscv", label: "PSCV personas 2026", get: x => x.m.pscv.personas.n, fmt: (v, x) => nTexto(x.m.pscv.personas)});
    c.push({key: "ic_n", label: "IC PSCV · n", get: x => x.m.pscv.ic_total.n, fmt: (v, x) => nTexto(x.m.pscv.ic_total)});
    c.push({key: "ic_pct", label: "IC PSCV · por 100", get: x => x.m.pscv.ic.t, fmt: v => fmt(v, 1)});
    c.push({key: "ic_r", label: "IC PSCV · × país", get: x => x.m.pscv.ic.r, fmt: v => v == null ? "—" : `${fmt(v, 2)}×`});
    c.push({key: "ic_base", label: "IC PSCV · base común", get: x => universo(x), fmt: v => fmt(v)});
    c.push({key: "icdm2_n", label: "IC con DM2 2026 · n", get: x => x.m.pscv.icdm2_base >= 5 ? x.m.pscv.icdm2_n : null, fmt: (v,x) => x.m.pscv.icdm2_base < 5 ? "<5" : fmt(v)});
    c.push({key: "icdm2_pct", label: "IC con DM2 2026 · %", get: x => x.m.pscv.icdm2?.t, fmt: v => fmt(v,1)});
    c.push({key: "icdm2_base", label: "IC con DM2 2026 · base IC", get: x => x.m.pscv.icdm2_base >= 5 ? x.m.pscv.icdm2_base : null, fmt: (v,x) => x.m.pscv.icdm2_base < 5 ? "<5" : fmt(v)});
    for (const [k, t] of Object.entries(nombresFactor)) {
      c.push({key: `${k}_n`, label: `${t} · n`, get: x => x.m.pscv.factores[k].n, fmt: (v, x) => nTexto(x.m.pscv.factores[k])});
      c.push({key: `${k}_pct`, label: `${t} · %`, get: x => x.m.pscv.factores[k].t, fmt: v => fmt(v, 1)});
      c.push({key: `${k}_r`, label: `${t} · × país`, get: x => x.m.pscv.factores[k].r, fmt: v => v == null ? "—" : `${fmt(v, 2)}×`});
    }
    c.push({key: "estab_ic", label: "Estab. que informan IC", get: x => x.m.pscv.establecimientos.informan, fmt: v => fmt(v)});
    c.push({key: "estab_total", label: "Estab. con PSCV", get: x => x.m.pscv.establecimientos.total, fmt: v => fmt(v)});
    if (marcas.length) for (const k of ["alta", "mediana", "baja"]) c.push({key: `h_${k}`, label: `Hospitales SNSS ${k}`, get: x => hospitalesDe(x).filter(h => h.complejidad === k).length, fmt: v => fmt(v)});
    return c;
  }
  function filasTabla() { return estado.region ? D.comunas.filter(c => c.region === estado.region) : D.regiones; }
  function ordenar(rows, cols) {
    const col = cols.find(c => c.key === estado.sort) || cols[0];
    return rows.slice().sort((a, b) => { const aa = col.get(a), bb = col.get(b); if (aa == null) return bb == null ? 0 : 1; if (bb == null) return -1; return (typeof aa === "string" ? aa.localeCompare(bb, "es") : aa - bb) * estado.dir; });
  }
  function pintarTabla() {
    const cols = columnas(), rows = ordenar(filasTabla(), cols), tabla = $("tabla");
    const head = tabla.tHead || tabla.createTHead(), body = tabla.tBodies[0] || tabla.createTBody();
    const tr = document.createElement("tr"), fragmento = document.createDocumentFragment();
    cols.forEach(col => {
      const th = node("th"); th.scope = "col";
      if (estado.sort === col.key) th.setAttribute("aria-sort", estado.dir === 1 ? "ascending" : "descending");
      const b = node("button", null, col.label); b.type = "button";
      if (estado.sort === col.key) b.append(node("span", "orden", estado.dir === 1 ? " ↑" : " ↓"));
      b.addEventListener("click", () => { estado.dir = estado.sort === col.key ? -estado.dir : (col.key === "nombre" ? 1 : -1); estado.sort = col.key; pintarTabla(); });
      th.append(b); tr.append(th);
    });
    for (const row of rows) {
      const tr = document.createElement("tr");
      if (row.id === estado.comuna) tr.className = "fila-activa";
      cols.forEach((col, i) => {
        const td = document.createElement("td"), val = col.fmt(col.get(row), row);
        if (i === 0) { const b = node("button", null, val); b.type = "button"; b.addEventListener("click", e => { guardarPuntoFicha(e); estado.region ? navegar(estado.region, row.id, {desdeFuera: true}) : navegar(row.id, null); $("mapa-panel").scrollIntoView({behavior: reducido.matches ? "auto" : "smooth", block: "start"}); }); td.append(b); }
        else td.textContent = val;
        tr.append(td);
      });
      fragmento.append(tr);
    }
    head.replaceChildren(tr); body.replaceChildren(fragmento);
    $("tabla-titulo").textContent = estado.region ? `Comunas de ${regiones.get(estado.region).nombre}` : "Regiones";
  }
  function csv() {
    const cols = columnas(), rows = ordenar(filasTabla(), cols);
    const esc = s => '"' + String(s ?? "").replaceAll('"', '""') + '"';
    const text = "﻿" + [cols.map(c => esc(c.label)).join(";"), ...rows.map(r => cols.map(c => esc(c.fmt(c.get(r), r))).join(";"))].join("\r\n");
    const url = URL.createObjectURL(new Blob([text], {type: "text/csv;charset=utf-8"}));
    const a = document.createElement("a"); a.href = url; a.download = `ic-${estado.region ? `comunas-${estado.region}` : "regiones"}.csv`; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  function llenarSelect(select, options, placeholder) { select.replaceChildren(); if (placeholder) select.add(new Option(placeholder, "")); for (const x of options) select.add(new Option(x.nombre, x.id)); }
  function comparar() {
    const a = comunas.get(Number($("comuna-a").value)), b = comunas.get(Number($("comuna-b").value));
    const box = $("comparacion"); box.replaceChildren();
    if (!a || !b) return;
    if (a.id === b.id) { box.append(node("p", "aviso", "Elige dos comunas distintas.")); return; }
    for (const item of [a, b]) { const card = node("article", "ficha"); card.append(ficha(item, {compacta: true})); box.append(card); }
  }

  // ---------- Cruces descriptivos regionales ----------
  const variablesCruce = {
    nt: ["NT-proBNP 2025 · por 100.000 personas de 15+", 0, ""],
    eco: ["Ecocardiogramas de adulto 2025 · por 100.000 personas de 15+", 0, ""],
    noamb: ["NT-proBNP no ambulatorio 2025 · %", 1, " %"],
    ic: ["IC en el PSCV, junio 2026 · por 100 personas informantes", 2, " por 100"],
    ic_oe: ["IC en el PSCV observada/esperada por edad y sexo, 2026 · ×", 2, "×"],
    icdm2: ["IC con diabetes tipo 2, junio 2026 · %", 1, " %"],
    egresos_I50: ["Razón de egresos I50 2025 · × país", 2, "×"],
    egresos_amplia: ["Razón de egresos amplia 2025 · × país", 2, "×"],
    defunciones_I50: ["Razón de defunciones I50 2023 · × país", 2, "×"],
    defunciones_amplia: ["Razón de defunciones amplia 2023 · × país", 2, "×"],
  };
  for (const [k, label] of Object.entries(nombresFactor)) variablesCruce[k] = [`${label} en el PSCV, junio 2026 · %`, 1, " %"];
  function textoCruce(k, v) { const meta = variablesCruce[k]; return Number.isFinite(v) ? fmt(v, meta[1]) + meta[2] : "—"; }
  function rangos(v) {
    const s = v.map((x, i) => [x, i]).sort((a, b) => a[0] - b[0]), r = [];
    for (let i = 0; i < s.length;) { let j = i + 1; while (j < s.length && s[j][0] === s[i][0]) j++;
      for (let k = i; k < j; k++) r[s[k][1]] = (i + j + 1) / 2; i = j; }
    return r;
  }
  function rhoSpearman(rows, x, y) {
    if (rows.length < 3) return null;
    const a = rangos(rows.map(r => r[x])), b = rangos(rows.map(r => r[y])), m = (rows.length + 1) / 2;
    const num = a.reduce((z, v, i) => z + (v - m) * (b[i] - m), 0);
    const da = a.reduce((z, v) => z + (v - m) ** 2, 0), db = b.reduce((z, v) => z + (v - m) ** 2, 0);
    return da && db ? num / Math.sqrt(da * db) : null;
  }
  function marcasRedondas(valores) {
    const min = Math.min(...valores), max = Math.max(...valores), amplitud = max - min || Math.abs(max) || 1;
    const base = 10 ** Math.floor(Math.log10(amplitud / 4));
    const opciones = [1, 2, 2.5, 5, 10].map(v => v * base);
    const paso = opciones.find(v => Math.ceil(max / v) - Math.floor(min / v) <= 6) || opciones.at(-1);
    const desde = Math.floor(min / paso) * paso, hasta = Math.ceil(max / paso) * paso;
    const n = Math.round((hasta - desde) / paso);
    return {desde, hasta: hasta === desde ? desde + paso : hasta, valores: Array.from({length: n + 1}, (_, i) => Number((desde + i * paso).toPrecision(12)))};
  }
  const nombresRegionCortos = {
    "Metropolitana de Santiago": "Metropolitana", "Libertador Gral. B. O'Higgins": "O'Higgins",
    "Aysén del General Carlos Ibañez del Campo": "Aysén", "Magallanes y de la Antártica Chilena": "Magallanes"
  };
  function pintarCruces() {
    if (!V2.cross?.length) return;
    const x = $("cruce-x").value, y = $("cruce-y").value;
    const excluye = x.startsWith("egresos_") || y.startsWith("egresos_");
    const validas = V2.cross.filter(r => Number.isFinite(r[x]) && Number.isFinite(r[y]));
    const pares = validas.filter(r => !excluye || !r.mask);
    const rho = rhoSpearman(pares, x, y);
    $("cruce-rho").textContent = `ρ de Spearman: ${rho == null ? "—" : fmt(rho, 2)}`;
    $("cruce-n").textContent = `n = ${pares.length} regiones${excluye ? "; se excluyen las cuatro con máscara DEIS en egresos 2025" : ""}.`;
    const plot = $("dispersion"); plot.replaceChildren(); plot.setAttribute("viewBox", "0 0 680 400");
    plot.setAttribute("aria-label", `Dispersión regional: ${variablesCruce[x][0]} frente a ${variablesCruce[y][0]}; ${pares.length} regiones`);
    const left = 76, right = 90, top = 28, bottom = 76, width = 680 - left - right, height = 400 - top - bottom;
    const ejeX = marcasRedondas(pares.map(r => r[x])), ejeY = marcasRedondas(pares.map(r => r[y]));
    const loX = ejeX.desde, hiX = ejeX.hasta, loY = ejeY.desde, hiY = ejeY.hasta;
    const dx = hiX - loX || 1, dy = hiY - loY || 1;
    const X = v => left + (v - loX) / dx * width, Y = v => top + height - (v - loY) / dy * height;
    for (const v of ejeX.valores) { const px=X(v); plot.append(svg("line",{x1:px,y1:top,x2:px,y2:top+height,class:"cruce-grid"})); const t=svg("text",{x:px,y:top+height+21,"text-anchor":"middle",class:"cruce-tick cruce-tick-x"});t.textContent=fmt(v,variablesCruce[x][1]);plot.append(t); }
    for (const v of ejeY.valores) { const py=Y(v); plot.append(svg("line",{x1:left,y1:py,x2:left+width,y2:py,class:"cruce-grid"})); const t=svg("text",{x:left-9,y:py+4,"text-anchor":"end",class:"cruce-tick cruce-tick-y"});t.textContent=fmt(v,variablesCruce[y][1]);plot.append(t); }
    const xl=svg("text",{x:left+width/2,y:390,"text-anchor":"middle",class:"cruce-axis"}); xl.textContent=variablesCruce[x][0]; plot.append(xl);
    const yl=svg("text",{x:17,y:top+height/2,transform:`rotate(-90 17 ${top+height/2})`,"text-anchor":"middle",class:"cruce-axis"}); yl.textContent=variablesCruce[y][0]; plot.append(yl);
    const etiquetas = [], puntos = pares.map(r => ({region:r.region,x:X(r[x]),y:Y(r[y])}));
    for (const r of pares) {
      const p=svg("circle",{cx:X(r[x]),cy:Y(r[y]),r:5.6,tabindex:0,role:"button",class:"cruce-punto","data-region":r.region,"aria-label":`${r.region}: ${textoCruce(x,r[x])} en eje X; ${textoCruce(y,r[y])} en eje Y`});
      const title=svg("title"); title.textContent=`${r.region}: X ${textoCruce(x,r[x])}; Y ${textoCruce(y,r[y])}`; p.append(title);
      const informar=()=>{$("cruce-foco").textContent=`${r.region}: ${variablesCruce[x][0]} = ${textoCruce(x,r[x])}; ${variablesCruce[y][0]} = ${textoCruce(y,r[y])}.`};
      p.addEventListener("focus",informar); p.addEventListener("pointerenter",informar); p.addEventListener("click",informar); plot.append(p);
    }
    const distanciaCaja = (b, p) => Math.hypot(Math.max(b.x-p.x,0,p.x-b.x-b.w),Math.max(b.y-p.y,0,p.y-b.y-b.h));
    const chocan = (a,b,margen=3) => a.x < b.x+b.w+margen && a.x+a.w+margen > b.x && a.y < b.y+b.h+margen && a.y+a.h+margen > b.y;
    for (const r of pares) {
      const nombre = nombresRegionCortos[r.region] || r.region;
      const px=X(r[x]), py=Y(r[y]);
      const etiqueta=svg("text",{x:0,y:0,class:"cruce-region","data-region":r.region});etiqueta.textContent=nombre;plot.append(etiqueta);
      const medida=etiqueta.getBBox(), ancho=medida.width, alto=medida.height;
      const candidatos = separacion => [
        {x:px+separacion,y:py-alto/2}, {x:px-separacion-ancho,y:py-alto/2},
        {x:px-ancho/2,y:py-separacion-alto}, {x:px-ancho/2,y:py+separacion},
        {x:px+separacion/1.3,y:py-separacion/1.3-alto}, {x:px-separacion/1.3-ancho,y:py-separacion/1.3-alto},
        {x:px+separacion/1.3,y:py+separacion/1.3}, {x:px-separacion/1.3-ancho,y:py+separacion/1.3}
      ].map(b=>({...b,w:ancho,h:alto}));
      const sirve = (b,guia) => b.x>=left-8 && b.x+b.w<=680-4 && b.y>=3 && b.y+b.h<=top+height+8
        && etiquetas.every(a=>!chocan(a,b)) && puntos.every(a=>a.region===r.region || distanciaCaja(b,a)>=8)
        && (guia || puntos.every(a=>a.region===r.region || distanciaCaja(b,{x:px,y:py})<=distanciaCaja(b,a)));
      let elegido=null, guia=false;
      for (const distancia of [9,18,30,42]) {
        const necesitaGuia=distancia>13.6;
        elegido=candidatos(distancia).find(b=>sirve(b,necesitaGuia));
        if (elegido) { guia=necesitaGuia; break; }
      }
      if (!elegido) { etiqueta.remove(); continue; }
      etiquetas.push(elegido);
      etiqueta.setAttribute("x",elegido.x-medida.x);etiqueta.setAttribute("y",elegido.y-medida.y);
      if (guia) {
        const ex=Math.max(elegido.x,Math.min(px,elegido.x+elegido.w)), ey=Math.max(elegido.y,Math.min(py,elegido.y+elegido.h));
        const linea=svg("line",{x1:px,y1:py,x2:ex,y2:ey,stroke:"#9cafba","stroke-width":1,"pointer-events":"none",class:"cruce-guia","data-region":r.region});
        plot.insertBefore(linea,etiqueta);
      }
    }
    const table=$("tabla-cruces"), head=table.tHead || table.createTHead(), body=table.tBodies[0] || table.createTBody(); head.replaceChildren(); body.replaceChildren();
    const hr=head.insertRow(); for(const label of ["Región",variablesCruce[x][0],variablesCruce[y][0],"Uso en ρ"]){const th=node("th",null,label);th.scope="col";hr.append(th)}
    for(const r of V2.cross){const tr=body.insertRow(); for(const value of [r.region+(r.mask?"*":""),textoCruce(x,r[x]),textoCruce(y,r[y]),excluye&&r.mask?"Excluida por máscara DEIS":"Incluida"]){tr.insertCell().textContent=value}}
  }
  // v4 (09-12-2026): sección «Cruzar variables» retirada del sitio; pintarCruces() queda sin llamar.

  // ---------- Orquestación ----------
  function sincronizarControles() {
    const ps = esPscv();
    $("grupo-definicion").hidden = ps; $("grupo-periodo").hidden = ps; $("grupo-corte").hidden = !ps;
    $("grupo-factor").hidden = estado.capa !== "factores";
    $("grupo-ic-variable").hidden = estado.capa !== "ic";
    $("region-menu").value = estado.region ?? "";
    $("capa").value = estado.capa; $("factor").value = estado.factor; $("ic-variable").value = estado.icVariable; $("definicion").value = estado.definicion; $("periodo").value = estado.periodo;
    $("ver-hospitales").checked = estado.hospitales; $("ver-relieve").checked = estado.relieve;
    $("control-relieve").hidden = !REL; $("control-hospitales").hidden = !marcas.length;
  }
  function pintarRuta() {
    const r = $("ruta"); r.replaceChildren();
    const items = [{t: "Chile", f: () => navegar(null, null)}];
    if (estado.region) items.push({t: regiones.get(estado.region).nombre, f: () => navegar(estado.region, null)});
    if (estado.comuna) items.push({t: comunas.get(estado.comuna).nombre, f: () => navegar(estado.region, estado.comuna)});
    items.forEach((x, i) => {
      if (i) r.append(node("span", "separador", "›"));
      const b = node("button", null, x.t); b.type = "button";
      if (i === items.length - 1) b.setAttribute("aria-current", "page");
      b.addEventListener("click", x.f); r.append(b);
    });
  }
  function pintarTextos() {
    $("mapa-titulo").textContent = estado.region ? nombre(regiones.get(estado.region)) : "Chile";
    $("mapa-subtitulo").textContent = capaTitulo();
    $("unidad-mapa").textContent = capaUnidad();
    $("mapa-ayuda").textContent = estado.region
      ? "Clic en una comuna para ver su ficha · rueda o pellizco para acercar · arrastra para mover · Esc vuelve"
      : "Clic en una región para abrirla · rueda o pellizco para acercar · arrastra para mover";
  }
  function pintarFicha() {
    const f = $("ficha"), esqueleto = f.querySelector(".esqueleto");
    f.replaceChildren(ficha(entidadSeleccionada()));
    if (estado.establecimiento) { const h = hospitales.find(x=>x.id===estado.establecimiento); if(h) f.prepend(fichaEstablecimiento(h)); }
    if (esqueleto) f.append(esqueleto);
    for (const contenido of f.querySelectorAll(".ficha-contenido")) {
      const caja = contenido.getBoundingClientRect();
      const x = puntoFicha && window.innerWidth >= 760 ? Math.max(0, Math.min(caja.width, puntoFicha.x - caja.left)) : caja.width / 2;
      const y = puntoFicha && window.innerWidth >= 760 ? Math.max(0, Math.min(caja.height, puntoFicha.y - caja.top)) : 0;
      contenido.style.setProperty("--origen-x", `${x}px`);
      contenido.style.setProperty("--origen-y", `${y}px`);
    }
    puntoFicha = null;
    if (!reducido.matches && !primeraFicha) { f.classList.remove("ficha-entra"); void f.offsetWidth; f.classList.add("ficha-entra"); }
    primeraFicha = false;
  }
  function pintarDatos({tabla = true} = {}) {
    sincronizarControles(); pintarTextos(); pintarLeyenda(); recolorear(); pintarFicha();
    if (tabla) { pintarTabla(); comparar(); }
  }

  function navegar(region, comuna, {desdeFuera = false} = {}) {
    const cambiaNivel = region !== estado.region;
    estado.establecimiento = null;
    estado.region = region; estado.comuna = comuna;
    if (cambiaNivel) { estado.sort = "nombre"; estado.dir = 1; }
    pintarRuta();
    if (cambiaNivel) {
      ocultarTooltip(); resalte.removeAttribute("d");
      construirNivel();
      encuadrar(region ? formas.region.get(region)?.b ?? bboxPais : bboxPais, 300);
    }
    // Comuna elegida desde la tabla, el comparador o un hospital: si es chica en pantalla, se acerca.
    if (comuna && (desdeFuera || cambiaNivel) && formas.comuna.has(comuna)) {
      const b = formas.comuna.get(comuna).b, [W, H] = tam();
      const destK = cambiaNivel ? encuadre(formas.region.get(region).b).k : cam.k;
      if ((b.x1 - b.x0) / destK < W * 0.06 && (b.y1 - b.y0) / destK < H * 0.06) {
        const cx = (b.x0 + b.x1) / 2, cy = (b.y0 + b.y1) / 2, k = Math.max((b.x1 - b.x0) / W, (b.y1 - b.y0) / H) * 6;
        cam.ajustada = false; volar({cx, cy, k}, 300);
      }
    }
    pintarDatos();
  }

  llenarSelect($("region-menu"), D.regiones, "Chile");
  const selectorComunas = D.comunas.slice().sort((a, b) => a.nombre.localeCompare(b.nombre, "es")).map(c => ({id: c.id, nombre: `${c.nombre} · ${regiones.get(c.region).nombre}`}));
  llenarSelect($("comuna-a"), selectorComunas, "Seleccionar"); llenarSelect($("comuna-b"), selectorComunas, "Seleccionar");
  $("capa").addEventListener("change", e => { estado.capa = e.target.value; pintarDatos({tabla: false}); });
  $("factor").addEventListener("change", e => { estado.factor = e.target.value; pintarDatos({tabla: false}); });
  $("ic-variable").addEventListener("change", e => { estado.icVariable = e.target.value; pintarDatos({tabla: false}); });
  $("filtro-complejidad").addEventListener("change", e => { estado.complejidad = e.target.value; actualizarHospitales(); });
  $("filtro-examen").addEventListener("change", e => { estado.examen = e.target.value; actualizarHospitales(); });
  $("definicion").addEventListener("change", e => { estado.definicion = e.target.value; pintarDatos({tabla: false}); });
  $("periodo").addEventListener("change", e => { estado.periodo = e.target.value; pintarDatos(); });
  $("ver-hospitales").addEventListener("change", e => { estado.hospitales = e.target.checked; actualizarHospitales(); pintarLeyenda(); });
  $("ver-relieve").addEventListener("change", e => { estado.relieve = e.target.checked; actualizarRelieve(); });
  for (const id of ["ver-hospitales", "ver-relieve"]) $(id).addEventListener("change", e => {
    const label = e.target.closest(".interruptor");
    label.classList.remove("cambio"); void label.offsetWidth;
    if (!reducido.matches) { label.classList.add("cambio"); setTimeout(() => label.classList.remove("cambio"), 320); }
  });
  $("region-menu").addEventListener("change", e => navegar(e.target.value ? Number(e.target.value) : null, null));
  $("comuna-a").addEventListener("change", comparar); $("comuna-b").addEventListener("change", comparar);
  $("csv").addEventListener("click", csv);
  document.addEventListener("keydown", e => {
    if (e.key !== "Escape" || e.target.closest("select, input, textarea")) return;
    if (estado.comuna) navegar(estado.region, null); else if (estado.region) navegar(null, null);
  });

  construirNivel();
  Object.assign(cam, limitar(encuadre(bboxPais)));
  aplicarCam();
  pintarRuta(); pintarDatos();
  window.sitioCargaLista?.();
})();

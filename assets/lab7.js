// Laboratório do capítulo 7. Cada experimento está num bloco independente.
const el = (id) => document.getElementById(id);
const escolhe = (atr, valor) => document.querySelectorAll(`[data-${atr}]`).forEach((b) => b.setAttribute('aria-pressed', b.dataset[atr] === String(valor)));
const liga = (atr, f) => document.querySelectorAll(`[data-${atr}]`).forEach((b) => b.addEventListener('click', () => f(b.dataset[atr])));
const virgula = (x, casas) => x.toFixed(casas).replace('.', ',').replace('-', '−');
const NOITE = '#1b2a4a', MAR = '#1f7a8c', CORAL = '#c8553d', AMBAR = '#d19a00', CINZA = '#566072';
const texto = (x, y, t, o = '') => `<text x="${x}" y="${y}" font-size="16" fill="${NOITE}" ${o}>${t}</text>`;

{ // 1. Ressonância: f = 42,58 MHz por tesla; a largura da resposta foi aumentada
  let ima = '1.5'; const achadas = {};
  const nome = (v) => `${v.replace('.', ',')} tesla${+v >= 2 ? 's' : ''}`;
  const desenha = (mexeu) => {
    const f = +el('radio').value, certa = 42.58 * ima, r = 1 / (1 + ((f - certa) / 1.6) ** 2), a = (90 - 90 * r) * Math.PI / 180;
    el('radio-v').textContent = `${virgula(f, 1)} MHz`;
    let s = `<rect x="20" y="15" width="270" height="180" fill="#d5ecf3"/><path d="M42 185V32M34 46l8-14 8 14" fill="none" stroke="${MAR}" stroke-width="${2 + 2 * ima}"/>`;
    for (let i = 0; i < 15; i++) { const x = 88 + (i % 5) * 44, y = 50 + Math.floor(i / 5) * 55, dx = 19 * Math.cos(a), dy = -19 * Math.sin(a), b = Math.atan2(dy, dx); s += `<path d="M${x - dx} ${y - dy}L${x + dx} ${y + dy}M${x + dx - 9 * Math.cos(b - .5)} ${y + dy - 9 * Math.sin(b - .5)}L${x + dx} ${y + dy}L${x + dx - 9 * Math.cos(b + .5)} ${y + dy - 9 * Math.sin(b + .5)}" fill="none" stroke="${NOITE}" stroke-width="3"/>`; }
    let c = ''; for (let i = 0; i <= 280; i++) c += `${i ? 'L' : 'M'}${330 + i} ${105 - 80 * r * Math.exp(-i / 110) * Math.sin(i / 3.4)}`;
    s += `<path d="M330 105H610" stroke="#b9c3d1" stroke-width="2"/><path d="${c}" fill="none" stroke="${CORAL}" stroke-width="3"/>` + texto(155, 220, 'prótons', 'text-anchor="middle"') + texto(470, 220, 'sinal devolvido', 'text-anchor="middle"');
    el('protons').innerHTML = s;
    const achou = Math.abs(f - certa) <= .8; if (achou && mexeu) achadas[ima] = f;
    const lista = Object.keys(achadas).sort((x, y) => x - y);
    el('nota-v').textContent = achou && mexeu ? `Achou! Com ${nome(ima)}, a nota fica perto de ${virgula(certa, 0)} MHz. ` + (lista.length === 3 ? 'Compare as três: a nota sobe na mesma proporção do ímã.' : lista.length === 2 ? 'Já são duas. Consegue prever a terceira sem procurar?' : 'Troque de ímã e procure de novo.') : r > .05 ? 'Os prótons começaram a responder. Está perto.' : 'Silêncio. Os prótons ignoram essa frequência.';
    escolhe('ima', ima);
  };
  liga('ima', (v) => { ima = v; desenha(false); }); el('radio').addEventListener('input', () => desenha(true)); desenha(false);
}

{ // 2. Retroprojeção filtrada, com direções distribuídas pelo ângulo áureo
  const N = 110, FORMAS = ['concha', 'pimentao', 'chave', 'coracao'], NOMES = { concha: 'uma concha', pimentao: 'um pimentão', chave: 'uma chave', coracao: 'um coração' };
  const tela = el('imagem'), g = tela.getContext('2d');
  let forma, objeto, soma, sombra, n, revelado;
  const pinta = (nome, giro) => {
    const c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d', { willReadFrequently: true });
    x.fillStyle = '#000'; x.fillRect(0, 0, N, N); x.translate(N / 2, N / 2); x.rotate(giro); x.scale(N / 100, N / 100); x.fillStyle = '#fff'; x.strokeStyle = '#fff'; x.lineCap = 'round';
    if (nome === 'concha') { x.beginPath(); x.moveTo(0, 32); x.lineTo(-36, -4); for (let i = 0; i < 6; i++) { const a = Math.PI * (1 + (i + .5) / 6), b = Math.PI * (1 + (i + 1) / 6); x.quadraticCurveTo(44 * Math.cos(a), 44 * Math.sin(a) - 4, 34 * Math.cos(b), 34 * Math.sin(b) - 4); } x.closePath(); x.fill(); x.strokeStyle = '#000'; x.lineWidth = 3; for (let i = 1; i < 6; i++) { const a = Math.PI * (1 + i / 6); x.beginPath(); x.moveTo(0, 26); x.lineTo(31 * Math.cos(a), 31 * Math.sin(a) - 4); x.stroke(); } }
    if (nome === 'pimentao') { for (const [r, cor] of [[1, '#fff'], [.74, '#000']]) { x.fillStyle = cor; for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; x.beginPath(); x.arc(17 * Math.cos(a), 17 * Math.sin(a), 22 * r, 0, 7); x.fill(); } } x.lineWidth = 4; for (let i = 0; i < 4; i++) { const a = (i + .5) * Math.PI / 2; x.beginPath(); x.moveTo(0, 0); x.lineTo(24 * Math.cos(a), 24 * Math.sin(a)); x.stroke(); } x.fillStyle = '#fff'; x.beginPath(); x.arc(0, 0, 7, 0, 7); x.fill(); }
    if (nome === 'chave') { x.lineWidth = 9; x.beginPath(); x.arc(-22, 0, 13, 0, 7); x.stroke(); x.beginPath(); x.moveTo(-9, 0); x.lineTo(38, 0); x.moveTo(26, 0); x.lineTo(26, 13); x.moveTo(37, 0); x.lineTo(37, 15); x.stroke(); }
    if (nome === 'coracao') { x.beginPath(); x.moveTo(0, 34); x.bezierCurveTo(-56, -4, -28, -44, 0, -18); x.bezierCurveTo(28, -44, 56, -4, 0, 34); x.fill(); }
    const d = x.getImageData(0, 0, N, N).data; return Float32Array.from({ length: N * N }, (_, i) => d[i * 4] / 255);
  };
  const M = 2 * N, mede = () => {
    const a = n * Math.PI * .618034, co = Math.cos(a), se = Math.sin(a), p = new Float32Array(M), q = new Float32Array(M), meio = (N - 1) / 2;
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const v = objeto[j * N + i]; if (v) { const t = (i - meio) * co + (j - meio) * se + N, k = Math.floor(t), w = t - k; p[k] += v * (1 - w); p[k + 1] += v * w; } }
    for (let i = 0; i < M; i++) { let s = p[i] / 4; for (let k = 1; k < M; k += 2) s -= ((p[i - k] || 0) + (p[i + k] || 0)) / (Math.PI * k) ** 2; q[i] = s; }
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const t = (i - meio) * co + (j - meio) * se + N, k = Math.floor(t), w = t - k; soma[j * N + i] += q[k] * (1 - w) + q[k + 1] * w; }
    sombra = p; n++;
  };
  const desenha = () => {
    g.fillStyle = '#fff'; g.fillRect(0, 0, 640, 330); g.fillStyle = NOITE; g.fillRect(330, 0, 290, 290);
    if (n) {
      const max = Math.max(...sombra); g.fillStyle = CORAL; for (let i = 0; i < N; i++) { const h = 230 * sombra[i + N / 2 + 0] / max; g.fillRect(20 + i * 2.5, 290 - h, 2.6, h); }
      const c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d'), im = x.createImageData(N, N), esc = Math.PI / n;
      // com poucas direções, a escala acompanha o maior valor, para que os riscos apareçam
      let topo = 1; if (n < 8) { topo = 1e-6; for (const v of soma) topo = Math.max(topo, v * esc); }
      for (let i = 0; i < N * N; i++) { const v = Math.max(0, Math.min(1, soma[i] * esc / topo)); im.data.set([27 + 228 * v, 42 + 213 * v, 74 + 181 * v, 255], i * 4); }
      x.putImageData(im, 0, 0); g.imageSmoothingEnabled = true; g.drawImage(c, 330, 0, 290, 290);
    }
    g.fillStyle = CINZA; g.fillRect(20, 290, 275, 2); g.fillStyle = NOITE; g.font = '17px Sans, Arial, sans-serif'; g.textAlign = 'center'; g.fillText(n ? 'última sombra' : 'nenhuma sombra ainda', 157, 318); g.fillText('imagem montada', 475, 318);
  };
  const estado = () => (n === 0 ? 'A máquina está pronta. Meça a primeira direção.' : `${n} ${n === 1 ? 'direção medida' : 'direções medidas'}. ` + (n < 4 ? 'Por enquanto, só riscos. Quer arriscar?' : n < 20 ? 'Alguma forma começa a aparecer.' : 'A forma está bem mais clara. Qual é o seu palpite?'));
  const novo = () => { const antes = forma; do forma = FORMAS[Math.floor(Math.random() * 4)]; while (forma === antes); objeto = pinta(forma, (Math.random() - .5) * 1.2); soma = new Float32Array(N * N); n = 0; revelado = false; escolhe('objeto', null); desenha(); el('imagem-v').textContent = estado(); };
  liga('medir', (v) => { for (let i = 0; i < +v && n < 180; i++) mede(); desenha(); el('imagem-v').textContent = n >= 180 ? '180 direções medidas. Mais do que isso quase não melhora a imagem.' : estado(); });
  liga('objeto', (v) => { escolhe('objeto', v); el('imagem-v').textContent = !n ? 'Sem nenhuma medida, é só chute. Meça uma direção primeiro.' : v === forma ? `Isso mesmo, é ${NOMES[forma]}. Você precisou de ${n} ${n === 1 ? 'direção' : 'direções'}. ${n > 12 ? 'Consegue com menos na próxima?' : 'Olho de radiologista!'}` : 'Não é. Meça mais direções e olhe de novo.'; });
  el('outro-objeto').addEventListener('click', novo); novo();
}

{ // 3. PET: dois terços dos pares vêm do foco, um terço do resto do corpo
  const X = 320, Y = 220, R = 190, A = 145, B = 115, CM = 40 / (2 * A); let foco, linhas, palpite, conferido;
  const novo = () => { const a = Math.random() * 6.283, r = .3 + .45 * Math.random(); foco = [X + A * r * Math.cos(a), Y + B * r * Math.sin(a)]; linhas = []; palpite = null; conferido = false; desenha(); el('anel-v').textContent = 'O açúcar já se espalhou pelo corpo. Espere o primeiro par de fótons.'; };
  const par = () => {
    let p = foco; if (Math.random() < 1 / 3) { const a = Math.random() * 6.283, r = Math.sqrt(Math.random()); p = [X + A * r * Math.cos(a), Y + B * r * Math.sin(a)]; } else p = [foco[0] + (Math.random() - .5) * 12, foco[1] + (Math.random() - .5) * 12];
    const t = Math.random() * Math.PI, c = Math.cos(t), s = Math.sin(t), b = (p[0] - X) * c + (p[1] - Y) * s, d = Math.sqrt(b * b - ((p[0] - X) ** 2 + (p[1] - Y) ** 2 - R * R));
    linhas.push([p[0] + c * (d - b), p[1] + s * (d - b), p[0] - c * (d + b), p[1] - s * (d + b)]);
  };
  const desenha = () => {
    const fino = linhas.length > 60; let s = `<circle cx="${X}" cy="${Y}" r="${R + 13}" fill="none" stroke="#9fb2c6" stroke-width="22" stroke-dasharray="${2 * Math.PI * (R + 13) / 48 - 4} 4"/><ellipse cx="${X}" cy="${Y}" rx="${A}" ry="${B}" fill="#d5ecf3" stroke="${MAR}" stroke-width="2"/>`;
    linhas.forEach((l, i) => { const ult = i === linhas.length - 1; s += `<path d="M${l.map((v) => v.toFixed(1)).join(' ').replace(/^(\S+ \S+) /, '$1L')}" stroke="${ult ? CORAL : NOITE}" stroke-width="${ult ? 3 : 1.5}" opacity="${ult ? 1 : fino ? .22 : .45}"/>`; if (ult) s += `<circle cx="${l[0]}" cy="${l[1]}" r="9" fill="${CORAL}"/><circle cx="${l[2]}" cy="${l[3]}" r="9" fill="${CORAL}"/>`; });
    if (conferido) s += `<circle cx="${foco[0]}" cy="${foco[1]}" r="15" fill="none" stroke="${CORAL}" stroke-width="5"/>`;
    if (palpite) s += `<path d="M${palpite[0] - 13} ${palpite[1]}h26M${palpite[0]} ${palpite[1] - 13}v26" stroke="#fff" stroke-width="9"/><path d="M${palpite[0] - 12} ${palpite[1]}h24M${palpite[0]} ${palpite[1] - 12}v24" stroke="${NOITE}" stroke-width="4"/>`;
    el('anel').innerHTML = s;
  };
  const marca = (x, y) => { palpite = [Math.max(X - A, Math.min(X + A, x)), Math.max(Y - B, Math.min(Y + B, y))]; conferido = false; desenha(); el('anel-v').textContent = 'Palpite marcado. Confira ou espere mais pares.'; };
  el('anel').addEventListener('click', (e) => { const r = el('anel').getBoundingClientRect(); marca((e.clientX - r.left) * 640 / r.width, (e.clientY - r.top) * 440 / r.height); });
  el('anel').addEventListener('keydown', (e) => { const d = { ArrowLeft: [-8, 0], ArrowRight: [8, 0], ArrowUp: [0, -8], ArrowDown: [0, 8] }[e.key]; if (d) { e.preventDefault(); const p = palpite || [X, Y]; marca(p[0] + d[0], p[1] + d[1]); } });
  liga('pares', (v) => { for (let i = 0; i < +v && linhas.length < 300; i++) par(); conferido = false; desenha(); const n = linhas.length; el('anel-v').textContent = n === 1 ? 'Um par. O pósitron estava em algum ponto dessa linha. Em qual?' : `${n} pares registrados. ${n < 10 ? 'Procure os cruzamentos, mas desconfie: nem toda linha vem do tumor.' : 'O cruzamento verdadeiro começa a se destacar.'}`; });
  el('conferir').addEventListener('click', () => { if (!palpite) { el('anel-v').textContent = 'Toque primeiro no lugar em que você acha que está o tumor.'; return; } conferido = true; desenha(); const d = Math.hypot(palpite[0] - foco[0], palpite[1] - foco[1]) * CM, n = linhas.length; el('anel-v').textContent = `Com ${n} ${n === 1 ? 'par' : 'pares'}, você errou por ${virgula(d, 1)} cm. ` + (d < 1.2 ? (n < 6 ? 'Que sorte! Será que se repete em outro paciente?' : 'É precisão de hospital.') : n < 20 ? 'Com poucas linhas, é fácil se enganar. Peça outro paciente e espere mais pares.' : 'O círculo mostra o lugar certo. Tente outro paciente.'); });
  el('outro-paciente').addEventListener('click', novo); novo();
}

{ // 4. Relatividade: gravidade GM/c² (1/R − 1/r) e velocidade GM/(2 r c²), em microssegundos por dia
  const GM = 3.986e14, C = 2.998e8, T = 6.371e6, DIA = 86400e6, TOPO = 36000; let modo = 'torre';
  const altura = () => { const h = TOPO * (+el('altitude').value / 1000) ** 2; return h < 1000 ? Math.round(h) : Math.round(h / 10) * 10; };
  const desenha = () => {
    const h = altura(), r = T + h * 1000, grav = GM / C ** 2 * (1 / T - 1 / r) * DIA, vel = modo === 'orbita' ? -GM / (2 * r * C ** 2) * DIA : 0, tot = grav + vel, km = Math.abs(tot) * 1e-6 * C / 1000;
    el('altitude-v').textContent = `${h.toLocaleString('pt-BR')} km`;
    const X0 = 330, E = 4.2, barra = (y, v, cor, nome) => `<rect x="${v < 0 ? X0 + v * E : X0}" y="${y}" width="${Math.abs(v) * E}" height="36" fill="${cor}"/>` + texto(10, y + 24, nome) + texto(v < 0 ? X0 + 10 : X0 + v * E + 10, y + 24, `${v > 0 ? '+' : ''}${virgula(Math.abs(v) < .05 ? 0 : v, 1)}`, 'font-weight="700"');
    el('efeitos').innerHTML = texto(X0 - 14, 22, 'atrasa', 'text-anchor="end"') + texto(X0 + 14, 22, 'adianta') + barra(40, grav, AMBAR, 'altura') + barra(92, vel, MAR, 'velocidade') + barra(158, tot, CORAL, 'resultado') + `<path d="M${X0} 8V205" stroke="${NOITE}" stroke-width="2"/>` + texto(X0, 235, 'milionésimos de segundo por dia', 'text-anchor="middle"');
    const empate = modo === 'orbita' && Math.abs(tot) < .35;
    el('efeitos-v').textContent = empate ? `Achou! Perto de 3.200 quilômetros, os dois efeitos se cancelam. Um relógio ali anda no ritmo dos que ficaram no chão.` : modo === 'torre' ? (h === 0 ? 'No chão, nenhuma diferença. Suba.' : `O relógio parado lá em cima adianta ${virgula(tot, tot < 1 ? 2 : 1)} milionésimos de segundo por dia. Agora ponha-o em órbita.`) : `${h === 0 ? 'Uma órbita rente ao chão, se não houvesse ar. ' : ''}${tot < 0 ? 'A velocidade ganha: o relógio atrasa.' : 'A altura ganha: o relógio adianta.'} Sem correção, o mapa erraria por ${km >= 1 ? `cerca de ${virgula(km, km < 10 ? 1 : 0)} km` : `cerca de ${Math.round(km * 1000)} metros`} em um dia.`;
    escolhe('modo', modo); escolhe('alto', h);
  };
  liga('modo', (v) => { modo = v; desenha(); }); liga('alto', (v) => { el('altitude').value = Math.round(1000 * Math.sqrt(v / TOPO)); desenha(); }); el('altitude').addEventListener('input', desenha); desenha();
}

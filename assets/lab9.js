// Laboratório do capítulo 9. Cada experimento está num bloco independente.
const el = (id) => document.getElementById(id);
const escolhe = (atr, valor) => document.querySelectorAll(`[data-${atr}]`).forEach((b) => b.setAttribute('aria-pressed', b.dataset[atr] === String(valor)));
const liga = (atr, f) => document.querySelectorAll(`[data-${atr}]`).forEach((b) => b.addEventListener('click', () => f(b.dataset[atr])));
const virgula = (x, casas) => x.toFixed(casas).replace('.', ',').replace('-', '−');
const NOITE = '#1b2a4a', MAR = '#1f7a8c', CORAL = '#c8553d', CINZA = '#566072', CLARO = '#b9d6de';
const texto = (x, y, t, o = '') => `<text x="${x}" y="${y}" font-size="16" fill="${NOITE}" ${o}>${t}</text>`;
const MEIO = 'text-anchor="middle"';

{ // 1. Moeda (somam-se chances) e qubit (somam-se ondas, porta de Hadamard)
  let objeto = 'moeda', vezes = 1, conta = null; const vistos = new Set();
  const nomes = () => (objeto === 'moeda' ? ['cara', 'coroa'] : ['0', '1']);
  const desenha = () => {
    let s = ''; nomes().forEach((n, i) => { const y = 24 + i * 78, v = conta ? conta[i] : 0; s += texto(80, y + 32, n, 'text-anchor="end" font-weight="700"') + `<rect x="100" y="${y}" width="440" height="50" fill="#e8f1f3"/><rect x="100" y="${y}" width="${4.4 * v}" height="50" fill="${i ? CORAL : MAR}"/>` + (conta ? texto(552, y + 32, v) : ''); });
    el('moeda-g').innerHTML = s + texto(100, 200, conta ? 'vezes, em 100 repetições' : 'ainda sem resultados');
  };
  const limpa = () => { conta = null; escolhe('objeto', objeto); escolhe('vezes', vezes); desenha(); el('moeda-v').textContent = `${objeto === 'moeda' ? 'Moeda' : 'Qubit'}, ${vezes} ${vezes > 1 ? 'jogadas' : 'jogada'} antes de olhar. O que você espera?`; };
  liga('objeto', (v) => { objeto = v; limpa(); }); liga('vezes', (v) => { vezes = +v; limpa(); });
  el('jogar').addEventListener('click', () => {
    const zero = objeto === 'qubit' && vezes === 2 ? 1 : .5; let n = 0; for (let i = 0; i < 100; i++) n += Math.random() < zero;
    conta = [n, 100 - n]; vistos.add(objeto + vezes); desenha();
    el('moeda-v').textContent = objeto === 'moeda' ? 'Metade e metade, com a variação da sorte. Jogar mais vezes não arruma o que já foi embaralhado.' : vezes === 2 ? 'Sempre 0. A segunda jogada desfez a primeira. Agora faça o mesmo com a moeda.' : vezes === 1 ? 'Metade e metade. Até aqui, o qubit parece uma moeda.' + (vistos.has('qubit2') ? '' : ' Tente duas jogadas.') : 'Metade e metade outra vez: duas jogadas se desfazem, e sobra uma.';
  });
  limpa();
}

{ // 2. Bancada de dois qubits. Estado: amplitudes reais de 00, 01, 10 e 11 (A é o primeiro)
  // Para acrescentar um desafio, inclua uma linha: [enunciado, teste(p, circuito, a), comentário]. p = chances; a = amplitudes.
  const perto = (x, y) => Math.abs(x - y) < 1e-6;
  const DESAFIOS = [
    ['Faça o A dar sempre 1, e o B sempre 0.', (p) => perto(p[2], 1), 'Uma porta X basta. É o que um computador comum também faz.'],
    ['Faça os quatro resultados terem a mesma chance.', (p) => p.every((x) => perto(x, .25)), 'Cada qubit está numa superposição, e não há ligação entre eles.'],
    ['Faça o A dar sempre 1 sem usar nenhuma porta X.', (p, c) => perto(p[2] + p[3], 1) && !c.some((g) => g[0] === 'X'), 'H, Z e H: a Z sozinha parecia não fazer nada, mas mudou a interferência.'],
    ['Emaranhe: só podem sair 00 e 11, metade das vezes cada um.', (p) => perto(p[0], .5) && perto(p[3], .5), 'Repare que as setas sumiram. Sozinho, nenhum dos dois tem estado definido.'],
    ['Agora só podem sair 01 e 10, metade das vezes cada um.', (p) => perto(p[1], .5) && perto(p[2], .5), 'Também é emaranhado: aqui os dois discordam sempre.'],
  ];
  const R = Math.SQRT1_2, NOME = { XA: 'X em A', HA: 'H em A', ZA: 'Z em A', XB: 'X em B', HB: 'H em B', ZB: 'Z em B', CX: 'CNOT' };
  let circ = [], a, feitos = new Set(), medidas = null;
  const aplica = (g, v) => {
    if (g === 'CX') return [v[0], v[1], v[3], v[2]];
    const pares = g[1] === 'A' ? [[0, 2], [1, 3]] : [[0, 1], [2, 3]], n = v.slice();
    pares.forEach(([i, j]) => { const x = v[i], y = v[j]; [n[i], n[j]] = g[0] === 'X' ? [y, x] : g[0] === 'Z' ? [x, -y] : [R * (x + y), R * (x - y)]; }); return n;
  };
  const globo = (cx, nome, x, z) => {
    const cy = 150, r = 82, t = Math.hypot(x, z); let s = texto(cx, 34, `Qubit ${nome}`, `${MEIO} font-weight="700"`) + `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#e8f1f3" stroke="${NOITE}" stroke-width="2"/><ellipse cx="${cx}" cy="${cy}" rx="${r}" ry="22" fill="none" stroke="${MAR}"/>` + texto(cx, cy - r - 7, '0', MEIO) + texto(cx, cy + r + 20, '1', MEIO);
    if (t > .01) { const X = cx + r * x, Y = cy - r * z, u = Math.atan2(Y - cy, X - cx), q = (d) => `${X - 15 * Math.cos(u + d)} ${Y - 15 * Math.sin(u + d)}`; s += `<path d="M${cx} ${cy}L${X} ${Y}M${q(.45)}L${X} ${Y}L${q(-.45)}" fill="none" stroke="${CORAL}" stroke-width="5"/>`; } else s += texto(cx, cy + 6, 'sem seta', `${MEIO} style="fill:${CORAL}"`);
    return s;
  };
  const desenha = () => {
    a = circ.reduce((v, g) => aplica(g, v), [1, 0, 0, 0]); const p = a.map((x) => x * x);
    let s = globo(100, 'A', 2 * (a[0] * a[2] + a[1] * a[3]), p[0] + p[1] - p[2] - p[3]) + globo(300, 'B', 2 * (a[0] * a[1] + a[2] * a[3]), p[0] + p[2] - p[1] - p[3]);
    ['00', '01', '10', '11'].forEach((n, i) => { const x = 420 + i * 55, v = medidas ? medidas[i] / 100 : p[i], h = 190 * v; s += `<rect x="${x}" y="${250 - h}" width="42" height="${h}" fill="${medidas ? CORAL : MAR}"/>` + texto(x + 21, 242 - h, medidas ? medidas[i] : `${Math.round(v * 100)}%`, `${MEIO} style="font-size:15px"`) + texto(x + 21, 272, n, `${MEIO} font-weight="700"`); });
    s += `<path d="M412 250H634" stroke="${CINZA}" stroke-width="2"/>` + texto(523, 300, medidas ? 'em 100 medidas' : 'chance de sair', MEIO); el('q-g').innerHTML = s;
    el('q-circ').textContent = circ.length ? `Circuito: ${circ.map((g) => NOME[g]).join(' → ')}` : 'Circuito vazio.';
    let nota = ''; if (circ.length) DESAFIOS.forEach((d, i) => { if (!feitos.has(i) && d[1](p, circ, a)) { feitos.add(i); nota = `Desafio ${i + 1} cumprido. ${d[2]}`; } });
    el('q-desafios').innerHTML = DESAFIOS.map((d, i) => `<li>${d[0]}${feitos.has(i) ? ' <strong>Feito.</strong>' : ''}</li>`).join('');
    el('q-v').textContent = nota || (medidas ? 'Cada medida dá um único resultado. As chances só aparecem depois de muitas repetições.' : '');
  };
  liga('porta', (g) => { medidas = null; if (circ.length >= 12) { el('q-v').textContent = 'Doze portas já bastam. Desfaça alguma ou recomece.'; return; } circ.push(g); desenha(); });
  el('q-volta').addEventListener('click', () => { circ.pop(); medidas = null; desenha(); }); el('q-zera').addEventListener('click', () => { circ = []; medidas = null; desenha(); });
  el('q-mede').addEventListener('click', () => { const m = [0, 0, 0, 0]; for (let k = 0; k < 100; k++) { let u = Math.random(), i = 0; while (i < 3 && u >= a[i] * a[i]) { u -= a[i] * a[i]; i++; } m[i]++; } medidas = m; desenha(); });
  desenha();
}

{ // 3. Método de Grover: inverte o marcado e reflete em torno da média
  let N = 4, w, v, k, achado;
  const desenha = () => {
    const X = 20, L = 600, Y = 180, E = 150, b = L / N; let s = '';
    v.forEach((x, i) => { const h = Math.abs(x) * E; s += `<rect x="${X + i * b + b * .1}" y="${x >= 0 ? Y - h : Y}" width="${b * .8}" height="${Math.max(h, .8)}" fill="${achado !== null && i === w ? CORAL : MAR}"/>`; });
    if (achado !== null) s += texto(Math.max(50, Math.min(590, X + (achado + .5) * b)), 250, '▲ saiu este', MEIO);
    el('lista-g').innerHTML = s + `<path d="M${X} ${Y}H${X + L}" stroke="${NOITE}" stroke-width="2"/>`;
  };
  const nova = () => { w = Math.floor(Math.random() * N); v = new Array(N).fill(1 / Math.sqrt(N)); k = 0; achado = null; escolhe('lista', N); desenha(); el('lista-v').textContent = `Todos têm a mesma chance: 1 em ${N}. Dê um passo.`; };
  liga('lista', (n) => { N = +n; nova(); }); el('outra-lista').addEventListener('click', nova);
  el('passo').addEventListener('click', () => {
    if (achado !== null) { el('lista-v').textContent = 'A medida acabou com a superposição. Peça outra lista.'; return; }
    const antes = v[w] * v[w]; v[w] *= -1; const m = v.reduce((x, y) => x + y) / N; v = v.map((x) => 2 * m - x); k++; desenha();
    el('lista-v').textContent = `${k} ${k > 1 ? 'passos' : 'passo'}. ` + (v[w] * v[w] < antes ? 'A onda mais alta diminuiu! Você passou do ponto.' : v[w] * v[w] > .999 ? 'Só sobrou uma onda. É hora de medir.' : 'Uma das ondas está crescendo. Medir ou continuar?');
  });
  el('medir-lista').addEventListener('click', () => {
    if (achado !== null) { el('lista-v').textContent = 'Esta lista já foi medida. Peça outra.'; return; }
    const chance = v[w] * v[w]; let u = Math.random(), i = 0; while (i < N - 1 && u >= v[i] * v[i]) { u -= v[i] * v[i]; i++; } achado = i; desenha();
    el('lista-v').textContent = `${i === w ? 'Achou!' : 'Não era esse. O certo está em laranja.'} A chance de acertar era de ${virgula(chance * 100, 0)}%, com ${k} ${k === 1 ? 'passo' : 'passos'}. Procurando um a um, seriam cerca de ${N / 2} consultas, em média.`;
  });
  nova();
}

{ // 4. Código de repetição com voto da maioria
  let n = 1; const res = new Map();
  const falha = () => +el('falha').value / 100;
  const desenha = () => {
    let s = ''; [1, 3, 7, 25].forEach((m, i) => { const y = 16 + i * 60, v = res.get(m); s += texto(96, y + 27, m === 1 ? '1 qubit' : `${m} qubits`, `text-anchor="end" ${m === n ? 'font-weight="700"' : ''}`) + `<rect x="110" y="${y}" width="420" height="40" fill="#e8f1f3"/>`; if (v !== undefined) s += `<rect x="110" y="${y}" width="${.42 * v}" height="40" fill="${m === 1 ? CINZA : CORAL}"/>` + texto(540, y + 27, v === 1 ? '1 erro' : `${v} erros`); });
    el('barulho-g').innerHTML = s + texto(110, 278, 'erros que sobraram, em mil tentativas');
  };
  const limpa = () => { res.clear(); el('falha-v').textContent = `${el('falha').value}%`; desenha(); el('barulho-v').textContent = 'Teste as quatro proteções com esta chance de falha.'; };
  liga('guarda', (v) => { n = +v; escolhe('guarda', n); desenha(); }); el('falha').addEventListener('input', limpa);
  el('proteger').addEventListener('click', () => {
    const p = falha(); let e = 0; for (let t = 0; t < 1000; t++) { let f = 0; for (let i = 0; i < n; i++) f += Math.random() < p; e += f > n / 2; } res.set(n, e); desenha();
    const um = res.get(1); el('barulho-v').textContent = um === undefined ? 'Teste também sem proteção, para ter com que comparar.' : n === 1 ? 'Este é o ponto de partida. Agora acrescente ajudantes.' : p > .5 ? 'Com peças tão ruins, a maioria erra. Cada ajudante a mais atrapalha.' : p > .44 ? 'Aqui, perto do limiar, ajudantes quase não fazem diferença.' : e < um ? 'Os ajudantes valeram a pena: sobraram menos erros.' : 'Quase empate. Repita ou use mais ajudantes.';
  });
  escolhe('guarda', n); limpa();
}

{ // 5. A raiz quadrada pelo método de Herão. Um retângulo de área N vira quadrado
  let N = 3, x = 2, voltas = [];
  const n = (v, c = 6) => (Math.abs(v - Math.round(v * 100) / 100) < 1e-12 ? String(Math.round(v * 100) / 100).replace('.', ',') : virgula(v, c).replace(/(,\d*?[1-9])0+$/, '$1')), certo = () => Math.abs(x - Math.sqrt(N)) < 5e-4;
  const desenha = () => {
    const y = N / x, e = Math.min(400 / x, 185 / y), w = Math.max(3, x * e), h = Math.max(3, y * e), X = 120, Y = 200 - h;
    el('rz-g').innerHTML = `<rect x="${X}" y="${Y}" width="${w}" height="${h}" fill="${certo() ? MAR : CLARO}" stroke="${NOITE}" stroke-width="2"/>` + texto(X, 234, `${n(x, 4)}`, 'font-weight="700" style="font-size:25px"') + texto(X - 10, Y + h / 2 + 6, n(y, 4), 'text-anchor="end" style="font-size:25px"');
    el('rz-l').innerHTML = voltas.map((v, i) => `<li><b>Volta ${i + 1}</b><span>${N} ÷ ${n(v[0])} = ${n(v[1])}. Meio do caminho: <strong>${n(v[2])}</strong></span></li>`).join('');
  };
  const zera = () => { x = +el('rz-chute').value; voltas = []; escolhe('raiz', N); el('rz-cv').textContent = n(x); el('rz-volta').disabled = false; desenha(); el('rz-v').textContent = x * x === N ? 'Esse chute já é a raiz exata.' : `${n(x)} vezes ${n(x)} dá ${n(x * x)}. O chute é ${x * x > N ? 'grande' : 'pequeno'} demais.`; };
  liga('raiz', (v) => { N = +v; zera(); }); el('rz-chute').addEventListener('input', zera); el('rz-zera').addEventListener('click', zera);
  el('rz-volta').addEventListener('click', () => {
    const y = N / x, m = (x + y) / 2; voltas.push([x, y, m]); x = m; desenha();
    const fim = Math.abs(x - Math.sqrt(N)) < 5e-7; el('rz-volta').disabled = fim;
    el('rz-v').textContent = `${n(x)} vezes ${n(x)} dá ${n(x * x)}. ` + (fim ? `Com ${voltas.length} voltas, todas as casas que cabem aqui estão certas. Tente um chute bem ruim e veja quantas voltas a mais ele custa.` : certo() ? 'O retângulo já parece um quadrado. Quem quiser mais casas dá mais uma volta.' : 'Ainda não. Dê mais uma volta.');
  });
  zera();
}

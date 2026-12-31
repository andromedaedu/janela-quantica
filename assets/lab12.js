// Laboratório do capítulo 12. Cada experimento está num bloco independente.
const el = (id) => document.getElementById(id);
const escolhe = (atr, valor) => document.querySelectorAll(`[data-${atr}]`).forEach((b) => b.setAttribute('aria-pressed', b.dataset[atr] === String(valor)));
const liga = (atr, f) => document.querySelectorAll(`[data-${atr}]`).forEach((b) => b.addEventListener('click', () => f(b.dataset[atr])));
const NOITE = '#1b2a4a', MAR = '#1f7a8c', CORAL = '#c8553d', AMBAR = '#d19a00', CINZA = '#566072', CLARO = '#d5dee3';
const texto = (x, y, t, o = '') => `<text x="${x}" y="${y}" font-size="16" fill="${NOITE}" ${o}>${t}</text>`;
const MEIO = 'text-anchor="middle"', sorteia = (n) => Math.floor(Math.random() * n);
const numero = (x) => x.toLocaleString('pt-BR', { maximumFractionDigits: x < 10 ? 1 : 0 });

{ // 1. A regra escondida (o jogo do 2, 4, 6, de Peter Wason, 1960)
  // [texto, a hipótese aceita o trio?, um trio que obedece à regra e que ela recusaria]. A última é a certa.
  const HIP = [
    ['Números pares, de dois em dois', (a, b, c) => a % 2 === 0 && b - a === 2 && c - b === 2, [1, 7, 30]],
    ['De dois em dois, pares ou ímpares', (a, b, c) => b - a === 2 && c - b === 2, [1, 7, 30]],
    ['O do meio está à mesma distância dos outros', (a, b, c) => b - a === c - b, [1, 2, 30]],
    ['O terceiro é a soma dos dois primeiros', (a, b, c) => a + b === c, [5, 6, 7]],
    ['Três números pares', (a, b, c) => [a, b, c].every((n) => n % 2 === 0), [3, 5, 8]],
    ['Cada número é maior que o anterior', (a, b, c) => a < b && b < c, null],
  ];
  const certa = HIP[HIP.length - 1][1];
  let feitos;
  const lista = () => { el('reg-l').innerHTML = [[[2, 4, 6], true], ...feitos].map(([t, s]) => `<li><b>${t.join(', ')}</b><span>${s ? 'obedece' : 'não obedece'}</span></li>`).join(''); };
  const abre = () => { document.querySelectorAll('[data-hip]').forEach((b) => { b.disabled = feitos.length < 3; }); };
  const zera = () => { feitos = []; lista(); abre(); escolhe('hip', ''); el('reg-v').textContent = 'Teste pelo menos três trios antes de dizer a regra.'; };
  const testa = () => {
    const t = ['reg-a', 'reg-b', 'reg-c'].map((i) => el(i).value.trim() === '' ? NaN : Number(el(i).value.replace(',', '.')));
    if (t.some(Number.isNaN)) { el('reg-v').textContent = 'Preencha os três números.'; return; }
    const s = certa(...t); feitos.push([t, s]); lista(); abre(); escolhe('hip', '');
    const nao = feitos.filter((f) => !f[1]).length, n = feitos.length;
    el('reg-v').textContent = (s ? 'Obedece. ' : 'Não obedece. ') + (n < 3 ? `${3 - n === 1 ? 'Falta 1 teste' : `Faltam ${3 - n} testes`} para liberar as hipóteses.` : !nao ? `Já são ${n} respostas "obedece" seguidas. Que trio a sua hipótese proíbe? Experimente justamente esse.` : 'Agora você sabe também o que a regra recusa. Já tem uma hipótese?');
  };
  el('reg-h').innerHTML = '<span>A regra é:</span>' + HIP.map((x, k) => `<button type="button" data-hip="${k}">${x[0]}</button>`).join('');
  liga('hip', (k) => {
    escolhe('hip', k); const [nome, aceita, contra] = HIP[k], nao = feitos.filter((f) => !f[1]).length;
    const visto = feitos.find(([t, s]) => aceita(...t) !== s);
    if (!contra) el('reg-v').textContent = `É isso. A regra só pede que cada número seja maior que o anterior. Você fez ${feitos.length} testes, e ${nao === 0 ? 'nenhum deles recebeu um "não". Como podia ter certeza?' : `${nao === 1 ? 'um deles recebeu' : `${nao} deles receberam`} um "não". Foi com ${nao === 1 ? 'ele' : 'eles'} que você mais aprendeu.`}`;
    else if (visto) el('reg-v').textContent = `Essa hipótese já tinha caído. O trio ${visto[0].join(', ')} ${visto[1] ? 'obedece à regra, e ela o recusaria' : 'não obedece à regra, e ela o aceitaria'}.`;
    else el('reg-v').textContent = `Não é essa. O trio ${contra.join(', ')} obedece à regra, e a sua hipótese o recusaria. Todos os seus testes combinavam com ela. Volte e procure um que a derrube.`;
  });
  el('reg-testa').addEventListener('click', testa); el('reg-zera').addEventListener('click', zera);
  ['reg-a', 'reg-b', 'reg-c'].forEach((i) => el(i).addEventListener('keydown', (e) => { if (e.key === 'Enter') testa(); }));
  zera();
}

{ // 2. Os mesmos países, três perguntas. Global Carbon Project e Our World in Data, 2024, sem o desmatamento
  // [país, milhões de toneladas por ano, toneladas por habitante, bilhões de toneladas desde 1750]
  const D = [
    ['China', 12401.1, 8.74, 286.1],
    ['Estados Unidos', 4911.7, 14.22, 434.3],
    ['Índia', 3175.6, 2.19, 66.0],
    ['Rússia', 1788.5, 12.35, 121.8],
    ['Japão', 969.6, 7.83, 70.3],
    ['Arábia Saudita', 630.8, 18.57, 17.9],
    ['Alemanha', 573.9, 6.79, 95.5],
    ['Brasil', 490.7, 2.31, 18.2],
    ['Austrália', 384.3, 14.39, 20.0],
    ['Reino Unido', 317.5, 4.59, 80.3],
    ['Nigéria', 132.5, 0.57, 4.7],
    ['Etiópia', 17.8, 0.14, 0.3],
  ];
  const Q = {
    ano: [1, (v) => numero(v), 'Em milhões de toneladas de gás carbônico, em 2024.', 'A China emite mais que o dobro do segundo colocado. Ela também tem 1,4 bilhão de habitantes. O que a lista diria se você perguntasse por pessoa?'],
    pessoa: [2, (v) => v.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 }), 'Em toneladas de gás carbônico por habitante, em 2024.', 'A Arábia Saudita passa à frente, e a Índia, terceira na primeira lista, vai quase para o fim. Mas o gás que aquece a Terra hoje foi lançado ao longo de muito tempo. Quem o lançou?'],
    historia: [3, (v) => numero(v), 'Em bilhões de toneladas de gás carbônico, de 1750 a 2024.', 'Os Estados Unidos ficam em primeiro, e a Alemanha e o Reino Unido, que hoje emitem pouco perto da China, sobem na lista. As três respostas são verdadeiras. Qual delas você usaria para decidir quem deve reduzir primeiro?'],
  };
  const desenha = (k) => {
    const [i, f, uni, fala] = Q[k], L = D.slice().sort((a, b) => b[i] - a[i]), max = L[0][i];
    el('emi-g').innerHTML = L.map((d, n) => { const y = 8 + n * 37, w = Math.max(2, 330 * d[i] / max), br = d[0] === 'Brasil'; return texto(182, y + 21, d[0], `text-anchor="end"${br ? ' font-weight="700"' : ''}`) + `<rect x="194" y="${y}" width="${w}" height="28" fill="${br ? CORAL : MAR}"/>` + texto(202 + w, y + 21, f(d[i])); }).join('');
    el('emi-v').textContent = uni + ' ' + fala; el('emi-g').setAttribute('aria-label', uni + ' ' + L.map((d) => `${d[0]}: ${f(d[i])}`).join('; '));
  };
  liga('pergunta', (k) => { escolhe('pergunta', k); desenha(k); });
  el('emi-g').innerHTML = D.slice().sort((a, b) => a[0].localeCompare(b[0], 'pt')).map((d, n) => texto(182, 29 + n * 37, d[0], 'text-anchor="end"') + texto(196, 29 + n * 37, '?', `fill-opacity=".5"`)).join('');
  el('emi-v').textContent = 'Escolha uma pergunta.';
}

{ // 3. Sombras de sólidos convexos: projeta os pontos e contorna com o fecho convexo
  const volta = (r, z, n = 48) => Array.from({ length: n }, (_, k) => [r * Math.cos(2 * Math.PI * k / n), r * Math.sin(2 * Math.PI * k / n), z]);
  // Para inventar outro objeto convexo, acrescente uma lista de pontos [x, y, z] entre -1 e 1
  const OBJ = {
    lata: { nome: 'uma lata', p: [...volta(.6, -.9), ...volta(.6, .9)], aros: [[0, 48], [48, 96]] },
    cone: { nome: 'um cone', p: [...volta(.7, -.8), [0, 0, .8]], aros: [[0, 48]] },
    caixa: { nome: 'uma caixa', p: [-.68, .68].flatMap((x) => [-.68, .68].flatMap((y) => [[x, y, -.68], [x, y, .68]])), linhas: [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [2, 6], [6, 4], [4, 0], [1, 3], [3, 7], [7, 5], [5, 1]] },
    bola: { nome: 'uma bola', p: Array.from({ length: 25 }, (_, k) => volta(.85 * Math.sin(Math.PI * k / 24), .85 * Math.cos(Math.PI * k / 24), 48)).flat() },
  };
  const NOMES = Object.keys(OBJ);
  let modo = 'lata', obj = 'lata', visivel = true, giros = 0;
  const casco = (P) => { // cadeia monótona de Andrew
    const p = P.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), vira = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
    const meia = (l) => { const h = []; for (const q of l) { while (h.length > 1 && vira(h[h.length - 2], h[h.length - 1], q) <= 1e-9) h.pop(); h.push(q); } h.pop(); return h; };
    return [...meia(p), ...meia(p.reverse())];
  };
  const gira = ([x, y, z], g, t) => { const y1 = y * Math.cos(t) - z * Math.sin(t), z1 = y * Math.sin(t) + z * Math.cos(t); return [x * Math.cos(g) - y1 * Math.sin(g), x * Math.sin(g) + y1 * Math.cos(g), z1]; };
  const desenha = () => {
    const g = +el('som-r').value, t = +el('som-t').value; el('som-r-v').textContent = g + '°'; el('som-t-v').textContent = t + '°';
    const P = OBJ[obj].p.map((p) => gira(p, g * Math.PI / 180, t * Math.PI / 180));
    const forma = (f, cx, cy, e, cor, extra = '') => `<polygon points="${casco(P.map(f)).map(([a, b]) => `${(cx + e * a).toFixed(1)},${(cy - e * b).toFixed(1)}`).join(' ')}" fill="${cor}" ${extra}/>`;
    let s = `<rect x="6" y="6" width="200" height="262" rx="4" fill="#fff"/><rect x="434" y="6" width="200" height="262" rx="4" fill="#fff"/>`;
    s += forma((p) => [p[1], p[2]], 106, 137, 80, NOITE) + forma((p) => [p[0], p[2]], 534, 137, 80, NOITE);
    // a vista de quem anda em volta: de cima e de lado, a 45 graus
    const vista = (p) => [(p[0] - p[1]) * .707, p[2] * .82 - (p[0] + p[1]) * .4], ponto = (p) => { const [a, b] = vista(p); return `${(320 + 76 * a).toFixed(1)},${(137 - 76 * b).toFixed(1)}`; };
    s += visivel ? forma(vista, 320, 137, 76, AMBAR, `stroke="#946d00" stroke-width="2" stroke-linejoin="round"`) : `<circle cx="320" cy="137" r="72" fill="none" stroke="${CINZA}" stroke-width="2" stroke-dasharray="6 7"/>` + texto(320, 156, '?', `${MEIO} style="font-size:54px;font-weight:700"`);
    const traco = (l, tag) => `<${tag} points="${l.map((k) => ponto(P[k])).join(' ')}" fill="none" stroke="#946d00" stroke-width="1.3" opacity=".75"/>`;
    if (visivel) s += (OBJ[obj].aros || []).map(([a, b]) => traco(Array.from({ length: b - a }, (_, k) => a + k), 'polygon')).join('') + (OBJ[obj].linhas || []).map((l) => traco(l, 'polyline')).join('');
    s += texto(106, 298, 'parede da esquerda', MEIO) + texto(320, 298, visivel ? 'o objeto' : 'escondido', MEIO) + texto(534, 298, 'parede da direita', MEIO);
    el('som-g').innerHTML = s;
  };
  const poe = (v) => {
    modo = v; escolhe('objeto', v); escolhe('palpite', ''); giros = 0; visivel = v !== 'secreto'; el('som-p').style.display = visivel ? 'none' : '';
    if (v === 'secreto') { obj = NOMES[sorteia(NOMES.length)]; el('som-r').value = 0; el('som-t').value = [0, 90][sorteia(2)]; el('som-v').textContent = 'Já dá para saber? Se não der, gire ou tombe o objeto e veja o que muda nas sombras.'; }
    else { obj = v; el('som-r').value = 0; el('som-t').value = 90; el('som-v').textContent = v === 'bola' ? 'Gire e tombe à vontade. As sombras da bola são as únicas que nunca mudam.' : 'Gire e tombe o objeto. Procure uma posição em que as duas sombras sejam bem diferentes e outra em que sejam iguais.'; }
    desenha();
  };
  ['som-r', 'som-t'].forEach((i) => { el(i).addEventListener('input', desenha); el(i).addEventListener('change', () => { giros++; }); });
  liga('objeto', poe);
  liga('palpite', (v) => {
    if (visivel) return; escolhe('palpite', v);
    if (v === obj) { visivel = true; desenha(); el('som-v').textContent = `Era ${OBJ[obj].nome}! ${giros ? 'Você pediu mais evidência antes de decidir.' : 'Você acertou só com duas sombras. Havia outro objeto capaz de fazer as mesmas?'}`; }
    else el('som-v').textContent = `${OBJ[v].nome[0].toUpperCase() + OBJ[v].nome.slice(1)} não faz essas sombras em todas as posições. Mova o objeto e procure um detalhe que não combina.`;
  });
  poe('lata');
}

{ // 4. Decidir com previsões honestas: alarme custa 1, enchente sem alarme custa 10
  const DIAS = 20, ALARME = 1, ENCHENTE = 10, PREV = [2, 5, 5, 8, 15, 20, 30, 30, 40, 60, 80];
  let dia, seu, regra, espera, hist, p;
  const novo = () => { p = PREV[sorteia(PREV.length)]; };
  const desenha = () => {
    const fim = dia >= DIAS; let s = '';
    if (!fim) {
      s += texto(10, 26, `Dia ${dia + 1} de ${DIAS}`, 'font-weight="700"') + texto(10, 82, `${p}%`, `style="font-size:46px;font-weight:700"`) + texto(130, 66, 'de chance de enchente', '') + `<rect x="130" y="78" width="490" height="12" rx="6" fill="${CLARO}"/><rect x="130" y="78" width="${4.9 * p}" height="12" rx="6" fill="${MAR}"/>`;
    } else s += texto(10, 40, 'Fim dos vinte dias', 'style="font-size:26px;font-weight:700"') + texto(10, 78, `Você: ${seu} pontos. Alarme acima de 10%: ${regra}. Alarme só acima de 50%: ${espera}.`);
    for (let k = 0; k < DIAS; k++) { const h = hist[k], x = 10 + k * 31.2; s += `<rect x="${x}" y="116" width="27" height="27" rx="4" fill="${h ? (h.agiu ? AMBAR : '#fff') : '#eef2f4'}" stroke="${h ? CINZA : '#c9d3d9'}"/>` + (h && h.veio ? `<path d="M${x + 4} 134 q5 -8 9.5 0 t9.5 0" fill="none" stroke="${h.agiu ? NOITE : CORAL}" stroke-width="3.4"/>` : ''); }
    s += `<rect x="10" y="164" width="18" height="18" rx="3" fill="${AMBAR}" stroke="${CINZA}"/>` + texto(36, 179, 'alarme') + `<rect x="120" y="164" width="18" height="18" rx="3" fill="#fff" stroke="${CINZA}"/>` + texto(146, 179, 'esperou') + `<path d="M240 176 q5 -8 9.5 0 t9.5 0" fill="none" stroke="${CORAL}" stroke-width="3.4"/>` + texto(268, 179, 'enchente');
    s += texto(630, 179, `custo: ${seu}`, 'text-anchor="end" font-weight="700"'); el('ala-g').innerHTML = s; el('ala-sim').disabled = el('ala-nao').disabled = fim;
  };
  const decide = (agiu) => {
    const veio = Math.random() * 100 < p, custo = (a) => (a ? ALARME : veio ? ENCHENTE : 0);
    seu += custo(agiu); regra += custo(p > 10); espera += custo(p > 50); hist.push({ agiu, veio }); dia++;
    let m = veio ? (agiu ? 'A água subiu, e todos estavam a salvo.' : 'A água subiu com as pessoas em casa. Dez pontos.') : agiu ? 'Não aconteceu nada. Houve quem reclamasse. Um ponto.' : 'Dia tranquilo.';
    if (dia >= DIAS) m += seu <= regra ? ' Você foi tão bem quanto a regra dos 10%, ou melhor. Parte disso é sorte: jogue outra vez.' : ' A regra dos 10% teria custado menos. Em que dias você esperou demais, ou se assustou à toa?';
    else novo();
    desenha(); el('ala-v').textContent = m;
  };
  const zera = () => { dia = seu = regra = espera = 0; hist = []; novo(); desenha(); el('ala-v').textContent = 'A primeira previsão chegou. O que você faz?'; };
  el('ala-sim').addEventListener('click', () => decide(true)); el('ala-nao').addEventListener('click', () => decide(false)); el('ala-zera').addEventListener('click', zera); zera();
}

{ // 5. Fótons sorteados a partir de uma imagem: janela com a constelação de Órion
  // [x, y, brilho, cor, nome, capítulo, pergunta]. As três do meio são as Três Marias.
  const E = [
    [388, 292, 10, '#ff9a6b', 'Betelgeuse', 1, 'O chão parece parado. O que mais parece e não é?'],
    [252, 128, 10, '#bcd6ff', 'Rigel', 2, 'Que ideia você demorou a abandonar?'],
    [306, 220, 6, '#dfe9ff', 'Mintaka', 3, 'O que você faria diferente se aceitasse que o acaso existe?'],
    [320, 212, 6, '#dfe9ff', 'Alnilam', 4, 'A Lua está lá quando ninguém olha?'],
    [334, 204, 6, '#dfe9ff', 'Alnitak', 5, 'Você sabe abrir alguma das máquinas que usa?'],
    [274, 298, 6, '#cfe0ff', 'Bellatrix', 6, 'Que pergunta inútil você gostaria de fazer?'],
    [380, 140, 5, '#cfe0ff', 'Saiph', 7, 'Quem deveria cuidar da hora do mundo?'],
    [338, 330, 4, '#e6e6ff', 'Meissa', 8, 'O que faria você mudar de ideia?'],
    [330, 172, 4, '#ffd9e6', 'Hatysa', 9, 'Que pergunta você faria a um computador que calcula como a natureza?'],
    [214, 262, 3, '#fff2d6', 'uma do arco', 10, 'O que você não contaria, mesmo sem ter feito nada de errado?'],
    [204, 232, 3, '#fff2d6', 'outra do arco', 11, 'Que decisão sobre a sua vida você não entregaria a uma máquina?'],
    [436, 342, 3, '#fff2d6', 'a da ponta da clava', 12, 'Que ideia sua você teria coragem de mudar?'],
  ];
  const c = el('ceu-c').getContext('2d'), normal = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());
  let total, tic = null;
  const soma = E.reduce((a, e) => a + e[2], 0);
  const foton = () => {
    const u = Math.random();
    if (u < .5) { let r = Math.random() * soma, k = 0; while ((r -= E[k][2]) > 0) k++; const e = E[k], d = 1.4 + e[2] * .22; return [e[0] + d * normal(), e[1] + d * normal(), e[3]]; }
    if (u < .9) { // moldura
      const l = sorteia(4), a = Math.random(), g = 9 * Math.random(); return [...(l < 2 ? [126 + a * 388, (l ? 399 : 32) + g] : [(l === 2 ? 126 : 505) + g, 32 + a * 376]), '#7fb7c4'];
    }
    return [136 + 368 * Math.random(), 42 + 356 * Math.random(), '#5d6f97'];
  };
  const mostra = (n) => { for (let k = 0; k < n; k++) { const [x, y, cor] = foton(); c.fillStyle = cor; c.fillRect(x - .9, y - .9, 1.8, 1.8); } total += n; };
  const fala = () => {
    el('ceu-e').style.display = total < 3000 ? 'none' : '';
    el('ceu-v').textContent = `${total.toLocaleString('pt-BR')} fótons. ` + (total < 50 ? 'Você diria que há alguma coisa aí?' : total < 400 ? 'Começa a parecer que os pontos preferem certos lugares.' : total < 3000 ? 'Já dá para apostar no que é?' : 'É uma janela, e nela está Órion. Escolha uma estrela: cada uma guarda a pergunta de um capítulo.');
  };
  const zera = () => { clearInterval(tic); total = 0; c.fillStyle = '#0f1a33'; c.fillRect(0, 0, 640, 440); escolhe('estrela', ''); el('ceu-e').style.display = 'none'; el('ceu-v').textContent = 'Escuro. Deixe chegar os primeiros fótons.'; };
  const chega = (n) => {
    clearInterval(tic); if (n < 50 || matchMedia('(prefers-reduced-motion: reduce)').matches) { mostra(n); return fala(); }
    let falta = n; tic = setInterval(() => { const m = Math.min(falta, Math.ceil(n / 90)); mostra(m); falta -= m; if (falta <= 0) clearInterval(tic); fala(); }, 33);
  };
  el('ceu-e').innerHTML = E.map((e, k) => `<button type="button" data-estrela="${k}">${e[5]}</button>`).join('');
  liga('fotons', (n) => chega(+n)); el('ceu-zera').addEventListener('click', zera);
  liga('estrela', (k) => { escolhe('estrela', k); const e = E[k]; c.strokeStyle = e[3]; c.lineWidth = 1.5; c.beginPath(); c.arc(e[0], e[1], 15, 0, 2 * Math.PI); c.stroke(); el('ceu-v').textContent = `Capítulo ${e[5]}, ${e[4]}: ${e[6]}`; });
  zera();
}

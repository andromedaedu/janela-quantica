// Laboratório do capítulo 12. Cada experimento está num bloco independente.
const el = (id) => document.getElementById(id);
const escolhe = (atr, valor) => document.querySelectorAll(`[data-${atr}]`).forEach((b) => b.setAttribute('aria-pressed', b.dataset[atr] === String(valor)));
const liga = (atr, f) => document.querySelectorAll(`[data-${atr}]`).forEach((b) => b.addEventListener('click', () => f(b.dataset[atr])));
const NOITE = '#1b2a4a', MAR = '#1f7a8c', CORAL = '#c8553d', AMBAR = '#d19a00', CINZA = '#566072', CLARO = '#d5dee3';
const texto = (x, y, t, o = '') => `<text x="${x}" y="${y}" font-size="16" fill="${NOITE}" ${o}>${t}</text>`;
const MEIO = 'text-anchor="middle"', sorteia = (n) => Math.floor(Math.random() * n);
const numero = (x) => x.toLocaleString('pt-BR', { maximumFractionDigits: x < 10 ? 1 : 0 });

{ // 1. Mil pessoas, um exame (teorema de Bayes por contagem)
  let aposta = null, dois = false;
  const desenha = () => {
    const d = +el('exa-d').value, a = +el('exa-a').value, f = +el('exa-f').value;
    el('exa-d-v').textContent = numero(d); el('exa-a-v').textContent = numero(a); el('exa-f-v').textContent = numero(f);
    const vezes = dois ? 2 : 1, certos = d * (a / 100) ** vezes, falsos = (1000 - d) * (f / 100) ** vezes;
    const v = Math.round(certos), fa = Math.round(falsos), chance = certos + falsos > 0 ? 100 * certos / (certos + falsos) : 0;
    let g = '';
    for (let k = 0; k < 1000; k++) {
      const cor = k < v ? CORAL : k < d ? NOITE : k < d + fa ? AMBAR : CLARO;
      g += `<circle cx="${10 + Math.floor(k / 20) * 12.65}" cy="${10 + (k % 20) * 14}" r="4.7" fill="${cor}"/>`;
    }
    const leg = (x, y, cor, t) => `<circle cx="${x}" cy="${y - 5}" r="7" fill="${cor}"/>` + texto(x + 14, y, t);
    g += leg(14, 330, CORAL, `${v} ${v === 1 ? 'doente' : 'doentes'} com alarme`) + leg(330, 330, AMBAR, `${fa} ${fa === 1 ? 'saudável' : 'saudáveis'} com alarme`);
    g += leg(14, 364, NOITE, `${d - v} ${d - v === 1 ? 'doente' : 'doentes'} sem alarme`) + leg(330, 364, CLARO, `${1000 - d - fa} saudáveis sem alarme`);
    el('exa-g').innerHTML = g;
    if (!aposta) { el('exa-v').textContent = 'Faça a sua aposta para ver a conta.'; return; }
    const dif = Math.abs(chance - aposta);
    el('exa-v').textContent = v + fa === 0 ? 'Ninguém recebeu alarme. Este exame não ajuda ninguém.'
      : `${v + fa} ${v + fa === 1 ? 'pessoa recebeu' : 'pessoas receberam'} ${dois ? 'dois resultados positivos' : 'o alarme'}, e ${v} ${v === 1 ? 'está doente' : 'estão doentes'}. A chance de quem deu positivo é de cerca de ${numero(chance)}%. ${dif < 12 ? 'A sua aposta chegou perto.' : `Você apostou em ${aposta}%.`}`;
  };
  ['exa-d', 'exa-a', 'exa-f'].forEach((i) => el(i).addEventListener('input', desenha));
  liga('aposta', (v) => { aposta = +v; escolhe('aposta', v); desenha(); });
  el('exa-2').addEventListener('click', () => { dois = !dois; el('exa-2').setAttribute('aria-pressed', dois); el('exa-2').textContent = dois ? 'Voltar a um exame só' : 'Repetir o exame em quem deu positivo'; desenha(); });
  desenha();
}

{ // 2. Sombras de sólidos convexos: projeta os pontos e contorna com o fecho convexo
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

{ // 3. Decidir com previsões honestas: alarme custa 1, enchente sem alarme custa 10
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

{ // 4. Fótons sorteados a partir de uma imagem: janela com a constelação de Órion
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
    [214, 262, 3, '#fff2d6', 'uma do arco', 10, 'Que segredo seu ainda vai importar daqui a cinquenta anos?'],
    [204, 232, 3, '#fff2d6', 'outra do arco', 11, 'Quem ensinou a você o que você sabe?'],
    [436, 342, 3, '#fff2d6', 'a da ponta da clava', 12, 'A quem você vai contar?'],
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

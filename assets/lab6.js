// Laboratório do capítulo 6. Cada experimento está num bloco independente.
const el = (id) => document.getElementById(id);
const escolhe = (atr, valor) => document.querySelectorAll(`[data-${atr}]`).forEach((b) => b.setAttribute('aria-pressed', b.dataset[atr] === String(valor)));
const liga = (atr, f) => document.querySelectorAll(`[data-${atr}]`).forEach((b) => b.addEventListener('click', () => f(b.dataset[atr])));
const virgula = (x, casas) => x.toFixed(casas).replace('.', ',');
const NOITE = '#1b2a4a', MAR = '#1f7a8c', CORAL = '#c8553d', AMBAR = '#d19a00', CINZA = '#566072';
const texto = (x, y, t, o = '') => `<text x="${x}" y="${y}" font-size="16" fill="${NOITE}" ${o}>${t}</text>`;

{ // 1. Laser: o ganho cresce com o bombeamento; acima das perdas, o feixe é t (g/perda - 1)
  const FUGA = .08, feixe = (p, t) => Math.max(0, t * (p / (FUGA + t) - 1)), MELHOR = Math.max(...Array.from({ length: 89 }, (_, i) => feixe(1, (i + 2) / 100)));
  // sorteio fixo, para o desenho não tremer enquanto se mexe no controle
  const acaso = (i) => { const s = Math.sin(i * 127.1 + 3.7) * 43758.5453; return s - Math.floor(s); };
  const desenha = (mexeu) => {
    const p = +el('bomba').value / 100, t = +el('espelho').value / 100, lim = FUGA + t, f = feixe(p, t) / MELHOR, aceso = p > lim, N = 36;
    el('bomba-v').textContent = `${Math.round(p * 100)}%`; el('espelho-v').textContent = `${Math.round(t * 100)}%`;
    let s = `<rect x="70" y="40" width="430" height="130" fill="#fff" stroke="${CORAL}" stroke-width="2"/>`;
    if (aceso) { const d = 5 + 20 * Math.sqrt(p / lim - 1 > 1 ? 1 : p / lim - 1); s += `<rect x="58" y="${105 - d}" width="456" height="${2 * d}" fill="${CORAL}" opacity=".35"/>`; }
    for (let i = 0; i < N; i++) { const x = 92 + (i % 12) * 35, y = 62 + Math.floor(i / 12) * 43, cima = acaso(i) < (.05 + .8 * Math.min(p, aceso ? lim + .1 : 1)); s += `<circle cx="${x}" cy="${y}" r="8" fill="${cima ? NOITE : '#fff'}" stroke="${NOITE}" stroke-width="2"/>`; }
    const soltos = Math.round(2 + 12 * Math.min(p, lim));
    for (let i = 0; i < soltos; i++) { const x = 100 + acaso(i + 50) * 370, y = 50 + acaso(i + 90) * 110, a = acaso(i + 130) * 6.283, dx = 26 * Math.cos(a), dy = 26 * Math.sin(a); s += `<path d="M${x} ${y}l${dx} ${dy}" stroke="${CORAL}" stroke-width="2.5"/><circle cx="${x + dx}" cy="${y + dy}" r="3.5" fill="${CORAL}"/>`; }
    s += `<rect x="42" y="30" width="16" height="150" fill="${NOITE}"/><rect x="514" y="30" width="16" height="150" fill="${NOITE}" opacity="${1 - t * .85}"/>`;
    if (aceso) s += `<path d="M532 105H622" stroke="${CORAL}" stroke-width="${2 + 34 * f}"/>`;
    s += texto(50, 202, 'espelho', 'text-anchor="middle"') + texto(522, 202, 'saída', 'text-anchor="middle"');
    el('cavidade').innerHTML = s;
    const X = (v) => 60 + v * 540, Y = (v) => 150 - v * 120; let c = '';
    for (let i = 0; i <= 100; i++) c += `${i ? 'L' : 'M'}${X(i / 100)} ${Y(feixe(i / 100, t) / MELHOR)}`;
    el('limiar').innerHTML = `<path d="M60 20V150H600" fill="none" stroke="${CINZA}" stroke-width="2"/><path d="${c}" fill="none" stroke="${CORAL}" stroke-width="4"/>${lim < 1 ? `<path d="M${X(lim)} 28V150" stroke="${NOITE}" stroke-width="2" stroke-dasharray="5 4"/>` + texto(X(lim) + (lim > .7 ? -8 : 8), 40, 'aqui ele acende', lim > .7 ? 'text-anchor="end"' : '') : ''}<circle cx="${X(p)}" cy="${Y(f)}" r="8" fill="${NOITE}"/>` + texto(330, 178, 'bombeamento', 'text-anchor="middle"') + `<text transform="translate(40 85) rotate(-90)" text-anchor="middle" font-size="16" fill="${NOITE}">feixe</text>`;
    el('laser-v').textContent = !mexeu ? 'Por enquanto, só um brilho fraco, para todos os lados. Aumente o bombeamento.' : !aceso ? (lim >= 1 ? 'Esse espelho deixa sair luz demais. Nem o bombeamento máximo acende o laser.' : 'Só emissão espontânea: fótons para todos os lados. As perdas ainda ganham.') : p < 1 ? `O laser está aceso, com ${Math.round(f * 100)}% do melhor feixe possível.` : f > .995 ? 'Achou o melhor espelho! Ele deixa sair cerca de um quinto da luz e guarda o resto para manter a avalanche.' : `Bombeamento no máximo e ${Math.round(f * 100)}% do melhor feixe possível. ${t < .2 ? 'O espelho está prendendo luz demais.' : 'O espelho está deixando sair luz demais.'}`;
  };
  el('bomba').addEventListener('input', () => desenha(true)); el('espelho').addEventListener('input', () => desenha(true)); desenha(false);
}

{ // 2. Reflexão total: ângulo medido em relação ao eixo do fio; limite = acos(n fora / n dentro)
  const G = { agua: { n: 1.33, f: 1, nome: 'No jato de água', cor: '#d5ecf3', fora: 'ar' }, vidro: { n: 1.5, f: 1, nome: 'No vidro cercado de ar', cor: '#eaf3f0', fora: 'ar' }, fibra: { n: 1.47, f: 1.46, nome: 'Na fibra com casca', cor: '#eaf3f0', fora: 'casca' } };
  let guia = 'agua'; const visto = {};
  const desenha = (mexeu) => {
    const g = G[guia], a = +el('incl').value, lim = Math.acos(g.f / g.n) * 180 / Math.PI, preso = a < lim, rad = a * Math.PI / 180, c = 60, b = 150;
    el('incl-v').textContent = `${a}°`;
    let s = `<rect x="40" y="${c}" width="560" height="${b - c}" fill="${g.cor}" stroke="${MAR}" stroke-width="2"/>`;
    if (guia === 'fibra') s = `<rect x="40" y="25" width="560" height="160" fill="#b9d3da"/>` + s;
    let x = 40, y = 105, sobe = true, forca = 1, n = 0;
    while (x < 600 && forca > .06 && n++ < 200) {
      const dy = sobe ? y - c : b - y, dx = dy / Math.tan(rad), x2 = Math.min(600, x + dx), y2 = y + (sobe ? -1 : 1) * (x2 - x) * Math.tan(rad);
      s += `<path d="M${x} ${y}L${x2} ${y2}" stroke="${CORAL}" stroke-width="4" opacity="${forca}"/>`;
      if (x2 >= 600) { s += `<circle cx="600" cy="${y2}" r="7" fill="${CORAL}" opacity="${forca}"/>`; break; }
      if (!preso) { // refração: componente ao longo do eixo se conserva; reflexão parcial (média das duas polarizações)
        const ci = Math.sin(rad), st = Math.min(1, g.n * Math.cos(rad) / g.f), ct = Math.sqrt(1 - st * st), rs = ((g.n * ci - g.f * ct) / (g.n * ci + g.f * ct)) ** 2, rp = ((g.n * ct - g.f * ci) / (g.n * ct + g.f * ci)) ** 2, R = (rs + rp) / 2;
        s += `<path d="M${x2} ${y2}l${45 * st} ${(sobe ? -1 : 1) * 45 * ct}" stroke="${AMBAR}" stroke-width="4" opacity="${Math.max(.1, forca * (1 - R))}"/>`; forca *= R;
      }
      x = x2; y = y2; sobe = !sobe;
    }
    el('fio').innerHTML = s + texto(590, guia === 'fibra' ? 47 : 40, g.fora, 'text-anchor="end"');
    if (mexeu && !preso) visto[guia] = true;
    const todos = Object.keys(visto).length === 3;
    el('fio-v').textContent = preso ? (Math.ceil(lim) - a <= 1 ? `${g.nome}, este é o limite. Um pouco mais e a luz escapa.` : `${g.nome}, a luz bate na parede e volta inteira. Incline mais.`) : `Escapou. ${g.nome}, a luz só fica presa até ${Math.round(lim)}° de inclinação.` + (todos ? ' Você testou os três: o vidro sem casca tem a maior folga, e a fibra de verdade, a menor. Descubra o motivo logo abaixo.' : ' Teste outro caminho.');
    escolhe('guia', guia);
  };
  liga('guia', (v) => { guia = v; desenha(false); }); el('incl').addEventListener('input', () => desenha(true)); desenha(false);
}

{ // 3. Perdas na fibra: P = 10^(-alfa d / 10), com alfa em dB/km
  const V = { velho: { a: 1000, nome: 'o vidro de 1960' }, kao: { a: 20, nome: 'o vidro da meta de Kao' }, hoje: { a: -10 * Math.log10(.95), nome: 'o vidro de hoje' } }, PASSO = 80, ALVO = 8000;
  let vidro = 'velho', amp = false;
  const arred = (x) => { const p = 10 ** Math.floor(Math.log10(x) - 1); return Math.round(x / p) * p; };
  const dist = (km) => (km < 1 ? `${arred(km * 1000).toLocaleString('pt-BR')} metro${km < 0.00195 ? '' : 's'}` : `${(km < 10 ? Math.round(km * 10) / 10 : arred(km)).toLocaleString('pt-BR')} quilômetro${km < 1.95 ? '' : 's'}`);
  const luz = (km) => { const a = V[vidro].a; if (!amp || km < PASSO || a * PASSO / 10 > 2) return 10 ** (-a * km / 10); return 10 ** (-a * (km % PASSO) / 10); };
  const pct = (x) => (x >= .1 ? `${Math.round(x * 100)}%` : x >= .0095 ? `${virgula(x * 100, 1)}%` : 'menos de 1%');
  const desenha = () => {
    const km = Math.min(10 ** (+el('dist').value - 3), 10000), f = luz(km), ok = f >= .01, util = amp && V[vidro].a * PASSO / 10 <= 2;
    el('dist-v').textContent = dist(km);
    const X = (i) => 60 + 540 * i, Y = (v) => 160 - 130 * v; let c = `M60 160`; const N = 540;
    for (let i = 0; i <= N; i++) c += `L${X(i / N)} ${Y(luz(km * i / N))}`; c += 'L600 160Z';
    const na = util ? Math.floor(km / PASSO) : 0; let m = '';
    if (na && na <= 24) for (let k = 1; k <= na; k++) m += `<rect x="${X(k * PASSO / km) - 4}" y="156" width="8" height="18" fill="${AMBAR}"/>`;
    el('cabo').innerHTML = `<path d="${na > 24 ? `M60 160V${Y(1)}H600V160Z` : c}" fill="${CORAL}" opacity="${na > 24 ? .45 : .85}"/>${na > 24 ? texto(330, 100, `${na} amplificadores no caminho`, 'text-anchor="middle" font-weight="700"') : ''}<path d="M60 20V160H600" fill="none" stroke="${NOITE}" stroke-width="2"/>${m}` + texto(52, 35, '100%', 'text-anchor="end"') + texto(52, 165, '0', 'text-anchor="end"') + texto(60, 200, 'saída') + texto(600, 200, dist(km), 'text-anchor="end"');
    const chegou = ok && km >= ALVO;
    el('cabo-v').textContent = chegou ? `Chegou a Lisboa! Com ${na} amplificadores, a mensagem atravessou o oceano sem deixar de ser luz.` : ok ? `Chega ${pct(f)} da luz. Dá para ler a mensagem. ${km < 1 && vidro !== 'velho' || km >= 1 ? 'Tente mais longe.' : 'Aumente a distância.'}` : `A mensagem se perdeu: chega menos de 1% da luz. Com ${V[vidro].nome}, ${util ? 'os amplificadores precisam receber um pouco de luz para copiar' : `o alcance é de ${dist(20 / V[vidro].a)}`}${amp && !util ? ', e não sobra nada para os amplificadores copiarem' : ''}.`;
    el('erbio').setAttribute('aria-pressed', amp); el('erbio').textContent = `Amplificadores de érbio: ${amp ? 'ligados, um a cada 80 km' : 'desligados'}`; escolhe('vidro', vidro);
  };
  liga('vidro', (v) => { vidro = v; desenha(); }); el('erbio').addEventListener('click', () => { amp = !amp; desenha(); }); el('dist').addEventListener('input', desenha); desenha();
}

{ // 4. Limite de Shockley e Queisser, com o Sol como corpo negro de 5.778 K e célula a 300 K
  const K = 8.617e-5, TS = 5778, TC = 300, F = 2.165e-5; // F: fração do céu ocupada pelo Sol
  const soma = (f, a, b, n = 600) => { const h = (b - a) / n; let s = 0; for (let i = 0; i < n; i++) s += f(a + (i + .5) * h); return s * h; };
  const fluxo = (T) => (e) => e * e / (Math.exp(e / (K * T)) - 1), energia = (T) => (e) => e ** 3 / (Math.exp(e / (K * T)) - 1);
  const TOTAL = soma(energia(TS), .001, 12, 3000);
  const conta = (g) => {
    const passa = soma(energia(TS), .001, g) / TOTAL, sobe = soma(fluxo(TS), g, 12, 1500), util = g * sobe / TOTAL, j0 = soma(fluxo(TC), g, g + 1), js = F * sobe; let p = 0;
    for (let v = 0; v < g; v += .002) { const x = v * (js - j0 * (Math.exp(v / (K * TC)) - 1)); if (x > p) p = x; }
    const ele = p / (F * TOTAL); return { passa, calor: 1 - passa - util, outras: util - ele, ele };
  };
  const M = { '0.67': 'Germânio', '1.12': 'Silício', '1.42': 'Arseneto de gálio', '3.4': 'Nitreto de gálio' };
  const curva = Array.from({ length: 63 }, (_, i) => { const g = .5 + i * .05; return [g, conta(g).ele]; }), topo = Math.max(...curva.map((c) => c[1]));
  const desenha = (mexeu) => {
    const g = +el('rampa').value, r = conta(g), X0 = 20, L = 600; let x = X0, s = '';
    el('rampa-v').textContent = `${virgula(g, 2)} eV`;
    for (const [v, cor, t] of [[r.passa, '#b9c3d1', 'atravessa'], [r.calor, CORAL, 'vira calor'], [r.outras, '#e8c9a0', 'outras'], [r.ele, MAR, 'eletricidade']]) { const w = v * L; s += `<rect x="${x}" y="30" width="${w}" height="56" fill="${cor}"/>`; if (w > 92) s += `<text x="${x + w / 2}" y="64" text-anchor="middle" font-size="16" font-weight="700" fill="${cor === CORAL || cor === MAR ? '#fff' : NOITE}">${t}</text>`; x += w; }
    const GX = (e) => 60 + (e - .5) / 3.1 * 550, GY = (v) => 255 - v / .35 * 125;
    s += `<path d="M60 125V255H610" fill="none" stroke="${CINZA}" stroke-width="2"/><path d="${curva.map((c, i) => `${i ? 'L' : 'M'}${GX(c[0])} ${GY(c[1])}`).join('')}" fill="none" stroke="${MAR}" stroke-width="4"/><circle cx="${GX(g)}" cy="${GY(r.ele)}" r="8" fill="${NOITE}"/>` + texto(20, 20, 'Para onde vai a energia do Sol') + texto(610, 285, 'altura da rampa', 'text-anchor="end"') + `<text transform="translate(42 190) rotate(-90)" text-anchor="middle" font-size="16" fill="${NOITE}">aproveita</text>`;
    el('reparte').innerHTML = s; const pc = (v) => `${Math.round(v * 100)}%`, nome = Object.keys(M).find((k) => Math.abs(k - g) < .005);
    el('reparte-v').textContent = `${nome ? `${M[nome]}: n` : 'N'}o máximo, ${pc(r.ele)} vira eletricidade. ${pc(r.passa)} da energia atravessa e ${pc(r.calor)} vira calor. ` + (!mexeu ? 'Mude a altura da rampa.' : r.ele > topo - .004 ? 'Você está no topo da curva. Nenhuma célula simples passa disso.' : nome === '1.12' ? 'Quase no topo, e é feito de um dos elementos mais comuns da Terra.' : nome === '3.4' ? 'O herói do LED azul é um péssimo painel: a rampa é alta demais para a luz do Sol.' : g < 1.2 ? 'O calor é a maior perda. Suba a rampa.' : 'Muita luz passa direto. Desça a rampa.');
    escolhe('material', nome);
  };
  liga('material', (v) => { el('rampa').value = v; desenha(true); }); el('rampa').addEventListener('input', () => desenha(true)); desenha(false);
}

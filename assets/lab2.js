// Laboratório do capítulo 2. Cada experimento está num bloco independente.
const el = (id) => document.getElementById(id);
const num = (x, c = 1) => x.toFixed(c).replace('.', ',');
const milhar = (x) => Math.round(x).toLocaleString('pt-BR');
const escolhe = (atr, valor) => document.querySelectorAll(`[data-${atr}]`).forEach((b) => b.setAttribute('aria-pressed', b.dataset[atr] === String(valor)));

const corDaOnda = (w) => { // cor aproximada de um comprimento de onda, em nanômetros
  if (w < 380 || w > 750) return null;
  let r = 0, g = 0, b = 0;
  if (w < 440) { r = (440 - w) / 60; b = 1; } else if (w < 490) { g = (w - 440) / 50; b = 1; }
  else if (w < 510) { g = 1; b = (510 - w) / 20; } else if (w < 580) { r = (w - 510) / 70; g = 1; }
  else if (w < 645) { r = 1; g = (645 - w) / 65; } else r = 1;
  const f = w < 420 ? .35 + .65 * (w - 380) / 40 : w > 700 ? .35 + .65 * (750 - w) / 50 : 1;
  return `rgb(${[r, g, b].map((c) => Math.round(255 * (f * c) ** .8)).join(' ')})`;
};
const nomeDaCor = (w) => w < 380 ? 'ultravioleta' : w < 440 ? 'violeta' : w < 490 ? 'azul' : w < 510 ? 'azul-esverdeada' : w < 565 ? 'verde' : w < 590 ? 'amarela' : w < 625 ? 'laranja' : w <= 750 ? 'vermelha' : 'infravermelha';

{ // 1. O termômetro de cores: lei de Planck e aproximação de Rayleigh-Jeans, por comprimento de onda
  const C2 = 1.4388e7, X0 = 40, X1 = 620, Y0 = 290, ALT = 235, MAX = 3000; // C2 em nm·K
  const planck = (l, T) => 1 / (l ** 5 * Math.expm1(C2 / (l * T)));
  const classica = (l, T) => T / (l ** 4 * C2);
  const x = (l) => X0 + l / MAX * (X1 - X0);
  let mostra = false;
  const paraT = (v) => Math.round(300 * 40 ** (v / 1000)), paraV = (T) => Math.round(1000 * Math.log(T / 300) / Math.log(40));
  const cor = (T) => { // cor aparente (ajuste de Tanner Helland), apagada abaixo da incandescência
    const t = Math.max(T, 1000) / 100, lim = (v) => Math.max(0, Math.min(255, v));
    const r = t <= 66 ? 255 : lim(329.7 * (t - 60) ** -.1332), g = lim(t <= 66 ? 99.47 * Math.log(t) - 161.12 : 288.12 * (t - 60) ** -.0755);
    const b = t >= 66 ? 255 : t <= 19 ? 0 : lim(138.52 * Math.log(t - 10) - 305.04), f = Math.max(0, Math.min(1, (T - 750) / 700));
    return `rgb(${[r, g, b].map((c, i) => Math.round([52, 54, 60][i] * (1 - f) + c * f)).join(' ')})`;
  };
  let faixa = ''; for (let w = 380; w < 750; w += 10) faixa += `<rect x="${x(w)}" y="40" width="${x(10) - X0 + .5}" height="250" fill="${corDaOnda(w)}" opacity=".3"/>`;
  const desenha = () => {
    const T = paraT(+el('tk').value), pico = 2.898e6 / T, topo = planck(pico, T);
    const linha = (f) => { let d = ''; for (let l = 60; l <= MAX; l += 10) { const v = f(l, T) / topo; if (v < 1.12) d += (d ? 'L' : 'M') + x(l).toFixed(1) + ' ' + (Y0 - v * ALT).toFixed(1); } return d; };
    el('tk-v').textContent = `${milhar(T - 273)} °C (${milhar(T)} kelvins)`;
    el('curva').innerHTML = `${faixa}<g font-size="14" fill="#566072"><text x="${x(565)}" y="30" text-anchor="middle">luz visível</text><text class="largo" x="${x(180)}" y="30" text-anchor="middle">ultravioleta</text><text x="${x(1700)}" y="30">infravermelho</text>${[0, 1000, 2000, 3000].map((l) => `<text x="${x(l)}" y="310" text-anchor="${l === MAX ? 'end' : 'middle'}">${milhar(l)}</text>`).join('')}<text x="${x(1500)}" y="338" text-anchor="middle">comprimento de onda (nanômetros)</text></g>
<path d="M${X0} ${Y0}H${X1}" stroke="#1b2a4a"/>${mostra ? `<path d="${linha(classica)}" fill="none" stroke="#1b2a4a" stroke-width="2.5" stroke-dasharray="7 5"/>` : ''}<path d="${linha(planck)}" fill="none" stroke="#c8553d" stroke-width="4"/>
<circle cx="545" cy="110" r="46" fill="${cor(T)}" stroke="#1b2a4a" stroke-width="2"/>`;
    const onde = pico > 10000 ? `${num(pico / 1000, 0)} micrômetros` : pico > MAX ? `${num(pico / 1000)} micrômetros` : `${milhar(pico)} nanômetros`;
    el('cor-v').textContent = (pico > MAX ? `O pico está no infravermelho, em ${onde}, fora do desenho. ` : `O pico está em ${onde}, ${pico < 380 ? 'no ultravioleta' : pico > 750 ? 'no infravermelho' : 'dentro da luz visível'}. `)
      + (T < 320 ? 'Você também brilha, só que numa luz que os olhos não veem. Uma câmera térmica vê.' : T < 800 ? 'Já emite muito calor, mas ainda parece apagado.' : T < 1500 ? 'Só a cauda da curva alcança o vermelho: é a cor do ferro em brasa.' : T < 3500 ? 'A maior parte da energia vira calor, não luz. Por isso a lâmpada antiga gastava tanto.' : T < 7500 ? 'O pico cruza a luz visível, e todas as cores saem juntas: o resultado parece branco.' : 'O azul vence o vermelho: é a cor das estrelas mais quentes.')
      + (mostra ? ' A linha tracejada concorda com a experiência nas ondas longas e dispara para o infinito nas curtas. É a catástrofe do ultravioleta.' : '');
  };
  el('tk').addEventListener('input', desenha);
  document.querySelectorAll('[data-tk]').forEach((b) => b.addEventListener('click', () => { el('tk').value = paraV(+b.dataset.tk); desenha(); }));
  el('classica').addEventListener('click', () => { mostra = !mostra; el('classica').setAttribute('aria-pressed', mostra); el('classica').textContent = mostra ? 'Esconder a previsão clássica' : 'Mostrar a previsão da física clássica'; desenha(); });
  desenha();
}

{ // 2. Efeito fotoelétrico: energia do elétron = energia do quantum menos a energia de extração do metal
  const metais = { cesio: ['césio', 2.1], potassio: ['potássio', 2.3], zinco: ['zinco', 4.3] };
  const c = el('placa'), g = c.getContext('2d'), CHAO = 205;
  let metal = 'potassio', luz = [], eletrons = [];
  const estado = () => { const w = +el('onda').value, f = +el('forca').value, e = 1239.84 / w; return { w, f, e, k: e - metais[metal][1] }; };
  const desenha = () => {
    const { w } = estado();
    g.fillStyle = '#0f1830'; g.fillRect(0, 0, 640, 250);
    g.fillStyle = '#8b95a8'; g.fillRect(90, CHAO, 460, 26); g.fillStyle = '#5b6475'; g.fillRect(90, CHAO + 26, 460, 8);
    g.fillStyle = corDaOnda(w) || (w < 380 ? '#cbb8ff' : '#a05a50');
    luz.forEach((p) => { g.beginPath(); g.arc(p.x, p.y, 5, 0, 7); g.fill(); });
    g.fillStyle = '#ffd97a'; eletrons.forEach((p) => { g.beginPath(); g.arc(p.x, p.y, 4, 0, 7); g.fill(); });
    g.font = '20px Sans, Arial, sans-serif'; g.fillStyle = '#ffd97a'; g.fillText('elétrons', 548, 28); g.fillStyle = '#fff'; g.fillText('luz', 14, 28);
  };
  const conta = () => {
    const { w, f, e, k } = estado(), [nome, extrai] = metais[metal];
    escolhe('metal', metal);
    el('onda-v').textContent = `${nomeDaCor(w)}, ${w} nanômetros`; el('forca-v').textContent = f === 0 ? 'apagada' : f + ' de 10';
    el('foto-v').textContent = f === 0 ? 'Sem luz, nada acontece.' : `Cada pacote desta luz carrega ${num(e)} elétrons-volt. O ${nome} cobra ${num(extrai)} para soltar um elétron. ` +
      (k <= 0 ? (f > 6 ? 'Muita luz, nenhum elétron: pacotes pequenos não se somam.' : 'O pacote não paga a conta, e nenhum elétron sai.') : `Os elétrons saem com até ${num(k)} de sobra. ${f < 4 ? 'São poucos, mas saem na hora.' : 'Mais intensidade solta mais elétrons, sem torná-los mais rápidos.'}`);
    if (k <= 0) eletrons = [];
    desenha();
  };
  const avanca = () => {
    const { f, k } = estado();
    if (Math.random() < f * .06) luz.push({ x: 60 + Math.random() * 300, y: -8 });
    luz.forEach((p) => { p.x += 2.2; p.y += 4.2; });
    luz = luz.filter((p) => { if (p.y < CHAO) return true; if (k > 0 && Math.random() < .6) { const v = 1.2 + 2.6 * Math.sqrt(k); eletrons.push({ x: p.x, y: CHAO - 4, vx: v * (.25 + Math.random() * .5), vy: -v }); } return false; });
    eletrons.forEach((p) => { p.x += p.vx; p.y += p.vy; }); eletrons = eletrons.filter((p) => p.y > -8 && p.x < 650);
  };
  ['onda', 'forca'].forEach((i) => el(i).addEventListener('input', conta));
  document.querySelectorAll('[data-metal]').forEach((b) => b.addEventListener('click', () => { metal = b.dataset.metal; conta(); }));
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) { const quadro = () => { luz = []; eletrons = []; for (let i = 0; i < 200; i++) avanca(); conta(); }; ['onda', 'forca'].forEach((i) => el(i).addEventListener('input', quadro)); document.querySelectorAll('[data-metal]').forEach((b) => b.addEventListener('click', quadro)); quadro(); }
  else {
    let visivel = false, ultimo = 0; new IntersectionObserver((e) => { visivel = e[0].isIntersecting; }).observe(c);
    const passo = (t) => { if (visivel && t - ultimo > 15) { ultimo = t; avanca(); desenha(); } requestAnimationFrame(passo); }; requestAnimationFrame(passo); conta();
  }
}

{ // 3. O gás misterioso: linhas visíveis mais fortes, em nanômetros
  const gases = { hidrogenio: ['Hidrogênio', [410.2, 434, 486.1, 656.3]], helio: ['Hélio', [447.1, 471.3, 492.2, 501.6, 587.6, 667.8, 706.5]], sodio: ['Sódio', [589, 589.6]], mercurio: ['Mercúrio', [404.7, 435.8, 546.1, 577, 579.1]], neonio: ['Neônio', [540.1, 585.2, 594.5, 603, 609.6, 614.3, 621.7, 626.6, 633.4, 640.2, 650.7, 659.9, 692.9, 703.2]] };
  const x = (w) => (w - 390) / 330 * 640, chaves = Object.keys(gases);
  const linhas = (l) => `<rect width="640" height="56" fill="#0b1120"/>` + l.map((w) => `<rect x="${x(w) - 1.6}" width="3.2" height="56" fill="${corDaOnda(w)}"/>`).join('');
  let n = 0, resposta = [], marcados = new Set(), feito = false;
  el('gases').innerHTML = chaves.map((k) => `<div class="gas"><button type="button" data-gas="${k}" aria-pressed="false">${gases[k][0]}</button><svg viewBox="0 0 640 56" preserveAspectRatio="none" aria-hidden="true">${linhas(gases[k][1])}</svg></div>`).join('');
  const pinta = () => { document.querySelectorAll('[data-gas]').forEach((b) => b.setAttribute('aria-pressed', marcados.has(b.dataset.gas))); el('conferir').disabled = !marcados.size || feito; };
  const nova = () => {
    n++; marcados = new Set(); feito = false; const antes = resposta.join();
    do { const s = [...chaves].sort(() => Math.random() - .5); resposta = s.slice(0, n < 3 ? 1 : Math.random() < .3 ? 1 : 2); }
    while (resposta.join() === antes || (resposta.includes('sodio') && resposta.includes('helio'))); // a linha do sódio se esconderia na do hélio
    el('gas-n').innerHTML = `<b>Nuvem ${n}</b>`; el('misterio').innerHTML = linhas(resposta.flatMap((k) => gases[k][1])); el('gas-v').textContent = 'De que gás são estas linhas?'; pinta();
  };
  document.querySelectorAll('[data-gas]').forEach((b) => b.addEventListener('click', () => { if (feito) return; const k = b.dataset.gas; if (!marcados.delete(k)) marcados.add(k); pinta(); }));
  el('conferir').addEventListener('click', () => {
    const erro = [...marcados].filter((k) => !resposta.includes(k)), falta = resposta.filter((k) => !marcados.has(k)), nomes = (a) => a.map((k) => gases[k][0].toLowerCase()).join(' e ');
    if (!erro.length && !falta.length) { feito = true; el('gas-v').textContent = `Isso mesmo: ${nomes(resposta)}. Você acaba de descobrir do que é feita uma nuvem sem sair do lugar.`; }
    else el('gas-v').textContent = erro.length ? `Ainda não. Se houvesse ${nomes(erro)}, apareceriam linhas que não estão ali. Compare de novo.` : 'O que você marcou está certo, mas sobraram linhas sem dono. Há outro gás na mistura.';
    pinta();
  });
  el('outra').addEventListener('click', nova); nova();
}

{ // 4. Os degraus do hidrogênio: E = -13,6 / n² (elétrons-volt). Espaçamento do desenho fora de escala.
  const y = [0, 270, 188, 138, 104, 78, 53];
  let de = 3, ate = 1; const achados = new Set();
  const desenha = () => {
    escolhe('de', de); escolhe('ate', ate);
    document.querySelectorAll('[data-ate]').forEach((b) => { b.disabled = +b.dataset.ate >= de; });
    const e = 13.606 * (1 / ate ** 2 - 1 / de ** 2), w = 1239.84 / e, cor = corDaOnda(w);
    if (cor) achados.add(de + '-' + ate);
    const tom = cor || (w < 380 ? '#7b61c9' : '#8a4b42');
    el('degraus').innerHTML = `<g stroke="#1b2a4a" stroke-width="3">${[1, 2, 3, 4, 5, 6].map((n) => `<path d="M90 ${y[n]}H400"/>`).join('')}</g><g font-size="16" fill="#1b2a4a">${[1, 2, 3, 4, 5, 6].map((n) => `<text x="70" y="${y[n] + 5}" text-anchor="end">${n}</text>`).join('')}<text x="90" y="24" fill="#566072" font-size="14">degraus de energia (espaçamento fora de escala)</text></g>
<path d="M245 ${y[de]}V${y[ate] - 10}" stroke="#c8553d" stroke-width="4"/><path d="M236 ${y[ate] - 13}h18l-9 12z" fill="#c8553d"/><circle cx="245" cy="${y[de]}" r="8" fill="#fff" stroke="#c8553d" stroke-width="3"/><circle cx="245" cy="${y[ate]}" r="8" fill="#c8553d"/>
<path d="M430 150${Array.from({ length: 5 }, () => 'q8 -26 16 0t16 0').join('')}" stroke="${tom}" stroke-width="5" fill="none"${cor ? '' : ' stroke-dasharray="6 6"'}/><text x="510" y="195" text-anchor="middle" font-size="16" fill="#1b2a4a">${milhar(w)} nanômetros</text>`;
    el('bohr-v').textContent = `Do ${de} ao ${ate}: ${cor ? `luz ${nomeDaCor(w)}, visível.` : w < 380 ? 'luz ultravioleta, invisível. A queda foi grande demais.' : 'luz infravermelha, invisível. A queda foi pequena demais.'} ` + (achados.size === 4 ? 'Você encontrou as quatro linhas visíveis do hidrogênio. O que elas têm em comum?' : `Linhas visíveis encontradas: ${achados.size} de 4.`);
  };
  document.querySelectorAll('[data-de]').forEach((b) => b.addEventListener('click', () => { de = +b.dataset.de; if (ate >= de) ate = de - 1; desenha(); }));
  document.querySelectorAll('[data-ate]').forEach((b) => b.addEventListener('click', () => { ate = +b.dataset.ate; desenha(); }));
  desenha();
}

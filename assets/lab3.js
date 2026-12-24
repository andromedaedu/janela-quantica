// Laboratório do capítulo 3. Cada experimento está num bloco independente.
const el = (id) => document.getElementById(id);
const num = (x, c = 1) => x.toFixed(c).replace('.', ',');
const milhar = (x) => Math.round(x).toLocaleString('pt-BR');
const escolhe = (atr, valor) => document.querySelectorAll(`[data-${atr}]`).forEach((b) => b.setAttribute('aria-pressed', b.dataset[atr] === String(valor)));

{ // 1. Dupla fenda: duas ondas gaussianas que se somam (com interferência) ou não (com registro da fenda)
  const c = el('tela'), g = c.getContext('2d'), A = 100, S = 64, K = .2, COL = 80;
  let total = 0, espia = false, contagem = Array(COL).fill(0);
  const chance = (x) => { const a = Math.exp(-((x - A) ** 2) / (2 * S * S)), b = Math.exp(-((x + A) ** 2) / (2 * S * S)); return a + b + (espia ? 0 : 2 * Math.sqrt(a * b) * Math.cos(K * x)); };
  const sorteia = () => { for (;;) { const x = Math.random() * 640 - 320; if (Math.random() * 4 < chance(x)) return x; } };
  const barras = () => { g.fillStyle = '#e3eff1'; g.fillRect(0, 210, 640, 90); const m = Math.max(...contagem, 6); g.fillStyle = '#1f7a8c'; contagem.forEach((n, i) => g.fillRect(i * 8 + 1, 300 - n / m * 82, 6, n / m * 82)); };
  const limpa = () => { total = 0; contagem.fill(0); g.fillStyle = '#0b1120'; g.fillRect(0, 0, 640, 210); barras(); el('fendas-v').textContent = 'A tela está vazia. Onde vai cair o primeiro elétron?'; };
  const fala = (n) => {
    el('fendas-v').textContent = `${milhar(total)} ${total === 1 ? 'elétron' : 'elétrons'} na tela. ` + (total < 60 ? (n === 1 ? 'Um ponto só. Você acertou onde ele cairia?' : 'Ainda não dá para ver desenho nenhum.') : total < 600 ? 'Algo começa a aparecer. Dispare mais.'
      : espia ? 'Com o registro ligado, as faixas sumiram. Sobraram dois montes, um atrás de cada fenda.' : 'As faixas apareceram, e há lugares onde quase nenhum elétron cai. Cada um chegou sozinho. Ligue o detector das fendas e repita.');
  };
  document.querySelectorAll('[data-tiros]').forEach((b) => b.addEventListener('click', () => {
    const n = +b.dataset.tiros; g.fillStyle = '#ffe08a';
    for (let i = 0; i < n; i++) { const x = sorteia(); total++; contagem[Math.min(COL - 1, Math.floor((x + 320) / 8))]++; const r = n === 1 ? 2.6 : 1.5; g.beginPath(); g.arc(x + 320, 6 + Math.random() * 198, r, 0, 7); g.fill(); }
    barras(); fala(n);
  }));
  el('limpar').addEventListener('click', limpa);
  el('espiar').addEventListener('click', () => { espia = !espia; el('espiar').setAttribute('aria-pressed', espia); el('espiar').textContent = espia ? 'Desligar o detector das fendas' : 'Espiar por qual fenda ele passa'; limpa(); if (espia) el('fendas-v').textContent = 'Agora um detector registra a fenda por onde cada elétron passa. O que muda no desenho? Dispare 1.000.'; });
  limpa();
}

{ // 2. Tunelamento por uma barreira retangular (E = 1 eV); solução exata da equação de Schrödinger
  const E = 1, massa = { eletron: 1, proton: 1836 }; let part = 'eletron';
  const dados = () => { const L = +el('larg').value / 10, U = +el('alt').value / 10, k = 5.123 * Math.sqrt(massa[part] * (U - E)); const kL = k * L; return { L, U, kL, logT: kL > 15 ? Math.log10(16 * E * (U - E) / (U * U)) - 2 * kL / Math.LN10 : -Math.log10(1 + U * U * Math.sinh(kL) ** 2 / (4 * E * (U - E))) }; };
  const umDigito = (x) => { const p = 10 ** Math.floor(Math.log10(x)); return Math.round(x / p) * p; };
  const desenha = () => {
    const { L, U, kL, logT } = dados(), x0 = 270, x1 = x0 + 14 + L * 70, meio = 150, h = U * 26, passa = 10 ** (logT / 2);
    escolhe('part', part); el('larg-v').textContent = `${num(L)} nanômetro${L >= 2 ? 's' : ''}`; el('alt-v').textContent = `${num(U)} elétrons-volt`;
    let d = ''; const lam = part === 'eletron' ? .16 : .42;
    for (let x = 10; x <= 630; x += 1.5) { let y; if (x < x0) y = 44 * Math.cos((x - x0) * lam); else if (x < x1) y = 44 * Math.exp(-Math.min(kL, 40) * (x - x0) / (x1 - x0)); else y = 44 * passa * Math.cos((x - x1) * lam); d += (d ? 'L' : 'M') + x + ' ' + (meio - y).toFixed(1); }
    el('barreira').innerHTML = `<rect x="${x0}" y="${210 - h - 26}" width="${x1 - x0}" height="${h + 26}" fill="#b9c3d1"/><path d="M10 210H630" stroke="#1b2a4a" stroke-width="2"/><path d="M10 150H630" stroke="#566072" stroke-dasharray="4 5"/><path d="${d}" fill="none" stroke="#c8553d" stroke-width="3"/><g font-size="14" fill="#566072"><text x="10" y="232">a onda chega</text><text x="${(x0 + x1) / 2}" y="232" text-anchor="middle">barreira</text><text x="630" y="232" text-anchor="end">o que sobra</text></g>`;
    el('tunel-v').textContent = 'Quantas vão atravessar? Lance e veja.';
  };
  el('lancar').addEventListener('click', () => {
    const { logT } = dados(), media = 1e6 * 10 ** logT;
    let n = 0; // sorteio de Poisson (médias pequenas) ou normal (médias grandes)
    if (media < 30) { let p = Math.exp(-media), s = p, u = Math.random(); while (u > s && n < 200) { n++; p *= media / n; s += p; } }
    else n = Math.max(0, Math.min(1e6, Math.round(media + Math.sqrt(media * (1 - 10 ** logT)) * Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random()))));
    const nome = part === 'eletron' ? 'elétrons' : 'prótons', raro = Math.round(-logT);
    el('tunel-v').textContent = `De 1.000.000 de ${nome}, ${n === 0 ? 'nenhum atravessou' : n === 1 ? '1 atravessou' : milhar(n) + ' atravessaram'}. ` + (logT > -3 ? `É uma chance de ${num(100 * 10 ** logT, logT > -1 ? 0 : logT > -2 ? 1 : 2)}%. Pela física clássica, seria zero.` : raro < 12 ? `A chance é de cerca de 1 em ${milhar(umDigito(10 ** -logT))}. Pequena, mas não é zero.` : `A chance é menor que 1 dividido por 1 seguido de ${milhar(Math.floor(-logT))} zeros. Na prática, a parede venceu.`);
  });
  ['larg', 'alt'].forEach((i) => el(i).addEventListener('input', desenha));
  document.querySelectorAll('[data-part]').forEach((b) => b.addEventListener('click', () => { part = b.dataset.part; desenha(); }));
  desenha();
}

{ // 3. Spin: medidas sucessivas (Stern-Gerlach)
  const N = 1000; let meio = 'nada', aposta = null;
  const ima = (x, eixo, nome) => `<rect x="${x}" y="70" width="96" height="70" rx="6" fill="${eixo === 'h' ? '#1f7a8c' : '#c8553d'}"/><path d="${eixo === 'h' ? `M${x + 26} 105h44m-9 -8l9 8l-9 8m-26 -16l-9 8l9 8` : `M${x + 48} 85v40m-8 -9l8 9l8 -9m-16 -22l8 -9l8 9`}" stroke="#fff" stroke-width="3" fill="none"/><text x="${x + 48}" y="162" text-anchor="middle" font-size="14" fill="#1b2a4a">${nome}</text>`;
  const desenha = (cima) => {
    escolhe('meio', meio); escolhe('spin', aposta); el('soltar3').disabled = !aposta;
    const tem = cima !== undefined, a = tem ? cima / N : 0, xs = meio === 'nada' ? [60, 340] : [40, 200, 360];
    el('imas').innerHTML = `<path d="M8 105H${xs.at(-1) + 96}" stroke="#d19a00" stroke-width="4" stroke-dasharray="3 7" stroke-linecap="round"/>` + ima(xs[0], 'v', 'primeira') + (meio === 'nada' ? '' : ima(xs[1], meio[0], meio === 'vertical' ? 'vertical' : 'horizontal')) + ima(xs.at(-1), 'v', 'última')
      + `<g font-size="15" fill="#1b2a4a"><text x="500" y="52">cima${tem ? ': ' + cima : ''}</text><text x="500" y="142">baixo${tem ? ': ' + (N - cima) : ''}</text><rect x="500" y="60" width="130" height="26" fill="#fff"/><rect x="500" y="150" width="130" height="26" fill="#fff"/>${tem ? `<rect x="500" y="60" width="${130 * a}" height="26" fill="#c8553d"/><rect x="500" y="150" width="${130 * (1 - a)}" height="26" fill="#1b2a4a"/>` : ''}</g>`;
    if (!tem) el('spin-v').textContent = aposta ? 'Aposta feita. Solte os átomos.' : 'Faça a sua aposta antes de soltar os átomos.';
  };
  document.querySelectorAll('[data-meio]').forEach((b) => b.addEventListener('click', () => { meio = b.dataset.meio; aposta = null; desenha(); }));
  document.querySelectorAll('[data-spin]').forEach((b) => b.addEventListener('click', () => { aposta = b.dataset.spin; desenha(); }));
  el('soltar3').addEventListener('click', () => {
    let cima = N; if (meio === 'horizontal') { cima = 0; for (let i = 0; i < N; i++) cima += Math.random() < .5; }
    desenha(cima); const certo = meio === 'horizontal' ? 'metade' : 'todos';
    el('spin-v').textContent = `De ${milhar(N)} átomos que passaram, ${milhar(cima)} saíram para cima. ${aposta === certo ? 'Você acertou. ' : 'Não foi como você apostou. '}` + { nada: 'Perguntar duas vezes a mesma coisa dá a mesma resposta. Agora ponha um ímã no meio.', vertical: 'A pergunta do meio era a mesma, e a resposta se manteve. Tente com o ímã deitado.', horizontal: 'Todos tinham respondido "para cima" no começo. A pergunta horizontal apagou essa resposta.' }[meio];
  });
  desenha();
}

{ // 4. A casa sempre ganha: chance de 50%, prêmio de 1,8 vez a aposta (retorno médio de 90%)
  const X0 = 118, X1 = 625, Y0 = 20, Y1 = 285;
  const reais = (v) => (v < 0 ? '−' : '') + 'R$ ' + milhar(Math.abs(v));
  const rotulos = () => { el('valor-v').textContent = `R$ ${el('valor').value} por semana`; el('anos-v').textContent = el('anos').value === '1' ? '1 ano' : `${el('anos').value} anos`; };
  const moldura = (min, max, sem, dentro) => {
    const y = (v) => Y0 + (max - v) / (max - min) * (Y1 - Y0);
    el('saldos').innerHTML = `<rect x="${X0}" y="${Y0}" width="${X1 - X0}" height="${Y1 - Y0}" fill="#fff"/>${dentro(y, (s) => X0 + s / sem * (X1 - X0))}<path d="M${X0} ${y(0)}H${X1}" stroke="#1b2a4a" stroke-width="2"/><g font-size="14" fill="#566072"><text x="${X0 - 8}" y="${y(0) + 5}" text-anchor="end">R$ 0</text><text x="${X0 - 8}" y="${Y0 + 12}" text-anchor="end">${reais(max)}</text><text x="${X0 - 8}" y="${Y1}" text-anchor="end">${reais(min)}</text><text x="${X1}" y="308" text-anchor="end">semana ${milhar(sem)}</text><text x="${X0}" y="308">começo</text></g>`;
  };
  const joga = (gente) => {
    const v = +el('valor').value, sem = 52 * +el('anos').value, cada = Math.max(1, Math.floor(sem / 104)), linhas = [], fins = []; let min = 0, max = 0;
    for (let p = 0; p < gente; p++) { let s = 0; const l = [0]; for (let i = 1; i <= sem; i++) { s += Math.random() < .5 ? .8 * v : -v; if (i % cada === 0 || i === sem) { l.push(s); if (p < 60) { min = Math.min(min, s); max = Math.max(max, s); } } } fins.push(s); if (p < 60) linhas.push(l); }
    const media = fins.reduce((a, b) => a + b, 0) / gente, folga = v * 2; min -= folga; max += folga;
    moldura(min, max, sem, (y, x) => linhas.map((l) => `<path d="M${l.map((s, i) => x(Math.min(sem, i * cada)).toFixed(1) + ' ' + y(s).toFixed(1)).join('L')}" fill="none" stroke="#1f7a8c" stroke-width="${gente === 1 ? 3 : 1}" opacity="${gente === 1 ? 1 : .35}"/>`).join('') + (gente > 1 ? `<path d="M${x(0)} ${y(0)}L${x(sem)} ${y(media)}" stroke="#c8553d" stroke-width="4"/><text x="${x(sem) - 6}" y="${y(media) - 10}" text-anchor="end" font-size="15" font-weight="700" fill="#c8553d" stroke="#fff" stroke-width="5" paint-order="stroke">média</text>` : ''));
    const ganhou = fins.filter((s) => s > 0).length, casa = -fins.reduce((a, b) => a + b, 0);
    el('casa-v').textContent = gente === 1 ? `Você apostou R$ ${milhar(v * sem)} no total e terminou com ${fins[0] > 0 ? `R$ ${milhar(fins[0])} de lucro. Foi sorte: jogue de novo algumas vezes.` : fins[0] < 0 ? `R$ ${milhar(-fins[0])} de prejuízo. Jogue de novo: às vezes dá lucro, e é isso que prende.` : 'saldo zero.'}`
      : `${milhar(ganhou)} pessoas de mil terminaram no lucro. Em média, cada uma perdeu R$ ${milhar(-media)}, e a casa ficou com R$ ${milhar(casa)}. O desenho mostra 60 delas. ${el('anos').value < 5 ? 'Aumente o tempo e veja quantas sobram no lucro.' : 'Repita: os nomes mudam, a conta da casa quase não muda.'}`;
  };
  const zera = () => { rotulos(); moldura(-200, 200, 52 * +el('anos').value, () => ''); el('casa-v').textContent = 'Quanto você acha que sobra no fim?'; };
  ['valor', 'anos'].forEach((i) => el(i).addEventListener('input', zera));
  document.querySelectorAll('[data-gente]').forEach((b) => b.addEventListener('click', () => joga(+b.dataset.gente)));
  zera();
}

// Laboratório do capítulo 5. Cada experimento está num bloco independente.
const el = (id) => document.getElementById(id);
const escolhe = (atr, valor) => document.querySelectorAll(`[data-${atr}]`).forEach((b) => b.setAttribute('aria-pressed', b.dataset[atr] === String(valor)));
const liga = (atr, f) => document.querySelectorAll(`[data-${atr}]`).forEach((b) => b.addEventListener('click', () => f(b.dataset[atr])));
const virgula = (x, casas) => x.toFixed(casas).replace('.', ',');
const NOITE = '#1b2a4a', MAR = '#1f7a8c', CORAL = '#c8553d', CINZA = '#566072';
// Escreve números grandes com dois algarismos: 4,9 trilhões, 120 mil
const extenso = (x) => {
  const p = 10 ** (Math.floor(Math.log10(x)) - 1), r = Math.round(x / p) * p;
  for (const [v, um, mais] of [[1e15, 'quatrilhão', 'quatrilhões'], [1e12, 'trilhão', 'trilhões'], [1e9, 'bilhão', 'bilhões'], [1e6, 'milhão', 'milhões'], [1e3, 'mil', 'mil']])
    if (r >= v) { const q = Math.round(r / v * 10) / 10; return (v === 1e3 && q === 1 ? '' : q.toLocaleString('pt-BR') + ' ') + (q < 2 ? um : mais); }
  return Math.round(r).toLocaleString('pt-BR');
};
const de = (t) => (/lh/.test(t) ? t + ' de' : t);

{ // 1. Elétrons livres num semicondutor puro: n = n300 (T/300)^1,5 exp[-(Eg/2k)(1/T - 1/300)]
  const K = 8.617e-5, M = {
    cobre: { nome: 'cobre', vao: 0 }, germanio: { nome: 'germânio', vao: .67, n: 2e13, at: 4.4e22 },
    silicio: { nome: 'silício', vao: 1.12, n: 1e10, at: 5e22 }, diamante: { nome: 'diamante', vao: 5.5, n: 2e-27, at: 1.76e23 } };
  let mat = 'silicio';
  const desenha = () => {
    const c = +el('calor').value, T = c + 273, m = M[mat], N = 16, bola = (x, y, vaga) => `<circle cx="${x}" cy="${y}" r="9" fill="${vaga ? '#fff' : NOITE}" stroke="${vaga ? CORAL : NOITE}" stroke-width="3"/>`, X = (i) => 92 + i * 32;
    el('calor-v').textContent = `${String(c).replace('-', '−')} °C`; let s, txt;
    if (!m.vao) {
      s = `<rect x="70" y="70" width="520" height="195" fill="#fff" stroke="${MAR}" stroke-width="2"/>` + [0, 1, 2].map((l) => Array.from({ length: N }, (_, i) => bola(X(i), 245 - l * 28)).join('')).join('') + `<path d="M190 130H450" stroke="${MAR}" stroke-width="4"/><path d="M450 120l20 10-20 10z" fill="${MAR}"/><text x="330" y="112" text-anchor="middle" font-size="17" fill="${MAR}">há espaço para circular</text>`;
      txt = 'No cobre, os elétrons já têm lugar para andar, em qualquer temperatura. Há mais ou menos um elétron livre para cada átomo. Esquentar não ajuda: até atrapalha um pouco.';
    } else {
      const n = m.n * (T / 300) ** 1.5 * Math.exp(-m.vao / (2 * K) * (1 / T - 1 / 300)), razao = m.at / n, nenhum = razao > 1e18;
      const sobe = nenhum ? 0 : Math.max(1, Math.min(9, Math.round(14 - Math.log10(razao)))), y0 = 200, alto = y0 - 46 - Math.min(m.vao * 34 + 18, 130);
      const quem = (i) => i % 2 === 1 && (i - 1) / 2 < sobe || (sobe > 8 && i === 0);
      s = `<rect x="70" y="${y0}" width="520" height="70" fill="#fff" stroke="${MAR}" stroke-width="2"/><rect x="70" y="${alto}" width="520" height="40" fill="#fff" stroke="${MAR}" stroke-width="2"/>` + Array.from({ length: N }, (_, i) => bola(X(i), 250) + bola(X(i), 220, quem(i)) + (quem(i) ? bola(X(i), alto + 20) + `<path d="M${X(i)} 207V${alto + 46}" stroke="${CORAL}" stroke-width="2" stroke-dasharray="4 4"/>` : '')).join('') + `<path d="M50 ${alto + 40}V${y0}" stroke="${CINZA}" stroke-width="2"/><text x="42" y="${(alto + 40 + y0) / 2 + 5}" text-anchor="end" font-size="16" fill="${CINZA}">vão</text>`;
      txt = nenhum ? `Nem um elétron sobe. No diamante, o vão é largo demais, e você poderia examinar um cristal inteiro sem achar um elétron livre. É um isolante.` : `No ${m.nome} puro, a ${el('calor-v').textContent}, há um elétron livre para cada ${de(extenso(razao))} átomos. ${razao > 1e11 ? 'É muito pouco.' : razao > 1e7 ? 'Ainda é pouco, mas já dá para medir uma corrente.' : 'O material já conduz bem.'}`;
    }
    el('andares').innerHTML = s; el('andares-v').textContent = txt; escolhe('mat', mat);
  };
  liga('mat', (v) => { mat = v; desenha(); }); el('calor').addEventListener('input', desenha); desenha();
}

{ // 2. Dopagem: condutividade em relação ao silício puro a 300 K
  const NI = 1e10, AT = 5e22, MN = 1300, MP = 440; let imp = 'fosforo', achou = false;
  const vezes = (dose) => { const d = AT * dose, maior = (d + Math.sqrt(d * d + 4 * NI * NI)) / 2, menor = NI * NI / maior; return (imp === 'fosforo' ? maior * MN + menor * MP : maior * MP + menor * MN) / (NI * (MN + MP)); };
  const desenha = (mexeu) => {
    const e = +el('dose').value, r = vezes(10 ** e), X = 40, L = 560, W = Math.max(0, Math.min(1, Math.log10(r) / 8)) * L, cor = imp === 'fosforo' ? '#d19a00' : CORAL, dose = extenso(10 ** -e);
    el('dose-v').textContent = `1 átomo de ${imp === 'fosforo' ? 'fósforo' : 'boro'} para cada ${dose} de átomos de silício`;
    el('dopado').innerHTML = `<rect x="${X}" y="50" width="${L}" height="50" fill="#fff"/><rect x="${X}" y="50" width="${W}" height="50" fill="${cor}"/>` + [0, 2, 4, 6, 8].map((k) => `<path d="M${X + L * k / 8} 50V108" stroke="${CINZA}" stroke-width="1.5"/><text x="${X + L * k / 8}" y="132" text-anchor="${k === 8 ? 'end' : 'middle'}" font-size="16" fill="${NOITE}">${['1', '', '100', '', '10 mil', '', '1 milhão', '', '100 milhões'][k]}</text>`).join('') + `<text x="${X}" y="32" font-size="18" font-weight="700" fill="${NOITE}">Conduz ${r < 9.95 ? virgula(r, 1) : extenso(r)} ${r < 1.95 ? 'vez' : 'vezes'} o que o puro conduz</text><path d="M${X + L * 3 / 8} 44V106" stroke="${NOITE}" stroke-width="2" stroke-dasharray="5 4"/>`;
    if (r >= 1000 && r < 1300) achou = true;
    el('dopado-v').textContent = !mexeu ? 'Quase nada mudou ainda. Aumente a dose. A linha tracejada marca mil vezes.' : r < 2 ? 'Com tão pouca sujeira, o silício quase não percebe a diferença.' : r < 1000 ? 'Já conduz melhor, mas ainda não chegou à linha tracejada, das mil vezes.' : r < 1300 ? `Achou! Um átomo estranho em ${dose} basta para multiplicar a condução por mil. Agora troque a impureza: a dose é a mesma?` : r > 2e7 ? 'Com muita impureza, o silício começa a se comportar quase como um metal.' : achou ? 'Continue: cada dez vezes mais impureza, dez vezes mais condução.' : 'Passou de mil vezes. Dá para chegar lá com menos.';
    escolhe('imp', imp);
  };
  liga('imp', (v) => { imp = v; desenha(true); }); el('dose').addEventListener('input', () => desenha(true)); desenha(false);
}

{ // 3. Lógica com transistores
  const R = { fila: (a, b) => a && b, lado: (a, b) => a || b, misterio: (a, b) => a !== b }, T = [[false, false], [false, true], [true, false], [true, true]];
  let circ = 'fila', ch = [false, false], visto = {};
  const fio = (d, vivo) => `<path d="${d}" fill="none" stroke="${vivo ? CORAL : NOITE}" stroke-width="${vivo ? 6 : 3}"/>`;
  const chave = (x, y, nome, on) => `<rect x="${x - 34}" y="${y - 30}" width="68" height="60" rx="6" fill="${on ? MAR : '#fff'}" stroke="${MAR}" stroke-width="3"/><text x="${x}" y="${y + 8}" text-anchor="middle" font-size="24" font-weight="700" fill="${on ? '#fff' : MAR}">${nome}</text>`;
  const desenha = () => {
    const [a, b] = ch, on = R[circ](a, b); visto[+a * 2 + +b] = on;
    let meio;
    if (circ === 'fila') meio = fio('M120 105H506', on) + chave(230, 105, 'A', a) + chave(390, 105, 'B', b);
    else if (circ === 'lado') meio = fio('M120 105H190V55H430V105H506', a) + fio('M190 105V155H430V105', b) + fio('M120 105H190M430 105H506', on) + chave(310, 55, 'A', a) + chave(310, 155, 'B', b);
    else meio = fio('M120 105H506', on) + `<rect x="180" y="35" width="260" height="140" rx="8" fill="${NOITE}"/><text x="310" y="122" text-anchor="middle" font-size="52" fill="#fff">?</text>`;
    el('fiacao').innerHTML = fio('M80 105V195H545V135', on) + meio + `<rect x="40" y="80" width="80" height="50" rx="5" fill="#d19a00" stroke="${NOITE}" stroke-width="3"/><text x="80" y="112" text-anchor="middle" font-size="18" font-weight="700" fill="${NOITE}">pilha</text>${on ? '<circle cx="545" cy="105" r="62" fill="#ffd95a" opacity=".45"/>' : ''}<circle cx="545" cy="105" r="38" fill="${on ? '#ffd95a' : '#fff'}" stroke="${NOITE}" stroke-width="3"/><path d="M518 78l54 54M572 78l-54 54" stroke="${NOITE}" stroke-width="3"/>`;
    document.querySelectorAll('[data-chave]').forEach((b2) => { const i = +b2.dataset.chave; b2.textContent = `${'AB'[i]}: ${ch[i] ? 'ligada' : 'desligada'}`; b2.setAttribute('aria-pressed', ch[i]); });
    el('verdade').innerHTML = T.map(([x, y], i) => `<tr${x === a && y === b ? ' style="background:#fff"' : ''}><td>${x ? 1 : 0}</td><td>${y ? 1 : 0}</td><td>${i in visto ? (visto[i] ? '<b>1, acesa</b>' : '0, apagada') : 'falta testar'}</td></tr>`).join('');
    escolhe('circ', circ);
  };
  const aviso = () => { const f = 4 - Object.keys(visto).length; el('circ-v').textContent = f ? `Falta${f > 1 ? 'm' : ''} ${f} ${f > 1 ? 'combinações' : 'combinação'} para completar a tabela.` : 'Tabela completa. Dê o seu palpite.'; };
  liga('circ', (v) => { circ = v; visto = {}; ch = [false, false]; escolhe('regra', null); desenha(); aviso(); });
  liga('chave', (v) => { ch[+v] = !ch[+v]; desenha(); aviso(); });
  liga('regra', (v) => {
    escolhe('regra', v); const completa = Object.keys(visto).length === 4;
    el('circ-v').textContent = v === circ ? (completa ? { fila: 'Isso mesmo. É o "e": a corrente precisa passar pelas duas.', lado: 'Isso mesmo. É o "ou": basta um caminho aberto.', misterio: 'Você decifrou. É o "ou exclusivo": uma ou outra, mas não as duas.' }[circ] : 'Pode ser, mas você ainda não testou tudo. Complete a tabela para ter certeza.') : 'Essa regra não combina com este circuito. Compare com a tabela linha por linha.';
  });
  desenha(); aviso();
}

{ // 4. LED: energia do vão, cor e tensão mínima
  let pilhas = null;
  const cor = (nm) => {
    let r = 0, g = 0, b = 0;
    if (nm < 440) { r = (440 - nm) / 60; b = 1; } else if (nm < 490) { g = (nm - 440) / 50; b = 1; } else if (nm < 510) { g = 1; b = (510 - nm) / 20; } else if (nm < 580) { r = (nm - 510) / 70; g = 1; } else if (nm < 645) { r = 1; g = (645 - nm) / 65; } else r = 1;
    return `rgb(${[r, g, b].map((x) => Math.round(235 * Math.max(0, Math.min(1, x)) ** .8)).join(',')})`;
  };
  const nome = (nm) => nm > 750 ? 'infravermelho' : nm > 620 ? 'vermelho' : nm > 590 ? 'laranja' : nm > 570 ? 'amarelo' : nm > 495 ? 'verde' : nm > 435 ? 'azul' : nm > 380 ? 'violeta' : 'ultravioleta';
  const desenha = () => {
    const E = +el('queda').value, nm = 1240 / E, n = nome(nm), invisivel = nm > 750 || nm < 380, c = invisivel ? '#8a93a1' : cor(nm), on = pilhas && pilhas * 1.5 >= E, y = 215 - (E - .6) * 60;
    el('queda-v').textContent = `${virgula(E, 2)} eV`;
    let onda = 'M170 ' + (y + 215) / 2; for (let x = 0; x <= 150; x += 2) onda += `L${170 + x} ${(y + 215) / 2 + 13 * Math.sin(x * 2 * Math.PI / (nm / 16))}`;
    el('led').innerHTML = `<rect x="40" y="215" width="110" height="30" fill="#fff" stroke="${MAR}" stroke-width="2"/><rect x="40" y="${y - 30}" width="110" height="30" fill="#fff" stroke="${MAR}" stroke-width="2"/><circle cx="95" cy="230" r="9" fill="#fff" stroke="${CORAL}" stroke-width="3"/><circle cx="95" cy="${y - 15}" r="9" fill="${NOITE}"/><path d="M95 ${y}V206" stroke="${NOITE}" stroke-width="3"/><path d="M88 203l7 12 7-12z" fill="${NOITE}"/><path d="${onda}" fill="none" stroke="${c}" stroke-width="4"/><path d="M322 ${(y + 215) / 2 - 9}l16 9-16 9z" fill="${c}"/>`
      + `${on && !invisivel ? `<circle cx="490" cy="110" r="100" fill="${c}" opacity=".25"/><circle cx="490" cy="110" r="72" fill="${c}" opacity=".35"/>` : ''}<path d="M455 160V100a35 35 0 0 1 70 0V160z" fill="${on && !invisivel ? c : '#fff'}" stroke="${NOITE}" stroke-width="3"/><path d="M446 160H534M475 160V235M505 160V225" stroke="${NOITE}" stroke-width="4"/><text x="490" y="256" text-anchor="middle" font-size="17" fill="${NOITE}">${pilhas ? (on ? 'ligado' : 'apagado') : 'sem pilhas'}</text>`;
    const luz = `Fóton de ${Math.round(nm)} nanômetros: ${n}. `;
    el('led-v').textContent = luz + (!pilhas ? 'Agora escolha as pilhas.' : !on ? `Com ${virgula(pilhas * 1.5, 1)} V, os elétrons não ganham energia para uma queda de ${virgula(E, 2)} eV. O LED fica apagado.` : invisivel ? `O LED funciona, mas os seus olhos não veem essa luz. ${nm > 750 ? 'É a dos controles remotos.' : 'É usada para conferir cédulas de dinheiro.'}` : `Com ${virgula(pilhas * 1.5, 1)} V, a energia basta, e o LED acende.`);
    escolhe('pilhas', pilhas);
  };
  liga('pilhas', (v) => { pilhas = +v; desenha(); }); el('queda').addEventListener('input', desenha); desenha();
}

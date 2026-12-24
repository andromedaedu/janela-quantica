// Laboratório do capítulo 10. Cada experimento está num bloco independente.
const el = (id) => document.getElementById(id);
const escolhe = (atr, valor) => document.querySelectorAll(`[data-${atr}]`).forEach((b) => b.setAttribute('aria-pressed', b.dataset[atr] === String(valor)));
const liga = (atr, f) => document.querySelectorAll(`[data-${atr}]`).forEach((b) => b.addEventListener('click', () => f(b.dataset[atr])));
const NOITE = '#1b2a4a', MAR = '#1f7a8c', CORAL = '#c8553d', CINZA = '#566072', CLARO = '#b9d6de';
const texto = (x, y, t, o = '') => `<text x="${x}" y="${y}" font-size="16" fill="${NOITE}" ${o}>${t}</text>`;
const MEIO = 'text-anchor="middle"', sorteia = (n) => Math.floor(Math.random() * n), milhar = (n) => n.toLocaleString('pt-BR');

{ // 1. Cifra de César. FREQ: porcentagem de cada letra nos capítulos 1 a 9 do livro
  const FREQ = [13.71, .97, 4.03, 4.9, 12.83, 1.14, 1.15, 1.01, 6.36, .23, .06, 2.94, 5.3, 5.25, 10.57, 2.83, 1.26, 6.56, 7.49, 4.59, 4.75, 1.29, .04, .29, .04, .42];
  // Para acrescentar uma mensagem, inclua uma linha. Quanto mais longa, mais fácil de quebrar.
  const FRASES = [
    'Um segredo guardado por esperteza dura até aparecer alguém igualmente esperto e com mais tempo para procurar',
    'Os poloneses mostraram aos aliados que a máquina podia ser vencida por três matemáticos com lápis e paciência',
    'A mensagem veste uma fantasia mas continua andando do mesmo jeito e por isso acaba reconhecida na rua',
    'As leis da natureza não têm falhas de fabricação mas os aparelhos que nós construímos têm muitas',
    'Quem acha que talvez esteja sendo visto passa a vigiar a si mesmo sem que ninguém precise mandar',
  ];
  const limpa = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().replace(/[^A-Z .,!?]/g, '');
  const anda = (t, k) => t.replace(/[A-Z]/g, (c) => String.fromCharCode((c.charCodeAt(0) - 65 + k + 26) % 26 + 65));
  let cifrada = '', casas = 0, sua = false, ultima = -1;
  const desenha = () => {
    const v = +el('casas').value; el('casas-v').textContent = v === 1 ? '1 casa' : `${v} casas`;
    const lida = anda(cifrada, -v), so = lida.replace(/[^A-Z]/g, ''), f = Array(26).fill(0); for (const c of so) f[c.charCodeAt(0) - 65] += 100 / so.length;
    el('cif-txt').textContent = lida; let s = '';
    for (let i = 0; i < 26; i++) { const x = 14 + i * 23.6, a = 6 * Math.min(FREQ[i], 20), b = 6 * Math.min(f[i], 20); s += `<rect x="${x}" y="${132 - a}" width="18" height="${a}" fill="${CLARO}"/><rect x="${x}" y="158" width="18" height="${b}" fill="${CORAL}"/>` + texto(x + 9, 151, String.fromCharCode(65 + i), `${MEIO} style="font-size:15px"`); }
    el('cif-g').innerHTML = s + texto(626, 24, 'português', 'text-anchor="end" font-weight="700"') + texto(626, 290, 'a mensagem, com este ajuste', 'text-anchor="end" font-weight="700"');
    el('cif-v').textContent = v === casas ? `Aberta! Eram ${casas} casas.` : sua ? 'A sua mensagem está trancada. Passe o aparelho a alguém e veja se a pessoa consegue abrir.' : 'Procure o encaixe: as barras de baixo devem imitar as de cima, como num espelho.';
  };
  const tranca = (t, minha) => { sua = minha; casas = 1 + sorteia(25); cifrada = anda(limpa(t), casas); el('casas').value = 0; desenha(); };
  const outra = () => { let i; do i = sorteia(FRASES.length); while (i === ultima); ultima = i; tranca(FRASES[i], false); };
  el('casas').addEventListener('input', desenha); el('cif-outra').addEventListener('click', outra);
  el('cif-tranca').addEventListener('click', () => { const t = el('cif-sua').value; if (limpa(t).replace(/[^A-Z]/g, '').length < 5) { el('cif-v').textContent = 'Escreva pelo menos cinco letras.'; return; } el('cif-sua').value = ''; tranca(t, true); });
  outra();
}

{ // 2. Multiplicar e fatorar
  const primo = (n) => { if (n < 2) return false; if (n % 2 === 0) return n === 2; for (let d = 3; d * d <= n; d += 2) if (n % d === 0) return false; return true; };
  const novo = (alg) => { const a = 10 ** (alg - 1); let n; do n = a + sorteia(9 * a); while (!primo(n)); return n; };
  let N, p, tent; const res = new Map();
  const outro = () => { p = novo(2); let q; do q = novo(2); while (q === p); N = p * q; tent = 0; el('fab-n').textContent = milhar(N); el('fab-p').value = ''; el('fab-v').textContent = 'Dica: primos de dois algarismos são só 21. Mesmo assim, dá trabalho.'; };
  const testa = () => { const x = +el('fab-p').value; if (!Number.isInteger(x) || x < 2 || x > 99) { el('fab-v').textContent = 'Digite um número inteiro de 2 a 99.'; return; } tent++; el('fab-v').textContent = N % x === 0 ? `Abriu! ${milhar(N)} = ${x} × ${N / x}. ${tent > 1 ? `Foram ${tent} tentativas` : 'Foi na primeira tentativa'}.` : `${milhar(N)} não é divisível por ${x}. Continue.`; };
  el('fab-testa').addEventListener('click', testa); el('fab-p').addEventListener('keydown', (e) => { if (e.key === 'Enter') testa(); }); el('fab-outro').addEventListener('click', outro);
  const desenha = (at) => {
    let s = ''; [2, 3, 4, 5, 6, 7].forEach((a, i) => { const y = 10 + i * 44, v = res.get(a), w = v ? Math.max(6, 440 * Math.log10(v) / 7) : 0; s += texto(66, y + 23, `${a} alg.`, `text-anchor="end" ${a === at ? 'font-weight="700"' : ''}`) + `<rect x="80" y="${y}" width="440" height="32" fill="#e8f1f3"/><rect x="80" y="${y}" width="${w}" height="32" fill="${a === at ? CORAL : MAR}"/>` + (v ? texto(530, y + 23, milhar(v)) : ''); });
    [[1, '10'], [3, 'mil'], [5, '100 mil'], [7, '10 milhões']].forEach(([e, t]) => { const x = 80 + 440 * e / 7; s += `<path d="M${x} 8V270" stroke="${CINZA}" stroke-dasharray="3 4"/>` + texto(x, 290, t, `${MEIO} style="font-size:15px"`); });
    el('fab-g').innerHTML = s + texto(300, 318, 'divisões para abrir (cada marca vale cem vezes a anterior)', `${MEIO} style="font-size:15px"`);
  };
  liga('alg', (a) => {
    a = +a; escolhe('alg', a); const x = novo(a); let y; do y = novo(a); while (y === x); const n = x * y; let k = 0, d = 1; do { d += 2; k++; } while (n % d !== 0);
    res.set(a, k); desenha(a); el('fab-m').textContent = `${milhar(x)} × ${milhar(y)} = ${milhar(n)}. Fabricar: 1 multiplicação. Abrir: ${milhar(k)} ${k > 1 ? 'divisões' : 'divisão'}.` + (res.size < 3 ? ' Experimente outros tamanhos.' : '');
  });
  outro(); desenha(0);
}

{ // 3. BB84 ideal, com interceptação de todos os fótons
  let espia = 'nao', n = 16, r = null, pontos = 0, rodadas = 0;
  const mede = (bit, base, filtro) => (base === filtro ? bit : sorteia(2));
  const filtro = (x, y, f, c) => { const k = f ? 9 : 0, l = f ? 9 : 12; return `<circle cx="${x}" cy="${y}" r="16" fill="#fff" stroke="${c}" stroke-width="2"/><path d="${f ? `M${x - k} ${y - k}L${x + l} ${y + l}M${x - k} ${y + k}L${x + l} ${y - l}` : `M${x - l} ${y}H${x + l}M${x} ${y - l}V${y + l}`}" stroke="${c}" stroke-width="3"/>`; };
  const desenha = () => {
    let s = ''; [['Bia: resposta', 28], ['Bia: filtro', 72], ['Caio: filtro', 122], ['Caio: resposta', 168]].forEach(([t, y]) => { s += texto(128, y + 5, t, 'text-anchor="end" style="font-size:15px"'); });
    for (let i = 0; i < 10; i++) { const x = 164 + i * 48, f = r && r.f[i]; if (!f) { s += [28, 72, 122, 168].map((y) => texto(x, y + 5, '·', MEIO)).join(''); continue; }
      const igual = f.a === f.b, mal = igual && f.bit !== f.saiu; if (igual) s = `<rect x="${x - 21}" y="6" width="42" height="184" rx="6" fill="${mal ? '#f3c9bd' : '#f8ebc4'}"/>` + s;
      s += texto(x, 34, f.bit, `${MEIO} font-weight="700"`) + filtro(x, 72, f.a, MAR) + filtro(x, 122, f.b, CORAL) + texto(x, 174, f.saiu, `${MEIO} font-weight="700" ${igual ? '' : 'opacity=".4"'}`); }
    s += texto(320, 218, r ? `os primeiros 10 de ${n} fótons` : 'nenhum fóton enviado', `${MEIO} style="font-size:15px"`);
    const t = r && r.iguais ? 100 * r.erros / r.iguais : 0; s += texto(20, 262, 'Discordância nas posições em que os filtros coincidem', 'font-weight="700"') + `<rect x="20" y="276" width="500" height="36" fill="#e8f1f3"/><rect x="20" y="276" width="${5 * t}" height="36" fill="${CORAL}"/><path d="M145 270V318" stroke="${NOITE}" stroke-width="2" stroke-dasharray="4 4"/>` + texto(145, 340, '25%', MEIO) + (r ? texto(530, 300, `${r.erros} em ${r.iguais}`) : '');
    el('fot-g').innerHTML = s;
  };
  const limpa = () => { r = null; escolhe('espia', espia); escolhe('fotons', n); el('fot-dec').hidden = true; desenha(); el('fot-v').textContent = espia === 'talvez' ? 'Pode haver uma espiã, ou não. Envie os fótons e descubra.' : espia === 'sim' ? 'A espiã está na linha. Que discordância você espera?' : 'Ninguém na linha. Que discordância você espera?'; };
  liga('espia', (v) => { espia = v; limpa(); }); liga('fotons', (v) => { n = +v; limpa(); });
  el('fot-envia').addEventListener('click', () => {
    const tem = espia === 'sim' || (espia === 'talvez' && Math.random() < .5), f = [];
    for (let i = 0; i < n; i++) { const bit = sorteia(2), a = sorteia(2), b = sorteia(2); let B = bit, base = a; if (tem) { const e = sorteia(2); B = mede(B, base, e); base = e; } f.push({ bit, a, b, saiu: mede(B, base, b) }); }
    const ig = f.filter((x) => x.a === x.b); r = { f, tem, iguais: ig.length, erros: ig.filter((x) => x.bit !== x.saiu).length }; desenha();
    if (espia === 'talvez') { el('fot-dec').hidden = false; el('fot-v').textContent = `${r.erros} ${r.erros === 1 ? 'discordância' : 'discordâncias'} em ${r.iguais} posições comparadas. Você confia nesta chave?`; } else el('fot-v').textContent = !tem ? `Nenhuma discordância. Sobrou uma chave de ${r.iguais} algarismos que ninguém disse em voz alta.` : r.erros ? 'As discordâncias denunciam a espiã. Bia e Caio jogam a chave fora.' : 'Ela escapou! Com tão poucos fótons, isso acontece. Mande mais.';
  });
  liga('confia', (v) => { if (!r) return; const certo = (v === 'nao') === r.tem; rodadas++; pontos += certo; el('fot-dec').hidden = true; el('fot-v').textContent = `${certo ? 'Acertou.' : 'Errou.'} ${r.tem ? 'Havia uma espiã.' : 'Não havia ninguém na linha.'}` + (r.tem && !r.erros ? ' Ela teve sorte: nenhum fóton a denunciou.' : ''); el('fot-placar').textContent = `Placar: ${pontos} em ${rodadas}.`; });
  limpa();
}

{ // 4. Soma de Mosca: duração do segredo + troca > dia Q
  const anos = (n) => (n === 0 ? 'menos de um ano' : n === 1 ? '1 ano' : `${n} anos`);
  const desenha = () => {
    const d = +el('dura').value, t = +el('troca').value, q = +el('diaq').value, k = 6, x0 = 20; el('dura-v').textContent = anos(d); el('troca-v').textContent = anos(t); el('diaq-v').textContent = anos(q);
    document.querySelectorAll('[data-segredo]').forEach((b) => b.setAttribute('aria-pressed', +b.dataset.segredo === d));
    let s = `<rect x="${x0}" y="52" width="${k * t}" height="48" fill="${CLARO}"/><rect x="${x0 + k * t}" y="52" width="${Math.max(3, k * d)}" height="48" fill="${CORAL}"/><path d="M${x0} 112H${x0 + 600}" stroke="${NOITE}" stroke-width="2"/><path d="M${x0 + k * q} 36V112" stroke="${NOITE}" stroke-width="3" stroke-dasharray="6 4"/>` + texto(Math.max(44, x0 + k * q), 26, 'dia Q', `${MEIO} font-weight="700"`);
    [0, 20, 40, 60, 80, 100].forEach((a) => { s += texto(x0 + k * a, 132, a ? a : 'hoje', a === 100 ? 'text-anchor="end"' : a ? MEIO : ''); });
    s += `<rect x="20" y="148" width="16" height="16" fill="${CLARO}"/>` + texto(42, 162, 'troca dos cadeados') + `<rect x="236" y="148" width="16" height="16" fill="${CORAL}"/>` + texto(258, 162, 'o segredo precisa durar') + texto(620, 162, 'anos', 'text-anchor="end"'); el('atr-g').innerHTML = s;
    const f = d + t - q; el('atr-v').textContent = f > 0 ? `Atrasado: ${anos(t)} mais ${anos(d)} passam do dia Q. ${t < q ? 'O perigo vem antes de a máquina existir.' : 'A própria troca termina tarde.'}` : f === 0 ? 'No limite: qualquer demora a mais deixa o segredo exposto.' : `A tempo, com folga de ${anos(-f)}. Isso se o seu palpite sobre o dia Q estiver certo.`;
  };
  ['dura', 'troca', 'diaq'].forEach((i) => el(i).addEventListener('input', desenha)); liga('segredo', (v) => { el('dura').value = v; desenha(); }); desenha();
}

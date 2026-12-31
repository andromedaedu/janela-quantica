// Laboratório do capítulo 10. Cada experimento está num bloco independente.
const el = (id) => document.getElementById(id);
const escolhe = (atr, valor) => document.querySelectorAll(`[data-${atr}]`).forEach((b) => b.setAttribute('aria-pressed', b.dataset[atr] === String(valor)));
const liga = (atr, f) => document.querySelectorAll(`[data-${atr}]`).forEach((b) => b.addEventListener('click', () => f(b.dataset[atr])));
const NOITE = '#1b2a4a', MAR = '#1f7a8c', CORAL = '#c8553d', CINZA = '#566072', CLARO = '#b9d6de';
const texto = (x, y, t, o = '') => `<text x="${x}" y="${y}" font-size="16" fill="${NOITE}" ${o}>${t}</text>`;
const MEIO = 'text-anchor="middle"', sorteia = (n) => Math.floor(Math.random() * n), milhar = (n) => n.toLocaleString('pt-BR');

{ // 1. O bilhete ZEQ: cada letra menos o número da chave, com volta em 26
  const Z = [26, 5, 17], ids = ['bil-1', 'bil-2', 'bil-3'], achadas = new Set();
  const abre = (k) => Z.map((z, i) => String.fromCharCode(65 + (z - k[i] - 1 + 26) % 26)).join('');
  const chave = () => ids.map((i) => +el(i).value);
  const mostra = () => { const k = chave(); ids.forEach((i, j) => { el(`${i}v`).textContent = k[j]; }); el('bil-p').textContent = abre(k); return k; };
  const diz = (p, k) => { achadas.add(p); el('bil-v').textContent = `Com ${k[0]}, ${k[1]} e ${k[2]}, o bilhete diz ${p}. ${p === 'SIM' ? 'É a chave do capítulo. Mas quem apanhou o bilhete não tem como saber disso.' : achadas.size > 1 ? `Você já tirou ${achadas.size} palavras do mesmo ZEQ. Qual delas foi escrita?` : 'Tente outra palavra, bem diferente desta.'}`; };
  ids.forEach((i) => el(i).addEventListener('input', () => { mostra(); el('bil-v').textContent = 'Apareceu alguma palavra que você conhece?'; }));
  const acha = () => {
    const p = el('bil-q').value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase(); if (!/^[A-Z]{3}$/.test(p)) { el('bil-v').textContent = 'Escreva três letras, sem espaço nem número.'; return; }
    const k = Z.map((z, i) => (z - (p.charCodeAt(i) - 64) - 1 + 26) % 26 + 1); ids.forEach((i, j) => { el(i).value = k[j]; }); mostra(); diz(p, k);
  };
  el('bil-acha').addEventListener('click', acha); el('bil-q').addEventListener('keydown', (e) => { if (e.key === 'Enter') acha(); });
  el('bil-sorteia').addEventListener('click', () => { ids.forEach((i) => { el(i).value = 1 + sorteia(26); }); mostra(); el('bil-v').textContent = 'Quase sempre sai uma sopa de letras. As palavras de verdade são raras, como na biblioteca.'; });
  mostra(); el('bil-v').textContent = 'Mova os controles ou escreva uma palavra. Experimente SIM, NÃO, PAZ, LUA.';
}

{ // 1b. Tempo para varrer todos os textos de n símbolos (25 símbolos). Tudo em log10, porque os números não cabem na máquina
  const L25 = Math.log10(25), ANO = Math.log10(3.156e7), UN = [[60, 1, 'segundo', 'segundos'], [3600, 60, 'minuto', 'minutos'], [86400, 3600, 'hora', 'horas'], [3.156e7, 86400, 'dia', 'dias']];
  const tempo = (s) => { // s = log10 dos segundos
    if (s < 0) return 'menos de um segundo';
    if (s < ANO) { const x = 10 ** s, u = UN.find((v) => x < v[0]) || UN[3], n = Math.round(x / u[1]); return `${n} ${n === 1 ? u[2] : u[3]}`; }
    const a = s - ANO; if (a < 1) { const n = (10 ** a).toFixed(1).replace('.', ',').replace(',0', ''); return `${n} ${10 ** a < 2 ? 'ano' : 'anos'}`; }
    if (a < 6) { const x = 10 ** a, p = 10 ** Math.max(0, Math.floor(a) - 1); return `${milhar(Math.round(x / p) * p)} anos`; }
    return `anos: um número de ${milhar(Math.floor(a) + 1)} algarismos`;
  };
  const MAX = 22, X = (s) => 10 + 370 * Math.min(Math.max(s, 0), MAX) / MAX;
  const barra = (y, nome, s, cor) => texto(10, y, nome, 'font-weight="700"') + texto(10, y + 25, tempo(s)) + `<rect x="10" y="${y + 36}" width="370" height="30" fill="#e8f1f3"/><rect x="10" y="${y + 36}" width="${Math.max(4, X(s) - 10)}" height="30" fill="${cor}"/>` + (s > MAX ? `<path d="M380 ${y + 30}L404 ${y + 51}L380 ${y + 72}Z" fill="${cor}"/>` : '');
  const desenha = (n) => {
    escolhe('varre', n); const N = n * L25, c = N - Math.log10(2) - Math.log10(2.2e18), q = N / 2 + Math.log10(Math.PI / 4) - 9;
    let s = barra(22, 'Computador comum', c, MAR) + barra(134, 'Quântico ideal', q, CORAL);
    [[4.94, 'um dia'], [9.4, 'uma vida'], [17.64, 'idade do Universo']].forEach(([v, t]) => { s += `<path d="M${X(v)} 52V94M${X(v)} 164V214" stroke="${NOITE}" stroke-width="2" stroke-dasharray="4 4"/>` + texto(X(v), 236, t, `${MEIO} style="font-size:16px"`); });
    el('var-g').innerHTML = s;
    const z = Math.floor(N), qtd = n === 80 ? 'Uma linha' : n === 3200 ? 'Uma página' : n > 9999 ? 'Um livro' : `Com ${n} símbolos`;
    el('var-v').textContent = `${qtd}: o total de textos possíveis tem ${milhar(z + 1)} algarismos. ` + (q < 9.4 ? (c < 9.4 ? (c < 8 ? 'As duas máquinas terminam depressa.' : 'O comum leva uma vida; o quântico, menos de um dia.') : 'Só o quântico termina no tempo de uma vida.') : 'Nenhuma das duas termina no tempo de uma vida.');
  };
  liga('varre', (v) => desenha(+v)); desenha(10);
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

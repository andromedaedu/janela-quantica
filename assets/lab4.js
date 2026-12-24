// Laboratório do capítulo 4. Cada experimento está num bloco independente.
const el = (id) => document.getElementById(id);
const pct = (x) => (100 * x).toFixed(1).replace('.', ',') + '%';
const escolhe = (atr, valor) => document.querySelectorAll(`[data-${atr}]`).forEach((b) => b.setAttribute('aria-pressed', b.dataset[atr] === String(valor)));
const moeda = () => Math.random() < .5;
// Fótons emaranhados: a chance de respostas iguais é o cosseno ao quadrado do ângulo entre os filtros.
const parQuantico = (graus) => { const a = moeda(); return [a, Math.random() < Math.cos(graus * Math.PI / 180) ** 2 ? a : !a]; };
// Barras horizontais com uma linha de limite
const barras = (alvo, linhas, limite, nome) => {
  const X = 170, L = 400, y = (i) => 40 + i * 62;
  el(alvo).innerHTML = linhas.map((l, i) => `<text x="${X - 12}" y="${y(i) + 25}" text-anchor="end" font-size="16" fill="#1b2a4a">${l.nome}</text><rect x="${X}" y="${y(i)}" width="${L}" height="38" fill="#fff"/>${l.v === null ? '' : `<rect x="${X}" y="${y(i)}" width="${L * l.v}" height="38" fill="${l.cor}"/><text x="${X + L + 8}" y="${y(i) + 25}" font-size="16" font-weight="700" fill="#1b2a4a">${Math.round(100 * l.v)}%</text>`}`).join('')
    + `<path d="M${X + L * limite} 30V${y(linhas.length - 1) + 46}" stroke="#1b2a4a" stroke-width="2" stroke-dasharray="6 5"/><text x="${X + L * limite}" y="20" text-anchor="middle" font-size="15" fill="#1b2a4a">${nome}</text>`;
};

{ // 1. Meias e fótons: com a mesma pergunta dos dois lados, as listas são indistinguíveis
  let listas = null;
  const linha = (y, l) => l.map((v, i) => `<circle cx="${190 + i * 46}" cy="${y}" r="15" fill="${v ? '#c8553d' : '#fff'}" stroke="#c8553d" stroke-width="3"/>`).join('');
  const desenha = () => {
    el('fabricas').innerHTML = [0, 1].map((f) => { const y = 10 + f * 124; return `<text x="0" y="${y + 20}" font-size="18" font-weight="700" fill="#1b2a4a">Fábrica ${f + 1}</text><g font-size="15" fill="#566072"><text x="0" y="${y + 50}">lado esquerdo</text><text x="0" y="${y + 90}">lado direito</text></g>${listas ? linha(y + 45, listas[f][0]) + linha(y + 85, listas[f][1]) : `<path d="M175 ${y + 45}H620M175 ${y + 85}H620" stroke="#b9c3d1" stroke-width="2" stroke-dasharray="4 8"/>`}`; }).join('');
    document.querySelectorAll('[data-fabrica]').forEach((b) => { b.disabled = !listas; });
  };
  el('pares').addEventListener('click', () => {
    const meias = Array.from({ length: 10 }, () => { const cor = moeda(); return [cor, cor]; }), fotons = Array.from({ length: 10 }, () => parQuantico(0));
    const lados = (p) => [p.map((x) => x[0]), p.map((x) => x[1])];
    listas = [lados(meias), lados(fotons)]; if (moeda()) listas.reverse();
    escolhe('fabrica', null); desenha(); el('meias-v').textContent = 'Compare os dois lados de cada fábrica e dê o seu palpite. Se quiser, mande mais pares.';
  });
  document.querySelectorAll('[data-fabrica]').forEach((b) => b.addEventListener('click', () => {
    escolhe('fabrica', b.dataset.fabrica);
    el('meias-v').textContent = b.dataset.fabrica === '0' ? 'Exato. Com este teste, ninguém consegue saber, nem Einstein, nem Bohr. As duas fábricas dão listas iguais dos dois lados. É preciso uma pergunta melhor.' : 'Você pode até ter acertado, mas foi sorte: nada nestas listas separa meias de fótons. As duas fábricas dão resultados iguais dos dois lados. É preciso uma pergunta melhor.';
  }));
  desenha(); el('meias-v').textContent = 'Mande os primeiros pares.';
}

{ // 2. Três perguntas (desigualdade de Bell na versão de respostas prontas; filtros a 0, 60 e 120 graus)
  const cartas = [true, true, true], N = 9000; let c = null, f = null;
  const desenha = () => {
    document.querySelectorAll('[data-carta]').forEach((b) => { const i = +b.dataset.carta; b.textContent = `${'ABC'[i]}: ${cartas[i] ? 'sim' : 'não'}`; b.setAttribute('aria-pressed', cartas[i]); });
    barras('placar', [{ nome: 'cartas prontas', v: c, cor: '#1f7a8c' }, { nome: 'fótons', v: f, cor: '#c8553d' }], 1 / 3, 'um terço');
  };
  const joga = (regra) => { let dif = 0, ig = 0; for (let k = 0; k < N; k++) { const a = Math.floor(Math.random() * 3), b = Math.floor(Math.random() * 3); if (a === b) continue; dif++; const [x, y] = regra(a, b); ig += x === y; } return [ig / dif, dif]; };
  document.querySelectorAll('[data-carta]').forEach((b) => b.addEventListener('click', () => { const i = +b.dataset.carta; cartas[i] = !cartas[i]; c = null; desenha(); el('tres-v').textContent = 'Combinado novo. Jogue para ver no que dá.'; }));
  el('jogar-cartas').addEventListener('click', () => {
    const [v, n] = joga((a, b) => [cartas[a], cartas[b]]); c = v; desenha();
    el('tres-v').textContent = cartas[0] === cartas[1] && cartas[1] === cartas[2] ? `Em ${n.toLocaleString("pt-BR")} rodadas com perguntas diferentes, eles concordaram em todas. É o máximo, e você quer o mínimo. Troque uma carta.` : `Em ${n.toLocaleString("pt-BR")} rodadas com perguntas diferentes, eles concordaram em ${pct(v)}. É perto de um terço, o melhor que cartas prontas conseguem. Tente outra combinação ou chame os fótons.`;
  });
  el('jogar-fotons').addEventListener('click', () => {
    const [v, n] = joga((a, b) => parQuantico(60 * (a - b))); f = v; desenha();
    el('tres-v').textContent = `Em ${n.toLocaleString("pt-BR")} rodadas com perguntas diferentes, os fótons concordaram em ${pct(v)}. ${v < .32 ? 'Ficaram bem abaixo do limite das cartas.' : 'Desta vez o sorteio atrapalhou; repita.'} E, com perguntas iguais, continuaram concordando sempre.`;
  });
  desenha(); el('tres-v').textContent = 'Com três cartas iguais, eles concordam sempre. Dá para fazer melhor que isso?';
}

{ // 3. Jogo CHSH: ganha-se se (respostas diferentes) = (os dois números são 1)
  const est = [true, true, true, false], N = 1000; let c = null, f = null;
  const desenha = () => {
    document.querySelectorAll('[data-est]').forEach((b) => { const i = +b.dataset.est; b.textContent = `se receber ${i % 2}: ${est[i] ? 'sim' : 'não'}`; b.setAttribute('aria-pressed', est[i]); });
    barras('chsh-g', [{ nome: 'seu plano', v: c, cor: '#1f7a8c' }, { nome: 'fótons', v: f, cor: '#c8553d' }], .75, '75%');
  };
  const joga = (regra) => { let g = 0; for (let k = 0; k < N; k++) { const x = +moeda(), y = +moeda(), [a, b] = regra(x, y); g += (a !== b) === (x === 1 && y === 1); } return g / N; };
  document.querySelectorAll('[data-est]').forEach((b) => b.addEventListener('click', () => { const i = +b.dataset.est; est[i] = !est[i]; c = null; desenha(); el('chsh-v').textContent = 'Plano novo. Jogue para ver no que dá.'; }));
  el('jogar-plano').addEventListener('click', () => {
    c = joga((x, y) => [est[x], est[2 + y]]); let certos = 0; for (const x of [0, 1]) for (const y of [0, 1]) certos += (est[x] !== est[2 + y]) === (x === 1 && y === 1); desenha();
    el('chsh-v').textContent = `Eles ganharam ${pct(c)} das vezes. ` + (certos === 3 ? 'Seu plano acerta três das quatro combinações de números. Não existe plano que acerte as quatro.' : 'Seu plano acerta só uma das quatro combinações de números. Dá para melhorar.');
  });
  el('jogar-par').addEventListener('click', () => {
    const ana = [0, 45], beto = [22.5, -22.5]; f = joga((x, y) => parQuantico(ana[x] - beto[y])); desenha();
    el('chsh-v').textContent = `Com fótons emaranhados, ganharam ${pct(f)} das vezes, sem trocar nenhuma mensagem. Nenhum plano combinado antes chega a esse número.`;
  });
  desenha(); el('chsh-v').textContent = 'Quantas vezes o seu plano vence?';
}

{ // 4. Telefone: a lista de Beto não depende do que Ana faz
  const N = 1000, nomes = { nada: 'não mediu', vertical: 'mediu na vertical', diagonal: 'mediu na diagonal' }; let ana = null, passou = 0, iguais = 0;
  const desenha = () => {
    const a = passou / N, W = 440;
    el('linha').innerHTML = `<text x="0" y="22" font-size="18" font-weight="700" fill="#1b2a4a">O que Beto vê</text>` + [['passaram', a, '#1f7a8c'], ['barrados', 1 - a, '#1b2a4a']].map(([n, v, cor], i) => `<text x="0" y="${66 + i * 56}" font-size="16" fill="#1b2a4a">${n}</text><rect x="130" y="${42 + i * 56}" width="${W}" height="38" fill="#fff"/>${ana ? `<rect x="130" y="${42 + i * 56}" width="${W * v}" height="38" fill="${cor}"/><text x="${138 + W}" y="${67 + i * 56}" font-size="16" font-weight="700" fill="#1b2a4a">${Math.round(v * N)}</text>` : ''}`).join('');
    el('juntar').disabled = !ana;
  };
  document.querySelectorAll('[data-ana]').forEach((b) => b.addEventListener('click', () => {
    ana = b.dataset.ana; passou = iguais = 0;
    for (let i = 0; i < N; i++) { const [x, y] = parQuantico(ana === 'diagonal' ? 45 : 0); passou += y; iguais += x === y; }
    escolhe('ana', ana); desenha(); el('tel-v').textContent = `Ana ${nomes[ana]}. Beto contou ${passou} fótons que passaram e ${N - passou} barrados. Só com isso, ele consegue saber o que ela fez?`; el('junta-v').textContent = '';
  }));
  el('juntar').addEventListener('click', () => { el('junta-v').textContent = ana === 'nada' ? 'Ana não mediu nada, então não há lista para comparar. Beto só soube disso porque ligou.' : ana === 'vertical' ? `As duas listas são idênticas, nas 1.000 linhas. A ligação estava ali, mas só apareceu com o telefonema.` : `As listas concordam em ${iguais} das 1.000 linhas, mais ou menos metade. Com filtros a 45 graus, um resultado não diz nada sobre o outro.`; });
  desenha(); el('tel-v').textContent = 'Escolha o que Ana vai fazer.';
}

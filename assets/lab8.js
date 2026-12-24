// Laboratório do capítulo 8. Cada experimento está num bloco independente.
const el = (id) => document.getElementById(id);
const escolhe = (atr, valor) => document.querySelectorAll(`[data-${atr}]`).forEach((b) => b.setAttribute('aria-pressed', b.dataset[atr] === String(valor)));
const liga = (atr, f) => document.querySelectorAll(`[data-${atr}]`).forEach((b) => b.addEventListener('click', () => f(b.dataset[atr])));
const virgula = (x, casas) => x.toFixed(casas).replace('.', ',').replace('-', '−');
const sorteia = (l) => l[Math.floor(Math.random() * l.length)];
const NOITE = '#1b2a4a', MAR = '#1f7a8c', CORAL = '#c8553d', AMBAR = '#d19a00', CINZA = '#566072';
const texto = (x, y, t, o = '') => `<text x="${x}" y="${y}" font-size="16" fill="${NOITE}" ${o}>${t}</text>`;

{ // 1. Teste de Emily Rosa: cada palpite enfrenta uma moeda; mil chutadores jogam junto
  let n, certos, outros;
  const desenha = () => {
    const X = 40, L = 560, Y = 235; let s = '';
    if (n) {
      const c = new Array(n + 1).fill(0); outros.forEach((v) => c[v]++); const max = Math.max(...c), w = L / (n + 1);
      c.forEach((v, i) => { const h = 180 * v / max; s += `<rect x="${X + i * w + 1}" y="${Y - h}" width="${Math.max(1, w - 2)}" height="${h}" fill="#b9d6de"/>`; });
      const x = X + (certos + .5) * w; s += `<path d="M${x} 42V${Y}" stroke="${CORAL}" stroke-width="4"/>` + texto(Math.max(60, Math.min(580, x)), 30, 'você', `text-anchor="middle" font-weight="700"`);
      const passo = Math.max(1, Math.ceil(n / 10)); for (let i = 0; i <= n; i += passo) s += texto(X + (i + .5) * w, Y + 22, i, 'text-anchor="middle"');
    } else s += texto(320, 130, 'O placar aparece depois do primeiro palpite.', 'text-anchor="middle"');
    s += `<path d="M${X} ${Y}H${X + L}" stroke="${CINZA}" stroke-width="2"/>` + texto(320, 288, 'número de acertos', 'text-anchor="middle"'); el('mao-placar').innerHTML = s;
  };
  const zera = () => { n = certos = 0; outros = new Uint16Array(1000); desenha(); el('mao-v').textContent = 'A mão já está posicionada. Onde?'; };
  liga('palpite', (v) => {
    const mao = Math.random() < .5 ? 0 : 1, ok = +v === mao; n++; certos += ok; for (let i = 0; i < 1000; i++) outros[i] += Math.random() < .5; desenha();
    let melhores = 0; outros.forEach((x) => { melhores += x >= certos; });
    el('mao-v').textContent = `${ok ? 'Acertou' : 'Errou'}: estava sobre a ${mao ? 'direita' : 'esquerda'}. Placar: ${certos} em ${n}. ` + (n < 10 ? `Faltam ${10 - n} para completar dez.` : `De mil pessoas que só chutaram, ${melhores} foram tão bem quanto você ou melhor. ` + (melhores < 30 ? 'Impressionante! Faça mais vinte e veja se o dom continua.' : 'Dá para chamar isso de dom?'));
  });
  el('mao-zera').addEventListener('click', zera); zera();
}

{ // 2. Frases de física e frases sorteadas
  const FISICA = [
    ['Um único elétron, sozinho, contribui para um desenho de faixas que só ondas produzem.', 'É a dupla fenda, do capítulo 3. Confere-se contando pontos na tela.'],
    ['Um relógio no alto de uma montanha anda mais depressa que outro ao nível do mar.', 'Foi medido com relógios atômicos, como no capítulo 7.'],
    ['Uma banana solta antimatéria várias vezes por dia.', 'O potássio radioativo da banana emite pósitrons, que se podem contar.'],
    ['Uma partícula pode atravessar uma barreira sem ter energia para passar por cima dela.', 'É o tunelamento. A memória do celular depende dele.'],
    ['Aumentar o brilho de uma luz vermelha não faz com que ela arranque elétrons de uma placa de zinco.', 'É o efeito fotoelétrico, do capítulo 2. O que conta é a frequência.'],
    ['Dois fótons distantes podem dar respostas combinadas que nenhum acerto prévio explica.', 'São os testes de Bell, do capítulo 4. Mesmo assim, não servem para mandar mensagens.'],
    ['Todos os átomos de césio do Universo respondem à mesma frequência.', 'É a base da definição do segundo, no capítulo 7.'],
    ['O spin de um elétron, medido em qualquer direção, só dá duas respostas.', 'Foi visto em 1922, com um feixe de átomos de prata.'],
    ['Um corpo humano emite luz o tempo todo, mesmo no escuro.', 'É luz infravermelha, que as câmeras térmicas registram.'],
  ];
  const A = ['A consciência', 'A intenção', 'O campo quântico interior', 'A vibração do ser', 'A energia ancestral', 'O infinito', 'A frequência do amor'], B = ['desperta', 'transcende', 'reorganiza', 'harmoniza', 'manifesta', 'colapsa'], C = ['a potencialidade', 'a matriz', 'a totalidade', 'a ressonância', 'a geometria', 'a sincronicidade'], D = ['oculta do Universo', 'sutil das células', 'eterna do agora', 'luminosa da alma', 'holística da realidade', 'invisível da abundância'];
  let atual, fila = [], pontos = 0, total = 0, respondida;
  const nova = () => {
    if (Math.random() < .5) { if (!fila.length) fila = FISICA.map((f) => [Math.random(), f]).sort((x, y) => x[0] - y[0]).map((x) => x[1]); const f = fila.pop(); atual = { tipo: 'fisica', t: f[0], p: f[1] }; }
    else atual = { tipo: 'sorteio', t: `${sorteia(A)} ${sorteia(B)} ${sorteia(C)} ${sorteia(D)}.`, p: 'Quatro pedaços sorteados agora. Tente imaginar uma medida que mostrasse que ela é falsa.' };
    respondida = false; escolhe('tipo', null); el('frase').textContent = atual.t; el('frase-v').textContent = total ? `Placar: ${pontos} em ${total}.` : 'O que lhe parece?';
  };
  liga('tipo', (v) => { if (respondida) return; respondida = true; total++; const ok = v === atual.tipo; pontos += ok; escolhe('tipo', v); el('frase-v').textContent = `${ok ? 'Certo.' : 'Não.'} ${atual.tipo === 'fisica' ? 'É física.' : 'Foi sorteio.'} ${atual.p} Placar: ${pontos} em ${total}.`; });
  el('frase-nova').addEventListener('click', nova); nova();
}

{ // 3. Melhora espontânea, expectativa e grupo de comparação. Dor de 0 a 10
  const normal = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random()), corta = (x) => Math.max(0, Math.min(10, x));
  let certo, modo = 'so', dados = null;
  const paciente = (efeito) => { // o paciente procura ajuda num dia em que a dor está acima da sua média
    const media = 5 + normal(); let d; do d = media + 1.8 * normal(); while (d < media + 1); return corta(d) - corta(media + 1.8 * normal() - .5 - efeito);
  };
  const grupo = (efeito, n) => { let s = 0; for (let i = 0; i < n; i++) s += paciente(efeito); return s / n; };
  const desenha = () => {
    let s = ''; const X = 200, E = 62, Y = [24, 134];
    ['A', 'B'].forEach((f, i) => {
      const y = Y[i]; s += texto(10, y + 34, `Frasco ${f}`, 'font-weight="700"');
      if (!dados) return;
      const linha = (yy, v, cor, nome) => { const w = Math.max(0, v) * E; s += `<rect x="${X}" y="${yy}" width="${w}" height="32" fill="${cor}"/>` + texto(X + w + 10, yy + 22, `${virgula(v, 1)} ${nome}`); };
      linha(y + (modo === 'so' ? 14 : 0), dados[f][0], MAR, 'quem tomou'); if (modo === 'grupo') linha(y + 40, dados[f][1], '#9fb2c6', 'comparação');
    });
    s += `<path d="M${X} 10V222" stroke="${NOITE}" stroke-width="2"/>` + texto(X, 248, dados ? 'pontos de dor a menos, numa escala de 0 a 10' : 'faça um teste para ver os resultados'); el('remedio-g').innerHTML = s;
  };
  const limpa = (msg) => { dados = null; escolhe('frasco', null); desenha(); el('remedio-v').textContent = msg; };
  const mostra = () => { el('gente-v').textContent = el('gente').value; };
  liga('teste', (v) => { modo = v; escolhe('teste', v); limpa(v === 'so' ? 'Você vai perguntar só a quem tomou.' : 'Outro grupo vai receber água num frasco igual, sem saber.'); });
  el('gente').addEventListener('input', () => { mostra(); limpa('Número de pacientes mudado. Teste de novo.'); });
  el('testar').addEventListener('click', () => { const n = +el('gente').value; dados = {}; ['A', 'B'].forEach((f) => { dados[f] = [grupo(f === certo ? 1.2 : 0, n), grupo(0, n)]; }); escolhe('frasco', null); desenha(); el('remedio-v').textContent = modo === 'so' ? 'Os dois frascos “funcionam”: os pacientes melhoraram em ambos. O vendedor de água já tem o seu anúncio.' : 'Compare as duas barras de cada frasco. Em qual delas a diferença é maior?'; });
  liga('frasco', (v) => { if (!dados) { el('remedio-v').textContent = 'Teste os frascos primeiro.'; return; } escolhe('frasco', v); const n = +el('gente').value; el('remedio-v').textContent = (v === certo ? `Certo, o remédio é o ${certo}. ` : `Não, o remédio é o ${certo}. `) + (n < 40 ? 'Com tão pouca gente, a sorte pesa muito. Troque os frascos e repita algumas vezes.' : modo === 'so' ? 'Mas quanto da melhora foi mérito dele? Sem comparação, não dá para dizer.' : 'Com muita gente e comparação, o teste quase não erra.'); });
  const troca = () => { certo = Math.random() < .5 ? 'A' : 'B'; limpa('Frascos trocados em segredo. Teste.'); };
  el('trocar').addEventListener('click', troca); mostra(); escolhe('teste', modo); troca();
}

{ // 4. Colisões com o ar: P·A/√(2πmkT), a 20 °C, durante um centésimo de segundo
  const FLUXO = 101325 / Math.sqrt(2 * Math.PI * 4.81e-26 * 1.381e-23 * 293), esfera = (d) => Math.PI * d * d;
  const OBJ = { fulereno: [esfera(1e-9), 'O fulereno', 16], sodio: [esfera(8e-9), 'O grão de sódio', 26], virus: [esfera(1e-7), 'O vírus', 40], polen: [esfera(3e-5), 'O grão de pólen', 58], voce: [1.8, 'Você', 80] };
  const NOMES = [[1e24, 'milhões de bilhões de bilhões', 1e24], [1e18, 'bilhões de bilhões', 1e18], [1e15, 'mil trilhões', 1e15], [1e12, 'trilhões', 1e12], [1e9, 'bilhões', 1e9], [1e6, 'milhões', 1e6], [1e3, 'mil', 1e3]];
  const falado = (x) => { if (x < 1000) return x < 10 ? virgula(x, 1) : String(Math.round(x)); const [, nome, u] = NOMES.find((k) => x >= k[0]), v = x / u; const q = v < 10 ? v.toFixed(1).replace('.', ',').replace(',0', '') : Math.round(v).toLocaleString('pt-BR'); return q === '1' ? { milhões: '1 milhão', bilhões: '1 bilhão', trilhões: '1 trilhão', mil: 'mil', 'mil trilhões': 'mil trilhões' }[nome] || `${q} ${nome}` : `${q} ${nome}`; }, deque = (t) => (/lhões|lhão/.test(t) ? `${t} de` : t);
  const pontos = Array.from({ length: 420 }, () => [20 + 600 * Math.random(), 10 + 240 * Math.random(), Math.random() * 6.283]);
  const escondidos = new Set(); let qual = 'fulereno';
  const desenha = () => {
    const e = +el('ar').value, [area, nome, r] = OBJ[qual], p = FLUXO * area * 10 ** -e * .01, passa = p < 1;
    el('ar-v').textContent = e === 0 ? 'todo o ar da sala' : `1 parte em ${e < 3 ? Math.round(10 ** e).toLocaleString('pt-BR') : falado(10 ** e)}`;
    let s = `<rect x="10" y="0" width="620" height="260" fill="#eef4f6"/>`; const q = Math.round(420 * (1 - e / 17.5) ** 1.6);
    pontos.slice(0, q).forEach(([x, y, a]) => { if (Math.hypot(x - 320, y - 130) > r + 8) s += `<path d="M${x.toFixed(1)} ${y.toFixed(1)}l${(9 * Math.cos(a)).toFixed(1)} ${(9 * Math.sin(a)).toFixed(1)}" stroke="#9fb2c6" stroke-width="2"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3" fill="${CINZA}"/>`; });
    s += passa ? `<circle cx="${320 - r * .7}" cy="130" r="${r}" fill="${MAR}" opacity=".45"/><circle cx="${320 + r * .7}" cy="130" r="${r}" fill="${MAR}" opacity=".45"/>` : `<circle cx="320" cy="130" r="${r}" fill="${CORAL}"/>`;
    el('pancadas').innerHTML = s; if (passa) escondidos.add(qual);
    el('pancadas-v').textContent = passa ? `${nome} sumiu do radar: menos de uma pancada em um centésimo de segundo. A superposição pode durar. ` + (escondidos.size < 3 ? 'Tente um objeto maior.' : 'Agora tente com você.') : `${nome} leva cerca de ${deque(falado(p))} pancadas em um centésimo de segundo. ` + (e >= 17 ? 'Este já é o melhor vácuo do controle. Não dá para esconder.' : 'Tire mais ar.');
    escolhe('objeto', qual);
  };
  liga('objeto', (v) => { qual = v; desenha(); }); el('ar').addEventListener('input', desenha); desenha();
}

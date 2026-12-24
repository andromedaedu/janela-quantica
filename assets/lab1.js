// Laboratório do capítulo 1. Cada experimento está num bloco independente.
const el = (id) => document.getElementById(id);
const num = (x, c = 1) => x.toFixed(c).replace('.', ',');

{ // 1. O que a mão sente: temperatura de contato, ponderada pela efusividade térmica (W·s½/(m²·K), valores típicos)
  const PELE = 1100, T_PELE = 36;
  const materiais = [['Alumínio', 24000], ['Aço inox', 7700], ['Vidro', 1400], ['Madeira', 400], ['Isopor', 30]];
  const sensacao = (t) => t < 24 ? 'muito frio' : t < 30 ? 'frio' : t < 35 ? 'fresco' : t <= 37 ? 'neutro' : t < 42 ? 'morno' : t < 45 ? 'quente' : 'dói de quente';
  const temp = el('temp');
  const desenha = () => {
    const T = +temp.value;
    el('temp-v').textContent = T + ' °C';
    el('pele').innerHTML = materiais.map(([n, e]) => {
      const c = (PELE * T_PELE + e * T) / (PELE + e);
      return `<span>${n}</span><div><i style="width:${c / 60 * 100}%"></i></div><span><b>${num(c, 0)} °C</b> ${sensacao(c)}</span>`;
    }).join('');
    el('pele-v').textContent = T === 36 ? 'Aqui está: com tudo à temperatura da mão, nenhum objeto rouba nem entrega calor, e todos parecem iguais.'
      : T < 36 ? `O termômetro marca ${T} °C nos cinco objetos. Só a pele discorda.`
      : `Agora o calor corre dos objetos para a mão, e o metal, que parecia o mais frio, vira o mais quente.`;
  };
  temp.addEventListener('input', desenha); desenha();
}

{ // 2. O martelo e a pena: queda de 1,6 m com arrasto proporcional ao quadrado da velocidade
  const H = 1.6, LENTO = 3;
  const lugares = { ar: { g: 9.81, rho: 1.2, nome: 'Na sua sala, com ar' }, vacuo: { g: 9.81, rho: 0, nome: 'Na câmara sem ar' }, lua: { g: 1.62, rho: 0, nome: 'Na Lua' } };
  const corpos = { martelo: { m: 1.3, cda: .01 }, pena: { m: .001, cda: .008 } };
  const queda = (l, b) => { // devolve as posições a cada milissegundo
    let v = 0, y = 0; const ys = [0];
    while (y < H) { v += (l.g - l.rho * b.cda * v * v / (2 * b.m)) * .001; y += v * .001; ys.push(Math.min(y, H)); }
    return ys;
  };
  let lugar = 'ar', aposta = null, correndo = false;
  const poe = (id, y) => el(id).setAttribute('transform', `translate(0 ${y / H * 200})`);
  const cenario = () => {
    document.querySelectorAll('[data-lugar]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.lugar === lugar));
    document.querySelectorAll('[data-aposta]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.aposta === aposta));
    el('ceu').setAttribute('fill', { ar: '#bfe0e6', vacuo: '#dcdfe6', lua: '#0f1830' }[lugar]);
    el('chao').setAttribute('fill', { ar: '#b98d62', vacuo: '#8a93a5', lua: '#a9a9a4' }[lugar]);
    el('terra').style.display = lugar === 'lua' ? '' : 'none';
    el('cupula').style.display = lugar === 'vacuo' ? '' : 'none';
    el('soltar').disabled = !aposta || correndo;
  };
  const zera = () => { poe('martelo', 0); poe('pena', 0); };
  document.querySelectorAll('[data-lugar]').forEach((b) => b.addEventListener('click', () => {
    if (correndo) return; lugar = b.dataset.lugar; aposta = null; zera(); el('queda-v').textContent = 'Quem chega primeiro? Aposte antes de soltar.'; cenario();
  }));
  document.querySelectorAll('[data-aposta]').forEach((b) => b.addEventListener('click', () => { if (!correndo) { aposta = b.dataset.aposta; zera(); cenario(); } }));
  el('soltar').addEventListener('click', () => {
    const l = lugares[lugar], a = queda(l, corpos.martelo), b = queda(l, corpos.pena);
    const tA = (a.length - 1) / 1000, tB = (b.length - 1) / 1000, certo = tB - tA < .01 ? 'juntos' : 'martelo';
    const fim = () => {
      correndo = false; poe('martelo', H); poe('pena', H);
      el('queda-v').textContent = `${l.nome}: martelo em ${num(tA, 2)} s, pena em ${num(tB, 2)} s. ${aposta === certo ? 'Você acertou.' : 'Não foi como você apostou.'} ` +
        { ar: 'O ar segura a pena. Troque de lugar e tire o ar da história.', vacuo: 'Sem ar, a regra que Galileu imaginou aparece: caem juntos.', lua: 'Foi o que David Scott mostrou em 1971. A gravidade é mais fraca, a queda é mais lenta, mas os dois chegam juntos.' }[lugar];
      cenario();
    };
    correndo = true; cenario(); el('queda-v').textContent = 'Caindo, em câmera lenta…';
    const t0 = performance.now();
    const passo = (t) => {
      const i = Math.max(0, Math.floor((t - t0) / LENTO));
      if (i >= Math.max(a.length, b.length)) return fim();
      poe('martelo', a[Math.min(i, a.length - 1)]); poe('pena', b[Math.min(i, b.length - 1)]);
      requestAnimationFrame(passo);
    };
    if (matchMedia('(prefers-reduced-motion:reduce)').matches) fim(); else requestAnimationFrame(passo);
  });
  cenario();
}

{ // 3. A regra secreta (Peter Wason, 1960)
  const obedece = (t) => t[0] < t[1] && t[1] < t[2];
  let jogadas = [];
  const lista = () => { el('jogadas').innerHTML = [[[2, 4, 6], true], ...jogadas].map(([t, ok]) => `<li><b>${t.join(', ')}</b><span>${ok ? 'obedece' : 'não obedece'}</span></li>`).join(''); };
  el('regra').addEventListener('submit', (ev) => {
    ev.preventDefault();
    const t = ['n1', 'n2', 'n3'].map((i) => el(i).value.trim() === '' ? NaN : Number(el(i).value));
    if (t.some(Number.isNaN)) { el('regra-v').textContent = 'Preencha os três números.'; return; }
    jogadas.push([t, obedece(t)]); lista(); el('revelar').disabled = false;
    el('regra-v').textContent = `${t.join(', ')} ${obedece(t) ? 'obedece' : 'não obedece'} à regra. Continue testando até ter certeza.`;
  });
  el('revelar').addEventListener('click', () => {
    const sim = jogadas.filter((j) => j[1]).length, nao = jogadas.length - sim;
    el('regra-v').textContent = `A regra era só esta: números em ordem crescente. Você testou ${jogadas.length} ${jogadas.length === 1 ? 'sequência' : 'sequências'}: ${sim} com resposta "obedece" e ${nao} com "não obedece". ` +
      (nao === 0 ? 'Você só ouviu sim. Cada sim pareceu uma prova, mas nenhum deles podia mostrar que a sua ideia estava errada.' : 'Foram os "não" que mais ensinaram: cada um eliminou uma porção de regras possíveis de uma vez.');
  });
  el('recomecar').addEventListener('click', () => { jogadas = []; lista(); el('revelar').disabled = true; el('regra-v').textContent = 'Qual é a regra? Proponha uma sequência.'; el('regra').reset(); });
  lista();
}

{ // 4. O que o olho vê: ilusão de Müller-Lyer e contraste simultâneo
  const ALVO = 260, linha = el('linha');
  const seta = (x, y, s) => `M${x + 26 * s} ${y - 18}L${x} ${y}L${x + 26 * s} ${y + 18}`;
  const desenha = () => {
    const c = +linha.value, x0 = 170, a = 300 - ALVO / 2;
    el('ml').innerHTML = `<g fill="none" stroke="#1b2a4a" stroke-width="4" stroke-linecap="round"><path d="M${a} 50H${a + ALVO}${seta(a, 50, 1)}${seta(a + ALVO, 50, -1)}"/><path stroke="#c8553d" d="M${x0} 140H${x0 + c}${seta(x0, 140, -1)}${seta(x0 + c, 140, 1)}"/></g>`;
  };
  linha.addEventListener('input', () => { desenha(); el('ml-v').textContent = ''; });
  el('medir').addEventListener('click', () => {
    const c = +linha.value, p = Math.round((c / ALVO - 1) * 100);
    const a = 300 - ALVO / 2;
    el('ml').insertAdjacentHTML('beforeend', `<g stroke="#1f7a8c" stroke-dasharray="5 5" stroke-width="2"><path d="M170 60V170M${170 + ALVO} 60V170M${a} 50V60M${a + ALVO} 50V60"/></g>`);
    el('ml-v').textContent = p === 0 ? 'Medida exata: as duas linhas têm o mesmo comprimento. Isso é raro.'
      : `A sua linha coral ficou ${Math.abs(p)}% ${p < 0 ? 'mais curta' : 'mais comprida'} que a azul. ${p < 0 ? 'As pontas abertas fazem a linha parecer maior do que é, e quase todo mundo erra para esse lado.' : 'A maioria das pessoas erra para o outro lado.'}`;
  });
  desenha();
  el('fundo').addEventListener('click', () => {
    const tira = el('fundo').getAttribute('aria-pressed') !== 'true';
    el('fundo').setAttribute('aria-pressed', tira);
    el('fundo').textContent = tira ? 'Devolver os fundos' : 'Tirar os fundos';
    el('cz1').style.background = tira ? '#e3eff1' : '#1c1c1c'; el('cz2').style.background = tira ? '#e3eff1' : '#ededed';
  });
}

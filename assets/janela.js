// A vista da janela: duas fontes de ondas interferindo (a mesma física da dupla fenda, capítulo 3).
{
  const c = document.getElementById('janela');
  if (c) {
    const L = 120, A = 150, g = c.getContext('2d');
    c.width = L; c.height = A;
    const im = g.createImageData(L, A), d1 = [], d2 = [];
    for (let y = 0; y < A; y++) for (let x = 0; x < L; x++) {
      d1.push(Math.hypot(x - 40, y - A - 6)); d2.push(Math.hypot(x - 80, y - A - 6));
    }
    const pinta = (t) => {
      for (let i = 0; i < d1.length; i++) {
        const s = (Math.cos(d1[i] * .62 - t) + Math.cos(d2[i] * .62 - t)) / 2; // de -1 a 1
        const v = (s + 1) / 2, k = i * 4;
        im.data[k] = 13 + 235 * v * v; im.data[k + 1] = 84 + 130 * v; im.data[k + 2] = 99 + 90 * v; im.data[k + 3] = 255;
      }
      g.putImageData(im, 0, 0);
    };
    pinta(0);
    if (!matchMedia('(prefers-reduced-motion:reduce)').matches) {
      let visivel = true, ultimo = 0;
      const olho = new IntersectionObserver((e) => { visivel = e[0].isIntersecting; });
      olho.observe(c);
      const passo = (t) => { if (visivel && t - ultimo > 45) { ultimo = t; pinta(t / 420); } requestAnimationFrame(passo); };
      requestAnimationFrame(passo);
    }
  }
}

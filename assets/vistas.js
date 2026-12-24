// Mostra uma porta por vez, conforme o endereço (#conexoes, #laboratorio, #redacao). Sem JavaScript, tudo aparece em sequência.
{
  document.documentElement.classList.add('js');
  const vistas = [...document.querySelectorAll('[data-vista]')];
  const mostra = (rola) => {
    const h = location.hash.slice(1), alvo = h && document.getElementById(h);
    const v = (alvo && alvo.closest('[data-vista]')) || vistas[0];
    vistas.forEach((x) => { x.hidden = x !== v; });
    document.querySelectorAll('.barra a[href^="#"]').forEach((a) => {
      if (a.hash === '#' + v.id) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    if (rola) requestAnimationFrame(() => { if (alvo && alvo !== v) alvo.scrollIntoView({ behavior: 'instant' }); else scrollTo({ top: 0, behavior: 'instant' }); });
  };
  addEventListener('hashchange', () => mostra(true));
  mostra(!!location.hash);
}

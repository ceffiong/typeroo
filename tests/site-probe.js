window.__errs = []; window.addEventListener('error', e => __errs.push(e.message));
window.addEventListener('load', () => setTimeout(() => {
  const W = document.documentElement.clientWidth, sw = document.documentElement.scrollWidth;
  const ld = [...document.querySelectorAll('script[type="application/ld+json"]')].map(s => { try { JSON.parse(s.textContent); return 'ok'; } catch(e){ return 'BAD'; } });
  const r = {
    title: document.title, h1: document.querySelector('h1')?.textContent, h1s: document.querySelectorAll('h1').length,
    canonical: document.querySelector('link[rel=canonical]')?.href,
    view: typeof view !== 'undefined' ? view : '-', game: typeof view !== 'undefined' ? (view === 'arcade' ? arcType : view === 'word' ? wgType : (session?.meta?.mode || '-')) : '-', lang: typeof langId !== 'undefined' ? langId : '-', htmlLang: document.documentElement.lang, words: typeof session !== 'undefined' && session ? session.text.slice(0, 30) : '', layout: typeof layoutId !== 'undefined' ? layoutId : '-',
    modal: document.querySelector('#modal.open') ? 'open' : '-', prose: !!document.querySelector('.prose'), footer: !!document.querySelector('footer.site'),
    W, sw, ld: ld.join(','), errs: __errs.join(';'), toast: document.querySelector('#toast.show')?.textContent || ''
  };
  document.body.setAttribute('data-results', JSON.stringify(r));
}, 400));

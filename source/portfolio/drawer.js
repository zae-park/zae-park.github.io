(() => {
  const dialog = document.querySelector('#project-drawer');
  if (!dialog || !dialog.showModal || !window.fetch) return;
  const text = document.documentElement.lang === 'en'
    ? { detail: 'Project details', loading: 'Loading details.', failed: 'Could not load the details. Close this panel and try again.' }
    : { detail: '프로젝트 상세', loading: '상세 내용을 불러오는 중입니다.', failed: '상세 정보를 불러오지 못했습니다. 닫은 후 다시 시도해 주세요.' };
  const title = dialog.querySelector('#drawer-title');
  const context = dialog.querySelector('#drawer-context');
  title.tabIndex = -1;
  const role = dialog.querySelector('#drawer-role');
  const content = dialog.querySelector('#drawer-content');
  const source = dialog.querySelector('#drawer-source');
  const scroll = dialog.querySelector('.drawer-scroll');
  const close = dialog.querySelector('.drawer-close');
  const links = new Map([...document.querySelectorAll('a.project-title[data-project]')].map(a => [a.dataset.project, a]));
  document.querySelectorAll('a[data-project]').forEach(a => a.setAttribute('aria-haspopup', 'dialog'));
  const slugs = new Map([...links].map(([slug, a]) => [new URL(a.href).pathname.replace(/\/$/, ''), slug]));
  const cache = new Map();
  let active = null, previousFocus = null, request = null;

  // history.back() completes asynchronously. Replay only the latest open after popstate.
  let returning = false, queued = null;
  function slugFromHash() {
    const match = location.hash.match(/^#project-([a-z0-9-]+)$/);
    return match && links.has(match[1]) ? match[1] : null;
  }
  function navigate(slug, trigger) {
    if (!links.has(slug)) return;
    if (returning) { queued = { slug, trigger }; return; }
    if (!dialog.open) {
      previousFocus = trigger || document.activeElement;
      history.pushState({ portfolioDrawer: true }, '', '#project-' + slug);
    } else if (slug !== active) {
      history.replaceState(history.state, '', '#project-' + slug);
    }
    show(slug);
  }
  function clearPanel() {
    request?.abort();
    if (dialog.open) dialog.close();
    document.documentElement.classList.remove('drawer-open');
    active = null;
    if (previousFocus instanceof HTMLElement && previousFocus.isConnected) previousFocus.focus({ preventScroll: true });
    previousFocus = null;
  }
  function dismiss() {
    if (!dialog.open) return;
    if (history.state?.portfolioDrawer) {
      returning = true;
      clearPanel();
      history.back();
    } else {
      history.replaceState(history.state, '', location.pathname + location.search);
      clearPanel();
    }
  }
  async function show(slug) {
    if (!links.has(slug)) return;
    request?.abort();
    const controller = new AbortController();
    request = controller;
    active = slug;
    const link = links.get(slug);
    source.hidden = true;
    source.removeAttribute('href');
    const switching = dialog.open;
    title.textContent = link.textContent.replace(/›\s*$/, '').trim();
    // The previous panel's related link may be removed below. Keep focus in the dialog.
    if (switching) title.focus({ preventScroll: true });
    context.textContent = text.detail;
    role.textContent = '';
    content.textContent = text.loading;
    content.setAttribute('aria-busy', 'true');
    if (!dialog.open) {
      if (!previousFocus) previousFocus = document.activeElement;
      dialog.showModal();
      document.documentElement.classList.add('drawer-open');
      close.focus({ preventScroll: true });
    }
    scroll.scrollTop = 0;
    try {
      let data = cache.get(slug);
      if (!data) {
        const response = await fetch(link.href, { signal: controller.signal });
        if (!response.ok) throw new Error('HTTP ' + response.status);
        const doc = new DOMParser().parseFromString(await response.text(), 'text/html');
        const main = doc.querySelector('main.detail');
        const header = doc.querySelector('.detail-top');
        if (!main || !header) throw new Error('Missing project information');
        // Resolve document-relative links and images against the actual fetched page.
        main.querySelectorAll('[href], [src]').forEach(el => {
          for (const attr of ['href', 'src']) {
            const value = el.getAttribute(attr);
            if (value) el.setAttribute(attr, new URL(value, response.url).href);
          }
        });
        main.querySelectorAll('footer, script').forEach(el => el.remove());
        const path = header.querySelector('[data-source]')?.getAttribute('href');
        if (!path) throw new Error('Missing project source');
        const meta = header.querySelector('.eyebrow').textContent.trim();
        const category = main.querySelector('.story').dataset.category;
        data = { title: header.querySelector('h1').textContent,
          context: category, source: new URL(path, response.url).href,
          meta: meta === category ? '' : meta, role: header.querySelector('.role-line').textContent,
          html: main.innerHTML };
        cache.set(slug, data);
      }
      if (controller.signal.aborted || active !== slug || !dialog.open) return;
      title.textContent = data.title;
      context.textContent = data.context;
      source.href = data.source;
      source.hidden = false;
      for (const value of [...data.meta.split(' | '), data.role].filter(Boolean)) {
        const part = document.createElement('span');
        part.textContent = value;
        role.append(part);
      }
      content.innerHTML = data.html;
      content.removeAttribute('aria-busy');
      scroll.scrollTop = 0;
      // Count an opened panel as a view of its summary page. Previews have no gtag.
      window.gtag?.('event', 'page_view', { page_location: link.href, page_title: data.title });
    } catch (error) {
      if (controller.signal.aborted) return;
      content.textContent = text.failed;
      content.removeAttribute('aria-busy');
    }
  }
  document.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const anchor = event.target.closest('a');
    if (anchor) {
      const slug = anchor.dataset.project || (dialog.contains(anchor) && anchor !== source ? slugs.get(new URL(anchor.href).pathname.replace(/\/$/, '')) : null);
      if (slug) { event.preventDefault(); navigate(slug, anchor); }
      return;
    }
    const row = event.target.closest('.project-row');
    if (row && !window.getSelection()?.toString()) {
      const a = row.querySelector('[data-project]');
      if (a) navigate(a.dataset.project, a);
    }
  });
  close.addEventListener('click', dismiss);
  dialog.addEventListener('cancel', event => { event.preventDefault(); dismiss(); });
  dialog.addEventListener('click', event => { if (event.target === dialog) dismiss(); });
  window.addEventListener('popstate', () => {
    returning = false;
    if (queued) {
      const { slug, trigger } = queued;
      queued = null;
      navigate(slug, trigger);
      return;
    }
    const slug = slugFromHash();
    if (slug) show(slug); else clearPanel();
  });
  const initial = slugFromHash();
  if (initial) show(initial);
})();

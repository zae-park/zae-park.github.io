(() => {
  const dialog = document.querySelector('#project-drawer');
  if (!dialog || !dialog.showModal || !window.fetch) return;
  const title = dialog.querySelector('#drawer-title');
  const context = dialog.querySelector('#drawer-context');
  title.tabIndex = -1;
  const role = dialog.querySelector('#drawer-role');
  const content = dialog.querySelector('#drawer-content');
  const full = dialog.querySelector('#drawer-full');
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
    full.href = link.href;
    const switching = dialog.open;
    title.textContent = link.textContent.replace(/›\s*$/, '').trim();
    // The previous panel's related link may be removed below. Keep focus in the dialog.
    if (switching) title.focus({ preventScroll: true });
    context.textContent = '프로젝트 상세';
    role.textContent = '';
    content.textContent = '상세 내용을 불러오는 중입니다.';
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
        // Remove the redundant return link, keeping supporting material and related projects.
        main.querySelectorAll('.detail-links a').forEach(el => { if (el.textContent.trim() === '프로젝트 전체 보기') el.remove(); });
        const meta = header.querySelector('.eyebrow').textContent.trim();
        const category = main.querySelector('.story').dataset.category;
        data = { title: header.querySelector('h1').textContent,
          context: category, role: [meta === category ? '' : meta, header.querySelector('.role-line').textContent]
            .filter(Boolean).join(' · '), html: main.innerHTML };
        cache.set(slug, data);
      }
      if (controller.signal.aborted || active !== slug || !dialog.open) return;
      title.textContent = data.title;
      context.textContent = data.context;
      role.textContent = data.role;
      content.innerHTML = data.html;
      content.removeAttribute('aria-busy');
      scroll.scrollTop = 0;
    } catch (error) {
      if (controller.signal.aborted) return;
      content.textContent = '상세 정보를 불러오지 못했습니다. 아래의 독립 페이지 링크로 확인해 주세요.';
      content.removeAttribute('aria-busy');
    }
  }
  document.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const anchor = event.target.closest('a');
    if (anchor) {
      const slug = anchor.dataset.project || (dialog.contains(anchor) && anchor !== full ? slugs.get(new URL(anchor.href).pathname.replace(/\/$/, '')) : null);
      if (slug) { event.preventDefault(); navigate(slug, anchor); }
      return;
    }
    const row = event.target.closest('.project-row, .personal-list article');
    if (row && !window.getSelection()?.toString()) {
      const a = row.querySelector('[data-project]');
      if (a) navigate(a.dataset.project, a);
    }
  });
  close.addEventListener('click', dismiss);
  dialog.querySelector('.drawer-dismiss').addEventListener('click', dismiss);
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

(() => {
    'use strict';

    /* ===========================
       Anti-Clickjacking Guard
       =========================== */
    let isEmbedded = false;
    try {
        isEmbedded = window.self !== window.top;
    } catch {
        isEmbedded = true;
    }

    if (isEmbedded) {
        document.documentElement.classList.add('is-framed');
        try {
            window.top.location.replace(window.self.location.href);
        } catch {
            // Cross-origin frame: content stays hidden via .is-framed CSS rule
        }
        return;
    }

    /* ===========================
       Strict Marketplace Allowlist
       =========================== */
    const ALLOWED_HOSTS = Object.freeze(
        new Set([
            'shopee.co.id',
            's.shopee.co.id',
            'tokopedia.com',
            'www.tokopedia.com',
            'tk.tokopedia.com',
            'whatsapp.com',
            'www.whatsapp.com'
        ])
    );

    const MAX_URL_LENGTH = 2048;
    const MAX_QUERY_LENGTH = 100;

    function isAllowedAffiliateUrl(rawUrl) {
        if (typeof rawUrl !== 'string' || rawUrl.length === 0 || rawUrl.length > MAX_URL_LENGTH) {
            return false;
        }
        try {
            const parsed = new URL(rawUrl);
            return (
                parsed.protocol === 'https:' &&
                ALLOWED_HOSTS.has(parsed.hostname.toLowerCase()) &&
                !parsed.username &&
                !parsed.password
            );
        } catch {
            return false;
        }
    }

    function getCanonicalShareUrl() {
        const { protocol, origin, pathname } = window.location;
        if (protocol === 'https:' || protocol === 'http:') {
            return `${origin}${pathname}`;
        }
        return window.location.href;
    }

    /* ===========================
       Toast & Clipboard Helpers
       =========================== */
    const toastEl = document.getElementById('glassToast');
    const toastTextEl = document.getElementById('glassToastText');
    let toastTimer = null;

    function showToast(message) {
        if (!toastEl || !toastTextEl) return;
        toastTextEl.textContent = String(message);
        toastEl.classList.add('is-visible');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => {
            toastEl.classList.remove('is-visible');
        }, 2000);
    }

    async function copyToClipboard(text) {
        if (navigator.clipboard && window.isSecureContext) {
            await navigator.clipboard.writeText(text);
            return;
        }

        const input = document.createElement('textarea');
        input.value = text;
        input.className = 'sr-only-copy';
        input.setAttribute('readonly', '');
        input.setAttribute('aria-hidden', 'true');
        input.tabIndex = -1;
        document.body.appendChild(input);
        input.select();
        document.execCommand('copy');
        document.body.removeChild(input);
    }

    function setIconHref(svgUseParent, symbolId) {
        const useEl = svgUseParent ? svgUseParent.querySelector('use') : null;
        if (useEl) {
            useEl.setAttribute('href', symbolId);
        }
    }

    /* ===========================
       Enforce Safe External Links
       =========================== */
    document.querySelectorAll('a.link-card').forEach((anchor) => {
        const href = anchor.getAttribute('href') || '';
        anchor.setAttribute('rel', 'noopener noreferrer nofollow');
        anchor.setAttribute('referrerpolicy', 'no-referrer');

        if (!isAllowedAffiliateUrl(href)) {
            anchor.removeAttribute('href');
            anchor.setAttribute('aria-disabled', 'true');
            anchor.classList.add('is-blocked');
            return;
        }

        anchor.addEventListener('click', (event) => {
            const currentHref = anchor.getAttribute('href') || '';
            if (!isAllowedAffiliateUrl(currentHref)) {
                event.preventDefault();
                showToast('Tautan diblokir demi keamanan');
            }
        });
    });

    /* ===========================
       Theme Toggle (Dark / Light)
       =========================== */
    const themeToggleBtn = document.getElementById('themeToggleBtn');
    const themeMeta = document.querySelector('meta[name="theme-color"]');

    function applyTheme(theme, persist = false) {
        const resolved = theme === 'light' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', resolved);

        if (themeMeta) {
            themeMeta.setAttribute('content', resolved === 'light' ? '#eef4fb' : '#050914');
        }

        if (themeToggleBtn) {
            const isLight = resolved === 'light';
            setIconHref(themeToggleBtn, isLight ? '#icon-moon' : '#icon-sun');
            themeToggleBtn.setAttribute(
                'aria-label',
                isLight ? 'Beralih ke mode gelap' : 'Beralih ke mode terang'
            );
            themeToggleBtn.setAttribute('title', isLight ? 'Mode gelap' : 'Mode terang');
        }

        if (persist) {
            try {
                localStorage.setItem('hub-theme', resolved);
            } catch {
                // Ignore storage errors in restricted browsing contexts
            }
        }
    }

    let initialTheme = 'dark';
    try {
        const savedTheme = localStorage.getItem('hub-theme');
        if (savedTheme === 'light' || savedTheme === 'dark') {
            initialTheme = savedTheme;
        }
    } catch {
        initialTheme = 'dark';
    }
    applyTheme(initialTheme, false);

    if (themeToggleBtn) {
        themeToggleBtn.addEventListener('click', () => {
            const current = document.documentElement.getAttribute('data-theme') || 'dark';
            const next = current === 'dark' ? 'light' : 'dark';
            applyTheme(next, true);
            showToast(next === 'light' ? 'Mode terang aktif' : 'Mode gelap aktif');
        });
    }

    /* ===========================
       Share Page Button
       =========================== */
    const shareBtn = document.getElementById('sharePageBtn');
    const shareLabel = document.getElementById('sharePageLabel');
    let shareTimer = null;

    if (shareBtn && shareLabel) {
        shareBtn.addEventListener('click', async () => {
            const shareUrl = getCanonicalShareUrl();
            const isCoarsePointer = window.matchMedia('(pointer: coarse)').matches;

            if (isCoarsePointer && typeof navigator.share === 'function') {
                try {
                    await navigator.share({
                        title: document.title,
                        text: 'Rekomendasi Gadget & Laptop — sayabantucariinanda',
                        url: shareUrl
                    });
                    return;
                } catch (err) {
                    if (err && err.name === 'AbortError') return;
                }
            }

            try {
                await copyToClipboard(shareUrl);
                shareLabel.textContent = 'Tersalin!';
                showToast('Tautan halaman disalin');
                clearTimeout(shareTimer);
                shareTimer = setTimeout(() => {
                    shareLabel.textContent = 'Bagikan';
                }, 1900);
            } catch {
                showToast('Gagal menyalin tautan');
            }
        });
    }

    /* ===========================
       Copy Individual Link Buttons
       =========================== */
    document.querySelectorAll('.copy-btn').forEach((btn) => {
        let timer = null;

        btn.addEventListener('click', async (event) => {
            event.preventDefault();
            event.stopPropagation();

            const url = btn.getAttribute('data-copy-url') || '';
            if (!isAllowedAffiliateUrl(url)) {
                showToast('Tautan tidak valid');
                return;
            }

            try {
                await copyToClipboard(url);
                setIconHref(btn, '#icon-check');
                btn.classList.add('copied');
                showToast('Tautan berhasil disalin');
                clearTimeout(timer);
                timer = setTimeout(() => {
                    setIconHref(btn, '#icon-copy');
                    btn.classList.remove('copied');
                }, 1900);
            } catch {
                showToast('Gagal menyalin tautan');
            }
        });
    });

    /* ===========================
       Search & Category Filtering
       =========================== */
    const filterTabs = document.querySelectorAll('.filter-tab');
    const sections = document.querySelectorAll('.hub-section');
    const linkItems = document.querySelectorAll('.link-item');
    const searchInput = document.getElementById('searchInput');
    const searchShell = searchInput ? searchInput.closest('.search-shell') : null;
    const searchClearBtn = document.getElementById('searchClearBtn');
    const emptyStateEl = document.getElementById('emptyState');
    const emptyStateDescEl = document.getElementById('emptyStateDesc');
    const resetFilterBtn = document.getElementById('resetFilterBtn');

    let activeCategory = 'all';
    let searchQuery = '';

    function updateView() {
        const rawQuery = searchQuery.slice(0, MAX_QUERY_LENGTH).trim();
        const terms = rawQuery
            .toLowerCase()
            .split(/\s+/)
            .filter(Boolean);

        if (searchShell) {
            searchShell.classList.toggle('has-value', rawQuery.length > 0);
        }
        if (searchClearBtn) {
            searchClearBtn.hidden = rawQuery.length === 0;
        }

        let totalVisible = 0;

        sections.forEach((section) => {
            const sectionKey = section.getAttribute('data-section') || '';
            const itemsInSection = section.querySelectorAll('.link-item');
            let visibleInSection = 0;

            itemsInSection.forEach((item) => {
                const category = item.getAttribute('data-category') || '';
                const searchable = `${item.getAttribute('data-search') || ''} ${item.textContent || ''}`.toLowerCase();

                const matchesCategory =
                    activeCategory === 'all' ||
                    category === activeCategory ||
                    sectionKey === activeCategory;
                const matchesSearch = terms.length === 0 || terms.every((term) => searchable.includes(term));
                const shouldShow = matchesCategory && matchesSearch;

                item.classList.toggle('is-hidden', !shouldShow);
                if (shouldShow) {
                    visibleInSection += 1;
                    totalVisible += 1;
                }
            });

            section.classList.toggle('is-hidden', visibleInSection === 0);

            const countBadge = section.querySelector(`[data-section-count="${sectionKey}"]`);
            if (countBadge) {
                countBadge.textContent = String(visibleInSection);
            }
        });

        if (emptyStateEl) {
            const isEmpty = totalVisible === 0;
            emptyStateEl.hidden = !isEmpty;

            if (isEmpty && emptyStateDescEl) {
                emptyStateDescEl.textContent = rawQuery
                    ? `Tidak ada toko atau produk yang cocok dengan "${rawQuery}".`
                    : 'Tidak ada tautan pada kategori yang dipilih.';
            }
        }
    }

    filterTabs.forEach((tab) => {
        tab.addEventListener('click', () => {
            activeCategory = tab.getAttribute('data-filter') || 'all';

            filterTabs.forEach((item) => {
                const isActive = item === tab;
                item.classList.toggle('is-active', isActive);
                item.setAttribute('aria-pressed', String(isActive));
            });

            updateView();
        });
    });

    if (searchInput) {
        searchInput.addEventListener('input', () => {
            searchQuery = searchInput.value.slice(0, MAX_QUERY_LENGTH);
            updateView();
        });

        searchInput.addEventListener('keydown', (event) => {
            if (event.key === 'Escape') {
                if (searchInput.value) {
                    searchInput.value = '';
                    searchQuery = '';
                    updateView();
                } else {
                    searchInput.blur();
                }
            }
        });
    }

    if (searchClearBtn && searchInput) {
        searchClearBtn.addEventListener('click', () => {
            searchInput.value = '';
            searchQuery = '';
            updateView();
            searchInput.focus();
        });
    }

    if (resetFilterBtn) {
        resetFilterBtn.addEventListener('click', () => {
            activeCategory = 'all';
            searchQuery = '';
            if (searchInput) searchInput.value = '';

            filterTabs.forEach((item) => {
                const isAll = item.getAttribute('data-filter') === 'all';
                item.classList.toggle('is-active', isAll);
                item.setAttribute('aria-pressed', String(isAll));
            });

            updateView();
        });
    }

    // Press "/" anywhere to focus search
    document.addEventListener('keydown', (event) => {
        if (event.key !== '/' || event.ctrlKey || event.metaKey || event.altKey) return;
        const target = event.target;
        if (
            target instanceof HTMLInputElement ||
            target instanceof HTMLTextAreaElement ||
            (target instanceof HTMLElement && target.isContentEditable)
        ) {
            return;
        }
        if (searchInput) {
            event.preventDefault();
            searchInput.focus();
        }
    });

    // Initialize view counts cleanly
    if (linkItems.length > 0) {
        updateView();
    }

    /* ===========================
       Interactive Glass Spotlight
       =========================== */
    if (window.matchMedia('(pointer: fine)').matches) {
        document.querySelectorAll('.link-card').forEach((card) => {
            card.addEventListener('pointermove', (event) => {
                const rect = card.getBoundingClientRect();
                const x = ((event.clientX - rect.left) / rect.width) * 100;
                const y = ((event.clientY - rect.top) / rect.height) * 100;
                card.style.setProperty('--mx', `${x.toFixed(1)}%`);
                card.style.setProperty('--my', `${y.toFixed(1)}%`);
            });
        });
    }
})();

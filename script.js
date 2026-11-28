document.documentElement.classList.add('js');

document.addEventListener('DOMContentLoaded', () => {
    const body = document.body;

    /* ---------- Year ---------- */

    document.querySelectorAll('[data-year]').forEach((el) => {
        el.textContent = new Date().getFullYear();
    });

    /* ---------- Active navigation ---------- */

    const currentPage = (window.location.pathname.split('/').pop() || 'index.html').toLowerCase();

    document.querySelectorAll('.nav-link, .nav-panel-link, .footer-list a').forEach((link) => {
        const href = (link.getAttribute('href') || '').split('/').pop().toLowerCase() || 'index.html';
        if (href === currentPage) {
            link.classList.add('is-active');
            link.setAttribute('aria-current', 'page');
        }
    });

    /* ---------- Floating navigation ---------- */

    const siteNav = document.querySelector('.site-nav');
    const navToggle = document.querySelector('.nav-toggle');
    const navPanel = document.getElementById('nav-panel');

    const setNav = (open) => {
        body.classList.toggle('is-nav-open', open);
        if (navToggle) {
            navToggle.setAttribute('aria-expanded', String(open));
            navToggle.setAttribute('aria-label', open ? 'Tutup menu' : 'Buka menu');
        }
        if (navPanel) navPanel.setAttribute('aria-hidden', String(!open));
    };

    if (siteNav) {
        const onScroll = () => siteNav.classList.toggle('is-scrolled', window.scrollY > 8);
        onScroll();
        window.addEventListener('scroll', onScroll, { passive: true });
    }

    if (navToggle) {
        navToggle.addEventListener('click', () => setNav(!body.classList.contains('is-nav-open')));
    }

    if (navPanel) {
        navPanel.querySelectorAll('a').forEach((link) => {
            link.addEventListener('click', () => setNav(false));
        });
    }

    document.addEventListener('click', (event) => {
        if (!body.classList.contains('is-nav-open')) return;
        if (navPanel && navPanel.contains(event.target)) return;
        if (navToggle && navToggle.contains(event.target)) return;
        setNav(false);
    });

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') setNav(false);
    });

    window.addEventListener('resize', () => {
        if (window.innerWidth > 860) setNav(false);
    });

    /* ---------- Reveal on scroll ---------- */

    const revealItems = document.querySelectorAll('[data-reveal]');

    if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-visible');
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });

        revealItems.forEach((item) => observer.observe(item));
    } else {
        revealItems.forEach((item) => item.classList.add('is-visible'));
    }

    /* ---------- Lightbox ---------- */

    const lightbox = document.getElementById('lightbox');
    let closeLightbox = () => {};

    if (lightbox) {
        const lbImg = document.getElementById('lightbox-img');
        const lbCaption = document.getElementById('lightbox-caption');
        const lbCount = lightbox.querySelector('[data-lb-count]');
        const closeButton = lightbox.querySelector('.lb-close');
        const prevButton = lightbox.querySelector('.lb-prev');
        const nextButton = lightbox.querySelector('.lb-next');
        let current = null;

        const visibleTriggers = () => Array.from(document.querySelectorAll('[data-lightbox]'))
            .filter((trigger) => !trigger.classList.contains('is-hidden'));

        const pad = (n) => String(n).padStart(2, '0');

        const render = () => {
            if (!current || !lbImg) return;
            const thumb = current.querySelector('img');
            lbImg.src = current.getAttribute('data-lightbox') || '';
            lbImg.alt = thumb ? thumb.alt : '';
            if (lbCaption) lbCaption.textContent = current.getAttribute('data-caption') || '';

            const list = visibleTriggers();
            const position = list.indexOf(current);
            if (lbCount) lbCount.textContent = pad(position + 1) + ' / ' + pad(list.length);
        };

        const openLightbox = (trigger) => {
            if (!visibleTriggers().includes(trigger)) return;
            current = trigger;
            render();
            lightbox.classList.add('is-open');
            lightbox.setAttribute('aria-hidden', 'false');
            body.classList.add('no-scroll');
            if (closeButton) closeButton.focus();
        };

        closeLightbox = () => {
            const restore = current;
            lightbox.classList.remove('is-open');
            lightbox.setAttribute('aria-hidden', 'true');
            body.classList.remove('no-scroll');
            if (lbImg) lbImg.removeAttribute('src');
            current = null;
            if (restore) restore.focus();
        };

        const move = (direction) => {
            const list = visibleTriggers();
            if (!list.length) return;
            const position = list.indexOf(current);
            current = list[(position + direction + list.length) % list.length];
            render();
        };

        document.addEventListener('click', (event) => {
            const trigger = event.target.closest('[data-lightbox]');
            if (trigger && !trigger.classList.contains('is-hidden')) openLightbox(trigger);
        });

        if (closeButton) closeButton.addEventListener('click', closeLightbox);
        if (prevButton) prevButton.addEventListener('click', () => move(-1));
        if (nextButton) nextButton.addEventListener('click', () => move(1));

        lightbox.addEventListener('click', (event) => {
            if (event.target === lightbox || event.target.classList.contains('lightbox-stage')) {
                closeLightbox();
            }
        });

        document.addEventListener('keydown', (event) => {
            if (!lightbox.classList.contains('is-open')) return;
            if (event.key === 'Escape') closeLightbox();
            if (event.key === 'ArrowLeft') move(-1);
            if (event.key === 'ArrowRight') move(1);
        });
    }

    /* ---------- Gallery filters ---------- */

    const galleryItems = Array.from(document.querySelectorAll('.masonry-item'));
    const filterButtons = Array.from(document.querySelectorAll('.filter[data-filter]'));
    const filterCount = document.querySelector('[data-count]');

    filterButtons.forEach((button) => {
        button.addEventListener('click', () => {
            const filter = button.getAttribute('data-filter') || 'all';
            if (lightbox && lightbox.classList.contains('is-open')) closeLightbox();

            let visible = 0;

            galleryItems.forEach((item) => {
                const match = filter === 'all' || item.getAttribute('data-cat') === filter;
                item.classList.toggle('is-hidden', !match);
                if (match) {
                    item.classList.add('is-visible');
                    visible += 1;
                }
            });

            filterButtons.forEach((btn) => {
                const active = btn === button;
                btn.classList.toggle('is-active', active);
                btn.setAttribute('aria-pressed', String(active));
            });

            if (filterCount) filterCount.textContent = visible + ' foto';
        });
    });

    /* ---------- Contact form ---------- */

    const form = document.getElementById('contact-form');

    if (form) {
        const status = form.querySelector('[data-form-status]');
        const target = 'abdullahaslam@email.com';

        const setStatus = (message) => {
            if (!status) return;
            status.textContent = message;
            status.classList.toggle('is-visible', Boolean(message));
        };

        form.addEventListener('submit', (event) => {
            event.preventDefault();

            if (!form.checkValidity()) {
                form.reportValidity();
                setStatus('Lengkapi dulu nama, email, dan pesanmu ya.');
                return;
            }

            const data = new FormData(form);
            const nama = String(data.get('nama') || '').trim();
            const email = String(data.get('email') || '').trim();
            const subjek = String(data.get('subjek') || 'Pesan dari website').trim();
            const pesan = String(data.get('pesan') || '').trim();

            const isi = [
                'Nama: ' + nama,
                'Email: ' + email,
                'Subjek: ' + subjek,
                '',
                pesan
            ].join('\n');

            const href = 'mailto:' + target
                + '?subject=' + encodeURIComponent('[Website] ' + subjek + ' — ' + nama)
                + '&body=' + encodeURIComponent(isi);

            setStatus('Membuka aplikasi email kamu… Jika tidak terbuka, kirim langsung ke ' + target + '.');
            window.location.href = href;
        });

        form.querySelectorAll('input, select, textarea').forEach((field) => {
            field.addEventListener('input', () => {
                if (status && status.classList.contains('is-visible')) setStatus('');
            });
        });
    }
});

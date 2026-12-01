// George project page: small interactions for the brand book
document.addEventListener('DOMContentLoaded', function () {
    const page = document.querySelector('.george-page');
    if (!page) return;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    // cover: the artwork drifts against the pointer, the logo follows it a little
    const hero = page.querySelector('.gb-hero');
    if (hero && finePointer && !reduceMotion) {
        hero.addEventListener('pointermove', e => {
            const r = hero.getBoundingClientRect();
            hero.style.setProperty('--px', ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
            hero.style.setProperty('--py', ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
        });
        hero.addEventListener('pointerleave', () => {
            hero.style.setProperty('--px', 0);
            hero.style.setProperty('--py', 0);
        });
    }

    // chapter index: highlight the chapter on screen
    const indexLinks = [...page.querySelectorAll('.gb-index a')];
    if (indexLinks.length && 'IntersectionObserver' in window) {
        const byId = new Map(indexLinks.map(a => [a.getAttribute('href').slice(1), a]));
        const spy = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                if (!entry.isIntersecting) return;
                indexLinks.forEach(a => a.classList.remove('is-active'));
                const link = byId.get(entry.target.id);
                if (link) {
                    link.classList.add('is-active');
                    const bar = link.parentElement;
                    bar.scrollTo({ left: link.offsetLeft - bar.clientWidth / 2 + link.clientWidth / 2, behavior: 'smooth' });
                }
            });
        }, { rootMargin: '-45% 0px -50% 0px' });
        byId.forEach((_, id) => {
            const chapter = document.getElementById(id);
            if (chapter) spy.observe(chapter);
        });
    }

    // logo study: construction layers on / off
    const board = page.querySelector('.gb-study__board');
    board?.querySelectorAll('.gb-toggle').forEach(btn => {
        btn.addEventListener('click', () => {
            const on = btn.getAttribute('aria-pressed') !== 'true';
            btn.setAttribute('aria-pressed', on);
            const layers = [...board.querySelectorAll('.gb-toggle[aria-pressed="true"]')].map(b => b.dataset.layer);
            board.dataset.layers = layers.join(' ');
        });
    });

    // colour: click to copy the HEX code
    const status = page.querySelector('.gb-copied');
    let statusTimer;
    page.querySelectorAll('.gb-colour').forEach(chip => {
        chip.addEventListener('click', async () => {
            const hex = chip.dataset.hex;
            try {
                await navigator.clipboard.writeText(hex);
                status.textContent = hex + ' copied';
            } catch (err) {
                status.textContent = hex;
            }
            chip.classList.add('is-copied');
            status.classList.add('show');
            clearTimeout(statusTimer);
            statusTimer = setTimeout(() => {
                status.classList.remove('show');
                chip.classList.remove('is-copied');
            }, 1600);
        });
    });

    // colour balance bar: hovering a segment lights up its chip
    page.querySelectorAll('.gb-balance span').forEach(seg => {
        const chip = page.querySelector(`.gb-colour[data-hex="${seg.style.getPropertyValue('--c').trim()}"]`);
        if (!chip) return;
        seg.addEventListener('pointerenter', () => chip.classList.add('is-lit'));
        seg.addEventListener('pointerleave', () => chip.classList.remove('is-lit'));
    });

    // type tester: weight slider
    const slider = page.querySelector('.gb-type__slider input');
    const sample = page.querySelector('.gb-type__sample');
    const output = page.querySelector('.gb-type__slider output');
    if (slider && sample) {
        const setWeight = () => {
            sample.style.fontWeight = slider.value;
            output.textContent = slider.value;
            slider.style.setProperty('--fill', ((slider.value - slider.min) / (slider.max - slider.min) * 100) + '%');
        };
        slider.addEventListener('input', setWeight);
        setWeight();
    }

    // artworks: arrow buttons and drag to scroll
    const track = page.querySelector('.gb-gallery__track');
    if (track) {
        page.querySelectorAll('.gb-gallery__buttons .gb-round').forEach(btn => {
            btn.addEventListener('click', () => {
                const step = track.querySelector('.gb-gallery__item:not(.gb-gallery__item--wide)')?.offsetWidth || 300;
                track.scrollBy({ left: Number(btn.dataset.dir) * (step + 16), behavior: reduceMotion ? 'auto' : 'smooth' });
            });
        });

        if (finePointer) {
            let startX = 0, startLeft = 0, dragging = false, moved = false;
            track.addEventListener('pointerdown', e => {
                dragging = true;
                moved = false;
                startX = e.clientX;
                startLeft = track.scrollLeft;
                track.classList.add('is-dragging');
            });
            window.addEventListener('pointermove', e => {
                if (!dragging) return;
                const dx = e.clientX - startX;
                if (Math.abs(dx) > 4) moved = true;
                track.scrollLeft = startLeft - dx;
            });
            window.addEventListener('pointerup', () => {
                if (!dragging) return;
                dragging = false;
                track.classList.remove('is-dragging');
            });
            track.addEventListener('click', e => {
                if (moved) e.preventDefault();
            }, true);
            track.addEventListener('dragstart', e => e.preventDefault());
        }
    }
});

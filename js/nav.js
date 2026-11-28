/** Mobile menu toggle, active-section highlighting and the back-to-top button. */
export function initNav() {
    initMenu();
    initActiveSection();
    initBackToTop();
}

function initMenu() {
    const header = document.querySelector('.site-header');
    const toggle = document.querySelector('[data-menu-toggle]');
    const nav = document.getElementById(toggle.getAttribute('aria-controls'));

    const setOpen = (open) => {
        toggle.setAttribute('aria-expanded', String(open));
        toggle.setAttribute('aria-label', open ? 'Close menu' : 'Menu');
        nav.classList.toggle('is-open', open);
    };

    toggle.addEventListener('click', () => {
        setOpen(toggle.getAttribute('aria-expanded') !== 'true');
    });

    nav.addEventListener('click', (event) => {
        if (event.target.closest('a')) {
            setOpen(false);
        }
    });

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
            setOpen(false);
            toggle.focus();
        }
    });

    header.classList.add('nav-ready');
}

function initActiveSection() {
    const links = new Map(
        [...document.querySelectorAll('.site-nav a[href^="#"]')].map((link) => [link.hash.slice(1), link]),
    );
    const sections = [...links.keys()].map((id) => document.getElementById(id));

    // A section counts as current while it crosses the middle band of the viewport.
    const observer = new IntersectionObserver((entries) => {
        for (const entry of entries) {
            const link = links.get(entry.target.id);
            if (entry.isIntersecting) {
                link.setAttribute('aria-current', 'true');
            } else {
                link.removeAttribute('aria-current');
            }
        }
    }, { rootMargin: '-45% 0px -50% 0px' });

    for (const section of sections) {
        observer.observe(section);
    }
}

function initBackToTop() {
    const button = document.querySelector('[data-to-top]');
    const hero = document.querySelector('.hero');

    const observer = new IntersectionObserver(([entry]) => {
        button.classList.toggle('is-visible', !entry.isIntersecting);
    });
    observer.observe(hero);
}

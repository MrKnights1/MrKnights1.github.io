const motionAllowed = window.matchMedia('(prefers-reduced-motion: no-preference)');

let observer = null;

/**
 * Fades `.reveal` elements in as they enter the viewport.
 * Content is only hidden once this has run (the `reveal-ready` class), and never with reduced motion.
 */
export function initReveal() {
    if (!motionAllowed.matches) {
        return;
    }

    observer = new IntersectionObserver(onIntersect);
    observeReveal(document.querySelectorAll('.reveal'));
    document.documentElement.classList.add('reveal-ready');
}

/** Registers elements added after load (e.g. live project cards). No-op when reveal is inactive. */
export function observeReveal(elements) {
    if (!observer) {
        return;
    }

    for (const element of elements) {
        // Elements already on screen are shown immediately so they never flicker out.
        const rect = element.getBoundingClientRect();
        if (rect.top < window.innerHeight && rect.bottom > 0) {
            element.classList.add('is-visible');
        } else {
            observer.observe(element);
        }
    }
}

function onIntersect(entries) {
    for (const entry of entries) {
        if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
        }
    }
}

const TYPE_DELAY_MS = 90;
const ERASE_DELAY_MS = 45;
const HOLD_MS = 2000;
const GAP_MS = 400;

/**
 * Cycles the hero role line through the roles in `data-typed`.
 * With reduced motion the server-rendered first role stays as static text.
 */
export function initTyping() {
    const element = document.querySelector('[data-typed]');
    if (!window.matchMedia('(prefers-reduced-motion: no-preference)').matches) {
        return;
    }

    const roles = JSON.parse(element.dataset.typed);
    let roleIndex = 0;
    let length = roles[0].length;

    const erase = () => {
        length -= 1;
        element.textContent = roles[roleIndex].slice(0, length);
        if (length > 0) {
            setTimeout(erase, ERASE_DELAY_MS);
        } else {
            roleIndex = (roleIndex + 1) % roles.length;
            setTimeout(type, GAP_MS);
        }
    };

    const type = () => {
        length += 1;
        element.textContent = roles[roleIndex].slice(0, length);
        if (length < roles[roleIndex].length) {
            setTimeout(type, TYPE_DELAY_MS);
        } else {
            setTimeout(erase, HOLD_MS);
        }
    };

    setTimeout(erase, HOLD_MS);
}

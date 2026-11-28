// Animates the same with or without prefers-reduced-motion and has no pause control: owner decision.

const AREA_PER_PARTICLE = 12000;
const MIN_PARTICLES = 24;
const MAX_PARTICLES = 110;
const LINK_DISTANCE = 150;
const MAX_SPEED = 0.6;
const REPULSE_RADIUS = 110;
const REPULSE_STRENGTH = 3;
const EDGE_MARGIN = 10;
const MAX_PIXEL_RATIO = 2;
const FRAME_MS = 1000 / 60;
const MAX_FRAME_SKIP = 3;
const RESIZE_DEBOUNCE_MS = 150;

/** Network-of-nodes background drawn on the fixed `.particles` canvas. Colours come from CSS tokens. */
export function initParticles() {
    const field = new ParticleField(document.querySelector('.particles'));
    bindEvents(field);
    field.resize();
    field.start();
}

class ParticleField {
    constructor(canvas) {
        this.canvas = canvas;
        this.context = canvas.getContext('2d');
        this.pointer = { x: 0, y: 0, active: false };
        this.particles = [];
        this.colors = readColors();
        this.width = 0;
        this.height = 0;
        this.frame = 0;
        this.lastTime = 0;
        this.step = this.step.bind(this);
    }

    resize() {
        const ratio = Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO);
        this.width = window.innerWidth;
        this.height = window.innerHeight;
        this.canvas.width = Math.round(this.width * ratio);
        this.canvas.height = Math.round(this.height * ratio);
        this.context.setTransform(ratio, 0, 0, ratio, 0, 0);

        const byArea = Math.round((this.width * this.height) / AREA_PER_PARTICLE);
        const target = Math.min(MAX_PARTICLES, Math.max(MIN_PARTICLES, byArea));
        this.particles = this.particles.filter((p) => p.x <= this.width && p.y <= this.height).slice(0, target);
        while (this.particles.length < target) {
            this.particles.push(createParticle(this.width, this.height));
        }
    }

    start() {
        if (!this.frame) {
            this.lastTime = 0;
            this.frame = requestAnimationFrame(this.step);
        }
    }

    stop() {
        cancelAnimationFrame(this.frame);
        this.frame = 0;
    }

    refreshColors() {
        this.colors = readColors();
    }

    step(time) {
        const elapsed = this.lastTime ? Math.min((time - this.lastTime) / FRAME_MS, MAX_FRAME_SKIP) : 1;
        this.lastTime = time;
        move(this.particles, elapsed, this.width, this.height, this.pointer);
        draw(this.context, this.particles, this.colors, this.width, this.height);
        this.frame = requestAnimationFrame(this.step);
    }
}

function bindEvents(field) {
    let resizeTimer = 0;
    window.addEventListener('resize', () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => field.resize(), RESIZE_DEBOUNCE_MS);
    });

    // Paused only while the tab is in the background, to save CPU; visitors never see it stop.
    document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
            field.stop();
        } else {
            field.start();
        }
    });

    document.addEventListener('themechange', () => field.refreshColors());

    if (window.matchMedia('(pointer: fine)').matches) {
        window.addEventListener('pointermove', (event) => {
            field.pointer.x = event.clientX;
            field.pointer.y = event.clientY;
            field.pointer.active = true;
        });
        document.documentElement.addEventListener('pointerleave', () => {
            field.pointer.active = false;
        });
    }
}

function readColors() {
    const style = getComputedStyle(document.documentElement);
    return {
        rgb: style.getPropertyValue('--particle-rgb').trim(),
        nodeAlpha: Number.parseFloat(style.getPropertyValue('--particle-alpha')),
        linkAlpha: Number.parseFloat(style.getPropertyValue('--link-alpha')),
    };
}

function createParticle(width, height) {
    const angle = Math.random() * Math.PI * 2;
    const speed = MAX_SPEED * (0.25 + Math.random() * 0.75);
    return {
        x: Math.random() * width,
        y: Math.random() * height,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        radius: 1 + Math.random() * 1.6,
    };
}

function move(particles, elapsed, width, height, pointer) {
    for (const p of particles) {
        p.x += p.vx * elapsed;
        p.y += p.vy * elapsed;
        if (pointer.active) {
            repulse(p, pointer, elapsed);
        }
        wrap(p, width, height);
    }
}

function repulse(p, pointer, elapsed) {
    const dx = p.x - pointer.x;
    const dy = p.y - pointer.y;
    const distance = Math.hypot(dx, dy);
    if (distance === 0 || distance >= REPULSE_RADIUS) {
        return;
    }
    const push = ((REPULSE_RADIUS - distance) / REPULSE_RADIUS) * REPULSE_STRENGTH * elapsed;
    p.x += (dx / distance) * push;
    p.y += (dy / distance) * push;
}

// Wrapping instead of bouncing keeps the density even across the screen.
function wrap(p, width, height) {
    if (p.x < -EDGE_MARGIN) p.x = width + EDGE_MARGIN;
    if (p.x > width + EDGE_MARGIN) p.x = -EDGE_MARGIN;
    if (p.y < -EDGE_MARGIN) p.y = height + EDGE_MARGIN;
    if (p.y > height + EDGE_MARGIN) p.y = -EDGE_MARGIN;
}

function draw(context, particles, colors, width, height) {
    context.clearRect(0, 0, width, height);
    context.lineWidth = 1;
    for (let i = 0; i < particles.length; i += 1) {
        for (let j = i + 1; j < particles.length; j += 1) {
            drawLink(context, particles[i], particles[j], colors);
        }
    }

    context.fillStyle = `rgb(${colors.rgb} / ${colors.nodeAlpha})`;
    for (const p of particles) {
        context.beginPath();
        context.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        context.fill();
    }
}

function drawLink(context, a, b, colors) {
    const distance = Math.hypot(a.x - b.x, a.y - b.y);
    if (distance >= LINK_DISTANCE) {
        return;
    }
    const alpha = (1 - distance / LINK_DISTANCE) * colors.linkAlpha;
    context.strokeStyle = `rgb(${colors.rgb} / ${alpha.toFixed(3)})`;
    context.beginPath();
    context.moveTo(a.x, a.y);
    context.lineTo(b.x, b.y);
    context.stroke();
}

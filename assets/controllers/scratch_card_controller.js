import { Controller } from '@hotwired/stimulus';

const LATEX = [139, 142, 149];
const BRISTLES = 16;
const FADE_MS = 420;
const SWEEP_MS = 1100;
const COPIED_MS = 1600;
const SAMPLE_W = 64;
const SAMPLE_H = 16;
const REST = { x: 0.72, y: 0.16 };

// Motif géométrique architectural discret (losanges/cubes Quality'Diag) imprimé sur le latex
const CUBE_PATH = 'M12 2L22 7.5V16.5L12 22L2 16.5V7.5L12 2Z';

const clamp = (n, min, max) => Math.min(Math.max(n, min), max);
const prefersReduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Carte à gratter métallique brandée Quality'Diag (Stimulus + Canvas 2D).
 */
export default class extends Controller {
    static targets = ['card', 'strip', 'canvas', 'codeWrap', 'codeValue', 'labelBefore', 'labelAfter', 'copyBtn'];
    static values = {
        code: { type: String, default: 'BIENVENUE20' },
        brushSize: { type: Number, default: 24 },
        threshold: { type: Number, default: 0.58 },
    };

    connect() {
        this.open = false;
        this.cleared = false;
        this.pressed = false;
        this.fromPointer = false;
        this.last = null;
        this.grip = [];
        this.moves = 0;

        // Light animation state
        this.lightFrame = 0;
        this.lightBefore = 0;
        this.lightSweep = 0;
        this.lightNow = { ...REST };
        this.lightGoal = { ...REST };

        this.sample = document.createElement('canvas');
        this.sample.width = SAMPLE_W;
        this.sample.height = SAMPLE_H;
        this.sampleCtx = this.sample.getContext('2d', { willReadFrequently: true });

        this.resizeObserver = new ResizeObserver(() => this.paintStrip(true));
        if (this.hasStripTarget) {
            this.resizeObserver.observe(this.stripTarget);
        }
        this.paintStrip(false);
    }

    disconnect() {
        cancelAnimationFrame(this.lightFrame);
        clearTimeout(this.fadeTimer);
        clearTimeout(this.copyTimer);
        this.resizeObserver?.disconnect();
    }

    /** Appelé quand la pop-up passe à l'étape 2 (le canvas devient visible et prend sa vraie largeur). */
    initCanvas() {
        requestAnimationFrame(() => this.paintStrip(false));
    }

    paintStrip(preserveWorn) {
        if (this.cleared || !this.hasStripTarget || !this.hasCanvasTarget) return;
        const button = this.stripTarget;
        const canvas = this.canvasTarget;
        const w = button.offsetWidth;
        const h = button.offsetHeight;
        if (!w || !h) return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        let before = null;
        if (preserveWorn && this.moves > 0 && canvas.width > 0 && canvas.height > 0) {
            before = document.createElement('canvas');
            before.width = canvas.width;
            before.height = canvas.height;
            before.getContext('2d')?.drawImage(canvas, 0, 0);
        }

        const dpr = Math.min(window.devicePixelRatio || 1, 3);
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);

        this.drawLatex(ctx, w, h, dpr);
        ctx.globalCompositeOperation = 'destination-out';
        ctx.lineCap = 'round';
        ctx.strokeStyle = '#000';
        button.style.backgroundColor = 'transparent';

        if (before) {
            ctx.globalCompositeOperation = 'destination-in';
            ctx.drawImage(before, 0, 0, w, h);
            ctx.globalCompositeOperation = 'destination-out';
        }
    }

    drawLatex(ctx, w, h, dpr) {
        const pw = ctx.canvas.width;
        const ph = ctx.canvas.height;
        const image = ctx.createImageData(pw, ph);
        const { data } = image;
        for (let y = 0; y < ph; y++) {
            const fall = (0.5 - y / ph) * 9;
            for (let x = 0; x < pw; x++) {
                const i = (y * pw + x) * 4;
                const speck = Math.random();
                const n = (Math.random() - 0.5) * 17 + (speck > 0.985 ? 26 : speck < 0.012 ? -24 : 0);
                data[i] = LATEX[0] + n + fall;
                data[i + 1] = LATEX[1] + n + fall;
                data[i + 2] = LATEX[2] + n + fall;
                data[i + 3] = 255;
            }
        }
        ctx.putImageData(image, 0, 0);

        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        const shape = new Path2D(CUBE_PATH);
        const scale = 0.52;
        for (const [offset, tone] of [[0.7, 'rgba(255,255,255,0.16)'], [0, 'rgba(23,59,104,0.22)']]) {
            ctx.fillStyle = tone;
            for (let row = 0; row * 14 < h + 14; row++) {
                for (let x = row % 2 ? 22 : 6; x < w + 14; x += 30) {
                    ctx.save();
                    ctx.translate(x, row * 14 + 6 + offset);
                    ctx.scale(scale, scale);
                    ctx.translate(-12, -12);
                    ctx.fill(shape);
                    ctx.restore();
                }
            }
        }
    }

    // ── Pointer & Scratch ───────────────────────────────────────────────
    cardPointerMove(event) {
        if (event.pointerType === 'mouse' || this.pressed) {
            this.pointLightFromEvent(event);
        }
    }

    cardPointerLeave() {
        if (!this.pressed) this.restLight();
    }

    stripDown(event) {
        if (this.open || !event.isPrimary || event.button !== 0) return;
        event.currentTarget.setPointerCapture(event.pointerId);
        this.pressed = true;
        this.fromPointer = true;
        this.last = { x: event.offsetX, y: event.offsetY };
        this.grip = Array.from({ length: BRISTLES }, () => 0.35 + Math.random() * 0.65);
        this.drag({ x: event.offsetX - 1.5, y: event.offsetY - 1 }, { x: event.offsetX + 1.5, y: event.offsetY + 1 });
        this.moves += 1;
        this.pointLightFromEvent(event);
    }

    stripMove(event) {
        if (!this.pressed || !event.isPrimary || this.open) return;
        const batch = event.getCoalescedEvents ? event.getCoalescedEvents() : [];
        const events = batch.length > 0 ? batch : [event];
        const rect = this.stripTarget.getBoundingClientRect();
        for (const move of events) {
            const p = { x: move.clientX - rect.left, y: move.clientY - rect.top };
            if (this.last) {
                this.drag(this.last, p);
            }
            this.last = p;
            this.moves += 1;
            if (this.moves % 6 === 0) this.checkThreshold();
        }
    }

    stripEnd(event) {
        if (!this.pressed || !event.isPrimary) return;
        this.pressed = false;
        this.last = null;
        if (event.pointerType === 'mouse') this.pointLightFromEvent(event);
        else this.restLight();
        this.checkThreshold();
    }

    stripClick() {
        // Clic clavier / lecteur d'écran (sans pointerDown préalable)
        if (this.fromPointer) {
            this.fromPointer = false;
            return;
        }
        this.reveal();
    }

    drag(from, to) {
        const ctx = this.canvasTarget.getContext('2d');
        if (!ctx) return;
        const dx = to.x - from.x;
        const dy = to.y - from.y;
        const length = Math.hypot(dx, dy);
        if (length < 0.4) return;
        const size = this.brushSizeValue;
        const gap = size / BRISTLES;
        const nx = -dy / length;
        const ny = dx / length;
        const steps = Math.max(1, Math.ceil(length / 3));

        for (let s = 0; s < steps; s++) {
            const ax = from.x + (dx * s) / steps;
            const ay = from.y + (dy * s) / steps;
            const bx = from.x + (dx * (s + 1)) / steps;
            const by = from.y + (dy * (s + 1)) / steps;
            for (let i = 0; i < BRISTLES; i++) {
                const side = (i / (BRISTLES - 1)) * 2 - 1;
                this.grip[i] = clamp(this.grip[i] + (Math.random() - 0.485) * 0.2, 0, 1);
                if (this.grip[i] < 0.17 + Math.pow(Math.abs(side), 4) * 0.45) continue;
                const off = (side * size) / 2 + (Math.random() - 0.5) * 0.5;
                const lead = (0.5 - side * side) * size * 0.3 + Math.random() * 1.2;
                const ox = nx * off + (dx / length) * lead;
                const oy = ny * off + (dy / length) * lead;
                ctx.lineWidth = gap * (1.05 + this.grip[i] * 0.5);
                ctx.beginPath();
                ctx.moveTo(ax + ox, ay + oy);
                ctx.lineTo(bx + ox, by + oy);
                ctx.stroke();
            }
        }
    }

    checkThreshold() {
        if (this.open || !this.sampleCtx) return;
        this.sampleCtx.clearRect(0, 0, SAMPLE_W, SAMPLE_H);
        this.sampleCtx.drawImage(this.canvasTarget, 0, 0, SAMPLE_W, SAMPLE_H);
        const { data } = this.sampleCtx.getImageData(0, 0, SAMPLE_W, SAMPLE_H);
        let sum = 0;
        for (let i = 3; i < data.length; i += 4) sum += data[i];
        const cleared = 1 - sum / (255 * SAMPLE_W * SAMPLE_H);
        if (cleared >= this.thresholdValue) {
            this.reveal();
        }
    }

    reveal() {
        if (this.open) return;
        this.open = true;
        this.pressed = false;
        this.element.dataset.revealed = 'true';
        this.restLight();
        this.sweepLight();

        window.dispatchEvent(new CustomEvent('qd:track', {
            detail: { event: 'promo_code_revealed', params: { promo_code: this.codeValue } },
        }));

        this._injectExpiry();

        this.fadeTimer = setTimeout(() => {
            this.cleared = true;
            if (this.hasStripTarget) this.stripTarget.hidden = true;
        }, FADE_MS);
    }

    _injectExpiry() {
        const expiry = new Date(Date.now() + 48 * 3600 * 1000);
        const formatted = expiry.toLocaleString('fr-FR', {
            weekday: 'long', day: 'numeric', month: 'long',
            hour: '2-digit', minute: '2-digit',
        });
        const el = document.createElement('p');
        el.className = 'qd-scratch__expiry';
        el.textContent = `Valable 48 h — expire le ${formatted}`;
        if (this.hasCodeWrapTarget) {
            this.codeWrapTarget.insertAdjacentElement('afterend', el);
        }
    }

    async copyCode() {
        const val = this.codeValue;
        try {
            await navigator.clipboard.writeText(val);
        } catch {
            return;
        }
        if (this.hasCopyBtnTarget) {
            this.copyBtnTarget.classList.add('is-copied');
            this.copyBtnTarget.setAttribute('aria-label', 'Code copié !');
            clearTimeout(this.copyTimer);
            this.copyTimer = setTimeout(() => {
                this.copyBtnTarget.classList.remove('is-copied');
                this.copyBtnTarget.setAttribute('aria-label', 'Copier le code');
            }, COPIED_MS);
        }
    }

    // ── Metallic Light Engine ───────────────────────────────────────────
    pointLightFromEvent(event) {
        if (prefersReduced() || !this.hasCardTarget) return;
        const rect = this.cardTarget.getBoundingClientRect();
        this.lightGoal.x = clamp((event.clientX - rect.left) / rect.width, 0, 1);
        this.lightGoal.y = clamp((event.clientY - rect.top) / rect.height, 0, 1);
        this.wakeLight();
    }

    restLight() {
        this.lightGoal = { ...REST };
        this.wakeLight();
    }

    sweepLight() {
        if (prefersReduced()) return;
        this.lightSweep = performance.now();
        this.wakeLight();
    }

    wakeLight() {
        if (!this.lightFrame) {
            this.lightFrame = requestAnimationFrame((t) => this.tickLight(t));
        }
    }

    tickLight(time) {
        const step = this.lightBefore ? Math.min((time - this.lightBefore) / 16.7, 3) : 1;
        this.lightBefore = time;
        const ease = 1 - Math.pow(0.87, step);
        let moving = false;

        for (const k of ['x', 'y']) {
            this.lightNow[k] += (this.lightGoal[k] - this.lightNow[k]) * ease;
            if (Math.abs(this.lightGoal[k] - this.lightNow[k]) < 0.0015) this.lightNow[k] = this.lightGoal[k];
            else moving = true;
        }

        let { x, y } = this.lightNow;
        if (this.lightSweep) {
            const t = clamp((time - this.lightSweep) / SWEEP_MS, 0, 1);
            const blend = Math.sin(t * Math.PI);
            x += (-0.2 + t * 1.4 - x) * blend;
            y += (0.5 - y) * blend;
            if (t === 1) this.lightSweep = 0;
            else moving = true;
        }

        if (this.hasCardTarget) {
            this.cardTarget.style.setProperty('--light-x', `${x * 100}%`);
            this.cardTarget.style.setProperty('--light-y', `${y * 100}%`);
        }

        this.lightFrame = moving ? requestAnimationFrame((t) => this.tickLight(t)) : 0;
        if (!moving) this.lightBefore = 0;
    }
}

import { Controller } from '@hotwired/stimulus';

const LEVELS = [
    { label: 'Faible', color: '#FF3B30' },
    { label: 'Moyen', color: '#FF9500' },
    { label: 'Bon', color: '#FFCC00' },
    { label: 'Fort', color: '#34C759' },
];

const LID_OPEN = { top: 5.5, bottom: 18.5 };
const LID_CLOSED = { top: 17, bottom: 17 };

const corner = (y) => 12 + (y - 12) * 0.64;
const eyePath = ({ top, bottom }) =>
    `M2 12C4 ${corner(top).toFixed(2)} 7.5 ${top.toFixed(2)} 12 ${top.toFixed(2)}C16.5 ${top.toFixed(2)} 20 ${corner(top).toFixed(2)} 22 12C20 ${corner(bottom).toFixed(2)} 16.5 ${bottom.toFixed(2)} 12 ${bottom.toFixed(2)}C7.5 ${bottom.toFixed(2)} 4 ${corner(bottom).toFixed(2)} 2 12Z`;

function passwordStrength(value) {
    if (!value) return 0;
    const score = [
        value.length >= 8,
        value.length >= 12,
        /[a-z]/.test(value) && /[A-Z]/.test(value),
        /\d/.test(value),
        /[^a-zA-Z0-9]/.test(value),
    ].filter(Boolean).length;
    return Math.min(Math.max(score, 1), LEVELS.length);
}

/**
 * Champ mot de passe animé :
 * - Glyphes individuels (dot <-> char) synchronisés avec le caret et la sélection
 * - Œil SVG avec animation spring de la paupière + cils
 * - Indicateur de force 4 niveaux (optionnel via data-password-input-strength-value)
 */
export default class extends Controller {
    static targets = [
        'input',
        'track',
        'placeholder',
        'toggleBtn',
        'lidPath',
        'clipPath',
        'eye',
        'strengthWrap',
        'bar',
        'strengthLabel',
    ];

    static values = {
        strength: { type: Boolean, default: true },
    };

    connect() {
        this.visible = false;
        this.focused = false;
        this.reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        this.lidState = { top: LID_CLOSED.top, bottom: LID_CLOSED.bottom, vTop: 0, vBottom: 0 };
        this.lidFrame = 0;
        this.syncFrame = 0;

        this.applyLidPath(this.lidState);
        this.render();
    }

    disconnect() {
        cancelAnimationFrame(this.lidFrame);
        cancelAnimationFrame(this.syncFrame);
    }

    onInput() {
        this.scheduleSync();
    }

    onSelect() {
        this.scheduleSync();
    }

    onScroll() {
        this.scheduleSync();
    }

    onFocus() {
        this.focused = true;
        this.element.classList.add('is-focused');
        this.scheduleSync();
    }

    onBlur() {
        this.focused = false;
        this.element.classList.remove('is-focused');
        this.render();
    }

    preventBlur(event) {
        event.preventDefault();
    }

    toggle() {
        const el = this.inputTarget;
        const start = el.selectionStart;
        const end = el.selectionEnd;

        this.visible = !this.visible;
        el.type = this.visible ? 'text' : 'password';
        this.element.dataset.visible = this.visible ? 'true' : 'false';

        if (this.hasToggleBtnTarget) {
            this.toggleBtnTarget.setAttribute('aria-pressed', this.visible ? 'true' : 'false');
            this.toggleBtnTarget.setAttribute(
                'aria-label',
                this.visible ? 'Masquer le mot de passe' : 'Afficher le mot de passe',
            );
        }
        if (this.hasEyeTarget) {
            this.eyeTarget.classList.toggle('is-open', this.visible);
        }

        this.animateLid(this.visible ? LID_OPEN : LID_CLOSED);

        cancelAnimationFrame(this.syncFrame);
        this.syncFrame = requestAnimationFrame(() => {
            if (start !== null && end !== null && document.activeElement === el) {
                el.setSelectionRange(start, end);
            }
            this.render();
        });
    }

    scheduleSync() {
        this.render();
        cancelAnimationFrame(this.syncFrame);
        this.syncFrame = requestAnimationFrame(() => this.render());
    }

    render() {
        const el = this.inputTarget;
        const value = el.value || '';
        const chars = Array.from(value);
        const start = Array.from(value.slice(0, el.selectionStart ?? chars.length)).length;
        const end = Array.from(value.slice(0, el.selectionEnd ?? chars.length)).length;

        if (this.hasPlaceholderTarget) {
            this.placeholderTarget.hidden = chars.length > 0;
        }

        const track = this.trackTarget;
        track.style.transform = `translateX(${-el.scrollLeft}px)`;

        // Rebuild glyphs cleanly
        track.innerHTML = '';

        if (this.focused && end > start) {
            const sel = document.createElement('span');
            sel.className = 'pw-input__selection';
            sel.style.left = `${start}ch`;
            sel.style.width = `${end - start}ch`;
            track.appendChild(sel);
        }

        for (const ch of chars) {
            const glyph = document.createElement('span');
            glyph.className = 'pw-input__glyph';

            const dot = document.createElement('span');
            dot.className = 'pw-input__dot';

            const letter = document.createElement('span');
            letter.className = 'pw-input__char';
            letter.textContent = ch;

            glyph.appendChild(dot);
            glyph.appendChild(letter);
            track.appendChild(glyph);
        }

        if (this.focused && start === end) {
            const caret = document.createElement('span');
            caret.className = 'pw-input__caret';
            caret.style.left = `${end}ch`;
            track.appendChild(caret);
        }

        this.renderStrength(value);
    }

    renderStrength(value) {
        if (!this.strengthValue || !this.hasStrengthWrapTarget) return;

        const level = passwordStrength(value);
        this.strengthWrapTarget.classList.toggle('is-visible', level > 0);
        this.strengthWrapTarget.dataset.level = String(level);

        const activeColor = level > 0 ? LEVELS[level - 1].color : 'transparent';

        this.barTargets.forEach((bar, idx) => {
            const active = idx < level;
            bar.style.transitionDelay = this.reduced ? '0ms' : `${idx * 40}ms`;
            bar.style.transform = active ? 'scaleX(1)' : 'scaleX(0)';
            bar.style.backgroundColor = activeColor;
        });

        if (this.hasStrengthLabelTarget) {
            this.strengthLabelTarget.textContent = level > 0 ? LEVELS[level - 1].label : '';
            this.strengthLabelTarget.style.color = level > 0 ? activeColor : '';
        }
    }

    animateLid(target) {
        cancelAnimationFrame(this.lidFrame);
        if (this.reduced) {
            this.lidState.top = target.top;
            this.lidState.bottom = target.bottom;
            this.applyLidPath(this.lidState);
            return;
        }

        const stiffness = 0.22;
        const damping = 0.68;

        const step = () => {
            const dTop = target.top - this.lidState.top;
            const dBot = target.bottom - this.lidState.bottom;

            this.lidState.vTop = (this.lidState.vTop + dTop * stiffness) * damping;
            this.lidState.vBottom = (this.lidState.vBottom + dBot * stiffness) * damping;
            this.lidState.top += this.lidState.vTop;
            this.lidState.bottom += this.lidState.vBottom;

            this.applyLidPath(this.lidState);

            if (
                Math.abs(dTop) > 0.03 ||
                Math.abs(dBot) > 0.03 ||
                Math.abs(this.lidState.vTop) > 0.03 ||
                Math.abs(this.lidState.vBottom) > 0.03
            ) {
                this.lidFrame = requestAnimationFrame(step);
            } else {
                this.lidState.top = target.top;
                this.lidState.bottom = target.bottom;
                this.lidState.vTop = 0;
                this.lidState.vBottom = 0;
                this.applyLidPath(this.lidState);
            }
        };

        this.lidFrame = requestAnimationFrame(step);
    }

    applyLidPath(state) {
        const d = eyePath(state);
        if (this.hasLidPathTarget) this.lidPathTarget.setAttribute('d', d);
        if (this.hasClipPathTarget) this.clipPathTarget.setAttribute('d', d);
    }
}

import { Controller } from '@hotwired/stimulus';

const CORNER = 6;

export default class extends Controller {
    static targets = [
        'list',
        'item',
        'activeRail',
        'activeLine',
        'activeHook',
        'hoverRail',
        'hoverLine',
        'hoverHook',
    ];

    static values = {
        activeIndex: { type: Number, default: 0 },
        spy: { type: Boolean, default: true },
    };

    connect() {
        this.centers = [];
        this.hoverIndex = null;
        this.pointerInside = false;
        this.focusInside = false;

        this.measure();

        if (this.hasListTarget && typeof ResizeObserver !== 'undefined') {
            this.resizeObserver = new ResizeObserver(() => {
                this.measure();
                this.render();
            });
            this.resizeObserver.observe(this.listTarget);
        }

        if (this.spyValue && typeof IntersectionObserver !== 'undefined') {
            this.setupScrollSpy();
        }

        this.render();
    }

    disconnect() {
        this.resizeObserver?.disconnect();
        this.intersectionObserver?.disconnect();
    }

    measure() {
        this.centers = this.itemTargets.map((el) => el.offsetTop + el.offsetHeight / 2);
    }

    setupScrollSpy() {
        const headingEls = this.itemTargets
            .map((el, index) => {
                const href = el.getAttribute('href') || '';
                if (!href.startsWith('#')) return null;
                const target = document.getElementById(href.slice(1));
                return target ? { target, index } : null;
            })
            .filter(Boolean);

        if (headingEls.length === 0) return;

        const indexById = new Map(headingEls.map(({ target, index }) => [target.id, index]));

        this.intersectionObserver = new IntersectionObserver(
            (entries) => {
                const visible = entries.filter((entry) => entry.isIntersecting);
                if (visible.length === 0) return;
                const first = visible[0];
                const idx = indexById.get(first.target.id);
                if (typeof idx === 'number' && idx !== this.activeIndexValue) {
                    this.activeIndexValue = idx;
                    this.render();
                }
            },
            { rootMargin: '-12% 0px -75% 0px', threshold: 0 },
        );

        headingEls.forEach(({ target }) => this.intersectionObserver.observe(target));
    }

    onMouseEnter(event) {
        const index = this.itemTargets.indexOf(event.currentTarget);
        if (index < 0) return;
        this.hoverIndex = index;
        this.pointerInside = true;
        this.render();
    }

    onMouseLeave() {
        this.pointerInside = false;
        this.render();
    }

    onFocus(event) {
        const index = this.itemTargets.indexOf(event.currentTarget);
        if (index < 0) return;
        this.hoverIndex = index;
        this.focusInside = true;
        this.render();
    }

    onBlur() {
        this.focusInside = false;
        this.render();
    }

    onSelect(event) {
        const el = event.currentTarget;
        const index = this.itemTargets.indexOf(el);
        if (index < 0) return;
        this.activeIndexValue = index;
        this.render();

        const href = el.getAttribute('href') || '';
        if (href.startsWith('#')) {
            const target = document.getElementById(href.slice(1));
            if (target) {
                event.preventDefault();
                const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
                target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
                window.history.replaceState(null, '', href);
            }
        }
    }

    render() {
        const activeIdx = this.activeIndexValue;
        const activeY = activeIdx >= 0 && activeIdx < this.centers.length ? this.centers[activeIdx] : null;
        const hoverY = this.hoverIndex !== null && this.hoverIndex < this.centers.length ? this.centers[this.hoverIndex] : null;

        this.itemTargets.forEach((el, idx) => {
            const isActive = idx === activeIdx;
            el.dataset.active = isActive ? 'true' : 'false';
            if (isActive) {
                el.setAttribute('aria-current', el.tagName === 'A' ? 'location' : 'true');
            } else {
                el.removeAttribute('aria-current');
            }
        });

        this.positionRail(
            this.hasActiveRailTarget ? this.activeRailTarget : null,
            this.hasActiveLineTarget ? this.activeLineTarget : null,
            this.hasActiveHookTarget ? this.activeHookTarget : null,
            0,
            activeY,
            activeY !== null,
        );

        const hoverFrom =
            activeY !== null && hoverY !== null && hoverY <= activeY
                ? Math.max(0, hoverY - CORNER)
                : (activeY ?? 0);

        const showHover = (this.pointerInside || this.focusInside) && this.hoverIndex !== activeIdx && hoverY !== null;

        this.positionRail(
            this.hasHoverRailTarget ? this.hoverRailTarget : null,
            this.hasHoverLineTarget ? this.hoverLineTarget : null,
            this.hasHoverHookTarget ? this.hoverHookTarget : null,
            hoverFrom,
            hoverY,
            showHover,
        );
    }

    positionRail(rail, line, hook, from, y, visible) {
        if (!rail || !line || !hook) return;
        rail.style.opacity = visible && y !== null ? '1' : '0';
        if (y === null) return;
        const lineHeight = Math.max(0, y - CORNER - from);
        line.style.top = `${from}px`;
        line.style.height = `${lineHeight}px`;
        hook.style.top = `${y - CORNER}px`;
    }
}

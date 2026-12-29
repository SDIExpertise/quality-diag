import { Controller } from '@hotwired/stimulus';

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export default class extends Controller {
    static targets = ['card1', 'card2', 'card3'];

    connect() {
        if (reduced) { this._showFinalStates(); return; }
        this._timers = [];
        this._running = false;
        this._observer = new IntersectionObserver(
            entries => { entries[0].isIntersecting ? this._startLoops() : this._stopLoops(); },
            { threshold: 0.3 }
        );
        this._observer.observe(this.element);
    }

    disconnect() {
        this._stopLoops();
        this._observer?.disconnect();
    }

    _t(fn, ms) {
        const id = setTimeout(fn, ms);
        this._timers.push(id);
        return id;
    }

    _stopLoops() {
        this._timers.forEach(clearTimeout);
        this._timers = [];
        this._running = false;
    }

    _startLoops() {
        if (this._running) return;
        this._running = true;
        this._loopCard1();
        this._t(() => this._loopCard2(), 300);
        this._t(() => this._loopCard3(), 600);
    }

    // ── Carte 01 : Calendrier ──────────────────────────────────────
    _resetCard1() {
        const c = this.card1Target;
        c.querySelectorAll('.hm-day').forEach(el => el.classList.remove('is-on'));
        c.querySelectorAll('.hm-time').forEach(el => el.classList.remove('is-on'));
        c.querySelector('[data-confirm]').classList.remove('is-on');
    }

    _loopCard1() {
        this._resetCard1();
        const c = this.card1Target;
        this._t(() => c.querySelector('[data-day]').classList.add('is-on'), 1000);
        this._t(() => c.querySelector('[data-time]').classList.add('is-on'), 2000);
        this._t(() => c.querySelector('[data-confirm]').classList.add('is-on'), 2800);
        this._t(() => this._loopCard1(), 2800 + 1600);
    }

    // ── Carte 02 : Checklist ──────────────────────────────────────
    _resetCard2() {
        this.card2Target.querySelectorAll('.hm-check').forEach(el => {
            el.className = 'hm-check';
            el.querySelector('.hm-check__status').textContent = 'À faire';
        });
        this.card2Target.querySelector('[data-progress]').style.width = '0%';
    }

    _loopCard2() {
        this._resetCard2();
        const c = this.card2Target;
        const checks = [...c.querySelectorAll('.hm-check')];
        const bar = c.querySelector('[data-progress]');
        checks.forEach((check, i) => {
            this._t(() => {
                check.classList.add('is-active');
                check.querySelector('.hm-check__status').textContent = 'En cours';
                bar.style.width = `${(i + 0.5) * 25}%`;
            }, 900 + i * 900);
            this._t(() => {
                check.classList.remove('is-active');
                check.classList.add('is-done');
                check.querySelector('.hm-check__status').textContent = 'Fait';
                bar.style.width = `${(i + 1) * 25}%`;
            }, 900 + i * 900 + 600);
        });
        this._t(() => this._loopCard2(), 900 + 4 * 900 + 600 + 1600);
    }

    // ── Carte 03 : Paiement & PDF ────────────────────────────────
    _resetCard3() {
        const c = this.card3Target;
        c.querySelectorAll('[data-status]').forEach(el => el.classList.remove('is-on'));
        c.querySelector('[data-arrow]').classList.remove('is-on');
        c.querySelector('[data-pdf]').classList.remove('is-on');
    }

    _loopCard3() {
        this._resetCard3();
        const c = this.card3Target;
        this._t(() => c.querySelector('[data-status="payment"]').classList.add('is-on'), 1000);
        this._t(() => {
            c.querySelector('[data-status="report"]').classList.add('is-on');
            c.querySelector('[data-arrow]').classList.add('is-on');
        }, 2000);
        this._t(() => c.querySelector('[data-pdf]').classList.add('is-on'), 2700);
        this._t(() => this._loopCard3(), 2700 + 1600);
    }

    // ── prefers-reduced-motion : état final immédiat ──────────────
    _showFinalStates() {
        this.card1Target.querySelector('[data-day]').classList.add('is-on');
        this.card1Target.querySelector('[data-time]').classList.add('is-on');
        this.card1Target.querySelector('[data-confirm]').classList.add('is-on');

        this.card2Target.querySelectorAll('.hm-check').forEach(el => {
            el.classList.add('is-done');
            el.querySelector('.hm-check__status').textContent = 'Fait';
        });
        this.card2Target.querySelector('[data-progress]').style.width = '100%';

        this.card3Target.querySelector('[data-status="payment"]').classList.add('is-on');
        this.card3Target.querySelector('[data-status="report"]').classList.add('is-on');
        this.card3Target.querySelector('[data-arrow]').classList.add('is-on');
        this.card3Target.querySelector('[data-pdf]').classList.add('is-on');
    }
}

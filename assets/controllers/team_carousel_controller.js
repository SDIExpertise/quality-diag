import { Controller } from '@hotwired/stimulus';

/**
 * Carousel horizontal scroll-snap pour l'équipe Quality'Diag sur la homepage.
 */
export default class extends Controller {
    static targets = ['track', 'prevBtn', 'nextBtn'];

    connect() {
        this.onScroll = () => this.updateButtons();
        this.trackTarget.addEventListener('scroll', this.onScroll, { passive: true });
        this.updateButtons();
    }

    disconnect() {
        this.trackTarget.removeEventListener('scroll', this.onScroll);
    }

    prev() {
        const step = Math.max(220, this.trackTarget.clientWidth * 0.75);
        this.trackTarget.scrollBy({ left: -step, behavior: 'smooth' });
    }

    next() {
        const step = Math.max(220, this.trackTarget.clientWidth * 0.75);
        this.trackTarget.scrollBy({ left: step, behavior: 'smooth' });
    }

    updateButtons() {
        const el = this.trackTarget;
        const atStart = el.scrollLeft <= 2;
        const atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 2;
        if (this.hasPrevBtnTarget) this.prevBtnTarget.disabled = atStart;
        if (this.hasNextBtnTarget) this.nextBtnTarget.disabled = atEnd;
    }
}

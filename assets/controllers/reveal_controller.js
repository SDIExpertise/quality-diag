import { Controller } from '@hotwired/stimulus';

// Révèle les éléments `.qd-reveal` au scroll (classe `is-in`).
export default class extends Controller {
    connect() {
        const targets = this.element.querySelectorAll('.qd-reveal');
        if (!('IntersectionObserver' in window)) {
            targets.forEach((el) => el.classList.add('is-in'));
            return;
        }
        this.observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-in');
                    this.observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.12 });
        targets.forEach((el) => this.observer.observe(el));
    }

    disconnect() {
        this.observer?.disconnect();
    }
}

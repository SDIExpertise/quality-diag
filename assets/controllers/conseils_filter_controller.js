import { Controller } from '@hotwired/stimulus';

export default class extends Controller {
    static targets = ['tab', 'card', 'empty'];

    select(event) {
        const category = event.currentTarget.dataset.category || 'Tous';

        this.tabTargets.forEach((tab) => {
            const active = tab.dataset.category === category;
            tab.classList.toggle('is-active', active);
            tab.setAttribute('aria-selected', active ? 'true' : 'false');
        });

        let visibleCount = 0;
        this.cardTargets.forEach((card) => {
            const match = category === 'Tous' || card.dataset.category === category;
            card.hidden = !match;
            if (match) visibleCount += 1;
        });

        if (this.hasEmptyTarget) {
            this.emptyTarget.hidden = visibleCount > 0;
        }
    }
}

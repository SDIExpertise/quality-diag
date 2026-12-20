import { Controller } from '@hotwired/stimulus';

/**
 * Onglets de catégories pour la rubrique Diagnostics de la homepage.
 */
export default class extends Controller {
    static targets = ['tab', 'panel'];

    connect() {
        const first = this.tabTargets[0]?.dataset.category;
        if (first) {
            this.selectCategory(first);
        }
    }

    select(event) {
        const category = event.currentTarget.dataset.category;
        if (category) {
            this.selectCategory(category);
        }
    }

    selectCategory(category) {
        this.tabTargets.forEach((tab) => {
            const active = tab.dataset.category === category;
            tab.classList.toggle('is-active', active);
            tab.setAttribute('aria-selected', active ? 'true' : 'false');
        });

        this.panelTargets.forEach((panel) => {
            const active = panel.dataset.category === category;
            panel.hidden = !active;
        });
    }
}

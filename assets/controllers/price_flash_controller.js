import { Controller } from '@hotwired/stimulus';

/*
 * Signale visuellement un recalcul de prix : quand `data-price-flash-amount-value`
 * change (le Live Component a re-rendu le total), la classe `.is-updated` est posée brièvement.
 */
export default class extends Controller {
    static values = { amount: String };

    amountValueChanged(value, previous) {
        if (previous === undefined || previous === value) {
            return;
        }
        this.element.classList.add('is-updated');
        clearTimeout(this.timer);
        this.timer = setTimeout(() => this.element.classList.remove('is-updated'), 900);
    }

    disconnect() {
        clearTimeout(this.timer);
    }
}

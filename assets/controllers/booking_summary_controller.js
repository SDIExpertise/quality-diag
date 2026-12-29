import { Controller } from '@hotwired/stimulus';

/**
 * Met à jour dynamiquement le récapitulatif de l'étape 4 (Rendez-vous)
 * lorsqu'on coche/décoche l'option « Rapport express 24h (+50 € TTC) ».
 */
export default class extends Controller {
    static targets = ['checkbox', 'expressLine', 'total'];
    static values = {
        baseTotal: Number,
        expressFee: { type: Number, default: 50 },
    };

    connect() {
        this.update();
    }

    update() {
        const express = this.hasCheckboxTarget && this.checkboxTarget.checked;
        const finalTotal = this.baseTotalValue + (express ? this.expressFeeValue : 0);

        if (this.hasExpressLineTarget) {
            this.expressLineTarget.hidden = !express;
        }
        if (this.hasTotalTarget) {
            this.totalTarget.textContent = this.formatEur(finalTotal);
        }
    }

    formatEur(amount) {
        return amount.toLocaleString('fr-FR', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        }) + '\u00A0€';
    }
}

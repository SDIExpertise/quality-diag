import { Controller } from '@hotwired/stimulus';

/**
 * Met à jour dynamiquement le récapitulatif de l'étape 4 (Rendez-vous)
 * lorsqu'on coche/décoche l'option « Rapport express 24h (+50 € TTC) »,
 * en tenant compte de la remise paiement en ligne (-5 %) si sélectionnée.
 */
export default class extends Controller {
    static targets = ['checkbox', 'expressLine', 'onlineDiscountLine', 'onlineDiscountAmount', 'total'];
    static values = {
        baseTotal: Number,
        expressFee: { type: Number, default: 50 },
        paidOnline: { type: Boolean, default: false },
    };

    connect() {
        this.update();
    }

    update() {
        const express = this.hasCheckboxTarget && this.checkboxTarget.checked;
        const raw = this.baseTotalValue + (express ? this.expressFeeValue : 0);

        let onlineDiscount = 0;
        if (this.paidOnlineValue) {
            onlineDiscount = Math.round(raw * 5) / 100;
        }
        const finalTotal = Math.max(0, raw - onlineDiscount);

        if (this.hasExpressLineTarget) {
            this.expressLineTarget.hidden = !express;
        }
        if (this.hasOnlineDiscountLineTarget) {
            this.onlineDiscountLineTarget.hidden = !this.paidOnlineValue || onlineDiscount <= 0;
        }
        if (this.hasOnlineDiscountAmountTarget) {
            this.onlineDiscountAmountTarget.textContent = '− ' + this.formatEur(onlineDiscount);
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

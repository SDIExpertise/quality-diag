import { Controller } from '@hotwired/stimulus';

/*
 * Met à jour le libellé du bouton CTA selon le mode de paiement sélectionné.
 *
 *   data-controller="payment-cta"
 *   data-payment-cta-online-value="Payer et réserver →"
 *   data-payment-cta-deferred-value="Prendre rendez-vous →"
 *   data-payment-cta-target="button"  → sur le <button> submit
 *   data-action="…->payment-cta#update"  → sur chaque <input[name=payment_mode]>
 */
export default class extends Controller {
    static targets = ['button'];
    static values  = { online: String, deferred: String };

    connect() {
        this.update();
    }

    update() {
        if (!this.hasButtonTarget) return;
        const checked = this.element.querySelector('input[name="payment_mode"]:checked');
        this.buttonTarget.textContent = (checked?.value === 'online')
            ? this.onlineValue
            : this.deferredValue;
    }
}

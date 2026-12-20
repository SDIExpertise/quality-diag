import { Controller } from '@hotwired/stimulus';

/**
 * Pilote la pop-up « Télécharger un devis » sur l'étape 2 :
 * synchronise les diagnostics / pack / code promo actuellement choisis
 * dans le formulaire principal avant d'ouvrir la modale native <dialog>.
 */
export default class extends Controller {
    static targets = ['dialog', 'syncContainer'];

    open() {
        this.syncSelection();
        if (this.hasDialogTarget && typeof this.dialogTarget.showModal === 'function') {
            this.dialogTarget.showModal();
        }
    }

    close() {
        if (this.hasDialogTarget && this.dialogTarget.open) {
            this.dialogTarget.close();
        }
    }

    backdropClose(event) {
        if (event.target === this.dialogTarget) {
            this.close();
        }
    }

    syncSelection() {
        if (!this.hasSyncContainerTarget) return;
        this.syncContainerTarget.innerHTML = '';

        const mainForm = this.element.querySelector('form.checkout-form');
        if (!mainForm) return;

        const selectors = [
            'input[name="diagnostic_ids[]"]',
            'input[name="primary_package_id"]',
            'input[name="promo_code"]',
        ];
        mainForm.querySelectorAll(selectors.join(', ')).forEach((input) => {
            const clone = document.createElement('input');
            clone.type = 'hidden';
            clone.name = input.name;
            clone.value = input.value;
            this.syncContainerTarget.appendChild(clone);
        });
    }
}

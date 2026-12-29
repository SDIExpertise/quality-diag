import { Controller } from '@hotwired/stimulus';

const SESSION_KEY = 'qd_gift_modal_seen';

/**
 * Pop-up Offre de Bienvenue (-20 €) :
 * - Ouverture au clic (bouton flottant 🎁 ou badge Hero)
 * - Ouverture douce unique par session (après 18 s ou exit-intent desktop)
 * - Soumission AJAX → backend génère un code unique BIEN-XXXXXX (valable 48 h)
 * - Le code retourné est injecté dans la carte à gratter avant révélation
 */
export default class extends Controller {
    static targets = ['dialog', 'stepForm', 'stepScratch', 'form', 'submitBtn', 'error', 'scratchRoot'];

    connect() {
        this.onExternalOpen = () => this.open();
        window.addEventListener('qd:open-gift', this.onExternalOpen);

        this.onMouseLeave = (e) => {
            if (e.clientY <= 4) this.maybeAutoOpen();
        };

        if (!sessionStorage.getItem(SESSION_KEY)) {
            this.autoTimer = setTimeout(() => this.maybeAutoOpen(), 18000);
            document.addEventListener('mouseleave', this.onMouseLeave);
        }
    }

    disconnect() {
        window.removeEventListener('qd:open-gift', this.onExternalOpen);
        document.removeEventListener('mouseleave', this.onMouseLeave);
        clearTimeout(this.autoTimer);
    }

    maybeAutoOpen() {
        if (sessionStorage.getItem(SESSION_KEY) || this.dialogTarget.open) return;
        sessionStorage.setItem(SESSION_KEY, '1');
        clearTimeout(this.autoTimer);
        document.removeEventListener('mouseleave', this.onMouseLeave);
        this.open();
    }

    open() {
        sessionStorage.setItem(SESSION_KEY, '1');
        if (!this.dialogTarget.open) {
            this.dialogTarget.showModal();
            window.dispatchEvent(new CustomEvent('qd:track', {
                detail: { event: 'promo_modal_opened', params: { placement: 'gift_modal' } },
            }));
        }
    }

    close() {
        if (this.dialogTarget.open) {
            this.dialogTarget.close();
        }
    }

    backdropClose(event) {
        if (event.target === this.dialogTarget) {
            this.close();
        }
    }

    async submit(event) {
        event.preventDefault();
        if (this.hasErrorTarget) {
            this.errorTarget.hidden = true;
            this.errorTarget.textContent = '';
        }

        const btn = this.submitBtnTarget;
        const originalText = btn.textContent;
        btn.disabled = true;
        btn.textContent = 'Préparation de votre carte…';

        try {
            const resp = await fetch(this.formTarget.action, {
                method: 'POST',
                body: new FormData(this.formTarget),
                headers: { 'X-Requested-With': 'XMLHttpRequest' },
            });
            const data = await resp.json();

            if (!resp.ok || !data.ok) {
                throw new Error(data.error || 'Une erreur est survenue. Veuillez réessayer.');
            }

            this.stepFormTarget.hidden = true;
            this.stepScratchTarget.hidden = false;

            window.dispatchEvent(new CustomEvent('qd:track', {
                detail: { event: 'generate_lead', params: { lead_type: 'promo_scratch' } },
            }));

            // Injecte le code unique retourné par le backend dans la carte à gratter
            if (this.hasScratchRootTarget && data.code) {
                this.scratchRootTarget.dataset.scratchCardCodeValue = data.code;
                const codeEl = this.scratchRootTarget.querySelector('[data-scratch-card-target="codeValue"]');
                if (codeEl) codeEl.textContent = data.code;
            }

            // Initialise le canvas de la carte à gratter dès qu'elle est visible
            if (this.hasScratchRootTarget) {
                const ctrl = this.application.getControllerForElementAndIdentifier(this.scratchRootTarget, 'scratch-card');
                ctrl?.initCanvas();
            }
        } catch (err) {
            if (this.hasErrorTarget) {
                this.errorTarget.textContent = err.message;
                this.errorTarget.hidden = false;
            }
        } finally {
            btn.disabled = false;
            btn.textContent = originalText;
        }
    }
}

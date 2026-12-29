import { Controller } from '@hotwired/stimulus';

const SESSION_KEY = 'qd_gift_modal_seen';

export default class extends Controller {
    static targets = ['dialog', 'stepForm', 'stepScratch', 'form', 'submitBtn', 'error', 'scratchRoot', 'emailInput', 'previewCard', 'countdown', 'countdownLabel', 'useBtn'];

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
        clearInterval(this._countdownInterval);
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

    onEmailInput(event) {
        const valid = event.target.validity.valid && event.target.value.trim() !== '';
        if (this.hasPreviewCardTarget) {
            this.previewCardTarget.dataset.unlocked = valid ? 'true' : 'false';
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

            if (this.hasScratchRootTarget && data.code) {
                this.scratchRootTarget.dataset.scratchCardCodeValue = data.code;
                const codeEl = this.scratchRootTarget.querySelector('[data-scratch-card-target="codeValue"]');
                if (codeEl) codeEl.textContent = data.code;
            }

            if (this.hasScratchRootTarget) {
                const ctrl = this.application.getControllerForElementAndIdentifier(this.scratchRootTarget, 'scratch-card');
                ctrl?.initCanvas();
            }

            if (this.hasUseBtnTarget && data.code) {
                const url = new URL(this.useBtnTarget.href, window.location.href);
                url.searchParams.set('promo', data.code);
                this.useBtnTarget.href = url.toString();
            }

            this._startCountdown(48 * 3600);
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

    _startCountdown(totalSeconds) {
        if (!this.hasCountdownTarget || !this.hasCountdownLabelTarget) return;
        clearInterval(this._countdownInterval);

        const expiry = Date.now() + totalSeconds * 1000;

        const tick = () => {
            const remaining = Math.max(0, Math.floor((expiry - Date.now()) / 1000));
            const h = String(Math.floor(remaining / 3600)).padStart(2, '0');
            const m = String(Math.floor((remaining % 3600) / 60)).padStart(2, '0');
            const s = String(remaining % 60).padStart(2, '0');
            this.countdownLabelTarget.textContent = `Expire dans ${h}:${m}:${s}`;
            if (remaining <= 0) {
                clearInterval(this._countdownInterval);
                this.countdownLabelTarget.textContent = 'Offre expirée';
                this.countdownTarget.dataset.expired = 'true';
            }
        };

        tick();
        this._countdownInterval = setInterval(tick, 1000);
    }
}

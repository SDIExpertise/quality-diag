import { Controller } from '@hotwired/stimulus';

/*
 * Anti double-soumission + état de chargement des formulaires du tunnel.
 * Le bouton de soumission passe en `.is-submitting` (spinner CSS) et le <form> en aria-busy.
 * L'état est réinitialisé si l'utilisateur revient via le cache arrière du navigateur.
 */
export default class extends Controller {
    connect() {
        this.reset = this.reset.bind(this);
        window.addEventListener('pageshow', this.reset);
    }

    disconnect() {
        window.removeEventListener('pageshow', this.reset);
    }

    start(event) {
        if (this.element.dataset.submitting === '1') {
            event.preventDefault();
            return;
        }
        // On laisse la validation HTML5 s'exécuter : ne rien faire si le formulaire est invalide.
        if (!this.element.checkValidity()) {
            return;
        }
        this.element.dataset.submitting = '1';
        this.element.setAttribute('aria-busy', 'true');
        this.element
            .querySelectorAll('button[type="submit"], .btn[type="submit"]')
            .forEach((btn) => btn.classList.add('is-submitting'));
    }

    reset() {
        delete this.element.dataset.submitting;
        this.element.removeAttribute('aria-busy');
        this.element
            .querySelectorAll('.is-submitting')
            .forEach((btn) => btn.classList.remove('is-submitting'));
    }
}

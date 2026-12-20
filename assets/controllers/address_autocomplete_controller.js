import { Controller } from '@hotwired/stimulus';

/*
 * Accessibilité clavier de l'AddressAutocomplete (pattern combobox/listbox) :
 *   ↓ / ↑  navigue dans les suggestions, Entrée valide, Échap ferme.
 * La recherche (debounce) et la sélection sont portées par le Live Component PropertyForm.
 */
export default class extends Controller {
    static targets = ['input', 'option'];

    onKeydown(event) {
        const options = this.optionTargets;

        if (event.key === 'Enter') {
            // Ne jamais soumettre le formulaire depuis le champ de recherche.
            event.preventDefault();
            const active = options.find((o) => o.classList.contains('is-active')) ?? null;
            active?.click();
            return;
        }

        if (options.length === 0) {
            return;
        }

        if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            event.preventDefault();
            const current = options.findIndex((o) => o.classList.contains('is-active'));
            const delta = event.key === 'ArrowDown' ? 1 : -1;
            const next = (current + delta + options.length) % options.length;
            options.forEach((o, i) => {
                o.classList.toggle('is-active', i === next);
                o.setAttribute('aria-selected', i === next ? 'true' : 'false');
            });
            options[next].scrollIntoView({ block: 'nearest' });
        } else if (event.key === 'Escape') {
            options.forEach((o) => o.classList.remove('is-active'));
            this.inputTarget.blur();
        }
    }
}

import { Controller } from '@hotwired/stimulus';

/*
 * Retour visuel immédiat sur les cartes sélectionnables (DiagnosticCard, PackCard,
 * PaymentMethodSelector), sans attendre l'aller-retour serveur du Live Component.
 *
 *   data-controller="selectable"  data-selectable-selected-class="is-selected"
 *   data-action="selectable#toggle"   → case à cocher : bascule la classe sur l'élément racine
 *   data-action="selectable#pick"     → radio : la classe suit l'option choisie (<label>)
 */
export default class extends Controller {
    static classes = ['selected'];

    get cssClass() {
        return this.hasSelectedClass ? this.selectedClass : 'is-selected';
    }

    toggle(event) {
        this.element.classList.toggle(this.cssClass, event.target.checked);
    }

    pick(event) {
        this.element
            .querySelectorAll(`.${this.cssClass}`)
            .forEach((el) => el.classList.remove(this.cssClass));
        event.target.closest('label')?.classList.add(this.cssClass);
    }
}

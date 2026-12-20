import { Controller } from '@hotwired/stimulus';

const KEY_STEPS = {
    ArrowDown: (index) => index + 1,
    ArrowUp: (index) => index - 1,
    Home: () => 0,
    End: (_, last) => last,
};

/**
 * FAQ conversationnelle en bulles (style chat avec pop-in spring,
 * glissement fluide des bulles en dessous et navigation clavier).
 */
export default class extends Controller {
    static targets = ['question', 'answer'];

    connect() {
        this.openId = null;
        this.sync();
    }

    toggle(event) {
        const id = event.currentTarget.dataset.faqId;
        this.openId = this.openId === id ? null : id;
        this.sync();
    }

    keydown(event) {
        const step = KEY_STEPS[event.key];
        if (!step) return;

        const target = event.target.closest('[data-faq-chat-target="question"]');
        if (!target) return;

        const questions = this.questionTargets;
        const idx = questions.indexOf(target);
        if (idx === -1) return;

        const next = step(idx, questions.length - 1);
        event.preventDefault();
        questions[(next + questions.length) % questions.length]?.focus();
    }

    sync() {
        this.questionTargets.forEach((btn) => {
            const isOpen = btn.dataset.faqId === this.openId;
            btn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
            btn.classList.toggle('is-open', isOpen);
        });

        this.answerTargets.forEach((wrap) => {
            const isOpen = wrap.dataset.faqId === this.openId;
            wrap.classList.toggle('is-open', isOpen);
            wrap.setAttribute('aria-hidden', isOpen ? 'false' : 'true');
        });
    }
}

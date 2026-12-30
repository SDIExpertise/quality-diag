import { Controller } from '@hotwired/stimulus'

const CDN_VERSION = '2.18.0'
const BASE = `https://cdn.jsdelivr.net/npm/easymde@${CDN_VERSION}/dist`

export default class extends Controller {
    async connect() {
        await this.#loadEasyMDE()
        this.editor = new window.EasyMDE({
            element: this.element,
            spellChecker: false,
            toolbar: [
                'bold', 'italic', 'heading', '|',
                'quote', 'unordered-list', 'ordered-list', '|',
                'link', 'code', 'horizontal-rule', '|',
                'preview', 'side-by-side', 'fullscreen',
            ],
        })
    }

    disconnect() {
        this.editor?.toTextArea()
        this.editor = null
    }

    #loadEasyMDE() {
        if (window.EasyMDE) return Promise.resolve()
        return new Promise((resolve) => {
            if (!document.getElementById('easymde-css')) {
                const link = Object.assign(document.createElement('link'), {
                    id: 'easymde-css', rel: 'stylesheet',
                    href: `${BASE}/easymde.min.css`,
                })
                document.head.appendChild(link)
            }
            const script = Object.assign(document.createElement('script'), {
                src: `${BASE}/easymde.min.js`,
            })
            script.onload = resolve
            document.head.appendChild(script)
        })
    }
}

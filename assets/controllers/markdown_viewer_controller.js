import { Controller } from '@hotwired/stimulus'

export default class extends Controller {
    static targets = ['output']
    static values  = { content: String }

    async connect() {
        const { marked }             = await import('https://cdn.jsdelivr.net/npm/marked@12.0.0/+esm')
        const { default: DOMPurify } = await import('https://cdn.jsdelivr.net/npm/dompurify@3.1.6/+esm')
        this.outputTarget.innerHTML  = DOMPurify.sanitize(marked.parse(this.contentValue))
    }
}

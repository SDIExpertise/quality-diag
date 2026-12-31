import { Controller } from '@hotwired/stimulus'

/**
 * Ghost-like CMS editor controller.
 * Wraps EditorJS, autosave, panel toggle, publish flow, image upload.
 */
export default class extends Controller {
    static targets = [
        'editorArea', 'panel', 'panelToggle',
        'titleInput', 'slugInput', 'slugPreview',
        'publishedAtInput', 'categorySelect', 'tagsContainer', 'tagSelect',
        'excerptInput', 'featuredToggle',
        'metaTitleInput', 'metaDescInput', 'canonicalInput', 'noindexToggle',
        'ogImageInput', 'ogTitleInput', 'ogDescInput',
        'saveIndicator', 'statusLabel',
        'coverImg', 'coverPlaceholder',
        'publishModal', 'modalPublishDate',
        'pickerModal', 'pickerSearch', 'pickerFormat', 'pickerGrid', 'pickerCount',
    ]

    static values = {
        articleId: String,
        csrf: String,
        status: String,
        saveUrl: String,
        publishUrl: String,
        unpublishUrl: String,
        uploadUrl: String,
        previewUrl: String,
        pickerUrl: String,
    }

    connect() {
        this.panelOpen = false
        this.activePanelTab = 'general'
        this.saveTimer = null
        this.pendingTags = [...(window.__CMS_INITIAL_TAGS__ ?? [])]
        this._initEditor()
        this._autoResizeTitle()
    }

    disconnect() {
        clearInterval(this.saveTimer)
    }

    // ── Editor init ────────────────────────────────────────────────

    _initEditor() {
        const uploadUrl = this.uploadUrlValue
        const csrf = this.csrfValue

        this.editor = new window.EditorJS({
            holder: 'cms-editor',
            placeholder: 'Commencez à écrire, ou tapez / pour insérer un bloc…',
            tools: {
                header: {
                    class: window.Header,
                    config: { levels: [2, 3, 4], defaultLevel: 2 },
                },
                list: {
                    class: window.List,
                    inlineToolbar: true,
                },
                image: {
                    class: window.ImageTool,
                    config: {
                        uploader: {
                            uploadByFile(file) {
                                const form = new FormData()
                                form.append('image', file)
                                return fetch(uploadUrl, {
                                    method: 'POST',
                                    headers: { 'X-CSRF-Token': csrf },
                                    body: form,
                                }).then(r => r.json())
                            },
                            uploadByUrl(url) {
                                return Promise.resolve({ success: 1, file: { url } })
                            },
                        },
                    },
                },
                quote: { class: window.Quote, inlineToolbar: true },
                delimiter: window.Delimiter,
                table: { class: window.Table, inlineToolbar: true },
                embed: { class: window.Embed },
                conseil: ConseilBlock,
                reglementation: ReglementationBlock,
            },
            data: {
                blocks: window.__CMS_INITIAL_BLOCKS__ ?? [],
            },
            onChange: () => {
                this._scheduleSave()
            },
        })

        // Autosave toutes les 30s
        this.saveTimer = setInterval(() => this._save(), 30000)
    }

    // ── Titre ──────────────────────────────────────────────────────

    onTitleChange() {
        this._autoResizeTitle()
        this._scheduleSave()
    }

    onTitleKeydown(event) {
        if (event.key === 'Enter') {
            event.preventDefault()
            // Passer le focus à EditorJS
            this.editor.focus()
        }
    }

    _autoResizeTitle() {
        if (!this.hasTitleInputTarget) return
        const el = this.titleInputTarget
        el.style.height = 'auto'
        el.style.height = el.scrollHeight + 'px'
    }

    // ── Slug ───────────────────────────────────────────────────────

    onSlugChange() {
        const slug = this.slugInputTarget.value.trim()
        if (this.hasSlugPreviewTarget) {
            this.slugPreviewTarget.textContent = slug
        }
        this._scheduleSave()
    }

    // ── Tags ───────────────────────────────────────────────────────

    addTag() {
        const select = this.tagSelectTarget
        const id = select.value
        const name = select.options[select.selectedIndex]?.dataset.name
        if (!id || !name) return
        if (this.pendingTags.find(t => t.id === id)) {
            select.value = ''
            return
        }
        this.pendingTags.push({ id, name })
        this._renderTagChips()
        select.value = ''
        this._scheduleSave()
    }

    removeTag(event) {
        const id = event.currentTarget.dataset.tagId
        this.pendingTags = this.pendingTags.filter(t => t.id !== id)
        this._renderTagChips()
        this._scheduleSave()
    }

    _renderTagChips() {
        if (!this.hasTagsContainerTarget) return
        this.tagsContainerTarget.innerHTML = this.pendingTags.map(tag => `
            <span class="cms-tags__chip" data-tag-id="${tag.id}">
                ${tag.name}
                <button type="button"
                        data-action="click->cms-editor#removeTag"
                        data-tag-id="${tag.id}">×</button>
            </span>
        `).join('')
    }

    // ── Image de couverture ────────────────────────────────────────

    pickCoverImage() {
        document.getElementById('cms-cover-input')?.click()
    }

    async uploadCoverImage(event) {
        const file = event.target.files[0]
        if (!file) return

        const form = new FormData()
        form.append('image', file)
        const res = await fetch(this.uploadUrlValue, {
            method: 'POST',
            headers: { 'X-CSRF-Token': this.csrfValue },
            body: form,
        })
        const data = await res.json()
        if (data.success && data.file?.url) {
            this._setCoverImage(data.file.url)
            this._scheduleSave()
        }
    }

    _setCoverImage(url) {
        const area = document.querySelector('.cms-cover')
        if (!area) return
        if (this.hasCoverImgTarget) {
            this.coverImgTarget.src = url
        } else {
            // Garder les boutons d'actions (upload/picker) qui sont déjà dans .cms-cover
            const placeholder = area.querySelector('[data-cms-editor-target="coverPlaceholder"]')
            if (placeholder) placeholder.remove()
            const img = document.createElement('img')
            img.src = url
            img.alt = ''
            img.className = 'cms-cover__img'
            img.id = 'cms-cover-img'
            img.setAttribute('data-cms-editor-target', 'coverImg')
            area.insertBefore(img, area.firstChild)
        }
    }

    // ── Picker médiathèque ─────────────────────────────────────────

    openCoverPicker() {
        this._openPicker('cover')
    }

    openBlockPicker() {
        this._openPicker('block')
    }

    closePicker() {
        if (!this.hasPickerModalTarget) return
        this.pickerModalTarget.hidden = true
        this._pickerContext = null
    }

    _openPicker(context) {
        if (!this.hasPickerModalTarget) return
        this._pickerContext = context
        this._pickerPage = 1
        this.pickerModalTarget.hidden = false

        if (!this._pickerBound) {
            this.pickerSearchTarget.addEventListener('input', () => {
                clearTimeout(this._pickerTimer)
                this._pickerTimer = setTimeout(() => { this._pickerPage = 1; this._loadPicker() }, 250)
            })
            this.pickerFormatTarget.addEventListener('change', () => { this._pickerPage = 1; this._loadPicker() })
            this._pickerBound = true
        }

        this._loadPicker()
    }

    pickerPrev() {
        if (this._pickerPage > 1) { this._pickerPage--; this._loadPicker() }
    }

    pickerNext() {
        if (this._pickerPage < (this._pickerTotalPages ?? 1)) { this._pickerPage++; this._loadPicker() }
    }

    async _loadPicker() {
        const q = this.pickerSearchTarget.value ?? ''
        const format = this.pickerFormatTarget.value ?? ''
        const params = new URLSearchParams({ q, format, page: String(this._pickerPage) })
        const res = await fetch(`${this.pickerUrlValue}?${params}`, {
            headers: { Accept: 'application/json' },
        })
        if (!res.ok) {
            this.pickerGridTarget.innerHTML = '<p style="color:#b91c1c;grid-column:1/-1;text-align:center;">Erreur de chargement.</p>'
            return
        }
        const data = await res.json()
        this._pickerTotalPages = data.pages
        this.pickerCountTarget.textContent = `${data.total} média(s) · page ${data.page}/${data.pages}`

        if (!data.items.length) {
            this.pickerGridTarget.innerHTML = '<p style="color:#6b7280;grid-column:1/-1;text-align:center;">Aucun média. Importez-en depuis /admin/cms/media.</p>'
            return
        }

        this.pickerGridTarget.innerHTML = data.items.map(m => `
            <div style="cursor:pointer;border:1px solid #e5e7eb;border-radius:8px;overflow:hidden;background:#fff;"
                 data-url="${m.url}" data-alt="${(m.altText ?? '').replace(/"/g, '&quot;')}">
                <div style="aspect-ratio:4/3;background:#f3f4f6;">
                    <img src="${m.url}" alt="" style="width:100%;height:100%;object-fit:cover;" loading="lazy">
                </div>
                <div style="padding:6px 8px;font-size:.72rem;color:#6b7280;text-overflow:ellipsis;overflow:hidden;white-space:nowrap;" title="${m.originalName}">
                    ${m.originalName}
                </div>
            </div>
        `).join('')

        this.pickerGridTarget.querySelectorAll('[data-url]').forEach(el => {
            el.addEventListener('click', () => this._pickMedia(el.dataset.url, el.dataset.alt))
        })
    }

    _pickMedia(url, alt) {
        if (this._pickerContext === 'cover') {
            this._setCoverImage(url)
            this._scheduleSave()
        } else if (this._pickerContext === 'block') {
            // Insère un bloc image EditorJS au curseur actuel
            try {
                const index = this.editor?.blocks?.getCurrentBlockIndex() ?? 0
                this.editor?.blocks?.insert('image', { file: { url }, caption: alt || '' }, {}, index + 1)
            } catch (e) {
                console.error('Insertion bloc image échouée', e)
            }
            this._scheduleSave()
        }
        this.closePicker()
    }

    // ── Panel ─────────────────────────────────────────────────────

    togglePanel() {
        this.panelOpen ? this.closePanel() : this.openPanel()
    }

    openPanel() {
        this.panelOpen = true
        this.panelTarget.classList.add('open')
        this.editorAreaTarget.classList.add('panel-open')
    }

    closePanel() {
        this.panelOpen = false
        this.panelTarget.classList.remove('open')
        this.editorAreaTarget.classList.remove('panel-open')
    }

    switchTab(event) {
        const tab = event.currentTarget.dataset.tab
        this.activePanelTab = tab

        // Active state
        this.panelTarget.querySelectorAll('.cms-panel__tab').forEach(el => {
            el.classList.toggle('active', el.dataset.tab === tab)
        })

        // Show/hide bodies
        this.panelTarget.querySelectorAll('[data-panel-tab]').forEach(el => {
            el.style.display = el.dataset.panelTab === tab ? 'flex' : 'none'
        })
    }

    // ── Publish modal ─────────────────────────────────────────────

    openPublishModal() {
        this._save({ manual: false }).then(() => {
            this.publishModalTarget.classList.add('open')
        })
    }

    closePublishModal() {
        this.publishModalTarget.classList.remove('open')
    }

    async confirmPublish() {
        const scheduledAt = this.modalPublishDateTarget.value
        const payload = { ...(await this._buildPayload()), scheduledAt }
        const res = await this._post(this.publishUrlValue, payload)
        const data = await res.json()
        this.closePublishModal()
        this._updateStatusLabel(data.status)
        this._showSaved()
        // Reload for updated topbar button
        window.location.reload()
    }

    async unpublish() {
        if (!confirm('Dépublier cet article ?')) return
        const res = await this._post(this.unpublishUrlValue, {})
        const data = await res.json()
        this._updateStatusLabel(data.status)
        window.location.reload()
    }

    // ── Save ──────────────────────────────────────────────────────

    _scheduleSave() {
        clearTimeout(this._saveDebounce)
        this._saveDebounce = setTimeout(() => this._save(), 2000)
        this._showSaving()
    }

    async _save(options = {}) {
        try {
            const payload = await this._buildPayload(options)
            const res = await this._post(this.saveUrlValue, payload)
            if (res.ok) {
                this._showSaved()
            }
        } catch {
            this._showError()
        }
    }

    async _buildPayload(options = {}) {
        await this.editor.isReady
        const editorData = await this.editor.save()
        const coverImg = document.getElementById('cms-cover-img')

        return {
            title: this.hasTitleInputTarget ? this.titleInputTarget.value : undefined,
            slug: this.hasSlugInputTarget ? this.slugInputTarget.value : undefined,
            blocks: editorData.blocks,
            excerpt: this.hasExcerptInputTarget ? this.excerptInputTarget.value : undefined,
            coverImage: coverImg ? coverImg.src.replace(location.origin, '') : undefined,
            featured: this.hasFeaturedToggleTarget ? this.featuredToggleTarget.checked : undefined,
            publishedAt: this.hasPublishedAtInputTarget ? this.publishedAtInputTarget.value : undefined,
            categoryId: this.hasCategorySelectTarget ? this.categorySelectTarget.value : undefined,
            tagIds: this.pendingTags.map(t => t.id),
            metaTitle: this.hasMetaTitleInputTarget ? this.metaTitleInputTarget.value : undefined,
            metaDescription: this.hasMetaDescInputTarget ? this.metaDescInputTarget.value : undefined,
            canonicalUrl: this.hasCanonicalInputTarget ? this.canonicalInputTarget.value : undefined,
            noindex: this.hasNoindexToggleTarget ? this.noindexToggleTarget.checked : undefined,
            ogImage: this.hasOgImageInputTarget ? this.ogImageInputTarget.value : undefined,
            ogTitle: this.hasOgTitleInputTarget ? this.ogTitleInputTarget.value : undefined,
            ogDescription: this.hasOgDescInputTarget ? this.ogDescInputTarget.value : undefined,
            ...options,
        }
    }

    _post(url, payload) {
        return fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-CSRF-Token': this.csrfValue,
            },
            body: JSON.stringify(payload),
        })
    }

    // ── Indicateurs ────────────────────────────────────────────────

    _showSaving() {
        if (this.hasSaveIndicatorTarget) {
            this.saveIndicatorTarget.textContent = 'Enregistrement…'
            this.saveIndicatorTarget.className = 'saving'
        }
    }

    _showSaved() {
        if (this.hasSaveIndicatorTarget) {
            this.saveIndicatorTarget.textContent = 'Enregistré'
            this.saveIndicatorTarget.className = 'saved'
            setTimeout(() => {
                if (this.hasSaveIndicatorTarget) {
                    this.saveIndicatorTarget.textContent = 'Prêt'
                    this.saveIndicatorTarget.className = ''
                }
            }, 2500)
        }
    }

    _showError() {
        if (this.hasSaveIndicatorTarget) {
            this.saveIndicatorTarget.textContent = 'Erreur d\'enregistrement'
            this.saveIndicatorTarget.className = ''
        }
    }

    _updateStatusLabel(status) {
        if (!this.hasStatusLabelTarget) return
        const labels = { published: 'Publié', draft: 'Brouillon', scheduled: 'Programmé' }
        const el = this.statusLabelTarget
        const saveSpan = el.querySelector('[data-cms-editor-target="saveIndicator"]')
        el.textContent = (labels[status] ?? status) + ' · '
        if (saveSpan) el.appendChild(saveSpan)
    }
}

// ── Blocs custom Quality'Diag ──────────────────────────────────

class ConseilBlock {
    static get toolbox() {
        return { title: 'Conseil QD', icon: '<svg width="20" height="20" viewBox="0 0 20 20"><circle cx="10" cy="10" r="9" fill="none" stroke="currentColor" stroke-width="1.5"/><text x="10" y="14" text-anchor="middle" font-size="11" fill="currentColor">i</text></svg>' }
    }

    constructor({ data }) {
        this.data = data || {}
    }

    render() {
        const wrapper = document.createElement('div')
        wrapper.className = 'cdx-conseil'
        wrapper.style.cssText = 'background:#eff6ff;border-left:4px solid #3b82f6;padding:14px 16px;border-radius:0 8px 8px 0;margin:16px 0;'

        const label = document.createElement('strong')
        label.style.cssText = 'display:block;color:#1d4ed8;font-size:.8125rem;margin-bottom:6px;'
        label.textContent = 'ℹ Conseil Quality\'Diag'

        const input = document.createElement('div')
        input.contentEditable = 'true'
        input.style.cssText = 'color:#1e3a8a;outline:none;font-size:.9375rem;line-height:1.6;'
        input.innerHTML = this.data.text || ''
        input.setAttribute('placeholder', 'Saisissez le conseil…')

        wrapper.appendChild(label)
        wrapper.appendChild(input)
        this._input = input
        return wrapper
    }

    save() {
        return { text: this._input?.innerHTML || '' }
    }
}

class ReglementationBlock {
    static get toolbox() {
        return { title: 'Réglementation', icon: '<svg width="20" height="20" viewBox="0 0 20 20"><path d="M10 2 L18 17 H2 Z" fill="none" stroke="currentColor" stroke-width="1.5"/><text x="10" y="15" text-anchor="middle" font-size="10" fill="currentColor">!</text></svg>' }
    }

    constructor({ data }) {
        this.data = data || {}
    }

    render() {
        const wrapper = document.createElement('div')
        wrapper.className = 'cdx-reglementation'
        wrapper.style.cssText = 'background:#fffbeb;border-left:4px solid #f59e0b;padding:14px 16px;border-radius:0 8px 8px 0;margin:16px 0;'

        const label = document.createElement('strong')
        label.style.cssText = 'display:block;color:#92400e;font-size:.8125rem;margin-bottom:6px;'
        label.textContent = '⚠ Réglementation'

        const input = document.createElement('div')
        input.contentEditable = 'true'
        input.style.cssText = 'color:#78350f;outline:none;font-size:.9375rem;line-height:1.6;'
        input.innerHTML = this.data.text || ''

        wrapper.appendChild(label)
        wrapper.appendChild(input)
        this._input = input
        return wrapper
    }

    save() {
        return { text: this._input?.innerHTML || '' }
    }
}

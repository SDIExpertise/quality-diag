import { Controller } from '@hotwired/stimulus'

const LERP = 0.12
const SCALE_LERP = 0.18
const SQUARE_PX = 10
const RED = '198, 83, 88'

export default class extends Controller {
  static targets = ['canvas', 'square']

  connect() {
    if (window.matchMedia('(pointer: coarse)').matches) return
    this._start()
  }

  disconnect() {
    if (this._raf) cancelAnimationFrame(this._raf)
    window.removeEventListener('mousemove', this._onMove)
    document.removeEventListener('mouseleave', this._onLeave)
    document.removeEventListener('mouseenter', this._onEnter)
    window.removeEventListener('resize', this._onResize)
  }

  _start() {
    const sq = this.squareTarget
    const cv = this.canvasTarget
    const ctx = cv.getContext('2d', { alpha: true })

    const resize = () => { cv.width = window.innerWidth; cv.height = window.innerHeight }
    resize()

    let tx = -200, ty = -200, cx = -200, cy = -200, px = -200, py = -200
    let visible = false, targetScale = 1, currentScale = 1

    const tick = () => {
      cx += (tx - cx) * LERP
      cy += (ty - cy) * LERP
      currentScale += (targetScale - currentScale) * SCALE_LERP

      const vel = Math.hypot(cx - px, cy - py)

      ctx.globalCompositeOperation = 'destination-out'
      ctx.fillStyle = 'rgba(0,0,0,0.14)'
      ctx.fillRect(0, 0, cv.width, cv.height)
      ctx.globalCompositeOperation = 'source-over'

      if (visible && vel > 0.4) {
        const alpha = Math.min(0.72, vel / 8)
        ctx.beginPath()
        ctx.moveTo(px, py)
        ctx.lineTo(cx, cy)
        ctx.strokeStyle = `rgba(${RED},${alpha})`
        ctx.lineWidth = 1.5
        ctx.lineCap = 'round'
        ctx.stroke()
      }

      sq.style.transform = `translate(${Math.round(cx - SQUARE_PX / 2)}px,${Math.round(cy - SQUARE_PX / 2)}px) scale(${currentScale.toFixed(3)})`
      sq.style.opacity = visible ? '1' : '0'
      px = cx; py = cy
      this._raf = requestAnimationFrame(tick)
    }

    this._onMove = (e) => {
      if (!visible) { cx = e.clientX; cy = e.clientY; px = e.clientX; py = e.clientY; visible = true }
      tx = e.clientX; ty = e.clientY
    }
    this._onLeave = () => { visible = false }
    this._onEnter = () => { visible = true }
    this._onResize = resize

    window.addEventListener('mousemove', this._onMove, { passive: true })
    document.addEventListener('mouseleave', this._onLeave)
    document.addEventListener('mouseenter', this._onEnter)
    window.addEventListener('resize', this._onResize)
    this._raf = requestAnimationFrame(tick)
  }
}

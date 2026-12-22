import { Controller } from '@hotwired/stimulus';

const VERTEX_SHADER = `
attribute vec2 aPos;
varying vec2 vUv;
void main() {
    vUv = vec2(aPos.x * 0.5 + 0.5, 0.5 - aPos.y * 0.5);
    gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

const FRAGMENT_SHADER = `
precision mediump float;

uniform sampler2D uTexBefore;
uniform sampler2D uTexAfter;
uniform float uProgress;
uniform float uAspect;

varying vec2 vUv;

float hash(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
}

float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);
    for (int i = 0; i < 5; i++) {
        v += a * noise(p);
        p = rot * p * 2.04 + vec2(17.1, 31.7);
        a *= 0.5;
    }
    return v;
}

void main() {
    vec4 beforeCol = texture2D(uTexBefore, vUv);
    vec4 afterCol  = texture2D(uTexAfter, vUv);

    vec2 p = vec2(vUv.x * uAspect, vUv.y);

    // Multi-scale crisp ink-bleed + organic blotter islands (Heron AI style)
    float broad  = fbm(p * 5.5 + vec2(1.7, 3.2));
    float detail = fbm(p * 24.0 + vec2(9.4, 2.1));
    float drips  = fbm(vec2(p.x * 16.0, p.y * 4.2) + vec2(4.2, 7.6));

    float organic = broad * 0.35 + detail * 0.42 + drips * 0.23;

    float spread = 0.34;
    float edge = vUv.y - (organic - 0.5) * spread;
    float threshold = mix(-spread * 0.55 - 0.03, 1.0 + spread * 0.55 + 0.03, uProgress);

    float mask = 1.0 - smoothstep(threshold - 0.002, threshold + 0.002, edge);

    gl_FragColor = mix(beforeCol, afterCol, mask);
}
`;

// Révélation organique façon encre / buvard pilotée par le scroll entre 2 images alignées.
export default class extends Controller {
    static targets = ['canvas', 'before', 'after'];
    static values = {
        beforeSrc: String,
        afterSrc: String,
    };

    connect() {
        this.reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
        this.targetProgress = this.reducedMotion ? 1 : 0;
        this.currentProgress = this.targetProgress;
        this.rafId = null;
        this.gl = null;
        this.textures = [];
        this.ready = false;

        this.onScroll = this.handleScroll.bind(this);
        this.onResize = this.handleResize.bind(this);
        this.tick = this.renderFrame.bind(this);
        this.started = false;

        // Ne charge pas les 2 textures WebGL tant que la section n'approche pas du viewport (protège le LCP)
        if ('IntersectionObserver' in window) {
            this.io = new IntersectionObserver((entries) => {
                if (entries.some((e) => e.isIntersecting)) {
                    this.io.disconnect();
                    this.io = null;
                    this.startWebGL();
                }
            }, { rootMargin: '400px 0px' });
            this.io.observe(this.element);
        } else {
            this.startWebGL();
        }
    }

    startWebGL() {
        if (this.started) return;
        this.started = true;
        this.initWebGL();
    }

    disconnect() {
        this.io?.disconnect();
        this.io = null;
        if (this.rafId !== null) {
            cancelAnimationFrame(this.rafId);
            this.rafId = null;
        }
        window.removeEventListener('scroll', this.onScroll);
        window.removeEventListener('resize', this.onResize);
        this.resizeObserver?.disconnect();
        this.resizeObserver = null;

        if (this.gl) {
            this.textures.forEach((tex) => this.gl.deleteTexture(tex));
            this.textures = [];
            if (this.program) this.gl.deleteProgram(this.program);
            if (this.buffer) this.gl.deleteBuffer(this.buffer);
            this.gl = null;
        }
    }

    async initWebGL() {
        if (!this.hasCanvasTarget) return;

        const canvas = this.canvasTarget;
        const gl = canvas.getContext('webgl', {
            alpha: true,
            antialias: true,
            premultipliedAlpha: true,
            powerPreference: 'low-power',
        });

        if (!gl) return; // Fallback CSS sur les <img>

        const program = this.createProgram(gl, VERTEX_SHADER, FRAGMENT_SHADER);
        if (!program) return;

        const beforeUrl = this.beforeSrcValue || this.beforeTarget?.getAttribute('src');
        const afterUrl = this.afterSrcValue || this.afterTarget?.getAttribute('src');
        if (!beforeUrl || !afterUrl) return;

        let imgBefore;
        let imgAfter;
        try {
            [imgBefore, imgAfter] = await Promise.all([
                this.loadImage(beforeUrl),
                this.loadImage(afterUrl),
            ]);
        } catch {
            return; // Fallback sur les <img>
        }

        // Vérifier que le contrôleur est toujours connecté après le chargement async
        if (!this.element.isConnected) return;

        this.gl = gl;
        this.program = program;
        this.imgWidth = imgAfter.naturalWidth || 2325;
        this.imgHeight = imgAfter.naturalHeight || 1760;

        gl.useProgram(program);

        const buffer = gl.createBuffer();
        this.buffer = buffer;
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
        gl.bufferData(
            gl.ARRAY_BUFFER,
            new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
            gl.STATIC_DRAW,
        );

        const aPos = gl.getAttribLocation(program, 'aPos');
        gl.enableVertexAttribArray(aPos);
        gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

        const texBefore = this.createTexture(gl, imgBefore, 0);
        const texAfter = this.createTexture(gl, imgAfter, 1);
        this.textures = [texBefore, texAfter];

        gl.uniform1i(gl.getUniformLocation(program, 'uTexBefore'), 0);
        gl.uniform1i(gl.getUniformLocation(program, 'uTexAfter'), 1);
        this.uProgressLoc = gl.getUniformLocation(program, 'uProgress');
        this.uAspectLoc = gl.getUniformLocation(program, 'uAspect');

        this.ready = true;
        this.handleResize();

        if (!this.reducedMotion) {
            this.computeScrollProgress();
            this.currentProgress = this.targetProgress;
            window.addEventListener('scroll', this.onScroll, { passive: true });
        } else {
            this.targetProgress = 1;
            this.currentProgress = 1;
        }

        window.addEventListener('resize', this.onResize, { passive: true });
        if ('ResizeObserver' in window) {
            this.resizeObserver = new ResizeObserver(this.onResize);
            this.resizeObserver.observe(this.element);
        }

        this.draw();
        this.element.classList.add('is-webgl-ready');
    }

    loadImage(src) {
        return new Promise((resolve, reject) => {
            const img = new Image();
            img.decoding = 'async';
            img.onload = () => resolve(img);
            img.onerror = reject;
            img.src = src;
        });
    }

    createShader(gl, type, source) {
        const shader = gl.createShader(type);
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
            gl.deleteShader(shader);
            return null;
        }
        return shader;
    }

    createProgram(gl, vsSource, fsSource) {
        const vs = this.createShader(gl, gl.VERTEX_SHADER, vsSource);
        const fs = this.createShader(gl, gl.FRAGMENT_SHADER, fsSource);
        if (!vs || !fs) return null;

        const program = gl.createProgram();
        gl.attachShader(program, vs);
        gl.attachShader(program, fs);
        gl.linkProgram(program);
        gl.deleteShader(vs);
        gl.deleteShader(fs);

        if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
            gl.deleteProgram(program);
            return null;
        }
        return program;
    }

    createTexture(gl, image, unit) {
        const tex = gl.createTexture();
        gl.activeTexture(gl.TEXTURE0 + unit);
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
        return tex;
    }

    handleResize() {
        if (!this.ready || !this.gl) return;
        const rect = this.element.getBoundingClientRect();
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const aspect = this.imgWidth / this.imgHeight;

        const maxW = Math.max(320, Math.min(this.imgWidth, Math.round(rect.width * dpr)));
        const maxH = Math.max(240, Math.min(this.imgHeight, Math.round(rect.height * dpr)));

        let cw = maxW;
        let ch = Math.round(cw / aspect);
        if (ch > maxH) {
            ch = maxH;
            cw = Math.round(ch * aspect);
        }

        const canvas = this.canvasTarget;
        if (canvas.width !== cw || canvas.height !== ch) {
            canvas.width = cw;
            canvas.height = ch;
            this.gl.viewport(0, 0, cw, ch);
            this.draw();
        }
    }

    computeScrollProgress() {
        const rect = this.element.getBoundingClientRect();
        const vh = window.innerHeight || 800;
        const start = vh * 0.78;
        const end = vh * 0.14;
        const raw = (start - rect.top) / Math.max(1, start - end);
        this.targetProgress = Math.max(0, Math.min(1, raw));
    }

    handleScroll() {
        if (!this.ready || this.reducedMotion) return;
        this.computeScrollProgress();
        if (this.rafId === null) {
            this.rafId = requestAnimationFrame(this.tick);
        }
    }

    renderFrame() {
        this.rafId = null;
        if (!this.ready || !this.gl) return;

        const diff = this.targetProgress - this.currentProgress;
        if (Math.abs(diff) < 0.0008) {
            this.currentProgress = this.targetProgress;
            this.draw();
            return;
        }

        this.currentProgress += diff * 0.14;
        this.draw();
        this.rafId = requestAnimationFrame(this.tick);
    }

    draw() {
        const gl = this.gl;
        if (!gl) return;

        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.uniform1f(this.uProgressLoc, this.currentProgress);
        gl.uniform1f(this.uAspectLoc, this.imgWidth / this.imgHeight);
        gl.drawArrays(gl.TRIANGLES, 0, 6);
    }
}

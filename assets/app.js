/* ---------- Ambient network canvas ---------- */
(function () {
    const canvas = document.getElementById('netCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let w, h, nodes;
    const NODE_COUNT = 46;
    const LINK_DIST = 130;

    function resize() {
        w = canvas.width = window.innerWidth;
        h = canvas.height = window.innerHeight;
    }

    function init() {
        resize();
        nodes = Array.from({ length: NODE_COUNT }, () => ({
            x: Math.random() * w,
            y: Math.random() * h,
            vx: (Math.random() - 0.5) * 0.25,
            vy: (Math.random() - 0.5) * 0.25,
        }));
    }

    function step() {
        ctx.clearRect(0, 0, w, h);
        for (const n of nodes) {
            n.x += n.vx; n.y += n.vy;
            if (n.x < 0 || n.x > w) n.vx *= -1;
            if (n.y < 0 || n.y > h) n.vy *= -1;
        }
        for (let i = 0; i < nodes.length; i++) {
            for (let j = i + 1; j < nodes.length; j++) {
                const a = nodes[i], b = nodes[j];
                const d = Math.hypot(a.x - b.x, a.y - b.y);
                if (d < LINK_DIST) {
                    ctx.strokeStyle = `rgba(139,92,246,${0.14 * (1 - d / LINK_DIST)})`;
                    ctx.lineWidth = 1;
                    ctx.beginPath();
                    ctx.moveTo(a.x, a.y);
                    ctx.lineTo(b.x, b.y);
                    ctx.stroke();
                }
            }
        }
        for (const n of nodes) {
            ctx.beginPath();
            ctx.arc(n.x, n.y, 1.6, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(34,211,238,0.55)';
            ctx.fill();
        }
        requestAnimationFrame(step);
    }

    window.addEventListener('resize', resize);
    init();
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        requestAnimationFrame(step);
    }
})();

/* ---------- Decode / scramble reveal for session codes ---------- */
const GLYPHS = '0123456789ABCDEF';

function decodeReveal(el, finalDigits, opts = {}) {
    const duration = opts.duration ?? 650;
    const stepTime = 40;
    const steps = Math.floor(duration / stepTime);
    const digits = String(finalDigits).split('');
    let frame = 0;

    const interval = setInterval(() => {
        frame++;
        const progress = frame / steps;
        el.innerHTML = digits
            .map((d, i) => {
                const settleAt = (i + 1) / digits.length;
                const isSettled = progress >= settleAt;
                const shown = isSettled ? d : GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
                return `<span class="code-digit" style="${isSettled ? '' : 'color:var(--accent);opacity:.6;'}">${shown}</span>`;
            })
            .join('');
        if (frame >= steps) {
            clearInterval(interval);
            el.innerHTML = digits.map(d => `<span class="code-digit">${d}</span>`).join('');
        }
    }, stepTime);
}

function toast(msg) {
    let t = document.querySelector('.toast-el');
    if (!t) {
        t = document.createElement('div');
        t.className = 'toast-el';
        t.style.cssText = `
            position:fixed;bottom:70px;left:50%;transform:translateX(-50%) translateY(20px);
            background:var(--surface-2);border:1px solid var(--border-bright);color:var(--text-main);
            padding:12px 22px;border-radius:100px;font-family:var(--font-mono);font-size:0.78rem;
            z-index:999;opacity:0;transition:all .3s ease;box-shadow:0 10px 30px rgba(0,0,0,.5);
        `;
        document.body.appendChild(t);
    }
    t.textContent = msg;
    requestAnimationFrame(() => {
        t.style.opacity = '1';
        t.style.transform = 'translateX(-50%) translateY(0)';
    });
    clearTimeout(t._h);
    t._h = setTimeout(() => {
        t.style.opacity = '0';
        t.style.transform = 'translateX(-50%) translateY(20px)';
    }, 2200);
}

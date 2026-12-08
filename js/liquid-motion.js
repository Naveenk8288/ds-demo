/**
 * Liquid Motion Living Background Controller
 * Renders the clean watermark-free midnight meadow + aurora shimmer waves
 * and softly drifting bioluminescent teal & warm marigold fireflies across all pages.
 */
(function initLiquidMotionBackground() {
  if (window.__liquidMotionMounted) return;
  window.__liquidMotionMounted = true;

  function mountBackdrop() {
    if (document.querySelector('.lm-backdrop')) return;

    const backdrop = document.createElement('div');
    backdrop.className = 'lm-backdrop';
    backdrop.setAttribute('aria-hidden', 'true');
    backdrop.innerHTML = `
      <img class="lm-bg-img" src="./assets/liquid-motion-bg.jpg?v=15" alt="" loading="eager" decoding="async" />
      <div class="lm-liquid-waves"></div>
      <canvas id="lm-fireflies-canvas" class="lm-particles-canvas"></canvas>
      <div class="lm-readability-scrim"></div>
    `;
    document.body.prepend(backdrop);

    const canvas = backdrop.querySelector('#lm-fireflies-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let particles = [];
    let pointerX = 0.5;
    let pointerY = 0.5;
    let lastTime = performance.now();

    function spawnParticle(prewarm) {
      const isWarm = Math.random() > 0.58;
      return {
        x: Math.random() * width,
        y: prewarm ? Math.random() * height : height * (0.62 + Math.random() * 0.4),
        vx: (Math.random() - 0.5) * 16,
        vy: -(8 + Math.random() * 18),
        r: 1.1 + Math.random() * 2.2,
        phase: Math.random() * Math.PI * 2,
        pulseSpeed: 1.2 + Math.random() * 2.4,
        swayFreq: 0.6 + Math.random() * 1.1,
        color: isWarm ? '251, 191, 36' : '94, 234, 212',
      };
    }

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (particles.length === 0) {
        particles = Array.from({ length: 42 }, () => spawnParticle(true));
      }
    }

    window.addEventListener('pointermove', (e) => {
      if (!width || !height) return;
      pointerX = e.clientX / width;
      pointerY = e.clientY / height;
    }, { passive: true });

    function tick(now) {
      requestAnimationFrame(tick);
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      ctx.clearRect(0, 0, width, height);

      // Gentle cursor-following bioluminescent mist glow
      const gx = pointerX * width;
      const gy = pointerY * height;
      const pointerGlow = ctx.createRadialGradient(gx, gy, 0, gx, gy, 240);
      pointerGlow.addColorStop(0, 'rgba(45, 212, 191, 0.09)');
      pointerGlow.addColorStop(0.5, 'rgba(245, 158, 11, 0.04)');
      pointerGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = pointerGlow;
      ctx.fillRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += (p.vx + Math.sin(now * 0.001 * p.swayFreq + p.phase) * 10) * dt;
        p.y += p.vy * dt;

        if (p.y < -20 || p.x < -30 || p.x > width + 30) {
          particles[i] = spawnParticle(false);
          continue;
        }

        const alpha = 0.22 + 0.65 * (0.5 + 0.5 * Math.sin(now * 0.001 * p.pulseSpeed + p.phase));
        const glow = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 4.5);
        glow.addColorStop(0, `rgba(${p.color}, ${alpha.toFixed(3)})`);
        glow.addColorStop(0.4, `rgba(${p.color}, ${(alpha * 0.42).toFixed(3)})`);
        glow.addColorStop(1, `rgba(${p.color}, 0)`);
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * 4.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    resize();
    window.addEventListener('resize', resize);
    requestAnimationFrame(tick);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountBackdrop);
  } else {
    mountBackdrop();
  }
})();

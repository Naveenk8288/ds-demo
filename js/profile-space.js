/**
 * Unified Full-Screen Space "My Profile" Showcase Modal
 * - Rotating 3D-projected Earth dome at the horizon
 * - Rotating Shining Moon & Orbital Ring behind circular profile photo
 * - Continuously twinkling & falling shooting stars
 * - Heading: DATA STRUCTURE MINI PROJECT (without "2")
 */
(function initSpaceProfileModal() {
  if (window.__spaceProfileInitialized) return;
  window.__spaceProfileInitialized = true;

  function buildModalMarkup() {
    // Remove older static profile modal if present on a page
    const legacyModal = document.getElementById('creator-profile-modal');
    if (legacyModal) legacyModal.remove();

    let modal = document.getElementById('profile-modal');
    if (modal) return modal;

    modal = document.createElement('div');
    modal.id = 'profile-modal';
    modal.className = 'profile-modal';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-labelledby', 'profile-project-heading');
    modal.hidden = true;

    modal.innerHTML = `
      <video
        id="profile-bg-video"
        class="profile-bg-video"
        autoplay
        loop
        muted
        playsinline
        preload="auto"
        aria-hidden="true"
      >
        <source src="./assets/profile-bg.mp4" type="video/mp4" />
      </video>
      <canvas id="profile-stars-canvas" class="profile-stars-canvas" aria-hidden="true"></canvas>
      <div class="profile-modal-scrim" aria-hidden="true"></div>

      <button id="btn-close-profile" class="profile-close-btn" type="button" aria-label="Close My Profile">
        ← Back to Home
      </button>

      <div class="profile-showcase">
        <div class="profile-moon-stage">
          <div class="profile-moon-aura" aria-hidden="true"></div>
          <img
            class="profile-moon-disc"
            src="./assets/shining-moon.png"
            alt=""
            aria-hidden="true"
          />
          <div class="profile-moon-orbit" aria-hidden="true"></div>
          <div class="profile-avatar-ring">
            <img
              class="profile-avatar-img"
              src="./assets/profile-photo.jpg"
              alt="Naveena Kanakannanavar"
            />
          </div>
        </div>

        <div class="profile-info-card">
          <h2 id="profile-project-heading" class="profile-project-title">
            DATA STRUCTURE MINI PROJECT
          </h2>

          <div class="profile-details-grid">
            <div class="profile-detail-item">
              <span class="profile-detail-label">NAME</span>
              <span class="profile-detail-value">Naveena Kanakannanavar</span>
            </div>

            <div class="profile-detail-item">
              <span class="profile-detail-label">USN</span>
              <span class="profile-detail-value">1GA25AI030</span>
            </div>

            <div class="profile-detail-item full-span">
              <span class="profile-detail-label">BRANCH</span>
              <span class="profile-detail-value">Artificial Intelligence and Machine Learning</span>
            </div>

            <div class="profile-detail-item full-span">
              <span class="profile-detail-label">UNDER THE GUIDANCE OF</span>
              <span class="profile-detail-value">Prof. Christlin Shanuja</span>
            </div>
          </div>

          <div class="profile-card-footer">
            <button id="btn-profile-explore" class="profile-explore-btn" type="button">
              Start Exploring Data Structures →
            </button>
          </div>
        </div>
      </div>
    `;

    document.body.appendChild(modal);
    return modal;
  }

  function createSpaceMotionController(canvas) {
    if (!canvas) return { start() {}, stop() {} };
    const ctx = canvas.getContext('2d');
    let rafId = null;
    let width = 0;
    let height = 0;
    let ambientStars = [];
    let meteors = [];
    let impacts = [];
    let cityLights = [];
    let lastTime = 0;
    let earthRotation = 0;

    // Preload high-res Earth horizon frame & build seamless mirrored Earth texture strip
    let earthSeamlessCanvas = null;
    const earthImg = new Image();
    earthImg.src = './assets/earth-horizon.jpg';
    earthImg.onload = () => {
      const iw = earthImg.naturalWidth;
      const ih = earthImg.naturalHeight;
      const sx = Math.floor(iw * 0.16);
      const sw = Math.floor(iw * 0.68);
      const sy = Math.floor(ih * 0.45);
      const sh = ih - sy;

      const tile = document.createElement('canvas');
      tile.width = sw * 2;
      tile.height = sh;
      const tctx = tile.getContext('2d');
      tctx.drawImage(earthImg, sx, sy, sw, sh, 0, 0, sw, sh);
      tctx.save();
      tctx.translate(sw * 2, 0);
      tctx.scale(-1, 1);
      tctx.drawImage(earthImg, sx, sy, sw, sh, 0, 0, sw, sh);
      tctx.restore();
      earthSeamlessCanvas = tile;
    };

    const getEarthCircle = () => {
      const R = Math.max(width * 0.56, height * 0.68);
      const peakY = height * 0.54;
      return { cx: width * 0.5, cy: peakY + R, R, peakY };
    };

    const earthHorizonY = (x) => {
      const { cx, cy, R } = getEarthCircle();
      const dx = x - cx;
      if (Math.abs(dx) >= R) return height + 40;
      return cy - Math.sqrt(Math.max(0, R * R - dx * dx));
    };

    const spawnMeteor = (prewarm = false) => {
      const startX = Math.random() * width * 1.05 - width * 0.025;
      const startY = prewarm ? Math.random() * height * 0.44 : -20 - Math.random() * height * 0.12;
      const dir = startX > width * 0.5 ? -1 : 1;
      const angle = Math.PI / 2 + dir * (0.22 + Math.random() * 0.28);
      const speed = 260 + Math.random() * 270;
      const length = 75 + Math.random() * 115;
      return {
        x: startX,
        y: startY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        length,
        radius: 1.4 + Math.random() * 1.4,
        alpha: 0.74 + Math.random() * 0.26,
      };
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      ambientStars = Array.from({ length: 90 }, () => {
        const sx = Math.random() * width;
        const maxY = Math.max(40, earthHorizonY(sx) - 16);
        return {
          x: sx,
          y: Math.random() * maxY,
          r: 0.6 + Math.random() * 1.45,
          phase: Math.random() * Math.PI * 2,
          speed: 1.0 + Math.random() * 2.3,
        };
      });

      cityLights = Array.from({ length: 85 }, () => ({
        lon: Math.random() * Math.PI * 2,
        latFactor: 0.08 + Math.random() * 0.62,
        size: 0.9 + Math.random() * 1.7,
        warm: Math.random() > 0.45,
        phase: Math.random() * Math.PI * 2,
      }));
    };

    const drawRotatingEarth = (now) => {
      const { cx, cy, R } = getEarthCircle();

      // Outer atmospheric blue glow halo behind Earth
      const outerGlow = ctx.createRadialGradient(cx, cy, R * 0.96, cx, cy, R * 1.13);
      outerGlow.addColorStop(0, 'rgba(56, 189, 248, 0.55)');
      outerGlow.addColorStop(0.35, 'rgba(37, 99, 235, 0.28)');
      outerGlow.addColorStop(1, 'rgba(2, 6, 23, 0)');
      ctx.fillStyle = outerGlow;
      ctx.beginPath();
      ctx.arc(cx, cy, R * 1.13, 0, Math.PI * 2);
      ctx.fill();

      // Clip interior of Earth sphere and draw axially rotating continents & lights
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.clip();

      // Deep ocean sphere fill
      const baseGrad = ctx.createRadialGradient(
        cx + Math.sin(earthRotation * 0.7) * R * 0.14,
        cy - R * 0.94,
        R * 0.08,
        cx,
        cy,
        R
      );
      baseGrad.addColorStop(0, '#38bdf8');
      baseGrad.addColorStop(0.28, '#1d4ed8');
      baseGrad.addColorStop(0.62, '#0b1d45');
      baseGrad.addColorStop(1, '#020612');
      ctx.fillStyle = baseGrad;
      ctx.fillRect(0, cy - R - 2, width, height - (cy - R) + 4);

      if (earthSeamlessCanvas) {
        const texW = earthSeamlessCanvas.width;
        const texH = earthSeamlessCanvas.height;
        const leftX = Math.max(0, Math.floor(cx - R));
        const rightX = Math.min(width, Math.ceil(cx + R));
        const slices = 72;
        const sliceW = (rightX - leftX) / slices;

        ctx.globalAlpha = 0.86;
        for (let i = 0; i < slices; i++) {
          const sxPos = leftX + i * sliceW;
          const midX = sxPos + sliceW * 0.5;
          const dx = Math.max(-0.999, Math.min(0.999, (midX - cx) / R));
          const lon = Math.asin(dx); // -pi/2 .. pi/2 across visible disk
          const u = ((lon / Math.PI) + earthRotation) % 1;
          const wrappedU = u < 0 ? u + 1 : u;
          const texX = wrappedU * (texW - 6);
          const colTop = cy - Math.sqrt(Math.max(0, R * R - (midX - cx) * (midX - cx)));
          const drawH = height - colTop + 6;
          ctx.drawImage(earthSeamlessCanvas, texX, 0, 5, texH, sxPos - 0.6, colTop, sliceW + 1.4, drawH);
        }
        ctx.globalAlpha = 1;
      }

      // Rotating golden city lights & sparkling ocean clusters synced with spin
      for (const c of cityLights) {
        const theta = (c.lon + earthRotation * Math.PI * 2) % (Math.PI * 2);
        const normTheta = theta > Math.PI ? theta - Math.PI * 2 : theta < -Math.PI ? theta + Math.PI * 2 : theta;
        if (Math.abs(normTheta) > Math.PI * 0.48) continue;
        const px = cx + Math.sin(normTheta) * R * (1 - c.latFactor * 0.35);
        const pyTop = earthHorizonY(px);
        const py = pyTop + c.latFactor * (height - pyTop + 30);
        if (py > height) continue;
        const limbFade = Math.cos(normTheta) * (0.65 + 0.35 * Math.sin(now * 0.002 + c.phase));
        ctx.fillStyle = c.warm
          ? `rgba(253, 224, 71, ${(0.52 * limbFade).toFixed(3)})`
          : `rgba(186, 230, 253, ${(0.45 * limbFade).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(px, py, c.size, 0, Math.PI * 2);
        ctx.fill();
      }

      // Spherical curvature shading & sunlit top rim highlight
      const limbShade = ctx.createRadialGradient(cx, cy - R * 0.55, R * 0.42, cx, cy, R);
      limbShade.addColorStop(0, 'rgba(0, 0, 0, 0)');
      limbShade.addColorStop(0.75, 'rgba(2, 6, 20, 0.25)');
      limbShade.addColorStop(1, 'rgba(2, 6, 20, 0.72)');
      ctx.fillStyle = limbShade;
      ctx.fillRect(0, cy - R - 2, width, height - (cy - R) + 4);
      ctx.restore();

      // Crisp sunlit blue-white atmospheric arc on top of Earth
      ctx.save();
      const rimGrad = ctx.createLinearGradient(cx - R * 0.7, 0, cx + R * 0.7, 0);
      rimGrad.addColorStop(0, 'rgba(56, 189, 248, 0.08)');
      rimGrad.addColorStop(0.32, 'rgba(125, 211, 252, 0.65)');
      rimGrad.addColorStop(0.55, 'rgba(255, 255, 255, 0.92)');
      rimGrad.addColorStop(0.78, 'rgba(96, 165, 250, 0.58)');
      rimGrad.addColorStop(1, 'rgba(37, 99, 235, 0.08)');
      ctx.strokeStyle = rimGrad;
      ctx.lineWidth = 3.2;
      ctx.shadowColor = 'rgba(125, 211, 252, 0.95)';
      ctx.shadowBlur = 18;
      ctx.beginPath();
      ctx.arc(cx, cy, R, Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();
      ctx.restore();
    };

    const tick = (now) => {
      rafId = requestAnimationFrame(tick);
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      // Continuous axial Earth spin
      earthRotation = (earthRotation + dt * 0.045) % 1;

      ctx.clearRect(0, 0, width, height);

      // 1. Twinkling space stars above Earth
      for (const s of ambientStars) {
        const a = 0.28 + 0.68 * (0.5 + 0.5 * Math.sin(now * 0.001 * s.speed + s.phase));
        ctx.fillStyle = `rgba(224, 242, 254, ${a.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // 2. Continuously Rotating Earth sphere along bottom horizon
      drawRotatingEarth(now);

      // 3. Keep 10 falling shooting stars streaking downward in motion
      while (meteors.length < 10) {
        meteors.push(spawnMeteor(false));
      }

      for (let i = meteors.length - 1; i >= 0; i--) {
        const m = meteors[i];
        m.x += m.vx * dt;
        m.y += m.vy * dt;

        const speedMag = Math.hypot(m.vx, m.vy) || 1;
        const tailX = m.x - (m.vx / speedMag) * m.length;
        const tailY = m.y - (m.vy / speedMag) * m.length;

        const grad = ctx.createLinearGradient(m.x, m.y, tailX, tailY);
        grad.addColorStop(0, `rgba(255, 255, 255, ${m.alpha})`);
        grad.addColorStop(0.28, `rgba(125, 211, 252, ${(m.alpha * 0.74).toFixed(3)})`);
        grad.addColorStop(1, 'rgba(56, 189, 248, 0)');

        ctx.strokeStyle = grad;
        ctx.lineWidth = m.radius * 1.45;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(m.x, m.y);
        ctx.lineTo(tailX, tailY);
        ctx.stroke();

        const headGlow = ctx.createRadialGradient(m.x, m.y, 0, m.x, m.y, m.radius * 5.2);
        headGlow.addColorStop(0, 'rgba(255, 255, 255, 0.98)');
        headGlow.addColorStop(0.35, 'rgba(186, 230, 253, 0.65)');
        headGlow.addColorStop(1, 'rgba(56, 189, 248, 0)');
        ctx.fillStyle = headGlow;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.radius * 5.2, 0, Math.PI * 2);
        ctx.fill();

        const horizon = earthHorizonY(m.x);
        if (m.y >= horizon || m.x < -120 || m.x > width + 120 || m.y > height + 60) {
          if (m.y >= horizon && m.x > 0 && m.x < width && horizon < height) {
            impacts.push({ x: m.x, y: horizon, life: 1.0, maxR: 16 + Math.random() * 14 });
          }
          meteors.splice(i, 1);
        }
      }

      // 4. Atmospheric impact flashes on Earth's horizon
      for (let i = impacts.length - 1; i >= 0; i--) {
        const imp = impacts[i];
        imp.life -= dt * 1.9;
        if (imp.life <= 0) {
          impacts.splice(i, 1);
          continue;
        }
        const r = imp.maxR * (1.25 - imp.life * 0.75);
        const g = ctx.createRadialGradient(imp.x, imp.y, 0, imp.x, imp.y, r);
        g.addColorStop(0, `rgba(255, 255, 255, ${(imp.life * 0.88).toFixed(3)})`);
        g.addColorStop(0.45, `rgba(125, 211, 252, ${(imp.life * 0.58).toFixed(3)})`);
        g.addColorStop(1, 'rgba(56, 189, 248, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(imp.x, imp.y, r, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const start = () => {
      resize();
      window.addEventListener('resize', resize);
      meteors = Array.from({ length: 8 }, () => spawnMeteor(true));
      impacts = [];
      lastTime = performance.now();
      if (rafId === null) rafId = requestAnimationFrame(tick);
    };

    const stop = () => {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      window.removeEventListener('resize', resize);
      ctx.clearRect(0, 0, width, height);
    };

    return { start, stop };
  }

  function setup() {
    const modal = buildModalMarkup();
    const closeBtn = document.getElementById('btn-close-profile');
    const exploreBtn = document.getElementById('btn-profile-explore');
    const video = document.getElementById('profile-bg-video');
    const canvas = document.getElementById('profile-stars-canvas');
    const motionCtrl = createSpaceMotionController(canvas);

    let lastTrigger = null;

    const openProfile = (triggerEl) => {
      lastTrigger = triggerEl || null;
      modal.hidden = false;
      requestAnimationFrame(() => modal.classList.add('open'));
      document.body.style.overflow = 'hidden';
      motionCtrl.start();
      if (video) {
        video.currentTime = 0;
        video.play().catch(() => {});
      }
      closeBtn?.focus();
    };

    const closeProfile = (scrollToTopics = false) => {
      modal.classList.remove('open');
      document.body.style.overflow = '';
      setTimeout(() => {
        if (!modal.classList.contains('open')) {
          modal.hidden = true;
          video?.pause?.();
          motionCtrl.stop();
        }
      }, 340);
      if (scrollToTopics) {
        const target = document.getElementById('stack') || document.getElementById('topics') || document.querySelector('main');
        target?.scrollIntoView({ behavior: 'smooth' });
      } else {
        lastTrigger?.focus?.();
      }
    };

    // Delegate click on ANY My Profile button across the page
    document.addEventListener('click', (e) => {
      const btn = e.target.closest('.open-profile-modal, #btn-my-profile');
      if (btn) {
        e.preventDefault();
        openProfile(btn);
      }
    });

    closeBtn?.addEventListener('click', () => closeProfile(false));
    exploreBtn?.addEventListener('click', () => closeProfile(true));
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeProfile(false);
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modal.classList.contains('open')) {
        closeProfile(false);
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', setup);
  } else {
    setup();
  }
})();

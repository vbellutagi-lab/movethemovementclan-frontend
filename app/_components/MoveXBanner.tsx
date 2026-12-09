"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import "./MoveXBanner.css";

type Variant = "wide" | "story";

// Per-layout tuning for the canvas effects, taken from the source artwork.
const CFG = {
  wide: {
    xc: { x: 4230 / 6144, y: 841 / 1908 }, // X centre, normalised
    scale: (W: number) => W / 1800,
    emberFromX: 0.55,
    emberSpreadX: 0.12,
    emberSpreadY: 0.35,
    emberLowY: 0.85,
    emberLowRange: 0.2,
    rings: [0.022, 0.034],
    coolLight: [0.18, 0.55, 0.32],
    core: [0.26, 0.02],
    rayR: (w: number) => w * 0.62,
    hazeY: [0.3, 0.45],
    hazeR: 0.18,
    keyR: 0.2,
    pointerR: 0.09,
    ringSquash: 0.42,
    proxY: 0.4,
    proxR: 0.35,
  },
  story: {
    xc: { x: 899 / 1080, y: 860 / 1920 },
    scale: (W: number, H: number) => Math.max(W, H) / 1800,
    emberFromX: 0.45,
    emberSpreadX: 0.3,
    emberSpreadY: 0.15,
    emberLowY: 0.75,
    emberLowRange: 0.3,
    rings: [0.03, 0.046],
    coolLight: [0.15, 0.25, 0.6],
    core: [0.55, 0.04],
    rayR: (_w: number, h: number) => h * 0.7,
    hazeY: [0.15, 0.7],
    hazeR: 0.4,
    keyR: 0.4,
    pointerR: 0.2,
    ringSquash: 0.55,
    proxY: 1.6,
    proxR: 0.4,
  },
} as const;

type Ember = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  max: number;
  size: number;
  g: number;
  drag: number;
  heat: number;
};
type Ring = { r: number; life: number; v: number };

function useMoveXEffects(
  ref: React.RefObject<HTMLDivElement | null>,
  variant: Variant,
) {
  useEffect(() => {
    const B = ref.current;
    if (!B) return;
    const atmo = B.querySelector<HTMLCanvasElement>(".mxAtmo")!;
    const fx = B.querySelector<HTMLCanvasElement>(".mxFx")!;
    const grainEl = B.querySelector<HTMLDivElement>(".grain")!;
    const actx = atmo.getContext("2d");
    const ctx = fx.getContext("2d");
    if (!actx || !ctx) return;

    const C = CFG[variant];
    const XC = C.xc;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let W = 1,
      H = 1,
      raf = 0,
      visible = false,
      started = false,
      t0 = performance.now(),
      last = performance.now(),
      lastSpawn = 0,
      flare = 0.32,
      ca = 0;
    const ptr = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5, on: 0, ton: 0 };
    const embers: Ember[] = [];
    const rings: Ring[] = [];
    const timers: number[] = [];

    // film grain tile
    {
      const c = document.createElement("canvas");
      c.width = c.height = 160;
      const g = c.getContext("2d");
      if (g) {
        const d = g.createImageData(160, 160);
        for (let i = 0; i < d.data.length; i += 4) {
          const v = Math.random() * 255;
          d.data[i] = d.data[i + 1] = d.data[i + 2] = v;
          d.data[i + 3] = 255;
        }
        g.putImageData(d, 0, 0);
        grainEl.style.backgroundImage = `url(${c.toDataURL()})`;
      }
    }

    function resize() {
      const r = B!.getBoundingClientRect();
      W = r.width || 1;
      H = r.height || 1;
      const dpr = Math.min(devicePixelRatio || 1, 2);
      fx.width = Math.round(W * dpr);
      fx.height = Math.round(H * dpr);
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      atmo.width = Math.max(2, Math.round(W / 3));
      atmo.height = Math.max(2, Math.round(H / 3));
    }

    function spawnEmber(burst: boolean) {
      const cx = XC.x * W,
        cy = XC.y * H,
        s = C.scale(W, H);
      if (burst) {
        const a = Math.random() * Math.PI * 2,
          v = (4 + Math.random() * 16) * s;
        embers.push({
          x: cx + Math.cos(a) * 20 * s,
          y: cy + Math.sin(a) * 20 * s,
          vx: Math.cos(a) * v,
          vy: Math.sin(a) * v * 0.55,
          life: 0,
          max: 40 + Math.random() * 50,
          size: (0.8 + Math.random() * 1.8) * s,
          g: 0.06 * s,
          drag: 0.94,
          heat: 1,
        });
        return;
      }
      const fromX = Math.random() < C.emberFromX;
      const x = fromX
        ? cx + (Math.random() - 0.5) * W * C.emberSpreadX
        : Math.random() * W;
      const y = fromX
        ? cy + (Math.random() - 0.2) * H * C.emberSpreadY
        : H * (C.emberLowY + Math.random() * C.emberLowRange);
      embers.push({
        x,
        y,
        vx: (Math.random() - 0.5) * 0.4 * s,
        vy: -(0.3 + Math.random() * 1.1) * s,
        life: 0,
        max: 140 + Math.random() * 200,
        size: (0.5 + Math.random() * 1.5) * s,
        g: -0.004 * s,
        drag: 0.992,
        heat: Math.random() * 0.6 + 0.2,
      });
    }

    function impact() {
      B!.classList.remove("impact", "sweep");
      void B!.offsetWidth;
      B!.classList.add("impact", "sweep");
      flare = 1.6;
      ca = 1;
      rings.push({ r: 0, life: 1, v: W * C.rings[0] });
      rings.push({ r: 0, life: 0.7, v: W * C.rings[1] });
      if (!reduced) for (let i = 0; i < 140; i++) spawnEmber(true);
      timers.push(window.setTimeout(() => B!.classList.remove("impact"), 950));
      timers.push(window.setTimeout(() => B!.classList.remove("sweep"), 1200));
    }

    // atmosphere: rendered low-res and upscaled for soft volumetrics
    function drawAtmo(t: number) {
      const a = actx!;
      const w = atmo.width,
        h = atmo.height,
        cx = XC.x * w,
        cy = XC.y * h;
      a.globalCompositeOperation = "source-over";
      a.fillStyle = "#110e0c";
      a.fillRect(0, 0, w, h);
      a.globalCompositeOperation = "lighter";
      const br = 0.5 + 0.5 * Math.sin(t * 1.3);
      const [clx, cly, clr] = C.coolLight;
      let g = a.createRadialGradient(w * clx, h * cly, 0, w * clx, h * cly, w * clr);
      g.addColorStop(0, "rgba(224,181,105,.06)");
      g.addColorStop(1, "rgba(0,0,0,0)");
      a.fillStyle = g;
      a.fillRect(0, 0, w, h);
      g = a.createRadialGradient(cx, cy, 0, cx, cy, w * (C.core[0] + br * C.core[1]));
      g.addColorStop(0, `rgba(255,150,40,${0.3 + br * 0.08 + flare * 0.08})`);
      g.addColorStop(0.35, "rgba(170,80,10,.12)");
      g.addColorStop(1, "rgba(0,0,0,0)");
      a.fillStyle = g;
      a.fillRect(0, 0, w, h);
      // god rays
      const N = 22,
        R = C.rayR(w, h),
        rot = t * 0.035;
      for (let i = 0; i < N; i++) {
        const ang = rot + i * ((Math.PI * 2) / N) + Math.sin(i * 12.9898) * 0.4;
        const sp = 0.018 + (Math.sin(i * 78.233) * 0.5 + 0.5) * 0.03;
        const k = (0.5 + 0.5 * Math.sin(t * 0.7 + i * 1.7)) * (0.055 + flare * 0.045);
        g = a.createRadialGradient(cx, cy, 0, cx, cy, R);
        g.addColorStop(0, `rgba(255,190,100,${k})`);
        g.addColorStop(1, "rgba(0,0,0,0)");
        a.fillStyle = g;
        a.beginPath();
        a.moveTo(cx, cy);
        a.arc(cx, cy, R, ang - sp, ang + sp);
        a.closePath();
        a.fill();
      }
      // drifting haze
      for (let i = 0; i < 6; i++) {
        const hx = (((i * 0.21 + t * 0.006 * (1 + i * 0.3)) % 1.3) - 0.15) * w;
        const hy = h * (C.hazeY[0] + C.hazeY[1] * (0.5 + 0.5 * Math.sin(t * 0.1 + i * 2.1)));
        g = a.createRadialGradient(hx, hy, 0, hx, hy, w * C.hazeR);
        g.addColorStop(0, "rgba(200,150,100,.035)");
        g.addColorStop(1, "rgba(0,0,0,0)");
        a.fillStyle = g;
        a.fillRect(0, 0, w, h);
      }
      // pointer key-light
      if (ptr.on > 0.01) {
        g = a.createRadialGradient(ptr.x * w, ptr.y * h, 0, ptr.x * w, ptr.y * h, w * C.keyR);
        g.addColorStop(0, `rgba(255,170,70,${0.16 * ptr.on})`);
        g.addColorStop(1, "rgba(0,0,0,0)");
        a.fillStyle = g;
        a.fillRect(0, 0, w, h);
      }
      B!.style.setProperty("--breath", br.toFixed(3));
    }

    function drawFx(dt: number) {
      const c = ctx!;
      c.clearRect(0, 0, W, H);
      c.globalCompositeOperation = "lighter";
      c.lineCap = "round";
      const px = ptr.x * W,
        py = ptr.y * H,
        pr = W * C.pointerR,
        s = C.scale(W, H);
      for (let i = embers.length - 1; i >= 0; i--) {
        const e = embers[i]!;
        e.life += dt;
        if (e.life > e.max || e.x < -50 || e.x > W + 50 || e.y < -50 || e.y > H + 50) {
          embers.splice(i, 1);
          continue;
        }
        e.vx += Math.sin(e.y * 0.012 + e.life * 0.05) * 0.025 * s * dt;
        e.vy += e.g * dt;
        if (ptr.on > 0.1) {
          const dx = e.x - px,
            dy = e.y - py,
            d2 = dx * dx + dy * dy;
          if (d2 < pr * pr) {
            const d = Math.sqrt(d2) || 1,
              f = (1 - d / pr) * 0.9 * s * ptr.on;
            e.vx += ((dx / d) * f - (dy / d) * f * 0.8) * dt;
            e.vy += ((dy / d) * f + (dx / d) * f * 0.8) * dt;
          }
        }
        const dr = Math.pow(e.drag, dt);
        e.vx *= dr;
        e.vy *= dr;
        const ox = e.x,
          oy = e.y;
        e.x += e.vx * dt;
        e.y += e.vy * dt;
        const k = e.life / e.max;
        const alpha = Math.sin(Math.PI * Math.min(1, k)) * (0.55 + 0.45 * Math.sin(e.life * 0.4 + i));
        const heat = e.heat * (1 - k);
        const gC = Math.round(150 + 90 * heat),
          bC = Math.round(50 + 120 * heat * heat);
        const len = Math.max(1.5, Math.hypot(e.vx, e.vy) * 2.2);
        const m = Math.hypot(e.x - ox, e.y - oy) || 1;
        const nx = (e.x - ox) / m,
          ny = (e.y - oy) / m;
        c.strokeStyle = `rgba(255,${gC - 40},${bC - 30},${alpha * 0.25})`;
        c.lineWidth = e.size * 4;
        c.beginPath();
        c.moveTo(e.x - nx * len, e.y - ny * len);
        c.lineTo(e.x, e.y);
        c.stroke();
        c.strokeStyle = `rgba(255,${gC},${bC},${alpha})`;
        c.lineWidth = e.size;
        c.beginPath();
        c.moveTo(e.x - nx * len, e.y - ny * len);
        c.lineTo(e.x, e.y);
        c.stroke();
      }
      const cx = XC.x * W,
        cy = XC.y * H;
      for (let i = rings.length - 1; i >= 0; i--) {
        const rg = rings[i]!;
        rg.r += rg.v * dt;
        rg.v *= Math.pow(0.93, dt);
        rg.life -= 0.022 * dt;
        if (rg.life <= 0) {
          rings.splice(i, 1);
          continue;
        }
        c.save();
        c.translate(cx, cy);
        c.scale(1, C.ringSquash);
        c.strokeStyle = `rgba(255,205,140,${rg.life * 0.5})`;
        c.lineWidth = 10 * s * rg.life;
        c.beginPath();
        c.arc(0, 0, rg.r, 0, Math.PI * 2);
        c.stroke();
        c.strokeStyle = `rgba(255,250,235,${rg.life * 0.7})`;
        c.lineWidth = 2 * s * rg.life;
        c.beginPath();
        c.arc(0, 0, rg.r, 0, Math.PI * 2);
        c.stroke();
        c.restore();
      }
    }

    function frame(now: number) {
      const dt = Math.min(3, (now - last) / 16.67);
      last = now;
      const t = (now - t0) / 1000;
      ptr.x += (ptr.tx - ptr.x) * 0.08 * dt;
      ptr.y += (ptr.ty - ptr.y) * 0.08 * dt;
      ptr.on += (ptr.ton - ptr.on) * 0.06 * dt;
      B!.style.setProperty("--px", ((ptr.x - 0.5) * 2 * ptr.on).toFixed(4));
      B!.style.setProperty("--py", ((ptr.y - 0.5) * 2 * ptr.on).toFixed(4));
      const prox =
        ptr.on *
        Math.max(0, 1 - Math.hypot(ptr.x - XC.x, (ptr.y - XC.y) * C.proxY) / C.proxR);
      const flareT = 0.3 + 0.08 * Math.sin(t * 1.3) + prox * 0.45;
      flare += (flareT - flare) * 0.06 * dt;
      ca += (0 - ca) * 0.08 * dt;
      B!.style.setProperty("--flare", flare.toFixed(3));
      B!.style.setProperty("--ca", (ca * 0.85 + prox * 0.18).toFixed(3));
      if (!reduced && t > 1.4 && now - lastSpawn > 45) {
        spawnEmber(false);
        lastSpawn = now;
      }
      drawAtmo(t);
      drawFx(dt);
      raf = visible && !document.hidden ? requestAnimationFrame(frame) : 0;
    }

    function kick() {
      if (started && visible && !document.hidden && !raf) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    }

    // The intro only plays once this layout is actually on screen (the other
    // layout is display:none at this breakpoint and never intersects).
    function start() {
      if (started) return;
      started = true;
      resize();
      B!.classList.add("ready");
      t0 = performance.now();
      if (!reduced) timers.push(window.setTimeout(impact, 1580));
      kick();
    }

    function setP(e: PointerEvent) {
      const r = B!.getBoundingClientRect();
      ptr.tx = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
      ptr.ty = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height));
      ptr.ton = 1;
    }
    const onLeave = () => {
      ptr.ton = 0;
    };
    const onDown = (e: PointerEvent) => {
      setP(e);
      impact();
    };
    const onVis = () => kick();

    B.addEventListener("pointermove", setP);
    B.addEventListener("pointerenter", setP);
    B.addEventListener("pointerleave", onLeave);
    B.addEventListener("pointerdown", onDown);
    document.addEventListener("visibilitychange", onVis);
    window.addEventListener("resize", resize, { passive: true });

    let fontsReady = false;
    const io = new IntersectionObserver((es) => {
      visible = es.some((x) => x.isIntersecting);
      if (visible) {
        resize();
        if (fontsReady) start();
        kick();
      }
    });
    io.observe(B);
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => {
      fontsReady = true;
      if (visible) start();
    });

    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      timers.forEach(clearTimeout);
      B.removeEventListener("pointermove", setP);
      B.removeEventListener("pointerenter", setP);
      B.removeEventListener("pointerleave", onLeave);
      B.removeEventListener("pointerdown", onDown);
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("resize", resize);
    };
  }, [ref, variant]);
}

function Banner({ variant }: { variant: Variant }) {
  const ref = useRef<HTMLDivElement>(null);
  useMoveXEffects(ref, variant);
  const story = variant === "story";

  return (
    <div ref={ref} className={`mx ${variant}`} aria-hidden="true">
      <canvas className="mxAtmo" />
      {story ? (
        <div className="ghostx">
          <div className="gb">
            <i className="gl m-x" />
          </div>
        </div>
      ) : null}

      <div className="frame">
        <div className="abs line top" />
        <div className="abs line bot" />
        <div className="abs tick t1" />
        <div className="abs tick t2" />
        <div className="abs tick t3" />
        <div className="abs tick t4" />
        <div className="txt foot l">
          Strength<b>·</b>Stamina<b>·</b>Movement
        </div>
        <div className="txt foot r">Event details coming soon</div>
      </div>

      <div className="scene">
        <div className="par" style={{ "--d": -10 } as React.CSSProperties}>
          <div className="txt kicker">The Movement Clan presents</div>
        </div>

        <div className="par" style={{ "--d": -22 } as React.CSSProperties}>
          {(["m", "o", "v", "e"] as const).map((l) => (
            <div key={l} className={`ltr l${l}`}>
              <i className={`gl m-${l}`} />
              <i className={`gl m-${l} sheen`} />
            </div>
          ))}
        </div>

        <div className="xpar">
          <div className="xin">
            {["x-bloom", "x-glow", "x-ca r", "x-ca c", "x-face", "x-edge", "x-spec"].map(
              (c) => (
                <div key={c} className={`xb ${c}`}>
                  <i className="gl m-x" />
                </div>
              ),
            )}
          </div>
        </div>

        <div className="par" style={{ "--d": -14 } as React.CSSProperties}>
          <div className="abs happ">
            <i className="gl m-h" />
          </div>
          <div className="txt tagline">Get ready for the challenge</div>
        </div>

        <div className="abs flare">
          <i className="streak" />
          <i className="streak2" />
          <i className="core" />
          <i className="ghost g1" />
          <i className="ghost g2" />
        </div>
      </div>

      <canvas className="mxFx" />
      <div className="flash" />
      <div className="grain" />
      <div className="vignette" />
    </div>
  );
}

const LABEL = "The Movement Clan presents MoveX — happening soon. Get ready for the challenge.";

/** Animated MoveX "happening soon" banner. Wide artwork on desktop, 9:16 story on phones.
    With `href`, the whole banner is a link (e.g. home page → /events). */
export function MoveXBanner({ href }: { href?: string }) {
  const banners = (
    <>
      <Banner variant="wide" />
      <Banner variant="story" />
    </>
  );
  return href ? (
    <Link href={href} className="mxStage mxLink" aria-label={`${LABEL} See event details.`}>
      {banners}
    </Link>
  ) : (
    <section className="mxStage" aria-label={LABEL}>
      {banners}
    </section>
  );
}

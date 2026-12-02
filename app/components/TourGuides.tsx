"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

// Two small, playful 3D robots that roam the screen while you read.
// Pip (round TV head) and Bit (dome head) wander, get curious about your cursor, chase each other,
// get blown around when you scroll fast, giggle when you click them, nap when you stop moving,
// and shyly peek from the edges whenever a chart or demo is on screen.

type State = "wander" | "curious" | "chase" | "shy" | "cheer" | "sleep";
type Eyes = "happy" | "blink" | "wow" | "sleep" | "dizzy";

type Bot = {
  name: "pip" | "bit";
  root: THREE.Group;
  tilt: THREE.Group;
  head: THREE.Group;
  eyes: THREE.Object3D[];
  armL: THREE.Group;
  armR: THREE.Group;
  glow: THREE.Mesh;
  pos: THREE.Vector2;
  vel: THREE.Vector2;
  target: THREE.Vector2;
  state: State;
  nextPick: number;
  lookX: number;
  lookY: number;
  phase: number;
  hopAt: number;
  spinAt: number;
  tumbleAt: number;
  wowUntil: number;
  nextBlink: number;
  blinkUntil: number;
  peekSide: number;
  nextZ: number;
};

const AQUA = new THREE.Color("#3fd8c8");
const rand = (a: number, b: number) => a + Math.random() * (b - a);
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

function canvasTex(draw: (g: CanvasRenderingContext2D) => void) {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// Rounded bean-shaped body, like the reference pictures
function beanBody(scale: number) {
  const pts = [
    [0.0, -0.98],
    [0.26, -0.95],
    [0.44, -0.82],
    [0.53, -0.6],
    [0.54, -0.38],
    [0.49, -0.18],
    [0.38, -0.04],
    [0.0, 0.0],
  ].map(([r, y]) => new THREE.Vector2(r * scale, y * scale));
  return new THREE.LatheGeometry(pts, 40);
}

function buildBot(name: "pip" | "bit", m: { shell: THREE.Material; visor: THREE.Material; eye: THREE.Material; dark: THREE.Material }, glowTex: THREE.Texture): Bot {
  const root = new THREE.Group();
  const tilt = new THREE.Group();
  root.add(tilt);
  const k = name === "bit" ? 0.92 : 1;

  // Body and neck
  const body = new THREE.Mesh(beanBody(k), m.shell);
  body.position.y = -0.12;
  tilt.add(body);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.2 * k, 0.24 * k, 0.16, 24), m.dark);
  neck.position.y = -0.06;
  tilt.add(neck);
  const chest = new THREE.Mesh(new THREE.CircleGeometry(0.07, 24), m.eye);
  chest.position.set(0, -0.5 * k, 0.535 * k);
  tilt.add(chest);

  // Little arms that swing, wave and cheer
  const mkArm = (side: number) => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.47 * k, -0.3 * k, 0);
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.1 * k, 0.22 * k, 6, 14), m.shell);
    arm.position.y = -0.2 * k;
    pivot.add(arm);
    pivot.rotation.z = side * 0.35;
    tilt.add(pivot);
    return pivot;
  };
  const armL = mkArm(-1);
  const armR = mkArm(1);

  // Head
  const head = new THREE.Group();
  head.position.y = 0.55 * k;
  const eyes: THREE.Object3D[] = [];
  if (name === "pip") {
    // Very rounded TV-style helmet with a big dark screen and happy arc eyes
    head.add(new THREE.Mesh(new RoundedBoxGeometry(1.5, 1.22, 1.18, 8, 0.58), m.shell));
    const screen = new THREE.Mesh(new RoundedBoxGeometry(1.16, 0.84, 0.24, 8, 0.34), m.visor);
    screen.position.z = 0.5;
    head.add(screen);
    for (const side of [-1, 1]) {
      const e = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.04, 10, 24, Math.PI), m.eye);
      e.position.set(side * 0.25, -0.02, 0.64);
      head.add(e);
      eyes.push(e);
      const ear = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.16, 28), m.shell);
      ear.rotation.z = Math.PI / 2;
      ear.position.x = side * 0.78;
      head.add(ear);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.025, 8, 28), m.eye);
      ring.rotation.y = Math.PI / 2;
      ring.position.x = side * 0.87;
      head.add(ring);
    }
  } else {
    // Round dome head with a wrap-around visor and two glowing dot eyes
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.66, 40, 28), m.shell);
    dome.scale.set(1.08, 0.98, 0.98);
    head.add(dome);
    const band = new THREE.Mesh(
      new THREE.SphereGeometry(0.675, 40, 16, Math.PI / 2 - 1.0, 2.0, Math.PI / 2 - 0.36, 0.7),
      m.visor
    );
    band.scale.set(1.08, 0.98, 0.98);
    head.add(band);
    for (const side of [-1, 1]) {
      const e = new THREE.Mesh(new THREE.SphereGeometry(0.085, 16, 12), m.eye);
      e.position.set(side * 0.24, 0.0, 0.62);
      head.add(e);
      eyes.push(e);
      const ear = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.16, 28), m.shell);
      ear.rotation.z = Math.PI / 2;
      ear.position.x = side * 0.72;
      head.add(ear);
    }
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.26, 8), m.shell);
    stem.position.y = 0.76;
    head.add(stem);
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.065, 16, 12), m.eye);
    tip.position.y = 0.92;
    head.add(tip);
  }
  tilt.add(head);

  // Soft hover glow
  const glow = new THREE.Mesh(
    new THREE.PlaneGeometry(1.6, 0.6),
    new THREE.MeshBasicMaterial({ map: glowTex, transparent: true, depthWrite: false })
  );
  glow.position.set(0, -1.3, -0.4);
  root.add(glow);

  return {
    name,
    root,
    tilt,
    head,
    eyes,
    armL,
    armR,
    glow,
    pos: new THREE.Vector2(),
    vel: new THREE.Vector2(),
    target: new THREE.Vector2(),
    state: "wander",
    nextPick: 0,
    lookX: 0,
    lookY: 0,
    phase: name === "pip" ? 0 : 2.1,
    hopAt: -10,
    spinAt: -10,
    tumbleAt: -10,
    wowUntil: 0,
    nextBlink: rand(1, 4),
    blinkUntil: 0,
    peekSide: name === "pip" ? -1 : 1,
    nextZ: 0,
  };
}

export default function TourGuides() {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
    } catch {
      return; // no 3D in this browser: the page works the same without them
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.domElement.style.cssText = "position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:20";
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    const camera = new THREE.OrthographicCamera(0, 1, 0, -1, -800, 800);
    scene.add(new THREE.HemisphereLight(0xffffff, 0xcfe9e6, 0.9));
    const keyLight = new THREE.DirectionalLight(0xffffff, 1.4);
    keyLight.position.set(-1, 1.3, 2);
    scene.add(keyLight);
    const rim = new THREE.DirectionalLight(AQUA, 0.8);
    rim.position.set(1.4, 0.5, -1);
    scene.add(rim);

    const mats = {
      shell: new THREE.MeshPhysicalMaterial({ color: "#f5f8f8", roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.1, envMapIntensity: 1 }),
      visor: new THREE.MeshPhysicalMaterial({ color: "#0a1214", roughness: 0.15, clearcoat: 1, clearcoatRoughness: 0.04, side: THREE.DoubleSide }),
      eye: new THREE.MeshBasicMaterial({ color: AQUA }),
      dark: new THREE.MeshStandardMaterial({ color: "#1b2427", roughness: 0.5 }),
    };
    const glowTex = canvasTex((g) => {
      const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
      r.addColorStop(0, "rgba(63,216,200,0.5)");
      r.addColorStop(0.5, "rgba(63,216,200,0.16)");
      r.addColorStop(1, "rgba(63,216,200,0)");
      g.fillStyle = r;
      g.fillRect(0, 0, 128, 128);
    });
    const zTex = canvasTex((g) => {
      g.fillStyle = "#0b7a76";
      g.font = "600 96px sans-serif";
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.fillText("z", 64, 70);
    });
    const sparkTex = canvasTex((g) => {
      g.fillStyle = "#3fd8c8";
      g.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const rr = i % 2 ? 22 : 60;
        g.lineTo(64 + Math.cos(a) * rr, 64 + Math.sin(a) * rr);
      }
      g.fill();
    });

    const pip = buildBot("pip", mats, glowTex);
    const bit = buildBot("bit", mats, glowTex);
    const bots = [pip, bit];
    bots.forEach((b) => scene.add(b.root));

    // Little floating bits: "z"s while napping, sparkles on a high-five
    type Fx = { s: THREE.Sprite; born: number; life: number; vx: number; vy: number };
    const fx: Fx[] = [];
    const spawn = (tex: THREE.Texture, x: number, y: number, size: number, vx: number, vy: number, life: number) => {
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
      s.position.set(x, -y, 200);
      s.scale.setScalar(size);
      scene.add(s);
      fx.push({ s, born: performance.now(), life, vx, vy });
    };

    let vw = 0;
    let vh = 0;
    let unit = 22; // pixels per robot unit (overall size)
    let mouse = { x: -999, y: -999, t: 0, speed: 0 };
    let lastInput = performance.now();
    let scrollY = window.scrollY;
    let scrollV = 0;
    let focus: DOMRect | null = null;
    let cta: DOMRect | null = null;
    let nextChase = performance.now() + rand(9000, 14000);
    let chaseUntil = 0;
    let highFiveAt = 0;

    const resize = () => {
      vw = window.innerWidth;
      vh = window.innerHeight;
      unit = vw < 640 ? 16 : vw < 1024 ? 19 : 22;
      renderer.setSize(vw, vh, false);
      camera.left = 0;
      camera.right = vw;
      camera.top = 0;
      camera.bottom = -vh;
      camera.updateProjectionMatrix();
    };
    resize();
    let placed = false;

    // What's on screen right now: a chart or demo to stay out of the way of, or the closing call to action
    const survey = () => {
      const main = document.querySelector("main");
      if (!main) return;
      const cards = main.querySelectorAll(".deep-card");
      const last = cards.length ? cards[cards.length - 1] : null;
      const lr = last && /start here/i.test(last.textContent || "") ? last.getBoundingClientRect() : null;
      cta = lr && lr.top < vh * 0.7 && lr.bottom > vh * 0.25 ? lr : null;
      let best = 0;
      let pick: DOMRect | null = null;
      main.querySelectorAll('svg[role="img"], .deep-card, .deep-band, .glass-card').forEach((el) => {
        if (el === last) return;
        const r = el.getBoundingClientRect();
        if (r.width < 380 || r.height < 240) return;
        const seen = Math.min(r.bottom, vh * 0.85) - Math.max(r.top, vh * 0.15);
        if (seen > best) {
          best = seen;
          pick = r;
        }
      });
      focus = best > vh * 0.3 ? pick : null;
    };

    const poke = (b: Bot, now: number) => {
      b.hopAt = now;
      b.spinAt = now;
      b.wowUntil = now + 900;
    };

    const onMove = (e: PointerEvent) => {
      const now = performance.now();
      const dt = Math.max(16, now - mouse.t);
      const d = Math.hypot(e.clientX - mouse.x, e.clientY - mouse.y);
      mouse = { x: e.clientX, y: e.clientY, t: now, speed: (d / dt) * 1000 };
      lastInput = now;
      // A fast swipe right past a robot startles it
      bots.forEach((b) => {
        const dist = Math.hypot(b.pos.x - e.clientX, b.pos.y - e.clientY);
        if (mouse.speed > 1400 && dist < unit * 4) {
          const away = new THREE.Vector2(b.pos.x - e.clientX, b.pos.y - e.clientY).normalize().multiplyScalar(520);
          b.vel.add(away);
          b.hopAt = now;
          b.wowUntil = now + 700;
        }
      });
    };
    const onDown = (e: PointerEvent) => {
      const now = performance.now();
      lastInput = now;
      mouse = { ...mouse, x: e.clientX, y: e.clientY, t: now };
      bots.forEach((b) => {
        if (Math.hypot(b.pos.x - e.clientX, b.pos.y - e.clientY) < unit * 2.6) poke(b, now);
      });
    };
    const onScroll = () => {
      const y = window.scrollY;
      scrollV = y - scrollY;
      scrollY = y;
      lastInput = performance.now();
      survey();
    };
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    const onKey = () => {
      lastInput = performance.now();
    };
    window.addEventListener("keydown", onKey);
    survey();
    const surveyTimer = window.setInterval(survey, 600);

    // Pick where each robot wants to be
    const decide = (b: Bot, other: Bot, now: number) => {
      const top = 90;
      const bottom = vh - unit * 1.8;
      const idle = now - lastInput;

      if (cta) {
        b.state = "cheer";
        const y = clamp(cta.top + cta.height / 2 + (b.name === "pip" ? -10 : 14), top, bottom);
        b.target.set(b.name === "pip" ? Math.max(unit * 1.6, cta.left - unit * 1.6) : Math.min(vw - unit * 1.6, cta.right + unit * 1.6), y);
        return;
      }
      if (idle > 22000 && !reduce) {
        b.state = "sleep";
        b.target.set(b.name === "pip" ? vw * 0.06 + unit * 1.4 : vw * 0.06 + unit * 4.2, bottom);
        return;
      }
      if (focus) {
        // Shy: tuck in at the nearest screen edge and peek at the chart
        b.state = "shy";
        const x = b.peekSide < 0 ? unit * 0.9 : vw - unit * 0.9;
        const y = clamp(focus.top + focus.height * (b.name === "pip" ? 0.35 : 0.6), top, bottom);
        b.target.set(x, y);
        return;
      }
      if (now < chaseUntil) {
        b.state = "chase";
        if (b.name === "bit") {
          // Bit chases Pip
          b.target.set(other.pos.x - Math.sign(other.vel.x || 1) * unit * 1.5, other.pos.y);
          if (b.pos.distanceTo(other.pos) < unit * 2.2 && now - highFiveAt > 2500) {
            highFiveAt = now;
            chaseUntil = now + 600;
            poke(b, now);
            poke(other, now);
            for (let i = 0; i < 6; i++) spawn(sparkTex, (b.pos.x + other.pos.x) / 2, (b.pos.y + other.pos.y) / 2 - unit, unit * 0.5, rand(-90, 90), rand(-140, -40), 800);
          }
        } else if (now > b.nextPick || b.pos.distanceTo(b.target) < unit) {
          b.target.set(rand(unit * 2, vw - unit * 2), rand(top, bottom));
          b.nextPick = now + 1400;
        }
        return;
      }
      if (now > nextChase && !reduce) {
        chaseUntil = now + 5200;
        nextChase = now + rand(14000, 22000);
      }
      // Curious: when the pointer rests, the nearer robot comes over for a look
      const rest = now - mouse.t;
      const nearer = Math.hypot(pip.pos.x - mouse.x, pip.pos.y - mouse.y) < Math.hypot(bit.pos.x - mouse.x, bit.pos.y - mouse.y) ? pip : bit;
      if (b === nearer && mouse.x > 0 && rest > 1200 && rest < 9000) {
        b.state = "curious";
        const side = b.pos.x < mouse.x ? -1 : 1;
        b.target.set(clamp(mouse.x + side * unit * 2.6, unit * 2, vw - unit * 2), clamp(mouse.y + unit * 0.4, top, bottom));
        return;
      }
      // Wander, mostly around the edges so the reading column stays clear
      b.state = "wander";
      if (now > b.nextPick || b.pos.distanceTo(b.target) < unit * 0.8) {
        const edge = Math.random() < 0.75;
        const x = edge
          ? Math.random() < 0.5
            ? rand(unit * 1.6, Math.max(unit * 2, vw * 0.16))
            : rand(Math.min(vw - unit * 2, vw * 0.84), vw - unit * 1.6)
          : rand(unit * 2, vw - unit * 2);
        b.target.set(x, rand(top, bottom));
        b.nextPick = now + rand(2600, 5200);
        if (Math.random() < 0.25) b.hopAt = now;
      }
    };

    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      if (document.hidden) {
        last = now;
        return;
      }
      const dt = clamp((now - last) / 1000, 0, 0.05);
      last = now;
      const t = now / 1000;
      if (!placed) {
        if (!vw || !vh) resize();
        if (!vw || !vh) return;
        pip.pos.set(vw * 0.1, vh * 0.72);
        bit.pos.set(vw * 0.9, vh * 0.66);
        placed = true;
      }

      // A fast scroll blows them around a little
      if (Math.abs(scrollV) > 40 && !reduce) {
        bots.forEach((b) => {
          b.vel.y -= scrollV * 6;
          if (Math.abs(scrollV) > 90 && now - b.tumbleAt > 1500) b.tumbleAt = now;
        });
      }
      scrollV *= 0.5;

      bots.forEach((b, i) => {
        const other = bots[1 - i];
        decide(b, other, now);

        // Steering toward the target, with a gentle push away from the other robot
        const speed = b.state === "chase" ? 520 : b.state === "sleep" ? 170 : b.state === "shy" ? 260 : 200;
        const to = new THREE.Vector2().subVectors(b.target, b.pos);
        const dist = to.length();
        const want = dist > 1 ? to.multiplyScalar(Math.min(speed, dist * 2.2) / dist) : to.set(0, 0);
        const sep = new THREE.Vector2().subVectors(b.pos, other.pos);
        const sd = sep.length();
        if (sd < unit * 2 && sd > 0.01 && b.state !== "chase") want.add(sep.multiplyScalar((unit * 2 - sd) * 6 / sd));
        if (reduce) {
          b.pos.copy(b.target);
          b.vel.set(0, 0);
        } else {
          b.vel.lerp(want, 1 - Math.exp(-dt * 3.4));
          if (b.vel.length() > 900) b.vel.setLength(900);
          b.pos.addScaledVector(b.vel, dt);
          if (!Number.isFinite(b.pos.x) || !Number.isFinite(b.pos.y)) {
            b.pos.set(vw * 0.5, vh * 0.6);
            b.vel.set(0, 0);
          }
        }
        b.pos.x = clamp(b.pos.x, unit * 0.6, vw - unit * 0.6);
        b.pos.y = clamp(b.pos.y, 70, vh - unit * 1.2);

        // Bobbing, hopping and tumbling
        const sleeping = b.state === "sleep";
        const bob = reduce ? 0 : Math.sin(t * (sleeping ? 0.9 : 2.2) + b.phase) * (sleeping ? 1.5 : 4);
        const hp = (now - b.hopAt) / 420;
        const hop = hp >= 0 && hp < 1 ? Math.sin(hp * Math.PI) * unit * 1.1 : 0;
        b.root.position.set(b.pos.x, -(b.pos.y + bob - hop), 0);
        b.root.scale.setScalar(unit);
        b.glow.scale.setScalar(1 - (bob + hop) / 60);

        const bank = clamp(-b.vel.x * 0.0011, -0.4, 0.4);
        const tp = (now - b.tumbleAt) / 900;
        const tumble = tp >= 0 && tp < 1 ? Math.sin(tp * Math.PI) * 0.9 * Math.sign(b.vel.y || 1) : 0;
        b.tilt.rotation.z = (sleeping ? 0.18 : bank) + tumble + (reduce ? 0 : Math.sin(t * 1.3 + b.phase) * 0.04);
        const sp = (now - b.spinAt) / 650;
        b.root.rotation.y = sp >= 0 && sp < 1 ? sp * Math.PI * 2 : b.lookX * 0.35;

        // Where to look
        let lx = clamp(b.vel.x / 260, -0.7, 0.7);
        let ly = clamp(b.vel.y / 500, -0.25, 0.25);
        if (b.state === "curious" || b.state === "cheer") {
          const gx = b.state === "cheer" && cta ? cta.left + cta.width / 2 : mouse.x;
          const gy = b.state === "cheer" && cta ? cta.top + cta.height / 2 : mouse.y;
          lx = clamp((gx - b.pos.x) / 300, -0.7, 0.7);
          ly = clamp((gy - b.pos.y) / 400, -0.3, 0.3);
        } else if (b.state === "shy" && focus) {
          lx = b.peekSide < 0 ? 0.65 : -0.65;
          ly = 0.05;
        } else if (b.state === "chase") {
          lx = clamp((other.pos.x - b.pos.x) / 200, -0.7, 0.7);
        } else if (sleeping) {
          lx = 0;
          ly = 0.25;
        }
        const ease = reduce ? 1 : 1 - Math.exp(-dt * 5);
        b.lookX += (lx - b.lookX) * ease;
        b.lookY += (ly - b.lookY) * ease;
        b.head.rotation.y = b.lookX;
        b.head.rotation.x = b.lookY;
        // Shy peeking: lean in toward the chart, then back
        if (b.state === "shy" && !reduce) b.root.position.x += Math.sin(t * 1.4 + b.phase) * unit * 0.25 * -b.peekSide;

        // Arms
        const moving = Math.min(1, b.vel.length() / 300);
        let l = -0.35 - moving * 0.5 + Math.sin(t * 8 + b.phase) * 0.25 * moving;
        let r = 0.35 + moving * 0.5 + Math.sin(t * 8 + b.phase + Math.PI) * 0.25 * moving;
        if (b.state === "cheer") {
          l = -2.4 - Math.sin(t * 10 + b.phase) * 0.35;
          r = 2.4 + Math.sin(t * 10 + b.phase + 1) * 0.35;
        } else if (hop > 0 || now < b.wowUntil) {
          l = -2.2;
          r = 2.2;
        } else if (b.state === "curious") {
          r = 0.35 + Math.max(0, Math.sin(t * 6)) * 1.2; // a little wave hello
        } else if (sleeping) {
          l = -0.15;
          r = 0.15;
        }
        if (reduce) {
          l = -0.35;
          r = 0.35;
        }
        b.armL.rotation.z += (l - b.armL.rotation.z) * 0.2;
        b.armR.rotation.z += (r - b.armR.rotation.z) * 0.2;

        // Eyes
        if (!reduce && t > b.nextBlink) {
          b.blinkUntil = t + 0.13;
          b.nextBlink = t + rand(2.2, 5.5);
        }
        let mood: Eyes = "happy";
        if (sleeping) mood = "sleep";
        else if (tp >= 0 && tp < 1) mood = "dizzy";
        else if (now < b.wowUntil) mood = "wow";
        else if (t < b.blinkUntil) mood = "blink";
        b.eyes.forEach((e, j) => {
          const sx = mood === "wow" ? 1.35 : mood === "sleep" ? 1.1 : 1;
          const sy = mood === "wow" ? 1.35 : mood === "sleep" || mood === "blink" ? 0.15 : 1;
          e.scale.set(sx, sy, 1);
          e.rotation.z = mood === "dizzy" ? t * 12 * (j ? 1 : -1) : 0;
        });

        // Napping "z"s
        if (sleeping && !reduce && now > b.nextZ) {
          b.nextZ = now + 1300;
          spawn(zTex, b.pos.x + unit * 0.6, b.pos.y - unit * 1.4, unit * 0.55, 18, -38, 2200);
        }
      });

      // Floating effects
      for (let i = fx.length - 1; i >= 0; i--) {
        const f = fx[i];
        const age = (now - f.born) / f.life;
        if (age >= 1) {
          scene.remove(f.s);
          f.s.material.dispose();
          fx.splice(i, 1);
          continue;
        }
        f.s.position.x += f.vx * dt;
        f.s.position.y -= f.vy * dt;
        (f.s.material as THREE.SpriteMaterial).opacity = 1 - age;
      }

      renderer.render(scene, camera);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.clearInterval(surveyTimer);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("keydown", onKey);
      scene.traverse((o) => {
        const mesh = o as THREE.Mesh;
        if (mesh.geometry) mesh.geometry.dispose();
      });
      Object.values(mats).forEach((m) => m.dispose());
      [glowTex, zTex, sparkTex, envTex].forEach((tx) => tx.dispose());
      pmrem.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return <div ref={hostRef} aria-hidden="true" />;
}

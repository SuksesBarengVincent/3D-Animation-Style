// K3 · Napoleon diserang kelinci (Juli 1807). Cartoon 3D story short with narration.
import React, { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill } from "remotion";
import { ToonCanvas, Story, Sprite, Poses, shotAt, ShotKey, mesh, ctex, rng, smooth, clamp01 } from "./engine";
import { bodyFront, bodySide, soldier, Outfit, Expr, Pen, townsfolk } from "./lib/toon";
import { rabbitSide, rabbitFront, flipFor, blinkAt, quant, Mood } from "./critters";
import { ground, hills, roundTree } from "./props3d";
import { Overlay, Sound, T } from "./overlay";

export const K3_FRAMES = Math.round(30.3 * 30);
const CUT = (mp3: number) => T(mp3) - 0.07;
const c = { nap: CUT(2.16), hunt: CUT(5.4), memo: CUT(6.72), many: CUT(9.92), prob: CUT(13.36), farm: CUT(16.08), open: CUT(19.49), charge: CUT(21.93), toward: CUT(23.44), emp: CUT(24.68), lose: CUT(27.19) };
const HUMAN_H = 2.05, RS = 0.7, RF = 0.55, BOOK_X = 200;

const NAPOLEON: Outfit = { jacket: "#2b3a6b", pants: "#f1efe6", boots: "#1d1a1c", hat: "bicorne", belt: "#f1efe6", buttons: "#e8c45a", sash: "#c0353a" };
const BERTHIER: Outfit = { jacket: "#2b3a6b", pants: "#f1efe6", boots: "#1d1a1c", hat: "bicorne", belt: "#e8c45a", buttons: "#e8c45a", moustache: "#5a3b2a", sword: true };
const GUARD = (v: number): Outfit => soldier(v, { hat: "shako_tall", jacket: "#2b3a6b", pants: "#f1efe6", belt: "#f1efe6", buttons: "#e8c45a" });
const SERVANT: Outfit = { ...townsfolk(4), hat: "cap", cap: "#8c3b4a" };
const CAGES = Array.from({ length: 10 }, (_, i) => -6.3 + i * 1.4);

const SHOTS: ShotKey[] = [
  { a: 0, b: c.nap, from: { pos: [-12, 6, 17], look: [0, 1.5, -6], fov: 40 }, to: { pos: [-9, 4, 14], look: [0, 1.4, -6], fov: 40 }, ease: smooth },
  { a: c.nap, b: c.hunt, from: { pos: [0.4, 1.75, 7.7], look: [0, 1.62, 4], fov: 34 }, to: { pos: [0.3, 1.72, 7.1], look: [0, 1.62, 4], fov: 33 }, cInf: 11, focus: [0, 1.7, 4] },
  { a: c.hunt, b: c.memo, from: { pos: [0, 1.4, 9.5], look: [0, 1.2, 3], fov: 36 }, to: { pos: [-0.6, 1.4, 9.2], look: [-0.8, 1.2, 3], fov: 36 } },
  { a: c.memo, b: c.many, from: { pos: [BOOK_X, 1.62, 0.3], look: [BOOK_X, 0.8, 0], fov: 36 }, to: { pos: [BOOK_X, 1.36, 0.22], look: [BOOK_X, 0.8, 0], fov: 36 }, sunEl: 70 },
  { a: c.many, b: c.prob, from: { pos: [-6.5, 1.05, 1.7], look: [-4.5, 0.45, -2], fov: 38 }, to: { pos: [2.5, 1.05, 1.7], look: [4.5, 0.45, -2], fov: 38 }, ease: smooth },
  { a: c.prob, b: c.farm, from: { pos: [0.62, 0.42, -0.95], look: [0.6, 0.34, -2.0], fov: 34 }, to: { pos: [0.6, 0.41, -1.2], look: [0.6, 0.34, -2.0], fov: 33 }, cInf: 12, focus: [0.6, 0.35, -2.0] },
  { a: c.farm, b: c.open, from: { pos: [-1.6, 1.25, 2.8], look: [0.4, 0.6, -1.5], fov: 36 }, to: { pos: [-1.4, 1.2, 2.4], look: [0.4, 0.6, -1.5], fov: 35 }, cInf: 6, focus: [0.6, 0.8, -1.2] },
  { a: c.open, b: c.charge, from: { pos: [-4.2, 1.7, 6.2], look: [0, 0.5, -2], fov: 38 }, to: { pos: [-3.8, 1.6, 5.6], look: [0, 0.5, -2], fov: 38 } },
  { a: c.charge, b: c.toward, from: { pos: [0, 0.36, 6.2], look: [0, 0.45, -4], fov: 40 }, to: { pos: [0, 0.34, 5.6], look: [0, 0.45, -4], fov: 40 } },
  { a: c.toward, b: c.emp, from: { pos: [0, 1.3, 8.0], look: [0, 1.1, 4], fov: 38 }, to: { pos: [0, 1.32, 7.4], look: [0, 1.15, 4], fov: 37, roll: -4 } },
  { a: c.emp, b: c.lose, from: { pos: [1.5, 1.5, 7.6], look: [2.5, 0.9, 1.8], fov: 40 }, to: { pos: [6.0, 1.5, 7.6], look: [7.5, 0.9, 1.8], fov: 40 } },
  { a: c.lose, b: 99, from: { pos: [5.9, 0.95, 6.6], look: [5.1, 0.4, 3.6], fov: 36 }, to: { pos: [5.45, 0.7, 5.6], look: [5.0, 0.38, 3.8], fov: 34 }, ease: smooth, cInf: 9, focus: [5.0, 0.4, 4.0] },
];
const KICKS: [number, number][] = [[T(21.93) - 0.03, 0.03], [T(23.44) - 0.03, 0.05]];

const drawMemoir = (g: CanvasRenderingContext2D) => {
  g.fillStyle = "#4a2f22"; g.fillRect(0, 0, 1600, 1100);
  for (const x0 of [30, 810]) { g.fillStyle = "#efe2c4"; g.fillRect(x0, 30, 760, 1040); }
  g.fillStyle = "rgba(0,0,0,0.25)"; g.fillRect(790, 30, 20, 1040);
  g.fillStyle = "#3a2618"; g.textAlign = "center";
  g.font = "bold 64px Georgia, serif"; g.fillText("MÉMOIRES", 410, 300);
  g.font = "38px Georgia, serif"; g.fillText("du Général", 410, 380); g.font = "bold 50px Georgia, serif"; g.fillText("BARON THIÉBAULT", 410, 460);
  g.strokeStyle = "#3a2618"; g.lineWidth = 3; g.beginPath(); g.moveTo(240, 520); g.lineTo(580, 520); g.stroke();
  g.font = "italic 34px Georgia, serif"; g.fillText("Tome III", 410, 590);
  g.textAlign = "left"; g.font = "28px Georgia, serif"; g.fillStyle = "#5a4030";
  const r = rng(5); for (let l = 0; l < 9; l++) { let x = 870; while (x < 1500) { const w = 30 + r() * 90; g.fillRect(x, 110 + l * 46, w, 8); x += w + 16; } }
  g.save(); g.translate(1010, 560); g.scale(0.5, 0.5); const p = new Pen(g); p.ol = 10; rabbitSide(p, { mood: "angry", leap: 0.6 }); g.restore();
  g.font = "italic 30px Georgia, serif"; g.fillStyle = "#3a2618"; g.fillText("« ...les lapins chargèrent l'Empereur »", 850, 1030);
};

const makeStory = (): Story => {
  const P = new Poses(), r = rng(31);
  const rabbits: Sprite[] = [], guards: Sprite[] = [];
  const rab = Array.from({ length: 130 }, () => ({ a: r(), b: r(), c: r(), d: r(), fur: Math.floor(r() * 5) }));
  let nap: Sprite, berthier: Sprite, servant: Sprite, lids: THREE.Group[] = [], carriage: THREE.Group, hat: THREE.Group, wheels: THREE.Mesh[] = [];
  const front = (o: Outfit, key: string, expr: Expr, blink: number, res = 1) => P.get(`f${key}_${expr}_${blink}_${res}`, (p) => bodyFront(p, o, { mode: "stand", expr, blink: !!blink, seed: key.length + 4 }), res);
  const side = (o: Outfit, key: string, expr: Expr, phase: number) => { const ph = quant(((phase % 1) + 1) % 1, 12); return P.get(`s${key}_${expr}_${ph}`, (p) => bodySide(p, o, { mode: "march", phase: ph, expr, stride: 1.2 })); };
  const rS = (fur: number, mood: Mood, leap: number, blink: number, chew = 0, res = 1) => P.get(`rs${fur}${mood}${quant(leap, 4)}${blink}${chew}_${res}`, (p) => rabbitSide(p, { fur, mood, leap: quant(leap, 4), blink, chew }), res);
  const rF = (fur: number, mood: Mood, bounce: number, blink: number) => P.get(`rf${fur}${mood}${quant(bounce, 3)}${blink}`, (p) => rabbitFront(p, { fur, mood, bounce: quant(bounce, 3), blink }));

  return {
    frames: K3_FRAMES, bg: "#cfe3f2",
    build(root) {
      ground(root, "#82b452", "#5f9440");
      hills(root, ["#6f9f4c", "#86ad5a", "#5d8e48"], 240, 14, 9);
      const rr = rng(12);
      for (let i = 0; i < 26; i++) { const a = -Math.PI * 0.95 + (i / 26) * Math.PI * 0.9, d = 30 + 10 * rr(); roundTree(root, [Math.cos(a) * d, 0, Math.sin(a) * d - 4], 1.1 + 0.5 * rr(), i + 1); }
      for (const [x, z] of [[16, 14], [-18, 12], [24, 4]] as const) roundTree(root, [x, 0, z], 1.3, x);
      // tents and tricolour pennants
      const flag = ctex(96, 64, (g) => { g.fillStyle = "#2b4fa0"; g.fillRect(0, 0, 32, 64); g.fillStyle = "#f4f1ea"; g.fillRect(32, 0, 32, 64); g.fillStyle = "#d23a3a"; g.fillRect(64, 0, 32, 64); });
      for (const [x, z] of [[-8, -16], [-2, -19], [5, -17], [11, -20]] as const) {
        root.add(mesh(new THREE.ConeGeometry(2.6, 3.6, 18), "#f1ece0", [x, 1.8, z]));
        root.add(mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.2, 8), "#6b4a32", [x, 4.4, z]));
        root.add(mesh(new THREE.PlaneGeometry(0.9, 0.6), "#ffffff", [x + 0.45, 5.15, z], { map: flag, shadow: false }));
      }
      // rabbit cages with lids
      const wood = "#a77a4f";
      for (const x of CAGES) {
        root.add(mesh(new THREE.BoxGeometry(1.1, 0.08, 0.7), wood, [x, 0.04, -2]));
        root.add(mesh(new THREE.BoxGeometry(1.1, 0.6, 0.06), wood, [x, 0.34, -2.32]));
        for (const dx of [-0.53, 0.53]) root.add(mesh(new THREE.BoxGeometry(0.06, 0.6, 0.7), wood, [x + dx, 0.34, -2]));
        for (let k = 0; k < 7; k++) root.add(mesh(new THREE.BoxGeometry(0.025, 0.56, 0.025), "#6b4a32", [x - 0.45 + k * 0.15, 0.34, -1.67], { shadow: false }));
        const lid = new THREE.Group(); lid.position.set(x, 0.66, -2.33); lid.add(mesh(new THREE.BoxGeometry(1.14, 0.05, 0.72), "#8f6a43", [0, 0, 0.35])); root.add(lid); lids.push(lid);
      }
      // the carriage
      carriage = new THREE.Group(); root.add(carriage);
      carriage.add(mesh(new THREE.BoxGeometry(2.2, 1.4, 1.4), "#2f4a3a", [0, 1.45, 0]));
      carriage.add(mesh(new THREE.BoxGeometry(2.4, 0.1, 1.55), "#1f2a24", [0, 2.2, 0]));
      carriage.add(mesh(new THREE.BoxGeometry(2.25, 0.08, 1.45), "#e0b54a", [0, 0.8, 0]));
      for (const z of [-0.71, 0.71]) carriage.add(mesh(new THREE.BoxGeometry(0.7, 0.55, 0.03), "#9fc0d0", [0.2, 1.65, z]));
      carriage.add(mesh(new THREE.BoxGeometry(0.4, 0.4, 0.03), "#e0b54a", [-0.55, 1.35, 0.72]));
      for (const [x, rad] of [[-0.85, 0.62], [0.95, 0.46]] as const) for (const z of [-0.78, 0.78]) { const w = mesh(new THREE.CylinderGeometry(rad, rad, 0.08, 20), "#9a2f2a", [x, rad, z], { rot: [Math.PI / 2, 0, 0] }); carriage.add(w); wheels.push(w); }
      carriage.add(mesh(new THREE.BoxGeometry(1.4, 0.08, 0.08), "#6b4a32", [1.9, 0.6, 0]));
      // the dropped bicorne
      hat = new THREE.Group(); root.add(hat);
      hat.add(mesh(new THREE.SphereGeometry(0.3, 28, 12, 0, Math.PI * 2, 0, Math.PI / 2), "#1d1a1c", [0, 0, 0], { scale: [1, 0.55, 0.36] })); hat.add(mesh(new THREE.TorusGeometry(0.3, 0.012, 6, 40, Math.PI), "#e0b54a", [0, 0.005, 0], { scale: [1, 0.55, 1] }));
      hat.add(mesh(new THREE.CircleGeometry(0.05, 16), "#2b4fa0", [0.06, 0.1, 0.1], { shadow: false }));
      hat.position.set(5.0, 0, 4.0); hat.rotation.y = 0.4;
      // the memoir on a writing table (its own little set)
      root.add(mesh(new THREE.BoxGeometry(2.2, 0.08, 1.4), "#6b4a32", [BOOK_X, 0.76, 0]));
      root.add(mesh(new THREE.PlaneGeometry(30, 30), "#8a6e52", [BOOK_X, 0.01, 0], { rot: [-Math.PI / 2, 0, 0], shadow: false }));
      const bt = ctex(1600, 1100, drawMemoir);
      const book = new THREE.Mesh(new THREE.PlaneGeometry(0.64, 0.44), new THREE.MeshBasicMaterial({ map: bt, toneMapped: true })); book.rotation.x = -Math.PI / 2; book.position.set(BOOK_X, 0.805, 0); book.layers.set(3); root.add(book);
      root.add(mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.2, 12), "#2a2a2e", [BOOK_X + 0.45, 0.9, -0.2]));
      root.add(mesh(new THREE.BoxGeometry(0.012, 0.012, 0.42), "#f1ece0", [BOOK_X + 0.42, 0.98, -0.12], { rot: [0.9, 0.2, 0] }));
      // sprites
      for (let i = 0; i < 130; i++) { const s = new Sprite(RS, 0.5); rabbits.push(s); root.add(s.group); }
      nap = new Sprite(HUMAN_H); berthier = new Sprite(HUMAN_H); servant = new Sprite(HUMAN_H); root.add(nap.group, berthier.group, servant.group);
      for (let i = 0; i < 4; i++) { const s = new Sprite(HUMAN_H); guards.push(s); root.add(s.group); }
    },
    update(t, cam) {
      [...rabbits, ...guards, nap, berthier, servant].forEach((s) => s.hide());
      const face = (s: Sprite) => s.face(cam);
      const opened = smooth((t - c.open - 0.1) / 0.5);
      lids.forEach((l, i) => (l.rotation.x = t < c.open ? 0 : -1.9 * smooth((t - c.open - 0.05 * i) / 0.45)));
      carriage.position.set(10, 0, 1); carriage.visible = true; hat.visible = false; wheels.forEach((w) => (w.rotation.y = 0));
      const setR = (s: Sprite, h: number) => { s.card.scale.y = h / RS; s.card.scale.x = (h / RS) * Math.sign(s.card.scale.x || 1); };
      const sideR = (i: number, x: number, z: number, y: number, mood: Mood, leap: number, flip: boolean, chew = 0, res = 1) => { const s = rabbits[i]; s.set(rS(rab[i].fur, mood, leap, blinkAt(t, i + 3), chew, res), x, z, y, flip); setR(s, RS); face(s); };
      const frontR = (i: number, x: number, z: number, y: number, mood: Mood, bounce: number) => { const s = rabbits[i]; s.set(rF(rab[i].fur, mood, bounce, blinkAt(t, i + 3)), x, z, y); setR(s, RF); face(s); };
      const caged = (mood: Mood = "neutral") => CAGES.forEach((x, k) => { for (let j = 0; j < 2; j++) sideR(k * 2 + j, x - 0.22 + j * 0.42, -2.05 + j * 0.12, 0.08, mood, 0, (k + j) % 2 === 1, Math.round(Math.sin(t * 7 + k) * 0.5 + 0.5)); });
      const guardsAt = (expr: Expr) => { face(guards[0].set(front(GUARD(0), "g0", expr, blinkAt(t, 1)), -1.7, 2.2)); face(guards[1].set(front(GUARD(1), "g1", expr, blinkAt(t, 2)), 1.8, 2.0)); };

      if (t < c.nap) {
        face(nap.set(front(NAPOLEON, "nap", "grin", blinkAt(t, 9)), 0, 4)); guardsAt("smile"); face(berthier.set(front(BERTHIER, "ber", "smile", blinkAt(t, 6)), 3.2, 1.0)); caged();
      } else if (t < c.hunt) {
        face(nap.set(front(NAPOLEON, "nap", t < T(4.0) ? "grin" : "laugh", blinkAt(t, 9), 2), 0, 4)); guardsAt("laugh");
      } else if (t < c.memo) {
        const u = t - c.hunt;
        face(nap.set(side(NAPOLEON, "nap", "grin", u * 1.4), 0.9 - 1.9 * u, 3.6, 0, flipFor(cam, -1, 0)));
        face(guards[0].set(side(GUARD(0), "g0", "neutral", u * 1.4 + 0.4), 3.6 - 1.9 * u, 3.0, 0, flipFor(cam, -1, 0)));
      } else if (t < c.many) {
        return;
      } else if (t < c.prob) {
        caged(); face(berthier.set(front(BERTHIER, "ber", "grin", blinkAt(t, 6)), 5.6, -0.6));
      } else if (t < c.farm) {
        caged(); sideR(10, 0.55, -2.0, 0.08, "neutral", 0, false, Math.round(Math.sin(t * 9) * 0.5 + 0.5), 2); rabbits[11].hide();
      } else if (t < c.open) {
        caged("happy");
        face(servant.set(front(SERVANT, "srv", "smile", blinkAt(t, 4)), 0.7, -0.7));
      } else if (t < c.charge) {
        // lids open... and nobody leaves
        const stay = t > T(20.84) - 0.1;
        CAGES.forEach((x, k) => { for (let j = 0; j < 2; j++) { const i = k * 2 + j, up = 0.08 + 0.55 * opened; if (stay) frontR(i, x - 0.22 + j * 0.42, -1.95, up, t > T(20.84) + 0.5 ? "angry" : "neutral", 0); else sideR(i, x - 0.22 + j * 0.42, -2.0, up, "neutral", 0, j === 1); } });
        face(nap.set(front(NAPOLEON, "nap", stay ? "nervous" : "neutral", blinkAt(t, 9)), 2.2, 3.8)); guardsAt(stay ? "nervous" : "neutral");
      } else if (t < c.toward) {
        const u = t - c.charge;
        rab.forEach((h, i) => { const z = -5 - 9 * h.b + 5.5 * u * (0.8 + 0.4 * h.c), x = -5 + 10 * h.a, b = Math.abs(Math.sin((t * 5 + h.d * 6) * Math.PI / 2)); if (z < 5.4) frontR(i, x, z, 0.0, "angry", b); });
      } else if (t < c.emp) {
        face(nap.set(front(NAPOLEON, "nap", "shock", 0, 2), 0, 4));
        rab.slice(0, 40).forEach((h, i) => { const a = h.a * Math.PI * 2, d = 0.45 + 1.8 * h.b, b = Math.abs(Math.sin((t * 6 + h.d * 6) * Math.PI / 2)); const climb = i < 6 ? 0.25 + 0.5 * h.c : 0; frontR(i, Math.cos(a) * d, 4 + 0.6 + Math.abs(Math.sin(a)) * d * 0.6, climb + 0.12 * b, "angry", b); });
      } else if (t < c.lose) {
        const u = t - c.emp, nx = -1.5 + 4.6 * u;
        if (nx < 9.2) face(nap.set(side({ ...NAPOLEON, hat: "hair", hair: "#3a2a20" }, "napr", "shock", u * 2.6), nx, 2.2, 0, flipFor(cam, 1, 0)));
        rab.slice(0, 60).forEach((h, i) => { const x = nx - 1.2 - 7 * h.a, z = 1.2 + 2.4 * h.b, leap = Math.abs(Math.sin(t * 8 + i)); sideR(i, x, z, 0.25 * leap, "angry", leap, flipFor(cam, 1, 0)); });
        face(guards[0].set(side(GUARD(0), "g0", "shock", u * 2.6), nx - 3, 0.6, 0, flipFor(cam, 1, 0)));
      } else {
        const u = t - c.lose;
        carriage.position.set(10 + 4 * u * u, 0, 0); wheels.forEach((w) => (w.rotation.y = -u * u * 6));
        hat.visible = true;
        sideR(0, 5.0, 4.02, 0.12, t > T(28.04) ? "happy" : "neutral", 0, true, Math.round(Math.sin(t * 7) * 0.5 + 0.5), 2);
        rab.slice(1, 14).forEach((h, i) => sideR(i + 1, 3 + 8 * h.a, 1 - 5 * h.b, 0, "happy", 0, h.c > 0.5));
      }
    },
    shot: (t) => shotAt(SHOTS, t, KICKS),
  };
};

export const K3Napoleon: React.FC = () => {
  const story = useMemo(makeStory, []);
  return (
    <AbsoluteFill>
      <ToonCanvas story={story} />
      <Overlay n={3} topic="ORANG TERKENAL" hook={["NAPOLEON PERNAH", "DISERANG KELINCI", c.nap - 0.1]} outro={28.0}
        tags={[
          { a: c.hunt + 0.05, b: c.memo - 0.05, text: "BERBURU KELINCI" },
          { a: c.memo + 0.05, b: c.many - 0.05, text: "MEMOAR JENDERAL THIÉBAULT", bg: "#1C0609", color: "#F5EFE4", size: 46, y: 300 },
          { a: c.prob + 0.05, b: c.farm - 0.05, text: "BUKAN KELINCI LIAR" },
          { a: c.farm + 0.05, b: c.open - 0.05, text: "KELINCI PETERNAKAN" },
          { a: T(20.84), b: c.charge - 0.05, text: "NGGAK KABUR", bg: "#E3262B", color: "#fff" },
          { a: T(21.93), b: c.toward - 0.05, text: "MENYERBU!", bg: "#E3262B", color: "#fff", size: 84 },
          { a: T(28.04), b: 27.95, text: "KALAH SAMA KELINCI", bg: "#E3262B", color: "#fff" },
        ]}
        counts={[{ a: c.many + 0.05, b: c.prob - 0.05, from: 0, to: 3000, label: "KELINCI (KONON)" }]} />
      <Sound vo="vo_k/K3.mp3" music="music_k3.mp3" sfx={[
        [c.nap, "whoosh", 0.35], [c.hunt, "boing", 0.35], [c.memo, "paper", 0.45], [c.many, "whoosh", 0.35], [c.prob, "pop", 0.4], [c.farm, "gulp", 0.4],
        [c.open, "snip", 0.45], [c.open + 0.25, "snip", 0.35], [T(20.84), "tick", 0.45], [c.charge, "thump", 0.6], [c.charge + 0.3, "thump", 0.5], [c.charge + 0.6, "thump", 0.5],
        [c.toward, "boing", 0.5], [c.emp, "whoosh", 0.45], [c.lose, "swell", 0.3], [T(28.04), "ding", 0.35], [28.0, "pop", 0.35],
      ]} />
    </AbsoluteFill>
  );
};

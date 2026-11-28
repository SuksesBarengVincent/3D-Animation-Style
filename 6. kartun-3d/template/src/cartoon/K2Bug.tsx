// K2 · Bug komputer pertama (Harvard Mark II, 9 September 1947). Cartoon 3D story short with narration.
import React, { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill } from "remotion";
import { ToonCanvas, Story, Sprite, Poses, FxCard, shotAt, ShotKey, mesh, ctex, rng, smooth, clamp01 } from "./engine";
import { bodyFront, Outfit, Expr, SKINS, KID, PARENT, Pen } from "./lib/toon";
import { moth, fxSpark, blinkAt } from "./critters";
import { ground, roundTree } from "./props3d";
import { Overlay, Sound, T } from "./overlay";

export const K2_FRAMES = Math.round(35.3 * 30);
const CUT = (mp3: number) => T(mp3) - 0.07;
const c = { big: CUT(3.44), err: CUT(6.16), room: CUT(7.68), relays: CUT(9.2), techs: CUT(10.64), r70: CUT(12.96), found: CUT(14.8), moth: CUT(16.59), real: CUT(17.6), log: CUT(19.04), term: CUT(25.2), hold: CUT(28.0), museum: CUT(31.52) };
const R = 200, M = 400, HUMAN_H = 2.05;

const TECH = (v: number): Outfit => ({ jacket: "#f1eee6", pants: ["#3b3f52", "#4a4038", "#2f3a4a"][v % 3], boots: "#2a2220", hat: "hair", hair: ["#3a2a20", "#7a5a3a", "#1f1a18", "#a07850"][v % 4], skin: SKINS[v % 4], belt: null, moustache: v === 3 ? "#5a4030" : undefined, buttons: "#d9dde0" });
const WOMAN: Outfit = { jacket: "#5b7bb0", pants: "#3b3f52", boots: "#3a2a20", hat: "hair", hair: "#4a3020", dress: "#5b7bb0", skin: SKINS[1] };

const SHOTS: ShotKey[] = [
  { a: 0, b: c.big, from: { pos: [7, 1.8, 12], look: [0, 5.5, -24], fov: 40 }, to: { pos: [4.5, 2.3, 7], look: [0, 5.8, -24], fov: 40 }, ease: smooth },
  { a: c.big, b: c.err, from: { pos: [R, 1.75, 4.6], look: [R, 1.45, -7], fov: 38 }, to: { pos: [R + 0.4, 1.7, 3.0], look: [R, 1.45, -7], fov: 37 } },
  { a: c.err, b: c.room, from: { pos: [R + 1.6, 1.65, -2.5], look: [R + 1.8, 1.55, -5.4], fov: 34 }, to: { pos: [R + 1.62, 1.64, -2.8], look: [R + 1.8, 1.55, -5.4], fov: 33 }, cInf: 11, focus: [R + 1.8, 1.7, -5.3] },
  { a: c.room, b: c.relays, from: { pos: [R + 10, 7.6, 7], look: [R, 0.8, -4], fov: 42 }, to: { pos: [R + 8, 7.0, 5.6], look: [R, 0.8, -4], fov: 42 } },
  { a: c.relays, b: c.techs, from: { pos: [R - 0.35, 1.7, -5.85], look: [R - 0.15, 1.5, -7.0], fov: 32 }, to: { pos: [R + 0.3, 1.62, -5.9], look: [R + 0.25, 1.45, -7.0], fov: 32 }, cInf: 10, focus: [R, 1.5, -6.97] },
  { a: c.techs, b: c.r70, from: { pos: [R - 1.2, 1.72, -1.0], look: [R, 1.45, -6.5], fov: 36 }, to: { pos: [R - 0.9, 1.7, -1.9], look: [R, 1.45, -6.5], fov: 35 } },
  { a: c.r70, b: c.found, from: { pos: [R + 0.25, 1.5, -6.0], look: [R, 1.36, -6.98], fov: 30 }, to: { pos: [R + 0.08, 1.4, -6.55], look: [R, 1.36, -6.98], fov: 29 }, cInf: 12, focus: [R, 1.37, -6.96] },
  { a: c.found, b: c.moth, from: { pos: [R + 0.05, 1.6, -6.75], look: [R - 0.45, 1.5, -4.4], fov: 34 }, to: { pos: [R + 0.03, 1.6, -6.6], look: [R - 0.45, 1.52, -4.4], fov: 33 }, cInf: 10, focus: [R - 0.45, 1.7, -4.4] },
  { a: c.moth, b: c.real, from: { pos: [R + 0.01, 1.385, -6.74], look: [R, 1.37, -6.97], fov: 28 }, to: { pos: [R + 0.005, 1.38, -6.79], look: [R, 1.37, -6.97], fov: 27 }, cInf: 15, focus: [R, 1.37, -6.96] },
  { a: c.real, b: c.log, from: { pos: [R - 0.2, 1.68, -3.75], look: [R - 0.4, 1.62, -5.3], fov: 33 }, to: { pos: [R - 0.25, 1.67, -4.0], look: [R - 0.4, 1.62, -5.3], fov: 32 }, cInf: 11, focus: [R - 0.3, 1.65, -5.0] },
  { a: c.log, b: c.term, from: { pos: [R + 5, 2.0, 2.3], look: [R + 5, 0.79, 2.0], fov: 36 }, to: { pos: [R + 5, 1.62, 2.2], look: [R + 5, 0.79, 2.0], fov: 36 }, sunAz: 40, sunEl: 70 },
  { a: c.term, b: c.hold, from: { pos: [R + 6.0, 1.55, 4.6], look: [R + 7.1, 1.3, 0.3], fov: 38 }, to: { pos: [R + 6.15, 1.55, 4.1], look: [R + 7.1, 1.3, 0.3], fov: 37 }, cInf: 6, focus: [R + 6.7, 1.4, 0.7] },
  { a: c.hold, b: c.museum, from: { pos: [R - 0.35, 1.45, -2.9], look: [R - 0.45, 1.35, -5.4], fov: 36 }, to: { pos: [R - 0.38, 1.45, -3.3], look: [R - 0.45, 1.38, -5.4], fov: 35 }, cInf: 10, focus: [R - 0.45, 1.3, -5.0] },
  { a: c.museum, b: 99, from: { pos: [M, 1.75, 5.0], look: [M, 1.05, -1], fov: 36 }, to: { pos: [M, 1.35, 2.4], look: [M, 1.0, -1], fov: 36 }, ease: smooth, cInf: 6, focus: [M, 1.0, -1] },
];
const KICKS: [number, number][] = [[T(6.16) - 0.03, 0.03], [T(16.59) - 0.03, 0.006]];

// the 9 September 1947 log page; moth (0/1), tape (0/1), the written fraction of the famous line
const LINES: [string, string][] = [["0800", "Antan started"], ["1000", "stopped - antan ✓"], ["1100", "Started Cosine Tape (Sine check)"], ["1525", "Started Mult + Adder Test."], ["1545", "Relay #70 Panel F (moth) in relay."], ["", "First actual case of bug being found."], ["1630", "Antangent started."], ["1700", "closed down."]];
const drawLog = (g: CanvasRenderingContext2D, mothOn: number, tape: number, write: number) => {
  const W = 1600, H = 1100;
  g.fillStyle = "#3a2a22"; g.fillRect(0, 0, W, H);
  for (const x0 of [30, 810]) { g.fillStyle = "#f4ecd8"; g.fillRect(x0, 30, 760, H - 60); g.strokeStyle = "#a9c4dc"; g.lineWidth = 3; for (let y = 140; y < H - 50; y += 74) { g.beginPath(); g.moveTo(x0 + 20, y); g.lineTo(x0 + 740, y); g.stroke(); } g.strokeStyle = "#e09a9a"; g.beginPath(); g.moveTo(x0 + 140, 40); g.lineTo(x0 + 140, H - 40); g.stroke(); }
  g.fillStyle = "rgba(0,0,0,0.25)"; g.fillRect(790, 30, 20, H - 60);
  g.fillStyle = "#26344f"; g.font = "italic 52px 'Segoe Script', 'Comic Sans MS', cursive"; g.fillText("9/9", 60, 110);
  g.font = "40px 'Segoe Script', 'Comic Sans MS', cursive";
  LINES.forEach(([tm, tx], i) => {
    const y = 130 + 74 * (i + 1) - 18, x0 = i < 5 ? 0 : 0; let s = tx;
    if (i === 5) s = tx.slice(0, Math.round(tx.length * write));
    if (i === 5 && write <= 0) return;
    if (i > 5 && write < 1) return;
    g.fillText(tm, 50 + x0, y); g.fillText(s, 180 + x0, y);
  });
  if (mothOn) {
    const p = new Pen(g); p.ol = 5; moth(p, 1190, 430, 70, {});
    if (tape) { g.fillStyle = "rgba(236,226,190,0.72)"; g.save(); g.translate(1190, 430); g.rotate(-0.08); g.fillRect(-230, -40, 460, 80); g.restore(); g.fillStyle = "rgba(236,226,190,0.65)"; g.save(); g.translate(1190, 520); g.rotate(0.05); g.fillRect(-120, -26, 240, 52); g.restore(); }
  }
};

const makeStory = (): Story => {
  const P = new Poses();
  const men: Sprite[] = [], visitors: Sprite[] = [];
  let woman: Sprite, mothS: Sprite, door: THREE.Group, lamps: THREE.Mesh[] = [], spark: FxCard, logTex: THREE.CanvasTexture, logCv: HTMLCanvasElement, logKey = "", held: THREE.Mesh, tweez: THREE.Mesh;
  const front = (o: Outfit, key: string, expr: Expr, blink: number, res = 1) => P.get(`f${key}_${expr}_${blink}_${res}`, (p) => bodyFront(p, o, { mode: "stand", expr, blink: !!blink, seed: key.length + 2 }), res);
  const mothFrame = (flap: number, dazed: boolean) => P.get(`m${flap}_${dazed}`, (p) => { p.ol = 9; moth(p, 300, 500, 125, { flap, dazed }); }, 1);
  const setLog = (m: number, tp: number, w: number) => { const k = `${m}${tp}${Math.round(w * 40)}`; if (k === logKey) return; logKey = k; drawLog(logCv.getContext("2d")!, m, tp, Math.round(w * 40) / 40); logTex.needsUpdate = true; };

  return {
    frames: K2_FRAMES, bg: "#cfe3f2",
    build(root) {
      // ---- exterior: a brick lab building on a lawn ----
      ground(root, "#7fae55", "#5f8f3f");
      const brick = ctex(1024, 512, (g) => {
        g.fillStyle = "#a9543c"; g.fillRect(0, 0, 1024, 512); g.strokeStyle = "#8a4430"; g.lineWidth = 2;
        for (let y = 0; y < 512; y += 12) { g.beginPath(); g.moveTo(0, y); g.lineTo(1024, y); g.stroke(); }
        for (let r = 0; r < 3; r++) for (let k = 0; k < 9; k++) { const x = 40 + k * 110, y = 60 + r * 150; g.fillStyle = "#f1ece0"; g.fillRect(x - 6, y - 6, 62, 102); g.fillStyle = "#5b7d96"; g.fillRect(x, y, 50, 90); g.fillStyle = "#f1ece0"; g.fillRect(x + 23, y, 4, 90); g.fillRect(x, y + 43, 50, 4); }
      });
      root.add(mesh(new THREE.BoxGeometry(34, 11, 12), "#ffffff", [0, 5.5, -30], { map: brick }));
      root.add(mesh(new THREE.BoxGeometry(35, 0.6, 13), "#e9e2d2", [0, 11.2, -30]));
      root.add(mesh(new THREE.BoxGeometry(8, 1.2, 3), "#e9e2d2", [0, 0.6, -22.6]));
      for (let i = 0; i < 4; i++) root.add(mesh(new THREE.CylinderGeometry(0.35, 0.4, 6.5, 14), "#f2ede2", [-2.7 + i * 1.8, 4.4, -23.3]));
      const ped = new THREE.Shape(); ped.moveTo(-4.2, 0); ped.lineTo(0, 1.8); ped.lineTo(4.2, 0); ped.lineTo(-4.2, 0);
      root.add(mesh(new THREE.ExtrudeGeometry(ped, { depth: 1.2, bevelEnabled: false }), "#efe8da", [0, 7.6, -24.2]));
      root.add(mesh(new THREE.BoxGeometry(2.2, 0.08, 40), "#d8ccb2", [0, 0.03, -2], { shadow: false }));
      for (const [x, z, s, sd] of [[-12, -12, 1.2, 1], [12, -10, 1.1, 2], [-16, 6, 1.3, 3], [15, 8, 1.2, 4], [-26, -24, 1.4, 5], [26, -22, 1.3, 6]] as const) roundTree(root, [x, 0, z], s, sd);

      // ---- interior: the Mark II room ----
      const floor = ctex(256, 256, (g) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? "#d8cdb8" : "#8c6e5a"; g.fillRect(i * 64, j * 64, 64, 64); } }, [12, 8]);
      root.add(mesh(new THREE.PlaneGeometry(26, 18), "#ffffff", [R, 0.02, -1], { rot: [-Math.PI / 2, 0, 0], map: floor, shadow: false }));
      root.add(mesh(new THREE.BoxGeometry(26, 4.4, 0.3), "#e6dcc2", [R, 2.2, -8.2]));
      root.add(mesh(new THREE.BoxGeometry(26, 1.2, 0.32), "#6f8a6a", [R, 0.6, -8.18]));
      for (const x of [-12.9, 12.9]) root.add(mesh(new THREE.BoxGeometry(0.3, 4.4, 18), "#e6dcc2", [R + x, 2.2, -1])); root.add(mesh(new THREE.BoxGeometry(26, 4.4, 0.3), "#e6dcc2", [R, 2.2, 7.6])); root.add(mesh(new THREE.BoxGeometry(26, 1.2, 0.32), "#6f8a6a", [R, 0.6, 7.58]));
      for (let k = 0; k < 5; k++) root.add(mesh(new THREE.BoxGeometry(2.2, 0.9, 0.05), "#ffffff", [R - 9 + k * 4.5, 3.4, -8.03], { map: ctex(64, 32, (g) => { g.fillStyle = "#cfe6f5"; g.fillRect(0, 0, 64, 32); g.fillStyle = "#eef6fb"; g.fillRect(31, 0, 2, 32); }) }));
      const panel = ctex(256, 512, (g) => {
        g.fillStyle = "#454b50"; g.fillRect(0, 0, 256, 512); g.fillStyle = "#2b2f33"; g.fillRect(0, 0, 4, 512); g.fillRect(252, 0, 4, 512);
        g.fillStyle = "#e9e3d2"; g.fillRect(70, 18, 116, 30);
        for (let r = 0; r < 14; r++) for (let k = 0; k < 6; k++) { const x = 22 + k * 37, y = 70 + r * 30; g.fillStyle = "#d7ccb0"; g.fillRect(x, y, 26, 20); g.fillStyle = "#1e2124"; g.fillRect(x + 4, y + 6, 18, 4); }
        for (let k = 0; k < 6; k++) { g.fillStyle = k % 2 ? "#f2c14e" : "#7bd389"; g.beginPath(); g.arc(30 + k * 38, 495, 6, 0, 7); g.fill(); }
      });
      const cab = (x: number, z: number, w: number, ry: number) => { const m = mesh(new THREE.BoxGeometry(w, 2.5, 0.8), "#ffffff", [x, 1.25, z], { rot: [0, ry, 0], map: panel.clone() }); (m.material as THREE.MeshLambertMaterial).map!.repeat.set(w / 1.1, 1); root.add(m); };
      panel.wrapS = THREE.RepeatWrapping;
      cab(R - 6.3, -7.4, 11.4, 0); cab(R + 6.3, -7.4, 11.4, 0);
      cab(R - 11.8, -2.6, 8.6, Math.PI / 2); cab(R + 11.8, -2.6, 8.6, -Math.PI / 2);
      // panel F: an inside face full of relays, and a door that swings open
      root.add(mesh(new THREE.BoxGeometry(1.2, 2.5, 0.8), "#3a3f44", [R, 1.25, -7.42]));
      const plate = ctex(128, 48, (g) => { g.fillStyle = "#e9e3d2"; g.fillRect(0, 0, 128, 48); g.fillStyle = "#1c1c1c"; g.font = "bold 34px Arial"; g.fillText("F", 54, 36); });
      root.add(mesh(new THREE.BoxGeometry(0.32, 0.12, 0.02), "#ffffff", [R, 2.36, -7.0], { map: plate, shadow: false }));
      const rr = rng(4);
      for (let row = 0; row < 10; row++) for (let col = 0; col < 7; col++) {
        const x = R - 0.42 + col * 0.14, y = 0.85 + row * 0.13, id = row === 4 && col === 3 ? 70 : 1;
        const body = mesh(new THREE.BoxGeometry(0.1, 0.085, 0.07), id === 70 ? "#e3d6b2" : rr() > 0.5 ? "#d7ccb0" : "#cfc4a6", [x, y, -6.99]);
        root.add(body);
        root.add(mesh(new THREE.BoxGeometry(0.08, 0.012, 0.03), "#b98a4a", [x, y + 0.025, -6.94], { shadow: false }));
        if (id === 70) root.add(mesh(new THREE.PlaneGeometry(0.075, 0.03), "#ffffff", [x, y - 0.06, -6.95], { map: ctex(96, 40, (g) => { g.fillStyle = "#f2ead6"; g.fillRect(0, 0, 96, 40); g.fillStyle = "#b8322b"; g.font = "bold 30px Arial"; g.fillText("#70", 18, 31); }), shadow: false }));
      }
      door = new THREE.Group(); door.position.set(R + 0.6, 0, -7.0); root.add(door);
      door.add(mesh(new THREE.BoxGeometry(1.2, 2.5, 0.05), "#ffffff", [-0.6, 1.25, 0.03], { map: panel }));
      for (let i = 0; i < 9; i++) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(5, 0.5, 0.35) })); l.position.set(R - 2.6 + (i % 5) * 1.3 + Math.floor(i / 5) * 0.6, 2.25 - Math.floor(i / 5) * 0.25, -6.98); l.layers.set(3); root.add(l); lamps.push(l); }
      for (let k = 0; k < 4; k++) { const lp = mesh(new THREE.SphereGeometry(0.45, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), "#3f5f50", [R - 6 + k * 4, 3.9, -2]); root.add(lp); const b = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, 2.9, 2.2) })); b.position.set(R - 6 + k * 4, 3.82, -2); b.layers.set(3); root.add(b); }
      // the desk with the log book and a chalkboard
      root.add(mesh(new THREE.BoxGeometry(2.0, 0.08, 1.1), "#8a6242", [R + 5, 0.76, 2.0]));
      for (const [dx, dz] of [[-0.9, -0.45], [0.9, -0.45], [-0.9, 0.45], [0.9, 0.45]]) root.add(mesh(new THREE.BoxGeometry(0.07, 0.74, 0.07), "#6b4a32", [R + 5 + dx, 0.37, 2.0 + dz]));
      logCv = document.createElement("canvas"); logCv.width = 1600; logCv.height = 1100;
      logTex = new THREE.CanvasTexture(logCv); logTex.colorSpace = THREE.SRGBColorSpace; logTex.anisotropy = 8;
      const book = new THREE.Mesh(new THREE.PlaneGeometry(0.64, 0.44), new THREE.MeshBasicMaterial({ map: logTex, toneMapped: true }));
      book.rotation.x = -Math.PI / 2; book.position.set(R + 5, 0.805, 2.0); book.layers.set(3); root.add(book);
      root.add(mesh(new THREE.BoxGeometry(0.06, 0.06, 0.06), "#c9c2b0", [R + 5.42, 0.83, 1.85]));
      const chalk = ctex(512, 360, (g) => { g.fillStyle = "#2f4a3c"; g.fillRect(0, 0, 512, 360); g.strokeStyle = "#8a6242"; g.lineWidth = 18; g.strokeRect(0, 0, 512, 360); g.fillStyle = "#eef0e6"; g.font = "bold 92px 'Segoe Script', cursive"; g.fillText("BUG", 150, 130); g.font = "40px 'Segoe Script', cursive"; g.fillText("Edison, 1878:", 70, 220); g.fillText("\"bugs\" in machines", 70, 285); });
      root.add(mesh(new THREE.BoxGeometry(1.7, 1.15, 0.06), "#ffffff", [R + 7.5, 1.55, 0.1], { map: chalk, rot: [0, -0.35, 0] }));
      for (const dx of [-0.6, 0.6]) root.add(mesh(new THREE.BoxGeometry(0.06, 2.0, 0.06), "#8a6242", [R + 7.5 + dx * 0.94, 1.0, 0.1 + dx * 0.34]));
      // held log book and the tweezers
      held = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.43), new THREE.MeshBasicMaterial({ map: logTex, toneMapped: true, side: THREE.DoubleSide })); held.layers.set(3); held.renderOrder = 4; root.add(held);
      tweez = mesh(new THREE.BoxGeometry(0.012, 0.16, 0.012), "#c7cbd0", [0, 0, 0], { shadow: false }); root.add(tweez);

      // ---- museum ----
      root.add(mesh(new THREE.PlaneGeometry(14, 10), "#5a3f35", [M, 0.02, 0], { rot: [-Math.PI / 2, 0, 0], shadow: false }));
      root.add(mesh(new THREE.BoxGeometry(14, 5, 0.3), "#2f4458", [M, 2.5, -3]));
      root.add(mesh(new THREE.BoxGeometry(1.3, 1.0, 0.9), "#e8e1d2", [M, 0.5, -1]));
      const book2 = new THREE.Mesh(new THREE.PlaneGeometry(0.78, 0.54), new THREE.MeshBasicMaterial({ map: logTex, toneMapped: true }));
      book2.rotation.x = -Math.PI / 2 + 0.45; book2.position.set(M, 1.08, -1); book2.layers.set(3); root.add(book2);
      for (const [x, z] of [[-0.6, -1.4], [0.6, -1.4], [-0.6, -0.6], [0.6, -0.6]]) root.add(mesh(new THREE.BoxGeometry(0.035, 0.75, 0.035), "#c9a64a", [M + x, 1.38, z]));
      for (const z of [-1.4, -0.6]) root.add(mesh(new THREE.BoxGeometry(1.24, 0.035, 0.035), "#c9a64a", [M, 1.75, z]));
      for (const x of [-0.6, 0.6]) root.add(mesh(new THREE.BoxGeometry(0.035, 0.035, 0.84), "#c9a64a", [M + x, 1.75, -1]));
      const spot = new THREE.Mesh(new THREE.CircleGeometry(0.9, 40), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.2, 1.1, 0.85), transparent: true, opacity: 0.18, depthWrite: false })); spot.position.set(M, 1.7, -2.84); spot.layers.set(3);
      for (const x of [-4.5, 4.5]) root.add(mesh(new THREE.BoxGeometry(1.6, 1.1, 0.06), "#ffffff", [M + x, 2.2, -2.83], { map: ctex(128, 96, (g) => { g.fillStyle = "#e9dfc8"; g.fillRect(0, 0, 128, 96); g.fillStyle = "#7c8a96"; g.fillRect(10, 10, 108, 76); g.fillStyle = "#c9b27a"; g.fillRect(30, 30, 68, 40); }) }));

      for (let i = 0; i < 4; i++) { const s = new Sprite(HUMAN_H); men.push(s); root.add(s.group); }
      woman = new Sprite(HUMAN_H); root.add(woman.group);
      for (let i = 0; i < 2; i++) { const s = new Sprite(HUMAN_H); visitors.push(s); root.add(s.group); }
      mothS = new Sprite(0.11, 0); root.add(mothS.group); mothS.blob.visible = false;
      spark = new FxCard(0.9, 1.8); root.add(spark.mesh);
    },
    update(t, cam) {
      [...men, ...visitors, woman, mothS].forEach((s) => s.hide()); mothS.card.scale.y = 1; spark.hide(); held.visible = false; tweez.visible = false;
      const face = (s: Sprite) => s.face(cam);
      const err = t >= c.err && t < c.room, flick = Math.floor(t * 8) % 2;
      lamps.forEach((l, i) => (l.visible = err ? (flick + i) % 2 === 0 : false));
      door.rotation.y = t < c.techs ? 0 : -1.75 * smooth((t - c.techs - 0.25) / 0.8);
      // log state
      const mothOnPage = t >= c.log + 0.35 ? 1 : 0, tape = t >= c.log + 0.8 ? 1 : 0, write = clamp01((t - T(21.84) + 0.1) / 2.3);
      setLog(t >= c.log ? mothOnPage : 1, t >= c.log ? tape : 1, t >= c.log ? write : 1);
      const crew = (expr: Expr, alt: Expr = expr) => {
        face(men[0].set(front(TECH(0), "t0", expr, blinkAt(t, 0), 2), R - 0.45, -5.4));
        face(men[1].set(front(TECH(1), "t1", alt, blinkAt(t, 1)), R + 1.8, -5.4));
        face(men[2].set(front(TECH(2), "t2", alt, blinkAt(t, 2)), R + 3.6, -4.6));
        face(woman.set(front(WOMAN, "w", alt, blinkAt(t, 5)), R - 2.4, -4.4));
      };
      if (t < c.big) return;
      if (t < c.err) crew("neutral", "smile");
      else if (t < c.room) { crew("shock", "shock"); const k = ((t - c.err) * 6) % 1; spark.show("sp" + Math.round(k * 6), (p) => fxSpark(p, Math.round(k * 6) / 6), R + 1.2, 1.55, -6.85, cam, 1); }
      else if (t < c.relays) crew("nervous", "nervous");
      else if (t < c.techs) return;
      else if (t < c.r70) crew("stern", "nervous");
      else if (t < c.found) return;
      else if (t < c.moth) face(men[0].set(front(TECH(0), "t0", t < T(16.0) - 0.4 ? "nervous" : "shock", blinkAt(t, 0), 2), R - 0.45, -4.4));
      else if (t < c.real) { const flap = Math.round(Math.sin(t * 9) * 2) / 2; face(mothS.set(mothFrame(Math.abs(flap) < 0.5 ? 0 : flap, true), R, -6.94, 1.315)); }
      else if (t < c.log) {
        crew("laugh", "laugh");
        const bob = 0.02 * Math.sin((t - c.real) * 6);
        face(mothS.set(mothFrame(0, true), R - 0.05, -4.9, 1.3 + bob)); mothS.card.scale.set(2.2, 2.2, 1); tweez.visible = true; tweez.position.set(R - 0.05, 1.6 + bob, -4.9);
      } else if (t < c.term) return;
      else if (t < c.hold) face(men[1].set(front(TECH(3), "t3", "smile", blinkAt(t, 3)), R + 6.55, 0.9));
      else if (t < c.museum) {
        crew("grin", "smile");
        held.visible = true; held.position.set(R - 0.45, 1.02, -5.0); held.lookAt(cam.position); held.rotateX(-0.25);
      } else {
        face(visitors[0].set(front(KID, "kid", "smile", blinkAt(t, 7)), M - 0.85, 0.5));
        face(visitors[1].set(front(PARENT, "par", "smile", blinkAt(t, 8)), M + 0.9, 0.7));
      }
    },
    shot: (t) => shotAt(SHOTS, t, KICKS),
  };
};

export const K2Bug: React.FC = () => {
  const story = useMemo(makeStory, []);
  return (
    <AbsoluteFill>
      <ToonCanvas story={story} />
      <Overlay n={2} topic="TEKNOLOGI" hook={["BUG KOMPUTER PERTAMA", "SERANGGA BENERAN", c.big - 0.1]} outro={33.0}
        tags={[
          { a: 0.6, b: c.big - 0.1, text: "HARVARD · 9 SEPTEMBER 1947", bg: "#1C0609", color: "#F5EFE4", size: 44, y: 1420 },
          { a: c.err + 0.05, b: c.room - 0.05, text: "ERROR!", bg: "#E3262B", color: "#fff", size: 84 },
          { a: c.room + 0.05, b: c.relays - 0.05, text: "SEBESAR 1 RUANGAN" },
          { a: c.r70 + 0.05, b: c.found - 0.05, text: "RELAY #70 · PANEL F" },
          { a: c.moth + 0.05, b: c.real - 0.05, text: "SEEKOR NGENGAT", bg: "#E3262B", color: "#fff" },
          { a: T(21.84), b: c.term - 0.1, text: "“First actual case of bug being found.”", bg: "#F5EFE4", color: "#1C0609", size: 40, y: 1500 },
          { a: c.term + 0.05, b: c.hold - 0.05, text: "ISTILAH “BUG”: SEJAK 1870-AN", size: 52 },
          { a: c.hold + 0.05, b: c.museum - 0.05, text: "BUG PERTAMA YANG BISA DIPEGANG", size: 50, bg: "#E3262B", color: "#fff" },
          { a: T(33.84), b: 32.95, text: "SMITHSONIAN · WASHINGTON DC", bg: "#1C0609", color: "#F5EFE4", size: 44, y: 300 },
        ]} />
      <Sound vo="vo_k/K2.mp3" music="music_k2.mp3" sfx={[
        [c.big, "whoosh", 0.4], [c.err, "zap", 0.55], [c.room, "whoosh", 0.35], [c.relays, "tick", 0.4], [c.relays + 0.3, "tick", 0.35], [c.relays + 0.6, "tick", 0.35],
        [c.techs + 0.25, "snip", 0.35], [c.r70, "tick", 0.45], [c.moth, "pop", 0.5], [c.moth + 0.05, "flutter", 0.5], [c.real, "boing", 0.4],
        [c.log + 0.35, "paper", 0.45], [c.log + 0.8, "snip", 0.45], [T(21.84), "paper", 0.3], [c.term, "whoosh", 0.35], [c.hold, "ding", 0.35],
        [c.museum, "swell", 0.3], [T(33.84), "ding", 0.3], [33.0, "pop", 0.35],
      ]} />
    </AbsoluteFill>
  );
};

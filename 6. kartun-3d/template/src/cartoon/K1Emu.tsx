// K1 · Perang Emu (Australia, November 1932). Cartoon 3D story short with narration.
import React, { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill } from "remotion";
import { ToonCanvas, Story, Sprite, Poses, FxCard, shotAt, ShotKey, mesh, ctex, rng, smooth, clamp01 } from "./engine";
import { bodyFront, bodySide, soldier, OFFICER, Outfit, Expr } from "./lib/toon";
import { emu, fxDust, fxFlash, flipFor, blinkAt, quant, Mood } from "./critters";
import { ground, hills, gumTree, fence, truck, lewisGun, windmill, house } from "./props3d";
import { Overlay, Sound, T } from "./overlay";

export const K1_FRAMES = Math.round(32.5 * 30);
const CUT = (mp3: number) => T(mp3) - 0.07;
const c = { enemy: CUT(4.32), herd: CUT(7.04), gov: CUT(9.76), gun: CUT(12.16), fast: CUT(13.6), scat: CUT(17.8), fire: CUT(19.48), res: CUT(22.03), home: CUT(27.23), smug: CUT(29.68), still: CUT(30.48) };

const DIGGER = (v: number): Outfit => soldier(v, { hat: "slouch", jacket: "#8b7b55", pants: "#6e6347", boots: "#3b2b1f", belt: "#5a4a32", buttons: "#c9a64a" });
const MAJOR: Outfit = { ...OFFICER, hat: "slouch", jacket: "#7c6c48", pants: "#6e6347", boots: "#3b2b1f", sash: undefined, sword: false, moustache: "#4a3020", buttons: "#e8c45a" };
const HUMAN_H = 2.05, EMU_H = 1.95;

const SHOTS: ShotKey[] = [
  { a: 0, b: c.enemy, from: { pos: [0.5, 3.4, 1.5], look: [0, 1.9, 12], fov: 38 }, to: { pos: [0.3, 2.1, 4.6], look: [0, 1.6, 12], fov: 36 }, ease: smooth, cInf: 4, focus: [0, 1.5, 12.2] },
  { a: c.enemy, b: c.herd, from: { pos: [0.55, 1.5, 0.9], look: [0.3, 1.45, -3], fov: 34 }, to: { pos: [0.45, 1.52, 0.2], look: [0.3, 1.48, -3], fov: 33 }, cInf: 13, focus: [0.3, 1.5, -3] },
  { a: c.herd, b: c.gov, from: { pos: [7, 4.2, -10], look: [-1, 0.9, -36], fov: 40 }, to: { pos: [6, 3.6, -12], look: [-1, 0.9, -34], fov: 40 } },
  { a: c.gov, b: c.gun, from: { pos: [3, 1.7, 22.5], look: [-9, 1.3, 11.5], fov: 36 }, to: { pos: [2, 1.7, 21.5], look: [-7, 1.3, 11.5], fov: 35 }, cInf: 8, focus: [-8, 1.3, 13] },
  { a: c.gun, b: c.fast, from: { pos: [1.9, 2.2, 7.4], look: [-1.0, 2.25, 11.0], fov: 36 }, to: { pos: [1.6, 2.2, 7.9], look: [-1.0, 2.25, 11.0], fov: 35, roll: 3 }, cInf: 10, focus: [-1.0, 2.4, 11.2] },
  { a: c.fast, b: c.scat, from: { pos: [0, 1.4, 10.4], look: [-0.4, 1.3, -1], fov: 30, roll: -4 }, to: { pos: [0, 1.4, 10.4], look: [-0.4, 1.3, -1], fov: 30, roll: -4 } },
  { a: c.scat, b: c.fire, from: { pos: [0, 14, -9], look: [0, 0, -22], fov: 40 }, to: { pos: [0, 12.5, -10.5], look: [0, 0, -22], fov: 40 } },
  { a: c.fire, b: c.res, from: { pos: [-1.8, 2.7, 13.3], look: [-0.5, 1.25, -8], fov: 34 }, to: { pos: [-1.65, 2.62, 12.8], look: [-0.5, 1.25, -8], fov: 33 } },
  { a: c.res, b: c.home, from: { pos: [0.9, 1.55, 7.0], look: [0, 1.35, 10.4], fov: 36 }, to: { pos: [0.75, 1.55, 7.4], look: [0, 1.38, 10.4], fov: 35 }, cInf: 11, focus: [0, 1.6, 10.4] },
  { a: c.home, b: c.smug, from: { pos: [5.5, 1.15, 17], look: [-4, 1.35, 11], fov: 36 }, to: { pos: [5.0, 1.15, 16.6], look: [-5, 1.35, 11], fov: 35 }, light: "golden", cInf: 5, focus: [0, 1.3, 11.5] },
  { a: c.smug, b: c.still, from: { pos: [0.6, 1.5, 0.6], look: [0.3, 1.46, -3], fov: 33 }, to: { pos: [0.5, 1.5, 0.1], look: [0.3, 1.47, -3], fov: 32 }, light: "golden", cInf: 13, focus: [0.3, 1.5, -3] },
  { a: c.still, b: 99, from: { pos: [0, 2.2, 3.5], look: [0, 1.3, -20], fov: 38 }, to: { pos: [0, 8, 11], look: [0, 0.6, -24], fov: 40 }, light: "golden", ease: smooth },
];
const KICKS: [number, number][] = [[T(5.2) - 0.03, 0.05]];
for (let k = 0; k < 9; k++) KICKS.push([c.fire + 0.08 + k * 0.26, 0.035]);

const makeStory = (): Story => {
  const P = new Poses(), r = rng(19);
  const emus: Sprite[] = [], men: Sprite[] = [], dust: FxCard[] = [];
  const herd = Array.from({ length: 120 }, () => ({ a: r(), b: r(), c: r(), d: r(), seed: Math.floor(r() * 3) }));
  let hero: Sprite, major: Sprite, gunner: Sprite, truckG: THREE.Group, gunTop: THREE.Group, rotor: THREE.Group, flash: FxCard;
  const emuFrame = (o: { phase?: number; run?: number; mood?: Mood; blink?: number; seed?: number; peck?: number }, res = 1) =>
    P.get(`emu${quant((o.phase ?? 0) / (Math.PI * 2), 8)}_${o.run ?? 0}_${o.mood ?? "n"}_${o.blink ?? 0}_${o.seed ?? 1}_${quant(o.peck ?? 0, 4)}_${res}`, (p) => emu(p, o), res);
  const manFront = (o: Outfit, key: string, expr: Expr, blink: number, res = 1) => P.get(`f${key}_${expr}_${blink}_${res}`, (p) => bodyFront(p, o, { mode: "stand", expr, blink: !!blink, seed: key.length + 3 }), res);
  const manSide = (o: Outfit, key: string, expr: Expr, phase: number) => { const ph = quant(phase % 1, 12); return P.get(`s${key}_${expr}_${ph}`, (p) => bodySide(p, o, { mode: "march", phase: ph, expr, stride: 1 })); };

  return {
    frames: K1_FRAMES, bg: "#cfe3f2",
    build(root) {
      ground(root, "#c99a6c", "#8a6040");
      // wheat rows (the field), road, fence
      const wheat = ctex(256, 64, (g) => { g.fillStyle = "#e4b84e"; g.fillRect(0, 0, 256, 64); for (let i = 0; i < 90; i++) { g.strokeStyle = i % 3 ? "#c9963a" : "#f3d27a"; g.lineWidth = 2; const x = (i * 23) % 256; g.beginPath(); g.moveTo(x, 64); g.lineTo(x + 3, 0); g.stroke(); } }, [70, 1]);
      for (let z = -60; z <= 4; z += 1.7) root.add(mesh(new THREE.BoxGeometry(110, 0.78, 0.95), "#ffffff", [0, 0.39, z], { map: wheat }));
      const road = ctex(256, 256, (g) => { g.fillStyle = "#b9693f"; g.fillRect(0, 0, 256, 256); g.fillStyle = "#9c5532"; g.fillRect(0, 70, 256, 18); g.fillRect(0, 168, 256, 18); }, [40, 1]);
      root.add(mesh(new THREE.PlaneGeometry(400, 6), "#ffffff", [0, 0.015, 11], { rot: [-Math.PI / 2, 0, 0], map: road, shadow: false }));
      fence(root, -61.5, 61.5, 6.6);
      for (const [x, z, s, sd] of [[-34, -68, 1.2, 1], [30, -40, 1, 2], [-26, 22, 1.1, 3], [36, 24, 1.3, 4], [-48, -10, 1, 5], [10, 34, 1.2, 6], [-12, -95, 1.4, 7], [55, -80, 1.3, 8]] as const) gumTree(root, [x, 0, z], s, sd);
      house(root, [-20, 0, -78], "#e9dcc2", "#a4aab0", 9, 6, 3.2, 0.2);
      root.add(mesh(new THREE.CylinderGeometry(1.4, 1.4, 2.6, 18), "#b4b9be", [-12.5, 1.3, -76]));
      rotor = windmill(root, [18, 0, -66]);
      hills(root, ["#b39a68", "#a3a46c", "#c2a272"]);
      truckG = truck(); root.add(truckG);
      const lg = lewisGun(); lg.g.position.set(-1.0, 1.06, 0); truckG.add(lg.g); gunTop = lg.top;
      for (let i = 0; i < 70; i++) { const s = new Sprite(EMU_H); emus.push(s); root.add(s.group); }
      hero = new Sprite(EMU_H); root.add(hero.group);
      for (let i = 0; i < 7; i++) { const s = new Sprite(HUMAN_H); men.push(s); root.add(s.group); }
      major = new Sprite(HUMAN_H); gunner = new Sprite(HUMAN_H); root.add(major.group, gunner.group);
      for (let i = 0; i < 8; i++) { const d = new FxCard(2.6); dust.push(d); root.add(d.mesh); }
      flash = new FxCard(1.1, 1.6); root.add(flash.mesh);
    },
    update(t, cam) {
      [...emus, ...men, hero, major, gunner].forEach((s) => s.hide()); dust.forEach((d) => d.hide()); flash.hide();
      truckG.visible = true; gunTop.rotation.set(0, 0, 0); rotor.rotation.z = t * 1.4;
      const face = (s: Sprite) => s.face(cam);
      const runEmu = (s: Sprite, i: number, x: number, z: number, vx: number, vz: number, sp = 1) =>
        face(s.set(emuFrame({ phase: t * 9 * sp + i * 1.7, run: 1, seed: herd[i].seed }), x, z, 0, flipFor(cam, vx, vz)));
      truckG.position.set(0, 0, 10.5); truckG.rotation.y = 0;

      if (t < c.enemy) {
        // the army lined up on the road, facing the field; the major in front
        for (let i = 0; i < 6; i++) face(men[i].set(manFront(DIGGER(i), "d" + i, "stern", blinkAt(t, i)), -3.6 + i * 1.45, 12.4));
        face(major.set(manFront(MAJOR, "maj", "stern", blinkAt(t, 9)), 0.4, 9.6));
        truckG.position.set(-1, 0, 14.6);
      } else if (t < c.herd) {
        // one emu pops out of the wheat
        const k = smooth((t - (T(5.2) - 0.32)) / 0.28), y = -1.35 * (1 - k) + 0.05 * Math.sin(Math.PI * clamp01((t - T(5.2)) / 0.25));
        face(hero.set(emuFrame({ mood: k < 1 ? "shock" : "neutral", blink: blinkAt(t, 3), seed: 1 }, 2), 0, -3, y));
        for (const [i, x, z] of [[1, -3.2, -9.8], [2, 2.6, -13.2]] as const) face(emus[i].set(emuFrame({ seed: i, blink: blinkAt(t, i), peck: 0.5 + 0.5 * Math.sin(t * 3 + i) }), x, z));
      } else if (t < c.gov) {
        const u = t - c.herd;
        herd.slice(0, 70).forEach((h, i) => runEmu(emus[i], i, -22 + 44 * h.a + 2 * Math.sin(u * 2 + i), -50 - 25 * h.b + 9.5 * u * (0.85 + 0.3 * h.c), 0, 1));
      } else if (t < c.gun) {
        const u = t - c.gov, tx = -13 + 1.6 * u;
        truckG.position.set(tx, 0, 10.3);
        for (let i = 0; i < 6; i++) face(men[i].set(manSide(DIGGER(i), "d" + i, i % 2 ? "stern" : "neutral", (u * 1.6) / 1.6 + i * 0.37), tx + 3.2 - (i % 3) * 1.5, 12.7 + Math.floor(i / 3) * 0.9, 0, flipFor(cam, 1, 0)));
        face(major.set(manSide(MAJOR, "maj", "stern", u + 0.5), tx + 4.9, 12.2, 0, flipFor(cam, 1, 0)));
      } else if (t < c.fast) {
        face(gunner.set(manFront(DIGGER(2), "d2", "grin", blinkAt(t, 2), 2), -0.95, 11.2, 1.06));
        face(major.set(manFront(MAJOR, "maj", "stern", blinkAt(t, 9)), 1.6, 9.3));
        gunTop.rotation.y = 0.12 * Math.sin((t - c.gun) * 3);
      } else if (t < c.scat) {
        // tracking along the rows: the emus outrun everything
        const u = t - c.fast, xc = 13 * u;
        for (let i = 0; i < 12; i++) runEmu(emus[i], i, xc - 7 + i * 1.25 + 0.8 * Math.sin(u * 3 + i), 0.4 - 3.2 * herd[i].b, 1, 0, 1.4);
      } else if (t < c.fire) {
        const u = t - c.scat;
        herd.slice(0, 50).forEach((h, i) => { const a = h.a * Math.PI * 2, d = 1 + 2.2 * h.b + 6 * u * (0.7 + 0.5 * h.c); runEmu(emus[i], i, Math.cos(a) * d, -22 + Math.sin(a) * d, Math.cos(a), Math.sin(a), 1.2); });
      } else if (t < c.res) {
        const u = t - c.fire;
        gunTop.rotation.y = 0.25 * Math.sin(u * 2.3); gunTop.rotation.x = 0.03 * Math.sin(u * 40);
        herd.slice(0, 26).forEach((h, i) => {
          const z = -3 - 16 * h.b, x0 = -12 + 24 * h.a, vx = (h.c > 0.5 ? 1 : -1) * (5 + 5 * h.d), x = ((x0 + vx * u + 60) % 28) - 14;
          runEmu(emus[i], i, x, z + 1.5 * Math.sin(u * 3 + i), vx, 0);
        });
        const frame = Math.round(u * 30);
        const ry = gunTop.rotation.y;
        if (frame % 3 !== 2) flash.show("fl" + (frame % 2), (p) => fxFlash(p, frame % 2), -1.0 - 1.3 * Math.sin(ry), 1.84 - 0.52, 10.5 - 1.3 * Math.cos(ry), cam, 1);
        dust.forEach((d, i) => { const per = 0.55, ph = ((u + i * 0.17) % per) / per, n = Math.floor((u + i * 0.17) / per) + i * 7; const rr = rng(n * 13 + 5); rr(); d.show(`du${quant(ph, 8)}_${i % 3}`, (p) => fxDust(p, quant(ph, 8), i % 3), -10 + 20 * rr(), 0, -3 - 15 * rr(), cam, 1); });
      } else if (t < c.home) {
        const expr: Expr = t < T(23.36) - 0.05 ? "nervous" : t < T(25.04) - 0.05 ? "shock" : "pained";
        face(major.set(manFront(MAJOR, "maj", expr, blinkAt(t, 9), 2), 0, 10.4));
        truckG.position.set(-6, 0, 15);
        if (t > T(25.04)) { const u = t - T(25.04); face(emus[0].set(emuFrame({ phase: u * 6, run: 0.35, seed: 2, blink: blinkAt(t, 4) }), 7 - 2.2 * u, 13.6, 0, flipFor(cam, -1, 0))); }
      } else if (t < c.smug) {
        // a month later: the soldiers trudge home at sunset
        const u = t - c.home;
        truckG.position.set(-7 - 1.3 * u, 0, 10.3); truckG.rotation.y = Math.PI;
        for (let i = 0; i < 6; i++) face(men[i].set(manSide(DIGGER(i), "d" + i, "pained", u + i * 0.29), -1.5 + (i % 3) * 1.6 - 1.3 * u, 11.6 + Math.floor(i / 3) * 0.9, 0, flipFor(cam, -1, 0)));
        face(major.set(manSide(MAJOR, "maj", "pained", u + 0.2), -3.3 - 1.3 * u, 11.2, 0, flipFor(cam, -1, 0)));
        face(hero.set(emuFrame({ mood: "smug", blink: blinkAt(t, 5), seed: 1 }), 1.6, 13.4, 0, true));
      } else if (t < c.still) {
        face(hero.set(emuFrame({ mood: "smug", blink: blinkAt(t + 0.4, 3), seed: 1 }, 2), 0, -3, 0));
      } else {
        truckG.visible = false;
        herd.slice(0, 44).forEach((h, i) => {
          const x = -22 + 44 * h.a, z = -4 - 34 * h.b, peck = h.c > 0.6 ? 0.5 + 0.5 * Math.sin(t * 4 + i) : 0;
          face(emus[i].set(emuFrame({ seed: h.seed, mood: h.d > 0.5 ? "smug" : "neutral", blink: blinkAt(t, i), peck }), x, z, 0, h.d > 0.5));
        });
      }
    },
    shot: (t) => {
      const s = shotAt(SHOTS, t, KICKS);
      if (t >= c.fast && t < c.scat) { const xc = 13 * (t - c.fast); s.pos[0] += xc; s.look[0] += xc; if (s.focus) s.focus = [s.focus[0] + xc, s.focus[1], s.focus[2]]; }
      return s;
    },
  };
};

export const K1Emu: React.FC = () => {
  const story = useMemo(makeStory, []);
  return (
    <AbsoluteFill>
      <ToonCanvas story={story} />
      <Overlay n={1} topic="SEJARAH" hook={["AUSTRALIA PERNAH", "KALAH SAMA EMU", c.enemy - 0.1]} outro={30.1}
        tags={[
          { a: c.herd + 0.05, b: c.gov - 0.05, text: "20.000 EMU" },
          { a: c.gun + 0.05, b: c.fast - 0.05, text: "2 SENAPAN MESIN" },
          { a: T(15.44), b: c.scat - 0.05, text: "50 KM/JAM", bg: "#E3262B", color: "#fff" },
          { a: T(23.36), b: T(25.04) - 0.1, text: "± 1.000 EMU" },
          { a: T(25.04), b: c.home - 0.05, text: "10 PELURU = 1 EMU", bg: "#E3262B", color: "#fff" },
          { a: c.home + 0.05, b: c.smug - 0.1, text: "DESEMBER 1932", bg: "#1C0609", color: "#F5EFE4", size: 48, y: 300 },
          { a: T(30.48), b: 30.05, text: "PEMENANG: EMU", bg: "#E3262B", color: "#fff" },
        ]}
        counts={[{ a: c.fire + 0.05, b: c.res - 0.05, from: 0, to: 9860, label: "PELURU DITEMBAKKAN" }]} />
      <Sound vo="vo_k/K1.mp3" music="music_k1.mp3" sfx={[
        [T(5.2) - 0.1, "pop", 0.5], [T(5.2), "squawk", 0.45], [c.herd, "whoosh", 0.5], [c.gov, "stamp", 0.35], [c.gun, "stamp", 0.5],
        [c.fast, "whoosh", 0.55], [c.scat, "whoosh", 0.45], [c.fire, "rattle", 0.55], [c.fire + 1.25, "rattle", 0.5],
        [T(23.36), "boing", 0.45], [T(25.04), "ding", 0.35], [c.home, "swell", 0.35], [c.smug, "squawk", 0.4], [T(30.48), "pop", 0.4], [30.1, "pop", 0.35],
      ]} />
    </AbsoluteFill>
  );
};

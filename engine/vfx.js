import * as THREE from 'three';

function hash(n) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

/**
 * Deterministic Frame-Driven 3D VFX Manager (Safe for Scrubbing, Contact Sheet & MP4 Export).
 * All meshes are tagged userData.hideInNd = true so ink/SSAO passes keep VFX glowing and soft.
 */
export class VfxSystem {
  constructor(scene) {
    this.root = new THREE.Group();
    scene.add(this.root);
    this.effects = [];
  }

  /**
   * One-shot burst triggered at startFrame: 'explosion' | 'debris' | 'sparks' | 'smoke'
   */
  addBurst(type, startFrame, origin = [0, 1, 0], { duration = 36, count = 24, scale = 1, color = null } = {}) {
    const group = new THREE.Group();
    group.position.set(origin[0], origin[1], origin[2]);
    this.root.add(group);

    const items = [];
    const defColor = color || (
      type === 'explosion' ? '#ff9f1c' :
      type === 'sparks' ? '#ffe047' :
      type === 'debris' ? '#8b5e3c' : '#e2e8f0'
    );

    const geo = type === 'sparks'
      ? new THREE.BoxGeometry(0.04, 0.24, 0.04)
      : type === 'debris'
        ? new THREE.DodecahedronGeometry(0.09 * scale, 0)
        : new THREE.IcosahedronGeometry(0.18 * scale, 1);

    for (let i = 0; i < count; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: type === 'explosion' && i % 3 === 0 ? '#ff3b30' : defColor,
        transparent: true,
        opacity: 1,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.userData.hideInNd = true;
      group.add(mesh);

      const ang = hash(i * 11 + startFrame) * Math.PI * 2;
      const elev = (hash(i * 17 + startFrame) - 0.15) * Math.PI * 0.7;
      const spd = (0.04 + hash(i * 23 + startFrame) * 0.12) * scale;
      items.push({
        mesh, mat,
        vx: Math.cos(ang) * Math.cos(elev) * spd,
        vy: Math.abs(Math.sin(elev)) * spd + (type === 'smoke' ? 0.03 : 0.06) * scale,
        vz: Math.sin(ang) * Math.cos(elev) * spd,
        rotSpd: (hash(i * 31) - 0.5) * 0.35,
        size: (0.6 + hash(i * 41) * 0.9) * scale,
      });
    }

    this.effects.push({ kind: 'burst', type, startFrame, duration, group, items });
    return group;
  }

  /**
   * Continuous ambient loop: 'rain' | 'cash' | 'dust' | 'smokeStream'
   */
  addLoop(type, origin = [0, 0, 0], { count = 40, spread = [8, 6, 6], color = null, activeRange = null } = {}) {
    const group = new THREE.Group();
    group.position.set(origin[0], origin[1], origin[2]);
    this.root.add(group);

    const geo = type === 'rain'
      ? new THREE.BoxGeometry(0.018, 0.48, 0.018)
      : type === 'cash'
        ? new THREE.BoxGeometry(0.24, 0.01, 0.12)
        : new THREE.SphereGeometry(type === 'dust' ? 0.035 : 0.16, 8, 6);

    const defColor = color || (
      type === 'rain' ? '#93c5fd' :
      type === 'cash' ? '#4ade80' :
      type === 'dust' ? '#fef08a' : '#cbd5e1'
    );

    const mat = new THREE.MeshBasicMaterial({
      color: defColor,
      transparent: true,
      opacity: type === 'rain' ? 0.55 : type === 'dust' ? 0.72 : 0.9,
      depthWrite: false,
    });

    const items = [];
    for (let i = 0; i < count; i++) {
      const m = new THREE.Mesh(geo, mat);
      m.userData.hideInNd = true;
      group.add(m);
      items.push({
        mesh: m,
        sx: (hash(i * 7 + 1) - 0.5) * spread[0],
        sy: hash(i * 13 + 2) * spread[1],
        sz: (hash(i * 19 + 3) - 0.5) * spread[2],
        spd: 0.04 + hash(i * 29 + 4) * 0.14,
        phase: hash(i * 37 + 5) * Math.PI * 2,
      });
    }

    this.effects.push({ kind: 'loop', type, group, items, spread, activeRange });
    return group;
  }

  /**
   * Volumetric-style Light Shaft / God Ray cone (great for windows, spotlights, UFO beams).
   */
  addGodRay(origin = [0, 3, 0], { radiusTop = 0.25, radiusBot = 1.6, height = 4.2, color = '#fff0b3', opacity = 0.22, rotZ = -0.35, activeRange = null } = {}) {
    const geo = new THREE.CylinderGeometry(radiusTop, radiusBot, height, 18, 1, true);
    const mat = new THREE.MeshBasicMaterial({
      color, transparent: true, opacity, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(origin[0], origin[1], origin[2]);
    mesh.rotation.z = rotZ;
    mesh.userData.hideInNd = true;
    this.root.add(mesh);
    this.effects.push({ kind: 'ray', mesh, mat, baseOpacity: opacity, activeRange });
    return mesh;
  }

  update(frame) {
    for (const fx of this.effects) {
      if (fx.kind === 'burst') {
        const age = frame - fx.startFrame;
        const alive = age >= 0 && age <= fx.duration;
        fx.group.visible = alive;
        if (!alive) continue;

        const u = age / fx.duration;
        const grav = fx.type === 'smoke' ? -0.0008 : 0.0045;
        for (const it of fx.items) {
          it.mesh.position.set(
            it.vx * age,
            Math.max(-0.9, it.vy * age - 0.5 * grav * age * age),
            it.vz * age
          );
          it.mesh.rotation.set(age * it.rotSpd, age * it.rotSpd * 0.7, 0);
          const sc = fx.type === 'smoke' ? it.size * (0.6 + u * 1.8) : it.size * (1 - u * 0.65);
          it.mesh.scale.setScalar(Math.max(0.01, sc));
          it.mat.opacity = Math.max(0, 1 - u * u);
        }
      } else if (fx.kind === 'loop') {
        const vis = !fx.activeRange || (frame >= fx.activeRange[0] && frame <= fx.activeRange[1]);
        fx.group.visible = vis;
        if (!vis) continue;

        const [sw, sh] = fx.spread;
        for (const it of fx.items) {
          if (fx.type === 'rain') {
            const y = (((it.sy - frame * (0.28 + it.spd)) % sh) + sh) % sh;
            it.mesh.position.set(it.sx - (sh - y) * 0.14, y, it.sz);
            it.mesh.rotation.z = -0.15;
          } else if (fx.type === 'cash') {
            const y = (((it.sy - frame * (0.04 + it.spd * 0.25)) % sh) + sh) % sh;
            it.mesh.position.set(it.sx + Math.sin(frame * 0.08 + it.phase) * 0.55, y, it.sz);
            it.mesh.rotation.set(frame * 0.09 + it.phase, frame * 0.07, Math.sin(frame * 0.1) * 0.6);
          } else if (fx.type === 'smokeStream') {
            const y = (((it.sy + frame * (0.04 + it.spd * 0.3)) % sh) + sh) % sh;
            const u = y / sh;
            it.mesh.position.set(it.sx * (0.3 + u) + Math.sin(frame * 0.05 + it.phase) * 0.25, y, it.sz * (0.3 + u));
            it.mesh.scale.setScalar(0.4 + u * 1.4);
          } else {
            // Floating atmospheric dust motes
            it.mesh.position.set(
              it.sx + Math.sin(frame * 0.025 + it.phase) * 0.35,
              it.sy + Math.cos(frame * 0.02 + it.phase) * 0.25,
              it.sz
            );
          }
        }
      } else if (fx.kind === 'ray') {
        const vis = !fx.activeRange || (frame >= fx.activeRange[0] && frame <= fx.activeRange[1]);
        fx.mesh.visible = vis;
        if (vis) fx.mat.opacity = fx.baseOpacity * (0.85 + 0.15 * Math.sin(frame * 0.06));
      }
    }
  }
}

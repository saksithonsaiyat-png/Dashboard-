import * as THREE from 'three';

/**
 * V8 Stylized PBR Material — rich light/shadow response on curved surfaces.
 */
export function toonMat(color, map = null, extra = {}) {
  const cleanExtra = { ...extra };
  delete cleanExtra.gradientMap;
  const opts = {
    color,
    roughness: 0.84,
    metalness: 0.04,
    ...cleanExtra,
  };
  if (map) opts.map = map;
  return new THREE.MeshStandardMaterial(opts);
}

/**
 * Rich 3-Stop Atmospheric Sky Dome with Visible Glowing Sun Disc & Warm Corona.
 * Designed for ACES Filmic grading so the sky stays deep vivid blue (never washes out white).
 */
export function createSkyDome(
  scene,
  {
    top = '#0b3b9e',
    mid = '#1d6ed6',
    horizon = '#74bbf0',
    sunColor = '#ffe28a',
    sunDir = [0.36, 0.28, -0.89],
    sunSize = 1.0,
  } = {}
) {
  const uniforms = {
    uTop: { value: new THREE.Color(top) },
    uMid: { value: new THREE.Color(mid) },
    uHor: { value: new THREE.Color(horizon) },
    uSunCol: { value: new THREE.Color(sunColor) },
    uSunDir: { value: new THREE.Vector3(sunDir[0], sunDir[1], sunDir[2]).normalize() },
    uSunSize: { value: sunSize },
  };

  const mesh = new THREE.Mesh(
    new THREE.SphereGeometry(130, 32, 20),
    new THREE.ShaderMaterial({
      uniforms,
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
      vertexShader: /* glsl */ `
        varying vec3 vDir;
        void main() {
          vDir = normalize(position);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform vec3 uTop, uMid, uHor, uSunCol, uSunDir;
        uniform float uSunSize;
        varying vec3 vDir;
        void main() {
          vec3 d = normalize(vDir);
          // Remap vertical elevation so level cameras show rich mid-to-deep sky blue!
          float h = clamp(d.y * 2.35, 0.0, 1.0);
          vec3 col = mix(uHor, uMid, smoothstep(0.0, 0.36, h));
          col = mix(col, uTop, smoothstep(0.28, 0.95, h));

          // Subtle warm atmospheric scatter around sun direction
          float sDot = max(0.0, dot(d, normalize(uSunDir)));
          if (uSunSize > 0.01) {
            // Wide soft warm halo
            col += uSunCol * 0.24 * pow(sDot, 6.0) * min(uSunSize, 1.4);
            // Tight bright corona
            col += uSunCol * 0.55 * pow(sDot, 36.0) * min(uSunSize, 1.4);
            // Crisp visible Sun Disc
            float disc = smoothstep(1.0 - uSunSize * 0.0045, 1.0 - uSunSize * 0.0014, sDot);
            col = mix(col, uSunCol * 1.45, disc);
          }

          // Darken slightly below horizon
          col = mix(col * 0.65, col, smoothstep(-0.15, 0.02, d.y));
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    })
  );
  mesh.userData.isSky = true;
  scene.add(mesh);
  return { mesh, uniforms };
}

/**
 * Stylized 3D Volumetric-Look Clouds (fog-immune with warm lit tops & cool shadowed undersides)
 * Positioned cleanly inside 9:16 framing so clouds are always vivid and unmistakable.
 */
export function createCloudCluster(parent, count = 14, spreadX = 36, y = 8.5, z = -34) {
  const group = new THREE.Group();
  const uniforms = {
    uSunDir: { value: new THREE.Vector3(0.36, 0.28, -0.89).normalize() },
    uTopColor: { value: new THREE.Color('#fffdf6') },
    uBotColor: { value: new THREE.Color('#6f9ed4') },
  };

  const mat = new THREE.ShaderMaterial({
    uniforms,
    fog: false,
    vertexShader: /* glsl */ `
      varying vec3 vWorldNormal;
      void main() {
        vWorldNormal = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uSunDir, uTopColor, uBotColor;
      varying vec3 vWorldNormal;
      void main() {
        vec3 n = normalize(vWorldNormal);
        float up = n.y * 0.5 + 0.5;
        float sunLit = max(0.0, dot(n, normalize(uSunDir)));
        float shade = clamp(up * 0.68 + sunLit * 0.42, 0.0, 1.0);
        vec3 col = mix(uBotColor, uTopColor, smoothstep(0.18, 0.82, shade));
        // Subtle sunlit silver lining on edges facing sun
        col += uTopColor * 0.16 * pow(sunLit, 3.0);
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });

  const clouds = [];
  for (let i = 0; i < count; i++) {
    const cg = new THREE.Group();
    const parts = [
      [0, 0.1, 0, 1.65],
      [-1.45, -0.22, 0.15, 1.18],
      [1.52, -0.18, -0.12, 1.25],
      [-0.55, 0.72, 0.12, 1.08],
      [0.65, 0.62, -0.08, 1.12],
      [2.35, -0.35, 0.05, 0.85],
    ];
    for (const [px, py, pz, r] of parts) {
      const m = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), mat);
      m.position.set(px, py, pz);
      m.scale.set(1.28, 0.72, 0.86);
      m.userData.isCloud = true;
      cg.add(m);
    }

    const baseX = ((i / count) - 0.5) * spreadX * 2;
    const cy = y + (i % 3) * 2.2 - 1.2;
    const cz = z - (i % 4) * 5.8;
    cg.position.set(baseX, cy, cz);
    cg.scale.setScalar(1.05 + (i % 3) * 0.35);
    group.add(cg);
    clouds.push({ cg, baseX, speed: 0.012 + (i % 3) * 0.005 });
  }

  parent.add(group);
  return {
    group,
    uniforms,
    update(f, anchorX = 0) {
      group.position.x = anchorX;
      const span = spreadX * 2;
      for (const c of clouds) {
        c.cg.position.x = ((((c.baseX + f * c.speed) + spreadX) % span) + span) % span - spreadX;
      }
    },
  };
}

/**
 * Multi-puff stylized 3D tree with rich shadow depth.
 */
export function createStylizedTree(parent, x, z, { scale = 1, leafColor = '#3f8a3c', trunkColor = '#6b4428' } = {}) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.scale.setScalar(scale);

  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.24, 1.9, 8), toonMat(trunkColor));
  trunk.position.y = 0.95; trunk.castShadow = true; trunk.receiveShadow = true;
  g.add(trunk);

  const lMat = toonMat(leafColor);
  const puffs = [[0, 2.55, 0, 1.05], [-0.68, 2.05, 0.25, 0.78], [0.72, 2.12, -0.18, 0.82], [0.1, 2.15, 0.65, 0.72]];
  for (const [px, py, pz, r] of puffs) {
    const p = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), lMat);
    p.position.set(px, py, pz);
    p.castShadow = true; p.receiveShadow = true;
    g.add(p);
  }
  parent.add(g);
  return g;
}

/**
 * Animated Stylized 3D Water Surface.
 */
export function createWaterSurface(parent, w = 24, d = 24, y = 0.05, { deepColor = '#1e78b8', foamColor = '#b8e8ff' } = {}) {
  const uniforms = {
    uTime: { value: 0 },
    uDeep: { value: new THREE.Color(deepColor) },
    uFoam: { value: new THREE.Color(foamColor) },
  };
  const mat = new THREE.ShaderMaterial({
    uniforms, transparent: true,
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `
      uniform float uTime; uniform vec3 uDeep, uFoam; varying vec2 vUv;
      void main(){
        float w1 = sin(vUv.x * 26.0 + uTime * 2.2 + sin(vUv.y * 14.0) * 1.5);
        float w2 = cos(vUv.y * 22.0 - uTime * 1.6);
        float glint = smoothstep(0.62, 0.92, (w1 + w2) * 0.5);
        vec3 col = mix(uDeep, uFoam, glint * 0.45);
        gl_FragColor = vec4(col, 0.88);
      }
    `,
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = y;
  mesh.userData.hideInNd = true;
  parent.add(mesh);
  return { mesh, update(t) { uniforms.uTime.value = t; } };
}

export function createCrossSectionBox(parent, x, y, z, { width = 5.4, depth = 3.2, soilHeight = 1.6, topColor = '#5da649', soilColor = '#7c5134' } = {}) {
  const g = new THREE.Group();
  g.position.set(x, y, z);

  const soil = new THREE.Mesh(new THREE.BoxGeometry(width, soilHeight, depth), toonMat(soilColor));
  soil.position.y = soilHeight * 0.5;
  soil.castShadow = true; soil.receiveShadow = true;
  g.add(soil);

  const turf = new THREE.Mesh(new THREE.BoxGeometry(width + 0.08, 0.22, depth + 0.08), toonMat(topColor));
  turf.position.y = soilHeight + 0.11;
  turf.castShadow = true; turf.receiveShadow = true;
  g.add(turf);

  parent.add(g);
  return g;
}

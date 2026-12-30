import { PALETTE, CLUSTERS, PLAZA_CONFIG, ISLANDS, BRIDGES } from '../data/world.js';

const _tmpVec = new THREE.Vector3();

let _deps = {
  DB: null,
  App: null,
  AudioFX: null,
  escapeHtml: (s) => String(s ?? '')
};

export const World3D = {
  scene: null,
  camera: null,
  renderer: null,
  controls: null,
  raycaster: new THREE.Raycaster(),
  mouse: new THREE.Vector2(),
  oceanMat: null,
  islandGroups: {},
  pickTargets: [],
  labels: [],
  clouds: [],
  particles: null,
  hoveredId: null,
  selectedId: null,
  camTargetPos: new THREE.Vector3(0, 44, 58),
  camTargetLook: new THREE.Vector3(0, 0, 1),
  transitioning: false,
  clock: new THREE.Clock(),
  active: true,

  _art: {
    timeUniform: { value: 0 },
    dimUniform: { value: 1 },
    sway: [],
    boats: [],
    receptorBoat: null,
    gulls: [],
    cache: {},
    glowMat: null,
    beam: null,
    sun: null,
    hemi: null,
    amb: null,
    todBtn: null,
    todPresets: [
      { icon: '☀️ 白天', sky: ['#59b4ee', '#e6fbf3'], fog: 0xcdeee8, sun: 0xfff0cc, si: 0.85, hi: 0.55, sea: [0x7eead2, 0x2fb9c0, 0x1b76a6], spec: 0xf0fffb, n: 0 },
      { icon: '🌇 黃昏', sky: ['#6869bd', '#ffbd85'], fog: 0xf0c0a6, sun: 0xff9d55, si: 1.0, hi: 0.4, sea: [0xf0b595, 0x5c98b3, 0x344f87], spec: 0xffdfae, n: 0.5 },
      { icon: '🌙 夜晚', sky: ['#0a123a', '#2b5673'], fog: 0x234863, sun: 0x93b2ff, si: 0.38, hi: 0.26, sea: [0x2b8795, 0x1a5577, 0x0c264a], spec: 0x9fdcff, n: 1 }
    ]
  },

  init(deps) {
    if (deps) _deps = Object.assign(_deps, deps);
    const { DB } = _deps;

    const wrap = document.getElementById('canvas-wrap');
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0xD7F2E9);
    this.scene.fog = new THREE.FogExp2(0xC8EAE3, 0.0062);

    this.camera = new THREE.PerspectiveCamera(40, window.innerWidth / window.innerHeight, 0.5, 300);
    this.camera.position.copy(this.camTargetPos);

    const q = DB.data.settings.quality;
    this.renderer = new THREE.WebGLRenderer({ antialias: q !== 'low', powerPreference: 'high-performance' });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, q === 'high' ? 2 : q === 'low' ? 1 : 1.5));
    this.renderer.shadowMap.enabled = q !== 'low';
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.outputEncoding = THREE.sRGBEncoding;
    wrap.appendChild(this.renderer.domElement);

    this.controls = new THREE.OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.065;
    this.controls.maxPolarAngle = Math.PI / 2.2;
    this.controls.minPolarAngle = Math.PI / 8;
    this.controls.minDistance = 12;
    this.controls.maxDistance = 115;
    this.controls.target.copy(this.camTargetLook);
    this.controls.addEventListener('start', () => { this.transitioning = false; });

    this.buildLights();
    this.buildOcean();
    this.buildClouds();
    this.buildParticles();
    this.buildPlaza();
    this.buildAllIslands();
    this.buildRoutesAndBridges();
    this.upgradeArtLayer();
    this.createLabels();
    this.updateLockStates();
    this.bindEvents();

    window.addEventListener('resize', () => this.onResize());
    document.addEventListener('visibilitychange', () => { this.active = !document.hidden; });
    this.animate();
  },

  _mat(color, opts = {}) {
    const key = color + JSON.stringify(opts);
    return (this._art.cache[key] ||= new THREE.MeshStandardMaterial(Object.assign({ color, roughness: 0.85, flatShading: true }, opts)));
  },

  buildLights() {
    const hemi = new THREE.HemisphereLight(0xF5F8F4, 0x397F91, 0.78);
    this.scene.add(hemi);
    const amb = new THREE.AmbientLight(0xD7F2E9, 0.32);
    this.scene.add(amb);
    const sun = new THREE.DirectionalLight(0xFFF6DF, 0.95);
    sun.position.set(32, 58, 36);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.camera.near = 10;
    sun.shadow.camera.far = 160;
    const d = 52;
    sun.shadow.camera.left = -d;
    sun.shadow.camera.right = d;
    sun.shadow.camera.top = d;
    sun.shadow.camera.bottom = -d;
    sun.shadow.bias = -0.0008;
    this.scene.add(sun);
    const rim = new THREE.DirectionalLight(0xA5DCD2, 0.38);
    rim.position.set(-40, 22, -32);
    this.scene.add(rim);

    this._art.sun = sun;
    this._art.hemi = hemi;
    this._art.amb = amb;
  },

  buildOcean() {
    const geo = new THREE.PlaneGeometry(280, 280, 64, 64);
    const seaFrag = `uniform float uTime;uniform vec3 uDeep,uMid,uShallow,uSpec,uSky;varying vec2 vUv;varying float vWave;
      void main(){vec2 w=(vUv-.5)*280.;float d=length(w)/90.;
      vec3 c=mix(uShallow,uMid,smoothstep(0.,.45,d));c=mix(c,uDeep,smoothstep(.38,1.,d));
      vec2 q=w*.6+vec2(sin(w.y*.23+uTime*.6),cos(w.x*.19-uTime*.5))*2.4;
      float l=abs(sin(q.x)+sin(q.y)+sin((q.x+q.y)*.7+uTime*.4));
      c=mix(c,uSpec,(1.-smoothstep(0.,.24,l))*.22+vWave*.12);
      c+=uSpec*pow(max(0.,sin(w.x*1.7+uTime*2.)*sin(w.y*1.9-uTime*1.6)),30.)*.55;
      gl_FragColor=vec4(mix(c,uSky,smoothstep(1.,1.55,d)),1.);}`;

    this.oceanMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uDeep: { value: new THREE.Color(0x397F91) },
        uMid: { value: new THREE.Color(0x65B8B3) },
        uShallow: { value: new THREE.Color(0xA5DCD2) },
        uSpec: { value: new THREE.Color(0xD7F2E9) },
        uSky: { value: new THREE.Color(0xC8EAE3) }
      },
      vertexShader: `
        uniform float uTime;
        varying vec2 vUv;
        varying float vWave;
        void main() {
          vUv = uv;
          vec3 p = position;
          float w1 = sin(p.x * 0.14 + uTime * 1.1) * 0.18;
          float w2 = cos(p.y * 0.12 - uTime * 0.85) * 0.16;
          p.z += w1 + w2;
          vWave = (w1 + w2);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
        }
      `,
      fragmentShader: seaFrag
    });
    const ocean = new THREE.Mesh(geo, this.oceanMat);
    ocean.rotation.x = -Math.PI / 2;
    ocean.position.y = -0.35;
    this.scene.add(ocean);
  },

  buildClouds() {
    const mat = new THREE.MeshStandardMaterial({ color: PALETTE.cloud, roughness: 0.95, transparent: true, opacity: 0.88, flatShading: true });
    for (let i = 0; i < 12; i++) {
      const g = new THREE.Group();
      const parts = 3 + (i % 2);
      for (let j = 0; j < parts; j++) {
        const m = new THREE.Mesh(new THREE.DodecahedronGeometry(1.7 + Math.random() * 1.3, 0), mat);
        m.scale.set(1.2, 0.6, 1.0);
        m.position.set((j - parts / 2) * 1.8, Math.random() * 0.4, (Math.random() - 0.5) * 1.1);
        g.add(m);
      }
      g.position.set((Math.random() - 0.5) * 115, 16 + Math.random() * 8, (Math.random() - 0.5) * 90);
      g.userData = { speed: 0.008 + Math.random() * 0.012 };
      this.scene.add(g);
      this.clouds.push(g);
    }
  },

  buildParticles() {
    const count = 48;
    const geo = new THREE.OctahedronGeometry(0.16, 0);
    const mat = new THREE.MeshBasicMaterial({ color: 0xD7F2E9, transparent: true, opacity: 0.72 });
    const mesh = new THREE.InstancedMesh(geo, mat, count);
    const dummy = new THREE.Object3D();
    const seeds = [];
    for (let i = 0; i < count; i++) {
      const x = (Math.random() - 0.5) * 76;
      const y = 1.5 + Math.random() * 9;
      const z = (Math.random() - 0.5) * 56;
      seeds.push({ x, y, z, phase: Math.random() * Math.PI * 2 });
      dummy.position.set(x, y, z);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.userData.seeds = seeds;
    this.scene.add(mesh);
    this.particles = mesh;
  },

  makeHexBase(r, top, rim) {
    const PI = Math.PI;
    const V = THREE.Vector3;
    const art = this._art;
    const edge = (a, rad, s) => rad * (1 + 0.07 * Math.sin(3 * a + s) + 0.04 * Math.sin(5 * a + 2 * s));
    const add = (p, geo, c, x = 0, y = 0, z = 0) => {
      const m = new THREE.Mesh(geo, this._mat(c));
      m.position.set(x, y, z);
      m.castShadow = m.receiveShadow = true;
      p.add(m);
      return m;
    };
    const layer = (g, rad, s, y0, y1, color, b) => {
      const sh = new THREE.Shape();
      for (let i = 0; i <= 56; i++) {
        const a = (i / 56) * PI * 2;
        const k = edge(a, rad, s);
        sh[i ? 'lineTo' : 'moveTo'](Math.cos(a) * k, Math.sin(a) * k);
      }
      const geo = new THREE.ExtrudeGeometry(sh, { depth: y1 - y0 - 2 * b, bevelThickness: b, bevelSize: b, bevelOffset: -b, bevelSegments: 2 });
      geo.rotateX(-PI / 2);
      add(g, geo, color, 0, y0 + b, 0);
    };

    if (!art.glowMat) {
      const cv = document.createElement('canvas');
      cv.width = cv.height = 64;
      const cx = cv.getContext('2d');
      const gr = cx.createRadialGradient(32, 32, 0, 32, 32, 32);
      gr.addColorStop(0, 'rgba(255,225,150,1)');
      gr.addColorStop(1, 'rgba(255,190,90,0)');
      cx.fillStyle = gr;
      cx.fillRect(0, 0, 64, 64);
      art.glowMat = new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(cv), blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0 });
    }

    const g = new THREE.Group();
    const s = r * 7.3 + (top % 97) / 10;
    layer(g, r * 0.9, s, -1.2, 0.6, 0x9c8673, 0.25);
    layer(g, r * 1.03, s, 0.4, 0.7, 0xf6dea6, 0.12);
    layer(g, r * 0.95, s, 0.6, 0.9, rim, 0.1);
    layer(g, r * 0.92, s, 0.82, 1.05, top, 0.08);

    const foam = new THREE.Mesh(
      new THREE.PlaneGeometry(r * 3.6, r * 3.6),
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: { uT: art.timeUniform, uDim: art.dimUniform, uR: { value: r * 1.03 }, uS: { value: s } },
        vertexShader: 'varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader: `uniform float uT,uR,uS,uDim;varying vec2 p;
          void main(){float a=atan(p.y,p.x);
          float d=length(p)-uR*(1.+.07*sin(3.*a+uS)+.04*sin(5.*a+2.*uS));
          float sh=(1.-smoothstep(0.,1.9,d))*.72;
          float e=1.-smoothstep(.1,.28,d+.05*sin(a*17.+uT*2.));
          float w=smoothstep(.8,.96,fract(d*.9-uT*.3))*(1.-smoothstep(.3,1.7,d))*step(-.2,sin(a*7.+uS+uT*.5));
          float f=max(e,w*.8);
          gl_FragColor=vec4(mix(vec3(.5,.95,.85),vec3(1.),f)*uDim,max(sh,f*.95));}`
      })
    );
    foam.rotation.x = -PI / 2;
    foam.position.y = 0.03;
    g.add(foam);

    const ico = new THREE.IcosahedronGeometry(1, 0);
    const dod = new THREE.DodecahedronGeometry(1, 0);
    const tuft = new THREE.ConeGeometry(1, 1, 4);
    const cyl = (a, b, h, n = 8) => new THREE.CylinderGeometry(a, b, h, n);
    const leaf = new THREE.ConeGeometry(0.26, 1.4, 4);
    leaf.rotateZ(-PI / 2);
    leaf.translate(0.7, 0, 0);
    leaf.scale(1, 0.2, 1);

    const put = (a, k) => [Math.cos(a) * edge(a, r, s) * k, -Math.sin(a) * edge(a, r, s) * k];

    for (let i = 0; i < 10; i++) {
      const [x, z] = put(i * 0.66 + s, 1 + (i % 3) * 0.04);
      add(g, dod, i % 2 ? 0x8f9ea3 : 0xaab6b4, x, 0.35, z).scale.set(0.22 + (i % 3) * 0.12, 0.2 + (i % 4) * 0.08, 0.28);
    }
    for (let i = 0; i < 30; i++) {
      const [x, z] = put(i * 2.4 + s, 0.66 + (i % 5) * 0.045);
      if (i % 3) add(g, tuft, 0x4fae62, x, 1.14, z).scale.set(0.08, 0.22, 0.08);
      else {
        add(g, cyl(0.02, 0.02, 0.18, 4), 0x4f8f4a, x, 1.14, z);
        add(g, dod, [0xffffff, 0xffd34d, 0xff85ad, 0xab8cff][Math.floor(i / 3) % 4], x, 1.27, z).scale.setScalar(0.09);
      }
    }
    [0.8, 2.3].forEach((a, i) => {
      const [x, z] = put(a, 0.82);
      const p = new THREE.Group();
      const crown = new THREE.Group();
      p.position.set(x, 1, z);
      p.rotation.y = i ? PI : 0;
      add(p, new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new V(0, 0, 0), new V(0.12, 0.85, 0), new V(0.48, 1.7, 0)]), 8, 0.1, 5), 0x9b6b43);
      crown.position.set(0.48, 1.7, 0);
      for (let k = 0; k < 7; k++) add(crown, leaf, k % 2 ? 0x35a866 : 0x62cc70).rotation.set(0, (k * PI * 2) / 7, -0.32);
      add(crown, ico, 0x7a4a25, 0.1, -0.14, 0.08).scale.setScalar(0.14);
      p.add(crown);
      g.add(p);
      art.sway.push(crown);
    });
    const [lx, lz] = put(-PI / 2 + 0.55, 0.8);
    add(g, cyl(0.045, 0.065, 0.9, 6), 0x4b5d66, lx, 1.45, lz);
    add(g, ico, 0xffe59a, lx, 1.98, lz).scale.setScalar(0.14);
    const sp = new THREE.Sprite(art.glowMat);
    sp.position.set(lx, 1.98, lz);
    sp.scale.set(2.2, 2.2, 1);
    g.add(sp);
    return g;
  },

  addTree(parent, x, z, color = PALETTE.deepGrass, scale = 1) {
    const g = new THREE.Group();
    const top = new THREE.Group();
    const ico = new THREE.IcosahedronGeometry(1, 0);
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.15, 0.65, 6), this._mat(0x8c6239));
    trunk.position.y = 0.32;
    trunk.castShadow = true;
    g.add(trunk);
    top.position.y = 0.55;
    [[0, 0.4, 0, 0.52], [-0.32, 0.2, 0.1, 0.35], [0.32, 0.26, -0.1, 0.37], [0.04, 0.8, 0.05, 0.33]].forEach(([px, py, pz, r]) => {
      const m = new THREE.Mesh(ico, this._mat(color));
      m.position.set(px, py, pz);
      m.scale.setScalar(r);
      m.castShadow = true;
      top.add(m);
    });
    g.add(top);
    g.position.set(x, 1.02, z);
    g.scale.setScalar(scale);
    parent.add(g);
    this._art.sway.push(top);
    return g;
  },

  addCapsule(colorA, colorB, scale = 1) {
    const g = new THREE.Group();
    const geo = new THREE.CylinderGeometry(0.28, 0.28, 0.42, 12);
    const m1 = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: colorA, roughness: 0.3 }));
    m1.position.y = 0.21;
    m1.castShadow = true;
    const c1 = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 8), new THREE.MeshStandardMaterial({ color: colorA, roughness: 0.3 }));
    c1.position.y = 0.42;
    const m2 = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: colorB, roughness: 0.3 }));
    m2.position.y = -0.21;
    m2.castShadow = true;
    const c2 = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 8), new THREE.MeshStandardMaterial({ color: colorB, roughness: 0.3 }));
    c2.position.y = -0.42;
    g.add(m1, c1, m2, c2);
    g.scale.setScalar(scale);
    return g;
  },

  buildPlaza() {
    const p = PLAZA_CONFIG;
    const group = new THREE.Group();
    group.position.set(p.x, 0, p.z);
    const base = this.makeHexBase(p.size, PALETTE.marble, PALETTE.shallowSea);
    group.add(base);

    const dial = new THREE.Mesh(
      new THREE.CylinderGeometry(2.1, 2.3, 0.16, 16),
      new THREE.MeshStandardMaterial({ color: PALETTE.deepSea, metalness: 0.2, roughness: 0.4 })
    );
    dial.position.y = 1.12;
    group.add(dial);

    for (let i = 0; i < 4; i++) {
      const arrow = new THREE.Mesh(
        new THREE.ConeGeometry(0.28, 1.35, 4),
        new THREE.MeshStandardMaterial({ color: PALETTE.gold, metalness: 0.5, roughness: 0.3 })
      );
      const a = (i * Math.PI) / 2;
      arrow.rotation.x = Math.PI / 2;
      arrow.rotation.z = -a;
      arrow.position.set(Math.sin(a) * 1.15, 1.24, Math.cos(a) * 1.15);
      group.add(arrow);
    }

    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2 + Math.PI / 4;
      const dock = new THREE.Mesh(
        new THREE.BoxGeometry(1.1, 0.22, 1.8),
        new THREE.MeshStandardMaterial({ color: PALETTE.wood, flatShading: true })
      );
      dock.position.set(Math.sin(a) * (p.size * 0.96), 0.72, Math.cos(a) * (p.size * 0.96));
      dock.rotation.y = a;
      group.add(dock);
    }

    const emblem = this.addCapsule(PALETTE.pharmBlue, PALETTE.warnOrange, 1.45);
    emblem.position.set(0, 3.1, 0);
    emblem.rotation.z = 0.45;
    group.add(emblem);

    const hit = new THREE.Mesh(new THREE.CylinderGeometry(p.size, p.size, 3.2, 6), new THREE.MeshBasicMaterial({ visible: false }));
    hit.position.y = 1.5;
    hit.userData = { islandId: 'plaza' };
    group.add(hit);
    this.pickTargets.push(hit);

    this.scene.add(group);
    this.islandGroups['plaza'] = {
      group,
      animItems: [{ mesh: emblem, type: 'bobSpin', baseY: 3.1, speed: 1.0 }],
      basePos: new THREE.Vector3(0, 0, 0)
    };
  },

  buildAllIslands() {
    ISLANDS.forEach(isl => {
      const group = new THREE.Group();
      group.position.set(isl.position.x, 0, isl.position.z);
      const base = this.makeHexBase(isl.size, isl.topColor, isl.rimColor);
      group.add(base);

      const animItems = [];
      this.decorateIsland(isl, group, animItems);

      const ringMat = new THREE.MeshBasicMaterial({ color: PALETTE.waterHL, transparent: true, opacity: 0.0, side: THREE.DoubleSide });
      const ringMesh = new THREE.Mesh(new THREE.RingGeometry(isl.size * 1.04, isl.size * 1.24, 6), ringMat);
      ringMesh.rotation.x = -Math.PI / 2;
      ringMesh.rotation.z = Math.PI / 6;
      ringMesh.position.y = 0.02;
      group.add(ringMesh);

      const mistMesh = new THREE.Mesh(
        new THREE.SphereGeometry(isl.size * 0.96, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2),
        new THREE.MeshBasicMaterial({ color: 0xCBD5E1, transparent: true, opacity: 0.42, depthWrite: false })
      );
      mistMesh.position.y = 0.8;
      mistMesh.visible = false;
      group.add(mistMesh);

      const lockGroup = new THREE.Group();
      const lockBody = new THREE.Mesh(
        new THREE.BoxGeometry(1.1, 0.9, 0.36),
        new THREE.MeshStandardMaterial({ color: PALETTE.gold, metalness: 0.65, roughness: 0.25 })
      );
      const lockShackle = new THREE.Mesh(
        new THREE.TorusGeometry(0.36, 0.11, 8, 16, Math.PI),
        new THREE.MeshStandardMaterial({ color: PALETTE.gold, metalness: 0.7, roughness: 0.25 })
      );
      lockShackle.position.y = 0.45;
      lockGroup.add(lockBody, lockShackle);
      lockGroup.position.set(0, 3.6, 0);
      lockGroup.visible = false;
      group.add(lockGroup);
      animItems.push({ mesh: lockGroup, type: 'bobSpin', baseY: 3.6, speed: 0.8 });

      const hit = new THREE.Mesh(new THREE.CylinderGeometry(isl.size, isl.size, 4.2, 6), new THREE.MeshBasicMaterial({ visible: false }));
      hit.position.y = 1.9;
      hit.userData = { islandId: isl.id };
      group.add(hit);
      this.pickTargets.push(hit);

      this.scene.add(group);
      this.islandGroups[isl.id] = {
        group, ringMesh, mistMesh, lockGroup, animItems,
        basePos: new THREE.Vector3(isl.position.x, 0, isl.position.z)
      };
    });
  },

  decorateIsland(isl, g, animItems) {
    const y0 = 1.05;
    switch (isl.id) {
      case 'pharmacology': {
        const b = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.5, 1.1, 8), new THREE.MeshStandardMaterial({ color: 0xF5F8F4, flatShading: true }));
        b.position.set(-0.6, y0 + 0.55, -0.4);
        b.castShadow = true;
        g.add(b);
        const dome = new THREE.Mesh(new THREE.SphereGeometry(1.32, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: PALETTE.pharmBlue, flatShading: true }));
        dome.position.set(-0.6, y0 + 1.08, -0.4);
        dome.castShadow = true;
        g.add(dome);
        const capPharm = this.addCapsule(PALETTE.pharmBlue, 0xF2A36F, 1.0);
        capPharm.position.set(-0.6, y0 + 3.2, -0.4);
        capPharm.rotation.z = 0.6;
        g.add(capPharm);
        animItems.push({ mesh: capPharm, type: 'bobSpin', baseY: y0 + 3.2, speed: 1.1 });
        const dna = new THREE.Group();
        for (let i = 0; i < 10; i++) {
          const a = i * 0.65;
          const s1 = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), new THREE.MeshStandardMaterial({ color: 0x397F91 }));
          const s2 = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), new THREE.MeshStandardMaterial({ color: 0xE9BF65 }));
          s1.position.set(Math.cos(a) * 0.35, i * 0.22, Math.sin(a) * 0.35);
          s2.position.set(-Math.cos(a) * 0.35, i * 0.22, -Math.sin(a) * 0.35);
          dna.add(s1, s2);
        }
        dna.position.set(1.6, y0 + 0.2, -0.5);
        g.add(dna);
        animItems.push({ mesh: dna, type: 'spinY', speed: 0.9 });
        const rec = new THREE.Group();
        const rMat = new THREE.MeshStandardMaterial({ color: PALETTE.pharmPurple });
        const st = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.7, 6), rMat);
        st.position.y = 0.35;
        const arm1 = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.55, 6), rMat);
        arm1.position.set(-0.2, 0.85, 0);
        arm1.rotation.z = 0.6;
        const arm2 = arm1.clone();
        arm2.position.x = 0.2;
        arm2.rotation.z = -0.6;
        rec.add(st, arm1, arm2);
        rec.position.set(1.3, y0, 1.3);
        g.add(rec);
        const bottle = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.75, 10), new THREE.MeshStandardMaterial({ color: PALETTE.amber, transparent: true, opacity: 0.85 }));
        bottle.position.set(-1.5, y0 + 0.38, 1.4);
        g.add(bottle);
        const capB = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.18, 10), new THREE.MeshStandardMaterial({ color: 0xffffff }));
        capB.position.set(-1.5, y0 + 0.82, 1.4);
        g.add(capB);
        const book = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.14, 0.65), new THREE.MeshStandardMaterial({ color: 0xffffff }));
        book.position.set(0.1, y0 + 0.08, 1.9);
        book.rotation.y = 0.25;
        g.add(book);
        const tab = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.12, 14), new THREE.MeshStandardMaterial({ color: 0xF5F8F4 }));
        tab.position.set(-0.7, y0 + 0.08, 2.0);
        g.add(tab);
        this.addTree(g, -2.5, -1.2, PALETTE.deepGrass, 1.0);
        this.addTree(g, -2.0, -2.3, PALETTE.grass, 0.85);
        this.addTree(g, 0.8, -2.3, PALETTE.deepGrass, 0.9);
        this.addTree(g, 2.4, 0.9, PALETTE.deepGrass, 0.8);
        break;
      }
      case 'medicinal-chemistry': {
        const lab = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.35, 1.7), new THREE.MeshStandardMaterial({ color: 0xEEF2FF, flatShading: true }));
        lab.position.set(-0.7, y0 + 0.68, -0.5);
        lab.castShadow = true;
        g.add(lab);
        const roof = new THREE.Mesh(new THREE.BoxGeometry(2.25, 0.22, 1.85), new THREE.MeshStandardMaterial({ color: PALETTE.pharmPurple }));
        roof.position.set(-0.7, y0 + 1.45, -0.5);
        g.add(roof);
        const benz = new THREE.Group();
        benz.add(new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.1, 6, 6), new THREE.MeshStandardMaterial({ color: PALETTE.techBlue, metalness: 0.3 })));
        for (let i = 0; i < 6; i++) {
          const a = (i * Math.PI) / 3;
          const atom = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 10), new THREE.MeshStandardMaterial({ color: PALETTE.pharmPurple }));
          atom.position.set(Math.cos(a) * 0.85, Math.sin(a) * 0.85, 0);
          benz.add(atom);
        }
        benz.position.set(1.3, y0 + 1.8, -0.3);
        g.add(benz);
        animItems.push({ mesh: benz, type: 'spinY', speed: 0.85 });
        const cryMat = new THREE.MeshStandardMaterial({ color: 0x8BAAD9, transparent: true, opacity: 0.82, flatShading: true });
        const c1 = new THREE.Mesh(new THREE.ConeGeometry(0.4, 1.5, 5), cryMat);
        c1.position.set(-2.1, y0 + 0.75, 1.1);
        g.add(c1);
        const c2 = new THREE.Mesh(new THREE.ConeGeometry(0.28, 1.0, 5), cryMat);
        c2.position.set(-1.6, y0 + 0.5, 1.5);
        g.add(c2);
        const beaker = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.65, 10), new THREE.MeshStandardMaterial({ color: 0x79A9D6, transparent: true, opacity: 0.7 }));
        beaker.position.set(0.7, y0 + 0.33, 1.6);
        g.add(beaker);
        const flask = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 8), new THREE.MeshStandardMaterial({ color: 0xC9BFE6, transparent: true, opacity: 0.78 }));
        flask.position.set(1.5, y0 + 0.32, 1.4);
        g.add(flask);
        break;
      }
      case 'pharmaceutical-analysis': {
        const tower = new THREE.Mesh(new THREE.BoxGeometry(1.1, 2.1, 0.9), new THREE.MeshStandardMaterial({ color: 0xE2E8F0, flatShading: true }));
        tower.position.set(-1.1, y0 + 1.05, -0.7);
        tower.castShadow = true;
        g.add(tower);
        const led = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.14, 0.1), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
        led.position.set(-1.1, y0 + 1.65, -0.22);
        g.add(led);
        const bal = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.95, 0.8), new THREE.MeshStandardMaterial({ color: 0xCFFAFE, transparent: true, opacity: 0.55 }));
        bal.position.set(0.7, y0 + 0.48, -0.8);
        g.add(bal);
        const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.8, 6), new THREE.MeshStandardMaterial({ color: 0x64748B }));
        rod.position.set(1.5, y0 + 0.9, 0.8);
        g.add(rod);
        const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.05, 1.3, 8), new THREE.MeshStandardMaterial({ color: 0xE0F2FE, transparent: true, opacity: 0.8 }));
        tube.position.set(1.25, y0 + 1.05, 0.8);
        g.add(tube);
        const board = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.95, 0.12), new THREE.MeshStandardMaterial({ color: 0x1e293b }));
        board.position.set(-0.2, y0 + 0.65, 1.5);
        board.rotation.y = 0.2;
        g.add(board);
        const peak = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.55, 4), new THREE.MeshBasicMaterial({ color: 0x65B8B3 }));
        peak.position.set(-0.2, y0 + 0.65, 1.58);
        g.add(peak);
        break;
      }
      case 'pharmacognosy': {
        const baseW = new THREE.Mesh(new THREE.CylinderGeometry(1.55, 1.6, 0.45, 10), new THREE.MeshStandardMaterial({ color: PALETTE.wood }));
        baseW.position.set(-0.4, y0 + 0.22, -0.5);
        g.add(baseW);
        const glassDome = new THREE.Mesh(
          new THREE.SphereGeometry(1.5, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2),
          new THREE.MeshStandardMaterial({ color: 0xE8F8F5, transparent: true, opacity: 0.46, roughness: 0.1 })
        );
        glassDome.position.set(-0.4, y0 + 0.4, -0.5);
        g.add(glassDome);
        this.addTree(g, -0.6, -0.7, PALETTE.grass, 0.72);
        this.addTree(g, -0.1, -0.3, PALETTE.olive, 0.6);
        this.addTree(g, -2.3, 0.6, PALETTE.olive, 0.95);
        this.addTree(g, 1.8, -1.6, PALETTE.deepGrass, 1.0);
        const bed = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.28, 0.9), new THREE.MeshStandardMaterial({ color: PALETTE.wood }));
        bed.position.set(1.2, y0 + 0.14, 1.2);
        g.add(bed);
        const flw = new THREE.Mesh(new THREE.DodecahedronGeometry(0.24, 0), new THREE.MeshStandardMaterial({ color: 0xF2B5C4 }));
        flw.position.set(1.0, y0 + 0.4, 1.2);
        g.add(flw);
        const flw2 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.22, 0), new THREE.MeshStandardMaterial({ color: 0xE9BF65 }));
        flw2.position.set(1.5, y0 + 0.4, 1.2);
        g.add(flw2);
        const frame = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.85, 0.12), new THREE.MeshStandardMaterial({ color: PALETTE.warmBrown }));
        frame.position.set(-1.3, y0 + 0.55, 1.6);
        frame.rotation.y = 0.4;
        g.add(frame);
        break;
      }
      case 'tcm': {
        const plat = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.25, 2.3), new THREE.MeshStandardMaterial({ color: 0xD6C7B2 }));
        plat.position.set(-0.4, y0 + 0.12, -0.4);
        g.add(plat);
        [[-1.1, -1.1], [0.3, -1.1], [-1.1, 0.3], [0.3, 0.3]].forEach(([px, pz]) => {
          const p = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 1.3, 8), new THREE.MeshStandardMaterial({ color: PALETTE.terracotta }));
          p.position.set(px, y0 + 0.8, pz);
          p.castShadow = true;
          g.add(p);
        });
        const roof1 = new THREE.Mesh(new THREE.ConeGeometry(1.75, 0.65, 4), new THREE.MeshStandardMaterial({ color: PALETTE.warmBrown, flatShading: true }));
        roof1.position.set(-0.4, y0 + 1.7, -0.4);
        roof1.rotation.y = Math.PI / 4;
        roof1.castShadow = true;
        g.add(roof1);
        const roof2 = new THREE.Mesh(new THREE.ConeGeometry(1.1, 0.65, 4), new THREE.MeshStandardMaterial({ color: 0x6E4928, flatShading: true }));
        roof2.position.set(-0.4, y0 + 2.35, -0.4);
        roof2.rotation.y = Math.PI / 4;
        roof2.castShadow = true;
        g.add(roof2);
        const finial = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), new THREE.MeshStandardMaterial({ color: PALETTE.gold, metalness: 0.6 }));
        finial.position.set(-0.4, y0 + 2.8, -0.4);
        g.add(finial);
        const lant1 = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), new THREE.MeshBasicMaterial({ color: 0xF5B041 }));
        lant1.position.set(-1.3, y0 + 1.35, 0.5);
        g.add(lant1);
        const lant2 = lant1.clone();
        lant2.position.set(0.5, y0 + 1.35, 0.5);
        g.add(lant2);
        const cab = new THREE.Mesh(new THREE.BoxGeometry(1.35, 1.45, 0.55), new THREE.MeshStandardMaterial({ color: PALETTE.warmBrown }));
        cab.position.set(1.85, y0 + 0.72, -0.9);
        cab.rotation.y = -0.35;
        g.add(cab);
        for (let r = 0; r < 3; r++) {
          for (let c = 0; c < 3; c++) {
            const h = new THREE.Mesh(new THREE.SphereGeometry(0.05, 6, 6), new THREE.MeshStandardMaterial({ color: PALETTE.gold, metalness: 0.7 }));
            h.position.set(1.55 + c * 0.3, y0 + 0.38 + r * 0.38, -0.6);
            g.add(h);
          }
        }
        const mortar = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.3, 0.5, 10), new THREE.MeshStandardMaterial({ color: 0x7F8C8D, flatShading: true }));
        mortar.position.set(1.4, y0 + 0.25, 1.2);
        g.add(mortar);
        const pestle = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.06, 0.85, 8), new THREE.MeshStandardMaterial({ color: 0x95A5A6 }));
        pestle.position.set(1.48, y0 + 0.65, 1.2);
        pestle.rotation.z = -0.45;
        g.add(pestle);
        const rack = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.08, 0.12), new THREE.MeshStandardMaterial({ color: 0xC2A878 }));
        rack.position.set(-1.7, y0 + 0.95, 1.6);
        g.add(rack);
        this.addTree(g, -2.5, -1.6, PALETTE.olive, 0.95);
        break;
      }
      case 'pharmaceutics': {
        const fac = new THREE.Mesh(new THREE.BoxGeometry(2.3, 1.35, 1.7), new THREE.MeshStandardMaterial({ color: PALETTE.cream, flatShading: true }));
        fac.position.set(-0.6, y0 + 0.68, -0.5);
        fac.castShadow = true;
        g.add(fac);
        const fRoof = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.24, 1.8), new THREE.MeshStandardMaterial({ color: PALETTE.mint }));
        fRoof.position.set(-0.6, y0 + 1.45, -0.5);
        g.add(fRoof);
        const press = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.65, 10), new THREE.MeshStandardMaterial({ color: PALETTE.pharmBlue }));
        press.position.set(1.4, y0 + 0.95, -0.3);
        g.add(press);
        animItems.push({ mesh: press, type: 'bob', baseY: y0 + 0.95, speed: 2.2, amp: 0.2 });
        const jar1 = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.4, 10), new THREE.MeshStandardMaterial({ color: 0xF7E8BD }));
        jar1.position.set(1.2, y0 + 0.2, 1.3);
        g.add(jar1);
        const jar2 = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.35, 10), new THREE.MeshStandardMaterial({ color: 0x95D5B2 }));
        jar2.position.set(1.2, y0 + 0.56, 1.3);
        g.add(jar2);
        const capPharmaceutics = this.addCapsule(0xF7E8BD, PALETTE.mint, 0.85);
        capPharmaceutics.position.set(-1.3, y0 + 0.6, 1.6);
        capPharmaceutics.rotation.z = Math.PI / 2.2;
        g.add(capPharmaceutics);
        this.addTree(g, -2.5, -1.2, PALETTE.mint, 0.85);
        break;
      }
      case 'biopharmaceutics': {
        const c = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.2, 1.0, 12), new THREE.MeshStandardMaterial({ color: PALETTE.lakeBlue, flatShading: true }));
        c.position.set(-0.9, y0 + 0.5, -0.6);
        c.castShadow = true;
        g.add(c);
        const mono = new THREE.Mesh(new THREE.BoxGeometry(1.7, 1.15, 0.25), new THREE.MeshStandardMaterial({ color: 0xF5F8F4 }));
        mono.position.set(1.1, y0 + 0.65, -0.6);
        mono.rotation.y = -0.3;
        g.add(mono);
        const pts = [new THREE.Vector3(-0.6, -0.35, 0.16), new THREE.Vector3(-0.25, 0.38, 0.16), new THREE.Vector3(0.2, 0.1, 0.16), new THREE.Vector3(0.65, -0.25, 0.16)];
        const curve = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, 0.06, 6, false), new THREE.MeshBasicMaterial({ color: PALETTE.pharmPurple }));
        mono.add(curve);
        const arch = new THREE.Mesh(new THREE.TorusGeometry(1.05, 0.16, 8, 20, Math.PI), new THREE.MeshStandardMaterial({ color: 0xE07A7A }));
        arch.position.set(-0.1, y0 + 0.1, 1.3);
        g.add(arch);
        const bead = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 10), new THREE.MeshBasicMaterial({ color: 0xF5F8F4 }));
        bead.position.set(-0.1, y0 + 1.15, 1.3);
        g.add(bead);
        animItems.push({ mesh: bead, type: 'archOrbit', cx: -0.1, cy: y0 + 0.1, cz: 1.3, r: 1.05, speed: 1.4 });
        break;
      }
      case 'mistake-review': {
        const book = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.28, 1.2), new THREE.MeshStandardMaterial({ color: 0xFFFFFF }));
        book.position.set(0, y0 + 0.16, 0.2);
        book.rotation.y = 0.2;
        g.add(book);
        const excl = new THREE.Mesh(new THREE.ConeGeometry(0.28, 1.1, 6), new THREE.MeshStandardMaterial({ color: 0xE0634F }));
        excl.position.set(0.85, y0 + 0.85, -0.6);
        excl.rotation.x = Math.PI;
        g.add(excl);
        animItems.push({ mesh: excl, type: 'bob', baseY: y0 + 0.85, speed: 1.8, amp: 0.18 });
        const lens = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.08, 8, 16), new THREE.MeshStandardMaterial({ color: PALETTE.deepSea }));
        lens.position.set(-0.55, y0 + 0.65, -0.2);
        lens.rotation.x = -0.5;
        g.add(lens);
        break;
      }
      case 'mock-exam': {
        const tower = new THREE.Mesh(new THREE.BoxGeometry(1.2, 2.2, 1.2), new THREE.MeshStandardMaterial({ color: 0xFAF3E0, flatShading: true }));
        tower.position.set(-0.4, y0 + 1.1, -0.4);
        tower.castShadow = true;
        g.add(tower);
        const spire = new THREE.Mesh(new THREE.ConeGeometry(0.95, 0.9, 4), new THREE.MeshStandardMaterial({ color: PALETTE.deepSea, flatShading: true }));
        spire.position.set(-0.4, y0 + 2.65, -0.4);
        spire.rotation.y = Math.PI / 4;
        g.add(spire);
        const clockFace = new THREE.Mesh(new THREE.CircleGeometry(0.38, 14), new THREE.MeshBasicMaterial({ color: 0xffffff }));
        clockFace.position.set(-0.4, y0 + 1.6, 0.22);
        g.add(clockFace);
        const bell = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.55, 10), new THREE.MeshStandardMaterial({ color: PALETTE.gold, metalness: 0.65, roughness: 0.25 }));
        bell.position.set(1.1, y0 + 0.55, 0.6);
        g.add(bell);
        break;
      }
      case 'encyclopedia': {
        const lib = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.4, 1.1, 8), new THREE.MeshStandardMaterial({ color: 0xEEF4F8 }));
        lib.position.set(-0.3, y0 + 0.55, -0.4);
        g.add(lib);
        const dome = new THREE.Mesh(new THREE.SphereGeometry(1.25, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: PALETTE.pharmBlue }));
        dome.position.set(-0.3, y0 + 1.08, -0.4);
        g.add(dome);
        [0x79A9D6, 0xF2A36F, 0x8FCB83].forEach((c, i) => {
          const bk = new THREE.Mesh(new THREE.BoxGeometry(1.1 - i * 0.12, 0.24, 0.8), new THREE.MeshStandardMaterial({ color: c }));
          bk.position.set(1.1, y0 + 0.14 + i * 0.24, 0.9);
          bk.rotation.y = i * 0.25;
          g.add(bk);
        });
        break;
      }
      case 'analytics': {
        const obs = new THREE.Mesh(new THREE.SphereGeometry(0.95, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: PALETTE.deepSea }));
        obs.position.set(-0.75, y0 + 0.6, -0.6);
        g.add(obs);
        const baseO = new THREE.Mesh(new THREE.CylinderGeometry(0.98, 1.05, 0.65, 10), new THREE.MeshStandardMaterial({ color: 0xE2E8F0 }));
        baseO.position.set(-0.75, y0 + 0.32, -0.6);
        g.add(baseO);
        [0.6, 1.15, 0.85, 1.5].forEach((h, i) => {
          const bar = new THREE.Mesh(new THREE.BoxGeometry(0.32, h, 0.32), new THREE.MeshStandardMaterial({ color: i % 2 === 0 ? PALETTE.oceanTeal : PALETTE.gold }));
          bar.position.set(0.3 + i * 0.44, y0 + h / 2, 0.8);
          g.add(bar);
        });
        break;
      }
      case 'achievement': {
        [[-1.0, -0.7], [1.0, -0.7], [-1.0, 0.7], [1.0, 0.7]].forEach(([px, pz]) => {
          const col = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 1.35, 8), new THREE.MeshStandardMaterial({ color: PALETTE.marble }));
          col.position.set(px, y0 + 0.68, pz);
          g.add(col);
        });
        const trophy = new THREE.Group();
        const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.22, 0.65, 10), new THREE.MeshStandardMaterial({ color: PALETTE.gold, metalness: 0.7, roughness: 0.2 }));
        const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.25, 0.4, 8), new THREE.MeshStandardMaterial({ color: PALETTE.gold, metalness: 0.7 }));
        stem.position.y = -0.45;
        trophy.add(cup, stem);
        trophy.position.set(0, y0 + 1.45, 0);
        g.add(trophy);
        animItems.push({ mesh: trophy, type: 'bobSpin', baseY: y0 + 1.45, speed: 1.0 });
        break;
      }
      case 'relaxation': {
        const pond = new THREE.Mesh(new THREE.CircleGeometry(1.1, 14), new THREE.MeshStandardMaterial({ color: PALETTE.oceanTeal, roughness: 0.2 }));
        pond.rotation.x = -Math.PI / 2;
        pond.position.set(0.55, y0 + 0.04, 0.55);
        g.add(pond);
        const hut = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.8, 1.0), new THREE.MeshStandardMaterial({ color: PALETTE.cream }));
        hut.position.set(-0.9, y0 + 0.4, -0.6);
        g.add(hut);
        const hRoof = new THREE.Mesh(new THREE.ConeGeometry(1.05, 0.65, 4), new THREE.MeshStandardMaterial({ color: PALETTE.warmBrown }));
        hRoof.position.set(-0.9, y0 + 1.1, -0.6);
        hRoof.rotation.y = Math.PI / 4;
        g.add(hRoof);
        this.addTree(g, 1.2, -0.9, PALETTE.softPink, 1.05);
        this.addTree(g, -1.5, 1.1, PALETTE.grass, 0.8);
        break;
      }
    }
  },

  upgradeArtLayer() {
    const PI = Math.PI;
    const art = this._art;
    const S = this.scene;
    const { DB, AudioFX } = _deps;

    ISLANDS.forEach(i => {
      const m = this.islandGroups[i.id]?.ringMesh;
      if (!m) return;
      m.geometry.dispose();
      m.geometry = new THREE.RingGeometry(i.size * 1.18, i.size * 1.26, 64);
      m.position.y = 0.09;
    });

    const L = new THREE.Group();
    L.position.set(-2.3, 1, -1.8);
    [0xffffff, 0xef6f5e, 0xffffff, 0xef6f5e].forEach((c, i) => {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(0.46 - i * 0.06, 0.52 - i * 0.06, 0.7, 10), this._mat(c));
      m.position.set(0, 0.35 + i * 0.7, 0);
      m.castShadow = true;
      L.add(m);
    });
    const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.4), this._mat(0xffe58a));
    lamp.position.y = 3;
    L.add(lamp);
    const capL = new THREE.Mesh(new THREE.ConeGeometry(0.4, 0.5, 10), this._mat(0x397F91));
    capL.position.y = 3.45;
    L.add(capL);
    const lg = new THREE.Sprite(art.glowMat);
    lg.position.set(0, 3, 0);
    lg.scale.set(3.5, 3.5, 1);
    L.add(lg);
    const bg = new THREE.ConeGeometry(1.2, 9, 16, 1, true);
    bg.rotateZ(PI / 2);
    bg.translate(4.5, 0, 0);
    const beam = new THREE.Mesh(bg, new THREE.MeshBasicMaterial({ color: 0xfff2b0, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
    beam.position.y = 3;
    L.add(beam);
    art.beam = beam;
    this.islandGroups.plaza.group.add(L);

    const boatHitGeo = new THREE.CylinderGeometry(1.4, 1.4, 2.8, 8);
    const boatHitMat = new THREE.MeshBasicMaterial({ visible: false });

    [[8, 0.09, 0xfffaf0], [9.8, -0.07, 0xff8a70], [46, 0.018, 0xffd66b], [50, -0.015, 0xffffff]].forEach(([r, v, col], i) => {
      const b = new THREE.Group();
      const boatKey = `boat-${i}`;
      const hull = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.3, 0.45, 6), this._mat(0xb5713f));
      hull.scale.z = 2;
      hull.position.y = 0.2;
      b.add(hull);
      const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2, 5), this._mat(0x6b4a32));
      mast.position.y = 1.3;
      b.add(mast);
      const sail = new THREE.Mesh(new THREE.ConeGeometry(0.8, 1.7, 3), this._mat(col));
      sail.scale.x = 0.1;
      sail.position.set(0, 1.5, -0.35);
      b.add(sail);
      const wake = new THREE.Mesh(new THREE.CircleGeometry(1, 3), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.3, depthWrite: false }));
      wake.rotation.set(-PI / 2, 0, -PI / 2);
      wake.scale.set(2.2, 0.7, 1);
      wake.position.set(0, 0.06, -2.8);
      b.add(wake);

      const hit = new THREE.Mesh(boatHitGeo, boatHitMat);
      hit.position.set(0, 1.1, 0);
      hit.userData = { action: 'elective-boat', boatId: boatKey };
      b.add(hit);
      this.pickTargets.push(hit);

      S.add(b);
      art.boats.push({ id: boatKey, o: b, r, v, a: i * 1.9 });
    });

    // 🧬 藥理學島旁的專屬停泊小船（固定停在藥理學島側邊，不亂飄、好點擊）
    const rb = new THREE.Group();
    rb.position.set(-31.8, 0, -8.8);
    const rHull = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.42, 0.55, 6), this._mat(0x4F6377));
    rHull.scale.z = 2.15;
    rHull.position.y = 0.25;
    rb.add(rHull);
    const rDeck = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.12, 1.65), this._mat(0xE9EEF2));
    rDeck.position.y = 0.55;
    rb.add(rDeck);
    const rMast = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.35, 6), this._mat(0x6b4a32));
    rMast.position.y = 1.65;
    rb.add(rMast);
    const rSail = new THREE.Mesh(new THREE.ConeGeometry(0.95, 2.0, 3), this._mat(0xA99AD1));
    rSail.scale.x = 0.12;
    rSail.position.set(0, 1.85, -0.4);
    rb.add(rSail);
    const rRing = new THREE.Mesh(
      new THREE.RingGeometry(1.15, 1.45, 24),
      new THREE.MeshBasicMaterial({ color: 0xA99AD1, transparent: true, opacity: 0.42, side: THREE.DoubleSide })
    );
    rRing.rotation.x = -PI / 2;
    rRing.position.y = 0.05;
    rb.add(rRing);
    const rHit = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 1.8, 3.2, 8), boatHitMat);
    rHit.position.y = 1.2;
    rHit.userData = { action: 'receptor-boat', boatId: 'receptor-boat' };
    rb.add(rHit);
    this.pickTargets.push(rHit);
    S.add(rb);
    art.receptorBoat = rb;

    const wg = new THREE.BoxGeometry(0.8, 0.04, 0.24);
    wg.translate(0.4, 0, 0);
    const ico = new THREE.IcosahedronGeometry(1, 0);
    for (let i = 0; i < 8; i++) {
      const b = new THREE.Group();
      const body = new THREE.Mesh(ico, this._mat(0xffffff));
      body.scale.set(0.12, 0.12, 0.35);
      b.add(body);
      const R = new THREE.Mesh(wg, this._mat(0xffffff));
      const Lw = new THREE.Mesh(wg, this._mat(0xffffff));
      b.add(R, Lw);
      S.add(b);
      art.gulls.push({ o: b, R, Lw, i, x: [-20, 20, -18, 22][i % 4], z: [-15, -13, 14, 15][i % 4] });
    }

    const seen = new Set();
    S.traverse(o => {
      const m = o.material;
      if (m && m.color && !seen.has(m)) {
        seen.add(m);
        m.color.convertSRGBToLinear();
      }
    });

    const existingBtn = document.getElementById('btn-tod');
    if (existingBtn) existingBtn.remove();
    const btn = document.createElement('button');
    btn.id = 'btn-tod';
    btn.className = 'glass rounded-xl px-2.5 py-2 text-xs font-semibold text-[#1f4550] hover:bg-white transition';
    btn.title = '切換白天／黃昏／夜晚';
    document.getElementById('btn-labels').before(btn);
    art.todBtn = btn;
    btn.onclick = () => {
      DB.data.settings.tod = ((DB.data.settings.tod || 0) + 1) % 3;
      DB.save();
      this.applyTOD();
      AudioFX.play('click');
    };
    this.applyTOD();
  },

  applyTOD() {
    const art = this._art;
    const S = this.scene;
    const { DB } = _deps;
    const p = art.todPresets[DB.data.settings.tod || 0];
    const c = document.createElement('canvas');
    c.width = 2;
    c.height = 256;
    const x = c.getContext('2d');
    const g = x.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, p.sky[0]);
    g.addColorStop(0.7, p.sky[1]);
    x.fillStyle = g;
    x.fillRect(0, 0, 2, 256);
    if (S.background?.isTexture) S.background.dispose();
    S.background = new THREE.CanvasTexture(c);
    S.background.encoding = THREE.sRGBEncoding;
    S.fog.color.set(p.fog);
    art.sun.color.set(p.sun);
    art.sun.intensity = p.si;
    art.hemi.intensity = p.hi;
    art.amb.intensity = p.hi * 0.28;
    const u = this.oceanMat.uniforms;
    u.uShallow.value.set(p.sea[0]);
    u.uMid.value.set(p.sea[1]);
    u.uDeep.value.set(p.sea[2]);
    u.uSpec.value.set(p.spec);
    u.uSky.value.set(p.fog);
    art.glowMat.opacity = p.n;
    if (art.beam) art.beam.material.opacity = p.n * 0.14;
    art.dimUniform.value = 1 - p.n * 0.55;
    if (this.particles) this.particles.material.color.set(p.n ? 0xffd95a : 0xffffff);
    if (art.todBtn) art.todBtn.textContent = p.icon;
  },

  buildRoutesAndBridges() {
    const islandMap = {};
    ISLANDS.forEach(i => { islandMap[i.id] = i; });
    const bridgeMat = new THREE.MeshStandardMaterial({ color: 0xE5D3B3, flatShading: true });
    BRIDGES.forEach(([idA, idB]) => {
      const a = islandMap[idA];
      const b = islandMap[idB];
      if (!a || !b) return;
      const dx = b.position.x - a.position.x;
      const dz = b.position.z - a.position.z;
      const dist = Math.hypot(dx, dz);
      const len = Math.max(2, dist - (a.size + b.size) * 0.72);
      const br = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.16, len), bridgeMat);
      br.position.set((a.position.x + b.position.x) / 2, 0.12, (a.position.z + b.position.z) / 2);
      br.lookAt(b.position.x, 0.12, b.position.z);
      this.scene.add(br);
    });
    const dashMat = new THREE.LineDashedMaterial({ color: 0xD7F2E9, dashSize: 0.9, gapSize: 0.7, transparent: true, opacity: 0.8 });
    CLUSTERS.forEach(cl => {
      const pts = [new THREE.Vector3(0, 0.06, 0), new THREE.Vector3(cl.center.x, 0.06, cl.center.z)];
      const geo = new THREE.BufferGeometry().setFromPoints(pts);
      const line = new THREE.Line(geo, dashMat);
      line.computeLineDistances();
      this.scene.add(line);
    });
  },

  createLabels() {
    const { App } = _deps;
    const layer = document.getElementById('labels-layer');
    layer.innerHTML = '';
    this.labels = [];
    CLUSTERS.forEach(cl => {
      const el = document.createElement('div');
      el.className = 'cluster-tag';
      el.textContent = cl.name;
      layer.appendChild(el);
      this.labels.push({ el, pos: new THREE.Vector3(cl.center.x, 6.2, cl.center.z), type: 'cluster' });
    });
    const pel = document.createElement('div');
    pel.className = 'island-label plaza';
    pel.innerHTML = `<div class="font-extrabold">🧭 ${PLAZA_CONFIG.name}</div><div class="text-[9px] text-amber-800">世界導航中心</div>`;
    pel.onclick = (e) => { e.stopPropagation(); App.selectIsland('plaza'); };
    layer.appendChild(pel);
    this.labels.push({ el: pel, pos: new THREE.Vector3(0, 4.9, 0), type: 'plaza' });
    ISLANDS.forEach(isl => {
      const el = document.createElement('div');
      el.className = 'island-label';
      el.dataset.id = isl.id;
      el.onclick = (e) => { e.stopPropagation(); App.selectIsland(isl.id); };
      layer.appendChild(el);
      this.labels.push({ el, pos: new THREE.Vector3(isl.position.x, isl.size > 4 ? 4.8 : 4.2, isl.position.z), type: 'island', isl });
    });
    // 受體小船 3D 標籤
    const rEl = document.createElement('div');
    rEl.className = 'island-label';
    rEl.style.borderColor = '#A99AD1';
    rEl.innerHTML = `<div class="font-bold">🧬 受體小船</div><div class="text-[9px] text-slate-600">Ch.11・75題</div>`;
    rEl.onclick = (e) => { e.stopPropagation(); App.openReceptorBoat(); };
    layer.appendChild(rEl);
    this.labels.push({ el: rEl, pos: new THREE.Vector3(-31.8, 3.6, -8.8), type: 'boat' });

    this.refreshLabelsText();
  },

  refreshLabelsText() {
    const { DB, escapeHtml } = _deps;
    this.labels.forEach(item => {
      if (item.type !== 'island') return;
      const isl = item.isl;
      const unlocked = DB.isIslandUnlocked(isl);
      item.el.classList.toggle('locked', !unlocked);
      if (!unlocked) {
        item.el.innerHTML = `<div class="font-bold">🔒 ${escapeHtml(isl.name)}</div><div class="text-[9px] text-slate-500">${escapeHtml(isl.unlockReq.label)}</div>`;
      } else if (isl.kind === 'subject') {
        const p = DB.getSubjectProgress(isl.subjectId);
        const sub = p.totalQ === 0 ? '尚未匯入題庫' : `${p.uniqueDone}/${p.totalQ} 題 (${p.pct}%)`;
        item.el.innerHTML = `<div class="font-bold">${isl.icon} ${escapeHtml(isl.name)}</div><div class="text-[9px] text-slate-600">${sub}</div>`;
      } else {
        const extra = isl.id === 'mistake-review' ? `待複習 ${DB.getActiveMistakesCount()} 題` : '輔助功能島';
        item.el.innerHTML = `<div class="font-bold">${isl.icon} ${escapeHtml(isl.name)}</div><div class="text-[9px] text-slate-600">${extra}</div>`;
      }
    });
  },

  updateLockStates() {
    const { DB } = _deps;
    ISLANDS.forEach(isl => {
      const entry = this.islandGroups[isl.id];
      if (!entry) return;
      const unlocked = DB.isIslandUnlocked(isl);
      entry.mistMesh.visible = !unlocked;
      entry.lockGroup.visible = !unlocked;
      entry.ringMesh.material.opacity = unlocked ? 0.35 : 0.0;
    });
    this.refreshLabelsText();
  },

  focus(x, z, dist = 24, height = 19) {
    this.camTargetLook.set(x, 0.8, z);
    this.camTargetPos.set(x, height, z + dist);
    this.transitioning = true;
  },

  resetOverview() {
    this.camTargetLook.set(0, 0, 1);
    this.camTargetPos.set(0, 44, 58);
    this.transitioning = true;
  },

  _getPickKey(ud) {
    if (!ud) return null;
    if (ud.action === 'receptor-boat') return 'receptor-boat';
    if (ud.action === 'elective-boat') return ud.boatId || 'boat';
    return ud.islandId || null;
  },

  bindEvents() {
    const { App, AudioFX } = _deps;
    let downX = 0;
    let downY = 0;
    const dom = this.renderer.domElement;
    dom.addEventListener('pointerdown', (e) => { downX = e.clientX; downY = e.clientY; });
    dom.addEventListener('pointermove', (e) => {
      if (e.buttons > 0) return;
      const rect = dom.getBoundingClientRect();
      this.mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this.mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      this.raycaster.setFromCamera(this.mouse, this.camera);
      const hits = this.raycaster.intersectObjects(this.pickTargets, false);
      const newId = hits.length > 0 ? this._getPickKey(hits[0].object.userData) : null;
      if (newId !== this.hoveredId) {
        this.hoveredId = newId;
        dom.style.cursor = newId ? 'pointer' : 'grab';
      }
    });
    dom.addEventListener('pointerup', (e) => {
      if (Math.hypot(e.clientX - downX, e.clientY - downY) > 7) return;
      const rect = dom.getBoundingClientRect();
      this.mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this.mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      this.raycaster.setFromCamera(this.mouse, this.camera);
      const hits = this.raycaster.intersectObjects(this.pickTargets, false);
      if (hits.length > 0) {
        const ud = hits[0].object.userData || {};
        if (ud.action === 'receptor-boat') {
          AudioFX?.play?.('click');
          App.openReceptorBoat();
          return;
        }
        if (ud.action === 'elective-boat') {
          AudioFX?.play?.('click');
          App.openElectiveBoat();
          return;
        }
        if (ud.islandId) {
          App.selectIsland(ud.islandId);
          return;
        }
      }
      App.closeInfoCard();
    });
  },

  onResize() {
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
  },

  applyQuality() {
    const { DB } = _deps;
    const q = DB.data.settings.quality;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, q === 'high' ? 2 : q === 'low' ? 1 : 1.5));
    this.renderer.shadowMap.enabled = q !== 'low';
  },

  animate() {
    requestAnimationFrame(() => this.animate());
    if (!this.active) return;

    const { DB } = _deps;
    const dt = Math.min(this.clock.getDelta(), 0.05);
    const t = this.clock.getElapsedTime();
    const art = this._art;
    const PI = Math.PI;

    art.timeUniform.value = t;
    if (this.oceanMat) this.oceanMat.uniforms.uTime.value = t;

    if (this.transitioning) {
      this.camera.position.lerp(this.camTargetPos, 0.08);
      this.controls.target.lerp(this.camTargetLook, 0.08);
      if (this.camera.position.distanceTo(this.camTargetPos) < 0.18) this.transitioning = false;
    }
    this.controls.update();

    this.clouds.forEach(c => {
      c.position.x += c.userData.speed;
      if (c.position.x > 62) c.position.x = -62;
    });

    art.sway.forEach((o, i) => {
      o.rotation.z = Math.sin(t * 1.4 + i) * 0.05;
    });
    art.boats.forEach(b => {
      const a = b.a + t * b.v;
      b.o.position.set(Math.cos(a) * b.r, Math.sin(t * 2 + b.a) * 0.06, Math.sin(a) * b.r);
      b.o.rotation.set(0, -a + (b.v < 0 ? PI : 0), Math.sin(t * 1.5 + b.a) * 0.06);
      const boatScale = this.hoveredId === b.id ? 1.18 : 1.0;
      b.o.scale.lerp(new THREE.Vector3(boatScale, boatScale, boatScale), 0.14);
    });
    if (art.receptorBoat) {
      art.receptorBoat.position.y = Math.sin(t * 1.8) * 0.09;
      art.receptorBoat.rotation.z = Math.sin(t * 1.3) * 0.05;
      art.receptorBoat.rotation.y = Math.PI * 0.35 + Math.sin(t * 0.6) * 0.04;
      const rs = this.hoveredId === 'receptor-boat' ? 1.18 : 1.0;
      art.receptorBoat.scale.lerp(new THREE.Vector3(rs, rs, rs), 0.14);
    }
    art.gulls.forEach(q => {
      const a = t * 0.35 + q.i * 1.7;
      const r = 5 + (q.i % 3) * 1.5;
      const f = Math.sin(t * 6 + q.i) * 0.5;
      q.o.position.set(q.x + Math.cos(a) * r, 8.5 + Math.sin(t + q.i), q.z + Math.sin(a) * r);
      q.o.rotation.y = -a;
      q.R.rotation.z = f;
      q.Lw.rotation.set(0, PI, f);
    });
    if (art.beam) art.beam.rotation.y = t * 0.8;

    if (this.particles && DB.data.settings.quality !== 'low') {
      const dummy = new THREE.Object3D();
      this.particles.userData.seeds.forEach((s, i) => {
        dummy.position.set(s.x, s.y + Math.sin(t * 1.1 + s.phase) * 0.45, s.z);
        dummy.rotation.y = t * 0.6 + s.phase;
        dummy.updateMatrix();
        this.particles.setMatrixAt(i, dummy.matrix);
      });
      this.particles.instanceMatrix.needsUpdate = true;
    }

    Object.entries(this.islandGroups).forEach(([id, entry]) => {
      const isHov = this.hoveredId === id || this.selectedId === id;
      const targetScale = isHov ? 1.045 : 1.0;
      entry.group.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.12);
      if (entry.ringMesh && entry.ringMesh.material.opacity > 0.01) {
        entry.ringMesh.material.opacity = 0.22 + (Math.sin(t * 2.2) * 0.5 + 0.5) * 0.28 + (isHov ? 0.25 : 0);
      }
      entry.animItems.forEach(a => {
        if (a.type === 'bobSpin') {
          a.mesh.position.y = a.baseY + Math.sin(t * 1.8 * a.speed) * 0.18;
          a.mesh.rotation.y += dt * 0.7 * a.speed;
        } else if (a.type === 'spinY') {
          a.mesh.rotation.y += dt * 0.8 * a.speed;
        } else if (a.type === 'bob') {
          a.mesh.position.y = a.baseY + Math.sin(t * 2.0 * a.speed) * (a.amp || 0.15);
        } else if (a.type === 'archOrbit') {
          const ang = (t * a.speed) % Math.PI;
          a.mesh.position.set(a.cx + Math.cos(ang) * a.r, a.cy + Math.sin(ang) * a.r, a.cz);
        }
      });
    });

    this.renderer.render(this.scene, this.camera);
    this.updateLabelsScreenPos();
  },

  updateLabelsScreenPos() {
    const { DB } = _deps;
    const layer = document.getElementById('labels-layer');
    const show = DB.data.settings.showLabels;
    layer.style.display = show ? 'block' : 'none';
    if (!show) return;

    const w = window.innerWidth;
    const h = window.innerHeight;
    const camDist = this.camera.position.length();
    this.labels.forEach(item => {
      if (item.type === 'cluster' && camDist < 34) {
        item.el.style.opacity = '0';
        item.el.style.pointerEvents = 'none';
        return;
      }
      _tmpVec.copy(item.pos).project(this.camera);
      if (_tmpVec.z > 1) {
        item.el.style.opacity = '0';
        item.el.style.pointerEvents = 'none';
        return;
      }
      item.el.style.opacity = '1';
      item.el.style.pointerEvents = item.type === 'cluster' ? 'none' : 'auto';
      item.el.style.left = `${(_tmpVec.x * 0.5 + 0.5) * w}px`;
      item.el.style.top = `${(-_tmpVec.y * 0.5 + 0.5) * h}px`;
    });
  }
};

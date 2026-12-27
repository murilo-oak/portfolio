// What every 3D scene of the site shares: loading the models, the camera and the light, and the drawing loop. THREE comes from lib/three.min.js.
import { calm, clamp } from './common.js';

const seen = el => {
  const r = el.getBoundingClientRect();
  return r.bottom > 0 && r.top < innerHeight;
};
export const prog = el => {
  const r = el.getBoundingClientRect(),
    d = r.height - innerHeight + 56;
  return d < 1 ? 0 : clamp((56 - r.top) / d);
};
export const tex = n =>
  new Promise((ok, no) =>
    new THREE.TextureLoader().load(
      `models/${n}.png`,
      t => {
        t.magFilter = THREE.NearestFilter;
        t.minFilter = THREE.LinearMipmapLinearFilter;
        t.flipY = false;
        t.wrapS = t.wrapT = THREE.RepeatWrapping;
        t.encoding = THREE.sRGBEncoding;
        ok(t);
      },
      0,
      no,
    ),
  );
// models/models.glb holds all the 3D models: a JSON part, with our own list of meshes in extras, then the numbers of each mesh.
export const loadModels = async () => {
  const res = await fetch('models/models.glb');
  if (!res.ok) throw Error('models ' + res.status);
  const buf = await res.arrayBuffer(),
    n = new DataView(buf).getUint32(12, true),
    list = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 20, n))).extras,
    out = {};
  let o = 28 + n;
  const take = (T, c) => {
    const a = new T(buf, o, c);
    o += a.byteLength;
    return a;
  };
  // Values are stored axis by axis: first every x, then every y. lo and step turn the whole numbers back into real sizes.
  const spread = (a, k, v, lo, step) => {
    const f = new Float32Array(v * k);
    for (let j = 0; j < k; j++) for (let i = 0; i < v; i++) f[i * k + j] = a[j * v + i] * step[j] + lo[j];
    return new THREE.BufferAttribute(f, k);
  };
  for (const name in list) {
    const g = (out[name] = new THREE.Group());
    for (const d of list[name]) {
      const P = take(Uint16Array, d.v * 3),
        U = take(Uint16Array, d.v * 2),
        I = take(Uint16Array, d.i),
        N = take(Int8Array, d.v * 3),
        geo = new THREE.BufferGeometry(),
        t = 1 / 127;
      o += o % 2;
      geo.setAttribute('position', spread(P, 3, d.v, d.p, d.p.slice(3)));
      geo.setAttribute('normal', spread(N, 3, d.v, [0, 0, 0], [t, t, t]));
      geo.setAttribute('uv', spread(U, 2, d.v, d.u, d.u.slice(2)));
      geo.setIndex(new THREE.BufferAttribute(I, 1));
      const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial());
      m.name = d.name;
      m.material.name = d.mat;
      new THREE.Matrix4().fromArray(d.m).decompose(m.position, m.quaternion, m.scale);
      g.add(m);
    }
  }
  return out;
};
export const skin = (o, f) => {
  o = o.clone();
  o.traverse(m => {
    if (m.isMesh) {
      m.material = f(m.material.name);
      m.castShadow = m.receiveShadow = true;
    }
  });
  return o;
};
export const lam = map => new THREE.MeshLambertMaterial({ map, alphaTest: 0.5 }),
  baked = map => new THREE.MeshLambertMaterial({ map, transparent: true });
export const shadeTex = n =>
  new Promise((ok, no) =>
    new THREE.TextureLoader().load(
      `models/shade-${n}.webp`,
      t => {
        t.flipY = false;
        if (n === 'run') t.wrapS = THREE.RepeatWrapping;
        ok(t);
      },
      0,
      no,
    ),
  );
// Size: half the view height in world units. ax, ay: where the origin sits on screen.
// box: the area the sun's shadow map covers [center x, half width, half height]. Leave it out when the shadows are pictures.
export function stage(cv, cam, size, at, box) {
  const r = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true });
  r.outputEncoding = THREE.sRGBEncoding;
  r.localClippingEnabled = true;
  r.shadowMap.enabled = !!box;
  r.shadowMap.type = THREE.PCFSoftShadowMap;
  const s = new THREE.Scene(),
    c = new THREE.OrthographicCamera(-1, 1, 1, -1, -200, 400);
  c.position.set(...cam);
  c.lookAt(0, 0, 0);
  // Same recipe as the game: a low, warm sun over a purple ambient. The sun also casts shadows here.
  s.add(new THREE.HemisphereLight(0xa99cc0, 0x8f6070, 0.72));
  const sun = new THREE.DirectionalLight(0xffd9a8, 1.75);
  sun.position.set((box ? box[0] : 0) + 22, 27, 42);
  sun.target.position.set(box ? box[0] : 0, 0, 0);
  s.add(sun, sun.target);
  sun.castShadow = !!box;
  if (box) {
    const sc = sun.shadow.camera;
    sc.left = -box[1];
    sc.right = box[1];
    sc.top = box[2];
    sc.bottom = -box[2];
    sc.near = 1;
    sc.far = 160;
    sun.shadow.mapSize.set(innerWidth < 760 ? 2048 : 4096, innerWidth < 760 ? 1024 : 2048);
    sun.shadow.bias = -0.0006;
    sun.shadow.normalBias = 0.04;
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(400, 400),
      new THREE.ShadowMaterial({ color: 0x4a2a4a, opacity: 0.34 }),
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = 0.03;
    floor.receiveShadow = true;
    s.add(floor);
  }
  let W = 0,
    H = 0;
  // fit: match the canvas to its box on the page
  const fit = () => {
    const w = cv.clientWidth,
      h = cv.clientHeight;
    if (w && h && (w !== W || h !== H)) {
      W = w;
      H = h;
      r.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
      r.setSize(w, h, false);
      const z = size(w, h),
        [ax, ay] = at(w, h),
        k = w / h;
      c.left = -2 * z * k * ax;
      c.right = 2 * z * k * (1 - ax);
      c.top = 2 * z * ay;
      c.bottom = -2 * z * (1 - ay);
      c.updateProjectionMatrix();
    }
    return w && h;
  };
  return {
    s,
    c,
    r,
    fit,
    draw() {
      if (fit()) r.render(s, c);
    },
  };
}

const scenes = [];
export const addScene = scene => scenes.push(scene);
// With reduced motion nothing runs by itself: a scene is drawn again only when something changes.
export function redraw(t = 0) {
  for (const s of scenes) if (seen(s.el)) s.draw(t);
}
export function start() {
  if (calm) {
    addEventListener('scroll', () => redraw(), { passive: true });
    addEventListener('resize', () => redraw());
    redraw();
    return;
  }
  requestAnimationFrame(function loop(t) {
    redraw(t);
    requestAnimationFrame(loop);
  });
}

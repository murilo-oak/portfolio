// The three 3D scenes of the home page: the street at the top, the building in "Your artistic vision" and the street in "Game running slow?".
import { calm, $, clamp, swipe, SHOW, show78 } from './common.js';
import { loadModels, tex, shadeTex, baked, stage, prog, addScene, redraw } from './scene.js';

// Bakes everything under a group into one mesh, so it costs one draw call.
function bake(o, mat) {
  o.updateMatrixWorld(true);
  const P = [],
    N = [],
    T = [],
    I = [],
    inv = o.matrixWorld.clone().invert(),
    v = new THREE.Vector3();
  o.traverse(m => {
    if (!m.isMesh) return;
    const a = m.geometry.attributes,
      x = inv.clone().multiply(m.matrixWorld),
      nx = new THREE.Matrix3().getNormalMatrix(x),
      off = P.length / 3;
    for (let i = 0; i < a.position.count; i++) {
      v.fromBufferAttribute(a.position, i).applyMatrix4(x);
      P.push(v.x, v.y, v.z);
      v.fromBufferAttribute(a.normal, i).applyMatrix3(nx).normalize();
      N.push(v.x, v.y, v.z);
      T.push(a.uv.getX(i), a.uv.getY(i));
    }
    for (const k of m.geometry.index.array) I.push(k + off);
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2));
  g.setIndex(I);
  const m = new THREE.Mesh(g, mat);
  m.castShadow = m.receiveShadow = true;
  return m;
}
const pop = t => {
  t = clamp(t);
  return t <= 0 ? 0 : t >= 1 ? 1 : 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2;
};

// models/atlas.png holds every texture, so a whole scene is one mesh with one material. Where each one sits, in pixels: x, y, width, height.
const ATLAS = {
  paint0: [32, 32, 128, 128],
  paint1: [224, 32, 128, 128],
  paint2: [416, 32, 128, 128],
  paint3: [608, 32, 128, 128],
  bike: [800, 32, 128, 128],
  player: [32, 224, 64, 64],
  bird: [160, 224, 64, 64],
  pole: [352, 240, 32, 32],
  road: [540, 220, 8, 8],
  line: [604, 220, 8, 8],
  shadow: [640, 208, 384, 288],
  blob: [16, 432, 128, 64],
};
// The sun and the camera never turn, so the shadows are pictures too: models/shade-*.webp. Red is the ground, green the buildings, blue the poles.
// Each pair turns a point of the scene into a point of its picture.
const SHADE = {
  street: [
    [0.008929, -0, 0.008929, 0.410714],
    [0, 0.051018, -0.043365, 0.255952],
  ],
  run: [
    [0.020933, -0, 0.020933, 0],
    [0, 0.051018, -0.043365, 0.255952],
  ],
  style: [
    [0.034493, 0, 0.034493, 0.634146],
    [0.018405, 0.049081, -0.018405, 0.416667],
  ],
};
// The camera never turns, so most triangles are never seen. One bit per triangle: 1 means the camera can see it.
const SEEN = {
  tall: 'w/8PAwwDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAeHiAgeEDOIAB+IH/Bzw8//8A8P/wwAw7AAM/AM/Qww8wAwAAAAAAAAAAAAAAAAAAAAAAAP///w/8/wED79///3/g/w8YeD8AAAAAAAAAAAAAAAAAAAAAAAAwA///wP8fMMD+Gfj/B/7/gAH2A/AMPwDwDD/8wPAAAAAAAADAAAAwAMAA////MDAw/////wDMDMzMzA==',
  low: 'AAAAAAAAAAAAAAAAAAAAAAAAwAz8/wP/f8AA+2fg/x/4/wMG2A8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAB4eICB4QM4gAF4gOcHPDz//wDw//DADDMAAz8Az9DDDzAAz9DD8P/DAMMMDwAAAAAAAAwAAAMADPD//w8AA/D///8PAAzAzA==',
  pole: 'wPMM8wD/DPwA8P//AwwPA88zzAP8M/ADwP//DzA8DDwtDw8PD8DT8vDw8AA8LQ8PDw/A0/Lw8PAAPC0PDw8Pw9Py8PDwMDwtDw8PD8PT8vDw8DA8LQ8PDw/D0/Lw8PAA',
  birdA: 'gANwAAB4Bgz/kAce5GfQ',
  birdB: '8I944CF+Bg44gAYAgGfA',
  bike: 'PMPDyEMBQPA7DMAPC8R/MA6ADw8AAAAAAAAAYDwAIIATwDzM8zM/P88DAwMAAMD/8fz/P8/DPAzPMAzAEHDD8AAAwOIwADBzDMMwzDEMw8zMwzDDMMAwyDA8AwCALI5PAMAPwDDAzAzz/P///8///zMA/D/B/v/////LDw8AwDgAAAAAAMADAAAAAAAAAAAAADAAAAAwz///AMAA8D8DwMwQzAMA//+//PAAAMwzAAAAAAA8AAAAAAAAAAAAAAAADA==',
  player:
    'w8PDw8PDAAAAAAIOPwDw8L88PDwP/AvPAwBAAQDAAIA4QCEUAwBwfpgA4H8AAAzMAPDMQwECDwz/AAAAAAAAwDzMwADAD8wA/wMPwAzM8AM=',
};
// What a corner of the mesh belongs to. The shader uses it to move, grow, hide or light it.
const FIXED = 0,
  FLAT = 1,
  BIKE = 2,
  HOUSE = 3,
  POSTER = 4,
  GROUND = 5,
  UNDER = 6,
  LIT = 7; // GROUND: where shadows fall. UNDER: the bike's own shadow. LIT: always in the sun.
// Collects models into one mesh. seen: the SEEN list to keep.
function mesher() {
  const P = [],
    N = [],
    T = [],
    K = [],
    E = [],
    I = [],
    v = new THREE.Vector3(),
    n = new THREE.Vector3();
  const add = (g, at, kind, { x = 0, id = 0, m = new THREE.Matrix4(), seen } = {}) => {
    const a = g.attributes,
      ix = g.index.array,
      nm = new THREE.Matrix3().getNormalMatrix(m),
      bits = seen && atob(SEEN[seen]),
      to = new Map();
    for (let t = 0; t < ix.length / 3; t++) {
      if (bits && !((bits.charCodeAt(t >> 3) >> (t & 7)) & 1)) continue;
      // The piece of the atlas this triangle may use. Without it, edge pixels pick up the neighbor's color and show as dots.
      const px = [0, 1, 2].map(k => at[0] + a.uv.getX(ix[t * 3 + k]) * at[2]),
        py = [0, 1, 2].map(k => at[1] + a.uv.getY(ix[t * 3 + k]) * at[3]),
        lim = (p, size) => {
          const lo = Math.min(...p),
            hi = Math.max(...p),
            e = Math.min(0.02, (hi - lo) / 2);
          return [(lo + e) / size, (hi - e) / size];
        };
      const [l, ri] = lim(px, 1024),
        [tp, bo] = lim(py, 512);
      for (let k = 0; k < 3; k++) {
        const c = ix[t * 3 + k],
          key = c + ' ' + l + ' ' + ri + ' ' + tp + ' ' + bo;
        let o = to.get(key);
        if (o === undefined) {
          to.set(key, (o = P.length / 3));
          E.push(l, tp, ri, bo);
          v.fromBufferAttribute(a.position, c).applyMatrix4(m);
          n.fromBufferAttribute(a.normal, c).applyMatrix3(nm).normalize();
          P.push(v.x, v.y, v.z);
          N.push(n.x, n.y, n.z);
          T.push((at[0] + a.uv.getX(c) * at[2]) / 1024, (at[1] + a.uv.getY(c) * at[3]) / 512);
          K.push(kind, x, id);
        }
        I.push(o);
      }
    }
  };
  const done = mat => {
    const g = new THREE.BufferGeometry();
    for (const [k, a, z] of [
      ['position', P, 3],
      ['normal', N, 3],
      ['uv', T, 2],
      ['part', K, 3],
      ['edge', E, 4],
    ])
      g.setAttribute(k, new THREE.Float32BufferAttribute(a, z));
    g.setIndex(I);
    const m = new THREE.Mesh(g, mat);
    m.frustumCulled = false;
    return m;
  };
  return { add, done };
}
// One material for a whole scene. u: the values the shader reads. mode: GROW (houses pop up), SWAP (flat pictures on the left of the cut), CLAY (plain model on the left of the cut).
const place = `float kind=floor(part.x+.5);rim=edge;side=0.;dark=0.;lit=kind==1.||(kind>3.&&kind<7.)?0.:1.;
spot=vec2(dot(position,shadeA.xyz)+shadeA.w,dot(position,shadeB.xyz)+shadeB.w);
pick=kind==5.?vec3(1.,0.,0.):kind==3.?vec3(0.,1.,0.):kind==0.?vec3(0.,0.,1.):vec3(0.);
if(kind==5.)dark=1.;if(kind==6.)dark=2.;
#ifdef GROW
if(kind==3.){float s=grow[int(part.z+.5)];transformed=vec3(part.y+(position.x-part.y)*s,position.yz*s);}
if(kind==5.)dark=clamp(grow[int(part.z+.5)],.02,1.);
#endif
#ifdef SWAP
bool far=part.y-go>=swap;if(kind==3.&&far)side=1.;if(kind==4.){if(far)side=-1.;else transformed=vec3(0.);}
#endif
if(kind==2.)transformed.xy+=bike;if(kind==6.)transformed.x+=bike.x;
`;
const vars =
  'attribute vec3 part;attribute vec4 edge;varying vec4 rim;uniform float grow[14];uniform vec2 bike;uniform float go,swap;uniform vec4 shadeA,shadeB;varying float lit,side,dark;varying vec2 spot;varying vec3 pick;\n';
const put = (u, mode) => m => {
  m.defines = { ...m.defines, [mode]: 1 };
  m.onBeforeCompile = c => {
    Object.assign(c.uniforms, u);
    c.vertexShader = vars + c.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n' + place);
    c.fragmentShader =
      'uniform float cut;uniform sampler2D shade;varying vec4 rim;varying float lit,side,dark;varying vec2 spot;varying vec3 pick;\n' +
      c.fragmentShader
        .replace(
          '#include <map_fragment>',
          `if(side!=0.&&(gl_FragCoord.x<cut)==(side>0.))discard;
diffuseColor*=mapTexelToLinear(texture2D(map,clamp(vUv,rim.xy,rim.zw)));
#ifdef CLAY
if(gl_FragCoord.x<cut)diffuseColor=vec4(.6235,.6039,.5765,1.);
#endif`,
        )
        .replace(
          '#include <alphatest_fragment>',
          `float sun=1.-dot(1.-texture2D(shade,spot).rgb,pick);
if(dark>0.){diffuseColor=vec4(.2902,.1647,.2902,.34*(dark>1.5?diffuseColor.a:(1.-sun)*dark));if(diffuseColor.a<.004)discard;}
else{if(diffuseColor.a<.5)discard;diffuseColor.a=1.;}`,
        )
        .replace('* getShadowMask()', '* sun')
        .replace('#include <envmap_fragment>', 'outgoingLight=mix(diffuseColor.rgb,outgoingLight,lit);');
  };
  return m;
};
const uni = (shade, [a, b]) => ({
  shade: { value: shade },
  shadeA: { value: new THREE.Vector4(...a) },
  shadeB: { value: new THREE.Vector4(...b) },
  grow: { value: new Float32Array(14).fill(1) },
  bike: { value: new THREE.Vector2() },
  go: { value: 0 },
  swap: { value: 0 },
  cut: { value: 0 },
});
const quarter = o => {
  const g = new THREE.Group(),
    h = new THREE.Group();
  g.rotation.y = Math.PI / 2;
  g.add(o);
  h.add(g);
  return h;
};
const only = (o, f) => {
  o = o.clone();
  const out = [];
  o.traverse(m => {
    if (m.isMesh && !f(m.material.name)) out.push(m);
  });
  out.forEach(m => m.parent.remove(m));
  return o;
};
const at = (x, y, z, s = 1) =>
  new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion(), new THREE.Vector3(s, s, s));

const street = $('.street');
export async function buildHomeScenes() {
  const [
    { building_01: b1, building_02: b2, bikeV2: bikeG, power_pole: poleG, pidgeon: birdG },
    atlas,
    dayStreet,
    dayRun,
    dayStyle,
  ] = await Promise.all([loadModels(), tex('atlas'), ...['street', 'run', 'style'].map(shadeTex)]);
  // Each pole model holds three poles. Drop the third, because the next copy starts there.
  poleG.traverse(m => {
    if (!m.isMesh) return;
    const p = m.geometry.attributes.position,
      ix = m.geometry.index.array,
      keep = [];
    for (let k = 0; k < ix.length; k += 3)
      if (!m.name.startsWith('LightPole') || Math.min(p.getZ(ix[k]), p.getZ(ix[k + 1]), p.getZ(ix[k + 2])) < 5.5)
        keep.push(ix[k], ix[k + 1], ix[k + 2]);
    m.geometry.setIndex(keep);
  });
  const geo = o => bake(o).geometry,
    perch = a => {
      const g = new THREE.Group(),
        h = new THREE.Group(),
        b = birdG.clone();
      g.rotation.y = a;
      g.add(b);
      h.add(g);
      return geo(h);
    };
  const G = {
    tall: geo(b1),
    low: geo(b2),
    bike: geo(quarter(only(bikeG, n => n === 'bike'))),
    player: geo(quarter(only(bikeG, n => n !== 'bike'))),
    pole: geo(quarter(poleG)),
    birdA: perch(2.1),
    birdB: perch(2.6),
  };
  const PITCH = 11.943,
    ROW = [
      [1, 0],
      [0, 2],
      [1, 1],
      [0, 3],
      [1, 2],
      [0, 0],
      [1, 3],
    ];
  const strip = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2); // a flat patch of road
  const patch = (M, w, d, x, y, z, c) =>
    M.add(strip, ATLAS[c], FLAT, { m: new THREE.Matrix4().makeScale(w, 1, d).setPosition(x, y, z) });
  // Ground that only shows shadows, between x=a and x=b on the building line, slanted the way the sun falls
  const ground = (M, a, b, id = 0) => {
    const g = strip.clone(),
      p = g.attributes.position;
    for (let i = 0; i < 4; i++) {
      const z = p.getZ(i) < 0 ? -22 : 6;
      p.setXYZ(i, (p.getX(i) < 0 ? a : b) + (z * 22) / 42, -0.01, z);
    }
    M.add(g, ATLAS.road, GROUND, { id });
  };
  const under = (M, n, [x0, x1, z0, z1]) =>
    M.add(strip, ATLAS[n], UNDER, {
      m: new THREE.Matrix4().makeScale(x1 - x0, 1, z1 - z0).setPosition((x0 + x1) / 2, 0.05, (z0 + z1) / 2),
    });
  const rider = (M, y, z, s, x = 0, kind = BIKE) => {
    for (const n of ['bike', 'player']) M.add(G[n], ATLAS[n], kind, { seen: n, m: at(x, y, z, s) });
  };
  // Poles, wires and pigeons, from copy a to copy b
  const wires = (M, a, b) => {
    for (let i = a; i < b; i++) {
      M.add(G.pole, ATLAS.pole, FIXED, { m: at(-16 + i * PITCH, 0, 5.2).multiply(at(0, 1.35, -6.68)), seen: 'pole' });
      const n = i & 1 ? 'birdB' : 'birdA';
      M.add(G[n], ATLAS.bird, FIXED, { m: at(-13 + i * PITCH, 5.35, 5.2 + (i & 1 ? 0.7 : -0.6), 1.9), seen: n });
    }
  };
  {
    // The street
    // in a narrower window the houses step down and to the right, away from the links
    const near = w => Math.min(1, Math.max(0, (1500 - w) / 300)),
      // phones and upright tablets: the text goes above the street, and the bike rides below the houses
      upright = (w, h) => w < 760 || w < h * 1.3;
    const S = stage(
        $('#street'),
        [-20, 17, 20],
        (w, h) => (upright(w, h) ? 16.6 : 12.5 + 2 * near(w)),
        (w, h) =>
          upright(w, h)
            ? [
                0.45,
                Math.min(
                  0.86,
                  Math.max(
                    0.72,
                    ($('.street .acts').getBoundingClientRect().bottom -
                      $('.street .words').getBoundingClientRect().top) /
                      h +
                      0.262,
                  ),
                ),
              ]
            : [0.62 + 0.09 * near(w), 0.66 + 0.06 * near(w)],
      ),
      u = uni(dayStreet, SHADE.street),
      M = mesher(),
      X = [-1, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(i => -6.1 + i * 6.9);
    patch(M, 400, 7, 0, -0.03, 9.2, 'road');
    for (let i = 0; i < 50; i++) patch(M, 1.6, 0.28, -70 + i * 4, 0, 9.2, 'line');
    for (let i = 0; i < 14; i++) {
      const [t, k] = ROW[i % 7],
        n = t ? 'tall' : 'low',
        x = X[i];
      M.add(G[n], ATLAS['paint' + k], HOUSE, { seen: n, m: at(x, 0, 0), x, id: i });
    }
    wires(M, 0, 8);
    const box = new THREE.Box3().setFromObject(bikeG),
      mid = (box.min.x + box.max.x) / 2;
    rider(M, -0.02 * 1.75, 9.6 + mid * 1.75, 1.75);
    // Slanted strips of ground, one per building, so each shadow appears together with its building. Drawn last, over the dark shop doors.
    X.forEach((x, i) => ground(M, i ? x - 3.45 : -60, i < 13 ? x + 3.45 : 140, i));
    under(M, 'shadow', [-4.649051, 3.046001, 3.868081, 10.164711]);
    S.s.add(M.done(put(u, 'GROW')(baked(atlas))));
    let was = '',
      last = 0;
    const camX = S.c.position.x,
      up = new Array(14).fill(0);
    const words = $('.street .words'),
      cv = $('#street'),
      // where the bike rides, seen from the camera: further back in a squarer window, so it stays in view
      rideAt = (w, h) => (upright(w, h) ? -5 + e * 2 : 3 - Math.max(0, 1.6 - w / h) * 10 + e * 5);
    let e = 0,
      start = 0;
    addScene({
      el: street,
      draw(t) {
        const p = calm ? 0 : prog(street);
        e += (p - e) * (calm ? 1 : 0.14);
        if (!start) start = t || 1;
        if (Math.abs(p - e) < 0.0004) e = p;
        const go = e * 28;
        S.c.position.x = camX + go;
        const dt = Math.min(60, t - last);
        last = t;
        let grown = '';
        X.forEach((x, i) => {
          const on = x < go + 21 && t - start > i * 110;
          up[i] = clamp(up[i] + (on ? dt : -dt) / 420);
          const k = calm ? 1 : pop(up[i]);
          u.grow.value[i] = k || 0.001;
          grown += k.toFixed(3) + ' ';
        });
        // Nothing changed since the last frame: skip it, so an idle page costs no GPU time.
        const now = grown + e + innerWidth + 'x' + innerHeight;
        if (now === was) return;
        was = now;
        u.bike.value.set(go + rideAt(cv.clientWidth, cv.clientHeight), Math.abs(Math.sin(go * 2.2)) * 0.05);
        words.style.transform = `translateY(${-e * innerHeight * 0.55}px)`;
        words.style.opacity = 1 - clamp((e - 0.14) * 3);
        words.style.visibility = e > 0.48 ? 'hidden' : '';
        S.draw();
      },
    });
  }
  {
    // Careless or careful speed-up: one street on a loop. Left of the cut, far buildings are flat pictures that turn into 3D in plain sight.
    const cv = $('#runCv'),
      box = cv.closest('.cmp'),
      S = stage(
        cv,
        [-20, 17, 20],
        (w, h) => (w < 500 ? 6 : 6.6),
        () => [0.46, 0.6],
      ),
      u = uni(dayRun, SHADE.run),
      M = mesher(),
      LOOP = PITCH * 4;
    patch(M, 400, 7, 0, -0.03, 9.2, 'road');
    for (let i = 0; i < 32; i++) patch(M, 1.6, 0.28, -28 + (i * LOOP) / 12, 0, 9.2, 'line');
    // The flat pictures were taken at 44 pixels wide and from the wrong angle on purpose, like a bad impostor.
    const back = S.c.getWorldDirection(new THREE.Vector3()).negate(),
      rise = new THREE.Vector3(0, 1, 0).applyQuaternion(S.c.quaternion).y,
      card = new THREE.PlaneGeometry(1, 1);
    for (let i = 0; i < 16; i++) {
      const [t, k] = ROW[i % 7],
        n = t ? 'tall' : 'low',
        x = -27 + (i * LOOP) / 7,
        g = G[n],
        m = at(x, 0, 0);
      M.add(g, ATLAS['paint' + k], HOUSE, { seen: n, m, x });
      g.computeBoundingBox();
      const c = g.boundingBox.getCenter(new THREE.Vector3()),
        v = g.boundingBox.getSize(new THREE.Vector3()),
        W = v.x * 1.12,
        H = v.y * 0.95 + v.z * 0.3,
        h = t ? 58 : 45;
      c.addScaledVector(back, Math.max(0, ((H / 2) * rise - c.y + 0.1) / back.y));
      c.x += x;
      M.add(card, [16 + 64 * (i % 7), 336 + h, 44, -h], POSTER, {
        x,
        m: new THREE.Matrix4().compose(c, S.c.quaternion, new THREE.Vector3(W, H, 1)),
      });
    }
    wires(M, -8, 8);
    rider(M, 0, 9.4, 1.75);
    ground(M, -80, 140);
    under(M, 'blob', [-2.1, 2.1, 8.6, 9.8]);
    S.s.add(M.done(put(u, 'SWAP')(baked(atlas))));
    u.swap.value = calm ? -1 : 1.2;
    const x0 = S.c.position.x;
    let was = '',
      go = 8,
      last = 0;
    box.addEventListener('input', () => {
      if (calm) redraw();
    });
    box.addEventListener('pointermove', () => {
      if (calm) redraw();
    });
    addScene({
      el: cv,
      draw(t = 0) {
        const cut = parseFloat(box.style.getPropertyValue('--x') || 50) / 100,
          now = cv.clientWidth + 'x' + cv.clientHeight + ' ' + cut;
        if (calm && now === was) return;
        was = now;
        go = (go + Math.min(100, t - last) * 0.013) % LOOP;
        last = t;
        S.c.position.x = x0 + go;
        u.go.value = go;
        u.bike.value.set(go, Math.abs(Math.sin(t * 0.012)) * 0.07);
        S.fit();
        u.cut.value = cut * cv.width;
        S.draw();
      },
    });
  }
  {
    // Main service: the same scene as a plain model and with its style, split by a divider that only the visitor moves
    const cv = $('#styleCv'),
      line = $('#cutLine'),
      S = stage(
        cv,
        [-20, 15, 20],
        (w, h) => Math.max(4.9, (5.1 * h) / w),
        () => [0.54, 0.77],
      ),
      u = uni(dayStyle, SHADE.style),
      M = mesher();
    M.add(G.tall, ATLAS.paint0, FIXED, { seen: 'tall', m: at(-0.6, 0, -1.2) });
    // Pigeons on the roof, on a ledge and on the ground: [turn, x, y, z, size]. A turn of 2.36 looks straight at the camera, so they all stay off it.
    // The one on the ledge stands sideways, because the ledge is too narrow for its tail.
    for (const [a, x, y, z, s = 1.5] of [
      [2.95, -2.67, 6.37, -1.3],
      [1.8, 0.9, 6.37, 0.26],
      [1.8, -1.3, 4.03, 0.66, 1.3],
      [1.75, 0.3, 0, 1.75],
    ])
      M.add(perch(a), ATLAS.bird, LIT, { m: at(x, y + 0.187 * s, z, s) });
    ground(M, -60, 60);
    under(M, 'blob', [-0.35, 1.15, 1.35, 2.15]);
    S.s.add(M.done(put(u, 'CLAY')(baked(atlas))));
    const REST = 0.42;
    let to = REST,
      wait,
      used = false,
      t0 = 0,
      seenAt = '',
      e = REST; // at rest most of the building has its style
    const hold = x => {
        used = true;
        t0 = 0;
        clearTimeout(wait);
        const r = cv.getBoundingClientRect();
        to = clamp((x - r.left) / r.width, 0.04, 0.96);
        if (calm) redraw();
      },
      back = ms => {
        clearTimeout(wait);
        wait = setTimeout(() => {
          to = REST;
          if (calm) redraw();
        }, ms);
      };
    swipe(cv, hold, () => back(1800));
    cv.addEventListener('pointermove', v => {
      if (v.pointerType === 'mouse') hold(v.clientX);
    });
    cv.addEventListener('pointerleave', v => {
      if (v.pointerType === 'mouse') back(500);
    });
    if (!calm)
      new IntersectionObserver(
        v => {
          if (used) return;
          clearTimeout(wait);
          if (v[0].isIntersecting) wait = setTimeout(() => (t0 = performance.now()), 500);
          else {
            t0 = 0;
            e = to = REST;
          }
        },
        { threshold: 0.6 },
      ).observe(cv);
    addScene({
      el: cv,
      draw() {
        const r = cv.getBoundingClientRect();
        if (t0) {
          const k = clamp((performance.now() - t0) / SHOW);
          e = to = show78(k, REST * 100) / 100;
          if (k === 1) t0 = 0;
        }
        e += (to - e) * (calm ? 1 : 0.16);
        if (Math.abs(to - e) < 0.001) e = to;
        const now = e + ' ' + r.width + 'x' + r.height;
        if (now === seenAt) return;
        seenAt = now;
        line.style.left = e * 100 + '%';
        S.fit();
        u.cut.value = e * cv.width;
        S.draw();
      },
    });
  }
}

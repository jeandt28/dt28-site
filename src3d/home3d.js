// DT28 — cena 3D da página inicial (gera /home3d.js, veja src3d/LEIA-ME.md)
import {
  WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, InstancedMesh, Object3D, Color, Vector2, Vector3,
  MeshStandardMaterial, MeshBasicMaterial, BoxGeometry, CylinderGeometry, PlaneGeometry, LatheGeometry, TorusGeometry,
  ExtrudeGeometry, Shape, Path, Matrix4, DirectionalLight, SpotLight, PMREMGenerator, ACESFilmicToneMapping,
  PCFSoftShadowMap, DoubleSide, Raycaster
} from 'three';
import letras from './letras.json';

const palco = document.querySelector('[data-palco]');
const canvas = document.querySelector('[data-cena]');
const parado = matchMedia('(prefers-reduced-motion: reduce)').matches;

function iniciar() {
  let renderer;
  try { renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); }
  catch (e) { return; }
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFSoftShadowMap;

  const cena = new Scene();
  cena.background = new Color(0x050505);
  const cam = new PerspectiveCamera(32, 1, 0.1, 120);

  // Reflexos: barras de luz de oficina num ambiente escuro
  {
    const amb = new Scene(); amb.background = new Color(0x15171a);
    const barra = (x, y, z, w, h, cor, f) => {
      const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ color: new Color(cor).multiplyScalar(f), side: DoubleSide }));
      m.position.set(x, y, z); m.lookAt(0, 0, 0); amb.add(m);
    };
    barra(0, 9, 2, 14, 1.6, 0xffffff, 9); barra(-3, 8, -5, 12, 1.2, 0xffffff, 6);
    barra(-9, 2, 4, 2, 9, 0xeaf0ff, 5); barra(9, 3, 3, 1.4, 8, 0xffffff, 6);
    barra(3, 2, 10, 9, 4, 0xffffff, 1.5); barra(-10, 1, -3, 6, 4, 0xffffff, 1.5); barra(-4, 2, -10, 8, 3, 0xffffff, 1.5); barra(-6, -5, 6, 4, 2, 0xd6001c, 2);
    barra(0, -8, 0, 18, 18, 0xa9abac, .35);
    const pm = new PMREMGenerator(renderer);
    cena.environment = pm.fromScene(amb, 0.02).texture; pm.dispose();
  }
  const luz = new DirectionalLight(0xffffff, 2.2);
  luz.position.set(3, 9, 6); luz.castShadow = true;
  luz.shadow.mapSize.set(1024, 1024); luz.shadow.radius = 6; luz.shadow.bias = -0.0006; luz.shadow.normalBias = .02;
  Object.assign(luz.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 1, far: 26 });
  cena.add(luz);
  const foco = new SpotLight(0xffffff, 260, 40, .62, .9); foco.position.set(-3, 9, 3); foco.target.position.set(0, 0, -9);
  cena.add(foco, foco.target);

  // ---------- materiais ----------
  const M = (color, metalness, roughness, x) => new MeshStandardMaterial({ color, metalness, roughness, ...x });
  const aco = () => M(0xc6cacd, 1, .24), acoEsc = () => M(0x6d7174, 1, .38), aluminio = () => M(0xa8acae, .9, .5),
    preto = () => M(0x141516, .35, .5), vermelho = () => M(0xc4001a, .45, .32), atrito = () => M(0x4a2f22, .1, .85), latao = () => M(0xb98d4c, 1, .35);

  const mk = (g, m) => { const o = new Mesh(g, m); o.castShadow = o.receiveShadow = true; return o; };
  const ext = (s, depth, b = .02, seg = 2) => {
    const g = new ExtrudeGeometry(s, { depth, bevelEnabled: b > 0, bevelSize: b, bevelThickness: b, bevelSegments: seg, curveSegments: 40 });
    g.translate(0, 0, -depth / 2); return g;
  };
  const furo = (s, r, x = 0, y = 0) => { const p = new Path(); p.absarc(x, y, r, 0, Math.PI * 2, true); s.holes.push(p); };

  // Dente com flanco curvo; int = coroa com dentes para dentro
  function dentes(alvo, n, m, int) {
    const rp = n * m / 2, ra = int ? rp - m * .95 : rp + m * .95, rf = int ? rp + m * 1.15 : rp - m * 1.15, p = Math.PI * 2 / n;
    const perfil = [[-.36, rf], [-.27, rf + (rp - rf) * .55], [-.235, rp], [-.15, rp + (ra - rp) * .7], [-.1, ra], [.1, ra], [.15, rp + (ra - rp) * .7], [.235, rp], [.27, rf + (rp - rf) * .55], [.36, rf]];
    for (let i = 0; i < n; i++) for (let k = 0; k < perfil.length; k++) {
      const a = (i + perfil[k][0]) * p, r = perfil[k][1], x = Math.cos(a) * r, y = Math.sin(a) * r;
      (i || k) ? alvo.lineTo(x, y) : alvo.moveTo(x, y);
    }
    alvo.closePath(); return alvo;
  }

  // ---------- peças ----------
  const conjunto = new Group(); cena.add(conjunto);
  const partes = {};
  const parte = (nome, montada, explodida) => {
    const g = new Group(); conjunto.add(g);
    return partes[nome] = { g, montada: new Vector3(...montada), explodida: new Vector3(...explodida), brilho: 1, mats: [] };
  };

  // Planetárias
  const MOD = .075, NS = 16, NP = 12, NR = 40, OP = (NS + NP) * MOD / 2;
  const pl = parte('planetarias', [0, 0, .45], [0, 0, 0]);
  const coroa = new Group(), sol = new Group(), porta = new Group(), planetas = [];
  {
    const s = new Shape(); s.absarc(0, 0, 1.86, 0, Math.PI * 2, false);
    s.holes.push(dentes(new Path(), NR, MOD, true));
    coroa.add(mk(ext(s, .5, .025), aco()));
    // estrias externas da coroa
    const nE = 44, ie = new InstancedMesh(new BoxGeometry(.07, .12, .44), acoEsc(), nE), o = new Object3D();
    for (let i = 0; i < nE; i++) { const a = i / nE * 6.28318; o.position.set(Math.cos(a) * 1.9, Math.sin(a) * 1.9, 0); o.rotation.z = a; o.updateMatrix(); ie.setMatrixAt(i, o.matrix); }
    ie.castShadow = true; coroa.add(ie);
    const ss = dentes(new Shape(), NS, MOD); furo(ss, .3);
    sol.add(mk(ext(ss, .56, .02), vermelho()));
    const eixo = mk(new CylinderGeometry(.27, .27, 1.3, 40), aco()); eixo.rotation.x = Math.PI / 2; sol.add(eixo);
    const cub = mk(new CylinderGeometry(.13, .13, 1.34, 6), preto()); cub.rotation.x = Math.PI / 2; sol.add(cub);
    const sp = dentes(new Shape(), NP, MOD); furo(sp, .17);
    const gp = ext(sp, .48, .02), mp = aco();
    for (let i = 0; i < 4; i++) { const p = new Group(); p.add(mk(gp, mp)); planetas.push(p); pl.g.add(p); }
    // porta-planetas (atrás) e pinos
    const pp = new Shape(); pp.absarc(0, 0, 1.36, 0, Math.PI * 2, false); furo(pp, .42);
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4; furo(pp, .2, Math.cos(a) * 1.0, Math.sin(a) * 1.0); }
    const d = mk(ext(pp, .1, .02), acoEsc()); d.position.z = -.38; porta.add(d);
    for (let i = 0; i < 4; i++) {
      const a = i * Math.PI / 2, pin = mk(new CylinderGeometry(.15, .15, .78, 28), acoEsc()); pin.rotation.x = Math.PI / 2;
      pin.position.set(Math.cos(a) * OP, Math.sin(a) * OP, -.04); porta.add(pin);
      const tampa = mk(new CylinderGeometry(.07, .07, .8, 20), latao()); tampa.rotation.x = Math.PI / 2; tampa.position.copy(pin.position); porta.add(tampa);
    }
    pl.g.add(coroa, sol, porta);
  }

  const rot = (g) => { g.rotateX(Math.PI / 2); return g; }; // Lathe (eixo y) -> eixo z
  const lathe = (pts, m, ini = 0, arco = Math.PI * 2, seg = 80) => mk(rot(new LatheGeometry(pts.map(p => new Vector2(p[0], p[1])), seg, ini, arco)), m);

  // Conversor de torque
  const cv = parte('conversor', [0, 0, -2.05], [0, 0, -5.4]);
  {
    const perfil = []; for (let i = 0; i <= 24; i++) { const a = Math.PI * (i / 24); perfil.push([1.12 + Math.sin(a) * .66, -Math.cos(a) * .56]); }
    cv.g.add(lathe([[.001, -.5], [.4, -.5], [.55, -.44], [1.12, -.56]].concat(perfil).concat([[.55, .42], [.36, .46], [.34, .95], [.24, .95], [.24, .4]]), M(0x8f9497, 1, .3)));
    const solda = mk(new TorusGeometry(1.785, .035, 12, 90), latao()); cv.g.add(solda);
    for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28318, b = mk(new BoxGeometry(.34, .2, .1), acoEsc()); b.position.set(Math.cos(a) * 1.4, Math.sin(a) * 1.4, -.55); b.rotation.z = a; cv.g.add(b);
      const pf = mk(new CylinderGeometry(.06, .06, .16, 6), preto()); pf.rotation.x = Math.PI / 2; pf.position.set(Math.cos(a) * 1.4, Math.sin(a) * 1.4, -.62); cv.g.add(pf); }
    const aneis = [.7, .95]; aneis.forEach(r => { const t = mk(new TorusGeometry(r, .02, 8, 70), acoEsc()); t.position.z = -.53; cv.g.add(t); });
  }

  // Bomba de óleo
  const bo = parte('bomba', [0, 0, -1.22], [0, 0, -3.75]);
  {
    const s = new Shape(); s.absarc(0, 0, 1.7, 0, Math.PI * 2, false); furo(s, .4);
    for (let i = 0; i < 10; i++) { const a = i / 10 * 6.28318; furo(s, .065, Math.cos(a) * 1.55, Math.sin(a) * 1.55); }
    bo.g.add(mk(ext(s, .16, .02), aluminio()));
    const lob = new Shape(); for (let i = 0; i <= 160; i++) { const a = i / 160 * 6.28318, r = .72 + .07 * Math.cos(9 * a); i ? lob.lineTo(Math.cos(a) * r, Math.sin(a) * r) : lob.moveTo(r, 0); } furo(lob, .36);
    const l = mk(ext(lob, .14, .015), aco()); l.position.z = -.1; bo.g.add(l);
    const an = mk(new TorusGeometry(.98, .07, 14, 80), acoEsc()); an.position.z = -.09; bo.g.add(an);
  }

  // Embreagens: tambor + discos de atrito e aço
  const em = parte('embreagens', [0, 0, -.55], [0, 0, -1.95]);
  const discos = [];
  {
    em.g.add(lathe([[.42, .5], [1.56, .5], [1.64, .44], [1.64, -.32], [1.56, -.32], [1.56, .4], [.42, .4], [.42, .5]], acoEsc()));
    const at = atrito(), ac = aco();
    for (let i = 0; i < 8; i++) {
      const s = new Shape(), n = i % 2 ? 36 : 28, R = i % 2 ? 1.5 : 1.42, r = i % 2 ? 1.02 : .92;
      s.absarc(0, 0, R, 0, Math.PI * 2, false);
      const h = new Path(); for (let k = 0; k < n * 4; k++) { const a = k / (n * 4) * -6.28318, q = r + ((k % 4) < 2 ? 0 : .06); k ? h.lineTo(Math.cos(a) * q, Math.sin(a) * q) : h.moveTo(q, 0); } h.closePath(); s.holes.push(h);
      const d = mk(ext(s, .045, .008, 1), i % 2 ? ac : at); d.userData.i = i; discos.push(d); em.g.add(d);
    }
    const cubo = mk(new CylinderGeometry(.4, .4, .9, 48), aco()); cubo.rotation.x = Math.PI / 2; em.g.add(cubo);
  }

  // Eixo de saída
  const sa = parte('saida', [0, 0, 1.35], [0, 0, 1.75]);
  {
    sa.g.add(lathe([[.001, -.3], [1.05, -.3], [1.05, -.16], [.42, -.1], [.34, .1], [.34, 1.0], [.28, 1.06], [.001, 1.06]], aco()));
    const o = new Object3D(), ie = new InstancedMesh(new BoxGeometry(.05, .05, .6), acoEsc(), 24);
    for (let i = 0; i < 24; i++) { const a = i / 24 * 6.28318; o.position.set(Math.cos(a) * .345, Math.sin(a) * .345, .68); o.rotation.z = a; o.updateMatrix(); ie.setMatrixAt(i, o.matrix); }
    sa.g.add(ie);
  }

  // Corpo de válvulas
  const vb = parte('valvulas', [0, -1.92, -.1], [0, -2.75, 0]);
  const carretéis = [];
  {
    const s = new Shape(); const w = 1.25, h = 1.6, c = .16;
    s.moveTo(-w + c, -h); s.lineTo(w * .5, -h); s.lineTo(w * .62, -h + .3); s.lineTo(w, -h + .3); s.lineTo(w, h - c); s.lineTo(w - c, h); s.lineTo(-w * .4, h); s.lineTo(-w * .5, h - .25); s.lineTo(-w, h - .25); s.lineTo(-w, -h + c); s.closePath();
    const placa = (y, m, e) => { const g = ext(s, e, .02); g.rotateX(-Math.PI / 2); const o = mk(g, m); o.position.y = y; vb.g.add(o); };
    placa(-.13, aluminio(), .2); placa(.02, acoEsc(), .03); 
    const s2 = s.clone(); const canal = (x, y, l, a) => { const p = new Path(), r = .05, ca = Math.cos(a), sn = Math.sin(a); 
      [[-l, -r], [-l, r], [l, r], [l, -r]].forEach(([u, v], i) => { const X = x + u * ca - v * sn, Y = y + u * sn + v * ca; i ? p.lineTo(X, Y) : p.moveTo(X, Y); }); p.closePath(); s2.holes.push(p); };
    [[-.75, -.9, .3, 1.57], [-.45, -.75, .42, 1.57], [-.1, -1, .3, 0], [.02, -.72, .4, 0], [-.1, -.42, .26, 0], [-.8, .1, .34, 1.57], [-.5, .15, .3, 1.57], [.62, .3, .42, 1.57], [.88, .2, .5, 1.57], [.1, .15, .3, 0], [.1, .42, .34, 0], [-.25, .82, .4, 0], [-.2, 1.08, .32, 0], [.6, 1.05, .3, 1.57], [.35, -1.25, .2, 0]].forEach(a => canal(...a));
    const g2 = ext(s2, .17, .015); g2.rotateX(-Math.PI / 2); const t = mk(g2, aluminio()); t.position.y = .14; vb.g.add(t);
    const sol1 = vermelho(), sol2 = preto(), m3 = aco();
    for (let i = 0; i < 6; i++) { const z = -1.25 + i * .46, b = mk(new CylinderGeometry(.14, .14, .4, 28), i % 2 ? sol2 : sol1); b.rotation.z = Math.PI / 2; b.position.set(1.42, .0, z); vb.g.add(b);
      const p = mk(new CylinderGeometry(.075, .075, .34, 20), m3); p.rotation.z = Math.PI / 2; p.position.set(1.76, 0, z); vb.g.add(p); carretéis.push(p); }
    for (let i = 0; i < 10; i++) { const p = mk(new CylinderGeometry(.06, .06, .08, 6), preto()); p.position.set((i % 2 ? .36 : -.98) + (i > 5 ? .1 : 0), .26, -1.3 + Math.floor(i / 2) * .62); vb.g.add(p); }
  }

  // Módulo TCM
  const tc = parte('tcm', [0, 2.12, -.1], [0, 2.95, 0]);
  let led;
  {
    tc.g.add(mk(new BoxGeometry(1.7, .2, 1.3), aluminio()));
    const ie = new InstancedMesh(new BoxGeometry(.07, .2, 1.16), M(0x8b8f91, .9, .45), 11), o = new Object3D();
    for (let i = 0; i < 11; i++) { o.position.set(-.7 + i * .11, .17, 0); o.updateMatrix(); ie.setMatrixAt(i, o.matrix); } ie.castShadow = true; tc.g.add(ie);
    const con = mk(new BoxGeometry(.5, .32, .8), preto()); con.position.set(1.02, .02, 0); tc.g.add(con);
    const pin = new InstancedMesh(new BoxGeometry(.2, .03, .03), latao(), 24);
    for (let i = 0; i < 24; i++) { o.position.set(1.24, -.08 + (i % 3) * .09, -.3 + Math.floor(i / 3) * .086); o.updateMatrix(); pin.setMatrixAt(i, o.matrix); } tc.g.add(pin);
    led = mk(new BoxGeometry(.12, .03, .12), new MeshStandardMaterial({ color: 0x300005, emissive: 0xff1030, emissiveIntensity: 3 })); led.position.set(.66, .115, .45); tc.g.add(led);
    [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(([a, b]) => { const p = mk(new CylinderGeometry(.09, .09, .1, 6), acoEsc()); p.position.set(a * .72, .12, b * .72); tc.g.add(p); });
  }

  // Carcaça em corte
  const ca = parte('carcaca', [0, 0, 0], [0, 0, 6.6]);
  {
    const m = aluminio(); m.side = DoubleSide; m.roughness = .58; const arco = Math.PI * 1.32, ini = Math.PI * 1.73;
    const per = [[2.42, -2.75], [2.42, -2.6], [2.24, -2.55], [2.14, -1.35], [2.04, -1.1], [2.02, .95], [1.7, 1.25], [.85, 1.6], [.6, 1.75], [.6, 2.3], [.48, 2.3], [.48, 1.7], [.75, 1.5], [1.6, 1.15], [1.92, .88], [1.94, -1.12], [2.04, -1.4], [2.14, -2.6], [2.14, -2.75], [2.42, -2.75]];
    ca.g.add(lathe(per, m, ini, arco, 90));
    // faces do corte
    const s = new Shape(); per.forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y));
    const mc = vermelho(); mc.side = DoubleSide; mc.roughness = .5;
    [ini, ini + arco].forEach(a => { const g = ext(s, .012, 0); // plano (r, z)
      const f = mk(g, mc), x = Math.sin(a), y = Math.cos(a); // Lathe: x=r sin, z=r cos; depois rotateX(90): y=-z
      f.matrixAutoUpdate = false; f.matrix = new Matrix4().makeBasis(new Vector3(x, -y, 0), new Vector3(0, 0, 1), new Vector3(-y, -x, 0)); ca.g.add(f); });
    for (let i = 0; i < 9; i++) { const a = ini + .12 + i / 8 * (arco - .24), r = mk(new BoxGeometry(.1, .07, 2.3), m); const x = Math.sin(a), y = -Math.cos(a); r.position.set(x * 2.06, y * 2.06, -.1); r.rotation.z = Math.atan2(y, x); ca.g.add(r);
      const p = mk(new CylinderGeometry(.09, .09, .2, 6), acoEsc()); p.rotation.x = Math.PI / 2; p.position.set(x * 2.3, y * 2.3, -2.5); ca.g.add(p); }
  }

  Object.values(partes).forEach(p => p.g.traverse(o => { if (o.material && !p.mats.includes(o.material)) { p.mats.push(o.material); o.material.userData.cor = o.material.color.clone(); } }));

  // ---------- letras P R N D ----------
  const grupoLetras = new Group(); cena.add(grupoLetras);
  const L = []; {
    const E = 1 / 1000 * 1.72; let x = 0; const tilt = Math.tan(.2);
    for (const c of 'PRND') {
      const subs = []; let cur;
      for (const [op, ...a] of letras[c].d) {
        if (op === 'M') { cur = new Shape(); subs.push(cur); cur.moveTo(a[0] * E, a[1] * E); }
        else if (op === 'L') cur.lineTo(a[0] * E, a[1] * E);
        else if (op === 'Q') cur.quadraticCurveTo(...a.map(v => v * E));
        else if (op === 'C') cur.bezierCurveTo(...a.map(v => v * E));
      }
      const area = s => { const p = s.getPoints(8); let t = 0; p.forEach((q, i) => { const r = p[(i + 1) % p.length]; t += q.x * r.y - r.x * q.y; }); return Math.abs(t); };
      subs.sort((a, b) => area(b) - area(a)); const s = subs[0]; s.holes = subs.slice(1);
      const g = new ExtrudeGeometry(s, { depth: .42, bevelEnabled: true, bevelSize: .028, bevelThickness: .045, bevelSegments: 4, curveSegments: 18 });
      const w = letras[c].w * E; g.applyMatrix4(new Matrix4().makeShear(0, 0, tilt, 0, 0, 0)); g.translate(-w / 2, .03, -.21);
      const face = M(0xf2f4f5, .4, .25), lado = M(0x85898c, .9, .3), m = mk(g, [face, lado]);
      m.position.x = x + w / 2; x += w + .1; m.userData = { c, w }; L.push({ m, face, lado, v: 0, y: 0, a: 0 }); grupoLetras.add(m);
    }
    L.forEach(l => l.m.position.x -= x / 2); grupoLetras.userData.w = x;
  }
  const PRATA = new Color(0xf2f4f5), PRATA_L = new Color(0x85898c), VERM = new Color(0xe00020), VERM_L = new Color(0x6a000c);

  // ---------- oficina: piso epóxi cinza e parede preta ----------
  const piso = new Mesh(new PlaneGeometry(90, 40), M(0x33373a, 0, .4, { envMapIntensity: .5 })); piso.rotation.x = -Math.PI / 2; piso.receiveShadow = true; cena.add(piso);
  const parede = new Mesh(new PlaneGeometry(90, 30), M(0x0b0b0c, 0, .7, { envMapIntensity: .25 })); cena.add(parede);

  // ---------- quadros da câmera, um por painel de texto ----------
  // [azimute, elevação, distância, alvo x,y,z, explosão 0..1, foco, deslocamento x (desktop)]
  const largo = [
    [-.42, .1, 12.6, 0, -.75, 0, 1, null, .225],
    [-1.12, .2, 28, 0, .1, .9, 1, null, .2],
    [-2.32, .16, 11, 0, 0, -5.4, 1, 'conversor', .22],
    [-2.25, .2, 11, 0, 0, -2.2, 1, 'embreagens', .22],
    [-.42, .12, 10.5, 0, 0, 0, 1, 'planetarias', .23],
    [-.7, .72, 10.2, .1, -2.75, 0, 1, 'valvulas', .21],
    [.55, .5, 8.4, .2, 2.95, 0, 1, 'tcm', .21],
    [-1.02, .2, 15.5, 0, 0, -.25, 0, null, .21]
  ];
  const estreito = [
    [-.38, .08, 23.5, 0, -.75, 0, 1, null, 0], [-.8, .3, 47, 0, 0, .9, 1, null, 0], [-2.32, .16, 17, 0, 0, -5.4, 1, 'conversor', 0],
    [-2.25, .2, 17, 0, 0, -2.2, 1, 'embreagens', 0], [-.42, .12, 17, 0, 0, 0, 1, 'planetarias', 0], [-.7, .72, 17, .1, -2.75, 0, 1, 'valvulas', 0],
    [.55, .5, 12.5, .2, 2.95, 0, 1, 'tcm', 0], [-.95, .2, 25, 0, 0, -.25, 0, null, 0]
  ];

  const paineis = [...palco.querySelectorAll('[data-painel]')];
  const rotulos = [...palco.querySelectorAll('[data-rotulo]')];
  const botoes = [...palco.querySelectorAll('[data-marcha]')];
  const legenda = palco.querySelector('[data-marcha-legenda]');
  const TXT = {
    P: 'Estacionado. O câmbio trava a saída e o carro não sai do lugar.',
    R: 'Ré. O conjunto de engrenagens inverte o giro.',
    N: 'Neutro. O motor gira, mas a força não chega às rodas.',
    D: 'Em marcha. A força atravessa o câmbio e chega às rodas.'
  };
  let marcha = 'D', wS = 0, wC = 0, aS = 0, aC = 0, aR = 0, mexeu = false;
  function engatar(m, pessoa) {
    marcha = m; if (pessoa) mexeu = true;
    botoes.forEach(b => b.setAttribute('aria-pressed', b.dataset.marcha === m));
    if (legenda && pessoa) legenda.textContent = TXT[m];
    if (parado) pedir();
  }
  botoes.forEach(b => b.addEventListener('click', () => engatar(b.dataset.marcha, true)));

  let W = 1, H = 1, movel = false, tops = [];
  function medir() {
    const r = canvas.parentElement.getBoundingClientRect(); W = r.width; H = r.height; movel = W < 860;
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, movel ? 1.5 : 1.75)); renderer.setSize(W, H, false);
    cam.aspect = W / H; const base = palco.getBoundingClientRect().top + scrollY;
    tops = paineis.map(p => p.getBoundingClientRect().top + scrollY - base); tops.base = base; pedir();
  }
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), sm = x => { x = clamp(x); return x * x * (3 - 2 * x); }, mix = (a, b, t) => a + (b - a) * t;
  function alvoT() {
    const y = scrollY - tops.base; let i = 0; while (i < tops.length - 2 && y >= tops[i + 1]) i++;
    return i + sm(((y - tops[i]) / (tops[i + 1] - tops[i]) - .16) / .68);
  }

  let t = 0, px = 0, py = 0, mx = 0, my = 0, arrasto = 0, arrastando = null, visivel = true, tempo = 0, ult = 0;
  const v = new Vector3(), corTmp = new Color();
  function quadro(dt) {
    tempo += dt; const T = alvoT(); t = parado || quadro.fixo ? T : t + (T - t) * (1 - Math.exp(-dt * 7));
    const K = movel ? estreito : largo, i = Math.min(K.length - 2, Math.floor(t)), f = t - i, A = K[i], B = K[i + 1], k = n => mix(A[n], B[n], f);
    const surge = clamp(t), expl = k(6);

    // cinemática planetária: 16·sol + 40·coroa = 56·porta-planetas
    const alvo = { P: [0, 0], R: [1.5, -.42], N: [1.5, 0], D: [1.9, 1.9 * 16 / 56] }[marcha], q = 1 - Math.exp(-dt * 4);
    wS += (alvo[0] - wS) * q; wC += (alvo[1] - wC) * q;
    if (!parado) { aS -= wS * dt; aC -= wC * dt; aR -= (56 * wC - 16 * wS) / 40 * dt; }
    sol.rotation.z = aS; porta.rotation.z = aC; coroa.rotation.z = aR;
    planetas.forEach((p, n) => { const a = aC + n * Math.PI / 2; p.position.set(Math.cos(a) * OP, Math.sin(a) * OP, 0); p.rotation.z = a + Math.PI + (16 * (a - aS) - Math.PI) / 12; });
    sa.g.rotation.z = aC; cv.g.rotation.z = aS; em.g.rotation.z = aS * .6;
    const abre = clamp(1 - Math.abs(t - 3) * 1.1);
    discos.forEach(d => { d.position.z = -.26 + d.userData.i * .085 - (7 - d.userData.i) * .19 * sm(abre); });
    carretéis.forEach((c, n) => { c.position.x = 1.76 + Math.sin(tempo * 2.2 + n * 1.3) * .05; });
    led.material.emissiveIntensity = 1.2 + 2.6 * (.5 + .5 * Math.sin(tempo * 5));

    // posição e destaque das peças
    const fA = A[7], fB = B[7];
    for (const n in partes) {
      const p = partes[n]; v.lerpVectors(p.montada, p.explodida, expl);
      if (n !== 'planetarias') { const longe = 1 - sm(surge); v.multiplyScalar(1 + longe * 2.6); p.g.visible = surge > .02; }
      // na vez de uma peça, as outras abrem espaço
      const sai = (f2, nm) => !f2 || f2 === nm ? 0 : 1, af = mix(sai(fA, n), sai(fB, n), f);
      if (af) { v.z += Math.sign(p.explodida.z - (partes[fA || fB].explodida.z) || 1) * af * ({ carcaca: 9, saida: 9, conversor: 9, bomba: 9 }[n] || 1.5); if (n === 'valvulas') v.y -= af * 1.2; if (n === 'tcm') v.y += af * 2.5; if ((fA === 'valvulas' || fB === 'valvulas') && n !== 'valvulas') v.y += 3.6 * mix(+(fA === 'valvulas'), +(fB === 'valvulas'), f); if ((fA === 'tcm' || fB === 'tcm') && n !== 'tcm') v.y -= 3 * mix(+(fA === 'tcm'), +(fB === 'tcm'), f); }
      p.g.position.copy(v);
      const lum = mix(fA && fA !== n ? .16 : 1, fB && fB !== n ? .16 : 1, f);
      if (Math.abs(lum - p.brilho) > .002) { p.brilho = lum; p.mats.forEach(m => { m.color.copy(m.userData.cor).multiplyScalar(lum); m.envMapIntensity = lum; }); }
    }

    // letras: a marcha engatada sobe e fica vermelha
    const yPiso = mix(-2.95, -4.3, sm(surge)); piso.position.y = yPiso; piso.position.z = 6; parede.position.set(0, yPiso + 15, -11 - 5 * surge);
    grupoLetras.position.set(Math.sin(-.42) * 2.6, yPiso, Math.cos(-.42) * 2.6); grupoLetras.rotation.y = -.26; grupoLetras.scale.setScalar(.6);
    const some = sm(t * 1.8); grupoLetras.visible = some < .99; 
    L.forEach((l, n) => {
      const on = l.m.userData.c === marcha ? 1 : 0; l.v += ((on - l.y) * 90 - l.v * 11) * dt; l.y += l.v * dt; if (parado || quadro.fixo) { l.y = on; l.v = 0; } l.a += (on - l.a) * (parado || quadro.fixo ? 1 : 1 - Math.exp(-dt * 9));
      l.m.position.y = l.y * .16 - some * (2.2 + n * .25); l.m.position.z = l.y * .3; l.m.rotation.x = -some * 1.1;
      l.face.color.lerpColors(PRATA, VERM, l.a); l.lado.color.lerpColors(PRATA_L, VERM_L, l.a); l.face.metalness = .4 - .1 * l.a; l.face.emissive.setRGB(.28 * l.a, 0, .015 * l.a);
    });

    // câmera
    px += (mx - px) * (1 - Math.exp(-dt * 4)); py += (my - py) * (1 - Math.exp(-dt * 4)); if (!arrastando) arrasto *= Math.exp(-dt * 1.6);
    const az = k(0) + px * .13 + arrasto, el = clamp(k(1) - py * .07, .02, 1.2), d = k(2);
    v.set(k(3), k(4), k(5));
    cam.position.set(v.x + Math.sin(az) * Math.cos(el) * d, v.y + Math.sin(el) * d, v.z + Math.cos(az) * Math.cos(el) * d); 
    // a parede acompanha a câmera para o fundo nunca acabar
    parede.position.x = cam.position.x * 0; parede.rotation.y = az; parede.position.x = v.x - Math.sin(az) * (13 + 6 * surge); parede.position.z = v.z - Math.cos(az) * (13 + 6 * surge);
    foco.target.position.copy(parede.position); foco.target.position.y = 0; foco.position.set(cam.position.x * .5, 9, cam.position.z * .5);
    cam.lookAt(v);
    const dx = movel ? 0 : k(8) * W, dy = movel ? mix(.275, -.16, sm(surge)) * H : 0.02 * H;
    cam.setViewOffset(W, H, -dx, -dy, W, H); cam.updateProjectionMatrix();
    renderer.render(cena, cam);

    // rótulos da vista explodida
    const op = movel ? 0 : clamp(1 - Math.abs(t - 1) * 3.2);
    rotulos.forEach(r => { r.style.opacity = op; if (!op) return; const p = partes[r.dataset.rotulo]; v.copy(p.g.position); v.y += +r.dataset.alto || 0; v.project(cam); r.style.transform = `translate(${((v.x + 1) / 2 * W).toFixed(1)}px,${((1 - v.y) / 2 * H).toFixed(1)}px)`; });
    // botões acessíveis sobre as letras
    if (t < .3) L.forEach((l, n) => { const b = botoes[n]; l.m.updateWorldMatrix(true, false); const w = l.m.userData.w; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
      for (const cx of [-w / 2, w / 2 + .15]) for (const cy of [0, 1.25]) { v.set(cx, cy, .2).applyMatrix4(l.m.matrixWorld).project(cam); const X = (v.x + 1) / 2 * W, Y = (1 - v.y) / 2 * H; x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y); }
      b.style.transform = `translate(${x0.toFixed(1)}px,${y0.toFixed(1)}px)`; b.style.width = (x1 - x0).toFixed(1) + 'px'; b.style.height = (y1 - y0).toFixed(1) + 'px'; });
    botoes.forEach(b => b.hidden = t >= .3); document.body.classList.toggle('no-topo', t < .35);
  }

  let agendado = false;
  function pedir() { if (agendado) return; agendado = true; requestAnimationFrame(laco); }
  function laco(ts) { agendado = false; if (!visivel || document.hidden || window.__manual3d) { ult = 0; return; } const dt = ult ? Math.min(.05, (ts - ult) / 1000) : .016; ult = ts; quadro(dt); if (!parado) pedir(); }
  addEventListener('resize', medir); addEventListener('load', medir);
  document.addEventListener('visibilitychange', pedir);
  if (parado) addEventListener('scroll', pedir, { passive: true });
  new IntersectionObserver(e => { visivel = e[e.length - 1].isIntersecting; if (visivel) pedir(); }).observe(palco);

  if (matchMedia('(hover:hover)').matches) palco.addEventListener('pointermove', e => { mx = e.clientX / W * 2 - 1; my = e.clientY / H * 2 - 1; });
  const area = canvas.parentElement;
  area.addEventListener('pointerdown', e => { if (e.target.closest('button,a')) return; arrastando = { x: e.clientX, a: arrasto }; area.setPointerCapture(e.pointerId); });
  area.addEventListener('pointermove', e => { if (arrastando) { arrasto = arrastando.a - (e.clientX - arrastando.x) * .007; if (parado) pedir(); } });
  ['pointerup', 'pointercancel'].forEach(n => area.addEventListener(n, () => arrastando = null));

  medir(); t = alvoT();
  if (parado || t > .3) engatar('D'); else { engatar('P'); [['R', 900], ['N', 1700], ['D', 2500]].forEach(([m, ms]) => setTimeout(() => { if (!mexeu) engatar(m); }, ms)); }
  window.__cena3d = { quadro, engatar, medir, renderer };
  if (!window.__manual3d) quadro(.016);
  palco.classList.add('tem-3d'); pedir();
}
if (palco && canvas) iniciar();

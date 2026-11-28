import {
  AdditiveBlending, AnimationMixer, BackSide, Bone, Box3, NoColorSpace, Object3D, Quaternion, Euler, BufferAttribute, BufferGeometry, CatmullRomCurve3, Color, ConeGeometry, DirectionalLight, FogExp2, Group, HemisphereLight,
  IcosahedronGeometry, InstancedBufferAttribute, InstancedMesh, LinearSRGBColorSpace, Matrix4, Mesh, MeshBasicMaterial, MeshStandardMaterial, NormalBlending,
  PCFSoftShadowMap, PerspectiveCamera, PlaneGeometry, Points, Scene, ShaderMaterial, ShadowMaterial, Vector2, SphereGeometry, SubtractiveBlending, TorusGeometry, Vector3, WebGLRenderer,
} from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { BokehPass } from 'three/examples/jsm/postprocessing/BokehPass.js';
import { buildCast, buildRocket, buildWalker, buildWorld, type Anim } from './world';
import { ACCENT, ACCENT_LIGHT, CAM, GATES, NODE_COUNT, QUALITY, STATUS_RGB, STATUS_RGB_LIGHT, YOURS, YOURS_POS, clamp01, easeInOutCubic, makeBuilders, shared, type Audience } from './score';

export interface Handle { dispose(): void; pause(on: boolean): void }
type Level = 'full' | 'dpr' | 'lean' | 'calm';

/** Dark: additive light. Light: subtractive "ink" (dst * (1 - src)), so glows read as tinted ink on a bright sky. */
const LIGHT_GLSL = `uniform float uLight;
vec4 outc(vec3 c,float a){ if(uLight>.5){ float m=max(max(c.r,c.g),max(c.b,1e-4)); float sat=(m-min(min(c.r,c.g),c.b))/m; vec3 tint=mix(vec3(.38,.42,.5),c/m,sat); return vec4((1.-tint)*clamp(m*a,0.,1.),1.); } return vec4(c,a); }`;
const uTime = { value: 0 }, uLight = { value: 0 }, uDawn = { value: 0 }, uBoost = { value: 1 };
const lerp3 = (a: number[], b: number[], t: number) => a.map((v, i) => v + (b[i] - v) * t);
// horizon / zenith colours per theme: [start of the journey, dawn]
const HOR = { dark: [[0.07, 0.1, 0.22], [1, 0.5, 0.28]], light: [[0.95, 0.9, 0.88], [1, 0.8, 0.6]] };
const ZEN = { dark: [[0.02, 0.035, 0.1], [0.09, 0.17, 0.42]], light: [[0.56, 0.72, 0.98], [0.5, 0.72, 1]] };
type RGB = [number, number, number];

export function start(canvas: HTMLCanvasElement, onLevel: (l: Level) => void, forced = false): Handle {
  const mobile = matchMedia('(max-width: 800px)').matches;
  const renderer = new WebGLRenderer({ canvas, antialias: !mobile, powerPreference: 'high-performance' });
  renderer.outputColorSpace = LinearSRGBColorSpace; // author colours as plain 0..1 values; sky, ground and lit meshes then match
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFSoftShadowMap;
  let dprCap = mobile ? QUALITY.dprMobileCap : 2, usePost = !mobile; // film post stack on desktop only
  const composer = new EffectComposer(renderer);
  const setDpr = () => { renderer.setPixelRatio(Math.min(devicePixelRatio, dprCap)); composer.setPixelRatio(renderer.getPixelRatio()); };
  setDpr(); uLight.value = shared.light ? 1 : 0;
  const scene = new Scene(), fog = new FogExp2(0x000000, 0.0072); scene.fog = fog;
  const camera = new PerspectiveCamera(50, 1, 0.1, 800);
  const disposables: { dispose(): void }[] = [];
  const track = <T extends { dispose(): void }>(x: T) => (disposables.push(x), x);
  const accent = new Vector3(...ACCENT.student), fogV = new Vector3();

  // --- sky: gradient, sun, clouds, stars ---------------------------------------------------------
  const sunDir = new Vector3(0.1, -0.04, -1).normalize();
  const skyMat = track(new ShaderMaterial({
    side: BackSide, depthWrite: false, fog: false, uniforms: { uTime, uLight, uDawn, uSun: { value: sunDir }, uHor: { value: new Vector3() }, uZen: { value: new Vector3() } },
    vertexShader: `varying vec3 vD; void main(){ vD=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `uniform float uTime,uLight,uDawn; uniform vec3 uSun,uHor,uZen; varying vec3 vD;
      float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
      float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
      void main(){ vec3 d=normalize(vD); float y=max(d.y,0.); vec3 c=mix(uHor,uZen,pow(y,.42));
        float s=max(dot(d,normalize(uSun)),0.); c+=vec3(1.,.72,.38)*(pow(s,256.)*2.4+pow(s,14.)*.6*(.3+uDawn)+pow(s,3.)*.2*uDawn)*(1.-.45*uLight);
        vec2 p=d.xz/(d.y+.18)*1.4+vec2(uTime*.01,0.); float cl=(n(p)*.55+n(p*2.1)*.3+n(p*4.3)*.15); cl=smoothstep(.52,.85,cl)*smoothstep(.02,.22,d.y)*(1.-smoothstep(.55,.95,d.y));
        vec3 cc=mix(c*(uLight>.5?1.04:.55)+vec3(.04,.05,.09)*(1.-uLight),vec3(1.,.72,.55)*(uLight>.5?1.:.85),uDawn*.7*smoothstep(.0,.4,1.-d.y)); c=mix(c,cc,cl*.7);
        float st=step(.9984,h(floor(d.xy*vec2(260.)+floor(d.z*40.))))*(1.-uDawn)*step(.08,d.y)*(1.-uLight); c+=vec3(.8,.85,1.)*st*(.5+.5*sin(uTime*2.+d.x*90.));
        gl_FragColor=vec4(c,1.); }`,
  }));
  const sky = new Mesh(track(new SphereGeometry(450, 32, 16)), skyMat); sky.renderOrder = -10; sky.frustumCulled = false; scene.add(sky);
  // anamorphic lens streak on the sun
  const streak = new Mesh(track(new PlaneGeometry(300, 300)), track(new ShaderMaterial({
    transparent: true, depthWrite: false, depthTest: false, blending: AdditiveBlending, fog: false, uniforms: { uDawn, uLight },
    vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `uniform float uDawn,uLight; varying vec2 vUv; void main(){ vec2 q=vUv-.5; float r=length(q)*2.; float st=exp(-abs(q.y)*90.)*exp(-abs(q.x)*3.2)*.7; float a=(exp(-r*r*14.)*.6+st)*(.15+.85*uDawn)*(1.-.5*uLight); gl_FragColor=vec4(vec3(1.,.7,.4)*a,a); }`,
  })));
  streak.renderOrder = -9; streak.frustumCulled = false; scene.add(streak);

  // --- ground: road, grass, lane marks, horizon haze ----------------------------------------------
  const ground = new Mesh(track(new PlaneGeometry(600, 800).rotateX(-Math.PI / 2)), track(new ShaderMaterial({
    fog: false, uniforms: { uLight, uDawn, uFog: { value: fogV } },
    vertexShader: `varying vec3 vW; void main(){ vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,
    fragmentShader: `uniform float uLight,uDawn; uniform vec3 uFog; varying vec3 vW;
      void main(){ float ax=abs(vW.x); float road=1.-smoothstep(3.1,3.4,ax); float dash=step(.5,fract(vW.z/5.))*(1.-smoothstep(.1,.18,ax)); float edge=smoothstep(2.8,2.9,ax)*(1.-smoothstep(2.95,3.05,ax));
        vec3 grass=uLight>.5?vec3(.5,.66,.44):vec3(.025,.06,.07), rd=uLight>.5?vec3(.3,.31,.35):vec3(.04,.045,.065); vec3 c=mix(grass,rd,road); c+=(dash+edge)*road*(uLight>.5?vec3(.35):vec3(.3,.33,.4));
        c+=uFog*.18*uDawn*(uLight>.5?.4:1.); vec3 V=normalize(cameraPosition-vW); float fr=pow(1.-clamp(V.y,0.,1.),3.); c=mix(c,uFog,fr*.55);
        float d=length(vW-cameraPosition); c=mix(c,uFog,1.-exp(-d*d*.000052)); gl_FragColor=vec4(c,1.); }`,
  })));
  ground.position.z = -130; ground.frustumCulled = false; scene.add(ground);

  // --- lights ---------------------------------------------------------------------------------------
  const hemi = new HemisphereLight(0xffffff, 0x444444, 1), key = new DirectionalLight(0xffffff, 1), back = new DirectionalLight(0xffaa66, 1);
  scene.add(hemi, key, key.target, back, back.target);
  back.castShadow = true; back.shadow.mapSize.set(mobile ? 1024 : 2048, mobile ? 1024 : 2048); Object.assign(back.shadow.camera, { left: -26, right: 26, top: 26, bottom: -26, near: 1, far: 150 }); back.shadow.bias = -0.0006; back.shadow.normalBias = 0.05; back.shadow.radius = 3;
  const shadowCatcher = new Mesh(track(new PlaneGeometry(600, 800).rotateX(-Math.PI / 2)), track(new ShadowMaterial({ opacity: 0.5 }))); shadowCatcher.position.set(0, 0.03, -130); shadowCatcher.receiveShadow = true; shadowCatcher.frustumCulled = false; scene.add(shadowCatcher);

  // --- world: lit set pieces + emissive details + accent glow ---------------------------------------
  const w = buildWorld();
  const lambert = track(new MeshStandardMaterial({ vertexColors: true, roughness: 0.72, metalness: 0 })), accentMat = track(new MeshBasicMaterial({ color: 0xffffff })), glowMat = track(new MeshBasicMaterial({ vertexColors: true }));
  for (const m of [new Mesh(track(w.solid), lambert), new Mesh(track(w.glow), glowMat), new Mesh(track(w.accent), accentMat)]) { m.frustumCulled = false; m.castShadow = m.receiveShadow = m.material === lambert; scene.add(m); }
  const seal = new Mesh(track(new TorusGeometry(0.9, 0.07, 8, 40)), accentMat); seal.position.set(3.2, 3.9, GATES[2].z + 4.5); scene.add(seal);

  // --- cast (animated) ------------------------------------------------------------------------------------
  const SC = 1.25, cast = buildCast().map((c) => {
    const g = new Group(), b = new Mesh(track(c.body), lambert), r = new Mesh(track(c.armR), lambert), l = new Mesh(track(c.armL), lambert);
    r.position.set(0.215, 1.5, 0); l.position.set(-0.215, 1.5, 0); l.scale.x = -1; for (const m of [b, r, l]) m.castShadow = m.receiveShadow = true; g.add(b, r, l);
    g.position.set(c.x, 0.3, GATES[c.stage].z + c.z); g.rotation.y = c.ry; g.scale.setScalar(SC); scene.add(g); return { g, b, r, l, anim: c.anim as Anim, ph: c.x * 1.3, ry: c.ry };
  });
  const pose = (a: Anim, t: number, ph: number): [number, number] => {
    switch (a) {
      case 'type': return [-1.0 + Math.sin(t * 9 + ph) * 0.07, -1.0 + Math.sin(t * 9 + ph + 2) * 0.07];
      case 'hammer': return [-0.4 + Math.sin(t * 4.5 + ph) * 0.55, -0.6];
      case 'clip': return [-1.15, -0.75 + Math.sin(t * 2.4 + ph) * 0.25];
      case 'phone': return [-1.3 + Math.sin(t * 1.5 + ph) * 0.06, -0.15];
      case 'tablet': return [-1.15, -0.95 + Math.sin(t * 2 + ph) * 0.05];
      default: return [-0.2, -0.05 - Math.max(0, Math.sin(t * 1.2 + ph)) * 0.3];
    }
  };

  // --- real human models (CC0, Grab3D; simplified): replace the procedural stand-ins as each file loads ---------------
  const MODELS: (string | null)[] = ['hoodie-teen', 'construction-worker', 'scientist', 'man', 'elderly-woman', null, 'businessman', 'woman'];
  type Walk = { a: [number, number]; b: [number, number]; t: number; dir: number; heading: number };
  const humans: { root: Object3D; bones: { b: Bone; q: Quaternion; k: number }[]; ph: number; mixer?: AnimationMixer; walk?: Walk }[] = [], loader = new GLTFLoader(), STANCE = 0.25;
  const WALK: Record<string, [number, number] | undefined> = { man: [0, -6.5], 'elderly-woman': [3, 0], businessman: [3, 0], woman: [-3, 0] }; // second waypoint, relative to the start
  MODELS.forEach((name, i) => {
    const c = cast[i]; if (name === null) { c.g.visible = false; return; }
    loader.load(`${import.meta.env.BASE_URL}models/${name}.glb`, (gltf) => {
      const root = gltf.scene; root.updateMatrixWorld(true);
      root.traverse((o) => {
        const m = o as Mesh; if (!m.isMesh) return; m.castShadow = m.receiveShadow = true; m.frustumCulled = false;
        const mat = m.material as MeshStandardMaterial; if (mat.map) mat.map.colorSpace = NoColorSpace; mat.metalness = 0; mat.metalnessMap = null; mat.roughness = Math.max(mat.roughness, 0.6); mat.needsUpdate = true;
      });
      const clip = gltf.animations.find((a) => a.name === 'walk') ?? gltf.animations[0];
      const wp = WALK[name]; let mixer: AnimationMixer | undefined;
      if (clip) { mixer = new AnimationMixer(root); const act = mixer.clipAction(clip); act.play(); if (!wp) { act.paused = true; act.time = clip.duration * STANCE; } mixer.update(0); root.updateMatrixWorld(true); } // standers use a neutral frame of the walk cycle
      const box = new Box3().setFromObject(root), h = box.max.y - box.min.y, k = (1.75 * SC) / h;
      const holder = new Object3D(); holder.add(root); root.scale.multiplyScalar(k); root.position.y = -box.min.y * k; holder.position.copy(c.g.position); holder.rotation.y = c.ry; scene.add(holder);
      const bones: { b: Bone; q: Quaternion; k: number }[] = [];
      root.traverse((o) => { if ((o as Bone).isBone && /^(Spine02|Head|neck)$/.test(o.name)) bones.push({ b: o as Bone, q: o.quaternion.clone(), k: o.name === 'Head' ? 1 : 0.5 }); });
      humans.push({ root: holder, bones: wp ? [] : bones, ph: i * 1.7, mixer: wp ? mixer : undefined, walk: wp ? { a: [c.g.position.x, c.g.position.z], b: [c.g.position.x + wp[0], c.g.position.z + wp[1]], t: Math.random() * 0.4, dir: 1, heading: c.ry } : undefined }); c.g.visible = false;
    }, undefined, () => { /* keep the procedural stand-in */ });
  });
  const qe = new Quaternion(), ee = new Euler();

  // --- background crowd: ~100 extras of real scale, walking the campus paths or standing in groups (ONE InstancedMesh) ---
  const m4 = new Matrix4(), col = new Color(), EXTRAS = 76, rr = (a: number, b: number) => a + Math.random() * (b - a);
  const wg = track(buildWalker()), crowd = new InstancedMesh(wg, undefined, EXTRAS);
  const aPants = new Float32Array(EXTRAS * 3), aSkin = new Float32Array(EXTRAS * 3), aMove = new Float32Array(EXTRAS * 3);
  const TOPS = [[0.9, 0.9, 0.92], [0.16, 0.5, 0.95], [0.9, 0.35, 0.3], [0.95, 0.8, 0.25], [0.3, 0.7, 0.5], [0.72, 0.4, 0.9], [0.15, 0.16, 0.2], [0.9, 0.55, 0.2]], PANTS = [[0.15, 0.18, 0.3], [0.2, 0.2, 0.24], [0.45, 0.38, 0.3], [0.1, 0.1, 0.12]];
  const SKINS = [[0.93, 0.76, 0.62], [0.78, 0.56, 0.42], [0.55, 0.38, 0.28], [0.38, 0.25, 0.18]];
  for (let i = 0; i < EXTRAS; i++) {
    const side = Math.random() < 0.5 ? -1 : 1, standing = i >= 44, finale = i >= 64, x = side * (finale ? rr(5, 13) : rr(5.4, 11)), z = finale ? GATES[4].z + rr(-2, 12) : rr(-245, 8);
    crowd.setMatrixAt(i, m4.makeTranslation(x, 0, z)); const tp = TOPS[i % 8], pt = PANTS[(i * 3) % 4], sk = SKINS[(i * 5) % 4];
    crowd.setColorAt(i, col.setRGB(tp[0], tp[1], tp[2])); aPants.set(pt, i * 3); aSkin.set(sk, i * 3);
    aMove.set([Math.random() < 0.5 ? -1 : 1, standing ? 0 : rr(0.7, 1.1), Math.random()], i * 3);
  }
  wg.setAttribute('aPants', new InstancedBufferAttribute(aPants, 3)); wg.setAttribute('aSkin', new InstancedBufferAttribute(aSkin, 3)); wg.setAttribute('aMove', new InstancedBufferAttribute(aMove, 3));
  crowd.material = track(new ShaderMaterial({
    uniforms: { uTime, uLight, uDawn, uFogC: { value: fogV } },
    vertexShader: `attribute vec2 aMeta; attribute vec3 aPants,aSkin,aMove; uniform float uTime; varying vec3 vC,vP,vS,vN; varying float vId,vD;
      void main(){ vec3 p=position, n=normal; float id=aMeta.x, side=aMeta.y, spd=aMove.y, mv=step(.01,spd); float ph=uTime*spd*3.4+aMove.z*6.28, sw=sin(ph)*mv+sin(uTime*.9+aMove.z*9.)*.04*(1.-mv);
        if((id>2.5&&id<3.5)||(id>4.5&&id<5.5)){ float a=sw*side*.55; vec2 q=p.yz-vec2(.92,0.); p.yz=vec2(q.x*cos(a)-q.y*sin(a),q.x*sin(a)+q.y*cos(a))+vec2(.92,0.); }
        if((id>3.5&&id<4.5)||id>5.5){ float a=-sw*side*.5; vec2 q=p.yz-vec2(1.5,0.); p.yz=vec2(q.x*cos(a)-q.y*sin(a),q.x*sin(a)+q.y*cos(a))+vec2(1.5,0.); }
        p.y+=abs(sw)*.025*mv; if(aMove.x<0.){ p.xz=-p.xz; n.xz=-n.xz; }
        float L=70.; float t=mod(uTime*spd*1.3+aMove.z*L,L)-L*.5; p.z+=aMove.x*t*mv; float sc=mix(1.,smoothstep(0.,5.,L*.5-abs(t)),mv); p*=sc;
        vC=instanceColor; vP=aPants; vS=aSkin; vId=id; vN=normalMatrix*n; vec4 m=modelViewMatrix*(instanceMatrix*vec4(p,1.)); vD=-m.z; gl_Position=projectionMatrix*m; }`,
    fragmentShader: `uniform float uLight,uDawn; uniform vec3 uFogC; varying vec3 vC,vP,vS,vN; varying float vId,vD;
      void main(){ vec3 a=vId<.5?vC:vId<1.5?vS:vId<2.5?vec3(.1,.08,.07):vId<3.5?vP:vId<4.5?vC:vId<5.5?vec3(.1,.1,.12):vS; vec3 n=normalize(vN);
        vec3 amb=uLight>.5?vec3(.82,.86,.95):mix(vec3(.22,.27,.5),vec3(.62,.55,.62),uDawn); float key=max(dot(n,normalize(vec3(-.3,.6,.7))),0.); float back=max(dot(n,normalize(vec3(.1,.35,-.9))),0.);
        vec3 c=a*(amb*.8+vec3(.75,.72,.68)*key*(uLight>.5?.5:.35)+vec3(1.,.6,.3)*back*uDawn*(uLight>.5?.4:1.1)); c=mix(c,uFogC,1.-exp(-vD*vD*.000052)); gl_FragColor=vec4(c,1.); }`,
  }));
  crowd.frustumCulled = false; scene.add(crowd);

  // --- rocket: lifts off at the end -----------------------------------------------------------------
  const rocket = new Mesh(track(buildRocket()), lambert); rocket.position.set(0, 0.5, GATES[4].z - 9); rocket.frustumCulled = false; rocket.castShadow = true; scene.add(rocket);
  const flameMat = track(new MeshBasicMaterial({ color: 0xffa040, transparent: true, opacity: 0.9, depthWrite: false, blending: AdditiveBlending }));
  const flame = new Mesh(track(new ConeGeometry(0.85, 5, 16).rotateX(Math.PI).translate(0, -2.9, 0)), flameMat); flame.frustumCulled = false; rocket.add(flame); flame.scale.y = 0;

  // --- fireflies / pollen ---------------------------------------------------------------------------
  const N = QUALITY.dustCount, dpos = new Float32Array(N * 3), dseed = new Float32Array(N);
  for (let i = 0; i < N; i++) { dpos.set([(Math.random() - 0.5) * 90, 0.5 + Math.random() * 24, 14 - Math.random() * 290], i * 3); dseed[i] = Math.random(); }
  const dg = track(new BufferGeometry()); dg.setAttribute('position', new BufferAttribute(dpos, 3)); dg.setAttribute('aSeed', new BufferAttribute(dseed, 1));
  const dustU = { uTime, uLight, uPx: { value: 1 }, uSpeed: { value: 0 } };
  const dustMat = track(new ShaderMaterial({
    uniforms: dustU, transparent: true, depthWrite: false, blending: AdditiveBlending,
    vertexShader: `attribute float aSeed; uniform float uTime,uPx,uSpeed; varying float vA;
      void main(){ vec3 p=position; p.x+=sin(uTime*.25+aSeed*40.)*.8; p.y+=cos(uTime*.2+aSeed*31.)*.6; vec4 mv=modelViewMatrix*vec4(p,1.); float d=-mv.z;
        vA=smoothstep(1.,6.,d)*(1.-smoothstep(60.,120.,d))*(.3+.7*fract(aSeed*7.+uTime*.25*aSeed)); gl_PointSize=clamp((1.2+aSeed*2.4)*(1.+uSpeed*2.)*uPx*(40./max(d,1.)),1.,6.*uPx); gl_Position=projectionMatrix*mv; }`,
    fragmentShader: LIGHT_GLSL + `varying float vA; void main(){ float r=length(gl_PointCoord-.5)*2.; float a=smoothstep(1.,0.,r); a*=a; gl_FragColor=outc(vec3(1.,.85,.5),a*vA*(1.-.3*uLight)); }`,
  }));
  const dust = new Points(dg, dustMat); dust.frustumCulled = false; scene.add(dust);

  // --- lanterns: ONE InstancedMesh of sample projects (240), each floating near the stage it has reached ---
  const builders = makeBuilders(), pos = [...builders.map((b) => b.pos), YOURS_POS];
  const nodes = new InstancedMesh(track(new IcosahedronGeometry(1, 2)), undefined, NODE_COUNT);
  const aSt = new InstancedBufferAttribute(new Float32Array(NODE_COUNT * 2), 2); aSt.setUsage(35048);
  pos.forEach((p, i) => nodes.setMatrixAt(i, m4.makeTranslation(p[0], p[1], p[2])));
  const paintNodes = (L: boolean) => {
    for (let i = 0; i < NODE_COUNT; i++) { const rgb = i === YOURS ? (L ? ACCENT_LIGHT : ACCENT).student : (L ? STATUS_RGB_LIGHT : STATUS_RGB)[builders[i].level]; nodes.setColorAt(i, col.setRGB(rgb[0], rgb[1], rgb[2])); }
    nodes.instanceColor!.needsUpdate = true;
  };
  paintNodes(shared.light); nodes.geometry.setAttribute('aSt', aSt); nodes.frustumCulled = false;
  const bobGlsl = `float bob=sin(uTime*.8+float(gl_InstanceID)*1.7)*.2;`;
  nodes.material = track(new ShaderMaterial({
    uniforms: { uTime, uLight, uBoost, uFogC: { value: fogV } },
    vertexShader: `attribute vec2 aSt; uniform float uTime,uBoost; varying vec3 vN; varying vec3 vV; varying vec3 vC; varying float vS; varying float vD;
      void main(){ ${bobGlsl} vC=instanceColor; vS=aSt.x; float sz=uBoost*aSt.y*(.22+.22*aSt.x)*(1.+.06*sin(uTime*1.6+float(gl_InstanceID)));
        vec4 mv=modelViewMatrix*(instanceMatrix*vec4(position*sz,1.)+vec4(0.,bob,0.,0.)); vN=normalMatrix*normal; vV=-mv.xyz; vD=-mv.z; gl_Position=projectionMatrix*mv; }`,
    fragmentShader: `uniform float uLight; uniform vec3 uFogC; varying vec3 vN; varying vec3 vV; varying vec3 vC; varying float vS; varying float vD;
      void main(){ vec3 n=normalize(vN); float ndv=clamp(dot(n,normalize(vV)),0.,1.); float lit=.3+.7*max(dot(n,normalize(vec3(.4,.7,.6))),0.); float rim=pow(1.-ndv,2.4); vec3 c;
        if(uLight>.5){ c=mix(uFogC,vC*(.72+.28*lit)*(1.-.18*rim),clamp(.2+.8*vS,0.,1.)); }
        else { c=vC*lit*(.25+1.1*vS)+vC*rim*(.2+.9*vS); }
        c=mix(c,uFogC,smoothstep(70.,220.,vD)*.8); c=mix(uFogC,c,smoothstep(3.,10.,vD)); gl_FragColor=vec4(c,1.); }`,
  }));
  scene.add(nodes);
  const halo = new InstancedMesh(track(new PlaneGeometry(1, 1)), undefined, NODE_COUNT);
  halo.instanceMatrix = nodes.instanceMatrix; halo.instanceColor = nodes.instanceColor; halo.geometry.setAttribute('aSt', aSt); halo.frustumCulled = false;
  const haloMat = track(new ShaderMaterial({
    transparent: true, depthWrite: false, blending: AdditiveBlending, uniforms: { uLight, uBoost, uTime },
    vertexShader: `uniform float uBoost,uTime; attribute vec2 aSt; varying vec3 vC; varying float vS; varying vec2 vUv; varying float vF;
      void main(){ ${bobGlsl} vC=instanceColor; vS=aSt.x; vUv=uv; vec4 c=modelViewMatrix*(instanceMatrix*vec4(0.,0.,0.,1.)+vec4(0.,bob,0.,0.)); vF=smoothstep(4.,16.,-c.z); c.xy+=position.xy*aSt.y*uBoost*(1.4+3.*aSt.x); gl_Position=projectionMatrix*c; }`,
    fragmentShader: LIGHT_GLSL + `varying vec3 vC; varying float vS; varying vec2 vUv; varying float vF; void main(){ float r=length(vUv-.5)*2.; gl_FragColor=outc(vC,exp(-r*r*5.)*vS*.5*(1.-step(1.,r))*vF); }`,
  }));
  halo.material = haloMat; scene.add(halo);

  // --- camera path ----------------------------------------------------------------------------------
  const posCurve = new CatmullRomCurve3(CAM.map((a) => new Vector3(...a.pos))), lookCurve = new CatmullRomCurve3(CAM.map((a) => new Vector3(...a.look)));
  const camAt = (p: number, out: Vector3, look: Vector3) => {
    let i = 0; while (i < CAM.length - 2 && p > CAM[i + 1].p) i++;
    const t = easeInOutCubic(clamp01((p - CAM[i].p) / (CAM[i + 1].p - CAM[i].p))), u = (i + t) / (CAM.length - 1);
    posCurve.getPoint(u, out); lookCurve.getPoint(u, look);
  };

  // --- film pipeline: bloom on the sun/windows/glow, lens chromatic aberration, teal-orange grade ---------
  composer.addPass(new RenderPass(scene, camera));
  const bokeh = new BokehPass(scene, camera, { focus: 8.5, aperture: 0.00022, maxblur: 0.011 }); composer.addPass(bokeh);
  const bloom = new UnrealBloomPass(new Vector2(256, 256), 0.35, 0.6, 0.93); composer.addPass(bloom);
  composer.addPass(new ShaderPass({
    uniforms: { tDiffuse: { value: null }, uLight, uDawn },
    vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `uniform sampler2D tDiffuse; uniform float uLight,uDawn; varying vec2 vUv;
      void main(){ vec2 q=vUv-.5; float r=dot(q,q); vec2 o=q*r*.014; vec3 c=vec3(texture2D(tDiffuse,vUv+o).r,texture2D(tDiffuse,vUv).g,texture2D(tDiffuse,vUv-o).b);
        c=c/(1.+max(c-.75,0.)*.8); float l=dot(c,vec3(.299,.587,.114));
        c=mix(c,c*vec3(.9,1.,1.1)+vec3(0.,.01,.03),(1.-l)*.55*(1.-.7*uLight)); c=mix(c,c*vec3(1.07,1.,.9),l*.55*(.35+uDawn));
        c=mix(vec3(l),c,1.1); c=(c-.5)*1.07+.5; gl_FragColor=vec4(clamp(c,0.,1.),1.); }`,
  }));

  // --- theme ------------------------------------------------------------------------------------------
  let curLight = shared.light;
  const applyTheme = (L: boolean) => {
    curLight = L; uLight.value = L ? 1 : 0; bloom.threshold = L ? 1.05 : 0.93; bloom.strength = L ? 0.15 : 0.35;
    for (const m of [haloMat, dustMat]) { m.blending = L ? SubtractiveBlending : AdditiveBlending; m.needsUpdate = true; }
    flameMat.blending = L ? NormalBlending : AdditiveBlending; flameMat.needsUpdate = true; paintNodes(L);
  };
  applyTheme(curLight);

  // --- loop -------------------------------------------------------------------------------------------
  const guardOff = /[?&]guard=off/.test(location.search); // preview/test only
  const resize = () => {
    const wd = innerWidth, ht = innerHeight; renderer.setSize(wd, ht, false); composer.setSize(wd, ht); camera.aspect = wd / ht; camera.fov = wd / ht < 1 ? 68 : 50;
    if (wd > 900) camera.setViewOffset(wd, ht, wd * 0.15, 0, wd, ht); else camera.clearViewOffset();
    camera.updateProjectionMatrix(); dustU.uPx.value = renderer.getPixelRatio();
  };
  resize(); addEventListener('resize', resize);
  const mouse = { x: 0, y: 0, sx: 0, sy: 0 };
  const onMove = (e: PointerEvent) => { mouse.x = (e.clientX / innerWidth - 0.5) * 2; mouse.y = (e.clientY / innerHeight - 0.5) * 2; };
  addEventListener('pointermove', onMove, { passive: true });
  const stCur = new Float32Array(NODE_COUNT * 2), proj = new Vector3();
  const onClick = (e: MouseEvent) => {
    if (shared.progress < 0.84 || (e.target as Element)?.closest?.('a,button,input,select,textarea,label,nav,header,footer,.panel,.card,.gate-copy,#node-card')) return;
    const lim = ((e as PointerEvent).pointerType === 'touch' ? 30 : 22) ** 2; let best = -1, bd = lim;
    for (let i = 0; i < NODE_COUNT; i++) {
      if (stCur[i * 2] < 0.3 || stCur[i * 2 + 1] < 0.5) continue;
      proj.set(pos[i][0], pos[i][1], pos[i][2]).project(camera); if (proj.z > 1) continue;
      const d = ((proj.x * 0.5 + 0.5) * innerWidth - e.clientX) ** 2 + ((-proj.y * 0.5 + 0.5) * innerHeight - e.clientY) ** 2; if (d < bd) { bd = d; best = i; }
    }
    shared.pick = best; shared.onPick?.(best);
  };
  addEventListener('click', onClick);

  const tgt = new Vector3(), P = new Vector3(), Lk = new Vector3();
  let lvl = 0, settle = 0, pS = 0, last = performance.now(), raf = 0, level: Level = 'full', running = true, frames = 0, flash = 0;
  const win: number[] = [];
  const brightness = (i: number, aud: Audience) => {
    if (i === YOURS) return 1;
    const b = builders[i];
    if (aud === 'student') return b.level === 0 ? 0.62 : 0.4;
    if (aud === 'teacher') return i < 12 ? (shared.classOn[i] ? (i === shared.focus ? 1.6 : 1) : 0.3) : 0.12;
    return shared.mask[i] ? 0.35 + b.level * 0.4 : 0.05;
  };
  const frame = (now: number) => {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.1, (now - last) / 1000); last = now; uTime.value += dt; frames++;
    // frame guard: median of 90 frames (ignores one-off stutters from shader compiles and model loads), shed cost in small steps,
    // pause while the tab is hidden, and fall back to Calm only as a last resort and never after the visitor chose Full.
    if (frames > 90 && !guardOff && !document.hidden) {
      if (settle > 0) settle--;
      else {
        win.push(dt * 1000);
        if (win.length >= 90) {
          const med = [...win].sort((x, y) => x - y)[45]; win.length = 0;
          if (med > 28) {
            settle = 60; lvl++;
            if (lvl === 1) { dprCap = Math.min(dprCap, 1.25); setDpr(); resize(); }
            else if (lvl === 2) { back.castShadow = false; shadowCatcher.visible = false; }
            else if (lvl === 3) usePost = false;
            else if (lvl === 4) { dg.setDrawRange(0, N / 2); crowd.count = EXTRAS / 2; dprCap = 1; setDpr(); resize(); }
            else if (!forced && med > 45) { onLevel('calm'); return; }
            else lvl = 4;
          }
        }
      }
    }
    if (shared.light !== curLight) applyTheme(shared.light);
    const k = 1 - Math.exp(-dt * 5), prev = pS; pS += (shared.progress - pS) * k;
    const speed = Math.min(1, Math.abs(pS - prev) / Math.max(dt, 0.001) * 6); dustU.uSpeed.value += (speed - dustU.uSpeed.value) * 0.1;
    const th = curLight ? 'light' : 'dark', dawn = easeInOutCubic(clamp01((pS - 0.03) / 0.95)); uDawn.value = dawn;
    // accent follows the audience in ~250 ms
    tgt.set(...(curLight ? ACCENT_LIGHT : ACCENT)[shared.audience]); accent.lerp(tgt, 1 - Math.exp(-dt * 14));
    const pulse = 0.85 + 0.15 * Math.sin(uTime.value * 2); accentMat.color.setRGB(accent.x * pulse, accent.y * pulse, accent.z * pulse);
    // sky, fog and light follow the dawn
    const hor = lerp3(HOR[th][0], HOR[th][1], dawn), zen = lerp3(ZEN[th][0], ZEN[th][1], dawn);
    skyMat.uniforms.uHor.value.set(hor[0], hor[1], hor[2]); skyMat.uniforms.uZen.value.set(zen[0], zen[1], zen[2]);
    fogV.set(hor[0], hor[1], hor[2]); fog.color.setRGB(hor[0], hor[1], hor[2]);
    sunDir.set(0.1, -0.04 + 0.34 * dawn, -1).normalize();
    // camera: spline, handheld sway, pointer parallax
    camAt(pS, P, Lk);
    mouse.sx += (mouse.x - mouse.sx) * 0.05; mouse.sy += (mouse.y - mouse.sy) * 0.05;
    camera.position.copy(P); camera.position.x += Math.sin(uTime.value * 0.55) * 0.06; camera.position.y += Math.sin(uTime.value * 0.8) * 0.035; camera.lookAt(Lk);
    (bokeh.uniforms as unknown as { focus: { value: number } }).focus.value = Math.min(120, Math.max(6, P.distanceTo(Lk) * (0.4 + 0.6 * easeInOutCubic(clamp01((pS - 0.9) / 0.1)))));
    camera.rotateY(-mouse.sx * QUALITY.parallaxRad); camera.rotateX(-mouse.sy * QUALITY.parallaxRad);
    sky.position.copy(camera.position); streak.position.copy(camera.position).addScaledVector(sunDir, 380); streak.quaternion.copy(camera.quaternion);
    ground.position.x = camera.position.x;
    hemi.color.setRGB(...((curLight ? [0.85, 0.92, 1] : lerp3([0.2, 0.26, 0.55], [0.55, 0.58, 0.85], dawn)) as RGB)); hemi.groundColor.setRGB(...((curLight ? [0.6, 0.58, 0.55] : [0.09, 0.07, 0.1]) as RGB));
    hemi.intensity = Math.PI * (curLight ? 0.85 : 0.58 + 0.2 * dawn);
    key.color.setRGB(...((curLight ? [1, 0.97, 0.92] : [0.8, 0.88, 1]) as RGB)); key.intensity = Math.PI * (curLight ? 0.6 : 0.45 + 0.1 * dawn);
    key.position.set(camera.position.x - 10, camera.position.y + 14, camera.position.z + 30); key.target.position.set(camera.position.x, 0, camera.position.z - 12);
    back.intensity = Math.PI * (curLight ? 0.25 + 0.45 * dawn : 0.15 + 0.95 * dawn); back.position.set(camera.position.x + 10, 24, camera.position.z - 48); back.target.position.set(camera.position.x - 2, 0, camera.position.z + 6); shadowCatcher.position.x = camera.position.x;
    // cast, seal, rocket
    cast.forEach((c, i) => { const [r, l] = pose(c.anim, uTime.value, c.ph); c.r.rotation.x = r; c.l.rotation.x = l; c.b.scale.y = 1 + 0.008 * Math.sin(uTime.value * 1.3 + i * 1.7); });
    humans.forEach((h) => {
      const w = h.walk; if (!w) return; const len = Math.hypot(w.b[0] - w.a[0], w.b[1] - w.a[1]); w.t += (w.dir * dt * 1.75) / len; if (w.t > 1 || w.t < 0) { w.t = clamp01(w.t); w.dir *= -1; }
      const tg = Math.atan2((w.b[0] - w.a[0]) * w.dir, (w.b[1] - w.a[1]) * w.dir); let d = tg - w.heading; d = Math.atan2(Math.sin(d), Math.cos(d)); w.heading += d * Math.min(1, dt * 5);
      h.root.position.set(w.a[0] + (w.b[0] - w.a[0]) * w.t, h.root.position.y, w.a[1] + (w.b[1] - w.a[1]) * w.t); h.root.rotation.y = w.heading; h.mixer?.update(dt);
    });
    humans.forEach((h) => h.bones.forEach(({ b, q, k }) => { ee.set(Math.sin(uTime.value * 1.1 + h.ph) * 0.012 * k, Math.sin(uTime.value * 0.35 + h.ph) * 0.18 * k * (b.name === 'Head' ? 1 : 0.2), 0); b.quaternion.copy(q).multiply(qe.setFromEuler(ee)); }));
    seal.rotation.y = uTime.value * 0.9; seal.position.y = 3.9 + Math.sin(uTime.value * 1.4) * 0.12;
    const lift = easeInOutCubic(clamp01((pS - 0.93) / 0.07)); rocket.position.y = 0.5 + Math.pow(lift, 2.2) * 90; flame.scale.y = lift > 0.002 ? 0.6 + lift * 1.6 + Math.sin(uTime.value * 40) * 0.1 : 0;
    uBoost.value = 1 + 2.4 * lift;
    // lanterns
    if (shared.flash) { flash = 1; shared.flash = 0; }
    flash *= Math.exp(-dt * 2.5);
    for (let i = 0; i < NODE_COUNT; i++) {
      let t = brightness(i, shared.audience), sc = 1;
      if (i === YOURS) { sc = shared.yours ? 1 + flash * 1.8 : 0; t = shared.yours ? 1 + flash * 1.5 : 0; }
      else if (i === shared.focus && shared.audience === 'teacher') sc = 1.6;
      if (i === shared.pick) { sc = 1.8; t = Math.max(t, 1.6); }
      stCur[i * 2] += (t - stCur[i * 2]) * k * 1.4; stCur[i * 2 + 1] += (sc - stCur[i * 2 + 1]) * k * 1.8; aSt.setXY(i, stCur[i * 2], stCur[i * 2 + 1]);
    }
    aSt.needsUpdate = true;
    if (usePost) composer.render(); else renderer.render(scene, camera);
  };
  const run = () => { if (!raf && running) { last = performance.now(); raf = requestAnimationFrame(frame); } };
  const stop = () => { cancelAnimationFrame(raf); raf = 0; };
  const onVis = () => (document.hidden ? stop() : run());
  document.addEventListener('visibilitychange', onVis);
  run(); onLevel('full');

  return {
    pause(on) { running = !on; on ? stop() : run(); },
    dispose() {
      stop(); running = false; removeEventListener('resize', resize); removeEventListener('pointermove', onMove); removeEventListener('click', onClick); document.removeEventListener('visibilitychange', onVis);
      disposables.forEach((d) => d.dispose()); composer.dispose(); nodes.dispose(); halo.dispose(); renderer.dispose(); renderer.forceContextLoss(); scene.clear();
    },
  };
}

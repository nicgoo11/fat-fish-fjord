    const confetti = (x, y, z, n) => { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = 1 + Math.random() * 3; bit(x, y, z, cos(a) * v, 4 + Math.random() * 4.5, sin(a) * v, 1.2 + Math.random() * 0.7, 0.085, P.scarves[i % 5], 8, 1); } };

    /* Things flying from one place to another. to: 0 tray, 1 / 2 counters, 3 player, 4 a fixed point, 5 cash pad, 6 the market stall */
    const COUNTER = [1, 2, 6], COUNTER_OF = [-1, 0, 1, -1, -1, -1, 2], flyers = Array.from({ length: 96 }, () => ({ on: false, slab: true, t: 0, dur: 1, x: 0, y: 0, z: 0, tx: 0, ty: 0, tz: 0, to: 4, arc: 1, kind: 'salmon', spin: 0, yaw: 0, s: 1 })), inAir = [0, 0, 0, 0, 0, 0, 0];
    const fly = (slabby, kind, x, y, z, to, tx, ty, tz, dur, arc, s = 1) => { for (let i = 0; i < flyers.length; i++) { const f = flyers[i]; if (f.on) continue; f.on = true; f.slab = slabby; f.kind = kind; f.x = x; f.y = y; f.z = z; f.to = to; f.tx = tx; f.ty = ty; f.tz = tz; f.t = 0; f.dur = dur; f.arc = arc; f.s = s; f.spin = rr1() * 5; f.yaw = Math.random() * TAU; if (slabby) inAir[to]++; return f; } return null; };

    /* Where the nth slab rests */
    const spot = { x: 0, y: 0, z: 0, yaw: 0 };
    const traySlot = i => { const c = i % 6, l = Math.floor(i / 6); spot.x = C.tray.x - 0.42 + (c % 2) * 0.84 + ((l * 7 + c) % 3 - 1) * 0.015; spot.z = C.tray.z - 0.57 + Math.floor(c / 2) * 0.57 + ((l * 5 + c) % 3 - 1) * 0.012; spot.y = 0.18 + l * SLAB.h * 0.97; spot.yaw = ((l * 3 + c * 5) % 5 - 2) * 0.025; };
    const shelfSlot = (n, i) => { const c = i % 6, l = Math.floor(i / 6), q = C.counters[n]; spot.x = q.x - 1.3 + c * 0.52; spot.z = q.z; spot.y = 0.98 + l * SLAB.h * 0.97; spot.yaw = PI / 2 + ((l * 3 + c * 5) % 5 - 2) * 0.03; };
    const PILE = 48, pileSlot = (n, i) => { const c = i % 12, l = Math.floor(i / 12), q = C.cash[n]; spot.x = q.x - 0.62 + (c % 3) * 0.62 + ((l + c) % 3 - 1) * 0.012; spot.z = q.z - 0.52 + Math.floor(c / 3) * 0.345; spot.y = 0.03 + l * NOTE.h * 1.02; spot.yaw = ((l * 5 + c * 3) % 5 - 2) * 0.03; };
    const pileCount = v => v < 0.5 ? 0 : min(PILE, Math.ceil(1.15 * Math.pow(v / Math.pow(FJ.PRICE_PER_HARBOR, min(S.harbor, 12)), 0.45)));

    /* Fish: a small stock of meshes per kind, each with its own bend and cut */
    const fishG = {}, fishT = {}, faceG = {}; KINDS.forEach((k, i) => { fishG[k] = fishGeo(k); fishT[k] = skinTex(k); faceG[k] = faceGeo(i); });
    const fishV = 'uniform float uBend, uLift, uLen; varying float vZ;', fishM = 'vZ = transformed.z; { float q = transformed.z/uLen; transformed.x += uBend*uLen*q*q*(q < 0. ? 1. : .55); transformed.y += uLift*uLen*q*q; }', cutF = 'uniform float uCut; varying float vZ;', cutM = 'if (vZ > uCut) discard;';
    const uTrue = { value: 0.8 }, views = [], makeView = kind => {
      const u = { uBend: { value: 0 }, uLift: { value: 0 }, uLen: { value: FJ.FISH[kind].len }, uCut: { value: 99 }, uRim: U.rim, uGloss: { value: 0.3 }, uT: U.time, uTrue, uShine: { value: kind === 'gold' ? 1 : kind === 'glacier' ? 0.45 : 0 } };
      const mat = patch(new THREE.MeshPhongMaterial({ vertexColors: true, map: fishT[kind], specular: 0x555555, shininess: 55 }), 'fish', { uni: u, vPars: fishV, vMain: fishM, fPars: glossP + cutF + 'uniform float uT, uShine, uTrue;', fCut: cutM, fOut: 'vec3 lm = vec3(.3,.59,.11); float lu = dot(reflectedLight.directDiffuse+reflectedLight.indirectDiffuse, lm)/max(dot(diffuseColor.rgb, lm), .03); outgoingLight += (diffuseColor.rgb*lu*1.12 - reflectedLight.directDiffuse - reflectedLight.indirectDiffuse)*uTrue;' + RIM + GLOSS + 'outgoingLight += uShine*diffuseColor.rgb*smoothstep(.86,1.,sin(vZ*2.1-uT*2.4))*.5;' });
      const dep = patch(new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }), 'fishd', { uni: u, vPars: fishV, vMain: fishM, fPars: cutF, fCut: cutM });
      const mesh = new THREE.Mesh(fishG[kind], mat); mesh.customDepthMaterial = dep; mesh.castShadow = mesh.receiveShadow = true; mesh.rotation.order = 'YXZ'; mesh.frustumCulled = false; scene.add(mesh);
      const v = { id: 0, kind, mesh, u, state: '', seen: false, sq: 0, sqv: 0, flop: 0, px: 0, py: 0, pz: 0, pitch: 0, roll: 0, move: 0, y: 0, turn: 0, seed: Math.random() * 10 }; views.push(v); return v;
    };
    const face = new THREE.Mesh(faceG.salmon, faceMat); face.receiveShadow = true; face.visible = false; scene.add(face);
    const viewOf = f => { let free = null; for (let i = 0; i < views.length; i++) { const v = views[i]; if (v.id === f.id) return v; if (!v.id && v.kind === f.kind) free = v; } const v = free || makeView(f.kind); v.id = f.id; v.state = ''; v.sq = v.sqv = v.flop = v.pitch = v.roll = v.move = 0; v.y = f.y; v.px = f.x; v.py = f.y; v.pz = f.z; v.u.uCut.value = 99; v.u.uBend.value = v.u.uLift.value = 0; v.mesh.visible = true; return v; };
    const sec = { w: 0, h: 0, y: 0 };

    /* Ropes and sleds for the two haulers */
    const ropeM = matte, makeRope = () => { const n = 11, m = 6, g = new THREE.BufferGeometry(), idx = []; for (let i = 0; i < n - 1; i++) for (let j = 0; j < m; j++) { const a = i * m + j, b = i * m + (j + 1) % m; idx.push(a, a + m, b, b, a + m, b + m); } g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * m * 3), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(n * m * 3), 3)); const c = new Float32Array(n * m * 3); tc.set(0xf3d9a8); for (let i = 0; i < n * m; i++) { const k = i % 2 ? 1 : 0.8; c[i * 3] = tc.r * k; c[i * 3 + 1] = tc.g * k; c[i * 3 + 2] = tc.b * k; } g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.setIndex(idx); const r = new THREE.Mesh(g, ropeM); r.castShadow = true; r.frustumCulled = false; r.visible = false; scene.add(r); return r; };
    const setRope = (r, ax, ay, az, bx, by, bz, sag) => { // tube with a level cross-section; good enough for a rope that never hangs straight down
      const A = r.geometry.attributes.position.array, N = r.geometry.attributes.normal.array, dx = bx - ax, dz = bz - az, l = Math.hypot(dx, dz) || 1, nx = -dz / l, nz = dx / l;
      for (let i = 0; i < 11; i++) { const t = i / 10, x = ax + dx * t, y = max(0.07, ay + (by - ay) * t - sag * 4 * t * (1 - t)), z = az + dz * t; for (let j = 0; j < 6; j++) { const a = j / 6 * TAU, c = cos(a), s = sin(a), o = (i * 6 + j) * 3; N[o] = nx * c; N[o + 1] = s; N[o + 2] = nz * c; A[o] = x + nx * c * 0.042; A[o + 1] = y + s * 0.042; A[o + 2] = z + nz * c * 0.042; } }
      r.geometry.attributes.position.needsUpdate = r.geometry.attributes.normal.needsUpdate = true; r.visible = true;
    };
    const ropes = [makeRope(), makeRope()];
    const sledK = new Kit(); for (const s of [-1, 1]) { sledK.add(tube([[s * 0.52, 0.06, -1.35], [s * 0.52, 0.06, 0.9], [s * 0.52, 0.12, 1.3], [s * 0.52, 0.42, 1.58]], 0.065, 14, 7), 0xe2453f, { ao: 0 }); for (const z of [-0.95, 0, 0.9]) sledK.add(rbox(0.09, 0.18, 0.12, 0.03), 0x93583d, { p: [s * 0.52, 0.15, z], ao: 0 }); } for (let i = 0; i < 7; i++) sledK.add(rbox(1.3, 0.07, 0.28, 0.03), i % 2 ? 0xd99a60 : 0xeabd86, { p: [0, 0.25, -1.1 + i * 0.36], ao: 0 }); sledK.add(caps(0.055, 1.0, 2, 6), 0xe2453f, { p: [0, 0.43, 1.56], r: [0, 0, PI / 2], ao: 0 });
    const sledG = sledK.geometry(), sleds = [0, 1].map(() => { const m = new THREE.Mesh(sledG, matte); m.castShadow = m.receiveShadow = true; m.visible = false; scene.add(m); return m; });

    /* Penguins: crowd first, then the customers, all in one draw call */
    const CROWD = 232, GUESTS = 52, pGeo = penguinGeo(), look = (g, n) => [iattr(g, 'iA', n, 4), iattr(g, 'iB', n, 4)], gGeo = penguinGeo(true), [pA, pB] = look(pGeo, CROWD), [gA, gB] = look(gGeo, GUESTS);
    const pengV = 'attribute float aPart; attribute vec4 iA, iB; varying vec3 vO; varying float vP;', pengM = `vO = position; vP = aPart;
      if (aPart > 9.5 && aPart < 19.) { if (abs(aPart - 10. - iA.w) > .5) transformed = vec3(0., .8, 0.); } if (aPart > 19. && iA.w > .5) transformed = vec3(0., .8, 0.);
      if (aPart > 3.5 && aPart < 5.5) { float s = aPart < 4.5 ? -1. : 1., c = cos(iB.w), q = sin(iB.w)*s; vec2 o = vec2(s*.29, .66), d = transformed.xy-o; transformed.xy = o+vec2(d.x*c-d.y*q, d.x*q+d.y*c); }`;
    const pengMat = patch(new THREE.MeshLambertMaterial({ vertexColors: true }), 'peng', { uni: rimU, vPars: pengV, vMain: pengM + ' if (aPart > .5 && aPart < 1.5) vColor *= iA.rgb; if (aPart > 9.5 && aPart < 19.) vColor *= iB.rgb;', fPars: rimP + 'varying vec3 vO; varying float vP;', fOut: RIM,
      fColor: `if (vP < .5 && vO.z > 0.) { float e = fwidth(vO.y)*.8+.004; vec2 q = vec2(abs(vO.x), vO.y);
        float w = 1.-smoothstep(1.-e*3., 1.+e*3., length((q-vec2(0.,.37))/vec2(.265,.335))); w = max(w, 1.-smoothstep(.135-e,.135+e, length((q-vec2(.105,.93))*vec2(1.,.92)))); w = max(w, 1.-smoothstep(.1-e,.1+e, length(q-vec2(.05,.86))));
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.,.975,.94), w); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.,.55,.45), (1.-smoothstep(.02,.055,length((q-vec2(.18,.87))*vec2(1.,1.3))))*.6);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.012,.012,.03), 1.-smoothstep(.041-e,.041+e, length((q-vec2(.112,.955))*vec2(1.1,.85)))); }` });
    const folk = inst(pGeo, pengMat, CROWD, false), guests = inst(gGeo, pengMat, GUESTS, true); folk.receiveShadow = true; guests.customDepthMaterial = patch(new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }), 'pengd', { vPars: pengV, vMain: pengM });
    const W = { n: 0, sp: 0, a: new Float32Array(CROWD * 4), b: new Float32Array(CROWD * 4), x: new Float32Array(CROWD), z: new Float32Array(CROWD), h: new Float32Array(CROWD), s: new Float32Array(CROWD), ph: new Float32Array(CROWD), hop: new Float32Array(CROWD), y: new Float32Array(CROWD) };
    const dress = (A, D, i, a, b, hat) => { const o = i * 4, c = lin(P.scarves[a % 6]), d = lin(P.scarves[b % 6]); A[o] = c.r; A[o + 1] = c.g; A[o + 2] = c.b; A[o + 3] = hat; D[o] = d.r; D[o + 1] = d.g; D[o + 2] = d.b; D[o + 3] = 0; };
    const gather = () => { // place the crowd: dense rows at the net, thinning toward the back and the ends, lanes kept clear
      const r = seeded(99 + S.harbor), want = (142 + min(S.harbor, 2) * 20) * (S.built.grove ? 0.84 : 1) | 0; let n = 0;
      for (let row = 0; row < 15 && n < want; row++) for (let i = 0; i < 31 && n < want; i++) {
        const x = C.crowd.x0 + 0.7 + (i + (row & 1) * 0.5) * 0.88 + (r() - 0.5) * 0.26, z = C.crowd.z1 + 0.15 - row * 0.84 + (r() - 0.5) * 0.24; let ok = x < min(C.crowd.x1 - 0.2, coast(z) - 1.3) && x > (S.built.grove ? -15.9 : C.crowd.x0);
        if (S.built.store && abs(x - C.store.x) < C.store.w / 2 + 0.6 && abs(z - C.store.z) < C.store.d / 2 + 0.6) ok = false; // the cold store stands there
        for (let c = 0; c < (S.built.counter2 ? 2 : 1); c++) if (abs(x - C.counters[c].x) < lerp(1.95, 2.95, clamp((-9.4 - z) / 4.4, 0, 1)) && z > -15.5) ok = false;
        if (!ok || row > 4 && r() < 0.16 * (row - 4) || r() < 0.04) continue;
        const cx = S.built.counter2 && x < -7.2 ? C.counters[1].x : C.counters[0].x;
        W.x[n] = x; W.z[n] = z; W.h[n] = clamp(Math.atan2(cx - x, C.counters[0].z - z) * 0.6, -0.9, 0.9) + (r() - 0.5) * 0.5; W.s[n] = 0.86 + r() * 0.3; W.ph[n] = r() * TAU; W.hop[n] = W.y[n] = 0; dress(W.a, W.b, n, Math.floor(r() * 6), Math.floor(r() * 5), r() < 0.36 ? 0 : r() < 0.42 ? 1 : 5); n++;
      }
      W.sp = n; // from here on: the ones who watch the ice from the far bank
      for (let row = 0; row < 3; row++) for (let i = 0; i < 13; i++) { if (r() < 0.12) continue; const x = -6.4 + i * 1.04 + (row & 1) * 0.5 + (r() - 0.5) * 0.35, z = 16.75 + row * 0.8 + (r() - 0.5) * 0.25; if (Math.hypot(x + 3.6, z - 16.6) < 0.6 || Math.hypot(x - 4.6, z - 16.4) < 0.7 || abs(x - 6.1) < 0.9 && row < 2 || Math.hypot(x + 1.4, z - 18.6) < 0.8 || Math.hypot(x - 4.9, z - 18.4) < 0.8) continue; W.x[n] = x; W.z[n] = z; W.h[n] = PI + (r() - 0.5) * (r() < 0.42 ? 4.6 : 1.3); W.s[n] = 0.84 + r() * 0.28; W.ph[n] = r() * TAU; W.hop[n] = W.y[n] = 0; dress(W.a, W.b, n, Math.floor(r() * 6), Math.floor(r() * 5), r() < 0.4 ? 0 : r() < 0.45 ? 1 : 5); n++; }
      W.n = n;
    };

    /* Characters */
    const me = otter(matte); me.root.scale.setScalar(1.08); scene.add(me.root);
    const packK = new Kit(); packK.add(rbox(0.52, 0.62, 0.07, 0.03), 0xc9875a, { p: [0, 0.28, 0.24], ao: 0 }); packK.add(rbox(0.9, 0.07, 0.56, 0.03), 0xeabd86, { p: [0, 0, 0], ao: 0 }); for (const s of [-1, 1]) packK.add(rbox(0.07, 0.12, 0.56, 0.03), 0x93583d, { p: [s * 0.44, 0.04, 0], ao: 0 });
    const pack = packK.mesh(matte); pack.position.set(0, 0.68, -0.62); me.spine.add(pack);
    const crew = {}, figOf = role => { if (!crew[role]) { crew[role] = role === 'netter' || role === 'cook' ? market.helper(role) : role === 'porter' ? puffin(matte) : role === 'breaker' ? armed(bear(matte)) : walrus(matte); crew[role].root.scale.setScalar(role === 'porter' ? 1.14 : role === 'breaker' ? 1.2 : role === 'netter' ? 1.22 : role === 'cook' ? 1.2 : 1.12); if (role === 'breaker') crew[role].hand.position.set(0, 0.98, 0.06); scene.add(crew[role].root); crew[role].walk = crew[role].amp = 0; } return crew[role]; }; me.walk = me.amp = 0;
    const pickG = pickGeo(), armed = f => { // one pick in the hands, one slung on the back
      f.hand = new THREE.Mesh(pickG, matte); f.slung = new THREE.Mesh(pickG, matte); f.hand.castShadow = f.slung.castShadow = true; f.hand.visible = f.slung.visible = false; f.spine.add(f.hand, f.slung); f.sw = 0; return f; };
    armed(me); me.hand.position.set(0, 0.98, 0.04); let clerk = null;

    /* Ice blocks: back walls, then the frozen fish, then the clear front walls with frost, snow and cracks */
    const BLOCKS = 10, iceE = { value: 0 }, iceU = { uNoise: U.noise, uCrack: { value: crackTex() }, uRim: U.rim, uGloss: { value: 0.55 }, uIceA: cu(), uIceB: cu(), uSnowC: G.snow, uGlow: iceE };
    const shellG = rbox(2, 2, 2, 0.3, 2); { const A = shellG.attributes.position; for (let i = 0; i < A.count; i++) { const x = A.getX(i), y = A.getY(i), z = A.getZ(i); A.setXYZ(i, x * (1 - 0.05 * y) + 0.06 * sin(z * 1.9 + 1), y + 0.05 * sin(x * 1.7 + z), z * (1 - 0.04 * y) + 0.06 * sin(x * 2.1)); } }
    const iIce = iattr(shellG, 'iIce', BLOCKS, 4), iceV = 'attribute vec4 iIce; varying vec3 vO, vN; varying vec4 vI;', iceVM = 'vO = position; vN = normal; vI = iIce;', iceP = 'varying vec3 vO, vN; varying vec4 vI; uniform vec3 uIceA, uIceB, uSnowC; uniform float uGlow;';
    const iceBack = inst(shellG, patch(new THREE.MeshLambertMaterial({ side: THREE.BackSide }), 'iceb', { uni: iceU, vPars: iceV, vMain: iceVM, fPars: iceP, fColor: 'diffuseColor.rgb = mix(uIceA*.62, uIceA, smoothstep(-.6,1.,vO.y));', fOut: 'outgoingLight = mix(outgoingLight, diffuseColor.rgb, .55 + uGlow*.3);' }), BLOCKS, true);
    const iceFront = inst(shellG, patch(new THREE.MeshLambertMaterial({ transparent: true, depthWrite: false }), 'icef', { uni: iceU, vPars: iceV, vMain: iceVM, fPars: iceP + glossP + 'uniform sampler2D uNoise, uCrack;',
      fColor: `vec3 q3 = abs(vO); float mx = max(q3.x,max(q3.y,q3.z)), mn = min(q3.x,min(q3.y,q3.z)), md = q3.x+q3.y+q3.z-mx-mn; vec3 an = abs(vN);
        vec2 fu = an.y > max(an.x,an.z) ? vO.xz : an.x > an.z ? vO.zy : vO.xy; float ns = texture2D(uNoise, fu*.21+vI.z).r, nf = texture2D(uNoise, fu*.55+vI.z*1.7).g;
        float fr = pow(1.-saturate(dot(normalize(vViewPosition), normalize(vNormal))), 2.), edge = smoothstep(.74,.93,md), veil = smoothstep(.54,.68,nf)*.2 + smoothstep(.62,.7,ns)*.12, side = 1.-smoothstep(.3,.8,vN.y);
        vec3 c = mix(uIceA, uIceB, clamp(fr*.8+edge*1.1+veil+.1,0.,1.)); float al = max(max(mix(.05,.72,fr)+side*.14, edge*.88), veil);
        vec2 cu = fu*(vI.w > .5 ? .47 : .40)+.5; vec3 ck = texture2D(uCrack, cu).rgb, cd = texture2D(uCrack, cu+vec2(.018,-.016)).rgb; vec3 on = step(vec3(.04,.32,.6), vec3(vI.x)); float thick = vI.x > .78 ? .10 : .22;
        float line = smoothstep(thick, thick+.5, max(ck.r*on.r, max(ck.g*on.g, ck.b*on.b))), under = smoothstep(thick, thick+.5, max(cd.r*on.r, max(cd.g*on.g, cd.b*on.b)));
        c = mix(c, uIceA*.35, under*.75); al = max(al, under*.6); al = max(al, vI.x*.16); c = mix(c, vec3(1.), line); al = max(al, line);
        float snow = smoothstep(.55,.85,vN.y)*smoothstep(.02,.16, md*.62+(ns-.5)*1.1+(nf-.5)*.5-.42); c = mix(c, uSnowC, snow); al = max(al, snow*.97); c += vI.y*.5; al = max(al, vI.y*.55); diffuseColor = vec4(c, al);`,
      fOut: 'outgoingLight = mix(outgoingLight, diffuseColor.rgb, .30+uGlow*.4); outgoingLight += uIceB*pow(1.-saturate(dot(normalize(vViewPosition), normal)),2.)*uGlow*.6;' + GLOSS + 'diffuseColor.a = min(1., diffuseColor.a + smoothstep(.80,.92,dot(mir, normalize(vec3(-.42,.74,.52))))*.4);' }), BLOCKS, false); iceFront.renderOrder = 5;
    const frozenM = patch(new THREE.MeshPhongMaterial({ vertexColors: true, specular: 0x222222, shininess: 40 }), 'gloss', { uni: { uRim: U.rim, uGloss: { value: 0 } }, fPars: glossP, fOut: RIM + GLOSS });
    const frozen = {}; KINDS.forEach(k => { const m = frozenM.clone(); m.map = fishT[k]; m.onBeforeCompile = frozenM.onBeforeCompile; m.customProgramCacheKey = () => 'gloss'; m.emissive = new THREE.Color(0xffffff); m.emissiveMap = fishT[k]; m.emissiveIntensity = 0.1; frozen[k] = inst(fishG[k], m, 8, false); });
    const chests = inst(chestGeo(), matte, BLOCKS, false);
    const blocks = Array.from({ length: BLOCKS }, () => ({ id: 0, seen: false, ph: 0, jx: 0, jz: 0, j: 0, jv: 0, flash: 0, dmg: 0 })), M0 = new THREE.Matrix4(), M1 = new THREE.Matrix4(), M2 = new THREE.Matrix4(), O = new THREE.Object3D(); O.rotation.order = 'YXZ';
    const blockOf = b => { let free = null; for (let i = 0; i < BLOCKS; i++) { if (blocks[i].id === b.id) return blocks[i]; if (!blocks[i].id) free = blocks[i]; } const v = free || blocks[0]; v.id = b.id; v.ph = Math.random() * TAU; v.j = v.jv = v.flash = 0; v.dmg = 1 - b.hp / b.max; return v; };
    // Shards of a broken block: fly, splash, bob a moment, sink
    const SHARDS = 64, shardG = new THREE.IcosahedronGeometry(1, 0); { const A = shardG.attributes.position; for (let i = 0; i < A.count; i++) A.setXYZ(i, A.getX(i) * (1 + 0.25 * sin(A.getY(i) * 5)), A.getY(i) * (1 + 0.3 * sin(A.getZ(i) * 4 + 1)), A.getZ(i) * (1 + 0.2 * sin(A.getX(i) * 6))); shardG.computeVertexNormals(); shardG.setAttribute('color', new THREE.BufferAttribute(new Float32Array(A.count * 3).fill(1), 3)); }
    const shardM = glossy({ transparent: true, opacity: 0.9, shininess: 90, specular: 0x888888 }, 0.5), shards = inst(shardG, shardM, SHARDS, true), H = Array.from({ length: SHARDS }, () => ({ t: 9, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, rx: 0, rz: 0, vr: 0, s: 0, wet: 0 })); let nextShard = 0;
    const wade = (x, z) => x < C.westX0 ? max(-0.6, min(0, lagY(lagE(x, z)))) : z < 9.6 ? 0 : -0.98 * ss(-0.3, 0.7, seaD(x, z)); // how deep someone stands at a spot in the river
    const waterAt = x => x < C.westX0 ? -0.1 : SEA_Y, ripple = (x, z, on, wide) => { const y = waterAt(x) + 0.05; board(14, x, y, z, wide * (1 + 0.05 * sin(time * 3.1 + x)), time * 0.25, -1, 0.05, 1, 1, 1, 0.85 * on); board(9, x, y, z, wide * (1.15 + (time * 0.7 % 1) * 0.75), 0, -1, 0.05, 1, 1, 1, 0.5 * on * (1 - time * 0.7 % 1)); };
    const swingPose = (f, t) => { // 0..1 through one blow: wind up behind the head, strike at 0.5, rest in the ice, pull back
      const a = t < 0.33 ? lerp(-1.75, -3.75, 1 - (1 - t / 0.33) * (1 - t / 0.33)) : t < 0.5 ? lerp(-3.75, -0.95, Math.pow((t - 0.33) / 0.17, 1.7)) : t < 0.66 ? -0.95 + 0.12 * sin((t - 0.5) / 0.16 * PI) : lerp(-0.95, -1.75, ss(0.66, 1, t));
      const l = t < 0.33 ? lerp(0.02, -0.3, ss(0, 0.33, t)) : t < 0.5 ? lerp(-0.3, 0.46, (t - 0.33) / 0.17) : lerp(0.46, 0.02, ss(0.6, 1, t)); f.hand.rotation.x = a; f.armL.rotation.set(a + 0.12, 0, 0.55); f.armR.rotation.set(a + 0.12, 0, -0.55); f.spine.rotation.x = l; f.spine.position.y += t > 0.25 && t < 0.45 ? 0.1 : 0; f.head.rotation.x = -0.16 - l * 0.5;
    };

    /* Decals */
    const flat = new THREE.PlaneGeometry(1, 1).rotateX(-PI / 2), decal = o => new THREE.MeshLambertMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, ...o });
    const cashD = decal({ map: cashPadTex() }), pileD = C.cash.map((c, i) => { const m = new THREE.Mesh(flat, cashD); m.scale.set(2.35, 1, 2.35); m.position.set(c.x, 0.02, c.z); m.receiveShadow = true; m.renderOrder = 1; scene.add(m); return m; });
    const trayD = new THREE.Mesh(new THREE.RingGeometry(1.52, 1.64, 40).rotateX(-PI / 2), decal({ color: 0xffffff, opacity: 0.55 })); trayD.position.set(C.tray.x, 0.02, C.tray.z); trayD.renderOrder = 1; scene.add(trayD);
    const yardT = {}, yardM = YARD.map(y => { const m = new THREE.Mesh(flat, decal({})); m.scale.set(y.w, 1, y.d); m.position.set(y.x + y.w / 2, 0.012, y.z + y.d / 2); m.receiveShadow = true; scene.add(m); return m; });
    const glowM = new THREE.MeshBasicMaterial({ map: glowTex(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });

    const padW = 1.95, padL = padW * PAD_H / PAD_W / sin(PITCH), padViews = Array.from({ length: 12 }, () => { const c = canvasOf(PAD_W, PAD_H), t = texOf(c), m = new THREE.Mesh(flat, decal({ map: t, emissiveMap: t, emissive: 0xffffff, emissiveIntensity: 0.42, color: 0xb8b8b8 })); m.rotation.y = YAW; m.renderOrder = 2; m.visible = false; m.receiveShadow = true; scene.add(m); return { id: '', g: c.getContext('2d'), t, m, pop: 0, text: '', k: -1, rich: false, seen: false, cost: 1, icon: '', beat: 0 }; });
    const paintPad = (v, paid) => { const rem = max(0, v.cost - paid), k = clamp(paid / v.cost, 0, 1), text = FJ.fmt(Math.ceil(rem)), rich = S.cash >= rem && rem > 0; if (text === v.text && abs(k - v.k) < 0.01 && rich === v.rich) return; v.text = text; v.k = k; v.rich = rich; drawPad(v.g, v.icon, Math.ceil(rem), k, rich); v.t.needsUpdate = true; };
    const checkPads = () => {
      const list = sim.pads(); for (const v of padViews) v.seen = false; let ship = false;
      for (const b of list) { let v = padViews.find(q => q.id === b.id); if (!v) { v = padViews.find(q => !q.id); if (!v) continue; v.id = b.id; v.pop = 0; v.text = ''; v.m.position.set(b.x, 0.03, b.z); v.icon = b.icon; v.m.visible = true; } v.seen = true; v.cost = b.cost; paintPad(v, b.paid); if (b.id === 'ship') ship = true; }
      for (const v of padViews) if (v.id && !v.seen) { v.id = ''; v.m.visible = false; } showShip(ship);
    };
    document.fonts?.ready?.then(() => { boardArt(boardC); boardT.needsUpdate = true; for (const v of padViews) { v.text = ''; v.k = -1; } });

    /* Hint arrow */
    const arrowK = new Kit(), arrowS = q => s => { s.moveTo(0, -0.62 - q); s.lineTo(0.56 + q * 1.5, 0.02 + q * 0.4); s.lineTo(0.26 + q, 0.02 + q * 0.4); s.lineTo(0.26 + q, 0.62 + q); s.lineTo(-0.26 - q, 0.62 + q); s.lineTo(-0.26 - q, 0.02 + q * 0.4); s.lineTo(-0.56 - q * 1.5, 0.02 + q * 0.4); };
    arrowK.add(plate(arrowS(0), 0.26, 0.08, 3), 0xffc21f, { ao: 0.12 }); arrowK.add(plate(arrowS(0.1), 0.12, 0.05, 3), 0xffffff, { p: [0, 0, -0.06], ao: 0 });
    const arrow = arrowK.mesh(gloss, { receive: false }); arrow.visible = false; scene.add(arrow); let hintAt = null, hintK = 0, hx = 0, hz = 0;

    /* Something big in the bay */
    const lurkK = new Kit(); lurkK.add(plate(s => { s.moveTo(-0.55, -0.1); s.bezierCurveTo(-0.3, 0.5, 0.05, 0.85, 0.5, 0.95); s.bezierCurveTo(0.3, 0.6, 0.35, 0.2, 0.5, -0.1); }, 0.09, 0.04, 5), 0x3a4f78, { r: [0, -PI / 2, 0], ao: 0.1 }); const lurk = lurkK.mesh(gloss, { receive: false });
    const shade = new THREE.Mesh(new THREE.ShapeGeometry((() => { const s = new THREE.Shape(); s.moveTo(0, 2.2); s.bezierCurveTo(0.95, 1.6, 0.8, -0.4, 0.16, -1.5); s.lineTo(0.85, -2.3); s.quadraticCurveTo(0, -1.9, -0.85, -2.3); s.lineTo(-0.16, -1.5); s.bezierCurveTo(-0.8, -0.4, -0.95, 1.6, 0, 2.2); return s; })(), 8).rotateX(PI / 2).scale(1, -1, 1), new THREE.MeshBasicMaterial({ color: 0x0d2f55, transparent: true, opacity: 0.32, depthWrite: false, side: THREE.DoubleSide })); shade.position.y = 0.02; const deepOne = new THREE.Group(); deepOne.add(lurk, shade); scene.add(deepOne); let swim = 0.35;

    /* Snowfall */
    const FL = 170, flG = new THREE.BufferGeometry(), flA = new Float32Array(FL * 3); for (let i = 0; i < FL * 3; i++) flA[i] = rnd(); flG.setAttribute('position', new THREE.BufferAttribute(flA, 3)); const flU = { uT: U.time, uC: { value: new THREE.Vector3() }, uS: { value: 10 }, uCol: { value: new THREE.Color(0xffffff) } };
    const flakes = new THREE.Points(flG, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: flU, vertexShader: 'uniform float uT, uS; uniform vec3 uC; varying float vA; void main(){ vec3 b = vec3(34.,11.,34.); vec3 p = position*b; p.y -= uT*(.7+position.x*.6); p.x += uT*.5+sin(uT*.7+position.z*40.)*.5; p.z += sin(uT*.5+position.x*40.)*.5; p = mod(p-uC+b*.5, b)-b*.5+uC; vA = smoothstep(0.,1.2,p.y)*(.45+position.z*.5); vec4 m = viewMatrix*vec4(p,1.); gl_Position = projectionMatrix*m; gl_PointSize = uS*(.5+position.y*.8); }', fragmentShader: 'uniform vec3 uCol; varying float vA; void main(){ float d = length(gl_PointCoord-.5); float a = 1.-smoothstep(.25,.5,d); gl_FragColor = vec4(uCol, a*vA); }' })); flakes.frustumCulled = false; flakes.renderOrder = 9; scene.add(flakes);

    /* Is a spot on the ground, give or take r metres, in the picture? */
    const onScreen = (x, z, r) => { const dx = x - aim.x, dz = z - aim.z, up = dx * UX + dz * UZ; return up > seen.lo - r - 1 && up < seen.hi + r && abs(dx * RX + dz * RZ) < lerp(seen.wl, seen.wh, clamp((up - seen.lo) / (seen.hi - seen.lo), 0, 1)) + r; };
    const seenAt = (x, y, z, out) => { t1.set(x, y, z).project(cam); const k = R.getPixelRatio() / 2; out.x = (t1.x + 1) * vw * k; out.y = (t1.y + 1) * vh * k; out.z = vh * R.getPixelRatio() / (2 * Math.tan(FOV * PI / 360) * D); }; // spot in device pixels, and pixels per metre

    /* The winter market lives in market.js and draws with the same tools. */
    const kit = { P, time: 0, TAU, clamp, lerp, ss, wrap, seeded, Kit, rbox, ball, dome, caps, cyl, ring, lathe, tube, plate, spline, col, mix, rig, eyes, snowTop, mound, rock, pine, logUp, barrel, crate, lantern, flags, canvasOf, texOf, rr, poly, disc, drawHerring, patch, RIM, GLOSS, BROWN, SLAB, LAG, LAG_GLSL, lagE, lagW, lagY, landY, seaD, sGeo, slabMat,
      C, S, sim, scene, U, G, M, YAW, RX, RZ, UX, UZ, get L() { return L; }, get wide() { return vw > vh; }, matte, gloss, glow, glowM, netM, rimU, rimP, glossP, flat, decal, inst, iattr, putM, board, puff, bit, fly, note, slab, slabB, lin, rr1, confetti, snowBurst, ripple, carrySpot: (i, n) => { carrySpot(i, n); return stackAt; }, onScreen, seenAt, dropIn: o => dropIn(o), quake: q => { shake = max(shake, q); }, shadeC, KIND_ID };
    const market = FJ.makeMarket(kit);

    /* Built things: made per harbor, shown when bought */
    const casters = []; let place = null, home = null, saw = [], stalls = [], smokeH = null, drill = null, nets = null, ship = null, shipOn = false; const pops = [];
    const dropIn = o => { o.visible = true; for (let i = 0; i < pops.length; i++) if (pops[i].o === o) { pops[i].t = 0; pops[i].hit = false; return; } pops.push({ o, t: 0, hit: false }); };
    const showShip = on => { if (on === shipOn) return; shipOn = on; if (on) { ship.visible = true; ship.userData.sail = 0; } else ship.visible = false; };
    let builtN = 0, themeN = 0; const countBuilt = () => { let n = 0; for (const k in S.built) n++; return n; };
    const layout = () => { // show exactly what is built
      const b = S.built; builtN = countBuilt(); saw[0].g.visible = !b.saw2; saw[1].g.visible = !!b.saw2; stalls[1].visible = !!b.counter2; pileD[1].visible = !!b.counter2; place.net2.visible = place.rope2.visible = !b.counter2; pileD[2].visible = !!b.grove; place.wildW.visible = place.west.visible = !b.grove; bowl.visible = !!b.grove; U.grove.value = b.grove ? 1 : 0; wallT = b.grove ? 9 : -1; market.layout(); smokeH.visible = !!b.smoke; drill.visible = !!b.glacier; nets.visible = !!b.tuna; if (clerk) clerk.root.visible = !!b.cashier;
      place.wild.visible = !b.yard; place.gate.visible = !b.yard; U.west.value = b.yard ? 1 : 0; yardM[1].visible = !!b.yard; yardM[2].visible = !!b.ice; U.bank.value = b.ice ? 1 : 0; place.bank.visible = place.south.visible = !b.ice; southT = b.ice ? 9 : -1; yardM[1].material.opacity = yardM[2].material.opacity = 1; gateT = b.yard ? 9 : -1; G.lane2.value = b.counter2 ? 1 : 0;
    };
    // Two rows of logs that hop and sink one after another: the west gate and the palisade before the river. t < 0 = closed.
    let gateT = -1, southT = -1, wallT = -1; const sinkLogs = (m, t, mid, put) => { const A = m.instanceMatrix.array; for (let i = 0; i < m.count; i++) { const k = clamp(t * 1.5 - abs(i - mid) * 0.045, 0, 1), y = t < 0 ? 0 : 0.35 * sin(min(1, k * 2.2) * PI) * (k < 0.46 ? 1 : 0) - 1.6 * ss(0.4, 1, k); put(A, i, -0.05 + y, 1 + ((i * 11) % 7 - 3) * 0.028, ((i * 7) % 5 - 2) * 0.012); } m.instanceMatrix.needsUpdate = true; };
    const westLog = (A, i, y, h, j) => putM(A, i, -7.05 + j, y, lerp(7.45, -7.3, i / 38), i * 1.3, 0, 1, h, 1), southLog = (A, i, y, h, j) => putM(A, i, lerp(-6.35, 6.75, i / 33), y, 8.72 + j, i * 1.3, 0, 1, h, 1);
    const wallLog = (A, i, y, h, j) => putM(A, i, -17.55 + j, y, lerp(8.4, -8.1, i / 41), i * 1.3, 0, 1, h, 1), gateLogs = () => { sinkLogs(place.gate, gateT, 8, westLog); sinkLogs(place.south, southT, 16, southLog); sinkLogs(place.west, wallT, 24, wallLog); };
    const setTheme = () => {
      themeN = S.harbor; P = THEMES[S.harbor % 3]; const lit = new THREE.Color(P.lit), sh = new THREE.Color(P.shade), snow = new THREE.Color(P.snow);
      hemi.color.setRGB(sh.r / snow.r, sh.g / snow.g, sh.b / snow.b); hemi.groundColor.set(P.bounce); hemi.groundColor.multiplyScalar(P.night ? 0.8 : 0.72); hemi.intensity = 1; const k = 1 / sin(P.elev); sun.color.setRGB((lit.r - sh.r) * k / snow.r, (lit.g - sh.g) * k / snow.g, (lit.b - sh.b) * k / snow.b); sun.intensity = 1;
      const ax = -0.5 * RX - 0.87 * UX, az = -0.5 * RZ - 0.87 * UZ, al = Math.hypot(ax, az); L.set(ax / al * cos(P.elev), sin(P.elev), az / al * cos(P.elev));
      scene.background.set(P.sky); scene.fog.color.set(P.sky); U.rim.value.set(P.rim).multiplyScalar(P.rimK); U.aur.value = P.night; uTrue.value = P.night ? 0.45 : 0.85; for (const n of ['snow', 'snow2', 'floor', 'floor2', 'ice', 'shallow', 'deep', 'foam', 'glint']) G[n].value.set(P[n]); G.glintK.value = P.glintK; flU.uCol.value.set(P.snow); iceU.uIceA.value.set(P.berg); iceU.uIceB.value.set(P.berg2); iceE.value = P.night; shardM.color.set(mix(P.berg, P.berg2, 0.62)); shadeC.set(P.shade).multiplyScalar(0.86); for (const k of KINDS) frozen[k].material.emissiveIntensity = P.night ? 0.34 : 0.1; glowM.color.set(P.glow).multiplyScalar(0.12);
      yardM.forEach((m, i) => { const q = i + '' + P.night; m.material.map = yardT[q] || (yardT[q] = yardTex(i, P.night)); m.material.needsUpdate = true; });
      if (home) { scene.remove(home); home.traverse(o => { if (o.geometry && o.geometry !== flat) o.geometry.dispose(); if (o.isInstancedMesh) o.dispose(); }); if (clerk) scene.remove(clerk.root); }
      home = new THREE.Group(); scene.add(home); pops.length = 0; place = buildPlace(P, M, seeded(5)); const group = (...m) => { const g = new THREE.Group(); g.add(...m); home.add(g); return g; }, at = (o, x, y, z) => { o.position.set(x, y, z); return o; };
      home.add(place.stat, place.net, place.net2, place.rope2, place.floes, place.boat, place.wild, place.bank, place.gate, place.south, place.west, place.wildW, ...place.groves, trayAt()); 
      const lights = lit2 => lit2.idx.length ? [lit2.mesh(glow, { cast: false, receive: false })] : [];
      home.add(...lights(place.lit));
      if (P.night) { const gk = new Kit(); for (const [x, z, r] of [...place.pools, [C.counters[0].x, -6.6, 3.2]]) gk.add(flat, 0xffffff, { p: [x, 0.05, z], s: [r * 2, 1, r * 2], ao: 0 }); const gm = new THREE.Mesh(gk.geometry({ uv: true }), glowM); gm.renderOrder = 1; home.add(gm); }
      saw = [0, 1].map(i => { const l = new Kit(), s = sawStation(P, l, i), g = group(s.k.mesh(matte), ...lights(l)), arm = s.arm.mesh(gloss), blade = s.blade.mesh(gloss); arm.position.set(0.35, s.B.y, s.B.z); blade.position.set(0, 0, s.B.reach); arm.add(blade); g.add(arm); at(g, C.saw.x, 0, C.saw.z); return { g, arm, blade, B: s.B }; });
      stalls = C.counters.slice(0, 2).map(c => { const l = new Kit(), s = stall(P, l, c.w); return at(group(s.mesh(matte), ...lights(l)), c.x, 0, c.z); });
      { const l = new Kit(), s = smokehouse(P, l); smokeH = at(group(s.mesh(matte), ...lights(l)), -12.5, 0, 2.4); } { const l = new Kit(), s = drillKit(P, l), a = s.a.mesh(gloss); a.position.y = -0.3; drill = at(group(s.k.mesh(matte), a, ...lights(l)), 9.0, SEA_Y + 0.14, 8.6); drill.userData.auger = a; } nets = group(buoys(P).mesh(gloss)); { const l = new Kit(), s = shipKit(P, l); ship = at(group(s.mesh(matte), ...lights(l)), -16, SEA_Y - 0.25, 14.8); ship.rotation.y = PI; ship.visible = false; shipOn = false; }
      clerk = seal(matte, P); clerk.root.position.set(4.35, 0, -6.35); clerk.root.rotation.y = -0.75; scene.add(clerk.root);
      kit.P = P; market.theme(home); casters.length = 0; home.updateMatrixWorld(true); home.traverse(o => { if (!o.isMesh || o.isInstancedMesh || !o.castShadow || o.userData.span) return; const g = o.geometry; g.computeBoundingSphere(); const b = g.boundingSphere; if (b.radius > 12) return; t1.copy(b.center).applyMatrix4(o.matrixWorld); casters.push({ o, x: t1.x, z: t1.z, r: b.radius + 1.6 }); }); layout(); gateLogs(); gather(); for (const v of padViews) { v.id = ''; v.m.visible = false; } shadowBox();
    };
    const trayAt = () => { const m = trayKit(P).mesh(matte); m.position.set(C.tray.x, 0, C.tray.z); return m; };

    /* Camera and the shadow box fitted to what it can see */
    const seen = { lo: -20, hi: 25, wl: 10, wh: 14 }; let berth = 0, D = 40, vw = 1, vh = 1, shake = 0, first = true; const L = new THREE.Vector3(0, 1, 0), aim = new THREE.Vector3(), box = { r: new THREE.Vector3(), u: new THREE.Vector3(), x: 0, y: 0, tx: 1, ty: 1 }, t1 = new THREE.Vector3(), t2 = new THREE.Vector3();
    const camAt = (x, z) => { cam.position.set(x - UX * cos(PITCH) * D, sin(PITCH) * D, z - UZ * cos(PITCH) * D); };
    const shadowBox = () => {
      box.r.crossVectors(t1.set(0, 1, 0), L).normalize(); box.u.crossVectors(L, box.r).normalize(); let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; const keep = cam.position.clone(); camAt(0, 0); cam.lookAt(0, 0, 0); cam.updateMatrixWorld();
      for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const h of [0, 2.6]) { t1.set(sx, sy, 0.5).unproject(cam).sub(cam.position); const k = (h - cam.position.y) / t1.y; t2.copy(cam.position).addScaledVector(t1, k); const a = t2.dot(box.r), b = t2.dot(box.u); x0 = min(x0, a); x1 = max(x1, a); y0 = min(y0, b); y1 = max(y1, b); }
      for (const sy of [-1, 1]) { t1.set(1, sy, 0.5).unproject(cam).sub(cam.position); t2.copy(cam.position).addScaledVector(t1, -cam.position.y / t1.y); const up = t2.x * UX + t2.z * UZ, side = t2.x * RX + t2.z * RZ; if (sy < 0) { seen.lo = up; seen.wl = side; } else { seen.hi = up; seen.wh = side; } }
      const w = x1 - x0 + 1.4, h = y1 - y0 + 1.4, q = sun.shadow.camera; q.left = -w / 2; q.right = w / 2; q.bottom = -h / 2; q.top = h / 2; q.near = 1; q.far = 130; q.updateProjectionMatrix(); const big = 2048, mw = w >= h ? big : max(1024, Math.round(big * w / h / 64) * 64), mh = h >= w ? big : max(1024, Math.round(big * h / w / 64) * 64);
      if (sun.shadow.mapSize.x !== mw || sun.shadow.mapSize.y !== mh) { sun.shadow.mapSize.set(mw, mh); if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; } } box.x = (x0 + x1) / 2; box.y = (y0 + y1) / 2; box.tx = w / mw; box.ty = h / mh; cam.position.copy(keep);
    };
    const resize = (w, h, dpr) => {
      vw = max(1, w); vh = max(1, h); R.setPixelRatio(dpr); R.setSize(vw, vh, false); cam.aspect = vw / vh; const T = Math.tan(FOV * PI / 360); D = clamp(max(6.05 / (T * cam.aspect), 9.3 / T), 26, 58);
      cam.near = D * 0.4; cam.far = D * 3; cam.updateProjectionMatrix(); scene.fog.near = D * 1.06; scene.fog.far = D * 1.78; flU.uS.value = 0.17 * vh * dpr / (2 * T * D); shadowBox(); first = true;
    };

    /* ---------- Per-frame work ---------- */
    const stackAt = { x: 0, y: 0, z: 0 }; let leanX = 0, leanZ = 0, lvx = 0, lvz = 0, plx = S.player.x, plz = S.player.z, pvx = 0, pvz = 0, spin = 0, age = 9, chip = 0, billT = 0, padT = 0, hintT = 0, smokeT = 0, dustT = 0, sparkT = 0, tilt = 0, wakeT = 0, lapT = 0;
    const carrySpot = (i, n) => { // place of slab i on the otter's back, bending with the wobble
      const st = min(SLAB.h * 0.98, 2.7 / max(1, n)), h = S.player.heading, y = i * st, b = y * y * 0.16 + y * 0.05, back = -0.68 - pullLean * y * 0.4 - me.sw * 0.1 * y; stackAt.x = S.player.x + sin(h) * back + leanX * b; stackAt.z = S.player.z + cos(h) * back + leanZ * b; stackAt.y = 0.79 + y + me.root.position.y;
    };
    let pullLean = 0;
    const gait = (f, moving, speed, dt, strain, hold) => { // shared walk cycle
      f.amp += ((moving ? 1 : 0) - f.amp) * min(1, dt * 10); f.walk += dt * (strain ? 8 : 6 + speed * 1.7); const a = f.amp, s = sin(f.walk), c = cos(f.walk);
      f.legL.rotation.x = s * 0.85 * a; f.legR.rotation.x = -s * 0.85 * a; f.legL.position.y = f.ly + max(0, c) * 0.09 * a; f.legR.position.y = f.ly + max(0, -c) * 0.09 * a; f.spine.position.y = abs(c) * 0.075 * a + sin(time * 2.4) * 0.008 * (1 - a); f.spine.rotation.z = s * 0.06 * a; f.spine.rotation.y = s * 0.09 * a;
      if (!hold) { f.armL.rotation.x = -s * 0.8 * a; f.armR.rotation.x = s * 0.8 * a; f.armL.rotation.z = -0.22; f.armR.rotation.z = 0.22; } f.head.rotation.z = -s * 0.04 * a;
    };
    me.ly = me.legL.position.y;

    const events = evs => {
      for (let i = 0; i < evs.length; i++) {
        const e = evs[i];
        switch (e.type) {
          case 'leap': for (let n = 0; n < 16; n++) bit(e.x + rr1() * 0.6, SEA_Y, e.z + rr1() * 0.6, rr1() * 2.2, 3 + Math.random() * 3.5, rr1() * 2.2, 0.9, 0.06 + Math.random() * 0.08, n % 3 ? P.shallow : P.foam, 10); puff(9, e.x, SEA_Y + 0.1, e.z, 0, 0, 0, 0.7, 0.6, 3.2, 0xffffff, 0.8); break;
          case 'land': { const w = FJ.FISH[e.kind].weight; snowBurst(e.x, e.z, 12 + w * 6 | 0, 2 + w); shake = max(shake, e.kind === 'glacier' ? 1 : e.kind === 'tuna' ? 0.3 : 0.12); break; }
          case 'gold': for (let n = 0; n < 6; n++) puff(7, e.x + rr1(), 0.6 + Math.random(), e.z + rr1(), 0, 0.8, 0, 0.9, 0.2, 0.6, 0xffe27a); break;
          case 'tow': snowBurst(e.x, e.z, 6, 1.4); break;
          case 'slab': age = 0; if (S.tray.length > C.tray.cap) market.toStore(e.kind); else fly(true, e.kind, C.saw.x + 0.2, 1.1, C.saw.z, 0, 0, 0, 0, 0.42, 1.25); for (let n = 0; n < 7; n++) bit(C.saw.x + 0.3, 1.1 + rr1() * 0.4, C.saw.z + rr1() * 0.4, -1.2 - Math.random() * 2.4, 1.5 + Math.random() * 2.5, 0.6 + rr1() * 1.8, 0.6, 0.045 + Math.random() * 0.04, n % 2 ? FLESH_HEX[e.kind] : P.snow); break;
          case 'saw-done': for (let n = 0; n < 4; n++) puff(7, C.saw.x + rr1(), 1.4 + rr1() * 0.4, C.saw.z + rr1() * 0.5, 0, 0.6, 0, 0.5, 0.2, 0.55, 0xffffff); break;
          case 'pickup': if (S.player.x < C.westX0) { market.event(e); break; } traySlot(min(C.tray.cap - 1, S.tray.length)); fly(true, S.player.carry[S.player.carry.length - 1] || 'salmon', spot.x, spot.y, spot.z, 3, 0, 0, 0, 0.2, 0.7); break;
          case 'drop': { const k = S.stock[e.counter][S.stock[e.counter].length - 1] || 'salmon'; if (e.helper) { const c = C.counters[e.counter]; let h = null; for (const q of S.helpers) if ((e.counter === 2 ? q.role === 'netter' || q.role === 'cook' : q.role === 'porter') && (!h || Math.hypot(q.x - c.x, q.z - c.z) < Math.hypot(h.x - c.x, h.z - c.z))) h = q; if (h) fly(true, k, h.x + sin(h.heading) * 0.7, 1.1, h.z + cos(h.heading) * 0.7, COUNTER[e.counter], 0, 0, 0, 0.22, 0.6); } else { carrySpot(S.player.carry.length, S.player.carry.length + 1); fly(true, k, stackAt.x, stackAt.y, stackAt.z, COUNTER[e.counter], 0, 0, 0, 0.24, 0.7); } break; }
          case 'sale': { shelfSlot(e.counter, S.stock[e.counter].length); fly(true, e.kind, spot.x, spot.y, spot.z, 4, e.x, 1.5, e.z, 0.24, 0.6, 0.8); pileSlot(e.counter, max(0, pileCount(S.cashPile[e.counter]) - 1)); fly(false, '', e.x, 1.1, e.z + 0.3, 5, spot.x, spot.y, spot.z, 0.42, 1.3); if (e.rush) puff(10, e.x + rr1() * 0.4, 1.9, e.z, 0, 1.6, 0, 0.7, 0.35, 0.5); for (let n = 0; n < 6; n++) { const q = Math.random() * W.sp | 0; if (W.y[q] <= 0) W.hop[q] = 2.2 + Math.random(); } break; }
          case 'happy': for (let n = 0; n < 4; n++) puff(n % 2 ? 7 : 6, e.x + rr1() * 0.45, 1.7 + Math.random() * 0.4, e.z, rr1() * 0.5, 1.1 + Math.random() * 0.7, 0, 1.0, 0.25, n % 2 ? 0.45 : 0.6); break;
          case 'collect': if (time - billT > 0.05) { billT = time; const c = C.cash[e.pile]; fly(false, '', c.x + rr1() * 0.6, 0.4, c.z + rr1() * 0.6, 3, 0, 0, 0, e.auto ? 0.5 : 0.28, e.auto ? 2.4 : 0.9); if (e.auto) for (let n = 0; n < 2; n++) fly(false, '', c.x + rr1() * 0.6, 0.4, c.z + rr1() * 0.6, 3, 0, 0, 0, 0.55 + n * 0.1, 2.6); } break;
          case 'pay': { const v = padViews.find(q => q.id === e.id); if (v) { v.beat = 1; paintPad(v, S.paid[e.id] || 0); } for (let n = 0; n < 2; n++) fly(false, '', S.player.x, 1.1, S.player.z, 4, e.x + rr1() * 0.5, 0.06, e.z + rr1() * 0.5, 0.3 + n * 0.06, 1.0); break; }
          case 'chip': { const w = e.helper ? S.helpers.find(q => q.role === 'breaker') || S.player : S.player, r = C.river[e.size].r, dx = w.x - e.x, dz = w.z - e.z, d = Math.hypot(dx, dz) || 1, hx = e.x + dx / d * r * 0.9, hz = e.z + dz / d * r * 0.9; const v = blocks.find(q => q.id === e.id); if (v) { v.jx = -dx / d; v.jz = -dz / d; v.jv = 6; v.flash = 1; }
            for (let n = 0; n < 12; n++) bit(hx + rr1() * 0.2, 0.75 + rr1() * 0.3, hz + rr1() * 0.2, dx / d * (1 + Math.random() * 2.6) + rr1() * 1.8, 2 + Math.random() * 3, dz / d * (1 + Math.random() * 2.6) + rr1() * 1.8, 0.7, 0.05 + Math.random() * 0.075, n % 3 ? P.berg2 : P.berg, 11); puff(7, hx, 0.95, hz, 0, 0, 0, 0.22, 0.5, 1.3); puff(8, hx, 0.8, hz, dx / d, 0.6, dz / d, 0.4, 0.3, 0.95, 0xffffff, 0.8); puff(9, e.x, SEA_Y + 0.06, e.z, 0, 0, 0, 0.7, r * 1.9, r * 3.4, 0xffffff, 0.6); if (!e.helper) shake = max(shake, 0.32); break; }
          case 'shatter': { const big = e.size === 'big', r = C.river[e.size].r, n0 = big ? 20 : 13; for (let n = 0; n < n0; n++) { const h = H[nextShard++ % SHARDS], a = n / n0 * TAU + Math.random() * 0.5, v = 1.6 + Math.random() * (big ? 3.4 : 2.6); h.t = 0; h.wet = 0; h.x = e.x + cos(a) * r * 0.5; h.z = e.z + sin(a) * r * 0.5; h.y = 0.2 + Math.random() * r * 1.1; h.vx = cos(a) * v; h.vz = sin(a) * v; h.vy = 3 + Math.random() * 4.2; h.rx = Math.random() * 6; h.rz = Math.random() * 6; h.vr = rr1() * 9; h.s = r * (0.17 + Math.random() * 0.2); }
            for (let n = 0; n < 22; n++) bit(e.x + rr1() * r * 0.6, 0.3 + Math.random() * r, e.z + rr1() * r * 0.6, rr1() * 4.5, 2.5 + Math.random() * 5, rr1() * 4.5, 0.95, 0.05 + Math.random() * 0.09, n % 3 === 0 ? P.foam : n % 3 === 1 ? P.berg2 : P.shallow, 11); for (let n = 0; n < 3; n++) puff(9, e.x, SEA_Y + 0.06, e.z, 0, 0, 0, 0.7 + n * 0.3, r * 1.1, r * (3.4 + n * 1.5), 0xffffff, 0.95 - n * 0.2); for (let n = 0; n < 6; n++) puff(8, e.x + rr1() * r * 0.7, 0.3 + Math.random() * 0.6, e.z + rr1() * r * 0.7, rr1() * 1.4, 0.9, rr1() * 1.4, 0.6, r * 0.7, r * 1.7, 0xffffff, 0.75); puff(7, e.x, 0.9, e.z, 0, 0, 0, 0.3, r, r * 3.2);
            for (let q = W.sp; q < W.n; q++) if (abs(W.x[q] - e.x) < 7) W.hop[q] = 2.4 + Math.random() * 2; const v = blocks.find(q => q.id === e.id); if (v) v.id = 0; shake = max(shake, e.helper ? 0.3 : big ? 1.05 : 0.65); break; }

        float pk = rbx(gp, vec2(-5.8,-12.4), vec2(13.,3.4), 2.4)+wob*1.4; gc = mix(gc, mix(uSnow2,uFloor,.3), (1.-smoothstep(-.7,.7,pk))*.7);
        float ln = rbx(gp, vec2(-2.5,-11.6), vec2(1.9,3.6), 1.5); ln = min(ln, rbx(gp, vec2(-12.,-11.6), vec2(1.9,3.6), 1.5)+(1.-uLane2)*9.); gc = mix(gc, mix(uFloor,uSnow,.25), (1.-smoothstep(-.25,.35,ln+wob*.6))*.9);
        // Yard floor: warm, pressed a little into the snow.
        float wx = mix(-6., -17.05, uWest), fl = rbx(gp, vec2(.1,.35), vec2(7.15,7.95), 1.3); fl = min(fl, rbx(gp, vec2((wx-5.)*.5,.35), vec2((-5.-wx)*.5,7.95), 1.3)); fl = min(fl, rbx(gp, vec2(.2,7.5+1.05*uBank), vec2(6.4,.2+1.05*uBank), .1+uBank)); fl += wob*.45;
        gc = mix(gc, mix(uSnow2,uFloor,.4), (1.-smoothstep(-.5,.5,rbx(gp, vec2(.2,9.2), vec2(6.7,1.5), .8)+wob))*.8*uBank);
        vec3 fc = mix(uFloor, uFloor2, smoothstep(.42,.72,nb.g)*.42);
        float wear = exp(-dot(gp-vec2(2.2,2.2),gp-vec2(2.2,2.2))*.08)*.5+exp(-dot(gp-vec2(-4.6,-2.2),gp-vec2(-4.6,-2.2))*.07)*.42+exp(-dot(gp-vec2(-1.,-5.2),gp-vec2(-1.,-5.2))*.12)*.4; fc = mix(fc, uFloor2, wear*(.45+.7*smoothstep(.35,.65,na.g)));
        fc *= mix(.80, 1., smoothstep(.02,-.34,fl)); gc = mix(gc, fc, 1.-smoothstep(-.03,.07,fl)); gc = mix(gc, uSnow, (smoothstep(.02,.1,fl)-smoothstep(.1,.5,fl))*.8);
        if (gp.x < -15.5 && uGrove > .001) { // the winter market: packed snow, a trodden path, the bowl of the lagoon
          float gr = rbx(gp, vec2(-25.2,.1), vec2(8.2,8.3), 2.4)+wob; gc = mix(gc, mix(uSnow2,uFloor,.42), (1.-smoothstep(-.7,.5,gr))*.8*uGrove); gc = mix(gc, mix(uFloor,uSnow,.25), (1.-smoothstep(-.3,.4,rbx(gp, vec2(-20.6,-11.6), vec2(1.9,3.8), 1.5)+wob*.6))*.85*uGrove);
          float pa = min(min(sg(gp, vec2(-16.4,-1.2), vec2(-18.1,.2)), sg(gp, vec2(-18.1,.2), vec2(-23.9,1.3))), min(sg(gp, vec2(-17.9,-.4), vec2(-18.3,-4.4)), sg(gp, vec2(-18.3,-4.4), vec2(-20.6,-5.6))));
          pa = min(pa, min(sg(gp, vec2(-20.6,-5.6), vec2(-24.2,-5.6)), min(sg(gp, vec2(-23.0,-5.4), vec2(-23.0,-1.4)), sg(gp, vec2(-23.0,-1.4), vec2(-24.0,1.3)))));
          pa += wob*.75-.98-.25*(1.-smoothstep(-19.,-16.,gp.x))*0.; vec3 pc = mix(uFloor, uFloor2, smoothstep(.40,.72,nb.g)*.5+.12*smoothstep(-.3,-.9,pa)); pc *= mix(.80, 1., smoothstep(.02,-.34,pa));
          float le = lagE(gp); gc = mix(gc, pc, (1.-smoothstep(-.03,.07,pa))*uGrove*smoothstep(1.05,1.2,le+wob*.1)); gc = mix(gc, uSnow, (smoothstep(.02,.1,pa)-smoothstep(.1,.5,pa))*.7*uGrove);
          if (le < 1.35) { gc = mix(gc, mix(uSnow,uIce,.35), (1.-smoothstep(1.03,1.14,le+wob*.05))*uGrove); vec3 wa = texture2D(uNoise, gp*.15+vec2(uT*.018,uT*.011)).rgb, wb = texture2D(uNoise, gp*.18+vec2(-uT*.016,uT*.020)).rgb, tq = mix(vec3(.030,.50,.56), uDeep*.8, uAur*.45), dp = mix(vec3(.004,.20,.40), uDeep*.55, uAur*.5);
            vec3 bt = mix(mix(uShallow, vec3(.80,1.,.90), .45), mix(uShallow, vec3(.05,.72,.70), .6), smoothstep(.98,.84,le)); bt = mix(bt, tq, smoothstep(.90,.55,le)); bt = mix(bt, dp, smoothstep(.72,.05,le)*.78);
            bt += vec3(.30,.85,.80)*((1.-smoothstep(0.,.010,abs(wa.r-wb.r)))*.30+(1.-smoothstep(0.,.012,abs(wa.g-wb.g)))*.13)*smoothstep(1.,.86,le); gc = mix(gc, bt, (1.-smoothstep(.985,1.005,le))*uGrove); }
        }
        gc = mix(gc, uIce, smoothstep(-.85,-.25,gd)*.85); diffuseColor.rgb = gc;`,
      fNormal: 'normal = normalize(normal + (viewMatrix * vec4(gBump.x, 0., gBump.y, 0.)).xyz * 1.1);',
      fOut: `{ float s = dot(vW.xz, vec2(.17,.11)) + texture2D(uNoise, vW.xz*.02+uT*.004).r*3.2; float a1 = pow(.5+.5*sin(s*1.7+uT*.16), 4.), a2 = pow(.5+.5*sin(s*1.7+2.2+uT*.13), 5.); outgoingLight += uAur*(vec3(.04,.42,.25)*a1 + vec3(.38,.06,.36)*a2)*.62; }`
    }));
    ground.receiveShadow = true; ground.frustumCulled = false; scene.add(ground); ground.renderOrder = 1; // drawn after all that stands on it, so that hidden ground costs nothing
    const bowl = new THREE.Mesh((() => { // the lagoon's bed, same paint, finer mesh
      const N = 52, M1 = 18, pos = [], idx = []; for (let i = 0; i <= M1; i++) for (let j = 0; j <= N; j++) { const e = i / M1 * 1.4, t = j / N * TAU, r = e / lagW(t); pos.push(LAG.x + cos(t) * r * LAG.rx, lagY(e), LAG.z + sin(t) * r * LAG.rz); }
      for (let i = 0; i < M1; i++) for (let j = 0; j < N; j++) { const a = i * (N + 1) + j, b = a + N + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g; })(), ground.material); bowl.receiveShadow = true; bowl.visible = false; scene.add(bowl);

    const seaG = gridGeo(lines(-42, 30, 3, -120, 130), lines(-30, 24, 3, -120, 60), () => SEA_Y); { // no sea under dry land: the lagoon's bed lies lower than the sea
      const I = seaG.index.array, A = seaG.attributes.position, keep = []; for (let i = 0; i < I.length; i += 6) { const x0 = A.getX(I[i]), z0 = A.getZ(I[i]), x1 = A.getX(I[i + 5]), z1 = A.getZ(I[i + 5]); let wet = false; for (let a = 0; a < 5 && !wet; a++) for (let b = 0; b < 5; b++) if (seaD(lerp(x0, x1, a / 4), lerp(z0, z1, b / 4)) > -0.9) { wet = true; break; } if (x0 > 5.9 && x1 < 18.1 && z0 > 8.9 && z1 < 21.1) wet = false; if (wet) for (let j = 0; j < 6; j++) keep.push(I[i + j]); }
      // The square round the waterfall: a ring from its sides to the edge of the basin.
      const pos = Array.from(A.array), nor = Array.from(seaG.attributes.normal.array), as = [], X0 = 5.97, X1 = 18.03, Z0 = 8.97, Z1 = 21.03; for (let i = 0; i < 96; i++) as.push(i / 96 * TAU); for (const x of [X0, X1]) for (const z of [Z0, Z1]) as.push((Math.atan2(z - POOL.z, x - POOL.x) + TAU) % TAU); as.sort((a, b) => a - b);
      const b0 = pos.length / 3; for (const a of as) { const c = cos(a), s = sin(a), q = min(c > 0 ? (X1 - POOL.x) / c : c < 0 ? (X0 - POOL.x) / c : 1e9, s > 0 ? (Z1 - POOL.z) / s : s < 0 ? (Z0 - POOL.z) / s : 1e9), h = 1.012 / Math.hypot(c / POOL.rx, s / POOL.rz); pos.push(POOL.x + c * q, SEA_Y, POOL.z + s * q, POOL.x + c * h, SEA_Y, POOL.z + s * h); nor.push(0, 1, 0, 0, 1, 0); }
      for (let i = 0; i < as.length; i++) { const a = b0 + i * 2, b = b0 + (i + 1) % as.length * 2; keep.push(a, a + 1, b, a + 1, b + 1, b); }
      seaG.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); seaG.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); seaG.setIndex(keep); }
    const sea = new THREE.Mesh(seaG, patch(new THREE.MeshLambertMaterial(), 'sea', {
      ...wpos, uni: { uNoise: U.noise, uT: U.time, uAur: U.aur, uShallow: G.shallow, uDeep: G.deep, uFoam: G.foam, uGlint: G.glint, uGK: G.glintK },
      fPars: `varying vec3 vW; uniform sampler2D uNoise; uniform float uT, uAur, uGK; uniform vec3 uShallow, uDeep, uFoam, uGlint; ${SEA_GLSL}`,
      fColor: `vec2 p = vW.xz; float d = seaD(p)+.12; vec3 a = texture2D(uNoise, p*.052+vec2(uT*.011,uT*.007)).rgb, b = texture2D(uNoise, p*.071+vec2(-uT*.009,uT*.012)).rgb;
        vec3 c = mix(uShallow, uDeep, smoothstep(.2, 8.5, d+(a.r-.5)*3.4));
        float web = 1.-smoothstep(.0,.05,abs(a.r-b.r)); float web2 = 1.-smoothstep(.0,.035,abs(a.g-b.g)); c = mix(c, uGlint, (web*.55+web2*.3)*uGK*smoothstep(.36,.62,b.g)); c = mix(c, uDeep*.86, smoothstep(.56,.72,a.g)*.35);
        // The river: paler, with streaks that run east and open out into the bay.
        float rv = (1.-smoothstep(1.9,3.1,abs(p.y-13.05+sin(p.x*.4)*.15)))*smoothstep(-10.5,-8.,p.x)*(1.-smoothstep(8.,14.,p.x));
        vec2 rp = vec2(p.x*.055-uT*.05, p.y*.42+sin(p.x*.5)*.05); float s1 = texture2D(uNoise, rp).g, s2 = texture2D(uNoise, rp*vec2(1.7,1.9)+vec2(-uT*.035,.4)).g;
        c = mix(c, mix(uShallow, uDeep, .22+.45*smoothstep(.4,2.4,d)), rv*.8); c = mix(c, uDeep, rv*smoothstep(.55,.68,s2)*.35); c = mix(c, uFoam, rv*(smoothstep(.60,.645,s1)*.55 + smoothstep(.625,.655,s2)*.3));
        float w = d+(b.g-.5)*.55+sin(uT*.8+p.y*.35-p.x*.3)*.09, edge = 1.-smoothstep(.30,.36,w);
        float t = fract(uT*.085+(a.g)*.5), wv = 1.7-t*1.35, line = (1.-smoothstep(.05,.10,abs(w-wv)))*smoothstep(.0,.25,t)*smoothstep(.40,.52,a.g+b.r*.12);
        c = mix(c, uFoam, max(edge, line*.75)); c = mix(c, mix(uShallow,uFoam,.45), (smoothstep(1.15,.36,w))*(1.-edge)*.55); diffuseColor.rgb = c;`,
      fOut: `{ float s = dot(vW.xz, vec2(.10,.16)) + texture2D(uNoise, vW.xz*.03+uT*.01).r*3.; outgoingLight += uAur*(vec3(.05,.5,.32)*pow(.5+.5*sin(s*1.5+uT*.2),5.) + vec3(.42,.08,.4)*pow(.5+.5*sin(s*1.5+2.4+uT*.17),6.))*.6; }`
    }));
    sea.receiveShadow = true; sea.frustumCulled = false; scene.add(sea); sea.renderOrder = 1;

    /* Pools: slabs, cash, bits of matter, billboards. Counts are rebuilt every frame without making objects. */
    const putM = (a, i, x, y, z, yaw, tilt, sx, sy, sz) => { const ca = cos(yaw), sa = sin(yaw), cb = cos(tilt), sb = sin(tilt); i *= 16; a[i] = ca * cb * sx; a[i + 1] = sb * sx; a[i + 2] = -sa * cb * sx; a[i + 3] = 0; a[i + 4] = -ca * sb * sy; a[i + 5] = cb * sy; a[i + 6] = sa * sb * sy; a[i + 7] = 0; a[i + 8] = sa * sz; a[i + 9] = 0; a[i + 10] = ca * sz; a[i + 11] = 0; a[i + 12] = x; a[i + 13] = y; a[i + 14] = z; a[i + 15] = 1; };
    const inst = (geo, mat, n, cast) => { const m = new THREE.InstancedMesh(geo, mat, n); m.count = 0; m.frustumCulled = false; m.castShadow = cast; m.receiveShadow = cast; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(m); return m; };
    const iattr = (geo, name, n, k) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(n * k), k); a.setUsage(THREE.DynamicDrawUsage); geo.setAttribute(name, a); return a; };

    const SLABS = 260, sGeo = slabGeo(), sKind = iattr(sGeo, 'aKind', SLABS, 2);
    sGeo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(sGeo.attributes.position.count * 3).fill(1), 3));
    const slabMat = patch(new THREE.MeshPhongMaterial({ vertexColors: true, map: flesh, specular: 0x4a4a4a, shininess: 60 }), 'slab', { uni: { uRim: U.rim, uGloss: { value: 0.16 } }, vPars: 'attribute vec2 aKind; varying float vBr; varying vec3 vLp;', vMain: 'vUv.x += aKind.x * .25; vBr = aKind.y; vLp = position;', fPars: glossP + BROWN, fColor: 'if (vBr > .01) { diffuseColor.rgb = mix(diffuseColor.rgb, browned(diffuseColor.rgb, (vLp.x+vLp.z*.45)*24., step(.1,vLp.y)), vBr); }', fOut: RIM + GLOSS });
    const faceMat = glossy({ map: flesh }, 0.12, 'gloss'), slabs = inst(sGeo, slabMat, SLABS, true); let nSlab = 0;
    const slabB = (x, y, z, yaw, tilt, s, kind, brown) => { // brown: 0 raw .. 1 grilled. Herring stay whole.
      const id = KIND_ID[kind] || 0; if (id === 8) { market.little(x, y + 0.11 * s, z, yaw + PI / 2, tilt - PI / 2 + 0.32, s * 1.14, brown, 0, 0); return; }
      if (id === 10) return river.bale(x, y, z, yaw, tilt, s); // tied fish of the drag net (river.js)
      if (id === 9 && hollow.shroom) return hollow.shroom(x, y, z, yaw, tilt, s, brown); // the mushroom hollow draws its own (hollow.js)
      if (id === 11 && peak.jug) return peak.jug(x, y, z, yaw, tilt, s); // peak.js
      if (id === 12 && quarry.gem) return quarry.gem(x, y, z, yaw, tilt, s); // quarry.js
      if (nSlab >= SLABS) return; putM(slabs.instanceMatrix.array, nSlab, x, y, z, yaw, tilt, s, s, s); sKind.array[nSlab * 2] = id; sKind.array[nSlab++ * 2 + 1] = brown; };
    const slab = (x, y, z, yaw, tilt, s, kind) => slabB(x, y, z, yaw, tilt, s, kind, KIND_HOT[kind] || 0);

    const NOTES = 170, cash = inst(cashGeo(), patch(new THREE.MeshLambertMaterial({ vertexColors: true, map: cashTex() }), 'matte', { uni: rimU, fPars: rimP, fOut: RIM }), NOTES, true); let nCash = 0;
    const note = (x, y, z, yaw, tilt, s, thick) => { if (nCash < NOTES) putM(cash.instanceMatrix.array, nCash++, x, y, z, yaw, tilt, s, s * thick, s); };

    const BITS = 260, bits = inst(new THREE.IcosahedronGeometry(1, 0), new THREE.MeshLambertMaterial(), BITS, false), bitC = new THREE.InstancedBufferAttribute(new Float32Array(BITS * 3).fill(1), 3); bits.instanceColor = bitC;
    const B = { x: new Float32Array(BITS), y: new Float32Array(BITS), z: new Float32Array(BITS), vx: new Float32Array(BITS), vy: new Float32Array(BITS), vz: new Float32Array(BITS), t: new Float32Array(BITS), life: new Float32Array(BITS), size: new Float32Array(BITS), g: new Float32Array(BITS), flat: new Uint8Array(BITS), r: new Float32Array(BITS * 3), n: 0 }, tc = new THREE.Color(), colours = {};
    const lin = h => colours[h] || (colours[h] = new THREE.Color(h));
    const bit = (x, y, z, vx, vy, vz, life, size, color, g = 9, flat = 0) => { const i = B.n = (B.n + 1) % BITS; B.x[i] = x; B.y[i] = y; B.z[i] = z; B.vx[i] = vx; B.vy[i] = vy; B.vz[i] = vz; B.t[i] = 0; B.life[i] = life; B.size[i] = size; B.g[i] = g; B.flat[i] = flat; const c = lin(color); B.r[i * 3] = c.r; B.r[i * 3 + 1] = c.g; B.r[i * 3 + 2] = c.b; };

    const FX = 640, fxG = new THREE.InstancedBufferGeometry(); fxG.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0], 3)); fxG.setIndex([0, 1, 2, 0, 2, 3]); fxG.instanceCount = 0;
    const fxP = iattr(fxG, 'iPos', FX, 4), fxA = iattr(fxG, 'iFx', FX, 4), fxC = iattr(fxG, 'iCol', FX, 4), boardC = canvasOf(512, 1024); boardArt(boardC); const boardT = texOf(boardC);
    const fxM = new THREE.Mesh(fxG, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { map: { value: boardT } },
      vertexShader: `attribute vec4 iPos, iFx, iCol; varying vec2 vU; varying vec4 vC; void main(){ float c = iFx.x; vU = (vec2(mod(c,4.), 7.-floor(c/4.)) + position.xy + .5)*vec2(.25,.125); vC = iCol; float s = sin(iFx.y), k = cos(iFx.y); vec2 q = position.xy*vec2(abs(iFx.z),1.); q = vec2(q.x*k-q.y*s, q.x*s+q.y*k)*iPos.w; vec4 mv; if (iFx.z < 0.) mv = viewMatrix*vec4(iPos.x+q.x, iPos.y, iPos.z+q.y, 1.); else { mv = viewMatrix*vec4(iPos.xyz,1.); mv.xy += q; } mv.z += iFx.w; gl_Position = projectionMatrix*mv; }`,
      fragmentShader: 'uniform sampler2D map; varying vec2 vU; varying vec4 vC; void main(){ gl_FragColor = texture2D(map, vU)*vC; if (gl_FragColor.a < .01) discard;\n#include <encodings_fragment>\n}' }));
    fxM.frustumCulled = false; fxM.renderOrder = 8; scene.add(fxM); let nFx = 0;
    const board = (cell, x, y, z, size, turn, wide, lift, r, g, b, a) => { if (nFx >= FX) return; const i = nFx++ * 4, p = fxP.array, f = fxA.array, c = fxC.array; p[i] = x; p[i + 1] = y; p[i + 2] = z; p[i + 3] = size; f[i] = cell; f[i + 1] = turn; f[i + 2] = wide; f[i + 3] = lift; c[i] = r; c[i + 1] = g; c[i + 2] = b; c[i + 3] = a; };
    // A negative `wide` lays the picture flat on the ground or the water, turned by `turn`.
    const PUFFS = 140, Q = { cell: new Uint8Array(PUFFS), x: new Float32Array(PUFFS), y: new Float32Array(PUFFS), z: new Float32Array(PUFFS), vx: new Float32Array(PUFFS), vy: new Float32Array(PUFFS), vz: new Float32Array(PUFFS), t: new Float32Array(PUFFS), life: new Float32Array(PUFFS), s0: new Float32Array(PUFFS), s1: new Float32Array(PUFFS), a: new Float32Array(PUFFS), col: new Array(PUFFS).fill(null), n: 0 };
    const puff = (cell, x, y, z, vx, vy, vz, life, s0, s1, color = 0xffffff, a = 1) => { const i = Q.n = (Q.n + 1) % PUFFS; Q.cell[i] = cell; Q.x[i] = x; Q.y[i] = y; Q.z[i] = z; Q.vx[i] = vx; Q.vy[i] = vy; Q.vz[i] = vz; Q.t[i] = 0; Q.life[i] = life; Q.s0[i] = s0; Q.s1[i] = s1; Q.a[i] = a; Q.col[i] = lin(color); };
    const rr1 = () => Math.random() * 2 - 1;
    const snowBurst = (x, z, n, power, y = 0.1) => { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = power * (0.4 + Math.random() * 0.8); bit(x + cos(a) * 0.4, y, z + sin(a) * 0.4, cos(a) * v, 1.5 + Math.random() * power, sin(a) * v, 0.5 + Math.random() * 0.4, 0.05 + Math.random() * 0.07, P.snow, 10); } for (let i = 0; i < n / 3; i++) { const a = Math.random() * TAU, v = power * 0.5; puff(8, x + cos(a) * 0.5, y + 0.2, z + sin(a) * 0.5, cos(a) * v, 0.5, sin(a) * v, 0.55, 0.5, 1.5, P.snow, 0.75); } };
    const confetti = (x, y, z, n) => { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = 1 + Math.random() * 3; bit(x, y, z, cos(a) * v, 4 + Math.random() * 4.5, sin(a) * v, 1.2 + Math.random() * 0.7, 0.085, P.scarves[i % 5], 8, 1); } };

    /* Things flying from one place to another. to: 0 tray, 1 / 2 counters, 3 player, 4 a fixed point, 5 cash pad, 6 the market stall */
    const COUNTER = [1, 2, 6, 7, 8], COUNTER_OF = [-1, 0, 1, -1, -1, -1, 2, 3, 4], flyers = Array.from({ length: 96 }, () => ({ on: false, slab: true, t: 0, dur: 1, x: 0, y: 0, z: 0, tx: 0, ty: 0, tz: 0, to: 4, arc: 1, kind: 'salmon', spin: 0, yaw: 0, s: 1 })), inAir = [0, 0, 0, 0, 0, 0, 0, 0, 0];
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
      const mesh = new THREE.Mesh(fishG[kind], mat); mesh.customDepthMaterial = dep; mesh.castShadow = mesh.receiveShadow = true; mesh.rotation.order = 'YXZ'; mesh.frustumCulled = false; scene.add(mesh); mesh.layers.set(1);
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
    const CROWD = 232, GUESTS = 52, pGeo = penguinGeo(), look = (g, n) => [iattr(g, 'iA', n, 4), iattr(g, 'iB', n, 4)], gGeo = penguinGeo(true), [pA, pB] = look(pGeo, CROWD), [gA, gB] = look(gGeo, GUESTS), cold = (a, b) => { const g = coldG.clone(); g.setAttribute('iA', a); g.setAttribute('iB', b); return g; };
    let coldG = null, pCold = null, gCold = null; // what crowd and customers look like on the peak, made on the first visit; same draw calls
    const pengV = 'attribute float aPart; attribute vec4 iA, iB; varying vec3 vO; varying float vP;', pengM = `vO = position; vP = aPart;
      if (aPart > 9.5 && aPart < 19.) { if (abs(aPart - 10. - iA.w) > .5) transformed = vec3(0., .8, 0.); } if (aPart > 19. && abs(aPart - 20. - iA.w) > .5) transformed = vec3(0., .8, 0.);
      if (aPart > 3.5 && aPart < 5.5 && abs(iA.w - 3.) < .5 && iB.w < .6) transformed = vec3(0., .5, 0.); else if (aPart > 3.5 && aPart < 5.5) { float s = aPart < 4.5 ? -1. : 1., c = cos(iB.w), q = sin(iB.w)*s; vec2 o = vec2(s*.29, .66), d = transformed.xy-o; transformed.xy = o+vec2(d.x*c-d.y*q, d.x*q+d.y*c); }`;
    const pengMat = patch(new THREE.MeshLambertMaterial({ vertexColors: true }), 'peng', { uni: rimU, vPars: pengV, vMain: pengM + ' if (aPart > .5 && aPart < 1.5) vColor *= iA.rgb; if (aPart > 9.5 && aPart < 19.) vColor *= iB.rgb;', fPars: rimP + 'varying vec3 vO; varying float vP;', fOut: RIM,
      fColor: `if (vP < .5 && vO.z > 0.) { float e = fwidth(vO.y)*.8+.004; vec2 q = vec2(abs(vO.x), vO.y);
        float w = 1.-smoothstep(1.-e*3., 1.+e*3., length((q-vec2(0.,.37))/vec2(.265,.335))); w = max(w, 1.-smoothstep(.135-e,.135+e, length((q-vec2(.105,.93))*vec2(1.,.92)))); w = max(w, 1.-smoothstep(.1-e,.1+e, length(q-vec2(.05,.86))));
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.,.975,.94), w); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.,.55,.45), (1.-smoothstep(.02,.055,length((q-vec2(.18,.87))*vec2(1.,1.3))))*.6);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.012,.012,.03), 1.-smoothstep(.041-e,.041+e, length((q-vec2(.112,.955))*vec2(1.1,.85)))); }` });
    const folk = inst(pGeo, pengMat, CROWD, false), guests = inst(gGeo, pengMat, GUESTS, true); folk.receiveShadow = true; guests.customDepthMaterial = patch(new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }), 'pengd', { vPars: pengV, vMain: pengM });
    const PEAKERS = 128, ALL = CROWD + PEAKERS, W = { n: 0, sp: 0, up0: CROWD, up1: CROWD, a: new Float32Array(ALL * 4), b: new Float32Array(ALL * 4), x: new Float32Array(ALL), z: new Float32Array(ALL), h: new Float32Array(ALL), s: new Float32Array(ALL), ph: new Float32Array(ALL), hop: new Float32Array(ALL), y: new Float32Array(ALL) }; // up0..up1: the freezing ones on Cocoa Peak, drawn only up there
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
      W.n = n; W.up1 = W.up0;
      if (S.built.gondola) { const q = seeded(7 + S.harbor); let m = W.up0; for (let row = 0; row < 10; row++) for (let i = 0; i < 20; i++) { // on the peak they press closer together
        const x = 60.9 + (i + (row & 1) * 0.5) * 0.84 + (q() - 0.5) * 0.24, z = -9.35 - row * 0.8 + (q() - 0.5) * 0.22; let ok = x < 77.2 - row * 0.12 && z > -16.9 && m < ALL; for (const c of [3, 4]) if (abs(x - C.counters[c].x) < lerp(1.7, 2.5, clamp((-9.4 - z) / 4.4, 0, 1)) && z > (S.built.till2 || c === 3 ? -15.4 : -11.2)) ok = false; if (!ok || q() < 0.05 + max(0, row - 4) * 0.13) continue;
        W.x[m] = x; W.z[m] = z; W.h[m] = clamp(Math.atan2(C.counters[S.built.till2 && x > 69.3 ? 4 : 3].x - x, 4.5) * 0.7, -0.9, 0.9) + (q() - 0.5) * 0.5; W.s[m] = 0.88 + q() * 0.28; W.ph[m] = q() * TAU; W.hop[m] = W.y[m] = 0; dress(W.a, W.b, m, Math.floor(q() * 6), Math.floor(q() * 6), q() < 0.62 ? 3 : 1); m++; } W.up1 = m; }
    };

    /* Characters */
    const me = otter(matte); me.root.scale.setScalar(1.08); scene.add(me.root);
    const packK = new Kit(); packK.add(rbox(0.52, 0.62, 0.07, 0.03), 0xc9875a, { p: [0, 0.28, 0.24], ao: 0 }); packK.add(rbox(0.9, 0.07, 0.56, 0.03), 0xeabd86, { p: [0, 0, 0], ao: 0 }); for (const s of [-1, 1]) packK.add(rbox(0.07, 0.12, 0.56, 0.03), 0x93583d, { p: [s * 0.44, 0.04, 0], ao: 0 });
    const pack = packK.mesh(matte); pack.position.set(0, 0.68, -0.62); me.spine.add(pack);
    const crew = {}, figOf = role => { if (!crew[role]) { crew[role] = role === 'netter' || role === 'cook' ? market.helper(role) : role === 'forager' && hollow.helper ? hollow.helper(role) : (role === 'barista' || role === 'plumber') && peak.helper ? peak.helper(role) : role === 'miner' && quarry.helper ? quarry.helper(role) : role === 'porter' ? puffin(matte) : role === 'breaker' || role === 'breaker2' ? armed(bear(matte, role === 'breaker2')) : walrus(matte); crew[role].root.scale.setScalar(role === 'porter' ? 1.14 : role === 'breaker' ? 1.2 : role === 'breaker2' ? 1.14 : role === 'netter' ? 1.22 : role === 'cook' ? 1.2 : role === 'barista' ? 1.16 : 1.12); if (role === 'breaker' || role === 'breaker2') crew[role].hand.position.set(0, 0.98, 0.06); scene.add(crew[role].root); crew[role].walk = crew[role].amp = 0; } return crew[role]; }; me.walk = me.amp = 0;
    const pickG = pickGeo(), armed = f => { // one pick in the hands, one slung on the back
      f.hand = new THREE.Mesh(pickG, matte); f.slung = new THREE.Mesh(pickG, matte); f.hand.castShadow = f.slung.castShadow = true; f.hand.visible = f.slung.visible = false; f.spine.add(f.hand, f.slung); f.sw = 0; return f; };
    armed(me); me.hand.position.set(0, 0.98, 0.04); let clerk = null;

    /* Ice blocks: back walls, then the frozen fish, then the clear front walls with frost, snow and cracks */
    const BLOCKS = 14, GIANTS = 2, iceE = { value: 0 }, iceU = { uNoise: U.noise, uCrack: { value: crackTex() }, uRim: U.rim, uGloss: { value: 0.55 }, uIceA: cu(), uIceB: cu(), uSnowC: G.snow, uGlow: iceE };
    const shellG = rbox(2, 2, 2, 0.3, 2); { const A = shellG.attributes.position; for (let i = 0; i < A.count; i++) { const x = A.getX(i), y = A.getY(i), z = A.getZ(i); A.setXYZ(i, x * (1 - 0.05 * y) + 0.06 * sin(z * 1.9 + 1), y + 0.05 * sin(x * 1.7 + z), z * (1 - 0.04 * y) + 0.06 * sin(x * 2.1)); } }
    const iIce = iattr(shellG, 'iIce', BLOCKS, 4), iceV = 'attribute vec4 iIce; varying vec3 vO, vN; varying vec4 vI;', iceVM = 'vO = position; vN = normal; vI = iIce;', iceP = 'varying vec3 vO, vN; varying vec4 vI; uniform vec3 uIceA, uIceB, uSnowC; uniform float uGlow;';
    // The giant one: a big lump with smaller ones frozen to it. aO is each lump's own -1..1 space, for frost and cracks. vI.w = 2 + how much it is faded so that the otter shows behind it.
    const giantG = (() => {
      const k = new Kit(), O3 = [], lump = (w, h, d, r, x, y, z, turn, lean, n) => { const g = rbox(w, h, d, r, n), A = g.attributes.position; for (let i = 0; i < A.count; i++) { const X = A.getX(i) / w * 2, Y = A.getY(i) / h * 2, Z = A.getZ(i) / d * 2; O3.push(X, Y, Z); A.setXYZ(i, A.getX(i) * (1 - 0.1 * Y) + 0.05 * w * sin(Z * 1.7 + Y * 2.1), A.getY(i) + (Y > 0 ? 0.07 * h * sin(X * 1.8 + 0.6) - 0.05 * h * Z : 0), A.getZ(i) * (1 - 0.09 * Y) + 0.05 * d * sin(X * 1.9 + Y * 1.6)); } g.computeVertexNormals(); k.add(g, 0xffffff, { p: [x, y, z], r: [0, turn, lean], ao: 0 }); };
      lump(1.86, 1.9, 1.86, 0.3, 0, -0.05, 0, 0, 0, 3); lump(0.86, 0.62, 0.8, 0.13, 0.98, -0.62, 0.42, 0.5, -0.16, 1); lump(0.7, 0.46, 0.66, 0.11, -0.92, -0.72, 0.6, -0.4, 0.2, 1); lump(0.8, 0.8, 0.72, 0.13, -0.86, -0.5, -0.72, 0.3, 0.12, 1);
      const g = k.geometry(); g.setAttribute('aO', new THREE.Float32BufferAttribute(O3, 3)); return g;
    })(), gIce = iattr(giantG, 'iIce', GIANTS, 4), giantV = iceV + ' attribute vec3 aO;', giantVM = 'vO = aO; vN = normal; vI = iIce;';
    const backMat = big => patch(new THREE.MeshLambertMaterial({ side: THREE.BackSide, transparent: big }), big ? 'icebg' : 'iceb', { uni: iceU, vPars: big ? giantV : iceV, vMain: big ? giantVM : iceVM, fPars: iceP, fColor: 'diffuseColor.rgb = mix(uIceA*.62, uIceA, smoothstep(-.6,1.,vO.y));' + (big ? 'diffuseColor.a = 1.-(vI.w-2.)*.62;' : ''), fOut: 'outgoingLight = mix(outgoingLight, diffuseColor.rgb, .55 + uGlow*.3);' });
    const frontMat = big => patch(new THREE.MeshLambertMaterial({ transparent: true, depthWrite: false }), big ? 'icefg' : 'icef', { uni: iceU, vPars: big ? giantV : iceV, vMain: big ? giantVM : iceVM, fPars: iceP + glossP + 'uniform sampler2D uNoise, uCrack;',
      fColor: `vec3 q3 = abs(vO); float mx = max(q3.x,max(q3.y,q3.z)), mn = min(q3.x,min(q3.y,q3.z)), md = q3.x+q3.y+q3.z-mx-mn; vec3 an = abs(vN);
        vec2 fu = an.y > max(an.x,an.z) ? vO.xz : an.x > an.z ? vO.zy : vO.xy; float ns = texture2D(uNoise, fu*.21+vI.z).r, nf = texture2D(uNoise, fu*.55+vI.z*1.7).g;
        float fr = pow(1.-saturate(dot(normalize(vViewPosition), normalize(vNormal))), 2.), edge = smoothstep(.74,.93,md), veil = smoothstep(.54,.68,nf)*.2 + smoothstep(.62,.7,ns)*.12, side = 1.-smoothstep(.3,.8,vN.y);
        vec3 c = mix(uIceA, uIceB, clamp(fr*.8+edge*1.1+veil+.1,0.,1.)); float al = max(max(mix(.05,.72,fr)+side*.14, edge*.88), veil);
        vec2 cu = fu*(vI.w > .5 ? .47 : .40)+.5; ${big ? 'if (an.y < max(an.x,an.z)) cu = vec2(fu.x*.44, fu.y*.60+.12)+.5;' : ''} vec3 ck = texture2D(uCrack, cu).rgb, cd = texture2D(uCrack, cu+vec2(.018,-.016)).rgb; vec3 on = step(vec3(.04,.32,.6), vec3(vI.x)); float thick = vI.x > .78 ? .10 : .22;
        float line = smoothstep(thick, thick+.5, max(ck.r*on.r, max(ck.g*on.g, ck.b*on.b))), under = smoothstep(thick, thick+.5, max(cd.r*on.r, max(cd.g*on.g, cd.b*on.b)));
        ${big ? 'veil *= .55; line = max(line, smoothstep(.3,.8, texture2D(uCrack, fu.yx*.36+vec2(.31,.62)).r)*step(.2,vI.x)*.85); line = max(line, smoothstep(.3,.8, texture2D(uCrack, fu*vec2(-.8,.8)+.36).g)*step(.45,vI.x)*.8); line = max(line, smoothstep(.2,.7, texture2D(uCrack, fu.yx*.75+.55).r)*step(.7,vI.x)*.9);' : ''}
        c = mix(c, uIceA*.35, under*.75); al = max(al, under*.6); al = max(al, vI.x*.16); c = mix(c, vec3(1.), line); al = max(al, line);
        float snow = smoothstep(.55,.85,vN.y)*smoothstep(.02,.16, md*.62+(ns-.5)*1.1+(nf-.5)*.5-.42); c = mix(c, uSnowC, snow); al = max(al, snow*.97); c += vI.y*.5; al = max(al, vI.y*.55); ${big ? 'al *= 1.-(vI.w-2.)*.46;' : ''} diffuseColor = vec4(c, al);`,
      fOut: 'outgoingLight = mix(outgoingLight, diffuseColor.rgb, .30+uGlow*.4); outgoingLight += uIceB*pow(1.-saturate(dot(normalize(vViewPosition), normal)),2.)*uGlow*.6;' + GLOSS + 'diffuseColor.a = min(1., diffuseColor.a + smoothstep(.80,.92,dot(mir, normalize(vec3(-.42,.74,.52))))*.4);' });
    const iceBack = inst(shellG, backMat(false), BLOCKS, true), iceFront = inst(shellG, frontMat(false), BLOCKS, false), giantBack = inst(giantG, backMat(true), GIANTS, true), giantFront = inst(giantG, frontMat(true), GIANTS, false); iceFront.renderOrder = giantFront.renderOrder = 5; giantBack.renderOrder = 4;
    const frozenM = patch(new THREE.MeshPhongMaterial({ vertexColors: true, specular: 0x222222, shininess: 40, transparent: true }), 'frozen', { uni: { uRim: U.rim, uGloss: { value: 0 } }, vPars: 'attribute float iFade; varying float vFd;', vMain: 'vFd = iFade;', fPars: glossP + 'varying float vFd;', fOut: RIM + GLOSS + 'diffuseColor.a = 1.-vFd;' });
    const frozen = {}, fades = {}; KINDS.forEach(k => { const m = frozenM.clone(); m.map = fishT[k]; m.onBeforeCompile = frozenM.onBeforeCompile; m.customProgramCacheKey = () => 'frozen'; m.emissive = new THREE.Color(0xffffff); m.emissiveMap = fishT[k]; m.emissiveIntensity = 0.1; const g = fishG[k].clone(); fades[k] = iattr(g, 'iFade', 16, 1); frozen[k] = inst(g, m, 16, false); frozen[k].renderOrder = 4.5; });
    const chests = inst(chestGeo(), matte, BLOCKS, false);
    const blocks = Array.from({ length: BLOCKS }, () => ({ id: 0, seen: false, ph: 0, jx: 0, jz: 0, j: 0, jv: 0, flash: 0, dmg: 0, fade: 0, stage: 0, size: 'small', r: 1, x: 0, z: 0, yaw: 0, fish: null, loot: false, fall: 0, T: 0, Tq: 0, ox: 0, oz: 0 })), M0 = new THREE.Matrix4(), M1 = new THREE.Matrix4(), M2 = new THREE.Matrix4(), O = new THREE.Object3D(); O.rotation.order = 'YXZ';
    const blockOf = b => { let free = null; for (let i = 0; i < BLOCKS; i++) { if (blocks[i].id === b.id) return blocks[i]; if (!blocks[i].id) free = blocks[i]; } const v = free || blocks[0]; v.id = b.id; v.ph = Math.random() * TAU; v.j = v.jv = v.flash = v.fall = v.fade = 0; v.dmg = 1 - b.hp / b.max; v.stage = Math.floor(v.dmg * 4); v.size = b.size; v.r = b.r; v.fish = b.fish; v.loot = b.loot; return v; };
    // One block with what is frozen in it. M0 says where it is and how it leans.
    const HY = { small: 0.86, big: 1.32, giant: 2.4 }, GF = [[0.1, 1.28, 0.1, 0.86, 1], [-0.12, 0.2, 0.22, 0.8, -1], [0.16, -0.72, 0.34, 0.86, 1]]; let nIce = 0, nGiant = 0, nc2 = 0; // GF: x, y, z, roll, which way it looks
    const putBlock = v => {
      const giant = v.size === 'giant', big = v.size === 'big', hx = v.r * 0.9, hy = HY[v.size], n = giant ? nGiant : nIce; if (n >= (giant ? GIANTS : BLOCKS)) return; if (giant) nGiant++; else nIce++;
      const Z = giant ? gIce.array : iIce.array; M1.makeScale(hx, hy, hx); M1.premultiply(M0); M1.toArray((giant ? giantBack : iceBack).instanceMatrix.array, n * 16); M1.toArray((giant ? giantFront : iceFront).instanceMatrix.array, n * 16); Z[n * 4] = v.dmg; Z[n * 4 + 1] = v.flash; Z[n * 4 + 2] = v.ph; Z[n * 4 + 3] = giant ? 2 + v.fade : big ? 1 : 0; const F = v.fish;
      for (let j = 0; j < F.length; j++) { const kd = F[j], m = frozen[kd], G1 = girth(kd); if (!m || m.count >= 16) continue; let s, side = 0;
        if (giant) { const q = GF[j % 3]; s = 2.75 / FJ.FISH[kd].len; O.position.set(q[0], q[1], q[2]); O.rotation.set(0, -PI / 2 * q[4], q[3] * q[4]); } // stacked, flank to the camera
        else { s = (F.length > 1 ? 1.62 : hx * 1.68) / FJ.FISH[kd].len; side = F.length > 1 ? (j ? 1 : -1) : 0; O.position.set(side * 0.08, hy - (F.length > 1 ? 0.62 : 0.55) - (v.loot ? 0.06 : 0), side * hx * 0.41); O.rotation.set(0, side > 0 ? -PI / 2 : PI / 2, side > 0 ? -1.2 : 1.2); } // on its side, flank up, so that it reads from above
        O.scale.setScalar(s); O.updateMatrix(); M2.makeTranslation(0, -G1 * 0.93, 0); M1.multiplyMatrices(M0, O.matrix).multiply(M2); fades[kd].array[m.count] = giant ? v.fade * 0.52 : 0; m.setMatrixAt(m.count++, M1); }
      if (v.loot) { O.position.set(giant ? 0.62 : hx * (big ? 0.42 : 0.4), giant ? -1.62 : hy - (big ? 0.78 : 0.5), giant ? 0.72 : big ? 0 : hx * 0.5); O.rotation.set(0.25, giant ? 0.25 : 0.7, 0); O.scale.setScalar(giant ? 1.35 : big ? 0.82 : 0.5); O.updateMatrix(); M1.multiplyMatrices(M0, O.matrix); chests.setMatrixAt(nc2++, M1); }
    };
    // Shards of a broken block: fly, splash, bob a moment, sink
    const SHARDS = 120, shardG = new THREE.IcosahedronGeometry(1, 0); { const A = shardG.attributes.position; for (let i = 0; i < A.count; i++) A.setXYZ(i, A.getX(i) * (1 + 0.25 * sin(A.getY(i) * 5)), A.getY(i) * (1 + 0.3 * sin(A.getZ(i) * 4 + 1)), A.getZ(i) * (1 + 0.2 * sin(A.getX(i) * 6))); shardG.computeVertexNormals(); shardG.setAttribute('color', new THREE.BufferAttribute(new Float32Array(A.count * 3).fill(1), 3)); }
    const shardM = glossy({ transparent: true, opacity: 0.9, shininess: 90, specular: 0x888888 }, 0.5), shards = inst(shardG, shardM, SHARDS, true), H = Array.from({ length: SHARDS }, () => ({ t: 9, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, rx: 0, rz: 0, vr: 0, s: 0, wet: 0 })); let nextShard = 0;
    const shard = (x, y, z, vx, vy, vz, s) => { const h = H[nextShard = (nextShard + 1) % SHARDS]; h.t = h.wet = 0; h.x = x; h.y = y; h.z = z; h.vx = vx; h.vy = vy; h.vz = vz; h.s = s; h.rx = Math.random() * 6; h.rz = Math.random() * 6; h.vr = rr1() * 9; };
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


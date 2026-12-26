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
    const wade = (x, z) => z < 9.6 ? 0 : -0.98 * ss(-0.3, 0.7, seaD(x, z)); // how deep someone stands at a spot in the river
    const ripple = (x, z, on, wide) => { board(14, x, SEA_Y + 0.05, z, wide * (1 + 0.05 * sin(time * 3.1 + x)), time * 0.25, -1, 0.05, 1, 1, 1, 0.85 * on); board(9, x, SEA_Y + 0.05, z, wide * (1.15 + (time * 0.7 % 1) * 0.75), 0, -1, 0.05, 1, 1, 1, 0.5 * on * (1 - time * 0.7 % 1)); };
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

    const padW = 1.95, padL = padW * PAD_H / PAD_W / sin(PITCH), padViews = Array.from({ length: 6 }, () => { const c = canvasOf(PAD_W, PAD_H), t = texOf(c), m = new THREE.Mesh(flat, decal({ map: t, emissiveMap: t, emissive: 0xffffff, emissiveIntensity: 0.42, color: 0xb8b8b8 })); m.rotation.y = YAW; m.renderOrder = 2; m.visible = false; m.receiveShadow = true; scene.add(m); return { id: '', g: c.getContext('2d'), t, m, pop: 0, text: '', k: -1, rich: false, seen: false, cost: 1, icon: '', beat: 0 }; });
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

    /* Built things: made per harbor, shown when bought */
    let place = null, home = null, saw = [], stalls = [], smokeH = null, drill = null, nets = null, ship = null, shipOn = false; const pops = [];
    const dropIn = o => { o.visible = true; for (let i = 0; i < pops.length; i++) if (pops[i].o === o) { pops[i].t = 0; pops[i].hit = false; return; } pops.push({ o, t: 0, hit: false }); };
    const showShip = on => { if (on === shipOn) return; shipOn = on; if (on) { ship.visible = true; ship.userData.sail = 0; } else ship.visible = false; };
    let builtN = 0, themeN = 0; const countBuilt = () => { let n = 0; for (const k in S.built) n++; return n; };
    const layout = () => { // show exactly what is built
      const b = S.built; builtN = countBuilt(); saw[0].g.visible = !b.saw2; saw[1].g.visible = !!b.saw2; stalls[1].visible = !!b.counter2; pileD[1].visible = !!b.counter2; place.net2.visible = place.rope2.visible = !b.counter2; smokeH.visible = !!b.smoke; drill.visible = !!b.glacier; nets.visible = !!b.tuna; if (clerk) clerk.root.visible = !!b.cashier;
      place.wild.visible = !b.yard; place.gate.visible = !b.yard; U.west.value = b.yard ? 1 : 0; yardM[1].visible = !!b.yard; yardM[2].visible = !!b.ice; U.bank.value = b.ice ? 1 : 0; place.bank.visible = place.south.visible = !b.ice; southT = b.ice ? 9 : -1; yardM[1].material.opacity = yardM[2].material.opacity = 1; gateT = b.yard ? 9 : -1; G.lane2.value = b.counter2 ? 1 : 0;
    };
    // Two rows of logs that hop and sink one after another: the west gate and the palisade before the river. t < 0 = closed.
    let gateT = -1, southT = -1; const sinkLogs = (m, t, mid, put) => { const A = m.instanceMatrix.array; for (let i = 0; i < m.count; i++) { const k = clamp(t * 1.5 - abs(i - mid) * 0.045, 0, 1), y = t < 0 ? 0 : 0.35 * sin(min(1, k * 2.2) * PI) * (k < 0.46 ? 1 : 0) - 1.6 * ss(0.4, 1, k); put(A, i, -0.05 + y, 1 + ((i * 11) % 7 - 3) * 0.028, ((i * 7) % 5 - 2) * 0.012); } m.instanceMatrix.needsUpdate = true; };
    const westLog = (A, i, y, h, j) => putM(A, i, -7.05 + j, y, lerp(7.45, -7.3, i / 38), i * 1.3, 0, 1, h, 1), southLog = (A, i, y, h, j) => putM(A, i, lerp(-6.35, 6.75, i / 33), y, 8.72 + j, i * 1.3, 0, 1, h, 1);
    const gateLogs = () => { sinkLogs(place.gate, gateT, 8, westLog); sinkLogs(place.south, southT, 16, southLog); };
    const setTheme = () => {
      themeN = S.harbor; P = THEMES[S.harbor % 3]; const lit = new THREE.Color(P.lit), sh = new THREE.Color(P.shade), snow = new THREE.Color(P.snow);
      hemi.color.setRGB(sh.r / snow.r, sh.g / snow.g, sh.b / snow.b); hemi.groundColor.set(P.bounce); hemi.groundColor.multiplyScalar(P.night ? 0.8 : 0.72); hemi.intensity = 1; const k = 1 / sin(P.elev); sun.color.setRGB((lit.r - sh.r) * k / snow.r, (lit.g - sh.g) * k / snow.g, (lit.b - sh.b) * k / snow.b); sun.intensity = 1;
      const ax = -0.5 * RX - 0.87 * UX, az = -0.5 * RZ - 0.87 * UZ, al = Math.hypot(ax, az); L.set(ax / al * cos(P.elev), sin(P.elev), az / al * cos(P.elev));
      scene.background.set(P.sky); scene.fog.color.set(P.sky); U.rim.value.set(P.rim).multiplyScalar(P.rimK); U.aur.value = P.night; uTrue.value = P.night ? 0.45 : 0.85; for (const n of ['snow', 'snow2', 'floor', 'floor2', 'ice', 'shallow', 'deep', 'foam', 'glint']) G[n].value.set(P[n]); G.glintK.value = P.glintK; flU.uCol.value.set(P.snow); iceU.uIceA.value.set(P.berg); iceU.uIceB.value.set(P.berg2); iceE.value = P.night; shardM.color.set(mix(P.berg, P.berg2, 0.62)); shadeC.set(P.shade).multiplyScalar(0.86); for (const k of KINDS) frozen[k].material.emissiveIntensity = P.night ? 0.34 : 0.1; glowM.color.set(P.glow).multiplyScalar(0.12);
      yardM.forEach((m, i) => { const q = i + '' + P.night; m.material.map = yardT[q] || (yardT[q] = yardTex(i, P.night)); m.material.needsUpdate = true; });
      if (home) { scene.remove(home); home.traverse(o => { if (o.geometry && o.geometry !== flat) o.geometry.dispose(); if (o.isInstancedMesh) o.dispose(); }); if (clerk) scene.remove(clerk.root); }
      home = new THREE.Group(); scene.add(home); pops.length = 0; place = buildPlace(P, M, seeded(5)); const group = (...m) => { const g = new THREE.Group(); g.add(...m); home.add(g); return g; }, at = (o, x, y, z) => { o.position.set(x, y, z); return o; };
      home.add(place.stat, place.net, place.net2, place.rope2, place.floes, place.boat, place.wild, place.bank, place.gate, place.south, ...place.groves, trayAt()); 
      const lights = lit2 => lit2.idx.length ? [lit2.mesh(glow, { cast: false, receive: false })] : [];
      home.add(...lights(place.lit));
      if (P.night) { const gk = new Kit(); for (const [x, z, r] of [...place.pools, [C.counters[0].x, -6.6, 3.2]]) gk.add(flat, 0xffffff, { p: [x, 0.05, z], s: [r * 2, 1, r * 2], ao: 0 }); const gm = new THREE.Mesh(gk.geometry({ uv: true }), glowM); gm.renderOrder = 1; home.add(gm); }
      saw = [0, 1].map(i => { const l = new Kit(), s = sawStation(P, l, i), g = group(s.k.mesh(matte), ...lights(l)), arm = s.arm.mesh(gloss), blade = s.blade.mesh(gloss); arm.position.set(0.35, s.B.y, s.B.z); blade.position.set(0, 0, s.B.reach); arm.add(blade); g.add(arm); at(g, C.saw.x, 0, C.saw.z); return { g, arm, blade, B: s.B }; });
      stalls = C.counters.map(c => { const l = new Kit(), s = stall(P, l, c.w); return at(group(s.mesh(matte), ...lights(l)), c.x, 0, c.z); });
      { const l = new Kit(), s = smokehouse(P, l); smokeH = at(group(s.mesh(matte), ...lights(l)), -12.5, 0, 2.4); } { const l = new Kit(), s = drillKit(P, l), a = s.a.mesh(gloss); a.position.y = -0.3; drill = at(group(s.k.mesh(matte), a, ...lights(l)), 9.0, SEA_Y + 0.14, 8.6); drill.userData.auger = a; } nets = group(buoys(P).mesh(gloss)); { const l = new Kit(), s = shipKit(P, l); ship = at(group(s.mesh(matte), ...lights(l)), -16, SEA_Y - 0.25, 14.8); ship.rotation.y = PI; ship.visible = false; shipOn = false; }
      clerk = seal(matte, P); clerk.root.position.set(4.35, 0, -6.35); clerk.root.rotation.y = -0.75; scene.add(clerk.root);
      layout(); gateLogs(); gather(); for (const v of padViews) { v.id = ''; v.m.visible = false; } shadowBox();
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
          case 'slab': age = 0; fly(true, e.kind, C.saw.x + 0.2, 1.1, C.saw.z, 0, 0, 0, 0, 0.42, 1.25); for (let n = 0; n < 7; n++) bit(C.saw.x + 0.3, 1.1 + rr1() * 0.4, C.saw.z + rr1() * 0.4, -1.2 - Math.random() * 2.4, 1.5 + Math.random() * 2.5, 0.6 + rr1() * 1.8, 0.6, 0.045 + Math.random() * 0.04, n % 2 ? FLESH_HEX[e.kind] : P.snow); break;
          case 'saw-done': for (let n = 0; n < 4; n++) puff(7, C.saw.x + rr1(), 1.4 + rr1() * 0.4, C.saw.z + rr1() * 0.5, 0, 0.6, 0, 0.5, 0.2, 0.55, 0xffffff); break;
          case 'pickup': traySlot(S.tray.length); fly(true, S.player.carry[S.player.carry.length - 1] || 'salmon', spot.x, spot.y, spot.z, 3, 0, 0, 0, 0.2, 0.7); break;
          case 'drop': { const k = S.stock[e.counter][S.stock[e.counter].length - 1] || 'salmon'; if (e.helper) { const h = S.helpers.find(q => q.role === 'porter'); if (h) fly(true, k, h.x + sin(h.heading) * 0.7, 1.1, h.z + cos(h.heading) * 0.7, 1 + e.counter, 0, 0, 0, 0.22, 0.6); } else { carrySpot(S.player.carry.length, S.player.carry.length + 1); fly(true, k, stackAt.x, stackAt.y, stackAt.z, 1 + e.counter, 0, 0, 0, 0.24, 0.7); } break; }
          case 'sale': { shelfSlot(e.counter, S.stock[e.counter].length); fly(true, e.kind, spot.x, spot.y, spot.z, 4, e.x, 1.5, e.z, 0.24, 0.6, 0.8); pileSlot(e.counter, max(0, pileCount(S.cashPile[e.counter]) - 1)); fly(false, '', e.x, 1.1, e.z + 0.3, 5, spot.x, spot.y, spot.z, 0.42, 1.3); if (e.rush) puff(10, e.x + rr1() * 0.4, 1.9, e.z, 0, 1.6, 0, 0.7, 0.35, 0.5); for (let n = 0; n < 6; n++) { const q = Math.random() * W.sp | 0; if (W.y[q] <= 0) W.hop[q] = 2.2 + Math.random(); } break; }
          case 'happy': for (let n = 0; n < 4; n++) puff(n % 2 ? 7 : 6, e.x + rr1() * 0.45, 1.7 + Math.random() * 0.4, e.z, rr1() * 0.5, 1.1 + Math.random() * 0.7, 0, 1.0, 0.25, n % 2 ? 0.45 : 0.6); break;
          case 'collect': if (time - billT > 0.05) { billT = time; const c = C.cash[e.pile]; fly(false, '', c.x + rr1() * 0.6, 0.4, c.z + rr1() * 0.6, 3, 0, 0, 0, e.auto ? 0.5 : 0.28, e.auto ? 2.4 : 0.9); if (e.auto) for (let n = 0; n < 2; n++) fly(false, '', c.x + rr1() * 0.6, 0.4, c.z + rr1() * 0.6, 3, 0, 0, 0, 0.55 + n * 0.1, 2.6); } break;
          case 'pay': { const v = padViews.find(q => q.id === e.id); if (v) { v.beat = 1; paintPad(v, S.paid[e.id] || 0); } for (let n = 0; n < 2; n++) fly(false, '', S.player.x, 1.1, S.player.z, 4, e.x + rr1() * 0.5, 0.06, e.z + rr1() * 0.5, 0.3 + n * 0.06, 1.0); break; }
          case 'chip': { const w = e.helper ? S.helpers.find(q => q.role === 'breaker') || S.player : S.player, r = C.river[e.size].r, dx = w.x - e.x, dz = w.z - e.z, d = Math.hypot(dx, dz) || 1, hx = e.x + dx / d * r * 0.9, hz = e.z + dz / d * r * 0.9; const v = blocks.find(q => q.id === e.id); if (v) { v.jx = -dx / d; v.jz = -dz / d; v.jv = 6; v.flash = 1; }
            for (let n = 0; n < 12; n++) bit(hx + rr1() * 0.2, 0.75 + rr1() * 0.3, hz + rr1() * 0.2, dx / d * (1 + Math.random() * 2.6) + rr1() * 1.8, 2 + Math.random() * 3, dz / d * (1 + Math.random() * 2.6) + rr1() * 1.8, 0.7, 0.05 + Math.random() * 0.075, n % 3 ? P.berg2 : P.berg, 11); puff(7, hx, 0.95, hz, 0, 0, 0, 0.22, 0.5, 1.3); puff(8, hx, 0.8, hz, dx / d, 0.6, dz / d, 0.4, 0.3, 0.95, 0xffffff, 0.8); puff(9, e.x, SEA_Y + 0.06, e.z, 0, 0, 0, 0.7, r * 1.9, r * 3.4, 0xffffff, 0.6); if (!e.helper) shake = max(shake, 0.32); break; }
          case 'shatter': { const big = e.size === 'big', r = C.river[e.size].r, n0 = big ? 20 : 13; for (let n = 0; n < n0; n++) { const h = H[nextShard++ % SHARDS], a = n / n0 * TAU + Math.random() * 0.5, v = 1.6 + Math.random() * (big ? 3.4 : 2.6); h.t = 0; h.wet = 0; h.x = e.x + cos(a) * r * 0.5; h.z = e.z + sin(a) * r * 0.5; h.y = 0.2 + Math.random() * r * 1.1; h.vx = cos(a) * v; h.vz = sin(a) * v; h.vy = 3 + Math.random() * 4.2; h.rx = Math.random() * 6; h.rz = Math.random() * 6; h.vr = rr1() * 9; h.s = r * (0.17 + Math.random() * 0.2); }
            for (let n = 0; n < 22; n++) bit(e.x + rr1() * r * 0.6, 0.3 + Math.random() * r, e.z + rr1() * r * 0.6, rr1() * 4.5, 2.5 + Math.random() * 5, rr1() * 4.5, 0.95, 0.05 + Math.random() * 0.09, n % 3 === 0 ? P.foam : n % 3 === 1 ? P.berg2 : P.shallow, 11); for (let n = 0; n < 3; n++) puff(9, e.x, SEA_Y + 0.06, e.z, 0, 0, 0, 0.7 + n * 0.3, r * 1.1, r * (3.4 + n * 1.5), 0xffffff, 0.95 - n * 0.2); for (let n = 0; n < 6; n++) puff(8, e.x + rr1() * r * 0.7, 0.3 + Math.random() * 0.6, e.z + rr1() * r * 0.7, rr1() * 1.4, 0.9, rr1() * 1.4, 0.6, r * 0.7, r * 1.7, 0xffffff, 0.75); puff(7, e.x, 0.9, e.z, 0, 0, 0, 0.3, r, r * 3.2);
            for (let q = W.sp; q < W.n; q++) if (abs(W.x[q] - e.x) < 7) W.hop[q] = 2.4 + Math.random() * 2; const v = blocks.find(q => q.id === e.id); if (v) v.id = 0; shake = max(shake, e.helper ? 0.3 : big ? 1.05 : 0.65); break; }
          case 'treasure': for (let n = 0; n < 16; n++) fly(false, '', e.x + rr1() * 0.5, 0.5 + Math.random() * 0.7, e.z + rr1() * 0.5, 3, 0, 0, 0, 0.55 + n * 0.055, 2.4 + Math.random() * 1.6, 1.25); for (let n = 0; n < 7; n++) puff(n & 1 ? 10 : 7, e.x + rr1() * 0.8, 0.8 + Math.random(), e.z + rr1() * 0.8, rr1() * 0.8, 1.7, 0, 0.9, 0.3, 0.55); break;
          case 'build': built(e); break;
          case 'skill': for (let n = 0; n < 10; n++) { const a = n / 10 * TAU; puff(n & 1 ? 10 : 7, S.player.x + cos(a) * 0.7, 0.4, S.player.z + sin(a) * 0.7, cos(a) * 0.6, 2.2, sin(a) * 0.6, 0.8, 0.3, 0.45); } break;
          case 'rush-start': for (let n = 0; n < W.n; n++) W.hop[n] = 2 + Math.random() * 2; break;
          case 'harbor': for (const v of blocks) v.id = 0; for (const h of H) h.t = 9; for (const v of views) if (v.id) { v.id = 0; v.mesh.visible = false; } for (const f of flyers) f.on = false; inAir.fill(0); setTheme(); first = true; padT = hintT = 0; confetti(S.player.x, 1.5, S.player.z, 40); break;
        }
      }
    };
    const FLESH_HEX = { salmon: 0xff7a4a, tuna: 0xd8304f, glacier: 0xf9d3ce, gold: 0xffc240 };
    const built = e => {
      const id = e.id, two = C.counters[1]; padT = 0; confetti(e.x, 0.6, e.z, 42); snowBurst(e.x, e.z, 14, 2.4); for (let n = 0; n < 6; n++) puff(7, e.x + rr1(), 0.8 + Math.random(), e.z + rr1(), 0, 1.2, 0, 0.8, 0.2, 0.7); shake = max(shake, 0.45);
      const west = U.west.value; layout();
      if (id === 'saw2') dropIn(saw[1].g); else if (id === 'counter2') { dropIn(stalls[1]); gather(); confetti(two.x, 1.5, two.z, 20); } else if (id === 'smoke') dropIn(smokeH); else if (id === 'glacier') dropIn(drill); else if (id === 'tuna') dropIn(nets); else if (id === 'cashier') dropIn(clerk.root); else if (id === 'yard') { U.west.value = west; gateT = 0; place.gate.visible = place.wild.visible = true; } else if (id === 'ice') { U.bank.value = 0; southT = 0; place.south.visible = place.bank.visible = true; }
      if (id === 'porter' || id === 'hauler' || id === 'breaker') dropIn(figOf(id).root);
    };

    const render = (dt, evs) => {
      dt = min(dt, 0.1); time += dt; U.time.value = time; events(evs || []); if (S.harbor !== themeN) setTheme(); else if (countBuilt() !== builtN) { layout(); gather(); padT = 0; } nSlab = nCash = nFx = 0; const pl = S.player, night = P.night;

      /* Player */
      const vx = (pl.x - plx) / max(dt, 1e-3), vz = (pl.z - plz) / max(dt, 1e-3); plx = pl.x; plz = pl.z; const jump = abs(vx) + abs(vz) > 30, ax = jump ? 0 : (vx - pvx), az = jump ? 0 : (vz - pvz); pvx = jump ? 0 : vx; pvz = jump ? 0 : vz;
      lvx += (-leanX * 130 - lvx * 9) * dt - ax * 0.22; lvz += (-leanZ * 130 - lvz * 9) * dt - az * 0.22; leanX = clamp(leanX + lvx * dt, -0.55, 0.55); leanZ = clamp(leanZ + lvz * dt, -0.55, 0.55);
      const pull = pl.towing ? pl.straining ? 1 : 0.55 : 0; pullLean += (pull * (pl.moving ? 1 : 0.35) - pullLean) * min(1, dt * 8);
      me.root.position.set(pl.x, wade(pl.x, pl.z), pl.z); me.root.rotation.y = pl.heading; gait(me, pl.moving, pl.speed, dt, pl.straining, pull > 0); me.spine.rotation.x = 0.07 * me.amp + pullLean * 0.42; me.head.rotation.x = -0.16 - pullLean * 0.34; me.tail.rotation.y = sin(time * 3 + me.walk * 0.5) * 0.28; me.tail.rotation.x = -pullLean * 0.3;
      const wet = -me.root.position.y, striking = pl.swing > 0 && !pull; me.sw += ((striking ? 1 : 0) - me.sw) * min(1, dt * 12); me.hand.visible = striking; me.slung.visible = !!S.built.ice && !striking; if (striking) swingPose(me, pl.swing);
      if (pl.carry.length) { me.slung.position.set(-0.44, 1.12, -0.02); me.slung.rotation.set(0.25, 0, -0.12); } else { me.slung.position.set(0.34, 1.3, -0.36); me.slung.rotation.set(0.1, 0.25, -0.62); }
      if (wet > 0.4) { me.root.position.y += sin(time * 2.7) * 0.03; ripple(pl.x, pl.z, ss(0.4, 0.8, wet), 1.5); if (pl.moving) { wakeT -= dt; if (wakeT <= 0) { wakeT = 0.2; puff(9, pl.x - sin(pl.heading) * 0.35, SEA_Y + 0.05, pl.z - cos(pl.heading) * 0.35, 0, 0, 0, 1.0, 0.7, 2.3, 0xffffff, 0.55); bit(pl.x + rr1() * 0.4, SEA_Y, pl.z + rr1() * 0.4, rr1(), 1.8, rr1(), 0.5, 0.06, P.foam, 9); } } }
      if (pull > 0) { const s = sin(me.walk) * 0.12 * me.amp; me.armL.rotation.set(0.95 + s, 0, 0.12); me.armR.rotation.set(0.95 - s, 0, -0.12); } const nc = pl.carry.length, show = max(0, nc - inAir[3]); pack.visible = nc > 0; for (let i = 0; i < show; i++) { carrySpot(i, nc); slab(stackAt.x, stackAt.y, stackAt.z, pl.heading + ((i * 7) % 5 - 2) * 0.03, 0, 0.96, pl.carry[i]); }
      if (pl.straining && pl.moving) { dustT -= dt; if (dustT <= 0) { dustT = 0.16; if (wet < 0.1) bit(pl.x + rr1() * 0.2, 0.08, pl.z + rr1() * 0.2, rr1() - sin(pl.heading), 1.4, rr1() - cos(pl.heading), 0.4, 0.06, P.snow); puff(8, pl.x + rr1() * 0.25, 1.95, pl.z, rr1() * 0.5, 0.7, 0, 0.45, 0.1, 0.22, 0x9fdcff, 0.9); } }

      /* Helpers */
      for (const r in crew) crew[r].on = false;
      for (let i = 0; i < S.helpers.length; i++) { const h = S.helpers[i], f = figOf(h.role); if (!f.ly) f.ly = f.legL.position.y; f.on = true; f.root.position.x = h.x; f.root.position.z = h.z; f.root.rotation.y = h.heading; f.root.position.y = wade(h.x, h.z); const hold = h.role === 'porter' || h.towing || h.swing > 0; gait(f, h.moving, h.towing ? 1.5 : 3.4, dt, !!h.towing, hold);
        if (h.role === 'porter') { f.spine.rotation.x = 0; f.armL.rotation.set(-1.05, 0.35, -0.3); f.armR.rotation.set(-1.05, -0.35, 0.3); const sx = sin(h.heading), cz = cos(h.heading), by = 0.79 + f.spine.position.y; for (let j = 0; j < h.carry.length; j++) slab(h.x + sx * 0.82, by + j * SLAB.h * 0.95 + f.root.position.y, h.z + cz * 0.82, h.heading + ((j * 7) % 5 - 2) * 0.05, f.spine.rotation.z * 0.6, 0.92, h.carry[j]); }
        else if (h.role === 'breaker') { f.hand.visible = h.swing > 0; f.slung.visible = !f.hand.visible; f.slung.position.set(0.36, 1.3, -0.4); f.slung.rotation.set(0.1, 0.25, -0.62); f.spine.rotation.x = 0.05; f.head.rotation.x = -0.16; if (h.swing > 0) swingPose(f, h.swing); const w = -f.root.position.y; if (w > 0.4) { f.root.position.y += sin(time * 2.7 + 1) * 0.03; ripple(h.x, h.z, ss(0.4, 0.8, w), 1.7); } }
        else { f.spine.rotation.x = h.towing ? 0.3 : 0.04; f.head.rotation.x = h.towing ? -0.5 : -0.16; if (h.towing) { f.armL.rotation.set(0.85, 0, 0.1); f.armR.rotation.set(0.85, 0, -0.1); } }
      }
      for (const r in crew) crew[r].root.visible = crew[r].on;
      if (clerk.root.visible) { clerk.spine.position.y = abs(sin(time * 2.6)) * 0.03; clerk.head.rotation.y = sin(time * 0.9) * 0.35; clerk.head.rotation.z = sin(time * 1.7) * 0.06; clerk.armL.rotation.x = -0.9 + sin(time * 7) * 0.25; clerk.armR.rotation.x = -0.9 - sin(time * 7) * 0.25; }

      /* Fish */
      for (let i = 0; i < views.length; i++) views[i].seen = false; face.visible = ropes[0].visible = ropes[1].visible = sleds[0].visible = sleds[1].visible = false; let cutting = null;
      for (let i = 0; i < S.fish.length; i++) {
        const f = S.fish[i], v = viewOf(f), F = FJ.FISH[f.kind], m = v.mesh, u = v.u; v.seen = true;
        const dx = f.x - v.px, dz = f.z - v.pz, sp = Math.hypot(dx, dz) / max(dt, 1e-3); v.move += (min(sp, 6) - v.move) * min(1, dt * 8); let y = f.y, pitch = 0, roll = 0, bend = 0, lift = 0, spinOut = 0; const swimY = f.state === 'towed' && f.z > 9.6 ? wade(f.x, f.z) * 0.62 : 0;
        if (v.state !== f.state) { if (f.state === 'beached' && v.state === 'leap') v.sqv = -7.5; else if (f.state === 'queued') v.sqv = -3; v.flop = 1.2 + v.seed * 0.12; v.state = f.state; }
        m.visible = f.t >= 0 || f.state !== 'leap';
        if (f.state === 'leap') { if (f.from && f.t >= 0) { spinOut = (1 - f.t) * (1 - f.t) * TAU; if (Math.random() < dt * 34) bit(f.x + rr1() * 0.8, f.y + 0.4, f.z + rr1() * 0.4, rr1() * 0.6, 0.4, rr1() * 0.6, 0.7, 0.05 + Math.random() * 0.05, Math.random() < 0.5 ? P.foam : P.shallow, 9); } pitch = -Math.atan2(f.y - v.py, max(1e-3, sp * dt)) * 0.75; bend = sin(time * 17 + v.seed) * 0.13; roll = sin(f.t * 9 + v.seed) * 0.22; lift = -0.1; v.sq = 0; }
        else if (f.state === 'beached') { v.flop -= dt; if (v.flop < 0) { const q = min(1, -v.flop / 0.85), e = sin(q * PI); y = abs(sin(q * PI * 2)) * 0.3; bend = sin(q * PI * 6) * 0.2 * e; roll = sin(q * PI * 4) * 0.13 * e; lift = e * 0.12; if (q >= 1) { v.flop = 1.6 + Math.random() * 1.6; v.sqv = -2.6; } } else bend = sin(time * 2 + v.seed) * 0.018; }
        else if (f.state === 'towed') { const k = min(1, v.move / 2.2); y = (S.built.sled ? 0.29 : 0) + swimY; pitch = (S.built.sled ? -0.03 : -0.09) * k; roll = sin(time * 7 + v.seed) * 0.05 * k; bend = clamp(wrap(f.heading - v.turn) / max(dt, 1e-3) * -0.05, -0.16, 0.16) + sin(time * 6) * 0.03 * k; if (!S.built.sled && k > 0.4 && Math.random() < dt * 16) bit(f.x + rr1() * 0.5, 0.05, f.z + rr1() * 0.5, rr1(), 1 + Math.random(), rr1(), 0.4, 0.05 + Math.random() * 0.04, P.snow); }
        else if (f.state === 'queued') bend = sin(time * 2.4 + v.seed) * 0.025;
        else { y = f.y * 0.69; cutting = f; }
        v.sqv += (-v.sq * 170 - v.sqv * 9) * dt; v.sq = clamp(v.sq + v.sqv * dt, -0.36, 0.3); const e = min(1, dt * 14); v.pitch += (pitch - v.pitch) * e; v.roll += (roll - v.roll) * e; u.uBend.value += (bend - u.uBend.value) * min(1, dt * 20); u.uLift.value += (lift - u.uLift.value) * e; v.y += (y - v.y) * (f.state === 'towed' ? e : 1);
        m.position.set(f.x, v.y, f.z); m.rotation.set(v.pitch, f.heading, v.roll + spinOut); m.scale.set(1 - v.sq * 0.5, 1 + v.sq, 1 - v.sq * 0.3); v.turn = f.heading; v.px = f.x; v.py = f.y; v.pz = f.z;
        if (f.state === 'cutting') { // what lies west of the blade has been eaten away
          const half = F.len / 2, z = clamp(f.x - (C.saw.x + 0.35), half - f.t * F.len, half); u.uCut.value = f.t > 0 || z < half - 0.02 ? z : 99; fishAt(f.kind, z, sec);
          if (u.uCut.value < 99) { face.geometry = faceG[f.kind]; face.visible = true; face.position.set(f.x - z, v.y + sec.y, f.z); face.rotation.y = f.heading; face.scale.set(sec.w * 0.995, sec.h * 0.975, 1); }
        } else u.uCut.value = 99;
        if (f.state === 'towed') { const mine = f.by === 'player', w = mine ? pl : S.helpers.find(h => h.id === f.by), r = mine ? 0 : 1; if (w) { const base = (mine ? me : figOf(w.role)).root.position.y, nx = f.x + sin(f.heading) * F.len * 0.49, nz = f.z + cos(f.heading) * F.len * 0.49, hy = (mine ? 0.78 : 0.95) + base, hk = mine ? -0.42 : -0.5; setRope(ropes[r], w.x + sin(w.heading) * hk, hy, w.z + cos(w.heading) * hk, nx, girth(f.kind) * 0.86 + v.y, nz, w.moving ? 0.05 : 0.22); }
          if (S.built.sled) { const s = sleds[r]; s.visible = true; s.position.set(f.x, swimY, f.z); s.rotation.y = f.heading; s.scale.set(girth(f.kind) / 0.86, 1, F.len / 3.5); } }
        if (f.kind === 'gold' && Math.random() < dt * 7) puff(7, f.x + rr1() * 1.2, v.y + 0.4 + Math.random() * 1.3, f.z + rr1() * 0.6, 0, 0.35, 0, 0.7, 0.12, 0.5, 0xfff0a8);
      }
      for (let i = 0; i < views.length; i++) { const v = views[i]; if (v.id && !v.seen) { v.id = 0; v.mesh.visible = false; } }

      /* Ice */
      { let n = 0, nc2 = 0; for (let i = 0; i < BLOCKS; i++) blocks[i].seen = false; for (const k in frozen) frozen[k].count = 0; const A = iceBack.instanceMatrix.array, B4 = iceFront.instanceMatrix.array, Z = iIce.array;
        for (let i = 0; i < S.ice.length && n < BLOCKS; i++) { const b = S.ice[i], v = blockOf(b), big = b.size === 'big'; v.seen = true; v.jv += (-v.j * 420 - v.jv * 13) * dt; v.j += v.jv * dt; v.flash = max(0, v.flash - dt * 7); v.dmg += (1 - b.hp / b.max - v.dmg) * min(1, dt * 30);
          const hx = b.r * 0.9, hy = big ? 1.32 : 0.86, gone = ss(10.4, 12, b.x) * 3, low = hy * 0.32 + sin(time * 1.5 + v.ph) * 0.05 - abs(v.j) * 0.25 - gone, tx = sin(time * 1.1 + v.ph) * 0.045 + v.jz * v.j * 0.5, tz = cos(time * 0.9 + v.ph) * 0.045 - v.jx * v.j * 0.5;
          O.position.set(b.x + v.jx * v.j, SEA_Y + low, b.z + v.jz * v.j); O.rotation.set(tx, b.turn, tz); O.scale.setScalar(1); O.updateMatrix(); M0.copy(O.matrix); M1.makeScale(hx, hy, hx); M1.premultiply(M0); M1.toArray(A, n * 16); M1.toArray(B4, n * 16); Z[n * 4] = v.dmg; Z[n * 4 + 1] = v.flash; Z[n * 4 + 2] = v.ph; Z[n * 4 + 3] = big ? 1 : 0; n++;
          for (let j = 0; j < b.fish.length; j++) { const kd = b.fish[j], m = frozen[kd], G1 = girth(kd), s = (b.fish.length > 1 ? 1.62 : hx * 1.68) / FJ.FISH[kd].len, side = b.fish.length > 1 ? (j ? 1 : -1) : 0; if (!m || m.count >= 8) continue; // on its side, flank up, so that it reads from above
            O.position.set(side * 0.08, hy - (b.fish.length > 1 ? 0.62 : 0.55) - (b.loot ? 0.06 : 0), side * hx * 0.41); O.rotation.set(0, side > 0 ? -PI / 2 : PI / 2, side > 0 ? -1.2 : 1.2); O.scale.setScalar(s); O.updateMatrix(); M2.makeTranslation(0, -G1 * 0.93, 0); M1.multiplyMatrices(M0, O.matrix).multiply(M2); m.setMatrixAt(m.count++, M1); }
          if (b.loot) { const s = big ? 0.82 : 0.5; O.position.set(hx * (big ? 0.42 : 0.4), hy - (big ? 0.78 : 0.5), big ? 0 : hx * 0.5); O.rotation.set(0.25, 0.7, 0); O.scale.setScalar(s); O.updateMatrix(); M1.multiplyMatrices(M0, O.matrix); chests.setMatrixAt(nc2++, M1); }
          if (gone < 0.4) board(14, b.x, SEA_Y + 0.04, b.z, hx * 3.05, b.turn, -1, 0.02, 1, 1, 1, 0.95); }
        for (let i = 0; i < BLOCKS; i++) if (blocks[i].id && !blocks[i].seen) blocks[i].id = 0; iceBack.count = iceFront.count = n; chests.count = nc2; iceBack.instanceMatrix.needsUpdate = iceFront.instanceMatrix.needsUpdate = iIce.needsUpdate = chests.instanceMatrix.needsUpdate = true; for (const k in frozen) { frozen[k].visible = frozen[k].count > 0; frozen[k].instanceMatrix.needsUpdate = true; } iceBack.visible = iceFront.visible = n > 0; chests.visible = nc2 > 0;
        let q = 0; for (let i = 0; i < SHARDS; i++) { const h = H[i]; if (h.t > 2.2) continue; h.t += dt; const water = h.z > 10.3 || h.x > 7.6; if (!h.wet) { h.vy -= 13 * dt; h.x += h.vx * dt; h.y += h.vy * dt; h.z += h.vz * dt; h.rx += h.vr * dt; h.rz += h.vr * 0.7 * dt; if (h.y < (water ? SEA_Y : h.s * 0.4) && h.vy < 0) { h.wet = h.t; if (water && i % 2) puff(9, h.x, SEA_Y + 0.05, h.z, 0, 0, 0, 0.6, 0.3, 1.5, 0xffffff, 0.8); } } else { h.x += C.river.flow * dt; h.y = (water ? SEA_Y - 0.05 : h.s * 0.4) + sin(h.t * 5 + i) * 0.03 - ss(0.5, 1.1, h.t - h.wet) * 0.7; }
          O.position.set(h.x, h.y, h.z); O.rotation.set(h.rx, i, h.rz); O.scale.set(h.s, h.s * 1.25, h.s * 0.85); O.updateMatrix(); O.matrix.toArray(shards.instanceMatrix.array, q++ * 16); } shards.count = q; shards.visible = q > 0; shards.instanceMatrix.needsUpdate = true; }

      /* Saw */
      age += dt; { const s = saw[S.built.saw2 ? 1 : 0], q = s.B, cT = sim.cutTime(), ph = age / cT, busy = cutting && ph < 1.7; spin += dt * (busy ? 26 : cutting ? 9 : 1.2); s.blade.rotation.x = spin; const up = busy ? ph < 1 ? sin(ph * PI) : ss(1, 1.7, ph) : 1, want = lerp(q.low, q.high, up); tilt += (want - tilt) * min(1, dt * 22); s.arm.rotation.x = -tilt; s.arm.position.y = q.y + (busy ? sin(time * 90) * 0.012 : 0);
        if (busy) { chip += dt * 34; while (chip > 1) { chip--; bit(C.saw.x + 0.35, 0.8 + Math.random() * 0.8, C.saw.z + rr1() * 0.35, -1 - Math.random() * 2.6, 1 + Math.random() * 3, rr1() * 1.6 + 0.5, 0.55, 0.03 + Math.random() * 0.045, Math.random() < 0.3 ? FLESH_HEX[cutting.kind] : Math.random() < 0.5 ? P.ice : P.foam); } } }

      /* Slabs at rest */
      { const n = max(0, S.tray.length - inAir[0]); for (let i = 0; i < n; i++) { traySlot(i); slab(spot.x, spot.y, spot.z, spot.yaw, 0, 1, S.tray[i]); } }
      for (let c = 0; c < 2; c++) { const a = S.stock[c], n = max(0, a.length - inAir[1 + c]); for (let i = 0; i < n; i++) { shelfSlot(c, i); slab(spot.x, spot.y, spot.z, spot.yaw, 0, 0.98, a[i]); } const q = pileCount(S.cashPile[c]); for (let i = 0; i < q; i++) { pileSlot(c, i); note(spot.x, spot.y, spot.z, spot.yaw, 0, 1, 1); } }

      /* Things in the air */
      for (let i = 0; i < flyers.length; i++) { const f = flyers[i]; if (!f.on) continue; f.t += dt / f.dur; if (f.t >= 1) { f.on = false; if (f.slab) inAir[f.to]--; continue; }
        if (f.to === 0) { traySlot(max(0, S.tray.length - inAir[0])); f.tx = spot.x; f.ty = spot.y; f.tz = spot.z; } else if (f.to < 3) { shelfSlot(f.to - 1, max(0, S.stock[f.to - 1].length - inAir[f.to])); f.tx = spot.x; f.ty = spot.y; f.tz = spot.z; } else if (f.to === 3) { if (f.slab) { carrySpot(max(0, nc - inAir[3]), nc); f.tx = stackAt.x; f.ty = stackAt.y; f.tz = stackAt.z; } else { f.tx = pl.x; f.ty = 0.9 - wet * 0.6; f.tz = pl.z; } }
        const t = f.t, x = lerp(f.x, f.tx, t), y = lerp(f.y, f.ty, t) + sin(t * PI) * f.arc, z = lerp(f.z, f.tz, t); if (f.slab) slab(x, y, z, f.yaw * (1 - t), f.spin * t * (1 - t) * 1.4, f.s, f.kind); else note(x, y, z, f.yaw + f.spin * t, sin(t * 9 + f.yaw) * 0.5, 0.85, 0.22); }

      /* Crowd and customers */
      { const A = folk.instanceMatrix.array, a4 = pA.array, b4 = pB.array, rush = S.rush > 0, sa = Math.atan2(-L.z, -L.x), sx = cos(sa) * 0.42, sz = sin(sa) * 0.42; let n = 0;
        for (let i = 0; i < W.n; i++) { const ph = W.ph[i], s = W.s[i]; W.hop[i] -= 13 * dt; W.y[i] += W.hop[i] * dt; if (W.y[i] <= 0) { W.y[i] = 0; if (W.hop[i] < 0) W.hop[i] = 0; if (rush && Math.random() < dt * 7) W.hop[i] = 2.6 + Math.random() * 1.9; }
          const dx = W.x[i] - aim.x, dz = W.z[i] - aim.z, up = dx * UX + dz * UZ; if (up < seen.lo - 2.5 || up > seen.hi + 1 || abs(dx * RX + dz * RZ) > lerp(seen.wl, seen.wh, (up - seen.lo) / (seen.hi - seen.lo)) + 1.2) continue; // off screen
          const y = W.y[i], sw = sin(time * 2.1 + ph), sq = 1 + (y > 0 ? 0.05 : sin(time * 4.2 + ph * 2) * 0.018), o = n * 4, q = i * 4; putM(A, n, W.x[i], y, W.z[i], W.h[i] + sin(time * 0.7 + ph) * 0.16, sw * 0.055, s, s * sq, s); for (let j = 0; j < 4; j++) { a4[o + j] = W.a[q + j]; b4[o + j] = W.b[q + j]; } b4[o + 3] = y > 0 ? 0.9 + sin(time * 26 + ph) * 0.7 : 0.06 + 0.06 * sw; n++;
          board(8, W.x[i] + sx, 0.03, W.z[i] + sz, 0.95 * s, sa, -1.75, 0.02, shadeC.r, shadeC.g, shadeC.b, y > 0 ? 0.5 : 0.8); } // a soft blob stands in for its shadow
        folk.count = n; folk.instanceMatrix.needsUpdate = pB.needsUpdate = pA.needsUpdate = true; n = 0; const GM = guests.instanceMatrix.array;

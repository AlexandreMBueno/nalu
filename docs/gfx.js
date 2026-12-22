// Minimal WebGL2 engine: math, shaders, procedural textures and mesh builders.
export const V = {
  add: (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  mul: (a, k) => [a[0] * k, a[1] * k, a[2] * k], dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  len: a => Math.hypot(a[0], a[1], a[2]), norm: a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; },
  mix: (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k],
  rot: (v, k, a) => { const c = Math.cos(a), s = Math.sin(a), d = V.dot(k, v) * (1 - c), x = V.cross(k, v); return [v[0] * c + x[0] * s + k[0] * d, v[1] * c + x[1] * s + k[1] * d, v[2] * c + x[2] * s + k[2] * d]; },
};
export const M = {
  mul(a, b) { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[r + 4] * b[c * 4 + 1] + a[r + 8] * b[c * 4 + 2] + a[r + 12] * b[c * 4 + 3]; return o; },
  persp(f, a, n, z) { const t = 1 / Math.tan(f / 2), o = new Float32Array(16); o[0] = t / a; o[5] = t; o[10] = (z + n) / (n - z); o[11] = -1; o[14] = 2 * z * n / (n - z); return o; },
  look(e, c, up) { const z = V.norm(V.sub(e, c)), x = V.norm(V.cross(up, z)), y = V.cross(z, x); return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -V.dot(x, e), -V.dot(y, e), -V.dot(z, e), 1]); },
  basis: (x, y, z, p) => new Float32Array([x[0], x[1], x[2], 0, y[0], y[1], y[2], 0, z[0], z[1], z[2], 0, p[0], p[1], p[2], 1]),
  trs(p, yaw = 0, sx = 1, sy = sx, sz = sx) { const c = Math.cos(yaw), s = Math.sin(yaw); return new Float32Array([c * sx, 0, -s * sx, 0, 0, sy, 0, 0, s * sz, 0, c * sz, 0, p[0], p[1], p[2], 1]); },
};
const COMMON = `#version 300 es
precision highp float; precision highp int;
uniform vec3 uCam,uSun,uSunC,uTop,uHor,uLow,uDeep,uScat; uniform float uTime,uNight,uFog; uniform sampler2D uTex;
vec3 sky(vec3 d){ float h=max(d.y,0.); float a=max(dot(d,uSun),0.);
  vec3 c=mix(uHor,uTop,1.-exp(-h*5.2)); c=mix(c,uLow,exp(-h*15.)*.6);
  c+=uSunC*(.13*pow(a,8.)+.42*pow(a,60.)); return c; }
vec3 tone(vec3 c){ c*=.80; c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14); c=pow(clamp(c,0.,1.),vec3(.4545)); float l=dot(c,vec3(.3,.59,.11)); return clamp(mix(vec3(l),c,1.22),0.,1.); }
vec3 fog(vec3 c,vec3 p){ vec3 v=p-uCam; float d=length(v); vec3 dir=v/d; dir.y=max(dir.y,.015); float f=1.-exp(-pow(d*uFog,1.35)); return mix(c,sky(normalize(dir)),f); }
`;
const SH = {
  sky: [`out vec2 q; void main(){ q=vec2((gl_VertexID<<1)&2,gl_VertexID&2)*2.-1.; gl_Position=vec4(q,.9999,1.); }`,
    `in vec2 q; out vec4 o; uniform vec3 uR,uU,uF; uniform vec2 uP;
    void main(){ vec3 d=normalize(uF+uR*q.x*uP.x+uU*q.y*uP.y); vec3 c=sky(d); float a=dot(d,uSun);
     c+=uSunC*(smoothstep(.99955,.9998,a)*9.*(1.-uNight*.8));
     if(d.y>.0){ vec2 u=d.xz/(d.y+.16); 
       if(uNight>.5){ vec2 g=u*30.; vec2 id=floor(g); vec3 r=fract(sin(vec3(dot(id,vec2(127.1,311.7)),dot(id,vec2(269.5,183.3)),dot(id,vec2(419.2,371.9))))*43758.5453); float s=smoothstep(.02+.07*r.z*r.z,.0,length(fract(g)-.5-(r.xy-.5)*.8)*(.35+d.y))*step(.45,fract(r.z*17.)); c+=s*vec3(.8,.9,1.2)*(.6+.5*sin(uTime*2.+id.x))*smoothstep(.02,.2,d.y); }
       u=u*.045+uTime*.0006; float n=texture(uTex,u).a*.55+texture(uTex,u*2.7+.3).a*.3+texture(uTex,u*6.1).a*.15;
       float m=smoothstep(.5,.72,n)*smoothstep(.015,.16,d.y); float lit=clamp((n-texture(uTex,u+uSun.xz*.012).a*.9)*2.2+.3,0.,1.);
       vec3 cl=mix(uHor*.72+uTop*.2,uSunC*.62+uHor*.55,lit)+uSunC*pow(max(a,0.),12.)*.6; c=mix(c,cl,m*.82); }
     o=vec4(tone(c),1.); }`],
  water: [`layout(location=0) in vec3 p; layout(location=1) in vec3 n; layout(location=2) in vec4 a; uniform mat4 uVP; out vec3 P,N; out vec4 A;
    void main(){ P=p;N=n;A=a; gl_Position=uVP*vec4(p,1.); }`,
    `in vec3 P,N; in vec4 A; out vec4 o; uniform vec4 uSurf; uniform float uFlow,uH,uGlow;
    void main(){ vec3 v=uCam-P; float D=length(v); v/=D; vec3 n=normalize(N); if(dot(n,v)<0.&&D<2.) n=-n;
     vec2 u=vec2(P.x,A.x-uFlow); vec3 T=normalize(vec3(1,0,0)-n*n.x), B=cross(n,T);
     float fd=1./(1.+D*.012);
     vec2 r=(texture(uTex,u*vec2(.045,.03)).xy-.5)*1.5; r+=(texture(uTex,u*vec2(.16,.11)+vec2(uTime*.02,0)).xy-.5)*1.1*fd; r+=(texture(uTex,u*vec2(.55,.4)-vec2(uTime*.05,.0)).xy-.5)*.8*fd*fd; r+=(texture(uTex,P.xz*.011).xy-.5)*.9;
     float calm=mix(1.,.55,A.w); vec3 m=normalize(n+(T*r.x+B*r.y)*.62*calm);
     float nv=max(dot(m,v),0.02), F=.02+.98*pow(1.-nv,5.); F*=mix(1.,.3,A.w); F=min(F,.75);
     vec3 rd=reflect(-v,m); rd.y=abs(rd.y)+.02; vec3 R=sky(normalize(rd))*mix(1.,.55,A.w);
     float hg=clamp(P.y/uH,0.,1.2), thick=A.z;
     float back=pow(max(dot(-v,uSun),0.),2.5);
     vec3 body=mix(uDeep,uScat,clamp(thick*.72+hg*.34+.10*max(dot(m,uSun),0.)+(r.x+r.y)*.10,0.,1.));
     body*=mix(1.,.42,A.w*(1.-thick*.55)); body+=uScat*uSunC*thick*(.16+1.1*back)*mix(.55,.34,A.w);
     vec3 c=mix(body,R,F);
     float sp=pow(max(dot(normalize(rd),uSun),0.),260.); c+=uSunC*sp*2.6*(1.-A.w*.8)*(1.-F*.2);
     // foam: streaks drawn up the face plus dense whitewater
     vec4 f1=texture(uTex,u*vec2(.13,.034)+r*.02), f2=texture(uTex,u*vec2(.34,.21)), f3=texture(uTex,u*.9);
     float cell=f1.b*.5+f2.b*.32+f3.b*.18, fo=A.y; float th=1.-fo;
     float k=smoothstep(th*.86+.04,th*.86+.30,cell); k=mix(k*.75,k,smoothstep(.2,.6,fo)); k*=mix(1.,smoothstep(.0,.35,f2.a),.4);
     float nd=max(dot(normalize(n+(T*r.x+B*r.y)*.9),uSun),0.);
     vec3 fc=(uHor*.42+uTop*.35+vec3(.10))*mix(.78,.42,A.w)*(.72+.5*f3.b)+uSunC*(nd*.62+.22*back)*(1.-A.w*.75);
     c=mix(c,fc,k);
     c+=uGlow*vec3(.02,.85,1.)*(smoothstep(.25,.5,fo)*(1.-.75*smoothstep(.55,.95,fo))*cell*1.2+thick*.10+pow(f1.b,5.)*.25);
     vec3 q=P-uSurf.xyz; c*=1.-uSurf.w*.55*smoothstep(1.25,.1,length(q*vec3(.8,1.,1.)));
     c+=uGlow*vec3(.0,.28,.32)*exp(-dot(q,q)*.45);
     o=vec4(tone(fog(c,P)),1.); }`],
  obj: [`layout(location=0) in vec3 p; layout(location=1) in vec3 n; layout(location=2) in vec4 c; uniform mat4 uVP,uM; uniform float uSway; out vec3 P,N; out vec4 C;
    void main(){ vec4 w=uM*vec4(p,1.); if(uSway>0.){ float h=max(p.y-2.,0.)*.02; w.x+=sin(uTime*1.3+p.x*.2)*h*uSway; w.z+=cos(uTime*1.1+p.z*.3)*h*.6*uSway; }
     P=w.xyz; mat3 m=mat3(uM); N=m*(n/vec3(dot(m[0],m[0]),dot(m[1],m[1]),dot(m[2],m[2]))); C=c; gl_Position=uVP*w; }`,
    `in vec3 P,N; in vec4 C; out vec4 o; uniform vec4 uTint; uniform float uShade,uFogK;
    void main(){ vec3 n=normalize(N),v=normalize(uCam-P); if(!gl_FrontFacing) n=-n; vec3 b=C.rgb*uTint.rgb;
     float d=max(dot(n,uSun),0.),w=dot(n,uSun)*.5+.5; vec3 amb=mix(uHor*.32+uLow*.12,uTop*.5+uHor*.35,n.y*.5+.5)+.05;
     vec3 c=b*(amb+uSunC*(d*.85+w*w*.18)*uShade); c+=uSunC*pow(1.-max(dot(n,v),0.),3.)*.22*uShade*uTint.a; c+=uSunC*pow(max(dot(reflect(-v,n),uSun),0.),40.)*.5*uTint.a*uShade;
     c+=C.a*b*(2.2+.6*sin(uTime*2.+P.y*.1)); vec3 g=fog(c,uCam+(P-uCam)*uFogK); o=vec4(tone(mix(g,c,C.a*.8)),1.); }`],
  part: [`layout(location=0) in vec4 p; layout(location=1) in vec4 c; uniform mat4 uVP; uniform float uPx; out vec4 C; out vec3 P; out float R;
    void main(){ P=p.xyz; C=c; gl_Position=uVP*vec4(p.xyz,1.); gl_PointSize=clamp(p.w*uPx/gl_Position.w,1.,420.); R=fract(p.w*7.3+float(gl_VertexID)*.37); float nr=smoothstep(.6,3.,gl_Position.w); C.a*=nr; }`,
    `in vec4 C; in vec3 P; in float R; out vec4 o; void main(){ vec2 q=gl_PointCoord*2.-1.; float r=dot(q,q); if(r>1.) discard;
     float t=texture(uTex,gl_PointCoord*.17+R).b; float a=C.a*smoothstep(1.,.15,r)*mix(1.,smoothstep(.1,.65,t),.75); float l=.75-q.y*.22;
     vec3 c=C.rgb*((uHor*.4+uTop*.3+.12)+uSunC*(.45*l+.55*pow(max(dot(normalize(P-uCam),uSun),0.),5.))); if(C.r>1.5) c=C.rgb;
     o=vec4(tone(fog(c,P)),a); }`],
  rib: [`layout(location=0) in vec3 p; layout(location=1) in vec3 c; uniform mat4 uVP; out vec3 P,C; void main(){ P=p;C=c; gl_Position=uVP*vec4(p,1.); gl_Position.z-=.0006*gl_Position.w; }`,
    `in vec3 P,C; out vec4 o; void main(){ float e=1.-abs(C.x*2.-1.); float t=texture(uTex,vec2(C.y*.12,C.x*.5)).b*.6+texture(uTex,vec2(C.y*.5,C.x)).b*.4; float edge=smoothstep(.0,.5,abs(C.x*2.-1.));
     float a=.6*C.z*smoothstep(0.,.25,e)*smoothstep(.25,.6,t+edge*.35*C.z+C.z*.15); vec3 c=(uHor*.45+uTop*.35+.12)+uSunC*.5+uNight*vec3(0.,.5,.6); o=vec4(tone(fog(c,P)),a*.9); }`],
};
const MAXPX = 1.9e6; // drawing-buffer budget: a 4K buffer with 4x MSAA can exhaust a small integrated GPU
export class GFX {
  constructor(cv) {
    const gl = this.gl = cv.getContext('webgl2', { antialias: true, alpha: false }) || cv.getContext('webgl2');
    if (!gl) throw Object.assign(new Error('WebGL2 unavailable'), { noGL: true });
    this.cv = cv; this.pr = {};
    for (const k in SH) this.pr[k] = this.prog(COMMON + SH[k][0], COMMON + SH[k][1], k);
    this.noise(); gl.enable(gl.DEPTH_TEST); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); this.scale = 1; this.empty = gl.createVertexArray();
  }
  prog(v, f, name) {
    const gl = this.gl, p = gl.createProgram();
    for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error(name + ': ' + gl.getShaderInfoLog(h)); gl.attachShader(p, h); }
    gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(name + ': ' + gl.getProgramInfoLog(p));
    const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i); u[a.name] = { l: gl.getUniformLocation(p, a.name), t: a.type }; }
    return { p, u };
  }
  use(k, U) { const gl = this.gl, P = this.cur = this.pr[k]; gl.useProgram(P.p); this.set(this.env); if (U) this.set(U); }
  set(U) { const gl = this.gl, u = this.cur.u; for (const k in U) { const a = u[k]; if (!a) continue; const v = U[k];
    a.t === gl.FLOAT_MAT4 ? gl.uniformMatrix4fv(a.l, false, v) : a.t === gl.FLOAT_VEC3 ? gl.uniform3fv(a.l, v) : a.t === gl.FLOAT_VEC4 ? gl.uniform4fv(a.l, v) : a.t === gl.FLOAT_VEC2 ? gl.uniform2fv(a.l, v) : a.t === gl.SAMPLER_2D ? gl.uniform1i(a.l, v) : gl.uniform1f(a.l, v); } }
  noise() { // RG: normal, B: foam cells, A: fbm
    const S = 256, h = new Float32Array(S * S), d = new Uint8Array(S * S * 4), rnd = (() => { let a = 7; return () => (a = (a * 16807) % 2147483647) / 2147483647; })();
    for (let o = 0, f = 4, amp = .5; o < 6; o++, f *= 2, amp *= .5) { const g = Array.from({ length: f * f }, rnd);
      for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const u = x * f / S, v = y * f / S, i = u | 0, j = v | 0; let a = u - i, b = v - j; a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b); const i1 = (i + 1) % f, j1 = (j + 1) % f;
        h[y * S + x] += amp * ((g[j * f + i] * (1 - a) + g[j * f + i1] * a) * (1 - b) + (g[j1 * f + i] * (1 - a) + g[j1 * f + i1] * a) * b); } }
    const cells = n => { const p = Array.from({ length: n * n }, (_, i) => [((i % n) + rnd()) / n, ((i / n | 0) + rnd()) / n]); return (x, y) => { const ci = x * n | 0, cj = y * n | 0; let a = 9, b = 9; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const q = p[((cj + j + n) % n) * n + (ci + i + n) % n]; let dx = Math.abs(q[0] - x), dy = Math.abs(q[1] - y); if (dx > .5) dx = 1 - dx; if (dy > .5) dy = 1 - dy; const r = Math.sqrt(dx * dx + dy * dy) * n; if (r < a) { b = a; a = r; } else if (r < b) b = r; } return b - a; }; };
    const c1 = cells(9), c2 = cells(23);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const i = y * S + x, H = (a, b) => h[((b + S) % S) * S + (a + S) % S], wx = ((x / S + h[i] * .12) % 1), wy = ((y / S + H(x + 90, y) * .12) % 1);
      const f = (1 - Math.min(1, c1(wx, wy) * 1.7)) * .55 + (1 - Math.min(1, c2(wx, wy) * 1.5)) * .3 + h[i] * .35;
      d[i * 4] = 128 + (H(x + 1, y) - H(x - 1, y)) * 900; d[i * 4 + 1] = 128 + (H(x, y + 1) - H(x, y - 1)) * 900; d[i * 4 + 2] = Math.max(0, Math.min(255, f * 255)); d[i * 4 + 3] = Math.max(0, Math.min(255, (h[i] - .5) * 380 + 128)); }
    const gl = this.gl, t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, S, S, 0, gl.RGBA, gl.UNSIGNED_BYTE, d); gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); const e = gl.getExtension('EXT_texture_filter_anisotropic'); if (e) gl.texParameterf(gl.TEXTURE_2D, e.TEXTURE_MAX_ANISOTROPY_EXT, 8);
  }
  vao(data, layout, stride, idx, dyn) { const gl = this.gl, v = gl.createVertexArray(), b = gl.createBuffer(); gl.bindVertexArray(v); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, dyn ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW);
    let o = 0; layout.forEach((n, i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, stride * 4, o * 4); o += n; });
    if (idx) { gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW); } gl.bindVertexArray(null); return { v, b, n: idx ? idx.length : data.length / stride }; }
  mesh(m) { return this.vao(new Float32Array(m.d), [3, 3, 4], 10); }
  obj(mesh, model, tint) { const gl = this.gl; this.set({ uM: model, uTint: tint || [1, 1, 1, 0] }); gl.bindVertexArray(mesh.v); gl.drawArrays(gl.TRIANGLES, 0, mesh.n); }
  resize() { const c = this.cv, r = Math.min(devicePixelRatio || 1, 2, Math.sqrt(MAXPX / (innerWidth * innerHeight))) * this.scale, w = Math.max(2, innerWidth * r | 0), h = Math.max(2, innerHeight * r | 0); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } this.gl.viewport(0, 0, w, h); return w / h; }
}
// ---- mesh builder: flat list of position/normal/color+emissive ----
export class Mesh {
  constructor() { this.d = []; }
  tri(a, b, c, col, n) { const N = n || V.norm(V.cross(V.sub(b, a), V.sub(c, a))), e = col[3] || 0; for (const p of [a, b, c]) this.d.push(...p, ...N, col[0], col[1], col[2], e); return this; }
  quad(a, b, c, d, col) { return this.tri(a, b, c, col).tri(a, c, d, col); }
  vert(p, n, c) { this.d.push(...p, ...n, c[0], c[1], c[2], c[3] || 0); }
  grid(nu, nv, f, col) { // smooth parametric surface, f(u,v)->[x,y,z]
    const e = 1e-3, vtx = (u, v) => { const p = f(u, v), n = V.norm(V.cross(V.sub(f(u + e, v), f(u - e, v)), V.sub(f(u, v + e), f(u, v - e)))); return [p, n, typeof col === 'function' ? col(u, v, p, n) : col]; };
    const g = []; for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) g.push(vtx(i / nu, j / nv));
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = g[i * (nv + 1) + j], b = g[(i + 1) * (nv + 1) + j], c = g[(i + 1) * (nv + 1) + j + 1], d = g[i * (nv + 1) + j + 1]; for (const q of [a, b, c, a, c, d]) this.vert(...q); } return this;
  }
  ball(c, r, col, nu = 12, nv = 8) { const R = typeof r === 'number' ? [r, r, r] : r; return this.grid(nu, nv, (u, v) => { const a = -u * 6.28318, b = (.002 + v * .996) * 3.14159; return [c[0] + R[0] * Math.sin(b) * Math.cos(a), c[1] - R[1] * Math.cos(b), c[2] + R[2] * Math.sin(b) * Math.sin(a)]; }, col); }
  tube(pts, r0, r1, col, n = 6) { for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], d = V.norm(V.sub(b, a)), x = V.norm(V.cross(d, Math.abs(d[1]) > .9 ? [1, 0, 0] : [0, 1, 0])), y = V.cross(d, x), ra = r0 + (r1 - r0) * i / (pts.length - 1), rb = r0 + (r1 - r0) * (i + 1) / (pts.length - 1);
    for (let k = 0; k < n; k++) { const f = q => { const t = q / n * 6.28318; return V.add(V.mul(x, Math.cos(t)), y, Math.sin(t)); }, p = f(k), q = f(k + 1); const A = V.add(a, p, ra), B = V.add(a, q, ra), C = V.add(b, q, rb), D = V.add(b, p, rb); for (const [P, N] of [[A, p], [B, q], [C, q], [A, p], [C, q], [D, p]]) this.vert(P, N, col); } } return this; }
}

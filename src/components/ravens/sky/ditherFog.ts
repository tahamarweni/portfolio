/**
 * Dithered fog: slow fbm noise, shaped by the cloud banks, quantised to a few levels through a fixed 8×8
 * Bayer matrix at a coarse pixel size. The matrix is pinned to the screen and the fog only drifts, so no
 * pixel flickers: a dot changes only when the fog really thins or thickens there.
 *
 * A low-resolution "wake" map is where the fog has been pushed aside. The ravens carve it as they fly, the
 * pointer brushes it while it moves; it seeps back in over a few seconds.
 */

const VERT = `attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}`

const FRAG = `precision mediump float;
uniform vec2 uRes;
uniform float uTime;
uniform vec2 uDrift;
uniform sampler2D uWake;
uniform vec4 uBank[7];
uniform float uBankA[7];
uniform vec3 uColor;
uniform float uAlpha;
uniform float uLevels;
uniform vec4 uPtr;      // pointer: x, y (uv), velocity (screen heights per second)
uniform vec3 uPtrS;     // swirl strength, swirl direction, hover (lantern)
uniform vec4 uBird[2];  // each raven: x, y (uv), velocity
uniform float uBirdS[2];
uniform vec4 uRip[4];   // ripples: x, y (uv), age (s), strength

float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;mat2 r=mat2(.8,.6,-.6,.8);for(int i=0;i<4;i++){s+=a*noise(p);p=r*p*2.03+11.7;a*=.5;}return s;}
float bayer2(vec2 a){a=floor(a);return fract(dot(a,vec2(.5,a.y*.75)));}
float bayer8(vec2 a){return bayer2(.25*a)*.0625+bayer2(.5*a)*.25+bayer2(a);}

void main(){
  vec2 px=gl_FragCoord.xy;
  vec2 uv=vec2(px.x/uRes.x,1.-px.y/uRes.y);
  float asp=uRes.x/uRes.y;
  vec2 q=vec2(uv.x*asp,uv.y);
  // things moving through the fog move it: displacements in screen-height units
  vec2 disp=vec2(0.);
  vec2 dp=q-vec2(uPtr.x*asp,uPtr.y);
  float fp=exp(-dot(dp,dp)/.022);
  disp+=(vec2(-dp.y,dp.x)*uPtrS.y*1.-uPtr.zw*.03)*fp*uPtrS.x;
  for(int i=0;i<2;i++){
    vec2 db=q-vec2(uBird[i].x*asp,uBird[i].y);
    float fb=exp(-dot(db,db)/.01)*uBirdS[i];
    float side=sign(db.x*uBird[i].w-db.y*uBird[i].z);
    disp+=(-uBird[i].zw*.015+vec2(-db.y,db.x)*side*.45)*fb;
  }
  float ring=0.;
  for(int i=0;i<4;i++){
    vec2 dr=q-vec2(uRip[i].x*asp,uRip[i].y);
    float r=length(dr),age=uRip[i].z;
    float k=exp(-pow((r-age*.42)/.045,2.))*max(0.,1.-age/1.6)*uRip[i].w;
    disp-=dr/max(r,.001)*k*.04;
    ring+=k;
  }
  vec2 p=(q+disp)*2.4+uDrift;
  // domain-warped: the fog curls slowly instead of sliding
  vec2 w=vec2(fbm(p*.6+vec2(uTime*.018,0.)),fbm(p*.6+vec2(5.2,-uTime*.014)));
  float n=fbm(p+w*1.4+vec2(uTime*.008,uTime*.003));
  float banks=0.;
  for(int i=0;i<7;i++){vec2 d=(uv-uBank[i].xy)/max(uBank[i].zw,vec2(.001));banks+=uBankA[i]*exp(-dot(d,d)*1.6);}
  float d=smoothstep(.3,.78,n)*(.35+.9*min(banks,1.25));
  d+=smoothstep(.62,1.,uv.y)*.32*n;
  // the fog thickens on a ripple's front, and holds a faint glow round the pointer, like breath on glass
  d+=ring*.25*smoothstep(.15,.7,n);
  d+=uPtrS.z*.1*exp(-dot(dp,dp)/.03)*smoothstep(.15,.6,n);
  float wake=texture2D(uWake,uv).r;
  d*=1.-.8*wake;
  d=clamp(d,0.,1.);
  float v=d*uLevels,b=floor(v);
  float lvl=(b+step(bayer8(px),v-b))/uLevels;
  float a=lvl*uAlpha;
  gl_FragColor=vec4(uColor*a,a);
}`

export type FogBank = { x: number; y: number; rx: number; ry: number; a: number }

export type DitherFog = {
  resize(W: number, H: number): void
  /** push the fog aside: a soft disc at (x, y) in CSS px, strength 0–1 */
  clear(x: number, y: number, r: number, s: number): void
  render(o: { dt: number; time: number; drift: [number, number]; banks: FogBank[]; color: [number, number, number]; alpha: number }): void
  /** where the pointer is, and how it moves (CSS px, px/s); on = it is over the page */
  pointer(x: number, y: number, vx: number, vy: number, on: boolean): void
  /** where the ravens are and how they move (CSS px, px/s); s = 0 for one that is perched */
  ravens(list: { x: number; y: number; vx: number; vy: number; s: number }[]): void
  /** a ripple through the fog from (x, y), strength 0–1 */
  ripple(x: number, y: number, s: number): void
  /** debug: the strongest clearing anywhere right now */
  peek(): number
  dispose(): void
}

export function createDitherFog(canvas: HTMLCanvasElement): DitherFog | null {
  const gl = canvas.getContext('webgl', { premultipliedAlpha: true, alpha: true, antialias: false, depth: false, stencil: false })
  if (!gl) return null
  const sh = (type: number, src: string) => {
    const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s)
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.warn(gl.getShaderInfoLog(s)); return null }
    return s
  }
  const vs = sh(gl.VERTEX_SHADER, VERT), fs = sh(gl.FRAGMENT_SHADER, FRAG)
  if (!vs || !fs) return null
  const prog = gl.createProgram()!
  gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog)
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null
  gl.useProgram(prog)
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  const loc = gl.getAttribLocation(prog, 'a'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)
  const U = (n: string) => gl.getUniformLocation(prog, n)
  const u = { ptr: U('uPtr'), ptrS: U('uPtrS'), bird: U('uBird'), birdS: U('uBirdS'), rip: U('uRip'), res: U('uRes'), time: U('uTime'), drift: U('uDrift'), wake: U('uWake'), bank: U('uBank'), bankA: U('uBankA'), color: U('uColor'), alpha: U('uAlpha'), levels: U('uLevels') }

  // the wake: a coarse grid, smoothed by linear filtering when sampled
  const tex = gl.createTexture()
  gl.bindTexture(gl.TEXTURE_2D, tex)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1)
  gl.uniform1i(u.wake, 0)

  let W = 1, H = 1, gw = 1, gh = 1
  let wake = new Float32Array(1), tmp = new Float32Array(1), bytes = new Uint8Array(1)
  const PX = () => (W < 700 ? 2 : 3)
  // the pointer's effect is smoothed: it builds while the pointer moves and settles slowly after
  const ptr = { x: 0.5, y: 0.5, vx: 0, vy: 0, on: false, s: 0, dir: 1, hover: 0 }
  let ravenList: { x: number; y: number; vx: number; vy: number; s: number }[] = []
  const ripples: { x: number; y: number; t: number; s: number }[] = []
  let now = 0

  return {
    resize(w, h) {
      W = w; H = h
      canvas.width = Math.ceil(W / PX()); canvas.height = Math.ceil(H / PX())
      gl.viewport(0, 0, canvas.width, canvas.height)
      gw = 160; gh = Math.max(40, Math.round(160 * H / W))
      wake = new Float32Array(gw * gh); tmp = new Float32Array(gw * gh); bytes = new Uint8Array(gw * gh)
    },
    pointer(x, y, vx, vy, on) {
      ptr.x = x / W; ptr.y = y / H; ptr.on = on
      ptr.vx = Math.max(-2, Math.min(2, vx / H)); ptr.vy = Math.max(-2, Math.min(2, vy / H))
    },
    ravens(list) { ravenList = list },
    ripple(x, y, s) { ripples.push({ x: x / W, y: y / H, t: now, s }); if (ripples.length > 4) ripples.shift() },
    clear(x, y, r, s) {
      const cx = x / W * gw, cy = y / H * gh, rx = r / W * gw, ry = r / H * gh
      const x0 = Math.max(0, Math.floor(cx - rx)), x1 = Math.min(gw - 1, Math.ceil(cx + rx))
      const y0 = Math.max(0, Math.floor(cy - ry)), y1 = Math.min(gh - 1, Math.ceil(cy + ry))
      for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) {
        const dx = (i + 0.5 - cx) / rx, dy = (j + 0.5 - cy) / ry, d = dx * dx + dy * dy
        if (d >= 1) continue
        const f = s * (1 - d) * (1 - d), k = j * gw + i
        if (f > wake[k]) wake[k] = f
      }
    },
    render({ dt, time, drift, banks, color, alpha }) {
      // the fog seeps back: decay, and a little diffusion so the edges of a cleared path soften as it closes
      const decay = Math.exp(-dt / 3.2), mix = Math.min(1, dt * 6)
      for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) {
        const k = j * gw + i, c = wake[k]
        const avg = (wake[k - (i > 0 ? 1 : 0)] + wake[k + (i < gw - 1 ? 1 : 0)] + wake[k - (j > 0 ? gw : 0)] + wake[k + (j < gh - 1 ? gw : 0)]) * 0.25
        tmp[k] = (c + (avg - c) * mix) * decay
      }
      ;[wake, tmp] = [tmp, wake]
      for (let k = 0; k < wake.length; k++) bytes[k] = wake[k] * 255
      gl.bindTexture(gl.TEXTURE_2D, tex)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, gw, gh, 0, gl.LUMINANCE, gl.UNSIGNED_BYTE, bytes)

      now = time
      const speed = Math.hypot(ptr.vx, ptr.vy), target = ptr.on ? Math.min(1, speed / 1.4) : 0
      ptr.s += (target - ptr.s) * Math.min(1, dt * (target > ptr.s ? 5 : 0.9))
      // the swirl turns the way the pointer is curving, and keeps turning that way as it settles
      if (speed > 0.15) ptr.dir += ((ptr.vx >= 0 ? 1 : -1) - ptr.dir) * Math.min(1, dt * 2)
      ptr.hover += ((ptr.on ? 1 : 0) - ptr.hover) * Math.min(1, dt * 1.5)
      gl.uniform4f(u.ptr, ptr.x, ptr.y, ptr.vx, ptr.vy)
      gl.uniform3f(u.ptrS, ptr.s, ptr.dir, ptr.hover)
      const RB = new Float32Array(8), RS = new Float32Array(2)
      ravenList.slice(0, 2).forEach((r, i) => {
        RB.set([r.x / W, r.y / H, Math.max(-2, Math.min(2, r.vx / H)), Math.max(-2, Math.min(2, r.vy / H))], i * 4); RS[i] = r.s
      })
      gl.uniform4fv(u.bird, RB); gl.uniform1fv(u.birdS, RS)
      const RP = new Float32Array(16)
      ripples.forEach((r, i) => RP.set([r.x, r.y, time - r.t, r.s], i * 4))
      gl.uniform4fv(u.rip, RP)
      const B = new Float32Array(28), A = new Float32Array(7)
      banks.slice(0, 7).forEach((b, i) => { B.set([b.x, b.y, b.rx, b.ry], i * 4); A[i] = b.a })
      gl.uniform2f(u.res, canvas.width, canvas.height)
      gl.uniform1f(u.time, time)
      gl.uniform2f(u.drift, drift[0], drift[1])
      gl.uniform4fv(u.bank, B); gl.uniform1fv(u.bankA, A)
      gl.uniform3f(u.color, color[0] / 255, color[1] / 255, color[2] / 255)
      gl.uniform1f(u.alpha, alpha)
      gl.uniform1f(u.levels, 5)
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    },
    peek() { let m = 0; for (let k = 0; k < wake.length; k++) m = Math.max(m, wake[k]); return m },
    dispose() {
      gl.deleteTexture(tex); gl.deleteBuffer(buf); gl.deleteProgram(prog); gl.deleteShader(vs); gl.deleteShader(fs)
      gl.getExtension('WEBGL_lose_context')?.loseContext()
    },
  }
}

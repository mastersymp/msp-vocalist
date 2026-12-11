// MSP Vocalist audio worklets.
// 'msp-pitch': changes the key of a playing song without changing its speed (WSOLA-style pitch shift).
//   Light on CPU: grains of ~45 ms, a coarse-then-fine similarity search, and it idles when nothing is connected.
// 'msp-cap': records the microphone as mono at half the device rate (24 kHz on most phones) to keep memory low.

class MspPitch extends AudioWorkletProcessor {
  constructor() {
    super();
    this.N = sampleRate >= 40000 ? 2048 : 1024; // grain length
    this.H = this.N >> 1;                       // hop (50% overlap)
    this.D = Math.round(this.N / 5);            // search range ± (about 9 ms)
    this.R = 32768; this.M = this.R - 1;        // input ring
    this.F = 8192; this.FM = this.F - 1;        // output fifo
    this.inb = [new Float32Array(this.R), new Float32Array(this.R)];
    this.mono = new Float32Array(this.R);
    this.acc = [new Float32Array(this.N), new Float32Array(this.N)];
    this.fifo = [new Float32Array(this.F), new Float32Array(this.F)];
    this.w = new Float32Array(this.N);
    for (let i = 0; i < this.N; i++) this.w[i] = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / this.N);
    this.L = this.D + Math.ceil(this.N * 1.5) + 4; // look-ahead needed for the biggest shift
    this.p = 1;
    this.reset();
    this.port.onmessage = e => {
      const d = e.data || {};
      if (d.ratio) this.p = Math.min(1.5, Math.max(0.66, d.ratio));
      if (d.reset) this.reset();
    };
  }
  reset() {
    this.wpos = 0; this.pos = 0; this.prev = -1; this.fr = 0; this.fw = 0; this.started = false; this.idle = true;
    this.acc[0].fill(0); this.acc[1].fill(0);
  }
  score(nat, c, len, step) {
    const m = this.mono, M = this.M;
    let xy = 0, yy = 1e-9;
    for (let k = 0; k < len; k += step) { const a = m[(nat + k) & M], b = m[(c + k) & M]; xy += a * b; yy += b * b; }
    return xy / Math.sqrt(yy);
  }
  grain() {
    const N = this.N, H = this.H, p = this.p, M = this.M, D = this.D, w = this.w;
    let t0 = Math.round(this.pos);
    if (this.prev >= 0) {
      const nat = Math.round(this.prev + H * p), len = Math.round(H * p);
      let best = t0, bv = -Infinity;
      for (let c = t0 - D; c <= t0 + D; c += 4) { const v = this.score(nat, c, len, 4); if (v > bv) { bv = v; best = c; } }
      const b0 = best; bv = -Infinity;
      for (let c = b0 - 3; c <= b0 + 3; c++) { const v = this.score(nat, c, len, 2); if (v > bv) { bv = v; best = c; } }
      t0 = best;
    }
    this.prev = t0;
    for (let ch = 0; ch < 2; ch++) {
      const buf = this.inb[ch], acc = this.acc[ch], fifo = this.fifo[ch];
      for (let n = 0; n < N; n++) {
        const x = t0 + n * p, i = Math.floor(x), f = x - i;
        acc[n] += w[n] * (buf[i & M] * (1 - f) + buf[(i + 1) & M] * f);
      }
      for (let n = 0; n < H; n++) fifo[(this.fw + n) & this.FM] = acc[n];
      acc.copyWithin(0, H); acc.fill(0, N - H);
    }
    this.fw += H;
    this.pos += H;
  }
  process(inputs, outputs) {
    const inp = inputs[0], out = outputs[0], n = out[0].length;
    if (!inp || inp.length === 0) { // nothing connected (paused): do no work
      if (!this.idle) this.reset();
      for (const o of out) o.fill(0);
      return true;
    }
    this.idle = false;
    const l = inp[0], r = inp[1] || inp[0], M = this.M;
    for (let i = 0; i < n; i++) {
      const k = (this.wpos + i) & M;
      this.inb[0][k] = l[i]; this.inb[1][k] = r[i]; this.mono[k] = (l[i] + r[i]) * 0.5;
    }
    this.wpos += n;
    if (!this.started) {
      if (this.wpos < this.L) { for (const o of out) o.fill(0); return true; }
      this.started = true; this.pos = 0;
    }
    while (this.fw - this.fr < n && this.wpos >= this.pos + this.L) this.grain();
    const avail = Math.min(n, this.fw - this.fr);
    for (let ch = 0; ch < out.length; ch++) {
      const o = out[ch], f = this.fifo[Math.min(ch, 1)];
      for (let i = 0; i < n; i++) o[i] = i < avail ? f[(this.fr + i) & this.FM] : 0;
    }
    this.fr += avail;
    return true;
  }
}
registerProcessor('msp-pitch', MspPitch);

// Half-band low-pass then keep every 2nd sample: mono at half the device rate.
const HB = [-0.03125, 0, 0.28125, 0.5, 0.28125, 0, -0.03125];
class MspCap extends AudioWorkletProcessor {
  constructor() {
    super();
    this.on = true; this.first = true;
    this.z = new Float32Array(8); this.zi = 0; this.odd = 0;
    this.buf = new Float32Array(2048); this.k = 0; this.peak = 0;
    this.port.onmessage = e => { if (e.data === 'stop' && this.on) { this.on = false; this.flush(true); } };
  }
  flush(end) {
    const d = this.buf.slice(0, this.k);
    this.port.postMessage({ d, peak: this.peak, end }, [d.buffer]);
    this.k = 0; this.peak = 0;
  }
  process(inputs) {
    if (!this.on) return false;
    const inp = inputs[0];
    if (!inp || !inp.length) return true;
    if (this.first) { this.first = false; this.port.postMessage({ start: currentFrame }); }
    const l = inp[0], z = this.z;
    for (let i = 0; i < l.length; i++) {
      this.zi = (this.zi + 1) & 7; z[this.zi] = l[i];
      if ((this.odd ^= 1) === 0) continue;
      let y = 0;
      for (let j = 0; j < 7; j++) y += HB[j] * z[(this.zi - j) & 7];
      const a = y < 0 ? -y : y; if (a > this.peak) this.peak = a;
      this.buf[this.k++] = y;
      if (this.k === this.buf.length) this.flush(false);
    }
    return true;
  }
}
registerProcessor('msp-cap', MspCap);

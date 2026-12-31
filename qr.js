/* AgentLink QR — minimal byte-mode QR encoder (ECC level M, versions 1-10),
   zero dependencies, renders to canvas. Used to display invite links as
   QR codes without sending the link to any third-party QR service.
   Returns false when the text does not fit version 10-M (~213 bytes);
   the UI then shows the link/email path instead. */
(function (root) {
  'use strict';
  /* [totalCodewords, eccPerBlock, [[blockCount, dataCodewordsPerBlock], ...]] */
  var TABLE = [null,
    [26, 10, [[1, 16]]], [44, 16, [[1, 28]]], [70, 26, [[1, 44]]],
    [100, 18, [[2, 32]]], [134, 24, [[2, 43]]], [172, 16, [[4, 27]]],
    [196, 18, [[4, 31]]], [242, 22, [[2, 38], [2, 39]]],
    [292, 22, [[3, 36], [2, 37]]], [346, 26, [[4, 43], [1, 44]]]];
  var ALIGN = [null, [], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34],
    [6, 22, 38], [6, 24, 42], [6, 26, 46], [6, 28, 50]];
  var REMAINDER = [0, 0, 7, 7, 7, 7, 7, 0, 0, 0, 0];
  var FORMAT_M = [0x5412, 0x5125, 0x5e7c, 0x5b4b, 0x45f9, 0x40ce, 0x4f97, 0x4aa0];
  var VERSION_INFO = { 7: 0x07c94, 8: 0x085bc, 9: 0x09a99, 10: 0x0a4d3 };

  var EXP = [], LOG = [];
  (function () {
    var x = 1;
    for (var i = 0; i < 255; i++) { EXP[i] = x; LOG[x] = i; x <<= 1; if (x & 0x100) x ^= 0x11d; }
    for (var j = 255; j < 512; j++) EXP[j] = EXP[j - 255];
  })();
  function gmul(a, b) { return a && b ? EXP[LOG[a] + LOG[b]] : 0; }
  function rsGen(deg) {
    var poly = [1]; /* coefficients, highest degree first */
    for (var i = 0; i < deg; i++) {
      var next = new Array(poly.length + 1).fill(0);
      for (var j = 0; j < poly.length; j++) {
        next[j] ^= poly[j];
        next[j + 1] ^= gmul(poly[j], EXP[i]);
      }
      poly = next;
    }
    return poly;
  }
  function rsEcc(data, deg) {
    var gen = rsGen(deg), res = new Array(deg).fill(0);
    data.forEach(function (b) {
      var factor = b ^ res.shift(); res.push(0);
      for (var i = 0; i < deg; i++) res[i] ^= gmul(gen[i + 1], factor);
    });
    return res;
  }

  function utf8Bytes(str) {
    var out = [];
    for (var i = 0; i < str.length; i++) {
      var c = str.codePointAt(i);
      if (c > 0xffff) i++;
      if (c < 0x80) out.push(c);
      else if (c < 0x800) out.push(0xc0 | (c >> 6), 0x80 | (c & 63));
      else if (c < 0x10000) out.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63));
      else out.push(0xf0 | (c >> 18), 0x80 | ((c >> 12) & 63), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63));
    }
    return out;
  }
  function dataCapacity(version) {
    return TABLE[version][2].reduce(function (n, g) { return n + g[0] * g[1]; }, 0);
  }
  function encodeData(bytes, version) {
    var capBits = dataCapacity(version) * 8, bits = [];
    function push(val, len) { for (var i = len - 1; i >= 0; i--) bits.push((val >> i) & 1); }
    push(0x4, 4); /* byte mode */
    push(bytes.length, version <= 9 ? 8 : 16);
    bytes.forEach(function (b) { push(b, 8); });
    push(0, Math.min(4, capBits - bits.length));
    while (bits.length % 8) bits.push(0);
    var out = [];
    for (var i = 0; i < bits.length; i += 8) {
      var v = 0; for (var j = 0; j < 8; j++) v = (v << 1) | bits[i + j];
      out.push(v);
    }
    for (var pad = 0; out.length < dataCapacity(version); pad++) out.push(pad % 2 ? 0x11 : 0xec);
    return out;
  }
  function interleave(data, version) {
    var eccLen = TABLE[version][1], blocks = [], pos = 0;
    TABLE[version][2].forEach(function (g) {
      for (var i = 0; i < g[0]; i++) {
        var block = data.slice(pos, pos + g[1]); pos += g[1];
        blocks.push({ data: block, ecc: rsEcc(block, eccLen) });
      }
    });
    var out = [], maxData = Math.max.apply(null, blocks.map(function (b) { return b.data.length; }));
    for (var i = 0; i < maxData; i++) blocks.forEach(function (b) { if (i < b.data.length) out.push(b.data[i]); });
    for (var j = 0; j < eccLen; j++) blocks.forEach(function (b) { out.push(b.ecc[j]); });
    return out;
  }

  function buildMatrix(text) {
    var bytes = utf8Bytes(text), version = 0;
    for (var v = 1; v <= 10; v++) {
      var need = 4 + (v <= 9 ? 8 : 16) + bytes.length * 8;
      if (need <= dataCapacity(v) * 8) { version = v; break; }
    }
    if (!version) return null;
    var size = version * 4 + 17;
    var mod = [], fn = [];
    for (var y = 0; y < size; y++) { mod.push(new Array(size).fill(0)); fn.push(new Array(size).fill(false)); }
    function set(x, y, val) { if (x >= 0 && x < size && y >= 0 && y < size) { mod[y][x] = val; fn[y][x] = true; } }
    function finder(cx, cy) {
      for (var dy = -4; dy <= 4; dy++) for (var dx = -4; dx <= 4; dx++) {
        var d = Math.max(Math.abs(dx), Math.abs(dy));
        set(cx + dx, cy + dy, d !== 2 && d !== 4 ? 1 : 0);
      }
    }
    finder(3, 3); finder(size - 4, 3); finder(3, size - 4);
    for (var i = 8; i < size - 8; i++) { set(i, 6, i % 2 === 0 ? 1 : 0); set(6, i, i % 2 === 0 ? 1 : 0); }
    ALIGN[version].forEach(function (cy) {
      ALIGN[version].forEach(function (cx) {
        if ((cx === 6 && cy === 6) || (cx === 6 && cy === size - 7) || (cx === size - 7 && cy === 6)) return;
        for (var dy = -2; dy <= 2; dy++) for (var dx = -2; dx <= 2; dx++) {
          set(cx + dx, cy + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1 ? 1 : 0);
        }
      });
    });
    set(8, size - 8, 1); /* dark module */
    /* reserve format areas */
    for (var k = 0; k < 9; k++) { fn[8][k] = true; fn[k][8] = true; }
    for (var m = 0; m < 8; m++) { fn[8][size - 1 - m] = true; fn[size - 1 - m][8] = true; }
    if (version >= 7) {
      for (var a = 0; a < 6; a++) for (var b = 0; b < 3; b++) {
        fn[a][size - 11 + b] = true; fn[size - 11 + b][a] = true;
      }
    }
    /* data bits, mask 0 (checkerboard) — any mask is valid with its format bits */
    var codewords = interleave(encodeData(bytes, version), version);
    var bits = [];
    codewords.forEach(function (cw) { for (var i = 7; i >= 0; i--) bits.push((cw >> i) & 1); });
    for (var r = 0; r < REMAINDER[version]; r++) bits.push(0);
    var bi = 0, upward = true;
    for (var col = size - 1; col > 0; col -= 2) {
      if (col === 6) col--;
      for (var row = 0; row < size; row++) {
        var yy = upward ? size - 1 - row : row;
        for (var dc = 0; dc < 2; dc++) {
          var xx = col - dc;
          if (!fn[yy][xx]) {
            var bit = bi < bits.length ? bits[bi++] : 0;
            if ((xx + yy) % 2 === 0) bit ^= 1; /* mask 0 */
            mod[yy][xx] = bit;
          }
        }
      }
      upward = !upward;
    }
    /* format information (ECC M, mask 0) */
    var fmt = FORMAT_M[0];
    function fmtBit(i) { return (fmt >> i) & 1; }
    for (var f = 0; f < 15; f++) {
      if (f < 6) set(8, f, fmtBit(f));
      else if (f < 8) set(8, f + 1, fmtBit(f));
      else set(8, size - 15 + f, fmtBit(f));
      if (f < 8) set(size - 1 - f, 8, fmtBit(f));
      else if (f < 9) set(7, 8, fmtBit(f));
      else set(14 - f, 8, fmtBit(f));
    }
    set(8, size - 8, 1);
    if (version >= 7) {
      var vi = VERSION_INFO[version];
      for (var s = 0; s < 18; s++) {
        var bit2 = (vi >> s) & 1;
        set(size - 11 + (s % 3), Math.floor(s / 3), bit2);
        set(Math.floor(s / 3), size - 11 + (s % 3), bit2);
      }
    }
    return { version: version, size: size, modules: mod };
  }

  function draw(canvas, text, scale) {
    var qr = buildMatrix(text);
    if (!qr) return false;
    scale = scale || 6;
    var quiet = 4, px = (qr.size + quiet * 2) * scale;
    canvas.width = px; canvas.height = px;
    var ctx = canvas.getContext('2d');
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, px, px);
    ctx.fillStyle = '#1a1815';
    for (var y = 0; y < qr.size; y++) for (var x = 0; x < qr.size; x++) {
      if (qr.modules[y][x]) ctx.fillRect((x + quiet) * scale, (y + quiet) * scale, scale, scale);
    }
    canvas.setAttribute('role', 'img');
    canvas.setAttribute('aria-label', 'QR code: ' + text);
    return true;
  }

  var api = { buildMatrix: buildMatrix, draw: draw };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.AgentLinkQR = api;
})(typeof self !== 'undefined' ? self : this);

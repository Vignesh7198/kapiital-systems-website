import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { gsap, ScrollTrigger, useGSAP } from "../gsap";

// 10s, 24fps, 1920×1080. Scroll seeks the film; the frame stays fully visible.
const VIDEO_FPS = 24;
const FRAME_DURATION = 1 / VIDEO_FPS;
// Exact currentTime for a step of a few frames. Longer jumps use fastSeek when it exists.
const NEAR_SEEK_FRAMES = 8;
const STORY_VIEWPORTS = 3;
const MAX_CANVAS_DPR = 1.5;
const LARGE_STAGE_PIXELS = 1280 * 720;
const STAGE = "#ECE9DF";
const QUESTION_FADE = 0.14;
const CLOSE_START = 0.84;
const CLOSE_END = 0.96;
const SIDE_FADE = 0.045;
const SIDES = [
  { start: 0, end: QUESTION_FADE, left: "Paper on every desk.", right: "Five tools. One queue." },
  { start: 0.32, end: 0.5, left: "Close the old way.", right: "Open one system." },
  { start: 0.5, end: 0.7, left: "Origination to collections.", right: "Live on one screen." },
  { start: 0.68, end: 0.84, left: "Gold, home, auto, micro.", right: "The branch and the field." },
];
// Opening-frame display, measured from the bezel. Locked while the question is up.
const SCREEN = { x: 0.498, y: 0.367, w: 0.42 };
// Cream beside the laptop. Side copy is nudged ~2% of the film inward
// and may run up to the floating icons and the phone. Lines that cannot fit are hidden.
const SIDE_CREAM = { left: 0.23, right: 0.78 };
const SIDE_NUDGE = 0.02;

// Gemini sparkles in the lower right. Boxes include the glow, still on the cream field.
const MARKS = [
  { x: 1670 / 1920, y: 836 / 1080, w: 172 / 1920, h: 128 / 1080 },
  { x: 1784 / 1920, y: 948 / 1080, w: 104 / 1920, h: 88 / 1080 },
];

function questionOpacity(progress) {
  if (progress <= 0) return 1;
  if (progress >= QUESTION_FADE) return 0;
  return 1 - progress / QUESTION_FADE;
}

function closeOpacity(progress) {
  if (progress <= CLOSE_START) return 0;
  if (progress >= CLOSE_END) return 1;
  return (progress - CLOSE_START) / (CLOSE_END - CLOSE_START);
}

function sideOpacity(progress, start, end) {
  if (progress >= end) return 0;
  // The opening beat is already on screen at rest. Later beats still fade in.
  if (start > 0 && progress <= start) return 0;
  if (progress < start) return 0;
  if (start > 0 && progress < start + SIDE_FADE) return (progress - start) / SIDE_FADE;
  if (progress > end - SIDE_FADE) return (end - progress) / SIDE_FADE;
  return 1;
}

function heroSrc() {
  const base = import.meta.env.BASE_URL || "/";
  const prefix = base.endsWith("/") ? base : `${base}/`;
  return `${prefix}hero/laptop-smooth.mp4`;
}

function quantizeFrame(time, duration) {
  const last = Math.max(0, duration - FRAME_DURATION);
  const clamped = Math.min(last, Math.max(0, time));
  const index = Math.round(clamped / FRAME_DURATION);
  return Math.min(last, index * FRAME_DURATION);
}

function canvasDpr(cssWidth, cssHeight) {
  const cap = cssWidth * cssHeight >= LARGE_STAGE_PIXELS ? 1 : MAX_CANVAS_DPR;
  return Math.min(window.devicePixelRatio || 1, cap);
}

function containBox(videoWidth, videoHeight, boxWidth, boxHeight) {
  const scale = Math.min(boxWidth / videoWidth, boxHeight / videoHeight);
  const drawWidth = videoWidth * scale;
  const drawHeight = videoHeight * scale;
  return {
    dx: (boxWidth - drawWidth) / 2,
    dy: (boxHeight - drawHeight) / 2,
    drawWidth,
    drawHeight,
  };
}

function mixChannel(a, b, t) {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
}

function inpaintMark(image, width, height, rect) {
  const x0 = Math.max(2, Math.round(rect.x));
  const y0 = Math.max(2, Math.round(rect.y));
  const x1 = Math.min(width - 3, Math.round(rect.x + rect.w));
  const y1 = Math.min(height - 3, Math.round(rect.y + rect.h));
  const w = x1 - x0;
  const h = y1 - y0;
  if (w < 4 || h < 4) return;

  const { data } = image;
  const sample = (x, y) => {
    const cx = Math.max(0, Math.min(width - 1, x));
    const cy = Math.max(0, Math.min(height - 1, y));
    const i = (cy * width + cx) * 4;
    return [data[i], data[i + 1], data[i + 2]];
  };

  const top = new Array(w);
  const bottom = new Array(w);
  const left = new Array(h);
  const right = new Array(h);
  for (let i = 0; i < w; i += 1) {
    top[i] = sample(x0 + i, y0 - 3);
    bottom[i] = sample(x0 + i, y0 + h + 2);
  }
  for (let j = 0; j < h; j += 1) {
    left[j] = sample(x0 - 3, y0 + j);
    right[j] = sample(x0 + w + 2, y0 + j);
  }

  const feather = 4;
  for (let j = 0; j < h; j += 1) {
    const v = j / (h - 1);
    const edgeY = Math.min(j, h - 1 - j);
    for (let i = 0; i < w; i += 1) {
      const u = i / (w - 1);
      const horizontal = mixChannel(left[j], right[j], u);
      const vertical = mixChannel(top[i], bottom[i], v);
      const nearX = 1 - Math.min(u, 1 - u) * 2;
      const nearY = 1 - Math.min(v, 1 - v) * 2;
      const weightX = nearX + 0.2;
      const weightY = nearY + 0.2;
      const color = mixChannel(horizontal, vertical, weightY / (weightX + weightY));
      const edge = Math.min(Math.min(i, w - 1 - i), edgeY);
      const cover = edge >= feather ? 1 : edge / feather;
      const offset = ((y0 + j) * width + (x0 + i)) * 4;
      data[offset] = Math.round(data[offset] * (1 - cover) + color[0] * cover);
      data[offset + 1] = Math.round(data[offset + 1] * (1 - cover) + color[1] * cover);
      data[offset + 2] = Math.round(data[offset + 2] * (1 - cover) + color[2] * cover);
    }
  }
}

function paintMarks(image, fitted, width, height) {
  const { data } = image;
  MARKS.forEach((mark) => {
    const rect = {
      x: fitted.dx + mark.x * fitted.drawWidth,
      y: fitted.dy + mark.y * fitted.drawHeight,
      w: mark.w * fitted.drawWidth,
      h: mark.h * fitted.drawHeight,
    };
    const pad = 6;
    const x = Math.max(0, Math.floor(rect.x) - pad);
    const y = Math.max(0, Math.floor(rect.y) - pad);
    const w = Math.min(width - x, Math.ceil(rect.w) + pad * 2);
    const h = Math.min(height - y, Math.ceil(rect.h) + pad * 2);
    if (w < 4 || h < 4) return;
    const patch = { data: new Uint8ClampedArray(w * h * 4) };
    for (let row = 0; row < h; row += 1) {
      const from = ((y + row) * width + x) * 4;
      patch.data.set(data.subarray(from, from + w * 4), row * w * 4);
    }
    inpaintMark(
      patch,
      w,
      h,
      { x: rect.x - x, y: rect.y - y, w: rect.w, h: rect.h }
    );
    for (let row = 0; row < h; row += 1) {
      const to = ((y + row) * width + x) * 4;
      data.set(patch.data.subarray(row * w * 4, (row + 1) * w * 4), to);
    }
  });
}

const PAPER_R = 0xec;
const PAPER_G = 0xe9;
const PAPER_B = 0xdf;
const FIELD_STEP = 4;

// The film's cream is a lighter matte than the page. Only the field that touches
// the frame edge is recolored, so the laptop, screen, and figures stay put.
function isPaperField(r, g, b) {
  const max = r > g ? (r > b ? r : b) : (g > b ? g : b);
  const min = r < g ? (r < b ? r : b) : (g < b ? g : b);
  const chroma = max - min;
  if (chroma > 20) return false;
  const mean = (r + g + b) / 3;
  if (mean < 216 || mean > 250) return false;
  if (b > r + 2 || b > g + 6) return false;
  if (mean > 246 && chroma < 10) return false;
  return true;
}

function flattenPaperField(image, width, height) {
  const { data } = image;
  const mw = Math.ceil(width / FIELD_STEP);
  const mh = Math.ceil(height / FIELD_STEP);
  const cells = mw * mh;
  const mask = new Uint8Array(cells);
  for (let my = 0; my < mh; my += 1) {
    const y = Math.min(height - 1, my * FIELD_STEP + 2);
    const row = y * width;
    for (let mx = 0; mx < mw; mx += 1) {
      const x = Math.min(width - 1, mx * FIELD_STEP + 2);
      const i = (row + x) * 4;
      if (isPaperField(data[i], data[i + 1], data[i + 2])) mask[my * mw + mx] = 1;
    }
  }

  const seen = new Uint8Array(cells);
  const stack = new Int32Array(cells);
  let top = 0;
  const seed = (mx, my) => {
    if (mx < 0 || my < 0 || mx >= mw || my >= mh) return;
    const k = my * mw + mx;
    if (!mask[k] || seen[k]) return;
    seen[k] = 1;
    stack[top] = k;
    top += 1;
  };
  for (let mx = 0; mx < mw; mx += 1) {
    seed(mx, 0);
    seed(mx, mh - 1);
  }
  for (let my = 1; my < mh - 1; my += 1) {
    seed(0, my);
    seed(mw - 1, my);
  }
  while (top > 0) {
    top -= 1;
    const k = stack[top];
    const mx = k % mw;
    const my = (k - mx) / mw;
    seed(mx - 1, my);
    seed(mx + 1, my);
    seed(mx, my - 1);
    seed(mx, my + 1);
  }

  const field = new Uint8Array(cells);
  for (let my = 0; my < mh; my += 1) {
    for (let mx = 0; mx < mw; mx += 1) {
      const k = my * mw + mx;
      if (
        seen[k] ||
        (mx > 0 && seen[k - 1]) ||
        (mx + 1 < mw && seen[k + 1]) ||
        (my > 0 && seen[k - mw]) ||
        (my + 1 < mh && seen[k + mw])
      ) {
        field[k] = 1;
      }
    }
  }

  const pixels = new Uint32Array(data.buffer, data.byteOffset, data.byteLength / 4);
  const paper = (255 << 24) | (PAPER_B << 16) | (PAPER_G << 8) | PAPER_R;
  const runs = new Int32Array(mw * 2);

  for (let my = 0; my < mh; my += 1) {
    let count = 0;
    let mx = 0;
    const cellRow = my * mw;
    while (mx < mw) {
      while (mx < mw && !field[cellRow + mx]) mx += 1;
      if (mx >= mw) break;
      const x0 = mx * FIELD_STEP;
      while (mx < mw && field[cellRow + mx]) mx += 1;
      runs[count] = x0;
      runs[count + 1] = Math.min(width, mx * FIELD_STEP);
      count += 2;
    }
    if (!count) continue;
    const y0 = my * FIELD_STEP;
    const y1 = Math.min(height, y0 + FIELD_STEP);
    for (let y = y0; y < y1; y += 1) {
      const row = y * width;
      for (let run = 0; run < count; run += 2) {
        const x1 = runs[run + 1];
        for (let x = runs[run]; x < x1; x += 1) {
          const px = pixels[row + x];
          const r = px & 255;
          const g = (px >>> 8) & 255;
          const b = (px >>> 16) & 255;
          let max = r > g ? r : g;
          if (b > max) max = b;
          let min = r < g ? r : g;
          if (b < min) min = b;
          const chroma = max - min;
          if (chroma > 20) continue;
          const sum = r + g + b;
          if (sum < 648 || sum > 750) continue;
          if (b > r + 2 || b > g + 6) continue;
          if (sum > 738 && chroma < 10) continue;
          pixels[row + x] = paper;
        }
      }
    }
  }
}

let gridScratchCells = 0;
let gridMask = null;
let gridSeen = null;
let gridStack = null;
let gridField = null;

function buildGridField(data, mw, mh) {
  const cells = mw * mh;
  if (cells !== gridScratchCells) {
    gridScratchCells = cells;
    gridMask = new Uint8Array(cells);
    gridSeen = new Uint8Array(cells);
    gridStack = new Int32Array(cells);
    gridField = new Uint8Array(cells);
  } else {
    gridMask.fill(0);
    gridSeen.fill(0);
    gridField.fill(0);
  }
  const mask = gridMask;
  const seen = gridSeen;
  const stack = gridStack;
  const field = gridField;

  for (let i = 0, o = 0; i < cells; i += 1, o += 4) {
    const r = data[o];
    const g = data[o + 1];
    const b = data[o + 2];
    let max = r > g ? r : g;
    if (b > max) max = b;
    let min = r < g ? r : g;
    if (b < min) min = b;
    const chroma = max - min;
    if (chroma > 20) continue;
    const sum = r + g + b;
    if (sum < 648 || sum > 750) continue;
    if (b > r + 2 || b > g + 6) continue;
    if (sum > 738 && chroma < 10) continue;
    mask[i] = 1;
  }

  let n = 0;
  const push = (k) => {
    if (seen[k] || !mask[k]) return;
    seen[k] = 1;
    stack[n] = k;
    n += 1;
  };
  for (let mx = 0; mx < mw; mx += 1) {
    push(mx);
    push((mh - 1) * mw + mx);
  }
  for (let my = 1; my < mh - 1; my += 1) {
    push(my * mw);
    push(my * mw + mw - 1);
  }
  while (n > 0) {
    n -= 1;
    const k = stack[n];
    const mx = k % mw;
    const my = (k - mx) / mw;
    if (mx > 0) push(k - 1);
    if (mx + 1 < mw) push(k + 1);
    if (my > 0) push(k - mw);
    if (my + 1 < mh) push(k + mw);
  }

  for (let k = 0; k < cells; k += 1) {
    const mx = k % mw;
    if (
      seen[k] ||
      (mx > 0 && seen[k - 1]) ||
      (mx + 1 < mw && seen[k + 1]) ||
      (k >= mw && seen[k - mw]) ||
      (k + mw < cells && seen[k + mw])
    ) {
      field[k] = 255;
    }
  }
  return field;
}

// The cream recolor and sparkle inpaint run on the GPU. A full-frame pixel
// readback was the scroll hitch; only a small edge mask is read back.
function createFilmFilter() {
  const glCanvas = document.createElement("canvas");
  const glOptions = {
    alpha: false,
    antialias: false,
    depth: false,
    stencil: false,
    premultipliedAlpha: false,
    powerPreference: "high-performance",
  };
  const gl = glCanvas.getContext("webgl2", glOptions) || glCanvas.getContext("webgl", glOptions);
  if (!gl) return null;
  if ("drawingBufferColorSpace" in gl) gl.drawingBufferColorSpace = "srgb";
  if ("unpackColorSpace" in gl) gl.unpackColorSpace = "srgb";

  const compile = (type, source) => {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      gl.deleteShader(shader);
      return null;
    }
    return shader;
  };
  const link = (vsSrc, fsSrc) => {
    const vs = compile(gl.VERTEX_SHADER, vsSrc);
    const fs = compile(gl.FRAGMENT_SHADER, fsSrc);
    if (!vs || !fs) return null;
    const program = gl.createProgram();
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.bindAttribLocation(program, 0, "aPos");
    gl.linkProgram(program);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      return null;
    }
    return program;
  };

  const vsSrc = "attribute vec2 aPos;void main(){gl_Position=vec4(aPos,0.0,1.0);}";
  const gatherFs = `
    precision mediump float;
    uniform sampler2D uVideo;
    uniform vec4 uFit;
    uniform float uStep;
    uniform float uRows;
    void main() {
      float mx = gl_FragCoord.x - 0.5;
      float my = uRows - gl_FragCoord.y - 0.5;
      float x = mx * uStep + 2.0;
      float y = my * uStep + 2.0;
      float u = (x - uFit.x) / uFit.z;
      float v = (y - uFit.y) / uFit.w;
      if (u < 0.0 || v < 0.0 || u > 1.0 || v > 1.0) {
        gl_FragColor = vec4(236.0 / 255.0, 233.0 / 255.0, 223.0 / 255.0, 1.0);
      } else {
        gl_FragColor = texture2D(uVideo, vec2(u, 1.0 - v));
      }
    }
  `;
  const mainFs = `
    precision mediump float;
    uniform sampler2D uVideo;
    uniform sampler2D uMask;
    uniform vec4 uFit;
    uniform vec2 uCanvas;
    uniform vec2 uGrid;
    uniform float uStep;
    uniform vec4 uMark0;
    uniform vec4 uMark1;
    const vec3 PAPER = vec3(236.0, 233.0, 223.0) / 255.0;

    bool isPaper(vec3 c) {
      float r = c.r * 255.0;
      float g = c.g * 255.0;
      float b = c.b * 255.0;
      float maxc = max(r, max(g, b));
      float minc = min(r, min(g, b));
      float chroma = maxc - minc;
      if (chroma > 20.0) return false;
      float sum = r + g + b;
      if (sum < 648.0 || sum > 750.0) return false;
      if (b > r + 2.0 || b > g + 6.0) return false;
      if (sum > 738.0 && chroma < 10.0) return false;
      return true;
    }

    vec3 sampleVideo(vec2 canvasPx) {
      float u = (canvasPx.x - uFit.x) / uFit.z;
      float v = (canvasPx.y - uFit.y) / uFit.w;
      if (u < 0.0 || v < 0.0 || u > 1.0 || v > 1.0) return PAPER;
      return texture2D(uVideo, vec2(u, 1.0 - v)).rgb;
    }

    vec3 inpaint(vec2 px, vec4 mark, vec3 original) {
      vec2 local = px - mark.xy;
      if (local.x < 0.0 || local.y < 0.0 || local.x >= mark.z || local.y >= mark.w) return original;
      float u = local.x / max(mark.z - 1.0, 1.0);
      float v = local.y / max(mark.w - 1.0, 1.0);
      vec3 left = sampleVideo(vec2(mark.x - 3.0, px.y));
      vec3 right = sampleVideo(vec2(mark.x + mark.z + 2.0, px.y));
      vec3 top = sampleVideo(vec2(px.x, mark.y - 3.0));
      vec3 bottom = sampleVideo(vec2(px.x, mark.y + mark.w + 2.0));
      vec3 horizontal = mix(left, right, u);
      vec3 vertical = mix(top, bottom, v);
      float nearX = 1.0 - min(u, 1.0 - u) * 2.0;
      float nearY = 1.0 - min(v, 1.0 - v) * 2.0;
      float weightX = nearX + 0.2;
      float weightY = nearY + 0.2;
      vec3 color = mix(horizontal, vertical, weightY / (weightX + weightY));
      float edgeX = min(local.x, mark.z - 1.0 - local.x);
      float edgeY = min(local.y, mark.w - 1.0 - local.y);
      float edge = min(edgeX, edgeY);
      float cover = edge >= 4.0 ? 1.0 : clamp(edge, 0.0, 4.0) / 4.0;
      return mix(original, color, cover);
    }

    void main() {
      vec2 px = vec2(gl_FragCoord.x, uCanvas.y - gl_FragCoord.y);
      vec3 color = sampleVideo(px);
      color = inpaint(px, uMark0, color);
      color = inpaint(px, uMark1, color);
      float mx = floor(px.x / uStep);
      float my = floor(px.y / uStep);
      vec2 maskUv = vec2((mx + 0.5) / uGrid.x, 1.0 - (my + 0.5) / uGrid.y);
      if (texture2D(uMask, maskUv).r > 0.5 && isPaper(color)) color = PAPER;
      gl_FragColor = vec4(color, 1.0);
    }
  `;

  const gatherProg = link(vsSrc, gatherFs);
  const mainProg = link(vsSrc, mainFs);
  if (!gatherProg || !mainProg) return null;

  const quad = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, quad);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);

  const videoTex = gl.createTexture();
  const maskTex = gl.createTexture();
  const gridTex = gl.createTexture();
  const gridFbo = gl.createFramebuffer();
  const bindLinear = (tex) => {
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  };
  bindLinear(videoTex);
  gl.bindTexture(gl.TEXTURE_2D, maskTex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  bindLinear(gridTex);

  const loc = (program, name) => gl.getUniformLocation(program, name);
  const gatherVideo = loc(gatherProg, "uVideo");
  const gatherFit = loc(gatherProg, "uFit");
  const gatherStep = loc(gatherProg, "uStep");
  const gatherRows = loc(gatherProg, "uRows");
  const mainVideo = loc(mainProg, "uVideo");
  const mainMask = loc(mainProg, "uMask");
  const mainFit = loc(mainProg, "uFit");
  const mainCanvas = loc(mainProg, "uCanvas");
  const mainGrid = loc(mainProg, "uGrid");
  const mainStep = loc(mainProg, "uStep");
  const mainMark0 = loc(mainProg, "uMark0");
  const mainMark1 = loc(mainProg, "uMark1");

  let gridW = 0;
  let gridH = 0;
  let gridPixels = null;
  let upright = null;
  let field = null;
  gl.disable(gl.DEPTH_TEST);
  gl.disable(gl.BLEND);

  const fieldFromPixels = (mw, mh) => {
    const rowBytes = mw * 4;
    if (!upright || upright.length !== mw * mh * 4) upright = new Uint8ClampedArray(mw * mh * 4);
    for (let my = 0; my < mh; my += 1) {
      const src = (mh - 1 - my) * rowBytes;
      upright.set(gridPixels.subarray(src, src + rowBytes), my * rowBytes);
    }
    field = buildGridField(upright, mw, mh);
  };

  const drawMain = (width, height, fitted) => {
    const mw = Math.ceil(width / FIELD_STEP);
    const mh = Math.ceil(height / FIELD_STEP);
    const markRect = (mark) => [
      fitted.dx + mark.x * fitted.drawWidth,
      fitted.dy + mark.y * fitted.drawHeight,
      mark.w * fitted.drawWidth,
      mark.h * fitted.drawHeight,
    ];
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, width, height);
    gl.useProgram(mainProg);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, videoTex);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, maskTex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, mw, mh, 0, gl.LUMINANCE, gl.UNSIGNED_BYTE, field);
    gl.uniform1i(mainVideo, 0);
    gl.uniform1i(mainMask, 1);
    gl.uniform4f(mainFit, fitted.dx, fitted.dy, fitted.drawWidth, fitted.drawHeight);
    gl.uniform2f(mainCanvas, width, height);
    gl.uniform2f(mainGrid, mw, mh);
    gl.uniform1f(mainStep, FIELD_STEP);
    const m0 = markRect(MARKS[0]);
    const m1 = markRect(MARKS[1]);
    gl.uniform4f(mainMark0, m0[0], m0[1], m0[2], m0[3]);
    drawQuad(mainProg);
  };

  const drawQuad = (program) => {
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, quad);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
  };

  const present = (video, view, width, height, fitted) => {
    if (gl.isContextLost()) return false;
    gl.getError();
    if (glCanvas.width !== width || glCanvas.height !== height) {
      glCanvas.width = width;
      glCanvas.height = height;
    }
    const mw = Math.ceil(width / FIELD_STEP);
    const mh = Math.ceil(height / FIELD_STEP);
    if (mw !== gridW || mh !== gridH) {
      gridW = mw;
      gridH = mh;
      gridPixels = new Uint8Array(mw * mh * 4);
      gl.bindTexture(gl.TEXTURE_2D, gridTex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, mw, mh, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      gl.bindFramebuffer(gl.FRAMEBUFFER, gridFbo);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, gridTex, 0);
      if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        return false;
      }
    }

    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, videoTex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, video);

    gl.bindFramebuffer(gl.FRAMEBUFFER, gridFbo);
    gl.viewport(0, 0, mw, mh);
    gl.useProgram(gatherProg);
    gl.uniform1i(gatherVideo, 0);
    gl.uniform4f(gatherFit, fitted.dx, fitted.dy, fitted.drawWidth, fitted.drawHeight);
    gl.uniform1f(gatherStep, FIELD_STEP);
    gl.uniform1f(gatherRows, mh);
    drawQuad(gatherProg);
    gl.readPixels(0, 0, mw, mh, gl.RGBA, gl.UNSIGNED_BYTE, gridPixels);
    fieldFromPixels(mw, mh);
    drawMain(width, height, fitted);
    view.drawImage(glCanvas, 0, 0, width, height);
    return gl.getError() === gl.NO_ERROR;
  };

  return {
    present,
    dispose() {
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}

export default function Story() {
  const sectionRef = useRef(null);
  const stageRef = useRef(null);
  const canvasRef = useRef(null);
  const videoRef = useRef(null);
  const questionRef = useRef(null);
  const closeRef = useRef(null);
  const sidesRef = useRef(null);
  const layoutRef = useRef(() => {});
  const seekRef = useRef(() => {});
  const seekingRef = useRef(false);
  const targetTimeRef = useRef(0);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    const stage = stageRef.current;
    if (!video || !canvas || !stage) return undefined;

    let cancelled = false;
    let shown = false;
    let preparedKey = "";
    let placedKey = "";
    let raf = 0;
    let seeking = false;
    let requestedFrame = -1;
    let attemptFrame = -1;
    let attempts = 0;
    let depth = 0;
    seekingRef.current = false;
    targetTimeRef.current = 0;

    video.muted = true;
    video.defaultMuted = true;
    video.volume = 0;
    video.playsInline = true;
    video.disablePictureInPicture = true;
    video.controls = false;
    video.pause();

    const context = canvas.getContext("2d", { alpha: false });
    const film = createFilmFilter();

    const placeOverlays = () => {
      const placeKey = `${stage.clientWidth}x${stage.clientHeight}@${video.videoWidth || 0}x${video.videoHeight || 0}`;
      if (placeKey === placedKey) return;
      placedKey = placeKey;

      const placeOnScreen = (node) => {
        if (!node || !video.videoWidth) return;
        const box = stage.getBoundingClientRect();
        const placed = containBox(video.videoWidth, video.videoHeight, box.width, box.height);
        node.style.left = `${placed.dx + SCREEN.x * placed.drawWidth}px`;
        node.style.top = `${placed.dy + SCREEN.y * placed.drawHeight}px`;
        node.style.maxWidth = `${Math.round(SCREEN.w * placed.drawWidth)}px`;
      };
      placeOnScreen(questionRef.current);

      // Captions stay on one stage line. The film can move; this Y does not.
      const captionY = stage.clientHeight * 0.46;
      const gap = 8;
      let frameWidth = stage.clientWidth;
      let safeLeft = stage.clientWidth * SIDE_CREAM.left;
      let safeRight = stage.clientWidth * SIDE_CREAM.right;
      if (video.videoWidth) {
        const placed = containBox(video.videoWidth, video.videoHeight, stage.clientWidth, stage.clientHeight);
        frameWidth = placed.drawWidth;
        safeLeft = placed.dx + placed.drawWidth * SIDE_CREAM.left;
        safeRight = placed.dx + placed.drawWidth * SIDE_CREAM.right;
      }
      const inset = Math.round(20 + frameWidth * SIDE_NUDGE);
      const placeLine = (node, align) => {
        if (!node) return;
        node.style.top = `${captionY}px`;
        node.style.width = "max-content";
        node.style.maxWidth = "none";
        node.style.visibility = "visible";
        const needed = node.scrollWidth;
        if (align === "left") {
          node.style.left = `${inset}px`;
          node.style.right = "auto";
          node.style.visibility = inset + needed <= safeLeft - gap ? "visible" : "hidden";
          return;
        }
        node.style.left = "auto";
        node.style.right = `${inset}px`;
        const room = stage.clientWidth - inset - needed;
        node.style.visibility = room >= safeRight + gap ? "visible" : "hidden";
      };
      const sides = sidesRef.current;
      if (sides) {
        sides.querySelectorAll(".story-side-left").forEach((node) => placeLine(node, "left"));
        sides.querySelectorAll(".story-side-right").forEach((node) => placeLine(node, "right"));
      }
      const close = closeRef.current;
      if (close) {
        placeLine(close.querySelector(".story-close-top"), "left");
        placeLine(close.querySelector(".story-close-bottom"), "right");
      }
    };

    const frameOf = (time) => Math.round((time || 0) / FRAME_DURATION);

    const latestFrame = () => {
      const duration = video.duration;
      if (!Number.isFinite(duration) || duration <= 0) return null;
      return frameOf(quantizeFrame(targetTimeRef.current, duration));
    };

    const setSeeking = (value) => {
      seeking = value;
      seekingRef.current = value;
    };

    const ensureCanvasSize = () => {
      const bounds = stage.getBoundingClientRect();
      const dpr = canvasDpr(bounds.width, bounds.height);
      const nextWidth = Math.max(1, Math.round(bounds.width * dpr));
      const nextHeight = Math.max(1, Math.round(bounds.height * dpr));
      const resized =
        canvas.width < 2 ||
        canvas.height < 2 ||
        Math.abs(canvas.width - nextWidth) > 2 ||
        Math.abs(canvas.height - nextHeight) > 2;
      if (resized) {
        canvas.width = nextWidth;
        canvas.height = nextHeight;
        preparedKey = "";
      }
      return { width: canvas.width, height: canvas.height };
    };

    // Filters run only when the displayed frame index changes. Repeating the
    // frame that is already on the canvas does not touch the pixels again.
    const paintSettledFrame = () => {
      if (!context || cancelled) return;
      const { width, height } = ensureCanvasSize();
      context.setTransform(1, 0, 0, 1, 0, 0);
      context.globalAlpha = 1;
      context.globalCompositeOperation = "source-over";
      context.imageSmoothingEnabled = true;
      context.imageSmoothingQuality = "low";

      const canDraw = Boolean(video.videoWidth && video.videoHeight);
      if (!canDraw) {
        context.fillStyle = STAGE;
        context.fillRect(0, 0, width, height);
        placeOverlays();
        return;
      }

      const frame = frameOf(video.currentTime);
      const key = `${width}x${height}:${frame}`;
      if (key === preparedKey) {
        placeOverlays();
        return;
      }

      context.fillStyle = STAGE;
      context.fillRect(0, 0, width, height);
      const fitted = containBox(video.videoWidth, video.videoHeight, width, height);
      let gpu = false;
      try {
        gpu = Boolean(film?.present(video, context, width, height, fitted));
      } catch {
        gpu = false;
      }
      if (!gpu) {
        context.drawImage(video, fitted.dx, fitted.dy, fitted.drawWidth, fitted.drawHeight);
        const bitmap = context.getImageData(0, 0, width, height);
        paintMarks(bitmap, fitted, width, height);
        flattenPaperField(bitmap, width, height);
        context.putImageData(bitmap, 0, 0);
      }
      preparedKey = key;
      placeOverlays();
    };

    function schedule() {
      if (raf || cancelled) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        if (!cancelled) catchUp();
      });
    }

    // One seek at a time, and only when the 24fps index actually changes.
    // A burst of scroll events becomes a single paint of the latest target.
    function beginSeek(wanted) {
      const presented = frameOf(video.currentTime);
      if (presented === wanted) return;
      if (attemptFrame !== wanted) {
        attemptFrame = wanted;
        attempts = 0;
      }
      if (attempts >= 2) return;

      const duration = video.duration;
      if (!Number.isFinite(duration) || duration <= 0) return;
      attempts += 1;
      const time = quantizeFrame(wanted * FRAME_DURATION, duration);
      const distance = Math.abs(wanted - presented);
      const useFast = distance > NEAR_SEEK_FRAMES && attempts === 1 && typeof video.fastSeek === "function";
      requestedFrame = wanted;
      setSeeking(true);
      if (!video.paused) video.pause();
      try {
        if (useFast) video.fastSeek(time);
        else video.currentTime = time;
      } catch {
        setSeeking(false);
        return;
      }
      // A synchronous seeked handler already continued the loop.
      if (!seeking) return;
      if (!video.seeking) {
        setSeeking(false);
        if (frameOf(video.currentTime) === latestFrame()) schedule();
      }
    }

    function catchUp() {
      if (cancelled || seeking || video.seeking) return;
      const wanted = latestFrame();
      if (wanted === null) return;
      if (frameOf(video.currentTime) === wanted) {
        paintSettledFrame();
        if (!cancelled && latestFrame() !== wanted && depth < 6) {
          depth += 1;
          catchUp();
          depth -= 1;
        }
        return;
      }
      beginSeek(wanted);
    }

    const layout = () => {
      ensureCanvasSize();
      if (seeking || video.seeking) {
        placeOverlays();
        return;
      }
      const wanted = latestFrame();
      const presented = frameOf(video.currentTime);
      if (wanted !== null && presented !== wanted) {
        placeOverlays();
        schedule();
        return;
      }
      paintSettledFrame();
    };

    layoutRef.current = layout;
    layout();
    const observer = new ResizeObserver(() => layout());
    observer.observe(stage);
    document.fonts?.ready?.then(() => {
      if (cancelled) return;
      placedKey = "";
      placeOverlays();
    });

    seekRef.current = (progress) => {
      const duration = video.duration;
      if (!Number.isFinite(duration) || duration <= 0) return;
      const clamped = Math.min(1, Math.max(0, progress));
      const lastFrame = Math.max(0, duration - FRAME_DURATION);
      const nextTime = clamped * lastFrame;
      const previous = frameOf(quantizeFrame(targetTimeRef.current, duration));
      targetTimeRef.current = nextTime;
      if (frameOf(nextTime) !== previous) schedule();
    };

    const reveal = () => {
      if (cancelled || shown) return;
      if (video.readyState < 2 || !video.videoWidth) return;
      shown = true;
      if (!video.paused) video.pause();
      const wanted = latestFrame();
      const presented = frameOf(video.currentTime);
      if (wanted === null || presented === wanted) paintSettledFrame();
      setError("");
      setReady(true);
    };

    const onSeeked = () => {
      if (!video.paused) video.pause();
      const wasOurs = seeking;
      setSeeking(false);
      reveal();
      const wanted = latestFrame();
      const presented = frameOf(video.currentTime);
      // A completion that is not the seek we asked for is stale. Do not draw it.
      if (!wasOurs || presented !== requestedFrame) {
        if (depth > 6) {
          schedule();
          return;
        }
        depth += 1;
        catchUp();
        depth -= 1;
        return;
      }
      attempts = 0;
      attemptFrame = -1;
      depth = 0;
      // Show this frame, then aim the next seek at wherever the scrollbar is now.
      paintSettledFrame();
      if (!cancelled && latestFrame() !== presented && depth < 6) {
        depth += 1;
        catchUp();
        depth -= 1;
      }
    };

    const keepPaused = () => {
      if (!video.paused) video.pause();
    };

    const onError = () => {
      if (cancelled || shown) return;
      setError("The film could not be loaded.");
    };

    video.addEventListener("loadeddata", reveal);
    video.addEventListener("canplay", reveal);
    video.addEventListener("seeked", onSeeked);
    video.addEventListener("play", keepPaused);
    video.addEventListener("error", onError);

    if (video.readyState >= 2) reveal();

    return () => {
      cancelled = true;
      if (raf) cancelAnimationFrame(raf);
      film?.dispose();
      observer.disconnect();
      seekingRef.current = false;
      layoutRef.current = () => {};
      seekRef.current = () => {};
      video.removeEventListener("loadeddata", reveal);
      video.removeEventListener("canplay", reveal);
      video.removeEventListener("seeked", onSeeked);
      video.removeEventListener("play", keepPaused);
      video.removeEventListener("error", onError);
    };
  }, [attempt]);

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!ready || !section) return undefined;

      const holdStill = () => {
        section.dataset.motion = "reduce";
        const video = videoRef.current;
        if (video) {
          video.pause();
          targetTimeRef.current = 0;
          if (video.currentTime > 0.05) video.currentTime = 0;
        }
        layoutRef.current();
        if (questionRef.current) gsap.set(questionRef.current, { autoAlpha: 1 });
        if (closeRef.current) gsap.set(closeRef.current, { autoAlpha: 0 });
        if (sidesRef.current) {
          SIDES.forEach((beat, index) => {
            const node = sidesRef.current.children[index];
            if (node) gsap.set(node, { autoAlpha: sideOpacity(0, beat.start, beat.end) });
          });
        }
        const onResize = () => layoutRef.current();
        window.addEventListener("resize", onResize);
        return () => {
          delete section.dataset.motion;
          window.removeEventListener("resize", onResize);
        };
      };

      const setupScrub = () => {
        delete section.dataset.motion;
        const timeline = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            id: "laptop-film",
            trigger: section,
            start: "top top",
            end: () => `+=${Math.round(window.innerHeight * STORY_VIEWPORTS)}`,
            pin: true,
            pinSpacing: true,
            anticipatePin: 1,
            scrub: true,
            invalidateOnRefresh: true,
            onRefresh() {
              layoutRef.current();
            },
            onLeave() {
              if (closeRef.current) gsap.set(closeRef.current, { autoAlpha: 0 });
            },
            onLeaveBack() {
              if (closeRef.current) gsap.set(closeRef.current, { autoAlpha: 0 });
            },
          },
          onUpdate() {
            const progress = timeline.progress();
            seekRef.current(progress);
            if (questionRef.current) gsap.set(questionRef.current, { autoAlpha: questionOpacity(progress) });
            if (closeRef.current) gsap.set(closeRef.current, { autoAlpha: closeOpacity(progress) });
            if (sidesRef.current) {
              SIDES.forEach((beat, index) => {
                const node = sidesRef.current.children[index];
                if (node) gsap.set(node, { autoAlpha: sideOpacity(progress, beat.start, beat.end) });
              });
            }
          },
        });

        timeline.to({}, { duration: 1 }, 0);
        seekRef.current(0);
        if (questionRef.current) gsap.set(questionRef.current, { autoAlpha: 1 });
        if (closeRef.current) gsap.set(closeRef.current, { autoAlpha: 0 });
        if (sidesRef.current) {
          SIDES.forEach((beat, index) => {
            const node = sidesRef.current.children[index];
            if (node) gsap.set(node, { autoAlpha: sideOpacity(0, beat.start, beat.end) });
          });
        }
        layoutRef.current();
        return () => {};
      };

      const motion = gsap.matchMedia();
      let bound = false;
      motion.add("(prefers-reduced-motion: reduce)", () => {
        bound = true;
        return holdStill();
      });
      motion.add("(prefers-reduced-motion: no-preference)", () => {
        bound = true;
        return setupScrub();
      });

      let fallbackCleanup = () => {};
      if (!bound) fallbackCleanup = setupScrub() || (() => {});

      let alive = true;
      requestAnimationFrame(() => {
        if (!alive) return;
        layoutRef.current();
        ScrollTrigger.refresh();
      });

      return () => {
        alive = false;
        fallbackCleanup();
        motion.revert();
      };
    },
    { dependencies: [ready], scope: sectionRef, revertOnUpdate: true }
  );

  return (
    <section
      id="top"
      ref={sectionRef}
      className="story relative h-dvh overflow-hidden bg-paper"
      aria-label="Kapiital Systems"
    >
      <div ref={stageRef} className="story-stage absolute inset-0">
        <canvas ref={canvasRef} className="absolute inset-0 block h-full w-full" aria-hidden="true" />
        <p ref={questionRef} className="story-question">
          DIFFICULT LOAN MANAGEMENT?
        </p>
        <div ref={closeRef} className="story-close" aria-hidden="true">
          <p className="story-close-line story-close-top">WE HAVE IT</p>
          <p className="story-close-line story-close-bottom">COVERED</p>
        </div>
        <div ref={sidesRef} className="story-sides" aria-hidden="true">
          {SIDES.map((beat) => (
            <div key={beat.left} className="story-beat">
              <p className="story-side story-side-left">{beat.left}</p>
              <p className="story-side story-side-right">{beat.right}</p>
            </div>
          ))}
        </div>
        <video
          key={attempt}
          ref={videoRef}
          className="pointer-events-none absolute h-px w-px opacity-0"
          src={heroSrc()}
          muted
          playsInline
          preload="auto"
          disablePictureInPicture
          disableRemotePlayback
          width={1920}
          height={1080}
          aria-hidden="true"
        />
      </div>

      {createPortal(
        <div
          className={`loader fixed inset-0 z-[80] flex items-center justify-center bg-paper ${ready && !error ? "loader-hide" : ""}`}
          role="status"
          aria-live="polite"
          aria-hidden={ready && !error}
        >
          <div className="w-[min(22rem,calc(100%-3rem))] text-center">
            <p className="text-[11px] font-semibold uppercase tracking-[0.32em] text-tide">Kapiital Systems</p>
            {error ? (
              <>
                <p className="mt-3 text-lg font-medium tracking-tight text-ink">The film could not be loaded</p>
                <p className="mt-3 text-sm leading-relaxed text-ink/70">{error}</p>
                <button
                  type="button"
                  className="mt-6 rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-paper"
                  onClick={() => {
                    seekingRef.current = false;
                    setError("");
                    setReady(false);
                    setAttempt((value) => value + 1);
                  }}
                >
                  Try again
                </button>
              </>
            ) : (
              <p className="mt-3 text-lg font-medium tracking-tight text-ink">Opening</p>
            )}
          </div>
        </div>,
        document.body
      )}
    </section>
  );
}

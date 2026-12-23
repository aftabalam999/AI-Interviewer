/**
 * motion.js — brings the website to life. It is part of the website: the
 * download contains this file as script.js, so it may not import anything.
 *
 * Everything is driven by attributes in the HTML:
 *   data-reveal          gets the class "in" when it scrolls into view
 *   data-scroll="read"   gets --p from 0 to 1 while it crosses the screen
 *   data-scroll="pin"    gets --p from 0 to 1 while its sticky content is held
 *   data-tilt            gets --x and --y, the pointer's place on it (-1 to 1)
 *   data-pointer         gets --x and --y, softly following the pointer
 *   canvas[data-scene]   shows a moving background: silk, liquid or field
 *
 * Without this script, or when the visitor prefers reduced motion, the page is
 * complete and simply stands still.
 */

const SHADER_START = `
precision highp float;
uniform vec2 size, pointer;
uniform float time;
uniform vec3 base, one, two;
`;

const SHADERS = {
  // Dark cloth with light running along its folds
  silk: `${SHADER_START}
float cloth(vec2 p) {
  float t = time * 0.12;
  p += pointer * 0.12;
  for (float i = 1.0; i < 5.0; i++) {
    p.x += 0.55 / i * sin(i * 1.7 * p.y + t + i * 1.3);
    p.y += 0.45 / i * cos(i * 1.4 * p.x - t * 0.8 + i * 2.1);
  }
  return sin(p.x * 1.6 + p.y * 1.1) * 0.5 + 0.5;
}
void main() {
  vec2 p = (gl_FragCoord.xy * 2.0 - size) / min(size.x, size.y) * 0.85;
  float e = 0.012;
  float h = cloth(p);
  vec3 n = normalize(vec3(h - cloth(p + vec2(e, 0.0)), h - cloth(p + vec2(0.0, e)), e * 1.5));
  vec3 light = normalize(vec3(0.5 + pointer.x * 0.4, 0.7 + pointer.y * 0.4, 0.55));
  float shade = max(dot(n, light), 0.0);
  float shine = pow(max(dot(reflect(-light, n), vec3(0.0, 0.0, 1.0)), 0.0), 14.0);
  vec3 color = mix(base, mix(one, two, h * 0.45), shade * shade * 1.05) + mix(one, vec3(1.0), 0.45) * shine * 0.6;
  float grain = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);
  gl_FragColor = vec4(color + (grain - 0.5) * 0.025, 1.0);
}`,
  // Bright colours flowing into each other
  liquid: `${SHADER_START}
void main() {
  vec2 p = (gl_FragCoord.xy * 2.0 - size) / min(size.x, size.y) * 0.6 + pointer * 0.1;
  float t = time * 0.16;
  for (float i = 1.0; i < 6.0; i++) {
    p.x += 0.6 / i * cos(i * 1.8 * p.y + t + i);
    p.y += 0.5 / i * sin(i * 1.5 * p.x + t * 0.9);
  }
  float a = sin(p.x + p.y) * 0.5 + 0.5;
  float b = cos(p.x * 1.4 - p.y) * 0.5 + 0.5;
  vec3 color = mix(mix(one, two, smoothstep(0.15, 0.95, a)), base, smoothstep(0.55, 1.0, b) * 0.75);
  color += pow(max(sin(a * 6.0 + b * 4.0), 0.0), 9.0) * 0.16;
  float grain = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);
  gl_FragColor = vec4(color + (grain - 0.5) * 0.03, 1.0);
}`,
};

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);

/** Draws a shader on a canvas; returns null when the browser cannot. */
function shaderScene(canvas, source, colors) {
  const gl = canvas.getContext('webgl', { antialias: false });
  if (!gl) return null;
  const program = gl.createProgram();
  [[gl.VERTEX_SHADER, 'attribute vec2 at; void main() { gl_Position = vec4(at, 0.0, 1.0); }'], [gl.FRAGMENT_SHADER, source]]
    .forEach(([type, code]) => {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, code);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    });
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(gl.getAttribLocation(program, 'at'));
  gl.vertexAttribPointer(gl.getAttribLocation(program, 'at'), 2, gl.FLOAT, false, 0, 0);
  const place = (name) => gl.getUniformLocation(program, name);
  ['base', 'one', 'two'].forEach((name, i) => gl.uniform3fv(place(name), rgb(colors[i])));
  const [size, pointer, time] = ['size', 'pointer', 'time'].map(place);

  return {
    draw(seconds, x, y) {
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(size, canvas.width, canvas.height);
      gl.uniform2f(pointer, x, -y);
      gl.uniform1f(time, seconds);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    // Browsers allow only a few of these at a time
    stop: () => gl.getExtension('WEBGL_lose_context')?.loseContext(),
  };
}

/** A landscape of glowing points that rolls like the sea. */
function fieldScene(canvas, colors) {
  const pen = canvas.getContext('2d');
  const ROWS = 46;
  const COLUMNS = 84;
  return {
    draw(seconds, x, y) {
      const { width, height } = canvas;
      pen.fillStyle = colors[0];
      pen.fillRect(0, 0, width, height);
      const horizon = height * (0.4 + y * 0.03);
      for (let row = 0; row < ROWS; row += 1) {
        const depth = 1 - row / ROWS; // 1 is far away
        const near = 1 / (0.14 + depth * 1.7);
        pen.fillStyle = row % 3 === 0 ? colors[2] : colors[1];
        for (let column = 0; column < COLUMNS; column += 1) {
          const across = (column / (COLUMNS - 1) - 0.5) * 2;
          const wave = Math.sin(across * 5 + seconds * 0.7 + depth * 6) * 0.5
            + Math.sin(across * 2.3 - seconds * 0.45 + depth * 11) * 0.5;
          const left = width * (0.5 + across * 0.34 * near + x * 0.03 * near);
          if (left < 0 || left > width) continue;
          const top = horizon + height * (0.085 * near - wave * 0.036 * near);
          const dot = Math.max(0.8, near * 0.85 * (width / 1100));
          pen.globalAlpha = Math.min(1, (1 - depth) * 1.3 + 0.45) * (0.6 + wave * 0.4);
          pen.fillRect(left, top, dot, dot);
        }
      }
      pen.globalAlpha = 1;
    },
    stop() {},
  };
}

/**
 * Starts all motion inside the element and returns a function that stops it.
 * With `replay` off, everything already on the screen appears at once.
 */
export function startMotion(site, { replay = true } = {}) {
  const doc = site.ownerDocument;
  const win = doc.defaultView;
  const find = (selector) => [...site.querySelectorAll(selector)];
  const clamp = (value) => Math.min(1, Math.max(0, value));
  const calm = win.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const pointer = { x: 0, y: 0, toX: 0, toY: 0, used: false };
  const followers = calm ? [] : find('[data-pointer]');
  let hidden = calm ? [] : find('[data-reveal]');
  const tracks = calm ? [] : find('[data-scroll]').map((el) => ({ el, kind: el.dataset.scroll, value: null }));

  const scenes = find('canvas[data-scene]').map((canvas) => {
    const colors = canvas.dataset.colors.split(',');
    const shader = SHADERS[canvas.dataset.scene];
    return { canvas, scene: shader ? shaderScene(canvas, shader, colors) : fieldScene(canvas, colors) };
  }).filter((s) => s.scene);

  const drawScenes = (now) => scenes.forEach(({ canvas, scene }) => {
    const box = canvas.getBoundingClientRect();
    if (!box.width || box.bottom < 0 || box.top > win.innerHeight) return;
    // Soft pictures look the same at a lower resolution and cost far less
    const scale = Math.min(1, (canvas.dataset.scene === 'field' ? 1600 : 1000) / canvas.offsetWidth);
    const width = Math.round(canvas.offsetWidth * scale);
    const height = Math.round(canvas.offsetHeight * scale);
    if (canvas.width !== width || canvas.height !== height) Object.assign(canvas, { width, height });
    scene.draw(now / 1000, pointer.x, pointer.y);
  });

  const update = (jump) => {
    const screen = win.innerHeight;
    const page = doc.documentElement;
    const atEnd = win.scrollY + screen >= page.scrollHeight - 4;

    const seen = hidden.filter((el) => atEnd || el.getBoundingClientRect().top < screen * (win.scrollY < 8 ? 1 : 0.9));
    tracks.forEach((track) => {
      const box = track.el.getBoundingClientRect();
      const target = track.kind === 'pin'
        ? clamp(-box.top / Math.max(1, box.height - screen))
        : clamp((screen * 0.85 - box.top) / (box.height + screen * 0.35));
      // Follows the scroll position softly instead of jumping with it
      track.next = track.value === null || jump ? target : track.value + (target - track.value) * 0.14;
      if (Math.abs(target - track.next) < 0.0005) track.next = target;
    });

    // Written after everything is measured, so the browser lays the page out once
    if (seen.length) {
      seen.forEach((el) => el.classList.add('in'));
      hidden = hidden.filter((el) => !seen.includes(el));
    }
    tracks.forEach((track) => {
      if (track.next === track.value) return;
      track.value = track.next;
      track.el.style.setProperty('--p', track.value.toFixed(4));
    });
  };

  const onPointer = (event) => {
    pointer.used = true;
    pointer.toX = (event.clientX / win.innerWidth) * 2 - 1;
    pointer.toY = (event.clientY / win.innerHeight) * 2 - 1;
    const card = event.target.closest?.('[data-tilt]');
    if (!card || event.pointerType === 'touch') return;
    const box = card.getBoundingClientRect();
    card.style.setProperty('--x', (((event.clientX - box.left) / box.width) * 2 - 1).toFixed(3));
    card.style.setProperty('--y', (((event.clientY - box.top) / box.height) * 2 - 1).toFixed(3));
  };
  const onLeave = (event) => {
    const card = event.target.closest?.('[data-tilt]');
    if (!card || card.contains(event.relatedTarget)) return;
    card.style.setProperty('--x', 0);
    card.style.setProperty('--y', 0);
  };
  // Keyboard users: scrolls a held gallery to the item that has the focus
  const onFocus = (event) => {
    const item = event.target.closest?.('[data-item]');
    const holder = item?.closest('[data-scroll="pin"]');
    if (!holder || !event.target.matches(':focus-visible')) return;
    const items = [...holder.querySelectorAll('[data-item]')];
    const box = holder.getBoundingClientRect();
    const part = items.indexOf(item) / Math.max(1, items.length - 1);
    win.scrollTo({ top: win.scrollY + box.top + part * (box.height - win.innerHeight) });
  };

  if (calm) {
    drawScenes(8000);
    return () => scenes.forEach(({ scene }) => scene.stop());
  }

  site.classList.add('motion');
  if (!replay) {
    site.classList.add('still');
    update(true);
    void site.offsetWidth; // applies the end state before transitions return
    site.classList.remove('still');
  }
  site.addEventListener('pointermove', onPointer);
  site.addEventListener('pointerout', onLeave);
  site.addEventListener('focusin', onFocus);

  let request;
  const tick = (now) => {
    // Wanders by itself until there is a pointer, for example on phones
    if (!pointer.used && followers.length) {
      pointer.toX = Math.sin(now / 2300) * 0.6;
      pointer.toY = Math.sin(now / 3100) * 0.3;
    }
    pointer.x += (pointer.toX - pointer.x) * 0.05;
    pointer.y += (pointer.toY - pointer.y) * 0.05;
    followers.forEach((el) => {
      el.style.setProperty('--x', pointer.x.toFixed(3));
      el.style.setProperty('--y', pointer.y.toFixed(3));
    });
    update(false);
    drawScenes(now);
    request = requestAnimationFrame(tick);
  };
  drawScenes(performance.now());
  request = requestAnimationFrame(tick);

  return () => {
    cancelAnimationFrame(request);
    site.removeEventListener('pointermove', onPointer);
    site.removeEventListener('pointerout', onLeave);
    site.removeEventListener('focusin', onFocus);
    scenes.forEach(({ scene }) => scene.stop());
  };
}

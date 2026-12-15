// Natural Earth 1:110m land, public domain: naturalearthdata.com.
// Sampled into latitude rows: latitude, sample count, then pairs of land intervals.
(() => {
  const coasts = [[-88.5,6,1,6],[-87.0,13,1,13],[-85.5,19,1,19],[-84.0,25,3,25],[-82.5,31,3,30],[-81.0,38,4,12,16,36],[-79.5,44,4,13,16,17,19,42],[-78.0,50,4,15,21,48],[-76.5,56,6,18,24,54],[-75.0,62,8,20,29,60],[-73.5,68,10,12,15,16,17,20,21,23,31,67],[-72.0,74,16,17,22,23,24,25,35,73],[-70.5,80,25,27,42,45,46,56,57,76],[-69.0,86,27,28,51,52,53,60,62,81],[-67.5,92,29,30,59,62,67,84],[-66.0,98,32,33,64,65,77,78,80,81],[-55.5,136,42,43],[-54.0,141,42,45],[-52.5,146,43,45],[-51.0,151,45,47],[-49.5,156,46,49,108,109],[-48.0,161,47,52],[-46.5,165,48,52,160,161],[-45.0,170,50,55,164,166],[-43.5,174,52,56,158,159,170,171],[-42.0,178,53,57,161,163,174,176],[-40.5,182,54,60,180,181],[-39.0,187,56,62,184,186],[-37.5,190,57,65,169,175],[-36.0,194,58,67,173,178,191,192],[-34.5,198,60,67,68,70,110,111,163,165,176,183],[-33.0,201,61,72,111,117,166,170,176,186],[-31.5,205,62,74,113,120,169,190],[-30.0,208,63,76,114,122,171,193],[-28.5,211,64,77,116,125,173,196],[-27.0,214,65,79,117,127,175,199],[-25.5,217,66,80,118,129,178,201],[-24.0,219,67,82,119,132,137,139,179,202],[-22.5,222,68,86,120,133,138,141,182,204],[-21.0,224,69,87,121,134,140,143,185,205,215,216],[-19.5,226,69,89,122,136,141,144,190,206],[-18.0,228,70,90,122,138,142,146,192,207,227,228],[-16.5,230,69,91,123,141,144,147,194,204,206,208,222,223],[-15.0,232,68,91,124,143,147,149,197,204,208,210],[-13.5,233,68,92,125,143,148,149,201,205,209,210],[-12.0,235,68,93,127,144,205,206],[-10.5,236,67,95,127,145,224,225],[-9.0,237,67,96,128,145,201,202,212,213,216,217],[-7.5,238,67,97,128,145,190,194,211,217],[-6.0,239,66,97,128,146,190,191,212,218,219,220],[-4.5,239,66,95,128,146,188,190,199,200,201,202,210,217,221,222],[-3.0,240,67,94,127,147,188,191,194,198,200,202,206,207,209,210,211,215,221,222],[-1.5,240,67,90,127,148,188,190,194,198,200,202,208,210],[0.0,240,67,87,127,149,187,190,193,199,200,201],[1.5,240,68,87,127,150,186,190,193,199],[3.0,240,69,87,127,152,185,187,188,189,195,199],[4.5,239,69,86,114,115,124,125,126,152,184,185,187,189,196,199],[6.0,239,69,82,83,84,113,121,123,153,187,188,197,198],[7.5,238,66,67,68,81,111,152,172,174,185,186,200,201,202,203],[9.0,237,64,65,66,68,69,79,110,152,169,171,184,185,188,189,196,197],[10.5,236,62,64,69,75,76,79,109,147,148,152,168,171,183,184,187,189,198,201],[12.0,235,61,63,71,72,107,146,167,170,182,183,185,189,199,200],[13.5,233,59,63,106,144,145,147,165,169,181,188,196,197],[15.0,232,57,63,105,143,144,149,164,168,179,187,194,195],[16.5,230,52,59,105,140,143,149,162,168,176,177,178,184,192,194],[18.0,228,50,59,65,66,72,73,104,139,141,150,161,167,174,182,191,192],[19.5,226,47,53,57,59,68,70,103,137,139,150,159,167,172,180,182,183],[21.0,224,47,52,56,58,64,65,102,136,137,149,156,157,158,167,170,179],[22.5,222,46,51,61,63,101,134,136,148,154,167,168,182],[24.0,219,45,51,100,132,133,145,151,182,183,184],[25.5,217,41,42,43,50,60,61,100,130,131,139,142,143,145,181],[27.0,214,40,41,42,50,59,60,99,128,129,137,139,179],[28.5,211,39,50,58,59,99,134,136,177],[30.0,208,39,53,55,58,99,133,134,175],[31.5,205,37,57,97,112,114,118,120,121,123,172,177,178],[33.0,201,36,57,96,108,121,168,173,175],[34.5,198,33,57,96,105,119,165,169,170,172,173,174,175],[36.0,194,32,57,94,95,98,103,117,162,166,167,171,173],[37.5,190,31,56,91,95,102,104,107,108,110,122,124,158,159,160,162,164,169,170],[39.0,187,30,55,89,94,102,103,105,106,108,120,122,155,159,160,167,168],[40.5,182,29,54,87,92,99,104,106,117,118,152,153,157,162,163],[42.0,178,28,55,85,91,95,97,99,103,106,107,110,113,115,154],[43.5,174,27,54,83,85,87,91,92,94,95,101,107,110,112,153,156,158],[45.0,170,27,54,55,56,85,91,93,99,101,102,103,108,110,150,152,153],[46.5,165,26,53,82,97,98,99,100,106,107,146],[48.0,161,25,52,55,57,79,143],[49.5,156,25,49,53,54,78,139,140,141],[51.0,151,23,51,52,53,74,76,77,135],[52.5,146,21,40,42,51,70,71,72,74,75,132,137,138],[54.0,141,20,39,40,49,67,69,70,71,74,76,77,126,132,134],[55.5,136,7,8,19,36,39,46,67,68,73,74,77,120,127,130],[57.0,131,8,9,18,33,38,44,64,65,69,72,74,117,123,125],[58.5,125,8,10,15,31,36,39,40,41,61,62,65,66,67,69,71,112,118,119],[60.0,120,6,11,13,29,35,37,62,67,68,69,70,112,114,116],[61.5,115,5,28,33,35,42,44,60,63,65,108,109,113],[63.0,109,5,28,33,35,40,42,57,109],[64.5,103,2,3,6,29,30,33,37,40,46,48,55,58,59,62,63,103],[66.0,98,1,3,4,26,29,31,32,33,35,40,43,46,53,59,61,98],[67.5,92,1,2,5,26,28,30,33,38,50,57,59,65,66,92],[69.0,86,4,15,16,19,20,22,23,24,25,27,31,37,48,52,58,59,60,86],[70.5,80,5,7,15,18,19,20,21,25,28,35,46,47,55,76],[72.0,74,12,16,17,18,19,22,26,33,48,49,53,64,66,68],[73.5,68,11,13,14,17,19,20,24,31,50,57,58,59,61,62],[75.0,62,12,13,14,15,16,18,21,28,41,42,46,51,55,56],[76.5,56,11,12,15,16,18,25,44,46],[78.0,50,11,12,14,23,27,29],[79.5,44,11,13,14,20,24,26,34,35],[81.0,38,10,12,13,18,29,30],[82.5,31,9,11,12,14]];
  const get = id => document.getElementById(id);
  const canvas = get('earth');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const atlas = get('route');
  const from = get('port');
  const to = get('landing');
  const form = get('requestForm');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const pi = Math.PI;
  const rad = pi / 180;
  const unit = (lat, lon) => [
    Math.cos(lat * rad) * Math.sin(lon * rad),
    Math.sin(lat * rad),
    Math.cos(lat * rad) * Math.cos(lon * rad)
  ];
  const land = [];
  for (const [lat, count, ...runs] of coasts) {
    for (let i = 0; i < runs.length; i += 2) {
      for (let x = runs[i]; x < runs[i + 1]; x++) land.push(unit(lat, x * 360 / count - 180));
    }
  }
  const lines = [];
  for (let lat = -75; lat <= 75; lat += 15) {
    lines.push(Array.from({length: 181}, (_, i) => unit(lat, i * 2 - 180)));
  }
  for (let lon = 0; lon < 360; lon += 15) {
    lines.push(Array.from({length: 91}, (_, i) => unit(i * 2 - 90, lon)));
  }
  const port = select => {
    const option = select.selectedOptions[0];
    return { point: unit(...option.dataset.ll.split(' ').map(Number)), name: option.text.split(',')[0] };
  };
  const photos = new Map(Array.from(document.querySelectorAll('.destination-tile'),
    tile => [tile.dataset.destination, tile.querySelector('img').getAttribute('src')]));
  const plane = new Path2D('M17 0 Q16 -2 12 -2 L4 -2 L-5 -14 L-8 -14 L-4 -2 L-11 -1.5 L-15 -6 L-17 -6 L-15 0 L-17 6 L-15 6 L-11 1.5 L-4 2 L-8 14 L-5 14 L4 2 L12 2 Q16 2 17 0 Z');
  let width, height, radius, cx, cy, start, end, frame;
  let bearing = {lon: 0, lat: .33};
  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    radius = Math.min(width * .473, height * .47);
    cx = width * .50;
    cy = height / 2;
  }
  function draw(t) {
    const sl = Math.sin(bearing.lon), cl = Math.cos(bearing.lon);
    const sa = Math.sin(bearing.lat), ca = Math.cos(bearing.lat);
    const project = ([x, y, z]) => {
      const horizontal = z * cl + x * sl;
      return [cx + radius * (x * cl - z * sl), cy - radius * (y * ca - horizontal * sa), horizontal * ca + y * sa];
    };
    ctx.clearRect(0, 0, width, height);
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, pi * 2);
    const sea = ctx.createRadialGradient(cx - radius * .4, cy - radius * .55, radius * .1, cx, cy, radius);
    sea.addColorStop(0, '#325b56');
    sea.addColorStop(.8, '#102c2b');
    sea.addColorStop(1, '#091e1d');
    ctx.fillStyle = sea;
    ctx.fill();
    ctx.clip();
    ctx.strokeStyle = '#cdf6dd30';
    ctx.lineWidth = .75;
    ctx.beginPath();
    for (const line of lines) {
      let penDown = false;
      for (const point of line) {
        const [x,y,z] = project(point);
        if (z > 0) {
          if (!penDown) ctx.moveTo(x,y);
          else ctx.lineTo(x,y);
        }
        penDown = z > 0;
      }
    }
    ctx.stroke();
    ctx.fillStyle = '#90c8b3';
    ctx.beginPath();
    for (const dot of land) {
      const [x,y,z] = project(dot);
      if (z < .04) continue;
      const r = Math.max(.4, radius * .0086) * (.28 + .72 * z);
      ctx.moveTo(x+r, y);
      ctx.arc(x, y, r, 0, pi * 2);
    }
    ctx.fill();
    ctx.restore();

    const [x,y] = project(start.point);
    const [ex,ey] = project(end.point);
    const dx = ex-x, dy = ey-y;
    const controlX = x + dx / 2 + dy * .40;
    const controlY = y + dy / 2 - dx * .40;
    const sx = x + (controlX - x) * t;
    const sy = y + (controlY - y) * t;
    const vx = controlX + (ex - controlX) * t - sx;
    const vy = controlY + (ey - controlY) * t - sy;
    const px = sx + vx * t, py = sy + vy * t;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x,y);
    ctx.quadraticCurveTo(sx,sy,px,py);
    ctx.lineWidth = radius > 220 ? 5 : 4;
    ctx.strokeStyle = '#132d2c';
    ctx.stroke();
    ctx.strokeStyle = '#d9f6cc';
    ctx.lineWidth = radius > 220 ? 2.5 : 2;
    ctx.stroke();
    if (t > .01 && t < 1) {
      ctx.save();
      ctx.translate(px,py);
      ctx.rotate(Math.atan2(vy,vx));
      const scale = Math.min(1, radius / 200) * Math.min(1, (1-t) * 8, t * 9);
      ctx.scale(scale,scale);
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#102c2b';
      ctx.stroke(plane);
      ctx.fillStyle = '#faffec';
      ctx.fill(plane);
      ctx.restore();
    }
    function marker(mx,my,label,offset) {
      const small = radius < 200;
      ctx.beginPath();
      ctx.arc(mx,my,small ? 5 : 6,0,2*pi);
      ctx.strokeStyle = '#102c2b';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = '#e0ffce';
      ctx.fill();
      ctx.font = 'bold ' + (small ? 12 : 14) + 'px Arial, sans-serif';
      ctx.textBaseline = 'middle';
      ctx.textAlign = 'center';
      const w = Math.ceil(ctx.measureText(label).width) + 18;
      const h = small ? 23 : 29;
      const l = Math.round(Math.max(w/2+2,Math.min(width-w/2-2,mx)));
      const top = Math.round(my + offset * (h/2 + 11));
      ctx.fillStyle = '#e0ffce';
      ctx.fillRect(l - w/2, top - h/2, w, h);
      ctx.fillStyle = '#102c2b';
      ctx.fillText(label, l, top+1);
    }
    marker(x,y,start.name,-1);
    marker(ex,ey,end.name,1);
  }

  function choose(animate) {
    cancelAnimationFrame(frame);
    start = port(from);
    end = port(to);
    const a = start.point, b = end.point;
    const angle = Math.acos(Math.max(-1,Math.min(1,a[0]*b[0]+a[1]*b[1]+a[2]*b[2])));
    const km = Math.round(6371 * angle / 10) * 10;
    get('tripDistance').value = km.toLocaleString('ru-RU') + ' км';
    const target = {
      lon: Math.atan2(a[0]+b[0], a[2]+b[2]),
      lat: Math.atan2(a[1]+b[1], Math.hypot(a[0]+b[0],a[2]+b[2]))
    };
    const photo = get('postcard');
    if (photo.getAttribute('src') !== photos.get(to.value)) {
      photo.src = photos.get(to.value);
      if (!reduced.matches && animate && photo.animate) {
        photo.getAnimations().forEach(a => a.cancel());
        photo.animate([{clipPath:'inset(100% 0 0)'},{clipPath:'inset(0)'}],{duration:420,easing:'cubic-bezier(.22,1,.36,1)'});
      }
    }
    if (!animate || reduced.matches) {
      bearing = target;
      draw(1);
      return;
    }
    const origin = bearing;
    const began = performance.now();
    function fly(now) {
      const t = Math.max(0,Math.min(1, (now - began) / 1350));
      const p = 1 - (1 - Math.min(1,t * 1.5)) ** 3;
      bearing = {lon: origin.lon + (target.lon-origin.lon)*p, lat: origin.lat + (target.lat-origin.lat)*p};
      draw(t * t * (3 - 2*t));
      if (t < 1 && !reduced.matches) frame = requestAnimationFrame(fly);
      else { bearing = target; draw(1); }
    }
    frame = requestAnimationFrame(fly);
  }
  atlas.hidden = false;
  get('intro').hidden = true;
  get('routeStart').href = '#route';
  get('routeStart').textContent = 'Проложить маршрут';
  document.querySelectorAll('.route-link').forEach(el => {el.hidden = false;});
  resize();
  choose(false);
  let entered = false;
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      if (!entries[0].isIntersecting || entered) return;
      entered = true;
      observer.disconnect();
      bearing = {lon:bearing.lon - .45, lat:bearing.lat-.14};
      choose(true);
    }, {threshold:.38});
    observer.observe(canvas);
  }
  const redraw = () => { resize(); draw(1); };
  if ('ResizeObserver' in window) new ResizeObserver(redraw).observe(canvas);
  else window.addEventListener('resize',redraw);
  for (const select of [from, to]) {
    select.addEventListener('change', () => { entered = true; choose(true); });
  }
  get('destinationSelect').addEventListener('change', () => {
    get('resortField').hidden = true;
    form.elements.resort.value = '';
    get('formResult').hidden = true;
  });
  get('routeApply').addEventListener('click', () => {
    get('destinationSelect').value = to.value;
    form.elements.departure.value = from.value;
    get('resortField').hidden = false;
    form.elements.resort.value = end.name;
    get('formResult').hidden = true;
    form.elements.dates.focus({preventScroll:true});
  });
})();

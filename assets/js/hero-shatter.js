/* PIXELINT — "Screen shatter" home hero
   1. Intro (first visit only): night scene, the ninja leaps, five cuts, the screen falls away.
   2. Hero layer (always): the ninja stands on the headline, shards float, clicks slash the page.
   Needs assets/css/hero-shatter.css and the small inline script in <head>.
   Add ?intro=1 to the address to replay the intro. */
(function () {
  'use strict';
  const root = document.documentElement, hero = document.querySelector('.hero'), h1 = hero && hero.querySelector('h1');
  const words = h1 ? h1.querySelectorAll('.line > span') : [];
  if (words.length < 2 || !window.Path2D) { root.classList.remove('shatter'); return; }

  const INK = '#0B0C14', GOLD = '#E8B04B', STORE = 'pixelint-intro';
  // The official logo file, split into its two halves. Do not redraw.
  const NINJA = new Path2D('M211.50 57.64 L210.12 56.50 L188.17 17.50 L179.23 1.50 L179.50 0.39 L220.20 18.50 L219.77 22.50 L211.50 57.64Z M127.50 45.61 L90.50 23.70 L90.50 23.00 L91.50 22.50 L98.50 22.00 L101.50 23.23 L129.20 42.50 L130.12 43.50 L127.50 45.61Z M178.50 99.50 L169.50 100.17 L168.23 99.50 L191.04 82.50 L185.83 75.50 L184.50 74.77 L158.50 99.39 L117.50 100.05 L117.07 99.50 L137.50 69.23 L156.50 71.61 L158.83 69.50 L175.80 48.50 L160.50 53.30 L133.50 40.93 L132.83 40.50 L133.50 39.64 L180.50 24.93 L181.50 25.12 L187.50 29.23 L191.50 32.50 L191.83 63.50 L192.30 65.50 L214.50 67.50 L217.50 67.88 L218.17 68.50 L196.50 97.93 L178.50 99.50Z M144.50 56.61 L135.50 51.70 L134.30 50.50 L134.61 49.50 L137.50 47.17 L147.50 52.17 L148.96 53.50 L144.50 56.61Z M156.50 62.00 L155.50 62.07 L150.50 59.30 L149.88 58.50 L151.50 56.17 L157.00 59.50 L157.00 61.50 L156.50 62.00Z M106.50 89.77 L105.50 90.23 L104.77 89.50 L105.17 88.50 L113.94 74.50 L114.50 74.12 L125.20 76.50 L124.50 77.61 L106.50 89.77Z M104.50 90.92 L104.08 90.50 L104.50 89.87 L105.13 90.50 L104.50 90.92Z');
  const PI = new Path2D('M259.50 381.33 L257.30 378.50 L247.17 358.50 L238.26 337.50 L228.13 308.50 L220.23 280.50 L213.37 248.50 L208.28 214.50 L205.20 180.50 L204.50 155.50 L203.50 154.83 L114.50 154.83 L106.50 154.83 L105.50 155.50 L104.82 178.50 L103.77 193.50 L99.77 229.50 L93.88 262.50 L85.75 295.50 L76.92 323.50 L69.74 342.50 L59.92 364.50 L52.68 378.50 L50.50 381.33 L15.07 336.50 L23.83 317.50 L32.87 293.50 L38.87 273.50 L44.77 249.50 L49.79 222.50 L52.72 199.50 L54.83 168.50 L55.00 155.50 L54.50 154.83 L5.17 154.50 L5.00 105.50 L5.50 104.00 L303.50 104.00 L304.00 105.50 L304.00 152.50 L303.61 154.50 L256.50 154.83 L255.17 155.50 L256.03 182.50 L257.20 197.50 L260.34 222.50 L265.12 248.50 L270.17 269.50 L278.32 296.50 L286.28 317.50 L294.92 336.50 L259.50 381.33Z');

  const cl = v => Math.min(1, Math.max(0, v)), seg = (t, a, b) => cl((t - a) / (b - a)), out = v => 1 - (1 - v) ** 3, inn = v => v ** 3;
  const io = v => v < .5 ? 4 * v ** 3 : 1 - ((-2 * v + 2) ** 3) / 2, mix = (a, b, p) => a + (b - a) * p;
  const rnd = i => { const x = Math.sin(i * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
  // Keep canvases sharp without letting very large screens slow down
  const ratio = (w, h) => Math.min(2, window.devicePixelRatio || 1, Math.sqrt(5e6 / (w * h)));

  let W, H, D;   // size of the intro screen

  // Intro beats, in seconds
  const B = { drop: [.55, .85], coil: [1.35, 1.6], leap: [1.6, 2.08], slash: 2.12, fall: 3.05, land: 4.05, end: 5 };
  // Where each blade crosses the screen: share of width, share of height, angle
  const CUTS = [[.5, .5, -.5], [.42, .55, .42], [.62, .4, -1.25], [.3, .5, 1.2], [.55, .72, -.1]];

  function nin(c,x,y,k,rot,fill,sx=1,sy=1){c.save();c.translate(x,y);c.rotate(rot);c.scale(k*sx,k*sy);c.translate(-160,-102);c.fillStyle=fill;c.fill(NINJA,'evenodd');c.restore()}

  function night(c,t,ghost){
   const push=1+io(seg(t,0,2.4))*.1, M=Math.min(W*.42,H*.4), cx=W/2, base=H*.84, mr=io(seg(t,-.6,1.3)), my=mix(H*.95,H*.44,mr);
   const sky=c.createLinearGradient(0,0,0,H);sky.addColorStop(0,'#080910');sky.addColorStop(.75,'#1b1d33');sky.addColorStop(1,'#2a2738');c.fillStyle=sky;c.fillRect(0,0,W,H);
   for(let i=0;i<90;i++){c.globalAlpha=.25+.6*Math.abs(Math.sin(t*1.5+i));c.fillStyle=i%4?'#fff':GOLD;const z=1+rnd(i)*2;c.fillRect(rnd(i+50)*W,rnd(i+150)*H*.7,z,z)}c.globalAlpha=1;
   c.save();c.translate(cx,H*.5);c.scale(push,push);c.translate(-cx,-H*.5);
   // moon
   for(let i=5;i>0;i--){c.globalAlpha=.055;c.fillStyle=GOLD;c.beginPath();c.arc(cx,my,M*(1+i*.13),0,7);c.fill()}c.globalAlpha=1;
   const mg=c.createLinearGradient(0,my-M,0,my+M);mg.addColorStop(0,'#FBDD9A');mg.addColorStop(.5,GOLD);mg.addColorStop(1,'#B97A17');c.fillStyle=mg;c.beginPath();c.arc(cx,my,M,0,7);c.fill();
   c.save();c.clip();const u=M/15;for(let i=0;i<70;i++){c.globalAlpha=.1+.12*rnd(i+7);c.fillStyle=i%3?'#A86A10':'#FFF0C8';const q=Math.floor((rnd(i+300)-.5)*30)*u,w=Math.floor((rnd(i+400)-.5)*30)*u;c.fillRect(cx+q,my+w,u*(1+Math.floor(rnd(i)*4)),u*(1+Math.floor(rnd(i+3)*2)))}c.restore();c.globalAlpha=1;
   // far hills, then the hill with the gate
   const hill=(y,a,f,col,s)=>{c.fillStyle=col;c.beginPath();c.moveTo(-W*.1,H*1.2);for(let x=-W*.1;x<=W*1.1;x+=W/60)c.lineTo(x,y+Math.sin(x/W*f+s)*a+Math.sin(x/W*f*2.3+s*2)*a*.4);c.lineTo(W*1.1,H*1.2);c.fill()};
   hill(H*.76,H*.05,9,'#23233a',1);
   const mist=(y,a,s)=>{const m=c.createLinearGradient(0,y-H*.09,0,y+H*.09);m.addColorStop(0,'rgba(232,190,120,0)');m.addColorStop(.5,`rgba(232,190,120,${a})`);m.addColorStop(1,'rgba(232,190,120,0)');c.fillStyle=m;c.fillRect(-W*.1,y-H*.09+Math.sin(t+s)*6,W*1.2,H*.18)};
   mist(H*.76,.3,0);
   const k=M*1.42/382, gx=cx-155*k, gy=base-382*k;
   c.fillStyle='#05060b';c.save();c.translate(gx,gy);c.scale(k,k);c.fill(PI,'evenodd');c.restore();
   c.beginPath();c.moveTo(-W*.1,H*1.2);c.lineTo(-W*.1,H*.93);c.quadraticCurveTo(cx-M*1.3,H*.92,cx-M*.7,base-3);c.lineTo(cx+M*.7,base-3);c.quadraticCurveTo(cx+M*1.3,H*.92,W*1.1,H*.95);c.lineTo(W*1.1,H*1.2);c.fill();
   mist(H*.93,.16,2);
   // ninja on the gate
   const nx=gx+160*k, ny=gy+102*k, dp=seg(t,...B.drop);
   if(!ghost&&dp>0&&t<B.leap[0]){
    if(dp<1)for(let i=6;i>=0;i--){const p=inn(Math.max(0,dp-i*.07));c.globalAlpha=i?.1:1;nin(c,mix(nx-M*1.1,nx,p),mix(-H*.1,ny,p),k,-.3*(1-p),'#05060b')}
    else{const q=Math.sin(seg(t,.85,1.15)*3.14)*.2+out(seg(t,...B.coil))*.22;nin(c,nx,ny,k,-out(seg(t,...B.coil))*.1,'#05060b',1+q*.5,1-q)}
    c.globalAlpha=1;
    const p=seg(t,.85,1.4);if(p>0&&p<1)for(let i=0;i<14;i++){const z=(1-p)*u*.7;c.fillStyle='#05060b';c.fillRect(nx+(i%2?1:-1)*(40*k+out(p)*M*.5*rnd(i)),ny-Math.sin(p*3.1)*M*.2*rnd(i+4)-z,z,z)}
   }
   c.restore();
   // bamboo close to the camera
   c.fillStyle='#030408';
   for(const[x,w,l]of[[.03,.02,-.03],[.105,.012,.02],[.9,.013,-.015],[.965,.022,.03]]){
    const X=W*x+(x<.5?-1:1)*(push-1)*W*.5, bw=Math.max(9,W*w);c.save();c.translate(X,H);c.rotate(l+Math.sin(t*1.2+x*9)*.008);
    for(let j=0;j<7;j++)c.fillRect(-bw/2,-H*(.17*(j+1))+3,bw,H*.17-5);
    for(let j=1;j<6;j++)for(const d of[-1,1]){if(rnd(j*7+x*100+d)<.35)continue;c.save();c.translate(d*bw/2,-H*.17*j);c.rotate(d*(.5+rnd(j+x*10)*.7));c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(d*bw*2.4,-bw*1.1,d*bw*5.4,0);c.quadraticCurveTo(d*bw*2.4,bw*.5,0,0);c.fill();c.restore()}
    c.restore();
   }
   // gold pixels drifting down
   for(let i=0;i<46;i++){const z=2+rnd(i)*6,y=((rnd(i+20)+t*(.05+rnd(i+30)*.12))%1.1)*H;c.globalAlpha=.35+.6*rnd(i+9);c.fillStyle=GOLD;c.fillRect(rnd(i+60)*W+Math.sin(t*1.4+i)*18,y,z,z)}c.globalAlpha=1;
  }

  // slice the screen into pieces along every cut
  function pieces(){
   let ps=[{p:[[0,0],[W,0],[W,H],[0,H]],s:[]}];
   for(const[x,y,a]of CUTS){const nx=-Math.sin(a),ny=Math.cos(a),f=q=>(q[0]-x*W)*nx+(q[1]-y*H)*ny,o=[];
    for(const P of ps)for(const sg of[1,-1]){const r=[];P.p.forEach((q,i)=>{const n=P.p[(i+1)%P.p.length],d=f(q)*sg,e=f(n)*sg;if(d>=0)r.push(q);if(d*e<0){const z=d/(d-e);r.push([mix(q[0],n[0],z),mix(q[1],n[1],z)])}});if(r.length>2)o.push({p:r,s:[...P.s,sg]})}
    ps=o}
   for(const P of ps){P.c=[0,1].map(i=>P.p.reduce((s,q)=>s+q[i],0)/P.p.length)}
   return ps;
  }

  function blade(c,x,y,a,p0,p1,len,w,cols=['#E8B04B','#fff']){const s=mix(-len,len,p0),e=mix(-len,len,p1),m=(s+e)/2;c.save();c.translate(x,y);c.rotate(a);cols.forEach((f,i)=>{const z=w*(i?1:2.4);c.fillStyle=f;c.beginPath();c.moveTo(s,0);c.quadraticCurveTo(m,-z,e,0);c.quadraticCurveTo(m,z,s,0);c.fill()});c.restore()}

  /* ---------- 1. Intro ---------- */
  function intro() {
    window.PIXELINT_INTRO = true;
    try { localStorage.setItem(STORE, '1'); } catch (e) {}
    const cv = document.createElement('canvas'), g = cv.getContext('2d'), still = document.createElement('canvas'), sg = still.getContext('2d');
    cv.className = 'shatter-screen';
    cv.setAttribute('aria-hidden', 'true');
    document.body.appendChild(cv);
    let T = 0, last = 0, P = [], key = '', frozen = false, landed = false, dpr = 1;

    function size() {
      const id = innerWidth + 'x' + innerHeight;
      if (id === key) return;
      key = id; W = innerWidth; H = innerHeight; D = Math.hypot(W, H); dpr = ratio(W, H);
      for (const c of [cv, still]) { c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); }
      P = pieces(); frozen = false;
    }

    function draw() {
      size();
      g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
      if (T < B.slash) {
        night(g, T);
        const lp = seg(T, ...B.leap);
        if (lp > 0) {
          const p = lp ** 2.6, M = Math.min(W * .42, H * .4), k = M * 1.42 / 382, z = k * (1 + p * 17);
          const x = mix(W / 2 + 5 * k, W * .5, lp), y = mix(H * .84 - 280 * k * 1.08, H * .5, lp) - Math.sin(lp * 3.14) * H * .1;
          g.fillStyle = `rgba(5,6,11,${seg(lp, .78, .97)})`; g.fillRect(0, 0, W, H);
          nin(g, x, y + p * 55 * z, z, lp * .3, '#05060b');
        }
        return;
      }
      // The finished night picture is frozen once, then cut up
      if (!frozen) { sg.setTransform(dpr, 0, 0, dpr, 0, 0); night(sg, 2.4, true); frozen = true; }
      const f = Math.max(0, T - B.fall);
      P.forEach((q, i) => {
        let dx = 0, dy = 0;
        const creep = 1 + seg(T, 2.7, B.fall) * 1.2;
        CUTS.forEach(([, , a], j) => {
          const s = q.s[j] * out(seg(T, B.slash + j * .11, B.slash + j * .11 + .14));
          dx += s * (Math.cos(a) * D * .006 - Math.sin(a) * D * .0022 * creep);
          dy += s * (Math.sin(a) * D * .006 + Math.cos(a) * D * .0022 * creep);
        });
        const r = rnd(i + 3), dl = Math.max(0, f - r * .22);
        dx += (q.c[0] - W / 2) * 1.5 * dl;
        dy += ((q.c[1] - H / 2) * .9 - H * .35) * dl + H * 2.6 * dl * dl;
        if (q.c[1] + dy > H * 2.2) return;
        const z = 1 + dl * (.3 + r * 1.1), flip = Math.cos(dl * (1.5 + rnd(i + 12) * 3.5));
        g.save(); g.translate(q.c[0] + dx, q.c[1] + dy); g.rotate((rnd(i + 8) - .5) * 3.4 * dl); g.scale(z * flip, z); g.translate(-q.c[0], -q.c[1]);
        g.beginPath(); q.p.forEach((v, j) => j ? g.lineTo(...v) : g.moveTo(...v)); g.closePath();
        g.save(); g.clip();
        if (flip > 0) g.drawImage(still, 0, 0, W, H); else { g.fillStyle = '#1b1d33'; g.fillRect(0, 0, W, H); }
        if (dl > 0) { g.fillStyle = `rgba(255,226,160,${.32 * Math.abs(Math.sin(dl * 5 + r * 6))})`; g.fillRect(0, 0, W, H); }
        g.restore();
        if (T > B.slash + .1) { g.strokeStyle = GOLD; g.lineWidth = dl ? 2 : 1; g.stroke(); }
        g.restore();
      });
      CUTS.forEach(([x, y, a], j) => {
        const b = B.slash + j * .11, p1 = out(seg(T, b - .02, b + .09)), p0 = io(seg(T, b + .07, b + .3));
        if (p1 > 0 && p0 < 1) blade(g, x * W, y * H, a, p0, p1, D * .75, D * .007);
      });
      const f1 = .9 * (1 - seg(T, B.slash, B.slash + .13)), fl = seg(T, B.fall - .03, B.fall + .35), f2 = fl > 0 ? .4 * (1 - fl) ** 2 : 0;
      if (f1 + f2 > 0) { g.fillStyle = `rgba(255,243,214,${Math.max(f1, f2)})`; g.fillRect(0, 0, W, H); }
      if (f > 0) for (let i = 0; i < 150; i++) {   // splinters
        const a = rnd(i) * 6.28, v = D * (.15 + rnd(i + 70) * .8), z = 2 + rnd(i + 5) * 9;
        const x = W * (.3 + rnd(i + 31) * .4) + Math.cos(a) * v * f, y = H * (.3 + rnd(i + 41) * .4) + Math.sin(a) * v * f + H * 1.1 * f * f;
        g.save(); g.translate(x, y); g.rotate(f * 9 * rnd(i + 2)); g.fillStyle = i % 3 ? GOLD : INK; g.fillRect(-z / 2, -z / 2, z, z * Math.abs(Math.cos(f * 8 + i))); g.restore();
      }
    }

    // Any click, key, scroll or swipe skips straight to the shatter
    const skip = () => { if (T < B.fall) T = B.fall; }, events = ['pointerdown', 'keydown', 'wheel', 'touchmove'];
    events.forEach(e => addEventListener(e, skip, { passive: true }));
    function finish() { events.forEach(e => removeEventListener(e, skip)); cv.remove(); h1.style.transform = ''; land(); }
    function land() { if (landed) return; landed = true; root.classList.add('shatter-done'); root.classList.remove('shatter', 'shatter-live'); }

    function tick(now) {
      if (last) T += Math.min(.05, (now - last) / 1000);
      last = now;
      if (T >= B.end) { finish(); return; }
      try { draw(); } catch (e) { finish(); layer(0); return; }
      if (!landed) root.classList.add('shatter-live');
      h1.style.transform = `scale(${mix(.9, 1, out(seg(T, B.fall + .1, B.land)))})`;
      if (T >= B.land - .25 && !layerOn) layer(0);
      if (T > B.fall + .5) cv.style.pointerEvents = 'none';   // until then a tap must not reach hidden links
      if (T >= B.land) land();
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  /* ---------- 2. Hero layer ---------- */
  let layerOn = false;
  function layer(wait) {
    if (layerOn) return;
    layerOn = true;
    const still = !root.classList.contains('motion');
    const cv = document.createElement('canvas'), g = cv.getContext('2d');
    cv.className = 'shatter-layer';
    cv.setAttribute('aria-hidden', 'true');
    hero.appendChild(cv);
    const LAND = .25, HOP = 2.2, EVERY = 2.6;           // first landing, first hop, seconds per stop
    let t = still ? 2 : -wait, last = 0, mouse = null, mx = 0, my = 0, cuts = [], visible = true, running = false;

    function draw() {
      const box = hero.getBoundingClientRect(), w = box.width, h = box.height, dpr = ratio(w, h), d = Math.hypot(w, Math.min(h, innerHeight));
      const cw = Math.round(w * dpr), ch = Math.round(h * dpr);
      if (cv.width !== cw || cv.height !== ch) { cv.width = cw; cv.height = ch; }
      g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h);
      if (t < 0) return;

      // floating shards
      const al = out(seg(t, 0, .8));
      mx += ((mouse ? mouse.x / w - .5 : 0) - mx) * .08; my += ((mouse ? mouse.y / h - .5 : 0) - my) * .08;
      const spots = w < 700 ? [[.08, .07], [.9, .06], [.93, .93], [.07, .9]]
        : [[.06, .2], [.12, .58], [.05, .84], [.2, .1], [.16, .36], [.8, .1], [.93, .26], [.87, .52], [.95, .72], [.84, .86], [.8, .34], [.2, .88]];
      spots.forEach(([x, y], i) => {
        const near = .4 + rnd(i + 90), z = d * (.012 + .026 * rnd(i + 91)) * al;
        g.save(); g.translate(x * w - mx * 70 * near, y * h - my * 50 * near + Math.sin(t * .8 + i * 2) * 9);
        g.rotate(t * (.15 + .3 * rnd(i + 92)) * (i % 2 ? 1 : -1) + i); g.scale(.35 + .65 * Math.abs(Math.cos(t * .6 + i)), 1);
        g.fillStyle = i % 3 === 1 ? GOLD : INK; g.beginPath(); g.moveTo(-z, -z * .5); g.lineTo(z * .9, -z * .9 * rnd(i + 93)); g.lineTo(z * .3, z * 1.1); g.fill(); g.restore();
      });

      // the ninja lands on the headline, then blinks from spot to spot
      const stops = [[0, .5], [1, .93], [0, .1], [1, .06], [0, .92]].map(([i, f]) => {
        const r = words[i].getBoundingClientRect(), fs = parseFloat(getComputedStyle(words[i]).fontSize);
        return [r.left - box.left + r.width * f, r.top - box.top + (r.height - fs * .72) / 2 + fs * .01, fs];
      });
      const hop = still ? 0 : Math.max(0, t - HOP), n = Math.floor(hop / EVERY) % stops.length, u = hop % EVERY, hopping = hop > 0;
      const at = stops[n], k = at[2] * .0078, fall = inn(seg(t, 0, LAND)), sq = Math.sin(seg(t, LAND, LAND + .3) * 3.14) * .25;
      const van = hopping ? seg(u, EVERY - .18, EVERY) : 0, app = hop >= EVERY ? seg(u, 0, .14) : 1, y = at[1] - (1 - fall) * innerHeight * .7;
      if (fall < 1) for (let i = 5; i; i--) { g.globalAlpha = .13; nin(g, at[0], y - i * innerHeight * .035, k, 0, GOLD); }
      g.globalAlpha = 1;
      nin(g, at[0], y, k, 0, INK, (1 + sq * .5) * (1 - van) * app, (1 - sq + Math.sin(t * 2.6) * .014) * (1 + van * .5));
      const puff = (p, x, py, sd) => {
        if (p > 0 && p < 1) for (let i = 0; i < 22; i++) {
          const a = rnd(i + sd) * 6.28, v = out(p) * k * 95 * (.4 + rnd(i + sd + 3)), z = (1 - p) * k * 17 * (.4 + rnd(i));
          g.fillStyle = i % 3 ? GOLD : INK; g.fillRect(x + Math.cos(a) * v, py + Math.sin(a) * v * .8, z, z);
        }
      };
      puff(seg(t, LAND, LAND + .5), at[0], at[1] - 15 * k, 1);
      if (hopping) { puff(van * .4, at[0], at[1] - 45 * k, n); if (hop >= EVERY) puff(.3 + seg(u, 0, .45) * .7, at[0], at[1] - 45 * k, n + 9); }

      // cuts made by the visitor
      cuts = cuts.filter(c => t - c.t < 1.1);
      for (const c of cuts) {
        const e = t - c.t;
        blade(g, c.x, c.y, c.a, io(seg(e, .12, .45)), out(seg(e, 0, .13)), d * .5, d * .006, [INK, GOLD]);
        for (let i = 0; i < 36; i++) {
          const a = (rnd(i + c.s) - .5) * d * .7, b = (rnd(i + c.s + 9) - .5) * 260 * out(e / 1.1), z = (1 - e / 1.1) * 11 * rnd(i + c.s + 4);
          g.fillStyle = i % 3 ? GOLD : INK; g.fillRect(c.x + Math.cos(c.a) * a - Math.sin(c.a) * b, c.y + Math.sin(c.a) * a + Math.cos(c.a) * b + e * e * 180, z, z);
        }
      }
    }

    if (still) {
      draw(); addEventListener('resize', draw);
      if (document.fonts) document.fonts.ready.then(draw);
      return;
    }
    function tick(now) {
      if (!visible) { running = false; last = 0; return; }   // no work while the hero is off screen
      if (last) t += Math.min(.05, (now - last) / 1000);
      last = now; draw(); requestAnimationFrame(tick);
    }
    const start = () => { if (!running) { running = true; requestAnimationFrame(tick); } };
    if ('IntersectionObserver' in window) new IntersectionObserver(e => { visible = e[e.length - 1].isIntersecting; if (visible) start(); }).observe(hero);
    start();
    const at = e => { const r = hero.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
    hero.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') mouse = at(e); }, { passive: true });
    hero.addEventListener('pointerleave', () => { mouse = null; });
    hero.addEventListener('click', e => {
      if (t > LAND && !e.target.closest('a, button')) cuts.push({ ...at(e), a: Math.random() * 2.4 - 1.2, t, s: Math.random() * 999 });
    });
  }

  if (root.classList.contains('shatter')) intro();
  else layer(1.25);   // repeat visits: wait for the headline to rise, then drop in
})();

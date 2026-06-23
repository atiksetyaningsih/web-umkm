(function(){
  const logoSrc = 'images/logo_usus.jpg';
  const img = new Image();
  img.src = logoSrc;
  img.crossOrigin = 'anonymous';
  img.onload = () => {
    try {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      const w = img.naturalWidth || img.width;
      const h = img.naturalHeight || img.height;
      canvas.width = w; canvas.height = h;
      ctx.drawImage(img, 0, 0, w, h);
      const data = ctx.getImageData(0,0,w,h).data;
      // Sample every Nth pixel for speed
      const step = Math.max(4, Math.floor((w*h)/20000));
      const buckets = new Map();
      for(let i=0;i<data.length;i+=4*step){
        const r = data[i], g = data[i+1], b = data[i+2], a = data[i+3];
        if(a < 128) continue; // skip transparent
        // skip near-white/near-black to avoid background
        const lum = 0.2126*r + 0.7152*g + 0.0722*b;
        if(lum < 15 || lum > 245) continue;
        // Quantize to reduce distinct colors
        const qr = r & 0xF0, qg = g & 0xF0, qb = b & 0xF0;
        const key = `${qr},${qg},${qb}`;
        buckets.set(key, (buckets.get(key)||0)+1);
      }
      let bestKey = null, bestCount = -1;
      buckets.forEach((count,key)=>{ if(count>bestCount){bestCount=count;bestKey=key;} });
      let primary = [140,74,47]; // fallback brownish
      if(bestKey){ primary = bestKey.split(',').map(n=>parseInt(n,10)); }

      const toHex = (x)=>('#'+x.map(v=>v.toString(16).padStart(2,'0')).join(''));
      const clamp = (v)=>Math.max(0, Math.min(255, v));
      const lighten = (rgb, pct)=>rgb.map(v=>clamp(Math.round(v + (255-v)*pct)));
      const darken = (rgb, pct)=>rgb.map(v=>clamp(Math.round(v*(1-pct))));
      const luminance = (rgb)=>{
        const [r,g,b] = rgb.map(v=>{
          v/=255; return v<=0.03928 ? v/12.92 : Math.pow((v+0.055)/1.055, 2.4);
        });
        return 0.2126*r + 0.7152*g + 0.0722*b;
      };
      const contrastColor = (rgb)=> luminance(rgb) > 0.5 ? [0,0,0] : [255,255,255];

      const accent = lighten(primary, 0.25);
      const bgGradA = lighten(primary, 0.88);
      const primaryHex = toHex(primary);
      const accentHex = toHex(accent);
      const textHex = toHex(contrastColor(primary));

      const root = document.documentElement;
      root.style.setProperty('--primary', primaryHex);
      root.style.setProperty('--accent', accentHex);
      root.style.setProperty('--primary-contrast', textHex);
      root.style.setProperty('--bg', `linear-gradient(135deg, ${toHex(bgGradA)}, #ffffff)`);
    } catch(err){
      console.warn('Palette extraction failed, using defaults.', err);
    }
  };
})();

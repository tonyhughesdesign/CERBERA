if(!Array.prototype.at)Object.defineProperty(Array.prototype,"at",{value:function(i){i=Math.trunc(i)||0;if(i<0)i+=this.length;return this[i];},configurable:true,writable:true});
'use strict';
const DEFAULT={weight:500,width:100,cap:700,baseline:0,xheight:72,ascender:100,descender:27,curve:63,contrast:0,slant:0,tracking:16,wordspace:48,lineheight:120,crossbar:50,aperture:50,kern:100,terminal:'square',aform:'open',bform:'closed',rform:'open',zero:'slash',caseMode:'mixed',numerals:'tabular',size:126,align:'left',guides:false,theme:'dark',sample:'CERBERA\n"Science can amuse and fascinate us all, but it is engineering that changes the world."\n— Isaac Asimov',family:'Cerbera',style:'',overrides:{},overridesEnabled:true,customPairs:{},ink:'#f3f1e9',paper:'#17181a',fit:true};
const PRESETS={Industrial:{weight:700,width:120,curve:55,crossbar:50,contrast:0},Orbital:{weight:260,width:142,curve:68,tracking:32,aform:'open',rform:'open'},Terminal:{weight:490,width:98,curve:2,terminal:'chamfer',tracking:13,aform:'cross',rform:'closed'},Compact:{weight:650,width:72,curve:30,tracking:3},Standard:{}};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)); const lerp=(a,b,t)=>a+(b-a)*t;
const add=(a,b)=>[a[0]+b[0],a[1]+b[1]], sub=(a,b)=>[a[0]-b[0],a[1]-b[1]], mul=(a,n)=>[a[0]*n,a[1]*n], dot=(a,b)=>a[0]*b[0]+a[1]*b[1], cross=(a,b)=>a[0]*b[1]-a[1]*b[0], len=a=>Math.hypot(...a), unit=a=>len(a)>1e-8?mul(a,1/len(a)):[1,0], norm=a=>[-a[1],a[0]], mix=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t)];
const area=a=>a.reduce((s,p,i)=>s+cross(p,a[(i+1)%a.length]),0)/2;
function winding(a,clockwise){return (area(a)<0)===clockwise?a:a.slice().reverse()}
const P=(pts,f=1,closed=false)=>({pts,f,closed}); const C=(pts,f=1)=>P(pts,f,true); const D=(x,y,r=1)=>({dot:[x,y,r]});
function definition(ch,p){
 const b=p.crossbar/100,a=lerp(.96,.74,(p.aperture-15)/70),g=lerp(.48,.72,(p.aperture-15)/70);
 let w=1.28,s=[],lower=false;
 switch(ch){
 case 'A': w=1.43;s=[P([[0,0],[.5,1],[1,0]],.52)];if(p.aform==='cross')s.push(P([[b*.5,b],[1-b*.5,b]],0));if(p.aform==='split')s.push(P([[.51,.18],[.91,.18]],0));break;
 case 'B': w=1.28;s=[p.bform==='open'?P([[0,1],[.96,1],[.96,b],[0,b]],[0,1,1,0]):C([[0,b],[0,1],[.96,1],[.96,b]],[0,0,1,1]),C([[0,0],[0,b],[1,b],[1,0]],[0,0,1,1])];break;
 case 'C': w=1.31;s=[P([[a,1],[0,1],[0,0],[a,0]],1)];break;
 case 'D': w=1.37;s=[C([[0,0],[0,1],[1,1],[1,0]],[0,0,1,1])];break;
 case 'E': w=1.24;s=[P([[1,1],[0,1],[0,0],[1,0]],.8),P([[0,b],[.88,b]],0)];break;
 case 'F': w=1.18;s=[P([[0,0],[0,1],[1,1]],.75),P([[0,b],[.88,b]],0)];break;
 case 'G': w=1.36;s=[P([[a,1],[0,1],[0,0],[1,0],[1,b],[g,b]],[0,1,1,1,.65,0])];break;
 case 'H': w=1.31;s=[P([[0,0],[0,1]],0),P([[1,0],[1,1]],0),P([[0,b],[1,b]],0)];break;
 case 'I': w=.24;s=[P([[.5,0],[.5,1]],0)];break;
 case 'J': w=1.16;s=[P([[1,1],[1,0],[0,0],[0,.25]],[0,1,1,0])];break;
 case 'K': w=1.30;s=[P([[0,0],[0,1]],0),P([[1,1],[.32,b],[0,b]],0),P([[.32,b],[1,0]],0)];break;
 case 'L': w=1.13;s=[P([[0,1],[0,0],[1,0]],.8)];break;
 case 'M': w=1.60;s=[P([[0,0],[0,1],[.5,.37],[1,1],[1,0]],[0,.45,.52,.45,0])];break;
 case 'N': w=1.39;s=[P([[0,0],[0,1],[1,0],[1,1]],[0,.42,.42,0])];break;
 case 'O': w=1.39;s=[C([[0,0],[0,1],[1,1],[1,0]],1)];break;
 case 'P': w=1.25;s=[C([[0,b],[0,1],[1,1],[1,b]],[0,0,1,1]),P([[0,0],[0,b]],0)];break;
 case 'Q': w=1.39;s=[C([[0,0],[0,1],[1,1],[1,0]],1),P([[.59,.32],[1.04,-.10]],0)];break;
 case 'R': w=1.36;s=p.rform==='open'?[P([[0,1],[1,1],[1,b],[0,b],[0,0]],[0,1,1,0,0])]:[C([[0,b],[0,1],[1,1],[1,b]],[0,0,1,1]),P([[0,0],[0,b]],0)];s.push(P([[.53,b],[1,0]],0));break;
 case 'S': w=1.30;s=[P([[1,1],[0,1],[0,b],[1,b],[1,0],[0,0]],1)];break;
 case 'T': w=1.30;s=[P([[0,1],[1,1]],0),P([[.5,1],[.5,0]],0)];break;
 case 'U': w=1.34;s=[P([[0,1],[0,0],[1,0],[1,1]],1)];break;
 case 'V': w=1.42;s=[P([[0,1],[.5,0],[1,1]],.42)];break;
 case 'W': w=1.78;s=[P([[0,1],[.23,0],[.5,.85],[.77,0],[1,1]],.42)];break;
 case 'X': w=1.36;s=[P([[0,0],[1,1]],0),P([[0,1],[1,0]],0)];break;
 case 'Y': w=1.36;s=[P([[0,1],[.5,b],[1,1]],.25),P([[.5,b],[.5,0]],0)];break;
 case 'Z': w=1.30;s=[P([[0,1],[1,1],[0,0],[1,0]],.32)];break;
 case '0': w=1.16;s=[C([[0,0],[0,1],[1,1],[1,0]],1)];if(p.zero==='slash')s.push(P([[.06,.06],[.94,.94]],0));if(p.zero==='dot')s.push(D(.5,.5,.75));break;
 case '1': w=.68;s=[P([[.50,0],[.50,1]],0),P([[.05,.80],[.50,.93]],0)];break;
 case '2': w=1.15;s=[P([[0,1],[1,1],[1,b],[0,b],[0,0],[1,0]],1)];break;
 case '3': w=1.15;s=[P([[0,1],[1,1],[1,0],[0,0]],1),P([[.20,b],[1,b]],.6)];break;
 case '4': w=1.15;s=[P([[.53,1],[0,.37],[1,.37]],.20),P([[1,1],[1,0]],0)];break;
 case '5': w=1.15;s=[P([[1,1],[0,1],[0,b],[1,b],[1,0],[0,0]],[0,0,.1,1,1,0])];break;
 // The bowl meets a continuous stem. Square only the outside of that joint,
 // retaining the inside radius, corner sampling and closed counter.
 case '6': w=1.15;s=[{...C([[0,0],[0,b],[1,b],[1,0]],1),flushJoin:1},P([[0,b],[0,1],[1,1]],1)];break;
 case '7': w=1.15;s=[P([[0,1],[1,1],[.38,0]],.25)];break;
 case '8': w=1.15;s=[C([[0,0],[0,b],[1,b],[1,0]],1),C([[0,b],[0,1],[1,1],[1,b]],1)];break;
 case '9': w=1.15;s=[{...C([[0,b],[0,1],[1,1],[1,b]],1),flushJoin:3},P([[1,b],[1,0],[0,0]],1)];break;
 case 'a': w=1.02;lower=true;s=[{...C([[0,0],[0,1],[1,1],[1,0]],.86),flushJoin:2,flushEnd:3},P([[1,1],[1,0]],0)];break;
 case 'b': w=1.05;lower=true;s=[P([[0,0],[0,1.5]],0),C([[0,0],[0,1],[1,1],[1,0]],[0,0,1,1])];break;
 case 'c': w=.99;lower=true;s=[P([[a,1],[0,1],[0,0],[a,0]],1)];break;
 case 'd': w=1.05;lower=true;s=[P([[1,0],[1,1.5]],0),C([[0,0],[0,1],[1,1],[1,0]],[1,1,0,0])];break;
 case 'e': w=1.03;lower=true;s=[P([[1,0],[0,0],[0,1],[1,1],[1,b],[0,b]],1)];break;
 case 'f': w=.74;lower=true;s=[P([[.23,0],[.23,1.5],[1,1.5]],.7),P([[0,1],[.90,1]],0)];break;
 case 'g': w=1.05;lower=true;s=[{...C([[0,0],[0,1],[1,1],[1,0]],.9),flushJoin:2,flushEnd:3},P([[1,1],[1,-.5],[0,-.5]],[0,1,0])];break;
 case 'h': w=1.04;lower=true;s=[P([[0,0],[0,1.5]],0),P([[0,1],[1,1],[1,0]],.85)];break;
 case 'i': w=.26;lower=true;s=[P([[.5,0],[.5,1]],0),D(.5,1.38,.7)];break;
 case 'j': w=.52;lower=true;s=[P([[.8,1],[.8,-.5],[0,-.5]],.7),D(.8,1.38,.7)];break;
 case 'k': w=1.00;lower=true;s=[P([[0,0],[0,1.5]],0),P([[1,1],[.32,b],[0,b]],0),P([[.32,b],[1,0]],0)];break;
 case 'l': w=.36;lower=true;s=[P([[.35,1.5],[.35,0],[1,0]],.5)];break;
 case 'm': w=1.53;lower=true;s=[{...P([[0,0],[0,1],[.5,1],[.5,0]],.82),flushJoin:2},P([[.5,1],[1,1],[1,0]],.82)];break;
 case 'n': w=1.04;lower=true;s=[P([[0,0],[0,1],[1,1],[1,0]],[0,0,1,0])];break;
 case 'o': w=1.08;lower=true;s=[C([[0,0],[0,1],[1,1],[1,0]],1)];break;
 case 'p': w=1.05;lower=true;s=[P([[0,-.5],[0,1]],0),C([[0,0],[0,1],[1,1],[1,0]],[0,0,1,1])];break;
 case 'q': w=1.05;lower=true;s=[P([[1,-.5],[1,1]],0),C([[0,0],[0,1],[1,1],[1,0]],[1,1,0,0])];break;
 case 'r': w=.75;lower=true;s=[P([[0,0],[0,1],[1,1]],.65)];break;
 case 's': w=1.01;lower=true;s=[P([[1,1],[0,1],[0,b],[1,b],[1,0],[0,0]],1)];break;
 case 't': w=.73;lower=true;s=[P([[.26,1.39],[.26,0],[1,0]],.7),P([[0,1],[1,1]],0)];break;
 case 'u': w=1.04;lower=true;s=[P([[0,1],[0,0],[1,0],[1,1]],.85)];break;
 case 'v': w=1.07;lower=true;s=[P([[0,1],[.5,0],[1,1]],.37)];break;
 case 'w': w=1.51;lower=true;s=[P([[0,1],[.23,0],[.5,.85],[.77,0],[1,1]],.35)];break;
 case 'x': w=1.03;lower=true;s=[P([[0,0],[1,1]],0),P([[0,1],[1,0]],0)];break;
 case 'y': w=1.03;lower=true;s=[P([[1,1],[.25,-.5]],0),P([[0,1],[.5,.07]],0)];break;
 case 'z': w=1.04;lower=true;s=[P([[0,1],[1,1],[0,0],[1,0]],.24)];break;
 case '.': w=.26;s=[D(.5,.03,.90)];break;
 case ',': w=.30;s=[D(.5,.05,.80),P([[.62,.08],[.25,-.14]],0)];break;
 case ':': w=.26;s=[D(.5,.18,.85),D(.5,.68,.85)];break;
 case ';': w=.30;s=[D(.5,.68,.85),D(.5,.18,.80),P([[.62,.20],[.25,-.02]],0)];break;
 case '!': w=.28;s=[P([[.5,.28],[.5,1]],0),D(.5,.03,.9)];break;
 case '?': w=.97;s=[P([[0,.77],[0,1],[1,1],[1,.59],[.5,.46],[.5,.28]],.8),D(.5,.03,.9)];break;
 case '-': w=.62;s=[P([[0,.5],[1,.5]],0)];break;
 case '–': w=.87;s=[P([[0,.5],[1,.5]],0)];break;
 case '—': w=1.30;s=[P([[0,.5],[1,.5]],0)];break;
 case '_': w=.83;s=[P([[0,-.10],[1,-.10]],0)];break;
 case '/': w=.77;s=[P([[0,0],[1,1]],0)];break;
 case '\\': w=.77;s=[P([[0,1],[1,0]],0)];break;
 case '|': w=.24;s=[P([[.5,-.15],[.5,1.10]],0)];break;
 case '+': w=.91;s=[P([[0,.5],[1,.5]],0),P([[.5,.14],[.5,.86]],0)];break;
 case '=': w=.91;s=[P([[0,.31],[1,.31]],0),P([[0,.69],[1,.69]],0)];break;
 case '×': w=.87;s=[P([[0,.15],[1,.85]],0),P([[0,.85],[1,.15]],0)];break;
 case '*': w=.72;s=[P([[.5,.46],[.5,1]],0),P([[0,.60],[1,.87]],0),P([[0,.87],[1,.60]],0)];break;
 case '(': w=.43;s=[P([[1,1],[0,.78],[0,.22],[1,0]],.9)];break;
 case ')': w=.43;s=[P([[0,1],[1,.78],[1,.22],[0,0]],.9)];break;
 case '[': w=.47;s=[P([[1,1],[0,1],[0,0],[1,0]],0)];break;
 case ']': w=.47;s=[P([[0,1],[1,1],[1,0],[0,0]],0)];break;
 case '{': w=.60;s=[P([[1,1],[.4,1],[.4,.60],[0,.5],[.4,.40],[.4,0],[1,0]],.65)];break;
 case '}': w=.60;s=[P([[0,1],[.6,1],[.6,.60],[1,.5],[.6,.40],[.6,0],[0,0]],.65)];break;
 case '<': w=.82;s=[P([[1,.87],[0,.5],[1,.13]],0)];break;
 case '>': w=.82;s=[P([[0,.87],[1,.5],[0,.13]],0)];break;
 case '"': w=.47;s=[P([[.15,.75],[.15,1]],0),P([[.85,.75],[.85,1]],0)];break;
 case "'": w=.25;s=[P([[.5,.75],[.5,1]],0)];break;
 case '`': w=.33;s=[P([[0,1],[.9,.76]],0)];break;
 case '°': w=.49;s=[C([[0,.65],[0,1],[1,1],[1,.65]],1)];break;
 case '#': w=1.06;s=[P([[.20,0],[.38,1]],0),P([[.62,0],[.8,1]],0),P([[0,.31],[1,.31]],0),P([[0,.69],[1,.69]],0)];break;
 case '$': w=1.13;s=[P([[1,.91],[0,.91],[0,b],[1,b],[1,.09],[0,.09]],1),P([[.5,-.07],[.5,1.07]],0)];break;
 case '€': w=1.22;s=[P([[1,.94],[.18,.94],[.18,.06],[1,.06]],1),P([[0,.38],[.78,.38]],0),P([[0,.62],[.78,.62]],0)];break;
 case '£': w=1.02;s=[P([[.97,.78],[.97,1],[.25,1],[.25,.25],[0,0],[1,0]],.6),P([[0,.49],[.77,.49]],0)];break;
 case '%': w=1.48;s=[P([[.05,0],[.95,1]],0),C([[.02,.70],[.02,1],[.35,1],[.35,.70]],.6),C([[.65,0],[.65,.30],[.98,.30],[.98,0]],.6)];break;
 case '&': w=1.32;s=[P([[1,0],[0,.78],[0,1],[.72,1],[.72,.67],[0,.32],[0,0],[.65,0],[1,.42]],.55)];break;
 case '@': w=1.58;s=[P([[.85,0],[0,0],[0,1],[1,1],[1,.24],[.72,.24],[.72,.72],[.34,.72],[.34,.24],[.72,.24]],.8)];break;
 case '~': w=.94;s=[P([[0,.43],[.25,.65],[.75,.35],[1,.57]],.6)];break;
 case '^': w=.84;s=[P([[0,.65],[.5,1],[1,.65]],.1)];break;
 case '·': w=.26;s=[D(.5,.5,.85)];break;
 default: w=1.02;s=[C([[0,0],[0,1],[1,1],[1,0]],0),P([[.15,.15],[.85,.85]],0),P([[.15,.85],[.85,.15]],0)];
 }
 return {w,s,lower};
}
function lineIntersection(a,u,b,v){const d=cross(u,v);return Math.abs(d)<1e-7?mix(a,b,.5):add(a,mul(u,cross(sub(b,a),v)/d));}
// A diagonal terminal can change its clipped edge as the stroke grows.
// Interpolate only a switching terminal between the two adjacent weight
// masters. This prevents a discontinuous edge flip in the live drawing.
function terminalCut(orig,q,u,sign,ctx){
 const axis=norm(u),half=Math.hypot(axis[0]*ctx.sw,axis[1]*ctx.sh)/2;
 const z=add(q,mul(axis,sign*half)),edge=ctx.yedge(orig[1]);
 // The cut belongs to the design, not the current slope. Changing contrast,
 // crossbar or x-height must not flip a corner from vertical to horizontal.
 // Keep the original cuts at all three reference weights.
 let preferY;
 if(edge!==null && (orig[0]===0||orig[0]===1) && u[0] && u[1]){
  switch(ctx.letter){
   case 'K':case 'k':preferY=false;break;
   case 'Y':case 'y':case 'R':preferY=true;break;
   case 'x':preferY=ctx.p.weight<=100;break;
   case '(':case ')':preferY=ctx.p.weight===900;break;
  }
 }
 if(edge!==null&&(preferY??(Math.abs(u[1])>.55)))return ['y',add(z,mul(u,(edge-z[1])/u[1]))];
 if((orig[0]===0||orig[0]===1)&&(preferY===false||Math.abs(u[0])>.72))
  return ['x',add(z,mul(u,((orig[0]===0?0:ctx.W)-z[0])/u[0]))];
 return ['free',z];
}
function strokeOutline(path,ctx){
 const {map,sw,sh,H,p}=ctx, pts=path.pts.map(map), n=pts.length, closed=path.closed;
 const hw=u=>Math.hypot(norm(u)[0]*sw,norm(u)[1]*sh)/2;
 const dir=i=>unit(sub(pts[(i+1+n)%n],pts[(i+n)%n]));
 const side=(sign)=>{
  const result=[];
  for(let i=0;i<n;i++){
   const q=pts[i], orig=path.pts[i];
   if(!closed&&(i===0||i===n-1)){
    const j=i===0?0:n-2,u=dir(j);
    let cut=terminalCut(orig,q,u,sign,ctx)[1];
    if(ctx.bracket&&u[0]&&u[1]){
     const [lo,hi]=ctx.bracket().map(frame=>{
      const v=unit(sub(frame.map(path.pts[j+1]),frame.map(path.pts[j])));
      return terminalCut(orig,frame.map(orig),v,sign,frame);
     });
     if(lo[0]!==hi[0])cut=mix(lo[1],hi[1],ctx.blend);
    }
    result.push(cut);continue;
   }
   const u=dir(i-1),v=dir(i),turn=cross(u,v),d=clamp(dot(u,v),-1,1),ang=Math.acos(d);
   const a=add(q,mul(norm(u),sign*hw(u))), b=add(q,mul(norm(v),sign*hw(v)));
   let m=lineIntersection(a,u,b,v);if(len(sub(m,q))>Math.max(sw,sh)*2.8)m=mix(a,b,.5);
   const fac=Array.isArray(path.f)?(path.f[i]??1):path.f;
   const outer=turn*sign<0; const radius=H*.40*(p.curve/100)*fac;
   // A straight continuation needs identical samples. Evaluating a zero-length
   // cubic here can round a half-unit coordinate in two different directions.
   const flush=path.flushJoin===i||path.flushEnd===i;
   if(flush&&(outer||p.weight===0)){for(let j=0;j<=10;j++)result.push(m);continue;}
   const rr=outer?radius:Math.max(0,radius-(hw(u)+hw(v)));
   // A square outside corner with a full-radius inside creates a heavy
   // ink wedge on hairlines. Taper only this join below the first master.
   const joinScale=flush&&p.weight<100?(p.weight/100)**2:1;
   const trim=joinScale*Math.min(rr*Math.tan(ang/2),len(sub(q,pts[(i-1+n)%n]))*.46,len(sub(pts[(i+1)%n],q))*.46);
   const e=sub(m,mul(u,trim)),f=add(m,mul(v,trim));
   // Fixed point count, even for zero radius: enables compatible variation masters.
   const k=.58;const c1=mix(e,m,k),c2=mix(f,m,k);
   for(let j=0;j<=10;j++){let t=j/10,z=1-t;result.push(add(add(mul(e,z*z*z),mul(c1,3*z*z*t)),add(mul(c2,3*z*t*t),mul(f,t*t*t))));}
  }return result;
 };
 let L=side(1),R=side(-1);
 if(closed){let outer=area(L)**2>=area(R)**2?L:R,inner=outer===L?R:L;return [winding(outer,true),winding(inner,false)];}
 function capPoints(l,r,out){
  if(p.terminal==='square')return [l,r];
  let inset=Math.min(len(sub(l,r))*.33,Math.min(sw,sh)*.42),ls=sub(l,mul(out,inset)),rs=sub(r,mul(out,inset));
  if(p.terminal==='chamfer')return [ls,mix(l,r,.19),mix(l,r,.81),rs];
  let c=[];for(let j=0;j<=6;j++){let t=j/6; c.push(add(mix(ls,rs,t),mul(out,inset*Math.sin(t*Math.PI))));}return c;
 }
 const end=capPoints(L[L.length-1],R[R.length-1],dir(n-2)),start=capPoints(R[0],L[0],mul(dir(0),-1));
 return [winding([...L.slice(0,-1).slice(1),...end,...R.slice(1,-1).reverse(),...start],true)];
}
function dotOutline(x,y,r,ctx){const q=ctx.map([x,y]);let a=[];const rx=ctx.sw*r*.52,ry=ctx.sh*r*.52;for(let i=0;i<16;i++){const t=2*Math.PI*i/16;let exponent=lerp(.23,1,ctx.p.curve/100);a.push([q[0]+rx*Math.sign(Math.cos(t))*Math.abs(Math.cos(t))**exponent,q[1]+ry*Math.sign(Math.sin(t))*Math.abs(Math.sin(t))**exponent]);}return winding(a,true)}
const ACCENTS={'\u0300':'grave','\u0301':'acute','\u0302':'circ','\u0303':'tilde','\u0304':'macron','\u0306':'breve','\u0307':'dot','\u0308':'dieresis','\u030A':'ring','\u030B':'doubleacute','\u030C':'caron','\u0326':'comma','\u0327':'comma','\u0328':'ogonek'};
const DESIGN_CAP=700;
// One optical stroke budget for the entire letter family. Counter constraints reduce the
// maximum consistently, rather than silently making narrow letters thinner than wide ones.
function familyStroke(p,minScale=1){
 const ratioX=1+p.contrast/200,ratioY=1-p.contrast/200;
 const b=Math.min(p.crossbar/100,1-p.crossbar/100),body=DESIGN_CAP*p.xheight/100;
 const maxY=body*b/(1+b)*.92, maxX=DESIGN_CAP*.32;
 const max=Math.min(DESIGN_CAP*.285,maxY/ratioY,maxX/ratioX);
 // Zero means the finest drawable hairline. Keep dots and accents above
 // integer-grid collapse in compressed small caps or individual exceptions.
 const thin=DESIGN_CAP*.055;
 const hairline=Math.min(thin,Math.max(5,2.5/(minScale*Math.min(ratioX,ratioY))));
 const raw=p.weight<100?lerp(hairline,thin,clamp(p.weight/100,0,1))
                         :lerp(thin,max,clamp((p.weight-100)/800,0,1));
 return {sw:raw*ratioX,sh:raw*ratioY};
}
// Align cap/base extrema without stretching each character's entire outline independently.
// Local overshoots are clipped; a rounded apex that falls short receives a local correction.
function capAlign(contours,H,reference=contours){
 const pts=reference.flat(),lo=Math.min(...pts.map(q=>q[1])),hi=Math.max(...pts.map(q=>q[1]));
 const fix=y=>{let v=y;
  if(hi<H&&y>H*.65)v+=(H-hi)*clamp((y-H*.65)/Math.max(1,hi-H*.65),0,1);
  if(lo>0&&y<H*.35)v-=lo*clamp((H*.35-y)/Math.max(1,H*.35-lo),0,1);
  return clamp(v,0,H);
 };
 return contours.map(c=>c.map(([x,y])=>[x,fix(y)]));
}
// Intersection distances along an infinite ray through a closed polygon.
// Hairline strokes need the actual rim rather than a fixed overlap budget.
function outlineHits(points,start,vector){
 const result=[];
 for(let i=0,j=points.length-1;i<points.length;j=i++){
  const a=sub(points[j],start),edge=sub(points[i],points[j]),den=cross(vector,edge);
  if(!den)continue;
  const u=cross(a,vector)/den;
  if(u>=0&&u<1)result.push(cross(a,edge)/den);
 }
 return result.sort((a,b)=>a-b);
}
// Masters share a stroke construction per weight. Only static hairlines
// below the original range need a scale-aware rounding floor.
function designShape(ch,p){
 let parts=ch.normalize('NFD'),base=parts[0],acc=Array.from(parts.slice(1));if(!acc.every(x=>ACCENTS[x])){base=ch;acc=[];}
 const small=p.caseMode==='small'&&/^[a-z]$/.test(base);let d=definition(small?base.toUpperCase():base,p),H=DESIGN_CAP*(small?p.xheight/100:1),lower=d.lower;
 let body=lower?H*p.xheight/100:H,asc=lower?H*p.ascender/100:H,desc=H*p.descender/100;
 const tab=/[0-9]/.test(base)&&p.numerals==='tabular';
 const designWidth=tab&&base!=='1'?H*1.16:H*d.w;
 const yedge=y=>y===0?0:y===1?body:lower&&y===1.5?asc:lower&&y===-.5?-desc:null;
 let minScale=1;
 if(p.weight<100){
  const ov=p.overridesEnabled===false?{}:(p.overrides?.[ch]||{});
  minScale=Math.min(p.width/100*(ov.width??100)/100,p.cap/DESIGN_CAP*(ov.height??100)/100);
  if(small)minScale*=p.xheight/100;
 }
 function strokeFrame(params){
  let {sw,sh}=familyStroke(params,minScale);if(small){sw*=p.xheight/100;sh*=p.xheight/100;}
  if(/[.,:;!?"'`°%#@$€£*+<>=~^]/.test(base)){sw*=.83;sh*=.83;}
  const W=Math.max(designWidth,sw*1.10),padX=sw/2,padY=sh/2;
  function ycoord(y){if(lower){if(y>1)return lerp(body-padY,asc-padY,(y-1)/.5);if(y<0)return lerp(padY,-desc+padY,-y/.5);return lerp(padY,body-padY,y);}return lerp(padY,H-padY,y);}
  const map=([x,y])=>[lerp(padX,W-padX,x),ycoord(y)];
  return {map,sw,sh,H:body,W,p:params,yedge,letter:small?base.toUpperCase():base};
 }
 const ctx=strokeFrame(p),{W,sw,sh}=ctx;
 if(p.weight>0&&p.weight!==100&&p.weight!==500&&p.weight!==900){
  const lo=p.weight<100?0:p.weight<500?100:500,span=lo===0?100:400;
  let frames;
  ctx.blend=(p.weight-lo)/span;
  ctx.bracket=()=>frames||(frames=[lo,lo+span].map(weight=>strokeFrame({...p,weight})));
 }
 let contours=[];
 // Bind structural joins to local stroke dimensions. These are construction
 // constraints on the design, independent of the user's glyph exceptions.
 const form=small?base.toUpperCase():base;
 const hairlineBlend=clamp((100-p.weight)/40,0,1);
 if(form==='A'&&p.aform==='cross'){
  // Keep the bar below the interior apex at large weights and high bars.
  const dx=(W-sw)/2,dy=H-sh;
  const inner=H-sh/2-Math.hypot(sw*dy/dx,sh)/2;
  const bar=Math.min(p.crossbar/100,(inner-sh-H*.13)/dy);
  d.s[1]=P([[bar*.5,bar],[1-bar*.5,bar]],0);
 }else if(form==='4'){
  // The head of the diagonal must clear the right upright.
  d.s[0].pts[0][0]=Math.min(.53,1-1.47*sw/(W-sw));
 }else if(form==='0'&&p.zero==='slash'){
  // At angular corners a thin slash must reach farther into the rim.
  const radius=Math.min(.4*H*p.curve/100,.46*(H-sh),.46*(W-sw));
  const inset=clamp((.285*radius-.145*Math.min(sw,sh))/(H-sh),.008,.135);
  d.s[1]=P([[inset,inset],[1-inset,1-inset]],0);
 }else if(form==='g'){
  d.s[1].f[1]=Math.min(1,desc/(.4*body));
 }else if(form==='y'){
  // One uninterrupted right diagonal. Anchor the left arm directly on
  // its centreline, even with a short descender and high lowercase body.
  const joint=d.s[1].pts[1];
  joint[0]=.25+.75*(desc+joint[1]*(body-sh))/(body-sh+desc);
 }else if(form==='f'){
  const bar=Math.min(1,(asc-2*sh-H*.05)/(body-sh));
  d.s[1]=P([[0,bar],[.90,bar]],0);
 }
 for(const a of d.s){
  if(a.dot){
   // A combining mark replaces the lowercase i dot. Keep plain i/j
   // legible even when the x-height reaches the ascender.
   if(lower&&base==='i'&&acc.length)continue;
   let dot=dotOutline(...a.dot,ctx);
   if(lower&&(base==='i'||base==='j')){
    const gap=Math.min(...dot.map(q=>q[1]))-body,shift=clamp(gap,.018*H,.20*H)-gap;
    if(shift)dot=dot.map(([x,y])=>[x,y+shift]);
   }
   contours.push(dot);continue;
  }
  if(p.weight<100&&a===d.s[1]){
   if(form==='Y'){
    // A rounded crotch ends above its nominal centreline.
    const tip=Math.min(...contours[0].map(q=>q[1]));
    a.pts[0][1]+=hairlineBlend*Math.max(0,(tip+sh*.15)/(H-sh)-a.pts[0][1]);
   }else if(form==='0'&&p.zero==='slash'){
    const [outer,inner]=contours.map(t=>outlineHits(t,[sw/2,sh/2],[W-sw,H-sh])[0]);
    if(Number.isFinite(outer+inner)){
     const anchor=lerp(outer,inner,.46);
     const inset=lerp(a.pts[0][0],anchor,hairlineBlend);
     a.pts=[[inset,inset],[1-inset,1-inset]];
    }
   }
  }
  let frame=ctx;
  if(form==='g'&&a===d.s[1]&&sh>desc*.78){
   // A shallow descender needs a slimmer return to leave a visible gap.
   const tail=desc*.78;
   frame={...ctx,sh:tail,map:q=>q[1]===-.5?[ctx.map(q)[0],-desc+tail/2]:ctx.map(q)};
  }
  contours.push(...strokeOutline(a,frame));
 }
 if(/^[A-Z0-9]$/.test(small?base.toUpperCase():base)&&!lower){
  if(base.toUpperCase()==='Q'){let core=contours.slice(0,2);contours=[...capAlign(core,H),...contours.slice(2)];}
  else contours=capAlign(contours,H);
 }
 if(p.weight<100&&form==='A'&&p.aform==='cross'){
  // Fit the optional crossbar to the aligned legs, including rounded apexes.
  const bar=contours[1],ys=bar.map(q=>q[1]);
  const hits=outlineHits(contours[0],[0,(Math.min(...ys)+Math.max(...ys))/2],[1,0]);
  if(hits.length===4){
   const delta=hairlineBlend*((hits[0]+hits[1])/2-Math.min(...bar.map(q=>q[0])));
   for(const q of bar)q[0]+=q[0]<W/2?delta:-delta;
  }
 }
 // Accents use the same geometric stroke engine at a reduced size.
 const top=Math.max(...contours.flat().map(q=>q[1]));
 for(const c of acc){
  const k=ACCENTS[c],turned=k==='comma'&&lower&&base==='g';
  // Narrow stems still need room for two dots, diagonal arms or a bar.
  const minMark=({dieresis:.32,circ:.37,caron:.37,macron:.37}[k]||0)*H;
  const accentW=Math.max(minMark,Math.min(W*.54,H*.50)),accentH=H*.15;
  const accentS=Math.min(sw,sh)*.60;
  const ax=(W-accentW)/2,ay=k==='comma'&&!turned?-H*.18:top+H*(k==='ring' ? .07 : .08);
  const ac={map:([x,y])=>[ax+x*accentW,ay+y*accentH],sw:accentS,sh:accentS,H:accentH,W:accentW,p:{...p,terminal:'square'},yedge:()=>null};
  // Avoid edge-cut x when using a displaced coordinate space.
  ac.W=ax+accentW; const safePath=(q,f=.3,cl=false)=>strokeOutline(P(q.map(([x,y])=>[.001+x*.998,y]),f,cl),ac);
  let ap=[];switch(k){case 'macron':ap=safePath([[0,.5],[1,.5]],0);break;case 'acute':ap=safePath([[.27,.1],[.83,.9]],0);break;case 'grave':ap=safePath([[.17,.9],[.73,.1]],0);break;case 'caron':ap=safePath([[0,.9],[.5,.1],[1,.9]],.2);break;case 'circ':ap=safePath([[0,.1],[.5,.9],[1,.1]],.2);break;case 'tilde':ap=safePath([[0,.35],[.25,.7],[.75,.3],[1,.65]],.6);break;case 'breve':ap=safePath([[0,.9],[.2,.15],[.8,.15],[1,.9]],.8);break;case 'dot':ap=[dotOutline(.5,.5,.85,ac)];break;case 'dieresis':ap=[dotOutline(.17,.5,.85,ac),dotOutline(.83,.5,.85,ac)];break;case 'ring':
   // Preserve the ring counter with the same four sampled corners.
   ac.sw=ac.sh=Math.min(accentS,.075*H);
   ap=safePath([[.2,.05],[.2,.95],[.8,.95],[.8,.05]],.8,true);break;case 'doubleacute':ap=[...safePath([[0,.1],[.38,.9]],0),...safePath([[.55,.1],[.93,.9]],0)];break;case 'comma':
    if(turned){
     // Latvian ģ uses a turned comma above its bowl, clear of the tail.
     ac.sw=ac.sh=Math.min(accentS,.085*H);
     ap=[...safePath([[.44,.2],[.59,.94]],0),dotOutline(.44,.2,1.15,ac)];
    }else ap=safePath([[.57,.8],[.35,.05]],0);
    break;
   case 'ogonek':{
    // Attach to the last baseline stroke, including the open A's right leg.
    const anchor=Math.max(...contours.flat().filter(q=>q[1]<=.02*H).map(q=>q[0]))-.35*sw;
    ac.H=.20*H;ac.sw=ac.sh=Math.min(accentS,.075*H);
    ac.map=([x,y])=>[anchor+ac.H*(x-.57),ac.H*(y-.88)];
    // A very fine ogonek should join the baseline without crossing
    // through the right stem and enclosing a second sliver of white.
    const tip=p.weight<100?Math.min(1,.88+.65*sh/ac.H):1;
    ap=safePath([[.57,tip],[.14,.6],[.14,.12],[.72,.12]],1);
    break;
   }
  }
  if(k==='caron'&&lower&&base==='l'){
   const clearance=Math.min(...ap.flat().map(q=>q[1]))-top;
   if(clearance<.022*H)ap=ap.map(c=>c.map(([x,y])=>[x,y+.022*H-clearance]));
  }
  contours.push(...ap);
 }
 return {contours,H,tab};
}
// The same contour order is used by the inspector, artwork, glyf and every gvar master.
// Edits use the 700-unit unslanted design space. A curved edge adds 15 homologous
// samples to all masters. No selection, view or lock state is persisted.
const VECTOR_STEPS=16, VECTOR_LIMIT=512, VECTOR_SHIFT=1400;
function vectorKey(ch,p,contours){
 const base=ch.normalize('NFD')[0],lower=/^[a-z]$/.test(base),form=lower&&p.caseMode==='small'?base.toUpperCase():base;
 const alt=({A:p.aform,B:p.bform,R:p.rform,0:p.zero})[form]||'-';
 return (lower?p.caseMode:'-')+'/'+alt+'/'+contours.map(c=>c.length).join('.');
}
function vectorBasis(p,ov){
 return [p.width/100*(ov.width??100)/100,p.cap/DESIGN_CAP*(ov.height??100)/100,Math.tan(p.slant*Math.PI/180)];
}
function vectorContours(contours,v,params,precise=false){
 const [sx,sy,shear]=params,split=new Set(v.splits),d=v.deltas;
 let index=0,source=0,j=0;
 return contours.map(c=>{
  const result=[];
  for(let i=0;i<c.length;i++){
   const n=split.has(source++)?VECTOR_STEPS:1;
   for(let k=0;k<n;k++,index++){
    let [x,y]=k?mix(c[i],c[(i+1)%c.length],k/n):c[i];
    if(d[j]===index){
     const dy=d[j+2]*sy;
     x+=d[j+1]*sx+shear*dy;y+=dy;j+=3;
    }
    result.push(precise?[x,y]:[Math.round(x),Math.round(y)]);
   }
  }
  return result;
 });
}
function validVector(v){
 if(!v||typeof v!=='object'||Array.isArray(v)||Object.keys(v).length!==3||
    typeof v.topology!=='string'||v.topology.length>150||
    !/^(?:-|mixed|small)\/(?:-|open|closed|split|cross|plain|slash|dot)\/\d{1,3}(?:\.\d{1,3})*$/.test(v.topology)||
    !Array.isArray(v.splits)||!Array.isArray(v.deltas)||!v.deltas.length||v.deltas.length%3)return false;
 const lengths=v.topology.split('/')[2].split('.').map(Number),count=lengths.reduce((a,b)=>a+b,0);
 const total=count+v.splits.length*(VECTOR_STEPS-1);
 if(total>VECTOR_LIMIT||lengths.some(n=>n<3)||v.splits.some((n,i,a)=>!Number.isInteger(n)||n<0||n>=count||(i&&n<=a[i-1])))return false;
 for(let j=0;j<v.deltas.length;j+=3){
  const k=v.deltas[j];
  if(!Number.isInteger(k)||k<0||k>=total||(j&&k<=v.deltas[j-3]))return false;
  for(let n=j+1;n<=j+2;n++)if(!Number.isFinite(v.deltas[n])||Math.abs(v.deltas[n])>VECTOR_SHIFT)return false;
 }
 return true;
}
// A heavy 4 can outgrow the historic tabular cell. Measure its actual
// elbow once per design, before slant and scaling. Reserve one common
// width at every master and cap automatic tightening at the available gap.
let numeralCache=null;
function numeralFit(p){
 const key=[p.curve,p.contrast,p.crossbar,p.xheight,p.terminal].join('/');
 if(numeralCache?.key===key)return numeralCache;
 const q={...p,weight:900,numerals:'tabular',overridesEnabled:false};
 const xs=designShape('4',q).contours.flat().map(point=>point[0]);
 const ink=Math.max(...xs)-Math.min(...xs);
 const cell=Math.max(DESIGN_CAP*1.40,ink);
 return numeralCache={key,cell,room:cell-ink+2*.057*DESIGN_CAP};
}
function rawGlyph(ch,p,shape){
 const ov=p.overridesEnabled===false?{}:(p.overrides?.[ch]||{}), sx=p.width/100*(ov.width??100)/100, sy=p.cap/DESIGN_CAP*(ov.height??100)/100;
 const baseline=p.baseline+(ov.baseline??0),tracking=p.tracking+(ov.tracking??0);
 if(ch===' '||ch==='\u00a0')return {contours:[],advance:Math.round(DESIGN_CAP*p.wordspace/100*p.width/100),bounds:[0,0,0,0]};
 let {contours,H,tab}=shape||designShape(ch,p);
 const shear=Math.tan(p.slant*Math.PI/180),bearing=H*.057*sx+tracking/2;
 // Size all glyphs with the same X/Y transforms. Apply slant afterwards to keep its angle exact.
 // Baseline shifts are translations, not changes of size.
 contours=contours.map(c=>c.map(([x,y])=>[x*sx+shear*y*sy,y*sy+baseline]));
 let flat=contours.flat(),xmin=Math.min(...flat.map(q=>q[0])),xmax=Math.max(...flat.map(q=>q[0]));
 let ink=xmax-xmin,advance=ink+2*bearing,offset=bearing-xmin;
 if(tab){let target=numeralFit(p).cell*sx+2*bearing+Math.abs(shear)*H*sy;target=Math.max(target,advance);offset+=(target-advance)/2;advance=target;}
 contours=contours.map(c=>c.map(([x,y])=>[Math.round(x+offset),Math.round(y)]));
 if(ov.vector&&ov.vector.topology===vectorKey(ch,p,contours))
  contours=vectorContours(contours,ov.vector,[sx,sy,shear]);
 flat=contours.flat();let bounds=[Math.min(...flat.map(q=>q[0])),Math.min(...flat.map(q=>q[1])),Math.max(...flat.map(q=>q[0])),Math.max(...flat.map(q=>q[1]))];
 // hmtx advances are unsigned. Combined negative tracking and narrow
 // exceptions can otherwise wrap a negative value to nearly 65536 units.
 return {contours,advance:Math.max(1,Math.round(advance)),bounds};
}
const CHARSET=Array.from(new Set(Array.from(' ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789.,:;!?-–—_/\\|+=×*()[]{}<>\"\'`°#$€£%&@~^·\u00a0'+ 'ÀÁÂÃÄÅÇÈÉÊËÌÍÎÏÑÒÓÔÕÖÙÚÛÜÝŸàáâãäåçèéêëìíîïñòóôõöùúûüýÿĀāČčĒēĢģĪīĶķĻļŅņŠšŪūŽžĄąĆćĘęŃńÓóŚśŹźŻżĖėŮůŐőŰűŔŕĎďŤťĽľ'))).sort((a,b)=>a.charCodeAt(0)-b.charCodeAt(0));
const PAIRS={'AV':-74,'AW':-63,'AY':-84,'AT':-60,'VA':-74,'WA':-63,'YA':-84,'TA':-62,'To':-47,'Ta':-45,'Te':-45,'Ty':-34,'Vo':-42,'Va':-40,'Wo':-35,'Ya':-51,'Yo':-51,'LT':-44,'LV':-56,'LY':-64,'FA':-42,'PA':-47,'RA':-16,'AC':-15,'AO':-15,'GA':-15,'AT':-60,'Y.':-74,'T.':-67,'V.':-62,'W.':-47,'P.':-44,'F.':-38,'r.':-20,'ry':-15,'rt':-13};
// Measure facing ink at a shared set of heights. The edge clearance, open
// wedges and flat-sided joins all contribute. The master-independent table
// keeps GPOS width interpolation consistent with static specimen spacing.
function edgeProfile(g,p){
 const bands=[];
 for(let i=0;i<32;i++){
  const y=p.baseline+p.cap*(i+.5)/32;
  let left=Infinity,right=-Infinity;
  for(const c of g.contours)for(let k=0,j=c.length-1;k<c.length;j=k++){
   const a=c[j],b=c[k];
   if((a[1]>y)===(b[1]>y))continue;
   const x=lerp(a[0],b[0],(y-a[1])/(b[1]-a[1]));
   left=Math.min(x,left);right=Math.max(x,right);
  }
  bands.push(left===Infinity?null:[left-g.bounds[0],g.bounds[2]-right]);
 }
 return bands;
}
function opticalValue(left,right,scale=1){
 const gaps=[];
 for(let i=0;i<left.length;i++)if(left[i]&&right[i])gaps.push((left[i][1]+right[i][0])/scale);
 if(gaps.length<4)return 0;
 // The closest sixth of a pairing matters more than a deep opening
 // midway down an E or C. Treat missing ink as a cutout, not a sidebearing.
 gaps.sort((a,b)=>a-b);
 const front=gaps[Math.floor(gaps.length*.15)],shoulder=gaps[Math.floor(gaps.length*.30)];
 return -Math.round(.15*Math.min(360,front)+.04*Math.min(245,shoulder));
}
PAIRS.RB=-26;PAIRS.ON=24;
for(const a of '0123456789')for(const b of '0123456789')PAIRS[a+b]=-112;
const opticalPairs=new Set(['RB','ON']);
const fixedCache=new WeakMap();
function fixedSet(keys){if(!fixedCache.has(keys))fixedCache.set(keys,new Set(keys));return fixedCache.get(keys);}
function measureFamily(){
 const letters=CHARSET.filter(c=>/^[a-zA-Z]$/.test(c.normalize('NFD')[0]));
 const profiles=new Map(),edges=c=>{
  const base=c.normalize('NFD')[0];
  if(!profiles.has(base))profiles.set(base,edgeProfile(rawGlyph(base,DEFAULT),DEFAULT));
  return profiles.get(base);
 };
 for(const a of letters)for(const b of letters){
  const pair=a+b;
  if(pair in PAIRS)continue;
  const base=a.normalize('NFD')[0]+b.normalize('NFD')[0];
  const value=PAIRS[base]??opticalValue(edges(a),edges(b));
  if(value<=-32||base==='ON'||base==='RB'){
   PAIRS[pair]=value;opticalPairs.add(pair);
  }
 }
}
measureFamily();
function pairDefault(k,p){
 if(/^\d\d$/.test(k))return p.numerals==='tabular'?-112:0;
 return PAIRS[k]??0;
}
function kernValue(a,b,p){
 const k=a+b,manual=p.customPairs?.[k],scale=p.width/100;
 if(manual!=null)return Math.round(manual*scale*(p.fixedPairs&&fixedSet(p.fixedPairs).has(k)?1:p.kern/100));
 let n=Math.round(pairDefault(k,p)*p.kern/100*scale);
 // Keep tabular columns aligned with one common adjustment. Leave room
 // for the widest 4 and its angled terminal even at tight tracking.
 if(n<0&&/^\d\d$/.test(k))n=Math.max(n,-Math.max(0,Math.floor(numeralFit(p).room*scale+p.tracking-11)));
 if(n<0&&opticalPairs.has(k)){
  const clearance=79.8*scale+p.tracking;
  const limit=k==='RB'?clearance-9:Math.min(clearance*.40,clearance-9);
  n=Math.max(n,-Math.max(0,Math.floor(limit)));
 }
 return n;
}
const sampleChars=s=>[...s.normalize('NFC').replace(/\r\n?/g,'\n')];

function verticalMetrics(p){let asc=Math.round(p.cap*Math.max(1.25,p.ascender/100+.18)),des=-Math.round(p.cap*Math.max(.30,p.descender/100+.08)),gap=Math.round((asc-des)*(p.lineheight/100-1));return {asc,des,gap,step:asc-des+gap};}
// Apply the specimen typography only to the complete stock sample. Soft breaks
// replace one space each so that selection offsets remain in the editable text.
function specimenRows(sample){
 const text=sample.normalize('NFC').replace(/\r\n?/g,'\n');
 if(text!==DEFAULT.sample)return text.split('\n').map(text=>({text,scale:1,lean:0,leading:1}));
 const [heading,quote,credit]=text.split('\n');
 const body=quote.replace(' us all,','\nus all,').replace(' that changes','\nthat changes');
 return [{text:heading,scale:1,lean:0,leading:0},
  ...body.split('\n').map((text,i)=>({text,scale:.38,lean:.17,leading:i ? .38 : .51})),
  {text:credit,scale:.31,lean:0,leading:.43}];
}
function specimenGlyph(g,scale,lean,baseline){
 if(scale===1&&!lean)return g;
 const advance=g.advance*scale;
 if(!g.contours.length)return {...g,advance};
 // Shear the whole line on a common baseline, leaving the underlying font,
 // kerning, vector point records and exported font tables untouched.
 const contours=g.contours.map(c=>c.map(([x,y])=>[(x+(y-baseline)*lean)*scale,y*scale]));
 const xs=contours.flat().map(point=>point[0]);
 return {contours,advance,bounds:[Math.min(...xs),g.bounds[1]*scale,Math.max(...xs),g.bounds[3]*scale]};
}
function layout(sample,p){
 const cache=new Map(),lines=specimenRows(sample),run=[],step=verticalMetrics(p).step;
 const local=sample===p.sample?p.spacing:null;
 let pos=0,max=0,y=0;
 for(const {text,scale,lean,leading} of lines){
  if(run.length)y-=Math.round(step*leading);
  let x=0,prev='',items=[];
  for(const ch of text){
   const key=scale+'|'+lean+'|'+ch;
   if(!cache.has(key))cache.set(key,specimenGlyph(rawGlyph(ch,p),scale,lean,p.baseline));
   if(prev)x+=(kernValue(prev,ch,p)+Math.round((local?.[pos-1]||0)*p.width/100))*scale;
   const glyph=cache.get(key);
   items.push({ch,glyph,x});x+=glyph.advance;prev=ch;pos++;
  }
  pos++;max=Math.max(max,x);run.push({items,width:x,y,scale});
 }
 // Include ink outside advance widths, e.g. negative custom kerning.
 let minX=0,maxX=Math.max(max,p.cap*.5),minY=Infinity,maxY=-Infinity;for(let line of run){line.x=p.align==='center'?(max-line.width)/2:p.align==='right'?max-line.width:0;for(let t of line.items){if(t.glyph.contours.length){minX=Math.min(minX,line.x+t.x+t.glyph.bounds[0]);maxX=Math.max(maxX,line.x+t.x+t.glyph.bounds[2]);minY=Math.min(minY,line.y+t.glyph.bounds[1]);maxY=Math.max(maxY,line.y+t.glyph.bounds[3]);}}}if(!Number.isFinite(minY)){minY=-(lines.length-1)*step;maxY=p.cap;}
 return {lines:run,minX,maxX,width:maxX-minX,height:maxY-minY,minY,maxY,step};}
const pathData=(contours,x=0,y=0)=>contours.map(c=>'M'+c.map(([a,b])=>`${Math.round(a+x)} ${Math.round(-b-y)}`).join('L')+'Z').join('');
// Standalone TrueType sfnt builder. No external fonts, libraries or network calls.
class Writer{
 constructor(){this.a=[];} u8(v){this.a.push(v&255);return this;} u16(v){this.a.push((v>>>8)&255,v&255);return this;} i16(v){return this.u16(v);} u32(v){this.a.push((v>>>24)&255,(v>>>16)&255,(v>>>8)&255,v&255);return this;} i32(v){return this.u32(v);} tag(t){for(let i=0;i<4;i++)this.u8(t.charCodeAt(i)||32);return this;} bytes(b){for(const x of b)this.a.push(x);return this;} zero(n){while(n--)this.u8(0);return this;} pad(n=4){while(this.a.length%n)this.u8(0);return this;} out(){return Uint8Array.from(this.a);} get length(){return this.a.length;}}
const fixed=v=>Math.round(v*65536);
function boundsOf(gs){let a=gs.filter(g=>g.contours.length);return [Math.min(...a.map(g=>g.bounds[0])),Math.min(...a.map(g=>g.bounds[1])),Math.max(...a.map(g=>g.bounds[2])),Math.max(...a.map(g=>g.bounds[3]))];}
function glyphBinary(g){if(!g.contours.length)return new Uint8Array(0);let w=new Writer(),pts=g.contours.flat(),idx=-1;w.i16(g.contours.length);for(let n of g.bounds)w.i16(n);for(let c of g.contours){idx+=c.length;w.u16(idx);}w.u16(0);for(let i=0;i<pts.length;i++)w.u8(i===0?0x41:1);for(let i=0;i<pts.length;i++)w.i16(pts[i][0]-(i?pts[i-1][0]:0));for(let i=0;i<pts.length;i++)w.i16(pts[i][1]-(i?pts[i-1][1]:0));return w.pad(2).out();}
function makeCmap(chars){let n=chars.length+1,segpow=2**Math.floor(Math.log2(n)),f=new Writer();f.u16(4).u16(16+8*n).u16(0).u16(2*n).u16(segpow*2).u16(Math.log2(segpow)).u16(n*2-2*segpow);for(const c of chars)f.u16(c.charCodeAt(0));f.u16(65535).u16(0);for(const c of chars)f.u16(c.charCodeAt(0));f.u16(65535);chars.forEach((c,i)=>f.i16(i+1-c.charCodeAt(0)));f.i16(1);f.zero(n*2);let w=new Writer();w.u16(0).u16(2).u16(0).u16(3).u32(20).u16(3).u16(1).u32(20).bytes(f.out());return w.out();}
const FONT_AXES=[['wght',100,500,900,256,'weight'],['wdth',65,100,155,257,'width'],['HGHT',350,700,1000,258,'cap']];
const AXIS_NAMES=['Weight','Width','Glyph height'];
const AXIS_VALUES=['Thin','Regular','Black','Condensed','Normal','Extended','Short','Standard','Tall'];
const FONT_VERSION='1.500';
function makeName(p,variable){
 const family=(p.family||'Cerbera').trim().slice(0,55)||'Cerbera';
 let style=variable?'Regular':`${p.weight<100?'Hairline':p.weight<200?'Thin':p.weight<350?'Light':p.weight<550?'Regular':p.weight<700?'Medium':p.weight<850?'Bold':'Black'}${p.width<85?' Condensed':p.width>115?' Extended':''}${p.slant?' Slanted':''}`;
 if(!variable&&p.style?.trim())style=p.style.trim().slice(0,40);
 const ff=variable?family+' Variable':family;
 const clean=s=>s.normalize('NFKD').replace(/[^A-Za-z0-9]/g,'');
 const fallback=s=>Array.from(s).reduce((h,ch)=>Math.imul(h^ch.codePointAt(0),16777619)>>>0,2166136261).toString(16);
 const prefix=(clean(family).slice(0,35)||'Cerbera'+fallback(family))+(variable?'Variable':'');
 const ps=prefix+'-'+(clean(style)||'Style'+fallback(style)).slice(0,62-prefix.length);
 const values={
  0:'Original parametric letterforms created in CERBERA Type Studio.',
  1:ff,2:style,3:FONT_VERSION+';CERB;'+ps,4:ff+' '+style,5:'Version '+FONT_VERSION,6:ps,
  9:'CERBERA Type Studio',16:ff,17:style
 };
 if(variable){
  values[25]=prefix;
  [...AXIS_NAMES,...AXIS_VALUES].forEach((name,i)=>values[256+i]=name);
 }
 const rec=Object.entries(values),w=new Writer(),data=new Writer();
 w.u16(0).u16(rec.length).u16(6+12*rec.length);
 for(const [id,s] of rec){
  const d=new Writer();for(let i=0;i<s.length;i++)d.u16(s.charCodeAt(i));
  w.u16(3).u16(1).u16(0x0409).u16(+id).u16(d.length).u16(data.length);
  data.bytes(d.out());
 }
 return w.bytes(data.out()).out();
}
// Name the default instance and six single-axis extremes. The full 27 masters
// remain in gvar, including the two- and three-axis interaction deltas.
function makeFvar(){
 const w=new Writer(),n=FONT_AXES.length;
 w.u16(1).u16(0).u16(16).u16(2).u16(n).u16(20).u16(1+2*n).u16(4+4*n);
 for(const [tag,min,def,max,id] of FONT_AXES)w.tag(tag).i32(fixed(min)).i32(fixed(def)).i32(fixed(max)).u16(0).u16(id);
 function instance(id,axis=-1,key=2){
  w.u16(id).u16(0);
  FONT_AXES.forEach((a,i)=>w.i32(fixed(a[i===axis?key:2])));
 }
 instance(2);
 FONT_AXES.forEach((_,i)=>{instance(259+3*i,i,1);instance(261+3*i,i,3);});
 return w.out();
}
function makeStat(){
 const n=FONT_AXES.length,count=3*n,w=new Writer();
 w.u16(1).u16(1).u16(8).u16(n).u32(20).u16(count).u32(20+8*n).u16(2);
 FONT_AXES.forEach(([tag,,,,id],i)=>w.tag(tag).u16(id).u16(i));
 for(let k=0;k<count;k++)w.u16(2*count+12*k);
 FONT_AXES.forEach((a,i)=>a.slice(1,4).forEach((v,j)=>{
  // Format 1. Omit the default axis label when composing a style name.
  w.u16(1).u16(i).u16(j===1?2:0).u16(259+3*i+j).i32(fixed(v));
 }));
 return w.out();
}
// OpenType ItemVariationStore with one data block and two signed regions.
// Each row holds the deltas below and above the named axis default.
function axisStore(axis,rows){
 const regions=new Writer().u16(FONT_AXES.length).u16(2);
 for(const side of [-1,1])for(const [tag] of FONT_AXES){
  const peak=tag===axis?side*16384:0;
  regions.i16(Math.min(peak,0)).i16(peak).i16(Math.max(peak,0));
 }
 const store=new Writer().u16(1).u32(12).u16(1).u32(12+regions.length).bytes(regions.out());
 store.u16(rows.length).u16(2).u16(2).u16(0).u16(1);
 for(const [left,right] of rows)store.i16(left).i16(right);
 return store.out();
}
function makeMvar(p){
 const metrics=cap=>{
  const {asc,des,gap}=verticalMetrics({...p,cap});
  return {cpht:cap,hasc:asc,hdsc:des,hlgp:gap,stro:Math.round(cap*.32),
          strs:Math.round(cap*.06),unds:Math.round(cap*.05),xhgt:Math.round(cap*p.xheight/100)};
 };
 const [lo,base,hi]=FONT_AXES[2].slice(1,4).map(metrics),tags=Object.keys(base).sort();
 const w=new Writer().u16(1).u16(0).u16(0).u16(8).u16(tags.length).u16(12+8*tags.length);
 tags.forEach((tag,i)=>w.tag(tag).u16(0).u16(i));
 return w.bytes(axisStore('HGHT',tags.map(k=>[lo[k]-base[k],hi[k]-base[k]]))).out();
}
function makeKerning(t,chars,p,variable){
 const gid=new Map(chars.map((c,i)=>[c,i+1])),pairs=[];
 const low={...p,width:FONT_AXES[1][1]},high={...p,width:FONT_AXES[1][3]};
 for(const [a,b] of new Set([...Object.keys(PAIRS),...Object.keys(p.customPairs||{})])){
  if(!gid.has(a)||!gid.has(b))continue;
  const v=kernValue(a,b,p);
  pairs.push([gid.get(a),gid.get(b),v,kernValue(a,b,low)-v,kernValue(a,b,high)-v]);
 }
 pairs.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
 if(!variable){
  // Legacy horizontal kern format 0 uses a 16-bit subtable length.
  const n=pairs.length,sr=2**Math.floor(Math.log2(n));
  if(14+6*n<=65535){
   const w=new Writer().u16(0).u16(1).u16(0).u16(14+6*n).u16(1);
   w.u16(n).u16(sr*6).u16(Math.log2(sr)).u16(n*6-sr*6);
   for(const [a,b,v] of pairs)w.u16(a).u16(b).i16(v);
   t.kern=w.out();
  }
 }else{
  const store=axisStore('wdth',pairs.map(pair=>pair.slice(3)));
  t.GDEF=new Writer().u16(1).u16(3).zero(10).u32(18).bytes(store).out();
 }
 // GPOS PairPos format 1. PairSet device offsets are relative to that set.
 const groups=new Map();
 pairs.forEach(([a,b,v],i)=>{
  if(!groups.has(a))groups.set(a,[]);
  groups.get(a).push([b,v,i]);
 });
 const subtables=[];
 let sets=[],size=14;
 function flush(){
  const n=sets.length,start=10+n*2;
  const sub=new Writer().u16(1).u16(start).u16(variable?0x44:4).u16(0).u16(n);
  let offset=start+4+n*2;
  for(const [,bytes] of sets){sub.u16(offset);offset+=bytes.length;}
  sub.u16(1).u16(n);
  for(const [a] of sets)sub.u16(a);
  for(const [,bytes] of sets)sub.bytes(bytes);
  subtables.push(sub.out());sets=[];size=14;
 }
 for(const [a,list] of groups){
  const set=new Writer().u16(list.length);
  let offset=2+6*list.length;
  for(const [b,v] of list){
   set.u16(b).i16(v);
   if(variable){set.u16(offset);offset+=6;}
  }
  if(variable)for(const [,,i] of list)set.u16(0).u16(i).u16(0x8000);
  if(size+set.length+4>65535)flush();
  sets.push([a,set.out()]);size+=set.length+4;
 }
 flush();
 // Large imported pair lists require 32-bit extension offsets.
 const n=subtables.length,lookup=new Writer().u16(1).u16(4).u16(n===1?2:9).u16(0).u16(n);
 if(n===1)lookup.u16(8);
 else{
  for(let i=0;i<n;i++)lookup.u16(6+2*n+8*i);
  let offset=8*n;
  for(const sub of subtables){lookup.u16(1).u16(2).u32(offset);offset+=sub.length-8;}
 }
 for(const sub of subtables)lookup.bytes(sub);
 const scripts=new Writer().u16(2).tag('DFLT').u16(14).tag('latn').u16(14);
 scripts.u16(4).u16(0).u16(0).u16(0xffff).u16(1).u16(0);
 const features=new Writer().u16(1).tag('kern').u16(8).u16(0).u16(1).u16(0);
 t.GPOS=new Writer().u32(0x10000).u16(10).u16(10+scripts.length).u16(10+scripts.length+features.length)
  .bytes(scripts.out()).bytes(features.out()).bytes(lookup.out()).out();
}
function coords(g){return [...g.contours.flat(),[0,0],[g.advance,0],[0,0],[0,0]];}
function packedDeltas(arr){let w=new Writer();for(let i=0;i<arr.length;){if(arr[i]===0){let j=i+1;while(j<arr.length&&j-i<64&&arr[j]===0)j++;w.u8(0x80|j-i-1);i=j;}else{let j=i+1;while(j<arr.length&&j-i<64&&arr[j]!==0)j++;w.u8(0x40|j-i-1);for(;i<j;i++)w.i16(arr[i]);}}return w.out();}
function variationData(base,masters){
 const b=coords(base),deltas=[],headers=new Writer(),data=new Writer();let count=0;
 for(const [region,g] of masters){let c=coords(g);if(c.length!==b.length)throw Error('Incompatible outline masters');let d=c.map((q,i)=>sub(q,b[i]));
  // Subtract all already encoded lower-dimensional contributions (Möbius inversion).
  for(const [prev,z] of deltas)if(prev.every((v,i)=>!v||v===region[i]))d=d.map((q,i)=>sub(q,z[i]));
  deltas.push([region,d]);if(!d.some(q=>q[0]||q[1]))continue;
  let aux=new Writer();aux.u8(0).bytes(packedDeltas(d.map(q=>q[0]))).bytes(packedDeltas(d.map(q=>q[1])));headers.u16(aux.length).u16(0xA000);for(const v of region)headers.i16(v*16384);data.bytes(aux.out());count++;
 }
 if(!count)return new Uint8Array(0);return new Writer().u16(count).u16(4+headers.length).bytes(headers.out()).bytes(data.out()).pad(2).out();
}
function makeGvar(chars,base,p,clip){
 const regions=[];for(const w of [-1,0,1])for(const d of [-1,0,1])for(const h of [-1,0,1])if(w||d||h)regions.push([w,d,h]);
 regions.sort((a,b)=>a.filter(Boolean).length-b.filter(Boolean).length);
 const masters=regions.map(region=>{let q={...p};FONT_AXES.forEach(([,min,def,max,,key],i)=>q[key]=region[i]<0?min:region[i]>0?max:def);return [region,q];});
 const data=new Writer(),offsets=[0];
 for(let i=0;i<base.length;i++){
  const ch=i?chars[i-1]:'\ufffd',shapes=new Map();
  const m=masters.map(([r,q])=>{
   if(ch.trim()&&!shapes.has(q.weight))shapes.set(q.weight,designShape(ch,q));
   const glyph=rawGlyph(ch,q,shapes.get(q.weight));
   clip.top=Math.max(clip.top,glyph.bounds[3]);
   clip.bottom=Math.min(clip.bottom,glyph.bounds[1]);
   return [r,glyph];
  });
  data.bytes(variationData(base[i],m));offsets.push(data.length);
 }
 let header=20+offsets.length*4,w=new Writer();w.u16(1).u16(0).u16(FONT_AXES.length).u16(0).u32(header).u16(base.length).u16(1).u32(header);for(let o of offsets)w.u32(o);return w.bytes(data.out()).out();
}
function checksum(a){let n=0;for(let i=0;i<a.length;i+=4)n=(n+(((a[i]||0)*0x1000000+((a[i+1]||0)<<16)+((a[i+2]||0)<<8)+(a[i+3]||0))>>>0))>>>0;return n;}
function sfnt(tables){let tags=Object.keys(tables).sort(),n=tags.length,pow=2**Math.floor(Math.log2(n)),h=new Writer();h.u32(0x10000).u16(n).u16(pow*16).u16(Math.log2(pow)).u16(n*16-pow*16);let off=12+n*16,headOff=0,body=new Writer();for(let tag of tags){let b=tables[tag];h.tag(tag).u32(checksum(b)).u32(off).u32(b.length);if(tag==='head')headOff=off;body.bytes(b).pad(4);off=12+n*16+body.length;}let out=h.bytes(body.out()).out();new DataView(out.buffer).setUint32(headOff+8,(0xB1B0AFBA-checksum(out))>>>0);return out;}
function buildFont(options,variable=false){let p=variable?{...options,weight:500,width:100,cap:700}:{...options},chars=CHARSET,gs=[rawGlyph('\ufffd',p),...chars.map(c=>rawGlyph(c,p))],n=gs.length,t={},g=new Writer(),loc=new Writer(),mt=new Writer();for(let glyph of gs){loc.u32(g.length);g.bytes(glyphBinary(glyph));mt.u16(glyph.advance).i16(glyph.bounds[0]);}loc.u32(g.length);t.glyf=g.out();t.loca=loc.out();t.hmtx=mt.out();let bb=boundsOf(gs),{asc,des,gap}=verticalMetrics(p);
 const clip={top:bb[3],bottom:bb[1]},ink=gs.filter(g=>g.contours.length);
 if(variable){
  t.fvar=makeFvar();t.STAT=makeStat();t.MVAR=makeMvar(p);
  t.gvar=makeGvar(chars,gs,p,clip);
 }
 let head=new Writer();head.u32(0x10000).u32(fixed(Number(FONT_VERSION))).u32(0).u32(0x5F0F3CF5).u16(3).u16(1000).u32(0).u32(3879964800).u32(0).u32(3879964800);bb.forEach(x=>head.i16(x));head.u16((p.weight>=700?1:0)|(p.slant?2:0)).u16(8).i16(2).i16(1).i16(0);t.head=head.out();
 let hhea=new Writer();hhea.u32(0x10000).i16(asc).i16(des).i16(gap).u16(Math.max(...gs.map(g=>g.advance))).i16(Math.min(...ink.map(g=>g.bounds[0]))).i16(Math.min(...ink.map(g=>g.advance-g.bounds[2]))).i16(Math.max(...ink.map(g=>g.bounds[2]))).i16(1000).i16(Math.round(Math.tan(p.slant*Math.PI/180)*1000)).i16(0).zero(8).i16(0).u16(n);t.hhea=hhea.out();
 let maxp=new Writer();maxp.u32(0x10000).u16(n).u16(Math.max(...gs.map(g=>g.contours.flat().length))).u16(Math.max(...gs.map(g=>g.contours.length))).u16(0).u16(0).u16(1).zero(16);t.maxp=maxp.out();
 const widthClass=[50,62.5,75,87.5,100,112.5,125,150,200]
  .reduce((best,v,i,all)=>Math.abs(v-p.width)<Math.abs(all[best]-p.width)?i:best,0)+1;
 let os=new Writer();os.u16(4).i16(Math.round(gs.reduce((a,g)=>a+g.advance,0)/n)).u16(clamp(Math.round(p.weight),1,1000)).u16(widthClass).u16(0);[650,600,0,75,650,600,0,350,Math.round(p.cap*.06),Math.round(p.cap*.32),0].forEach(v=>os.i16(v));os.bytes([2,11,6,9,2,2,2,2,2,4]);os.u32(0x80000007).u32(2).u32(0).u32(0).tag('CERB');let sel=0x80|(p.slant?1:0)|(p.weight>=700?32:0)|(!p.slant&&p.weight<700?64:0);os.u16(sel).u16(32).u16(Math.max(...chars.map(c=>c.charCodeAt(0)))).i16(asc).i16(des).i16(gap).u16(Math.max(0,clip.top)).u16(Math.max(0,-clip.bottom)).u32(1).u32(0).i16(Math.round(p.cap*p.xheight/100)).i16(p.cap).u16(0).u16(32).u16(2);t['OS/2']=os.out();
 let post=new Writer();post.u32(0x30000).i32(fixed(-p.slant)).i16(-80).i16(Math.round(p.cap*.05)).u32(0).zero(16);t.post=post.out();t.cmap=makeCmap(chars);t.name=makeName(p,variable);if(p.kern||p.fixedPairs?.length)makeKerning(t,chars,p,variable);return sfnt(t);
}
// Studio UI; project state stays local. The preview and font exports use the same outlines.
const $=id=>document.getElementById(id),copy=o=>JSON.parse(JSON.stringify(o));
const ranges={weight:[0,900,1,'','Hairline','Black'],width:[65,155,1,'%','Condensed','Expanded'],curve:[0,100,1,'%','Digital','Rounded'],contrast:[-60,60,1,'%','Horizontal','Vertical'],slant:[-18,18,1,'°','Reverse','Forward'],crossbar:[32,68,1,'%','Low','High'],aperture:[15,85,1,'%','Closed','Open'],cap:[350,1000,5,'u','Short','Tall'],baseline:[-150,150,1,'u','Lower','Raise'],xheight:[52,87,1,'%','Low','High'],ascender:[90,115,1,'%','Short','Tall'],descender:[15,40,1,'%','Short','Long'],tracking:[-35,115,1,'u','Tight','Open'],wordspace:[20,90,1,'%','Narrow','Wide'],lineheight:[100,180,1,'%','Compact','Loose'],kern:[0,160,1,'%','Off','Strong'],size:[0,900,1,'px'],ovwidth:[70,140,1,'%','Narrow','Wide'],ovheight:[50,150,1,'%','Short','Tall'],ovtracking:[-45,100,1,'u','Tight','Open'],ovbaseline:[-80,80,1,'u','Lower','Raise']};
const options={terminal:['square','chamfer','round'],aform:['open','cross','split'],bform:['closed','open'],rform:['open','closed'],zero:['slash','plain','dot'],caseMode:['mixed','small'],numerals:['tabular','proportional'],align:['left','center','right']};
const labels={size:'Preview size',weight:'Stroke weight',width:'Width / stretch',curve:'Corner curvature',contrast:'Stroke contrast',slant:'Slant',crossbar:'Crossbar height',aperture:'Aperture',cap:'Glyph height / cap height',baseline:'Baseline / cap base',xheight:'x-height',ascender:'Ascender height',descender:'Descender depth',tracking:'Letter spacing',wordspace:'Word spacing',lineheight:'Line height',kern:'Kerning strength',ovwidth:'Glyph width',ovheight:'Glyph height',ovtracking:'Extra tracking',ovbaseline:'Vertical shift'};
const choiceLabels={terminal:['Square','Chamfered','Rounded'],aform:['Open apex','Full crossbar','Split bar'],bform:['Closed bowls','Open upper bowl'],rform:['Open upper stem','Closed stem'],zero:['Slashed','Plain','Dotted'],caseMode:['Mixed case','Small capitals'],numerals:['Tabular','Proportional']};
const samples={display:DEFAULT.sample,alphabet:'ABCDEFGHIJKLM\nNOPQRSTUVWXYZ',numbers:'0123456789\n+- = / 2049',mixed:'The quick brown fox\njumps over the lazy dog.',latvian:'Ā Č Ē Ģ Ī Ķ Ļ Ņ Š Ū Ž\nÄ Ö Ü É È À Ñ Á',pairs:'AV AW AY TA VA\nTo Ta Te Ty Yo WA'};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function limitedValue(key,n){
 const [lo,hi]=ranges[key];
 return clamp(key==='size'||key==='weight'?Math.round(n):n,lo,hi);
}
function sanitise(src){const p=copy(DEFAULT);if(!src||typeof src!=='object')return p;
 for(const [k,r] of Object.entries(ranges)){if(k.startsWith('ov'))continue;if((k==='size'||k==='weight')&&typeof src[k]!=='number')continue;const n=Number(src[k]);if(src[k]!=null&&src[k]!==''&&Number.isFinite(n))p[k]=limitedValue(k,n);}
 for(const [k,a] of Object.entries(options))if(a.includes(src[k]))p[k]=src[k];
 for(const k of ['sample','family','style'])if(typeof src[k]==='string')p[k]=src[k].slice(0,k==='sample'?1600:k==='family'?55:40);
 for(const k of ['guides','fit','overridesEnabled'])if(typeof src[k]==='boolean')p[k]=src[k];for(const k of ['ink','paper'])if(typeof src[k]==='string'&&/^#[a-fA-F0-9]{6}$/.test(src[k]))p[k]=src[k];
 for(const [c,v] of Object.entries(src.overrides&&typeof src.overrides==='object'?src.overrides:{})){if(CHARSET.includes(c)&&c.trim()&&v&&typeof v==='object'){p.overrides[c]={width:clamp(Number(v.width)||100,70,140),height:clamp(Number(v.height)||100,50,150),tracking:clamp(Number(v.tracking)||0,-45,100),baseline:clamp(Number(v.baseline)||0,-80,80)};if(validVector(v.vector))p.overrides[c].vector=copy(v.vector);}}
 for(const [k,v] of Object.entries(src.customPairs&&typeof src.customPairs==='object'?src.customPairs:{}))if(k.length===2&&[...k].every(c=>CHARSET.includes(c))&&Number.isFinite(Number(v)))p.customPairs[k]=clamp(Number(v),-220,220);
 if(src.fixedPairs?.length)p.fixedPairs=[...new Set(src.fixedPairs)].filter(k=>k in p.customPairs).sort();
 if(src.spacing&&Object.keys(src.spacing).length)p.spacing={...src.spacing};
 return p;
}
const macBridge=window.webkit?.messageHandlers?.cerbera;
const macRequest=(action,body={})=>macBridge.postMessage({action,...body});
let persistenceSequence=0;
function persistState(s){
 const seq=++persistenceSequence;
 const report=t=>{if(seq===persistenceSequence)$('statusText').textContent=t;};
 if(macBridge)macRequest('autosave',{json:s}).then(()=>report('Draft saved locally')).catch(()=>report('Autosave unavailable'));
 else try{localStorage.setItem('cerbera-studio-v1',s);report('Saved locally');}catch(e){report('Local workspace');}
}
const record=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
const finite=v=>typeof v==='number'&&Number.isFinite(v);
function checkedSettings(src){
 if(!record(src)||!Object.keys(src).some(k=>Object.hasOwnProperty.call(DEFAULT,k)))throw Error('Missing design settings.');
 const invalid=()=>{throw Error('Invalid project settings. The current design was kept.');};
 for(const [k,v] of Object.entries(src)){
  if(k in ranges&&!k.startsWith('ov')&&!finite(v))invalid();
  if(Object.prototype.hasOwnProperty.call(options,k)&&!options[k].includes(v))invalid();
  if(['fit','guides','overridesEnabled'].includes(k)&&typeof v!=='boolean')invalid();
  if(['family','style','sample'].includes(k)&&(typeof v!=='string'||v.length>(k==='sample'?1600:k==='family'?55:40)))invalid();
  if(['ink','paper'].includes(k)&&(typeof v!=='string'||!/^#[0-9a-f]{6}$/i.test(v)))invalid();
 }
 if('overrides' in src){
  if(!record(src.overrides))invalid();
  for(const [c,fields] of Object.entries(src.overrides)){
   if(!CHARSET.includes(c)||!c.trim()||!record(fields))invalid();
   for(const [k,v] of Object.entries(fields))if(k==='vector'?!validVector(v):(!['width','height','tracking','baseline'].includes(k)||!finite(v)))invalid();
  }
 }
 if('customPairs' in src){
  if(!record(src.customPairs))invalid();
  for(const [k,v] of Object.entries(src.customPairs))if([...k].length!==2||![...k].every(c=>CHARSET.includes(c))||!finite(v))invalid();
 }
 if('fixedPairs' in src&&(!Array.isArray(src.fixedPairs)||src.fixedPairs.some(k=>typeof k!=='string'||!Object.prototype.hasOwnProperty.call(src.customPairs||{},k))))invalid();
 if('spacing' in src){
  if(!record(src.spacing)||typeof src.sample!=='string')invalid();
  const a=sampleChars(src.sample);
  for(const [key,n] of Object.entries(src.spacing)){
   const i=Number(key);
   if(!Number.isInteger(i)||i<0||String(i)!==key||i+1>=a.length||a[i]==='\n'||a[i+1]==='\n'||!Number.isInteger(n)||Math.abs(n)>220)invalid();
  }
 }
 return sanitise(src);
}
function decodeProject(json){
 const obj=typeof json==='string'?JSON.parse(json):json;
 if(!record(obj)||obj.format!=='cerbera-studio')throw Error('Choose a CERBERA project.');
 if(![1,2,3,4].includes(obj.version))throw Error('Unsupported project version.');
 return checkedSettings(obj.settings);
}
let state=copy(DEFAULT),recoveryFailed=false;
try{
 const saved=macBridge?window.__cerberaSaved:localStorage.getItem('cerbera-studio-v1');
 if(saved){
  state=checkedSettings(JSON.parse(saved));
 }
}catch(e){recoveryFailed=!!macBridge;}
let history=[copy(state)],cursor=0,tab='shape',mode='tester',filter='caps',selected='A',format='static',renderPending=false,toastTimer,modalReturn=null;
let pinnedSection=null,hoverSection=null,editUnlocked=false,clearArmed=false,extendedPinned=false,extendedOpen=false,reference=copy(state),focusMode=false;
const OV_DEFAULT={width:100,height:100,tracking:0,baseline:0};
const hasOverride=c=>Object.entries(state.overrides[c]||{}).some(([k,v])=>v!==OV_DEFAULT[k]);
const overrideChars=()=>Object.keys(state.overrides).filter(hasOverride);
const GROUPS={geometry:['contrast','slant','crossbar','aperture','terminal'],metrics:['baseline','xheight','ascender','descender','wordspace','lineheight','kern'],variants:['aform','bform','rform','zero','caseMode','numerals']};
const PRESET_KEYS=['weight','width','curve','crossbar','contrast','tracking','terminal','aform','bform','rform','slant','aperture'];
function presetState(p,n){return {...p,...Object.fromEntries(PRESET_KEYS.map(k=>[k,DEFAULT[k]])),...PRESETS[n]};}
function lockEdits(){if(editor){editor=null;queueRender();}editUnlocked=false;clearArmed=false;}
// The companion preview is session UI only. It never writes to the design,
// the undo stack, the user's sample or the TrueType and artwork renderers.
const companionFamilies=[
 ['IBM Plex Sans','Everyday text','Its compact lowercase supports a wide headline.'],
 ['Source Serif 4 Italic','Editorial','A true italic gives quotations a softer rhythm.'],
 ['Barlow Semi Condensed','Signage','A matching cap height in a much narrower line.'],
 ['Source Sans 3','Captions','Open forms keep longer captions legible.'],
 ['Inter','Interface','Tall lowercase letters work well in controls.'],
 ['IBM Plex Mono','Technical data','Fixed advances align figures and measurements.']
];
function defaultCompanion(){
 return {open:null,face:'auto',weight:'auto',text:'',all:false,editing:false};
}
let companion=defaultCompanion(),companionLayout=null,companionIsLive=false;
function companionChoice(){
 if(mode==='inspector'){
  if(/[0-9+×%€$£=]/.test(selected))return 5;
  if(state.weight>=700)return 2;
  if(/\p{Ll}/u.test(selected))return 3;
  return 0;
 }
 if(state.sample===DEFAULT.sample)return 1;
 if(/[0-9]/.test(state.sample)&&!/[A-Za-z]/.test(state.sample))return 5;
 if(state.weight>=700)return 2;
 return state.sample.length>65?3:0;
}
function companionContext(){
 const words=state.sample.normalize('NFC').match(/[\p{L}\p{N}]+/gu)||[];
 const short=words.filter(w=>w.length<=10&&[...w].every(c=>CHARSET.includes(c)));
 if(mode!=='inspector')return short[0]||'CERBERA';
 const ch=selected;
 const found=short.find(word=>word.includes(ch)&&word.length>1);
 if(found)return found;
 if(/\d/.test(ch))return '2026'.includes(ch)?'2026':'20'+ch+'6';
 if(/\p{L}/u.test(ch)){
  const latin=['CERBERA','FRAME','VECTOR','STUDIO','QUARTZ','KELVIN','GLYPH','INDEX','WAVE','JAZZ','BALANCE','FORM','RĪGA','MÜNCHEN','CAFÉ','ZÜRICH'];
  const upper=ch===ch.toUpperCase();
  for(const entry of latin){
   const word=upper?entry:entry.toLowerCase();
   if(word.includes(ch)&&[...word].every(c=>CHARSET.includes(c)))return word;
  }
  return upper?'H'+ch+'O':'n'+ch+'o';
 }
 return '2'+ch+'6';
}
function companionSample(){
 if(companion.text.trim())return companion.text;
 if(mode==='inspector'){
  if(/[0-9+×%€$£=]/.test(selected))return 'Series 06   /   120 × 80 mm';
  return 'Form follows function.';
 }
 if(state.sample===DEFAULT.sample)return DEFAULT.sample.split('\n')[1];
 const lines=state.sample.trim().split(/\n+/);
 const source=(lines.length>1?lines.slice(1).join(' '):lines[0]).trim();
 if(source.length<3)return 'Form follows function.';
 return [...source].slice(0,120).join('')+([...source].length>120?'…':'');
}
function companionStyle(el,index,weight){
 el.style.fontFamily='Companion'+index+', sans-serif';
 el.style.fontStyle=index===1?'italic':'normal';
 el.style.fontWeight=String(weight);
}
function companionDrawWord(live){
 if(!companionLayout||$('companionPanel').hidden)return;
 const {items,word}=companionLayout;
 let d='',left=Infinity,right=-Infinity,bottom=Infinity,top=-Infinity;
 for(const t of items){
  const contours=live&&t.ch===selected?live:t.glyph.contours;
  d+=pathData(contours,t.x);
  for(const c of contours)for(const [x,y] of c){
   left=Math.min(left,x+t.x);right=Math.max(right,x+t.x);
   bottom=Math.min(bottom,y);top=Math.max(top,y);
  }
 }
 const svg=$('companionWord');
 svg.dataset.word=word;
 svg.setAttribute('aria-label',word+' in CERBERA, weight '+state.weight);
 svg.setAttribute('viewBox',[left-5,-top-5,right-left+10,top-bottom+10].join(' '));
 svg.firstElementChild.setAttribute('d',d);
 companionIsLive=!!live;
}
function companionRender(){
 const visible=companion.open??(mode==='inspector');
 const canShow=visible&&!focusMode;
 const auto=companionChoice(),face=companion.face==='auto'?auto:+companion.face;
 const preferred=face===2||face===5?500:400;
 const weight=companion.weight==='auto'?preferred:+companion.weight;
 const [name,role,note]=companionFamilies[face];
 $('companionToggle').setAttribute('aria-expanded',String(visible));
 $('companionPanel').hidden=$('companionTools').hidden=!visible;
 $('companionSummary').hidden=visible;
 $('companionSummary').textContent=(companion.face==='auto'?'Suggested · ':'')+name+'  /  '+weight;
 $('stage').parentElement.classList.toggle('with-pairing',canShow);
 $('stage').parentElement.classList.toggle('with-six',canShow&&companion.all);
 if(!canShow){companionLayout=null;companionIsLive=false;return;}
 const dropdown=$('companionFace'),weights=$('companionWeight');
 dropdown.options[0].textContent='Auto · '+companionFamilies[auto][0];
 weights.options[0].textContent='Auto '+preferred;
 dropdown.value=companion.face;weights.value=companion.weight;
 $('companionAll').setAttribute('aria-pressed',String(companion.all));
 $('companionGrid').hidden=!companion.all;
 $('companionEdit').setAttribute('aria-expanded',String(companion.editing));
 $('companionFields').hidden=!companion.editing;
 $('companionEdit').textContent=companion.editing?'Done':'Edit text';
 if($('companionCopy').value!==companion.text)$('companionCopy').value=companion.text;
 const text=companionSample(),word=companionContext(),preview=$('companionPreview');
 preview.style.color=state.ink;preview.style.background=state.paper;
 preview.style.setProperty('--divider',state.ink+'36');
 $('companionLabel').textContent='CERBERA  /  '+state.weight+(mode==='inspector'?'  ·  '+selected:'');
 $('companionUse').textContent=name+'  /  '+weight+'  ·  '+role;
 $('companionUse').title=note;
 $('companionLine').textContent=text;
 companionStyle($('companionLine'),face,weight);
 // An isolated word uses the family's real pair table. Local spacing in a
 // passage is confined to that passage, even if it matches the proof word.
 const line=layout(word,{...state,spacing:null}).lines[0];
 companionLayout={word,items:line.items};
 companionDrawWord();
 if(companion.all)for(const [i,button] of [...$('companionGrid').children].entries()){
  button.setAttribute('aria-pressed',String(i===face));
  button.lastElementChild.textContent=text;
  companionStyle(button.lastElementChild,i,weight);
 }
}
function bindCompanions(){
 for(const [i,[name,role,note]] of companionFamilies.entries()){
  $('companionFace').add(new Option(name,String(i)));
  const button=document.createElement('button');
  button.title=note;
  button.dataset.companion=String(i);
  const title=document.createElement('span'),copy=document.createElement('span');
  title.className='cp-name';title.textContent=name+'  ·  '+role;
  copy.className='cp-text';button.append(title,copy);
  button.onclick=()=>{
   // Keep comparison style and text unchanged across the six options.
   companion.weight=$('companionLine').style.fontWeight;companion.face=String(i);
   companionRender();
  };
  $('companionGrid').append(button);
 }
 $('companionToggle').onclick=()=>{
  companion.open=$('companionPanel').hidden;companionRender();
 };
 $('companionFace').onchange=e=>{companion.face=e.target.value;companionRender();};
 $('companionWeight').onchange=e=>{companion.weight=e.target.value;companionRender();};
 $('companionAll').onclick=()=>{
  companion.all=!companion.all;companionRender();
  if(companion.all)$('companionGrid').scrollIntoView({block:'nearest'});
  else if(editor)$('stage').scrollIntoView({block:'nearest'});
 };
 $('companionEdit').onclick=()=>{
  companion.editing=!companion.editing;companionRender();
  if(companion.editing)$('companionCopy').focus();
 };
 $('companionCopy').oninput=e=>{companion.text=e.target.value;companionRender();};
 $('companionCopy').onkeydown=e=>{
  if((e.key==='Enter'||e.key==='Escape')&&!e.isComposing){
   e.stopPropagation();e.preventDefault();companion.editing=false;companionRender();$('companionEdit').focus({preventScroll:true});
  }
 };
 $('companionDefault').onclick=()=>{companion.text='';companionRender();$('companionCopy').focus();};
}
bindCompanions();

function resetWorkspaceUI(){companion=defaultCompanion();textRange=null;tab='shape';spacingScope='pair';activePair='RB';clearTimeout(typingTimer);setFocus(false);lockEdits();pinnedSection=null;hoverSection=null;reference=copy(state);selected='A';filter='caps';setLibraryFilter('caps');setMode('tester');closeExtended();}

// Reset records are session-only. They never enter projects or recovery data.
const resetRecords=new WeakMap();
function outputSettings(){
 return {reference:copy(reference),pairing:copy(companion),format,transparent:$('transparentExport').checked,png:$('pngWidth').value};
}
function restoreOutputSettings(settings){
 companion=copy(settings.pairing);
 reference=copy(settings.reference);format=settings.format;
 $('transparentExport').checked=settings.transparent;$('pngWidth').value=settings.png;
}
function resetAllSettings(){
 if(!$('helpModal').hidden||!$('exportModal').hidden)return;
 // A native menu item may run while a numeric or text field is still editing.
 document.activeElement?.blur();flush();
 const before=outputSettings(),previous=history[cursor];
 state=copy(DEFAULT);
 resetWorkspaceUI();
 format='static';$('transparentExport').checked=true;$('pngWidth').value='3000';
 renderControls();syncUI();queueRender();
 const after=outputSettings();
 commit(JSON.stringify(before)!==JSON.stringify(after));
 if(history[cursor]!==previous)resetRecords.set(history[cursor],{before,after});
 document.querySelector('.sidebar').scrollTop=0;
 window.scrollTo(0,0);
 toast(history[cursor]!==previous?'All settings reset · Undo with ⌘Z.':'All settings restored.');
}
function commit(force=false){let s=JSON.stringify(state);if(force===true||s!==JSON.stringify(history[cursor])){history=history.slice(0,cursor+1);history.push(copy(state));if(history.length>80)history.shift();cursor=history.length-1;}persistState(s);syncHistory();}
function syncHistory(){$('undoBtn').disabled=cursor<=0;$('redoBtn').disabled=cursor>=history.length-1;}
function restore(i){clearTimeout(typingTimer);if(i<0||i>=history.length)return;
 const reset=resetRecords.get(history[Math.max(cursor,i)]);
 if(reset)restoreOutputSettings(i<cursor?reset.before:reset.after);
 cursor=i;if(state.sample!==history[cursor].sample)textRange=null;state=copy(history[cursor]);lockEdits();persistState(JSON.stringify(state));renderControls();syncUI();queueRender();syncHistory();}
function update(patch,save=true){if('sample' in patch&&patch.sample!==state.sample){delete state.spacing;textRange=null;}Object.assign(state,patch);syncUI();queueRender();if(save)commit();}
function setTab(t){tab=t;pinnedSection=t==='metrics'?'metrics':t==='glyph'?'variants':null;hoverSection=null;renderControls();}
function indicateChoice(button,active){button.classList.toggle('active',active);button.setAttribute('aria-pressed',String(active));}
function setMode(m){if(m!=='inspector'&&editUnlocked){lockEdits();renderControls();}mode=m;document.querySelectorAll('[data-mode]').forEach(b=>indicateChoice(b,b.dataset.mode===m));$('stageTitle').textContent=m==='tester'?'Live specimen':m==='inspector'?'Glyph inspection · read only':'Compare designs';$('samplePanel').classList.toggle('hidden',m==='inspector');syncScope();queueRender();}
function val(k){if(k.startsWith('ov'))return state.overrides[selected]?.[k.slice(2)]??OV_DEFAULT[k.slice(2)];return state[k];}
function put(k,v){if(k.startsWith('ov')){if(!editUnlocked||!state.overridesEnabled||mode!=='inspector'||pinnedSection!=='individual'||focusMode)return false;let o={...OV_DEFAULT,...state.overrides[selected]};o[k.slice(2)]=v;if(editor?.view?.fitted)editor.view=null;if(!o.vector&&Object.keys(OV_DEFAULT).every(k=>o[k]===OV_DEFAULT[k]))delete state.overrides[selected];else state.overrides[selected]=o;}else state[k]=v;return true;}
function slider(k){let r=ranges[k],v=val(k),pr=(v-r[0])/(r[1]-r[0])*100;return `<div class="control"><div class="control-top"><label for="r-${k}">${labels[k]}</label><span class="valuebox"><input type="number" id="n-${k}" title="${labels[k]} · ${r[0]}–${r[1]}${r[3]}" aria-label="${labels[k]} value" data-num="${k}" min="${r[0]}" max="${r[1]}" step="${r[2]}" value="${v}">${r[3]}</span></div><input type="range" class="range" id="r-${k}" data-range="${k}" min="${r[0]}" max="${r[1]}" step="${r[2]}" value="${v}" style="--progress:${pr}%"><div class="range-ends"><span>${r[4]||r[0]}</span><span>${r[5]||r[1]}</span></div></div>`;}
function choice(k,title){return `<div class="selectrow"><label for="s-${k}">${title}</label><select class="select" id="s-${k}" data-choice="${k}">${options[k].map((x,i)=>`<option value="${x}" ${state[k]===x?'selected':''}>${choiceLabels[k]?.[i]||x}</option>`).join('')}</select></div>`;}
function accordion(id,title,inner,detail=''){
 return `<section class="accordion" data-section="${id}"><h3><button type="button" class="accordion-head" id="head-${id}" title="Hover to reveal · click to keep open" data-accordion="${id}" aria-expanded="false" aria-controls="body-${id}"><span>${title}</span><span class="accordion-tail"><span class="section-meta">${detail}</span><span class="chevron" aria-hidden="true">⌄</span></span></button></h3><div class="accordion-body" role="region" aria-labelledby="head-${id}" id="body-${id}" hidden>${inner}</div></section>`;
}
function sectionReset(id){return `<button class="text-action" data-reset-section="${id}">Reset section</button>`;}
function armClear(on){
 clearArmed=on;
 const b=$('clearOverrides');
 if(b)b.textContent=on?'Confirm clear all (undoable)':'Clear all overrides';
}
function auditMarkup(){const exceptions=overrideChars(),waiting=exceptions.filter(c=>inactiveVector(c));return `${waiting.length?'<p class="point-warning">Points paused for a different letterform · '+waiting.map(esc).join(' ')+'</p>':''}<div class="scope-note"><strong>${exceptions.length?exceptions.length+' customised glyph'+(exceptions.length===1?'':'s'):'No individual overrides'}</strong><p>${exceptions.length?'Pause exceptions to compare or export a strictly family-wide design. The original adjustments are retained.':'All glyphs inherit the family settings.'}</p></div>${exceptions.length||!state.overridesEnabled?'<label class="checkline"><input id="applyOverrides" type="checkbox" '+(state.overridesEnabled?'checked':'')+'> Apply individual overrides</label>':''}${exceptions.length?'<div class="exception-list">'+exceptions.map(c=>`<button data-audit-glyph="${esc(c)}" title="Inspect ${esc(c)}">${esc(c)}</button>`).join('')+'</div><button id="clearOverrides" class="text-action">'+(clearArmed?'Confirm clear all (undoable)':'Clear all overrides')+'</button>':''}`;}
function refreshAudit(){const body=$("body-exceptions");if(body)body.innerHTML=auditMarkup();const line=document.querySelector(".selected-line span:last-child");if(line)line.textContent=hasOverride(selected)?"Custom":"Inherits family";}
// Vector editor. A transient drag is composited on the canvas. Only pointerup
// writes the exception, which makes the entire gesture a single Undo step.
let editor=null;
const pointTools={
 move:['Move','Drag a node, shift-click to extend, or drag a box. Double-click a node for its contour.'],
 pull:['Pull','Drag to pull nearby points. Radius sets the reach of the soft brush.'],
 curve:['Curve','Drag a straight edge to bow it. Its ends stay fixed. Move refines the new points.'],
 bend:['Bend','Drag up or sideways to bow the selection or the whole glyph around its centre.'],
 tilt:['Tilt','Drag sideways to shear the selection or the whole glyph. The bottom stays fixed.'],
 rotate:['Rotate','Drag around the centre to rotate. Hold Shift to snap to 15° steps.'],
 scale:['Scale','Drag away from the centre to enlarge, or towards it to reduce. Hold Shift to stretch one axis.'],
 pan:['Pan','Drag to pan. Use + and − to zoom around the selection. Fit resets the view.']
};
function canEditPoints(){
 return editUnlocked&&state.overridesEnabled&&!focusMode&&mode==='inspector'&&pinnedSection==='individual';
}
function vectorBase(){
 const ov={...OV_DEFAULT,...state.overrides[selected]};
 delete ov.vector;
 const glyph=rawGlyph(selected,{...state,overrides:{...state.overrides,[selected]:ov}});
 return {glyph,key:vectorKey(selected,state,glyph.contours),basis:vectorBasis(state,ov)};
}
function inactiveVector(c,p=state){
 const v=p.overrides[c]?.vector;
 return !!v&&v.topology!==vectorKey(c,p,designShape(c,p).contours);
}
function pointEntry(){
 return '<button id="editPoints" class="unlock"><svg viewBox="0 0 20 18" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M3 13Q4 4 16 4"/><rect x="1" y="12" width="4" height="4"/><rect x="14" y="2" width="4" height="4"/></svg>Edit vector points</button>';
}
function startPoints(){
 if(!canEditPoints())return;
 editor={ch:selected,tool:'move',sel:new Set(),radius:210,snap:false,view:null,drag:null};
 render();
 const card=$('stage').parentElement.getBoundingClientRect();
 const head=document.querySelector('.header').getBoundingClientRect();
 if(card.top<head.bottom||card.bottom>innerHeight)window.scrollBy(0,card.top-head.bottom-8);
 $('pointCanvas')?.focus({preventScroll:true});
}
function pointModel(){
 const base=vectorBase(),v=state.overrides[selected]?.vector;
 const active=v&&v.topology===base.key?v:{topology:base.key,splits:[],deltas:[]};
 const contours=vectorContours(base.glyph.contours,active,base.basis);
 const pts=contours.flat(),nodes=[],edges=[],groups=new Map();
 let source=0,idx=0;
 for(let ci=0;ci<contours.length;ci++){
  const first=idx,n=contours[ci].length;
  for(let k=0;k<base.glyph.contours[ci].length;k++,source++){
   const count=active.splits.includes(source)?VECTOR_STEPS:1,edge={source,start:idx,count};
   edges.push(edge);
   for(let j=0;j<count;j++,idx++){
    const key=pts[idx].join(',');
    if(!groups.has(key))groups.set(key,[]);
    const cluster=groups.get(key);cluster.push(idx);
    nodes.push({ci,cluster,edge,prev:first+(idx-first+n-1)%n,next:first+(idx-first+1)%n});
   }
  }
 }
 return {...base,v:active,pts,nodes,edges,contours,blocked:!!v&&v!==active};
}
function pointFrame(pts){
 let x=pts.map(q=>q[0]),y=pts.map(q=>q[1]);
 const l=Math.min(...x),r=Math.max(...x),b=Math.min(...y),t=Math.max(...y);
 return {l,r,b,t,w:r-l,h:t-b,centre:[(l+r)/2,(b+t)/2]};
}
function fitPoints(m){
 const f=pointFrame([...m.pts,[0,0],[m.glyph.advance,state.cap+state.baseline]]);
 editor.view={centre:f.centre,w:f.w+162,h:f.h+162,zoom:1,fitted:true};
}
function pointShell(){
 const tools=Object.entries(pointTools).map(([k,[label,tip]])=>'<button class="tool" data-vector="'+k+'" title="'+tip+'">'+label+'</button>').join('');
 $('stage').innerHTML='<div id="pointEditor" class="point-editor" role="group" aria-label="Vector editor">'+
 '<div class="point-bar"><strong>'+esc(selected)+'</strong>'+tools+'<span class="spacer"></span><button class="primary" data-vector="done">Done</button></div>'+
 '<svg id="pointCanvas" tabindex="0" role="application" aria-label="Edit outline of '+esc(selected)+'. Bracket keys cycle points. Arrow keys move the selection." xmlns="http://www.w3.org/2000/svg"></svg>'+
 '<div class="point-foot"><button data-vector="all">All</button><button data-vector="none">None</button><button data-vector="smooth" title="Soften the selected corners along their contour">Smooth</button>'+
 '<label id="pointReach" hidden>Radius <input type="number" min="10" max="1400" id="pointRadius" value="210"></label>'+
 '<label>X <input aria-label="Selection centre X" type="number" id="pointX"></label><label>Y <input aria-label="Selection centre Y" type="number" id="pointY"></label>'+
 '<label title="Snap movement to steps of ten font units"><input type="checkbox" id="pointSnap">Snap</label>'+
 '<span class="spacer"></span><button data-vector="out" aria-label="Zoom out">−</button><button data-vector="fit" title="Fit outline">Fit</button><button data-vector="in" aria-label="Zoom in">+</button>'+
 '<button data-vector="reset" title="Keep width, height, tracking and vertical shift">Reset points</button></div>'+
 '<div class="point-note"><span class="point-readout" id="pointStats"></span> <span id="pointHint"></span></div></div>';
}
function renderPoints(){
 if(!$('pointEditor'))pointShell();
 const e=editor,m=pointModel();
 e.model=m;
 if(!e.view)fitPoints(m);
 if(m.blocked)e.sel.clear();
 drawPoints();
}
function pointUnits(){
 const q=$('pointCanvas').getScreenCTM();
 return q&&q.a>0?1/q.a:1;
}
function drawPoints(live){
 const e=editor,svg=$('pointCanvas');
 if(!e||!svg)return;
 const m=e.model,cs=live||m.contours,pts=cs.flat(),v=e.view,w=v.w/v.zoom,h=v.h/v.zoom,[cx,cy]=v.centre;
 svg.setAttribute('viewBox',[cx-w/2,-cy-h/2,w,h].join(' '));
 svg.dataset.tool=e.tool;
 const unit=pointUnits(),b=unit*svg.clientWidth/2+1,t=unit*svg.clientHeight/2+1;
 let content='<defs><pattern id="unitGrid" width="50" height="50" patternUnits="userSpaceOnUse"><path d="M50 0H0V50" stroke="#292a2e" fill="none" stroke-width="'+unit+'"/></pattern></defs>';
 content+='<rect x="'+(cx-b)+'" y="'+(-cy-t)+'" width="'+(2*b)+'" height="'+(2*t)+'" fill="url(#unitGrid)"/>';
 for(const y of [0,state.cap+state.baseline,state.cap*state.xheight/100+state.baseline])
  content+='<path class="'+(y?'guide':'axis')+'" d="M'+(cx-b)+' '+(-y)+'h'+2*b+'"/>';
 for(const x of [0,m.glyph.advance])content+='<path class="guide" d="M'+x+' '+(-cy-t)+'v'+2*t+'"/>';
 content+='<path class="outline" d="'+pathData(cs)+'"/>';
 const seen=new Set(),sel=e.sel;
 if(!m.blocked)pts.forEach(([x,y],i)=>{
  const key=x+','+y;
  if(seen.has(key))return;
  seen.add(key);
  const picked=sel.has(i);
  content+='<circle data-node="'+i+'" class="'+(picked?'picked':'')+'" cx="'+x+'" cy="'+(-y)+'" r="'+(picked?4.5:3.1)*unit+'"/>';
 });
 if(e.drag?.box){
  const [a,c]=e.drag.start,[x,y]=e.drag.box;
  content+='<rect fill="#fa704521" stroke="#fa7045" stroke-width="'+unit+'" x="'+Math.min(a,x)+'" y="'+(-Math.max(c,y))+'" width="'+Math.abs(a-x)+'" height="'+Math.abs(c-y)+'"/>';
 }
 if(e.tool==='pull')content+='<circle id="pullReach" r="'+e.radius+'" fill="#fa704510" stroke="#fa7045" stroke-dasharray="'+unit*4+' '+unit*4+'" stroke-width="'+unit+'" pointer-events="none" visibility="hidden"/>';
 svg.innerHTML=content;
 if(live||companionIsLive)companionDrawWord(live);
 const centres=[...sel].map(i=>pts[i]).filter(Boolean),mid=centres.length?pointFrame(centres).centre:null;
 for(const [i,k] of ['pointX','pointY'].entries()){
  const el=$(k);el.disabled=!mid;
  if(document.activeElement!==el)el.value=mid?mid[i]:'';
 }
 for(const btn of document.querySelectorAll('[data-vector]')){
  const k=btn.dataset.vector;
  if(k in pointTools)indicateChoice(btn,k===e.tool);
  btn.disabled=k==='reset'?!state.overrides[selected]?.vector:m.blocked?!['done','fit','out','in','pan'].includes(k):['none','smooth'].includes(k)&&!sel.size;
 }
 $('pointReach').hidden=e.tool!=='pull';
 $('pointRadius').value=e.radius;$('pointSnap').checked=e.snap;
 $('pointHint').textContent=m.blocked?'Points paused for this alternative. Restore the original form or reset its points to edit this one.':pointTools[e.tool][1];
 $('pointHint').classList.toggle('point-warning',m.blocked);
 $('pointStats').textContent=sel.size+' / '+pts.length+' PTS   ·   '+Math.round(v.zoom*100)+'%';
}
function vectorFromPoints(m,pts,splits=m.v.splits){
 const d=[],base=vectorContours(m.glyph.contours,{splits,deltas:[]},m.basis,true).flat();
 const [sx,sy,shear]=m.basis,round=x=>Math.round(clamp(x,-VECTOR_SHIFT,VECTOR_SHIFT)*1000)/1000;
 const old=m.v.deltas;let j=0;
 for(let i=0;i<pts.length;i++){
  const [x,y]=sub(pts[i],base[i]);
  // Avoid quantising unaffected nodes during repeated edits at different scales.
  if(splits===m.v.splits&&pts[i]===m.pts[i]){
   if(old[j]===i)d.push(i,old[j+1],old[j+2]);
  }else if(Math.round(x)||Math.round(y))d.push(i,round((x-shear*y)/sx),round(y/sy));
  if(old[j]===i)j+=3;
 }
 return {topology:m.key,splits,deltas:d};
}
function writeVector(v){
 if(!editor||!canEditPoints()||editor.ch!==selected||v&&editor.model.blocked)return;
 const ov={...OV_DEFAULT,...state.overrides[selected]};
 if(v?.deltas.length){
  if(!validVector(v)){toast('Point limit reached. This edit was cancelled.');return;}
  ov.vector=v;
 }else{delete ov.vector;editor.sel.clear();}
 if(ov.vector||Object.keys(OV_DEFAULT).some(k=>ov[k]!==OV_DEFAULT[k]))state.overrides[selected]=ov;
 else delete state.overrides[selected];
 commit();refreshAudit();syncScope();renderGlyphs();companionRender();renderPoints();
}
function moveSelected(dx,dy){
 const e=editor,m=e.model;
 if(!e.sel.size||m.blocked||!Number.isFinite(dx+dy))return;
 writeVector(vectorFromPoints(m,m.pts.map((q,i)=>e.sel.has(i)?add(q,[dx,dy]):q)));
}
function pointZoom(factor,anchor){
 const v=editor.view,before=v.zoom;
 v.fitted=false;v.zoom=clamp(v.zoom*factor,.35,32);
 if(anchor)v.centre=mix(anchor,v.centre,before/v.zoom);
 drawPoints();
}
function hitNode(m,q){
 let nearest=-1,distance=pointUnits()*8;
 m.pts.forEach((v,i)=>{const d=len(sub(q,v));if(d<distance){nearest=i;distance=d;}});
 return nearest;
}
function edgeDistance(m,q,i){
 const a=m.pts[i],d=sub(m.pts[m.nodes[i].next],a);
 return len(sub(q,add(a,mul(d,clamp(dot(sub(q,a),d)/(dot(d,d)||1),0,1)))));
}
function nearestEdge(m,q){
 let edge=null,distance=pointUnits()*14;
 m.nodes.forEach((n,i)=>{
  const d=edgeDistance(m,q,i);
  if(d<distance&&len(sub(m.pts[i],m.pts[n.next]))>.5){edge=n.edge;distance=d;}
 });
 return edge;
}
function canvasPosition(ev,svg=$('pointCanvas')){
 const p=new DOMPoint(ev.clientX,ev.clientY).matrixTransform(svg.getScreenCTM().inverse());
 return [p.x,-p.y];
}
function pickNode(i,extend,contour=false){
 const e=editor,m=e.model;
 const nodes=contour?m.nodes.flatMap((n,j)=>n.ci===m.nodes[i].ci?[j]:[]):m.nodes[i].cluster;
 const remove=extend&&nodes.every(j=>e.sel.has(j));
 if(!extend)e.sel.clear();
 for(const j of nodes)if(remove)e.sel.delete(j);else e.sel.add(j);
}
// Subdivision indexes refer to the unmodified contour, even after another
// segment has been bowed. Interpolate existing endpoint edits before bending.
function dragGeometry(m,d){
 const pts=[],selection=new Set(),splits=m.v.splits.slice(),influence=[],map=[];
 let extra=0;
 for(const edge of m.edges){
  const i=edge.start,next=m.nodes[i].next;
  const length=len(sub(m.pts[i],m.pts[next]));
  const affected=d.tool==='curve'?edge===d.edge:
   d.tool==='bend'?length>125&&(!d.original.size||(d.original.has(i)&&d.original.has(next))):
   d.tool==='pull'&&length>100&&edgeDistance(m,d.start,i)<editor.radius;
  const insert=edge.count===1&&affected&&m.pts.length+extra+VECTOR_STEPS-1<=VECTOR_LIMIT;
  if(insert){splits.push(edge.source);extra+=VECTOR_STEPS-1;}
  const count=insert?VECTOR_STEPS:edge.count;
  for(let j=0;j<count;j++){
   const k=i+(insert?0:j),t=j/count;
   if(!insert||j===0)map[k]=pts.length;
   if(d.tool==='curve'&&edge===d.edge&&j)selection.add(pts.length);
   if(d.tool!=='curve'&&d.original.has(k)&&(!insert||!j||d.original.has(next)))selection.add(pts.length);
   influence.push(edge===d.edge?4*t*(1-t):0);
   pts.push(insert&&j?mix(m.pts[i],m.pts[next],t):m.pts[k]);
  }
 }
 const frame=pointFrame(selection.size?[...selection].map(i=>pts[i]):pts);
 return {pts,selection,frame,influence,splits:extra?splits.sort((a,b)=>a-b):m.v.splits};
}
function beginPointDrag(ev){
 if(!editor||!canEditPoints()||ev.target.closest('#pointCanvas')===null||ev.button!==0||editor.drag)return;
 const e=editor,m=e.model,svg=$('pointCanvas'),q=canvasPosition(ev);
 let tool=ev.altKey?'pan':e.tool;
 if(m.blocked&&tool!=='pan')return;
 ev.preventDefault();svg.focus({preventScroll:true});
 const node=hitNode(m,q),prev=new Set(e.sel),edge=tool==='curve'?nearestEdge(m,q):null;
 if(tool==='move'){
  if(node<0){tool='box';if(!ev.shiftKey)e.sel.clear();}
  else if(ev.shiftKey||!e.sel.has(node))pickNode(node,ev.shiftKey);
 }else if(tool==='curve'){
  if(!edge){toast('Drag close to the edge you want to curve.');return;}
  if(edge.count===1&&m.pts.length+VECTOR_STEPS-1>VECTOR_LIMIT){toast('This glyph has reached the point limit.');return;}
 }else if(tool!=='pan'&&tool!=='pull'&&e.sel.size===1)e.sel.clear();
 const d=e.drag={id:ev.pointerId,start:q,screen:[ev.clientX,ev.clientY],tool,prev,edge,original:new Set(e.sel),origin:e.view.centre,fitted:e.view.fitted,unit:pointUnits()};
 if(!['pan','box'].includes(tool))Object.assign(d,dragGeometry(m,d));
 svg.setPointerCapture(ev.pointerId);drawPoints();
}
function movePointDrag(ev){
 if(!editor||!canEditPoints()||!$('pointCanvas'))return;
 const e=editor,m=e.model,d=e.drag;
 if(!d&&!ev.target.closest('#pointCanvas'))return;
 if(d&&d.id!==ev.pointerId)return;
 const q=canvasPosition(ev);
 if(d){
  const diff=sub([ev.clientX,ev.clientY],d.screen);
  let [dx,dy]=mul([diff[0],-diff[1]],d.unit);
  if(e.snap){dx=Math.round(dx/10)*10;dy=Math.round(dy/10)*10;}
  if(d.tool==='pan'){e.view.fitted=d.fitted&&!dx&&!dy;e.view.centre=sub(d.origin,[dx,dy]);drawPoints();return;}
  if(d.tool==='box'){
   e.sel=new Set(d.original);d.box=q;
   m.pts.forEach(([x,y],i)=>{if((x-q[0])*(x-d.start[0])<=0&&(y-q[1])*(y-d.start[1])<=0)e.sel.add(i);});
   drawPoints();return;
  }
  if(len(diff)<1||(!dx&&!dy)){d.pending=null;e.sel=d.original;drawPoints();return;}
  const f=d.frame,[cx,cy]=f.centre;
  const a=sub(d.start,f.centre),b=add(a,[dx,dy]);
  let angle=Math.atan2(cross(a,b),dot(a,b));
  if(ev.shiftKey)angle=Math.round(angle*12/Math.PI)*Math.PI/12;
  const scale=clamp(len(b)/Math.max(len(a),10),.05,8);
  const pts=d.pts.map((p,i)=>{
   const [x,y]=p;
   if(d.tool==='curve')return d.influence[i]?add(p,mul([dx,dy],d.influence[i])):p;
   if(d.tool==='pull'){
    const u=Math.max(0,1-len(sub(p,d.start))/e.radius);
    return u?add(p,mul([dx,dy],u*u*(3-2*u))):p;
   }
   if(d.selection.size&&!d.selection.has(i))return p;
   if(d.tool==='move')return d.selection.size?add(p,[dx,dy]):p;
   if(d.tool==='tilt')return [x+dx*(y-f.b)/Math.max(f.h,1),y];
   if(d.tool==='bend')return [x+dx*(1-Math.pow(2*(y-cy)/Math.max(1,f.h),2)),y+dy*(1-Math.pow(2*(x-cx)/Math.max(1,f.w),2))];
   if(d.tool==='rotate')return [cx+(x-cx)*Math.cos(angle)-(y-cy)*Math.sin(angle),cy+(x-cx)*Math.sin(angle)+(y-cy)*Math.cos(angle)];
   if(d.tool==='scale')return [cx+(x-cx)*(ev.shiftKey&&Math.abs(dx)<Math.abs(dy)?1:scale),cy+(y-cy)*(ev.shiftKey&&Math.abs(dx)>=Math.abs(dy)?1:scale)];
   return p;
  });
  const v=vectorFromPoints(m,pts,d.splits);
  d.pending=v.deltas.length||m.v.deltas.length?v:null;
  e.sel=d.selection;
  drawPoints(vectorContours(m.glyph.contours,v,m.basis));
 }
 const reach=$('pullReach');
 if(reach){reach.setAttribute('cx',q[0]);reach.setAttribute('cy',-q[1]);reach.setAttribute('visibility','visible');}
}
function endPointDrag(cancel){
 const e=editor,d=e?.drag;if(!d)return;
 e.drag=null;
 const svg=$('pointCanvas');
 if(svg?.hasPointerCapture(d.id))svg.releasePointerCapture(d.id);
 if(cancel){e.sel=d.prev;e.view.centre=d.origin;e.view.fitted=d.fitted;}
 else if(d.pending){writeVector(d.pending);return;}
 drawPoints();
}
function pointAction(k){
 const e=editor;
 if(!e||!canEditPoints()||e.drag)return;
 const m=e.model;
 if(k==='done'){relockIndividual();$('unlockGlyph').focus({preventScroll:true});return;}
 if(k in pointTools)e.tool=k;
 else if(k==='reset'){e.sel.clear();e.view=null;writeVector(null);toast('Outline restored · Undo available.');}
 else if(k==='fit')fitPoints(m);
 else if(k==='all')e.sel=new Set(m.pts.keys());
 else if(k==='none')e.sel.clear();
 else if(k==='smooth'&&e.sel.size){
  const pts=m.pts.map((p,i)=>{
   if(!e.sel.has(i))return p;
   let a=m.nodes[i].prev,b=m.nodes[i].next;
   while(a!==i&&len(sub(m.pts[a],p))===0)a=m.nodes[a].prev;
   while(b!==i&&len(sub(m.pts[b],p))===0)b=m.nodes[b].next;
   return mix(p,mix(m.pts[a],m.pts[b],.5),.33);
  });
  writeVector(vectorFromPoints(m,pts));
 }else if(k==='in'||k==='out'){
  const centre=e.sel.size?pointFrame([...e.sel].map(i=>m.pts[i])).centre:null;
  pointZoom(k==='in'?1.5:1/1.5,centre);
 }
 drawPoints();$('pointCanvas').focus({preventScroll:true});
}
const pointStage=$('stage');
pointStage.addEventListener('pointerdown',beginPointDrag);
pointStage.addEventListener('pointermove',movePointDrag);
pointStage.addEventListener('pointerleave',()=>$('pullReach')?.setAttribute('visibility','hidden'));
pointStage.addEventListener('pointerup',ev=>{if(editor?.drag?.id===ev.pointerId){movePointDrag(ev);endPointDrag(false);}});
for(const type of ['pointercancel','lostpointercapture'])pointStage.addEventListener(type,ev=>{if(editor?.drag?.id===ev.pointerId)endPointDrag(true);});
window.addEventListener('blur',()=>endPointDrag(true));
pointStage.addEventListener('dblclick',ev=>{
 if(!editor||editor.model.blocked||!ev.target.closest('#pointCanvas')||editor.tool!=='move')return;
 const i=hitNode(editor.model,canvasPosition(ev));
 if(i>=0){pickNode(i,false,true);drawPoints();}
});
pointStage.addEventListener('wheel',ev=>{
 if(!editor||editor.drag||!ev.target.closest('#pointCanvas')||(!ev.ctrlKey&&!ev.metaKey&&!ev.altKey))return;
 ev.preventDefault();pointZoom(Math.exp(clamp(-ev.deltaY*.01,-.5,.5)),canvasPosition(ev));
},{passive:false});
pointStage.addEventListener('click',ev=>{const b=ev.target.closest('[data-vector]');if(b)pointAction(b.dataset.vector);});
pointStage.addEventListener('change',ev=>{
 const e=editor,el=ev.target;
 if(!e||!canEditPoints())return;
 if(el.id==='pointRadius')e.radius=clamp(el.valueAsNumber||210,10,1400);
 if(el.id==='pointSnap')e.snap=el.checked;
 if(['pointX','pointY'].includes(el.id)&&e.sel.size&&Number.isFinite(el.valueAsNumber)){
  const axis=el.id==='pointX'?0:1,mid=pointFrame([...e.sel].map(i=>e.model.pts[i])).centre;
  const delta=el.valueAsNumber-mid[axis];moveSelected(axis?0:delta,axis?delta:0);
 }
 drawPoints();
});
pointStage.addEventListener('keydown',ev=>{
 if(!editor||!canEditPoints()||ev.isComposing)return;
 if(ev.key==='Enter'&&ev.target.type==='number'){ev.target.blur();$('pointCanvas').focus();return;}
 if(ev.key==='Escape'&&editor.drag){endPointDrag(true);ev.stopPropagation();ev.preventDefault();return;}
 if(ev.target.id!=='pointCanvas'||editor.drag||editor.model.blocked)return;
 const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[ev.key];
 if(d)moveSelected(...mul(d,ev.shiftKey||editor.snap?10:1));
 else if((ev.metaKey||ev.ctrlKey)&&ev.key.toLowerCase()==='a')pointAction('all');
 else if(ev.key==='['||ev.key===']'){
  const e=editor,n=e.model.nodes.length,i=e.sel.size?Math.min(...e.sel):ev.key==='['?0:-1;
  let j=i;
  do{j=(j+n+(ev.key==='['?-1:1))%n;}while(j!==i&&e.sel.has(j)&&e.sel.size<n);
  pickNode(j,false);drawPoints();
 }else if(ev.key==='+'||ev.key==='=')pointAction('in');
 else if(ev.key==='-')pointAction('out');
 else return;
 ev.preventDefault();
});
new ResizeObserver(()=>{if(editor?.model&&!editor.drag&&$('pointCanvas'))drawPoints();}).observe(pointStage);
function individualMarkup(){
 return `<div class="scope-note"><span class="lock-label">${editUnlocked?'EDITING ONE GLYPH':'LOCKED · FAMILY SAFE'}</span><p>${editUnlocked?'Changes apply only to '+esc(selected)+'. Lock when finished.':!state.overridesEnabled?'Individual editing is paused. Enable overrides in Glyph exceptions to edit.':'Select a character in the library, then explicitly unlock its individual controls.'}</p></div><div class="selected-line"><strong>${esc(selected)}</strong><span>U+${selected.charCodeAt(0).toString(16).toUpperCase().padStart(4,'0')}</span><span>${hasOverride(selected)?'Custom':'Inherits family'}</span></div><button id="unlockGlyph" class="${editUnlocked?'ghost':'unlock'}" ${!state.overridesEnabled?'disabled':''}>${editUnlocked?'Lock individual editing':'Unlock selected glyph'}</button>${editUnlocked?'<fieldset class="glyph-fieldset" aria-label="Individual glyph overrides">'+pointEntry()+['ovwidth','ovheight','ovtracking','ovbaseline'].map(slider).join('')+'<button id="resetGlyph" class="text-action">Reset selected glyph</button></fieldset>':''}<p class="note">Relative adjustments are applied after the global design settings.</p>`;
}
function relockIndividual(){
 // Replace only these controls. Rebuilding the sidebar here would swallow
 // the click or keyboard focus moving into a different section.
 if(!editUnlocked)return;
 lockEdits();
 $('body-individual').innerHTML=individualMarkup();
 $('head-individual').querySelector('.section-meta').textContent='LOCKED';
 syncScope();
}
// The pair inspector is transient. Only actual spacing decisions enter the project.
let spacingScope='pair',activePair='RB',textRange=null;
const validPair=k=>[...k].length===2&&[...k].every(c=>CHARSET.includes(c));
const pairLabel=k=>k.replace(/ /g,'␣').replace(/\u00a0/g,'⍽');
const signedUnit=n=>(n>0?'+':'')+n+' u';
function spacingMarkup(){
 const dial=id=>'<div class="spacing-dial"><button data-step="-5" aria-label="Move closer by five units">−</button><input id="'+id+'" class="range" type="range" min="-220" max="220" step="1" aria-label="'+(id==='pairRange'?'Pair kerning':'Selection tracking')+'"><button data-step="5" aria-label="Move further apart by five units">+</button></div><div class="range-ends"><span>Closer</span><span>Further apart</span></div>';
 return '<div class="spacing-tabs" role="group" aria-label="Spacing scope"><button data-spacing="pair">Pair · font</button><button data-spacing="span">Selection</button></div>'+
 '<div id="pairTools"><div class="pair-proof" id="pairProof"></div><div class="pairrow"><input id="pairText" aria-label="Kerning pair" placeholder="RB" maxlength="4" spellcheck="false" autocorrect="off" autocapitalize="off"><input id="pairAmount" type="number" aria-label="Kerning adjustment" min="-220" max="220"><button id="addPair" class="tiny">Set</button></div>'+
 dial('pairRange')+'<div class="spacing-label"><span id="pairOrigin"></span><output id="pairReading"></output></div><div class="spacing-actions"><button id="autoPair">Use optical</button><button id="flatPair">Zero</button></div>'+
 '<p class="note">Pick a pair from the sample or type two characters. Changes apply everywhere, including the font.</p><div class="pair-picks" id="pairPicks"></div><div class="pairlist" id="pairList"></div></div>'+
 '<div id="spanTools"><div class="scope-note" id="spanText"></div><div class="spacing-label"><label for="spanAmount">Extra spacing · u</label><input id="spanAmount" type="number" min="-220" max="220" step="1"></div>'+
 dial('spanRange')+'<div class="spacing-actions"><button id="autoSpan">Optical</button><button id="resetSpan">Reset range</button></div><p class="note">Highlight text in Sample. This affects only those gaps in the specimen, project, SVG and PNG.</p><div class="spacing-actions"><button id="wholeSample">Select all text</button><button id="clearSpacing">Clear all</button></div></div>';
}
function readTextRange(el){
 const count=i=>sampleChars(el.value.slice(0,i)).length;
 const start=count(el.selectionStart),end=count(el.selectionEnd);
 return end-start>=2?[start,end]:null;
}
function currentRange(){
 const a=sampleChars(state.sample);
 const [lo,hi]=textRange||[0,0],gaps=[];
 for(let i=lo;i+1<Math.min(hi,a.length);i++)if(a[i]!=='\n'&&a[i+1]!=='\n')gaps.push(i);
 return {a,lo,hi,gaps};
}
function pairChoices(){
 const chars=sampleChars(state.sample),all=new Set();
 chars.forEach((c,i)=>{const k=c+chars[i+1];if(validPair(k)&&!k.match(/\s/))all.add(k);});
 return [...all];
}
function validatePairEntry(){
 const el=$('pairText'),valid=validPair(el.value.normalize('NFC'));
 el.setAttribute('aria-invalid',String(!valid));
 for(const b of $('pairTools').querySelectorAll('button[data-step],#pairRange,#pairAmount,#addPair,#flatPair'))b.disabled=!valid;
 $('autoPair').disabled=!valid||state.customPairs[activePair]==null;
 if(!valid){
  $('pairProof').textContent='Enter two supported characters';
  $('pairAmount').value='';$('pairOrigin').textContent='Choose a pair';$('pairReading').textContent='';
 }
 return valid;
}
function drawSpacingPanel(force=false){
 const el=$('pairTools');if(!el||(!force&&$('body-kerning').hidden))return;
 const pair=spacingScope==='pair';
 el.hidden=!pair;$('spanTools').hidden=pair;
 for(const b of document.querySelectorAll('[data-spacing]'))indicateChoice(b,b.dataset.spacing===spacingScope);
 $('head-kerning').querySelector('.section-meta').textContent=String(Object.keys(state.customPairs).length+(state.spacing?1:0));
 const dial=$(pair?'pairRange':'spanRange'),num=$(pair?'pairAmount':'spanAmount');
 let v=0,mixed=false;
 if(pair){
  const k=activePair,manual=state.customPairs[k]!=null,amount=kernValue(k[0],k[1],state);
  const fixed=state.fixedPairs?.includes(k);
  v=fixed?state.customPairs[k]:clamp(Math.round(amount*100/state.width),-220,220);
  if(force||!$('pairText').hasAttribute('aria-invalid')||$('pairText').getAttribute('aria-invalid')!=='true'&&document.activeElement!==$('pairText'))$('pairText').value=k;
  const {box,paths}=svgForText(k,{...state,spacing:null},false,68);
  $('pairProof').innerHTML='<svg role="img" aria-label="Kerning preview '+esc(pairLabel(k))+'" viewBox="'+box.join(' ')+'"><path fill="currentColor" d="'+paths+'"/></svg>';
  $('pairOrigin').textContent=manual?(fixed?'Manual':'Custom · scaled'):state.kern?'Optical':'Family kerning off';
  $('pairReading').textContent=signedUnit(amount)+' at '+state.width+'%';
  $('autoPair').disabled=!manual;
  const choices=pairChoices(),picks=$('pairPicks');
  const signature=JSON.stringify(choices);
  if(picks.dataset.signature!==signature){
   picks.dataset.signature=signature;
   picks.innerHTML=choices.map(c=>'<button data-pick="'+esc(c)+'">'+esc(c)+'</button>').join('');
  }
  for(const b of picks.children){indicateChoice(b,b.dataset.pick===k);b.classList.toggle('custom',state.customPairs[b.dataset.pick]!=null);}
  const list=$('pairList'),entries=Object.entries(state.customPairs).sort();
  const key=JSON.stringify(entries);
  if(list.dataset.key!==key){
   list.dataset.key=key;
   list.innerHTML=entries.map(([key,n])=>'<div class="pairitem"><button data-pick="'+esc(key)+'">'+esc(pairLabel(key))+' &nbsp; '+signedUnit(n)+'</button><button data-removepair="'+esc(key)+'" aria-label="Reset '+esc(pairLabel(key))+'">×</button></div>').join('');
  }
 }else{
  const {a,lo,hi,gaps}=currentRange();
  const selectedText=a.slice(lo,hi).join('');
  $('spanText').innerHTML=gaps.length?'<mark>'+esc(selectedText)+'</mark>':'Select two or more characters in Sample, or choose Select all text.';
  v=state.spacing?.[gaps[0]]||0;mixed=gaps.some(i=>(state.spacing?.[i]||0)!==v);
  if(mixed)v=0;
  for(const control of $('spanTools').querySelectorAll('input,button[data-step],#autoSpan,#resetSpan'))control.disabled=!gaps.length;
  $('clearSpacing').disabled=!state.spacing;
  num.placeholder=mixed?'Mixed':'0';
 }
 dial.value=v;dial.style.setProperty('--progress',((v+220)/440*100)+'%');
 if(document.activeElement!==num||force)num.value=mixed?'':v;
 if(pair)validatePairEntry();
}
function spacingSelection(open=false){
 const range=readTextRange($('sample'));
 if(range){
  textRange=range;
  const value=sampleChars(state.sample).slice(...range).join('');
  spacingScope=validPair(value)?'pair':'span';
  if(spacingScope==='pair')activePair=value;
 }else if(open){textRange=null;spacingScope='pair';}
 if(open){
  openSection('kerning');
  const side=document.querySelector('.sidebar');
  if(side.scrollHeight>side.clientHeight)side.scrollTop+=Math.round($('head-kerning').getBoundingClientRect().top-side.getBoundingClientRect().top-6);
 }
 drawSpacingPanel(!!range&&spacingScope==='pair');queueRender();
}
function pickPair(k){
 if(!validPair(k))return;
 activePair=k;spacingScope='pair';textRange=null;
 if(mode!=='tester')setMode('tester');
 drawSpacingPanel(true);queueRender();
}
function setPairValue(k,n,save=true){
 if(!validPair(k)||n!==null&&!Number.isFinite(n))return;
 activePair=k;
 const fixed=new Set(state.fixedPairs||[]);
 if(n===null){delete state.customPairs[k];fixed.delete(k);}
 else{state.customPairs[k]=clamp(Math.round(n),-220,220);fixed.add(k);}
 if(fixed.size)state.fixedPairs=[...fixed].sort();else delete state.fixedPairs;
 if(save)commit();drawSpacingPanel();queueRender();
}
function setRangeValue(n,save=true){
 const {a,gaps}=currentRange();if(!gaps.length)return;
 const local={...state.spacing};
 const profiles=new Map(),edges=c=>{
  if(!profiles.has(c))profiles.set(c,edgeProfile(rawGlyph(c,state),state));
  return profiles.get(c);
 };
 for(const i of gaps){
  const k=a[i]+a[i+1];
  let value=n;
  if(n==='auto'){
   value=0;
   if(validPair(k)&&a[i].trim()&&a[i+1].trim()&&state.customPairs[k]==null&&!/^\d\d$/.test(k)){
    const scale=state.width/100;
    const measured=opticalValue(edges(a[i]),edges(a[i+1]),scale);
    const family=Math.round(kernValue(a[i],a[i+1],state)/scale);
    const limit=Math.max(0,Math.floor((79.8+state.tracking/scale)*.40));
    // Keep authored relationships including RB and ON. Refine the others
    // using the active weight, contours and any individual variations.
    if(!(k in PAIRS))value=Math.max(measured,-limit)-family;
   }
  }
  if(value)local[i]=clamp(Math.round(value),-220,220);else delete local[i];
 }
 if(Object.keys(local).length)state.spacing=local;else delete state.spacing;
 if(save)commit();drawSpacingPanel();queueRender();
}
// Offsets belong to adjacent characters. Keep only unchanged adjacencies
// when typing, including edits before a selected passage and NFC composition.
function changeSample(text){
 const old=sampleChars(state.sample),next=sampleChars(text);
 if(state.spacing){
  let a=0,b=0;
  while(a<old.length&&a<next.length&&old[a]===next[a])a++;
  while(b<old.length-a&&b<next.length-a&&old[old.length-1-b]===next[next.length-1-b])b++;
  const kept={};
  for(const [key,n] of Object.entries(state.spacing)){
   const i=Number(key);
   if(i+1<a)kept[i]=n;
   else if(i>=old.length-b)kept[i+next.length-old.length]=n;
  }
  if(Object.keys(kept).length)state.spacing=kept;else delete state.spacing;
 }
 state.sample=text;textRange=null;
}
function spacingUnderlines(a,p){
 if(pinnedSection!=='kerning'||focusMode)return '';
 let pos=0,marks='';
 for(const line of a.lines){
  let left=null,right=null;
  for(let i=0;i<line.items.length;i++,pos++){
   const item=line.items[i],next=line.items[i+1];
   if(spacingScope==='pair'){
    if(next&&item.ch+next.ch===activePair){
     left=item.x+line.x;right=next.x+line.x+next.glyph.advance;
    }
   }else if(textRange&&pos>=textRange[0]&&pos<textRange[1]){
    if(left===null)left=item.x+line.x;
    right=item.x+line.x+item.glyph.advance;
   }
   if(left!==null&&(spacingScope==='pair'||i===line.items.length-1||pos+1>=textRange[1])){
    const y=-line.y+(52-p.baseline)*line.scale;
    marks+='<line x1="'+left+'" x2="'+right+'" y1="'+y+'" y2="'+y+'" stroke="#fa7045" stroke-width="2" vector-effect="non-scaling-stroke" pointer-events="none"/>';
    left=null;
   }
  }
  pos++;
 }
 return marks;
}
function bindSpacing(){
 $('spacingBtn').onclick=()=>{if(pinnedSection==='kerning'&&!readTextRange($('sample'))){openSection(null);return;}spacingSelection(true);};
 $('sample').addEventListener('select',()=>{if(pinnedSection==='kerning'&&readTextRange($('sample')))spacingSelection();});
 controls.addEventListener('click',ev=>{
  const b=ev.target.closest('#body-kerning button');if(!b)return;
  if(b.dataset.pick)pickPair(b.dataset.pick);
  else if(b.dataset.spacing){
   spacingScope=b.dataset.spacing;
   if(spacingScope==='span')textRange=readTextRange($('sample'))||textRange;
   if(mode!=='tester')setMode('tester');
   drawSpacingPanel(true);queueRender();
  }else if(b.dataset.step){
   const pair=spacingScope==='pair',v=Number($(pair?'pairRange':'spanRange').value)+Number(b.dataset.step);
   if(pair)setPairValue(activePair,v);else setRangeValue(v);
  }else if(b.dataset.removepair){setPairValue(b.dataset.removepair,null);drawSpacingPanel(true);}
  else if(b.id==='autoPair')setPairValue(activePair,null);
  else if(b.id==='flatPair')setPairValue(activePair,0);
  else if(b.id==='wholeSample'){textRange=[0,sampleChars(state.sample).length];drawSpacingPanel();queueRender();}
  else if(b.id==='resetSpan')setRangeValue(0);
  else if(b.id==='autoSpan')setRangeValue('auto');
  else if(b.id==='clearSpacing'){delete state.spacing;commit();drawSpacingPanel();queueRender();}
  else if(b.id==='addPair'){
   const k=$('pairText').value.normalize('NFC'),n=$('pairAmount').valueAsNumber;
   if(!validPair(k)||!Number.isFinite(n)){toast('Enter two supported characters and an amount.');return;}
   setPairValue(k,n);drawSpacingPanel(true);
  }
 });
 controls.addEventListener('input',ev=>{
  if(ev.target.id==='pairText'){
   const k=ev.target.value.normalize('NFC');
   if(validatePairEntry()){activePair=k;drawSpacingPanel();queueRender();}
  }
  if(ev.target.id==='pairRange')setPairValue(activePair,ev.target.valueAsNumber,false);
  if(ev.target.id==='spanRange')setRangeValue(ev.target.valueAsNumber,false);
 });
 controls.addEventListener('change',ev=>{
  const el=ev.target;
  if(el.id==='spanRange'||el.id==='pairRange')commit();
  if(el.id==='spanAmount'&&Number.isFinite(el.valueAsNumber))setRangeValue(el.valueAsNumber);
  if(el.id==='pairAmount'&&validPair($('pairText').value.normalize('NFC'))&&Number.isFinite(el.valueAsNumber))setPairValue($('pairText').value.normalize('NFC'),el.valueAsNumber);
  if(['spanAmount','pairAmount'].includes(el.id))drawSpacingPanel(true);
 });
 controls.addEventListener('keydown',ev=>{
  if(ev.key!=='Enter')return;
  if(ev.target.id==='pairText'){$('pairAmount').focus();$('pairAmount').select();}
  if(ev.target.id==='spanAmount'||ev.target.id==='pairAmount')ev.target.blur();
 });
}
function renderControls(){
 const focus=document.activeElement,focusId=$('controls').contains(focus)?focus.id:null;
 const exceptions=overrideChars();
 const core=['weight','width','cap','curve','tracking'];
 const individual=individualMarkup(),audit=auditMarkup();
 const pairEditor=spacingMarkup();
 $('controls').innerHTML=`<section class="core-controls"><div class="scope-heading"><h3>All glyphs</h3><span class="scope-indicator"><i></i> FAMILY</span></div>${core.map(slider).join('')}<button class="text-action" data-reset-section="core">Reset essentials</button></section>`+
 accordion('geometry','Fine geometry',['contrast','slant','crossbar','aperture'].map(slider).join('')+choice('terminal','Terminals')+sectionReset('geometry'))+
 accordion('metrics','Metrics & spacing',GROUPS.metrics.map(slider).join('')+sectionReset('metrics'))+
 accordion('variants','Letterform alternatives',choice('aform','A form')+choice('bform','B form')+choice('rform','R form')+choice('zero','Zero form')+choice('caseMode','Case system')+choice('numerals','Numerals')+sectionReset('variants'))+
 accordion('individual','Individual glyph',individual,editUnlocked?'UNLOCKED':'LOCKED')+
 accordion('exceptions','Glyph exceptions',audit,exceptions.length?String(exceptions.length)+(state.overridesEnabled?'':' PAUSED'):'0')+
 accordion('kerning','Kerning & spacing',pairEditor,Object.keys(state.customPairs).length?String(Object.keys(state.customPairs).length):'');
 syncAccordions();syncScope();
 if(focusId&&$(focusId)?.offsetParent)$(focusId).focus({preventScroll:true});
}
function syncAccordions(){
 const pairMode=pinnedSection==='kerning';
 if(($('spacingBtn').getAttribute('aria-pressed')==='true')!==pairMode){indicateChoice($('spacingBtn'),pairMode);queueRender();}

 if(clearArmed&&pinnedSection!=='exceptions'&&hoverSection!=='exceptions')armClear(false);
 if(editUnlocked&&pinnedSection!=='individual')relockIndividual();
 document.querySelectorAll('[data-section]').forEach(sec=>{let id=sec.dataset.section;let open=id===pinnedSection||id===hoverSection;sec.classList.toggle('expanded',open);sec.classList.toggle('pinned',id===pinnedSection);sec.querySelector('.accordion-head').setAttribute('aria-expanded',String(open));sec.querySelector('.accordion-body').hidden=!open;});
 drawSpacingPanel();
}
function syncScope(){if(mode==='inspector')$('stageTitle').textContent=inactiveVector(selected)?'Points paused · different letterform':editUnlocked?'Glyph inspection · editing '+selected:'Glyph inspection · read only';const n=overrideChars().length;const el=$('scopeStatus');if(el){el.textContent=n?(state.overridesEnabled?`${n} custom glyph${n===1?'':'s'} · active`:`${n} custom glyph${n===1?'':'s'} · paused`):state.overridesEnabled?'All glyphs inherit family':'No custom glyphs · paused';el.classList.toggle('has-exceptions',n>0&&state.overridesEnabled);}const badge=document.querySelector('[data-accordion="exceptions"] .section-meta');if(badge)badge.textContent=n?String(n)+(state.overridesEnabled?'':' PAUSED'):state.overridesEnabled?'0':'PAUSED';}
function openSection(id){pinnedSection=id;hoverSection=null;syncAccordions();}
function resetSection(id){lockEdits();const keys=id==='core'?['weight','width','cap','curve','tracking']:GROUPS[id];if(!keys)return;update(Object.fromEntries(keys.map(k=>[k,DEFAULT[k]])));renderControls();syncUI();toast('Section reset · Undo available.');}

function syncUI(){for(const k of Object.keys(ranges)){let r=$('r-'+k),n=$('n-'+k);if(r){let v=val(k),a=ranges[k];r.value=v;r.style.setProperty('--progress',((v-a[0])/(a[1]-a[0])*100)+'%');if(document.activeElement!==n)n.value=v;}}
 for(const k of Object.keys(options)){let e=$('s-'+k);if(e)e.value=state[k];}
 if(document.activeElement!==$('sample')&&$('sample').value!==state.sample){$('sample').value=state.sample;$('sample').scrollTop=0;}
 $('workName').title=$('workName').textContent=state.family.trim()||'Cerbera';$('guideBtn').classList.toggle('active',state.guides);$('guideBtn').setAttribute('aria-pressed',String(state.guides));$('fitBtn').classList.toggle('active',state.fit);$('fitBtn').setAttribute('aria-pressed',String(state.fit));
 const zoom=$('zoomRange');
 zoom.value=state.size;
 zoom.style.setProperty('--progress',state.size/ranges.size[1]*100+'%');
 zoom.setAttribute('aria-valuetext',state.size+' pixels');
 if(document.activeElement!==$('zoomInput'))$('zoomInput').value=state.size;
 $('alignSelect').value=state.align;$('inkPicker').value=state.ink;$('paperPicker').value=state.paper;
 $('preset').value=Object.keys(PRESETS).find(n=>PRESET_KEYS.every(k=>state[k]===({...DEFAULT,...PRESETS[n]})[k]))||'';syncScope();
}
function missingChars(text){return [...new Set([...text.normalize('NFC')].filter(c=>c!=='\n'&&c!=='\r'&&!CHARSET.includes(c)))];}
function queueRender(){if(renderPending)return;renderPending=true;requestAnimationFrame(()=>{renderPending=false;render();});}
function svgForText(text,p,guide=false,pad=75){let a=layout(text,p);let top=Math.ceil(guide?Math.max(a.maxY,p.cap+p.baseline):a.maxY),bottom=Math.floor(guide?Math.min(a.minY,a.lines.at(-1).y+Math.min(0,p.baseline)*a.lines.at(-1).scale):a.minY);let box=[Math.floor(a.minX)-pad,-top-pad,Math.ceil(a.maxX)-Math.floor(a.minX)+pad*2,top-bottom+pad*2],paths=a.lines.map(line=>line.items.filter(t=>t.glyph.contours.length).map(t=>pathData(t.glyph.contours,t.x+line.x,line.y)).join('')).join('');let guides='';if(guide){let guideColor='#fa7045';for(let i=0;i<a.lines.length;i++){let line=a.lines[i],start=a.minX-pad*.5,end=a.maxX+pad*.5;for(const [v,tag,op,dash] of [[0,'BASE',.5,''],...(p.baseline?[[p.baseline,'SHIFT',.7,'8 5']]:[]),[p.cap+p.baseline,'CAP',.7,''],[p.cap*p.xheight/100+p.baseline,'X',.31,'12 9']]){let y=-(line.y+v*line.scale);guides+=`<line x1="${start}" x2="${end}" y1="${y}" y2="${y}" stroke="${guideColor}" stroke-width="1" vector-effect="non-scaling-stroke" opacity="${op}" stroke-dasharray="${dash}"/>`;if(i===0)guides+=`<text x="${start}" y="${y-15}" fill="${guideColor}" font-family="monospace" font-size="34" opacity=".8">${tag}</text>`;}}}
 return {box,paths,guides,a};}
let sampleIsSignature=false,sampleWidth=0;
function adjustSampleField(){
 const field=$('sample');
 field.rows=sampleIsSignature?3:2;
 if(sampleIsSignature&&field.offsetWidth){
  field.rows=clamp(Math.round((field.scrollHeight-16)/parseFloat(getComputedStyle(field).lineHeight)),3,6);
 }
}
new ResizeObserver(([entry])=>{
 if(sampleWidth===entry.contentRect.width)return;
 sampleWidth=entry.contentRect.width;
 if(sampleIsSignature&&sampleWidth)adjustSampleField();
}).observe($('sample'));
function render(){drawSpacingPanel();companionRender();const p=state,stage=$('stage');stage.style.color=p.ink;stage.style.backgroundColor=p.paper;stage.classList.toggle('fit',p.fit||mode!=='tester');
 $('previewSize').classList.toggle('hidden',mode!=='tester');
 if(sampleIsSignature!==(p.sample===DEFAULT.sample)){
  sampleIsSignature=p.sample===DEFAULT.sample;
  adjustSampleField();
 }
 const sculpt=!!editor&&canEditPoints()&&editor.ch===selected;
 stage.classList.toggle('point-stage',sculpt);stage.parentElement.classList.toggle('editing-points',sculpt);
 if(sculpt)renderPoints();
 else if(mode==='tester'){
  const {box,paths,guides,a}=svgForText(p.sample,p,p.guides,96);
  // Size is pixels per em. Preserve fractional dimensions at tiny sizes.
  const blank=!p.fit&&p.size===0;
  const dimensions=p.fit?'width="100%"':`width="${box[2]*p.size/1000}" height="${box[3]*p.size/1000}"`;
  stage.innerHTML=`<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Live text specimen · ${esc(p.sample)}" viewBox="${box.join(' ')}" ${dimensions} ${blank?'visibility="hidden"':''}><path d="${paths}" fill="currentColor" fill-rule="nonzero"/>${guides}${spacingUnderlines(a,p)}</svg>`;
  if(!blank)stage.insertAdjacentHTML('beforeend','<span class="watermark">CERBERA / LIVE</span>');
  if(blank||p.fit)stage.scrollTo(0,0);
 }
 else if(mode==='inspector'){let g=rawGlyph(selected,p),[x1,y1,x2,y2]=g.bounds,pad=95,box=[Math.min(0,x1)-pad,-Math.max(p.cap,y2)-pad,Math.max(g.advance,x2)-Math.min(0,x1)+pad*2,Math.max(p.cap,y2)-Math.min(0,y1)+pad*2];let guide='';if(p.guides){let lx=box[0],rx=box[0]+box[2];for(let [x,y,ex,ey] of [[lx,0,rx,0],[lx,-(p.cap+p.baseline),rx,-(p.cap+p.baseline)],[lx,-p.baseline,rx,-p.baseline],[0,box[1],0,box[1]+box[3]],[g.advance,box[1],g.advance,box[1]+box[3]]])guide+=`<line x1="${x}" y1="${y}" x2="${ex}" y2="${ey}" stroke="#fa7045" stroke-width="1" stroke-dasharray="5 5" vector-effect="non-scaling-stroke" opacity=".7"/>`;guide+=g.contours.flat().map(([x,y])=>`<circle cx="${x}" cy="${-y}" r="5" fill="#fa7045" opacity=".8"/>`).join('');}
 stage.innerHTML=`<div class="inspector"><div class="inspect-canvas"><svg viewBox="${box.join(' ')}" role="img" aria-label="Selected glyph outline · ${esc(selected)}"><path d="${pathData(g.contours)}" fill="currentColor"/>${guide}</svg></div><div class="inspect-info"><div class="eyebrow" style="color:inherit;opacity:.6">U+${selected.charCodeAt(0).toString(16).toUpperCase().padStart(4,'0')}</div><h3>Glyph / ${esc(selected)}</h3><dl>${[['Advance',g.advance+' u'],['Ink width',x2-x1+' u'],['Ink height',y2-y1+' u'],['Left bearing',x1+' u'],['Right bearing',g.advance-x2+' u'],['Contours',g.contours.length],['Outline points',g.contours.flat().length]].map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl></div></div>`;}
 else {
 const stageFocus=stage.contains(document.activeElement)?document.activeElement:null;const presetsOpen=stage.querySelector('.compare-presets')?.open;const sample=p.sample||samples.display;
 const variants=[reference,p,...Object.keys(PRESETS).filter(n=>n!=='Standard').map(n=>presetState(p,n))],specs=variants.map(q=>svgForText(sample,q,false,40)),left=Math.min(...specs.map(a=>a.box[0])),top=Math.min(...specs.map(a=>a.box[1])),right=Math.max(...specs.map(a=>a.box[0]+a.box[2])),bottom=Math.max(...specs.map(a=>a.box[1]+a.box[3])),common=[left,top,right-left,bottom-top];
 const tile=(title,index,action='')=>{let q=variants[index],a=specs[index];return `<div class="compare-tile"><small>${title} / ${q.weight} · ${q.width}% · ${q.cap}u</small><svg viewBox="${common.join(' ')}" role="img" aria-label="${title} preview · ${esc(sample)}"><path fill="currentColor" d="${a.paths}"/></svg>${action}</div>`;};
 stage.innerHTML='<div class="compare-content"><div class="compare-grid">'+tile('REFERENCE',0,'<button id="captureReference">Capture reference</button>')+tile('CURRENT',1,'<button id="restoreReference">Restore reference</button>')+'</div><details class="compare-presets"><summary>Explore design presets</summary><div class="compare-grid">'+Object.keys(PRESETS).filter(n=>n!=='Standard').map((n,i)=>tile(n.toUpperCase(),i+2,`<button data-applypreset="${n}">Use preset</button>`)).join('')+'</div></details></div>';if(presetsOpen)stage.querySelector('.compare-presets').open=true;
 if(stageFocus?.id)$(stageFocus.id)?.focus({preventScroll:true});
 }

 $('metricReadout').innerHTML=`<strong>CAP</strong> ${p.cap} U &nbsp; <strong>BASE</strong> ${p.baseline} U &nbsp; <strong>WIDTH</strong> ${p.width}%`;$('styleReadout').innerHTML=`<strong>WGHT</strong> ${p.weight} &nbsp; <strong>CURVE</strong> ${p.curve}% &nbsp; <strong>SLNT</strong> ${p.slant}°`;
 const missing=missingChars(p.sample);$('missingNotice').hidden=!missing.length;$('missingNotice').textContent=missing.length?`${missing.length} unsupported character(s): ${missing.map(c=>'U+'+c.codePointAt(0).toString(16).toUpperCase()).join(', ')} · fallback outlines used`:'';renderGlyphs();}
function glyphChars(f=filter){if(f==='caps')return [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'];if(f==='lower')return [...'abcdefghijklmnopqrstuvwxyz'];if(f==='digits')return [...'0123456789'];if(f==='symbols')return CHARSET.filter(c=>c.trim()&&!/\p{L}|\p{N}/u.test(c));return CHARSET.filter(c=>/\p{L}/u.test(c)&&!/[A-Za-z]/.test(c));}
// Typing, zoom and colour changes do not affect library outlines.
const libraryCache=new WeakMap();
function renderGrid(grid,chars){
 const {sample,family,style,ink,paper,align,size,fit,customPairs,fixedPairs,spacing,kern,lineheight,...design}=state;
 const key=JSON.stringify([chars,design,mode==='inspector'?selected:null]);
 if(grid.childElementCount&&libraryCache.get(grid)===key)return;
 libraryCache.set(grid,key);
 const active=grid.contains(document.activeElement)?document.activeElement?.dataset.glyph:null;
 const p=state,gs=chars.map(ch=>({ch,g:rawGlyph(ch,p)}));
 const scale=.047;
 const top=Math.max(p.cap+p.baseline,...gs.map(({g})=>g.bounds[3]))+38;
 const bottom=Math.min(0,p.baseline,...gs.map(({g})=>g.bounds[1]))-38;
 const fw=Math.max(850,...gs.map(({g})=>g.bounds[2]-g.bounds[0]))+70,fh=top-bottom;
 const pxw=fw*scale,pxh=fh*scale,box=[-fw/2,-top,fw,fh];
 grid.style.gridTemplateColumns=`repeat(auto-fill,minmax(min(100%,${Math.max(72,pxw+16)}px),1fr))`;
 grid.innerHTML=gs.map(({ch,g})=>{
  const [x1,y1,x2,y2]=g.bounds,cx=(x1+x2)/2,custom=hasOverride(ch);
  const guides=p.guides?`<path class="cell-guides" d="M${-fw/2} ${-p.baseline}H${fw/2} M${-fw/2} ${-p.baseline-p.cap}H${fw/2}" fill="none" stroke="#fa7045" stroke-opacity=".36" stroke-width=".65" vector-effect="non-scaling-stroke"/>`:'';
  return `<button class="glyph-cell ${selected===ch&&mode==='inspector'?'selected':''} ${custom?'has-override':''} ${custom&&!p.overridesEnabled?'paused':''}" style="height:${Math.max(68,pxh+27)}px" data-glyph="${esc(ch)}" aria-pressed="${selected===ch&&mode==='inspector'}" aria-label="Inspect ${esc(ch)}${custom?' (customised)':''}" title="${esc(ch)} · ${g.advance} u advance · ${y2-y1} u ink height"><svg viewBox="${box.join(' ')}" style="width:${pxw}px;height:${pxh}px;align-self:center;max-width:none;flex:none" aria-hidden="true">${guides}<path fill="currentColor" d="${pathData(g.contours,-cx)}"/></svg><small><span>${esc(ch)}</span><span class="cell-metric">${g.advance}</span></small>${custom?'<i class="override-dot" aria-hidden="true"></i>':''}</button>`;
 }).join('');if(active){const el=[...grid.querySelectorAll('[data-glyph]')].find(x=>x.dataset.glyph===active);el?.focus({preventScroll:true});}
}
function renderGlyphs(){renderGrid($('glyphGrid'),glyphChars());if(extendedOpen)renderGrid($('extendedGrid'),glyphChars('europe'));}
function setLibraryFilter(f){filter=f;document.querySelectorAll('[data-filter]').forEach(b=>indicateChoice(b,b.dataset.filter===f));renderGlyphs();}
function placeExtended(){
 if(!extendedOpen)return;
 const panel=$('extendedPanel');
 for(const k of ['left','right','top','bottom','maxHeight'])panel.style[k]='';
 const rect=panel.getBoundingClientRect(),anchor=$('extendedMenu').getBoundingClientRect();
 const above=anchor.top-document.querySelector('.header').getBoundingClientRect().bottom-12;
 const below=innerHeight-anchor.bottom-12,up=below<rect.height&&above>below;
 if(up){panel.style.top='auto';panel.style.bottom='100%';}
 panel.style.maxHeight=Math.min(360,Math.max(145,up?above:below))+'px';
 if(rect.left<12){panel.style.right='auto';panel.style.left=12-anchor.left+'px';}
 else if(rect.right>innerWidth-12){panel.style.left='auto';panel.style.right=anchor.right-innerWidth+12+'px';}
}
function openExtended(){
 if(extendedOpen)return;
 extendedOpen=true;$('extendedPanel').hidden=false;
 $('extendedBtn').setAttribute('aria-expanded','true');
 renderGrid($('extendedGrid'),glyphChars('europe'));
 $('extendedGrid').scrollTop=0;
 placeExtended();
}
window.addEventListener('resize',placeExtended);
function closeExtended(){if(!extendedOpen){extendedPinned=false;return;}extendedOpen=false;extendedPinned=false;$('extendedPanel').hidden=true;$('extendedBtn').setAttribute('aria-expanded','false');$('extendedGrid').replaceChildren();}
function selectGlyph(c){
 if(!CHARSET.includes(c)||!c.trim())return;
 selected=c;lockEdits();
 if(pinnedSection==='individual')pinnedSection=null;
 hoverSection=null;renderControls();setMode('inspector');
 // Lower library rows can otherwise leave the entire inspector offscreen.
 requestAnimationFrame(()=>{
  if(mode!=='inspector')return;
  const canvas=document.querySelector('.inspect-canvas svg')?.getBoundingClientRect();
  const header=document.querySelector('.header').getBoundingClientRect();
  const card=document.querySelector('.stage-card').getBoundingClientRect();
  const target=card.height+12<=innerHeight-header.bottom?card:canvas;
  if(target&&(target.top<header.bottom||target.bottom>innerHeight))window.scrollBy(0,card.top-header.bottom-6);
 });
}
function applyPreset(n){if(!PRESETS[n])return;state=presetState(state,n);lockEdits();syncUI();queueRender();commit();renderControls();syncUI();}
function setFocus(v){if(v&&editUnlocked){lockEdits();renderControls();}focusMode=v;document.body.classList.toggle('focus-mode',v);$('focusBtn').setAttribute('aria-pressed',String(v));$('focusBtn').textContent=v?'Exit focus':'Focus';if(v)closeExtended();companionRender();}

function toast(msg){$('toast').textContent=msg;$('toast').hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>{$('toast').hidden=true;},4200);}
function showModal(id){
 if(document.querySelector('.modal:not([hidden])'))return;
 closeExtended();
 modalReturn=document.activeElement===document.body?$(id==='helpModal'?'helpBtn':'exportBtn'):document.activeElement;
 $(id).hidden=false;document.body.style.overflow='hidden';
 $(id).querySelector('button').focus();
 document.querySelectorAll('.header,.layout').forEach(el=>el.inert=true);
}
function closeModal(id){
 if($(id).hidden)return;
 $(id).hidden=true;document.body.style.overflow='';
 document.querySelectorAll('.header,.layout').forEach(el=>el.inert=false);
 modalReturn?.focus({preventScroll:true});modalReturn=null;
}
function dismissModal(id){
 if(id==='exportModal'&&$('doExport').disabled)return;
 closeModal(id);
}
async function download(data,type,filename){
 const blob=data instanceof Blob?data:new Blob([data],{type});
 if(macBridge){
  const base64=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(String(reader.result).split(',')[1]);reader.onerror=()=>reject(Error('Could not read export'));reader.readAsDataURL(blob);});
  const result=await macRequest('export',{filename,type,base64});return result?.saved===true;
 }
 const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=filename;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);return true;
}
const safeFilename=s=>(String(s).trim().replace(/[^a-zA-Z0-9_.-]+/g,'-').replace(/^-+|-+$/g,'')||'Cerbera');
function flush(){
 const target=document.activeElement;
 if(target?.matches('input[type=number],textarea'))target.blur();
 clearTimeout(typingTimer);
 commit();
 return JSON.stringify(state);
}
function projectJSON(p=state){
 const v4=!!p.fixedPairs?.length||!!p.spacing||p.weight<100||p.size<24||p.size>240||Object.values(p.overrides).some(o=>o.vector);
 return JSON.stringify({format:'cerbera-studio',version:v4?4:3,settings:p},null,v4?0:2);
}
async function saveProject(asNew=false,p=state){
 try{
  const json=projectJSON(p),filename=safeFilename(p.family)+'.cerbera';
  const saved=macBridge?(await macRequest('saveProject',{json,state:JSON.stringify(p),filename,asNew}))?.saved===true:await download(json,'application/json',filename+'.json');
  if(saved)toast('Project saved.');
  return saved;
 }catch(e){toast('Save failed · '+(e.message||e));return false;}
}
function loadProject(json){
 const candidate=decodeProject(json);
 document.activeElement?.blur();
 state=candidate;history=[copy(state)];cursor=0;
 resetWorkspaceUI();renderControls();syncUI();queueRender();commit();toast('Project opened.');return true;
}
async function openProject(){
 try{
  if(!macBridge){$('projectFile').click();return;}
  const r=await macRequest('openProject');
  // Continue to support the original 1.3 host's two-step import handshake.
  if(r?.json){loadProject(r.json);await macRequest('acceptProject',{token:r.token});return true;}
  return r?.opened===true;
 }catch(e){toast('Open failed · '+(e.message||e));return false;}
}

function exportSvg(p,trans){let {box,paths}=svgForText(p.sample,p,false,65),colour=p.ink;let bg=trans?'':`<rect x="${box[0]}" y="${box[1]}" width="${box[2]}" height="${box[3]}" fill="${p.paper}"/>`;return {box,svg:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box.join(' ')}" width="${Math.ceil(box[2])}" height="${Math.ceil(box[3])}">${bg}<path d="${paths}" fill="${colour}" fill-rule="nonzero"/></svg>`};}
function updateExport(){document.querySelectorAll('[data-format]').forEach(b=>{let chosen=b.dataset.format===format;b.classList.toggle('selected',chosen);b.setAttribute('aria-pressed',String(chosen));});$('pngWidth').closest('label').classList.toggle('hidden',format!=='png');$('artOptions').classList.toggle('hidden',!['svg','png'].includes(format));$('doExport').textContent={static:'Generate TTF',variable:'Generate variable TTF',svg:'Export SVG',png:'Export PNG',json:'Save project'}[format];$('exportNote').textContent=format==='variable'?'Weight, width and custom glyph height (HGHT) are live in compatible apps. Default: 500 / 100% / 700 u. Other settings are baked in. Line metrics vary in hosts with MVAR support.':format==='svg'||format==='png'?'Exports the type tester sample, without guides. Transparent artwork preserves the selected ink colour.':format==='json'?'Reopen this file in Cerbera Studio to restore your editable settings.':'Creates an original, installable TrueType instance directly from the current outlines. Test before production use.';
 if(format==='variable'&&state.weight<100)$('exportNote').textContent='The variable weight axis starts at 100. Choose Static TrueType to keep this hairline weight. '+$('exportNote').textContent;let n=overrideChars().length;if(n)$('exportNote').textContent+=state.overridesEnabled?` Includes ${n} individual glyph override(s).`:` ${n} individual override(s) paused; project export preserves them.`;if(state.spacing&&['static','variable'].includes(format))$('exportNote').textContent+=' Local selection spacing applies only to artwork. Font pairs are included.';let suspended=overrideChars().filter(c=>inactiveVector(c));if(suspended.length&&state.overridesEnabled&&format!=='json')$('exportNote').textContent+=' Points skipped for different letterforms · '+suspended.join(' ');let missing=missingChars(state.sample);if(missing.length&&['svg','png'].includes(format))$('exportNote').textContent+=' Unsupported sample characters use a fallback box.';}
async function rasterArtwork(p,trans){
 const {svg,box}=exportSvg(p,trans);
 const width=Number($('pngWidth').value),height=Math.max(1,Math.round(width*box[3]/box[2]));
 if(height>10000||width*height>40000000)throw Error('Artwork is too tall. Reduce the PNG width or use SVG.');
 const url=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml'})),img=new Image(),c=document.createElement('canvas');
 try{
  await new Promise((resolve,reject)=>{img.onload=resolve;img.onerror=()=>reject(Error('Could not render SVG'));img.src=url;});
  c.width=width;c.height=height;
  const context=c.getContext('2d');
  if(!context)throw Error('Canvas unavailable. Choose a smaller PNG width.');
  context.drawImage(img,0,0,width,height);
  const png=await new Promise(r=>c.toBlob(r,'image/png'));
  if(!png)throw Error('Could not generate PNG.');
  return png;
 }finally{URL.revokeObjectURL(url);c.width=c.height=0;}
}
async function performExport(){
 const btn=$('doExport');
 if(btn.disabled)return;
 const kind=format,original=btn.textContent;
 const controls=[...$('exportModal').querySelectorAll('button:not(:disabled),input:not(:disabled),select:not(:disabled)')];
 controls.forEach(el=>el.disabled=true);btn.textContent='Generating…';
 let saved=false;
 try{
  const family=$('fontFamily').value.trim().slice(0,55)||'Cerbera',style=$('fontStyle').value.trim().slice(0,40);
  const p={...copy(state),family,style},name=safeFilename(family),trans=$('transparentExport').checked;
  await new Promise(r=>setTimeout(r,25));
  if(kind==='static'||kind==='variable'){
   const variable=kind==='variable',data=buildFont(p,variable);
   saved=await download(data,'font/ttf',name+(variable?'-Variable':'-'+safeFilename(style||p.weight+'-'+p.width))+'.ttf');
  }else if(kind==='svg')saved=await download(exportSvg(p,trans).svg,'image/svg+xml',name+'-artwork.svg');
  else if(kind==='png')saved=await download(await rasterArtwork(p,trans),'image/png',name+'-artwork.png');
  else if(kind==='json')saved=await saveProject(true,p);
  if(saved){
   if(family!==state.family||style!==state.style)update({family,style});
   toast(({static:'Static TrueType generated.',variable:'Variable TrueType generated.',svg:'Vector artwork exported.',png:'PNG exported.',json:'Project saved.'})[kind]);
  }
 }catch(e){toast('Export failed · '+(e.message||e));}
 finally{
  controls.forEach(el=>el.disabled=false);btn.textContent=original;
  if(saved)closeModal('exportModal');else btn.focus();
 }
}
if(macBridge){
 const observer=new MutationObserver(()=>{
  macRequest('modal',{shown:!$('helpModal').hidden||!$('exportModal').hidden,busy:$('doExport').disabled}).catch(()=>{});
 });
 for(const el of [$('helpModal'),$('exportModal'),$('doExport')])observer.observe(el,{attributes:true,attributeFilter:['hidden','disabled']});
}
// Bind controls using event delegation; sliders render continuously, history records committed changes.
const controls=$('controls');
controls.addEventListener('input',e=>{
 const k=e.target.dataset.range||(e.target.dataset.num==='weight'?'weight':null);
 if(!k||!Number.isFinite(e.target.valueAsNumber))return;
 if(put(k,limitedValue(k,e.target.valueAsNumber))){syncUI();queueRender();}
});
controls.addEventListener('change',e=>{let k=e.target.dataset.range||e.target.dataset.num;if(k){let r=ranges[k],v=e.target.value.trim()===''?val(k):Number(e.target.value);if(!Number.isFinite(v))v=val(k);put(k,limitedValue(k,v));e.target.value=val(k);syncUI();queueRender();commit();if(k.startsWith('ov'))refreshAudit();}else if(e.target.dataset.choice){put(e.target.dataset.choice,e.target.value);refreshAudit();syncUI();queueRender();commit();}else if(e.target.id==='applyOverrides'){lockEdits();update({overridesEnabled:e.target.checked});renderControls();}});
// The companion strip is part of the inspector. Other controls relock editing.
function protectEditing(target){
 if(editUnlocked&&!target.closest('[data-section="individual"],#pointEditor,#companions'))relockIndividual();
 if(clearArmed&&!target.closest('#clearOverrides'))armClear(false);
}
document.addEventListener('click',e=>protectEditing(e.target),true);
document.addEventListener('focusin',e=>{if(e.target.matches(':focus-visible'))protectEditing(e.target);},true);
controls.addEventListener('keydown',e=>{
 const current=e.target.closest('[data-accordion]');
 if(!current||e.metaKey||e.ctrlKey||e.altKey)return;
 const heads=[...controls.querySelectorAll('[data-accordion]')],index=heads.indexOf(current);
 const next={ArrowDown:(index+1)%heads.length,ArrowUp:(index+heads.length-1)%heads.length,Home:0,End:heads.length-1}[e.key];
 if(next!==undefined){e.preventDefault();heads[next].focus();}
});
let hoverTimer,leaveTimer;
controls.addEventListener('pointerover',e=>{if(e.pointerType==='touch')return;const sec=e.target.closest('[data-section]');if(!sec)return;clearTimeout(leaveTimer);let b=e.target.closest('[data-accordion]');if(!b||b.contains(e.relatedTarget))return;clearTimeout(hoverTimer);hoverTimer=setTimeout(()=>{if(b.isConnected&&b.matches(':hover')){hoverSection=b.dataset.accordion;syncAccordions();}},140);});
controls.addEventListener('pointerout',e=>{const sec=e.target.closest('[data-section]');if(!sec||sec.contains(e.relatedTarget))return;clearTimeout(hoverTimer);if(hoverSection===sec.dataset.section){clearTimeout(leaveTimer);leaveTimer=setTimeout(()=>{if(sec.isConnected&&!sec.matches(':hover')&&hoverSection===sec.dataset.section){hoverSection=null;syncAccordions();}},260);}});
controls.addEventListener('focusin',e=>{let sec=e.target.closest('[data-section]');if(sec&&e.target.closest('.accordion-body')){pinnedSection=sec.dataset.section;hoverSection=null;syncAccordions();}});
controls.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
 if(b.dataset.accordion){clearTimeout(hoverTimer);clearTimeout(leaveTimer);let id=b.dataset.accordion;pinnedSection=pinnedSection===id?null:id;hoverSection=null;armClear(false);syncAccordions();return;}
 if(b.dataset.resetSection){resetSection(b.dataset.resetSection);return;}
 if(b.id==='editPoints'){startPoints();return;}
 if(b.id==='unlockGlyph'){if(!state.overridesEnabled||focusMode)return;const next=!editUnlocked;setMode('inspector');if(!next)lockEdits();editUnlocked=next;openSection('individual');renderControls();syncUI();$('unlockGlyph').focus();return;}
 if(b.id==='resetGlyph'&&editUnlocked&&state.overridesEnabled){delete state.overrides[selected];if(editor){editor.sel.clear();editor.view=null;}renderControls();syncUI();queueRender();commit();toast('Glyph now inherits family.');}
 else if(b.id==='clearOverrides'){if(!clearArmed){armClear(true);return;}lockEdits();update({overrides:{},overridesEnabled:true});renderControls();toast('All glyph overrides cleared · Undo available.');}
 else if(b.dataset.auditGlyph){selectGlyph(b.dataset.auditGlyph);openSection('exceptions');}
});
bindSpacing();
document.querySelectorAll('[data-mode]').forEach(b=>b.addEventListener('click',()=>setMode(b.dataset.mode)));
$('glyphFilters').addEventListener('click',e=>{let b=e.target.closest('[data-filter]');if(b){closeExtended();setLibraryFilter(b.dataset.filter);}});
$('glyphGrid').addEventListener('click',e=>{let b=e.target.closest('[data-glyph]');if(b)selectGlyph(b.dataset.glyph);});
$('extendedBtn').addEventListener('keydown',e=>{
 if(e.key!=='ArrowDown')return;
 e.preventDefault();extendedPinned=true;openExtended();
 $('extendedGrid').querySelector('[data-glyph]')?.focus();
});
for(const grid of [$('glyphGrid'),$('extendedGrid')])grid.addEventListener('keydown',e=>{
 if(!e.target.dataset.glyph||e.metaKey||e.ctrlKey||e.altKey)return;
 const cells=[...grid.children],i=cells.indexOf(e.target);
 const columns=getComputedStyle(grid).gridTemplateColumns.split(' ').length;
 const j={ArrowRight:i+1,ArrowLeft:i-1,ArrowDown:i+columns,ArrowUp:i-columns,Home:0,End:cells.length-1}[e.key];
 if(j===undefined)return;
 e.preventDefault();cells[j]?.focus();
});
$('extendedMenu').addEventListener('pointerenter',e=>{if(e.pointerType!=='touch')openExtended();});
$('extendedMenu').addEventListener('pointerleave',()=>{if(!extendedPinned&&!$('extendedPanel').contains(document.activeElement))closeExtended();});
$('extendedBtn').addEventListener('click',()=>{if(extendedPinned)closeExtended();else{extendedPinned=true;openExtended();}});
$('closeExtended').onclick=()=>{closeExtended();$('extendedBtn').focus();};
$('extendedGrid').addEventListener('click',e=>{let b=e.target.closest('[data-glyph]');if(b){selectGlyph(b.dataset.glyph);closeExtended();$('extendedBtn').focus();}});
document.addEventListener('pointerdown',e=>{if(extendedOpen&&!$('extendedMenu').contains(e.target))closeExtended();});
$('extendedMenu').addEventListener('focusout',e=>{if(!extendedPinned&&!$('extendedMenu').contains(e.relatedTarget))closeExtended();});
$('stage').addEventListener('click',e=>{let b=e.target.closest('button');if(!b)return;if(b.dataset.applypreset){applyPreset(b.dataset.applypreset);setMode('tester');}else if(b.id==='captureReference'){reference=copy(state);queueRender();toast('Reference captured for this session.');}else if(b.id==='restoreReference'){state=copy(reference);lockEdits();renderControls();syncUI();queueRender();commit();toast('Reference restored · Undo available.');}});
$('focusBtn').onclick=()=>setFocus(!focusMode);
$('signatureBtn').onclick=()=>update({sample:samples.display});

$('preset').addEventListener('change',e=>{if(e.target.value)applyPreset(e.target.value);});$('undoBtn').onclick=()=>restore(cursor-1);$('redoBtn').onclick=()=>restore(cursor+1);$('resetBtn').onclick=resetAllSettings;
let typingTimer;$('sample').addEventListener('input',e=>{changeSample(e.target.value);queueRender();clearTimeout(typingTimer);typingTimer=setTimeout(()=>persistState(JSON.stringify(state)),350);});$('sample').addEventListener('change',commit);$('samplePresets').addEventListener('change',e=>{if(samples[e.target.value])update({sample:samples[e.target.value]});e.target.value='';});
$('guideBtn').onclick=()=>update({guides:!state.guides});$('fitBtn').onclick=()=>{
 // A native shortcut can invoke Fit before the field emits change.
 if(document.activeElement===$('zoomInput'))$('zoomInput').blur();
 update({fit:!state.fit});
};
// Leave Fit as soon as the user requests a size. Record one edit when
// the slider is released, or when Enter or focus loss commits the field.
function adjustSize(input,save){
 if(!Number.isFinite(input.valueAsNumber)){
  if(save)input.value=state.size;
  return;
 }
 const size=limitedValue('size',input.valueAsNumber);
 if(save)input.value=size;
 update({size,fit:false},save);
}
for(const input of [$('zoomRange'),$('zoomInput')]){
 input.addEventListener('input',()=>adjustSize(input,false));
 input.addEventListener('change',()=>adjustSize(input,true));
}
$('zoomInput').addEventListener('keydown',e=>{
 if(e.key==='Enter'&&!e.isComposing){e.preventDefault();adjustSize(e.currentTarget,true);}
});
$('alignSelect').onchange=e=>update({align:e.target.value});$('invertBtn').onclick=()=>update({ink:state.paper,paper:state.ink});
for(const [id,key] of [['inkPicker','ink'],['paperPicker','paper']]){$(id).addEventListener('input',e=>update({[key]:e.target.value},false));$(id).addEventListener('change',commit);}
$('saveBtn').onclick=()=>{commit();saveProject();};$('openBtn').onclick=()=>openProject();$('projectFile').addEventListener('change',async e=>{try{let f=e.target.files[0];if(!f)return;if(f.size>4000000)throw Error('Project file is too large');loadProject(await f.text());}catch(err){toast(err.message);}finally{e.target.value='';}});
$('exportBtn').onclick=()=>{commit();$('fontFamily').value=state.family;$('fontStyle').value=state.style;updateExport();showModal('exportModal');};$('helpBtn').onclick=()=>showModal('helpModal');$('exportChoices').addEventListener('click',e=>{let b=e.target.closest('[data-format]');if(b){format=b.dataset.format;updateExport();}});$('doExport').onclick=performExport;
document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>dismissModal(b.dataset.close));
document.querySelectorAll('.modal').forEach(m=>m.addEventListener('click',e=>{if(e.target===m)dismissModal(m.id);}));
document.addEventListener('keydown',e=>{
 if(e.isComposing)return;
 const modal=document.querySelector('.modal:not([hidden])');
 if(e.key==='Escape'){
  if(modal)dismissModal(modal.id);
  else if(extendedOpen){closeExtended();$('extendedBtn').focus();}
  else if(focusMode)setFocus(false);
  else if(editUnlocked){relockIndividual();$('unlockGlyph').focus();}
  else if(clearArmed)armClear(false);
  else if(hoverSection){hoverSection=null;syncAccordions();}
  return;
 }
 // Mac WebKit can skip buttons and sliders when moving between text fields.
 // The app is a single view. Keep the whole studio keyboard-reachable, and
 // contain focus while a dialog is open. Leave browser Tab behaviour intact.
 if((macBridge||modal)&&e.key==='Tab'&&!e.altKey&&!e.ctrlKey&&!e.metaKey){
  const fields=[...(modal||document.body).querySelectorAll('button:enabled,input:enabled,textarea:enabled,select:enabled,summary,#pointCanvas')]
   .filter(x=>(x.offsetParent!==null||x.id==='pointCanvas')&&!x.closest('[inert]'));
  const from=fields.indexOf(document.activeElement);
  e.preventDefault();
  if(fields.length){
   const index=from<0?(e.shiftKey?fields.length-1:0):(from+(e.shiftKey?-1:1)+fields.length)%fields.length;
   fields[index].focus();
  }
  return;
 }
 if(modal)return;
 if(!macBridge&&(e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='s'){e.preventDefault();commit();saveProject();}
 if(!macBridge&&(e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='z'&&!['INPUT','TEXTAREA'].includes(document.activeElement.tagName)){e.preventDefault();restore(cursor+(e.shiftKey?1:-1));}
});
const brand=svgForText('CERBERA',{...DEFAULT,weight:570,width:110,tracking:4},false,0);$('brandSvg').setAttribute('viewBox',brand.box.join(' '));$('brandSvg').innerHTML=`<path d="${brand.paths}" fill="currentColor"/>`;
renderControls();syncUI();syncHistory();
document.querySelectorAll('[data-mode]').forEach(b=>indicateChoice(b,b.dataset.mode===mode));
document.querySelectorAll('[data-filter]').forEach(b=>indicateChoice(b,b.dataset.filter===filter));
render();
window.CerberaNative=Object.freeze({
 open:openProject,save:()=>{flush();return saveProject();},saveAs:()=>{flush();return saveProject(true);},export:()=>$('exportBtn').click(),help:()=>$('helpBtn').click(),
 resetAllSettings,load:loadProject,validate:json=>{try{decodeProject(json);return true;}catch{return false;}},flush,snapshot:()=>JSON.stringify(state),
 newProject:()=>{document.activeElement?.blur();state=copy(DEFAULT);history=[copy(state)];cursor=0;resetWorkspaceUI();renderControls();syncUI();queueRender();commit();toast('New project.');return true;},
 undo:()=>{if(['INPUT','TEXTAREA'].includes(document.activeElement?.tagName)&&!['range','color'].includes(document.activeElement?.type)){document.execCommand('undo');}else if($('exportModal').hidden&&$('helpModal').hidden)restore(cursor-1);},
 redo:()=>{if(['INPUT','TEXTAREA'].includes(document.activeElement?.tagName)&&!['range','color'].includes(document.activeElement?.type)){document.execCommand('redo');}else if($('exportModal').hidden&&$('helpModal').hidden)restore(cursor+1);},
 mode:setMode,tab:setTab,guides:()=>$('guideBtn').click(),fit:()=>$('fitBtn').click(),invert:()=>$('invertBtn').click()
});
if(macBridge)macRequest('ready',{json:JSON.stringify(state),defaults:JSON.stringify(DEFAULT),recoveryFailed}).catch(console.error);


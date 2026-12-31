// ---------- view: the long side of the kitchen follows the long side of the screen ----------
const BOX=[60,70,840,510]; // the part of the world that is shown
const $=id=>document.getElementById(id);
const cv=document.getElementById('cv');let ctx=cv.getContext('2d');
let DPR=1,view={s:1,ox:0,oy:0,w:0,h:0,rot:false},floor=null;
function resize(){const st=cv.parentElement,w=st.clientWidth,h=st.clientHeight;DPR=Math.min(2,devicePixelRatio||1);
 cv.width=Math.round(w*DPR);cv.height=Math.round(h*DPR);
 const rot=h>w,bw=rot?BOX[3]:BOX[2],bh=rot?BOX[2]:BOX[3];
 // Sir Smarty-Pants gets his own space, under the board or beside it, whichever leaves the board bigger
 const strip=52,side=140,s1=Math.min(w/bw,(h-strip)/bh),s2=Math.min((w-side)/bw,h/bh),beside=s2>s1,s=beside?s2:s1;
 view={s,rot,w,h,ox:beside?side+(w-side-bw*s)/2:(w-bw*s)/2,oy:beside?(h-bh*s)/2:(h-strip-bh*s)/2};
 const tn=$('taunt');tn.classList.toggle('side',beside);
 Object.assign(tn.style,beside?{left:'6px',top:'50%',bottom:'',width:(side-12)+'px',transform:'translateY(-50%)',height:''}
  :{left:'50%',top:'',bottom:'2px',width:Math.min(w-10,560)+'px',transform:'translateX(-50%)',height:(strip-4)+'px'});
 floor=null;}
function world(c){const k=DPR*view.s;
 if(view.rot)c.setTransform(0,-k,k,0,DPR*(view.ox-BOX[1]*view.s),DPR*(view.oy+(BOX[0]+BOX[2])*view.s));
 else c.setTransform(k,0,0,k,DPR*(view.ox-BOX[0]*view.s),DPR*(view.oy-BOX[1]*view.s));}

/* Sculpts the island as one big 3D clay model and photographs it: gcc -O3 -march=native -ffast-math -fopenmp land.c -lm -o land && ./land
   World: u across (0..UW), v towards the viewer (0..VH), h up. On screen x = u, y = v * .5 - h * .866 (same angle as the models). */
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <string.h>
#define UW 2400
#define VH 3400
#define TOP 470
#define SC 1.6f
#define SS 2
typedef float F; typedef struct{F r,g,b;}C;
static F clampf(F x,F a,F b){return x<a?a:x>b?b:x;} static F sm(F a,F b,F x){x=clampf((x-a)/(b-a),0,1);return x*x*(3-2*x);} static F mixf(F a,F b,F t){return a+(b-a)*t;}
static C hx(unsigned c){C q={(c>>16)/255.f,((c>>8)&255)/255.f,(c&255)/255.f};return q;} static C mx(C a,C b,F t){t=clampf(t,0,1);C q={mixf(a.r,b.r,t),mixf(a.g,b.g,t),mixf(a.b,b.b,t)};return q;}
static F hs(int x,int y){unsigned n=(unsigned)x*374761393u+(unsigned)y*668265263u;n=(n^(n>>13))*1274126177u;return((n^(n>>16))&0xffff)/65535.f;}
static F ns(F x,F y){int i=(int)floorf(x),j=(int)floorf(y);F a=x-i,b=y-j;a=a*a*(3-2*a);b=b*b*(3-2*b);return mixf(mixf(hs(i,j),hs(i+1,j),a),mixf(hs(i,j+1),hs(i+1,j+1),a),b);}
static F fb(F x,F y,int o){F s=0,a=.5,t=0;for(int i=0;i<o;i++){s+=a*ns(x,y);t+=a;x=x*2.03f+17.1f;y=y*2.03f+9.7f;a*=.5f;}return s/t;}
static F *H,*DC,*RV,*WL; static int wet=0,I2=0;/* I2: the second island, Tamoani (run with ISLE=2) */
/* river line: u, v, half width */
static F R[][3]={{1330,330,20},{1240,520,22},{1120,700,24},{1062,860,26},{1058,960,30},{1060,1130,34},{1090,1290,32},{1180,1480,34},{1150,1680,36},{1070,1880,36},{1110,2090,40},{1220,2290,46},{1310,2480,60},{1380,2620,90}};
#define NR 14
static F RS[200][4];static int NS=0;static void mkriver(){for(int i=0;i<NR-1;i++)for(int k=0;k<8;k++){F t=k/8.f;F*a=R[i>0?i-1:0],*b=R[i],*c=R[i+1],*d=R[i+2<NR?i+2:NR-1];for(int q=0;q<3;q++)RS[NS][q]=.5f*(2*b[q]+(c[q]-a[q])*t+(2*a[q]-5*b[q]+4*c[q]-d[q])*t*t+(3*b[q]-a[q]-3*c[q]+d[q])*t*t*t);RS[NS][3]=i+t;NS++;}for(int q=0;q<3;q++)RS[NS][q]=R[NR-1][q];RS[NS][3]=NR-1;NS++;}
static F seg(F u,F v,F a,F b,F c,F d,F*t){F x=c-a,y=d-b,q=clampf(((u-a)*x+(v-b)*y)/(x*x+y*y),0,1);*t=q;return hypotf(u-a-x*q,v-b-y*q);}
static F smin(F a,F b,F k);
/* Tamoani: the gorge that runs right across, and the Moon Pool */
static F G2[][2]={{60,1330},{420,1300},{760,1210},{1010,1190},{1300,1240},{1640,1160},{2050,1080},{2360,1060}};
static F gorge(F u,F v){F m=1e9,t;for(int i=0;i<7;i++){F d=seg(u,v,G2[i][0],G2[i][1],G2[i+1][0],G2[i+1][1],&t);if(d<m)m=d;}return m-34-(fb(u*.012f,v*.012f,3)-.5f)*26;}
static F pool2(F u,F v){return hypotf((u-1420)*.8f,(v-1610)*1.f)-104+(fb(u*.014f+4,v*.014f,3)-.5f)*36;}
static F coast2(F u,F v);static F river(F u,F v,F*w,F*al){if(I2){*w=30;*al=0;return fminf(fmaxf(gorge(u,v),6-coast2(u,v)),pool2(u,v));}F m=1e9;for(int i=0;i<NS-1;i++){F t,d=seg(u,v,RS[i][0],RS[i][1],RS[i+1][0],RS[i+1][1],&t),k=mixf(RS[i][2],RS[i+1][2],t);if(d-k<m){m=d-k;*w=k;*al=mixf(RS[i][3],RS[i+1][3],t);}}F p=hypotf((u-1060)*.86f,(v-1130)*1.f)-108;if(p<m+30)*al=fminf(*al,5);return v>1000?smin(m,p,40):m;}
/* distance to the coast, land positive */
static F blob(F u,F v,F cu,F cv,F a,F b){F x=(u-cu)/a,y=(v-cv)/b,r=sqrtf(x*x+y*y);return(1-r)*(a<b?a:b);}
static F smax(F a,F b,F k){F h=fmaxf(k-fabsf(a-b),0)/k;return fmaxf(a,b)+h*h*k*.25f;} static F smin(F a,F b,F k){return-smax(-a,-b,k);}
static F coast2(F u,F v){F d=blob(u,v,1180,1620,860,980);d=smax(d,blob(u,v,760,2150,470,480),160);d=smax(d,blob(u,v,1720,1000,480,520),170);d=smax(d,blob(u,v,640,980,430,420),150);/* landing bay */d=smin(d,-blob(u,v,1130,2830,360,330),120);/* tide bay */d=smin(d,-blob(u,v,2190,1790,330,260),90);F t,a=40-seg(u,v,1500,2560,1760,2700,&t);d=smax(d,a,70);
 d+=(fb(u*.006f+31,v*.006f+8,4)-.5f)*110+(fb(u*.022f+5,v*.022f,3)-.5f)*24;return d;}
static F coast(F u,F v){if(I2)return coast2(u,v);F d=blob(u,v,1120,1480,930,1230);d=smax(d,blob(u,v,1640,820,560,600),160);d=smax(d,blob(u,v,560,2150,420,560),160);d=smax(d,blob(u,v,2020,1850,300,480),120);/* lagoon */F l=blob(u,v,1560,2800,430,470);d=smin(d,-l,140);/* sand arm round the lagoon */F t,a=46-seg(u,v,1930,2300,2010,2640,&t);F b=40-seg(u,v,2010,2640,1880,2990,&t);a=smax(a,b,60);d=smax(d,a,50);/* little reef islets */d=smax(d,34-hypotf(u-1640,(v-3090)),30);d=smax(d,24-hypotf(u-1470,(v-3130)),30);/* cove */d=smin(d,-blob(u,v,2230,2020,170,210),70);
 d+=(fb(u*.006f,v*.006f,4)-.5f)*90+(fb(u*.022f,v*.022f,3)-.5f)*22;return d;}
static F cliffV(F u){return 1000+80*sinf(u*.0062f+.6f)+44*sinf(u*.019f)-46*fabsf(sinf(u*.011f+1))-(u>1250?(u-1250)*.9f:0)-(u<330?(330-u)*.7f:0);}static F cliffW(F u){return mixf(cliffV(u),1000,sm(230,90,fabsf(u-1060)));}
static F height2(F u,F v,F d){F h=d<0?fmaxf(d*.16f,-60):mixf(0,16,sm(0,170,d))+sm(120,520,d)*10;h+=(fb(u*.004f+15,v*.004f+3,3)-.5f)*14*sm(60,240,d);
 /* the wall of rock, with one gap for the thorns */F w=1965+46*sinf(u*.007f)+(fb(u*.02f,2,3)-.5f)*60,gp=fabsf(u-1130),r=sm(92,60,fabsf(v-w))*sm(40,96,gp+(fb(u*.05f,v*.05f,2)-.5f)*16)*sm(-20,50,d);h+=r*(104+(fb(u*.012f,v*.012f,3)-.5f)*50);
 /* high ground beyond the gorge */F g=gorge(u,v);F up=0;{F gy=1e9;for(int i=0;i<7;i++)if(u>=G2[i][0]&&u<=G2[i+1][0]){gy=mixf(G2[i][1],G2[i+1][1],(u-G2[i][0])/(G2[i+1][0]-G2[i][0]));}up=sm(gy+10,gy-10,v);}h+=up*(34+(fb(u*.005f+7,v*.005f,3)-.5f)*18)*sm(0,80,d);h+=(1-up)*sm(150,20,g)*26*sm(0,60,d);
 /* the headland the lamp stands on */F q=hypotf(u-1690,v-800);h+=70*sm(330,150,q)*sm(0,70,d);
 /* tooth rocks at the back */F bk=sm(700,560,v+70*sinf(u*.013f))*sm(-10,60,d)*sm(180,330,hypotf(u-1690,v-800));h+=bk*(150+(fb(u*.013f+3,v*.013f,3)-.5f)*150);
 struct{F u,v,r,h;}fl[]={{1010,2290,210,24},{640,1650,140,30},{700,1010,130,58},{1690,810,130,128},{1850,1640,110,16},{1000,1330,60,44},{1000,1080,60,58}};for(int i=0;i<7;i++){F k=sm(fl[i].r+80,fl[i].r-30,hypotf(u-fl[i].u,v-fl[i].v));h=mixf(h,fl[i].h,k*.85f);}
 return h;}
static F height(F u,F v,F d){if(I2)return height2(u,v,d);F h=d<0?fmaxf(d*.16f,-60):mixf(0,16,sm(0,190,d))+sm(120,600,d)*8;
 h+=(fb(u*.004f+5,v*.004f,3)-.5f)*14*sm(60,240,d);
 /* cliffs at the back */F c=cliffW(u)+(fb(u*.03f,v*.004f,3)-.5f)*46*sm(40,110,fabsf(u-1060)),p=sm(c+22,c-26,v)*sm(-10,60,d);F ph=128+(fb(u*.007f,v*.007f,3)-.5f)*26; p*=sm(1420,1250,u);h+=p*ph;
 /* a ledge half way */h+=sm(c+92,c+66,v)*sm(c-30,c+20,v)*34*sm(.42f,.62f,fb(u*.008f+40,2,2))*sm(1420,1250,u)*sm(0,60,d)*sm(90,200,fabsf(u-1060));
 /* volcano */F r=hypotf(u-1690,(v-700)),q=clampf(1-r/560,0,1);F an=atan2f(v-700,u-1690);F rid=fb(an*2.6f+20,r*.004f,4)-.5f;F vo=(q>.001f?430*powf(q,1.5f):0)*(1+rid*.62f*sm(60,230,r)*sm(560,300,r));if(r<74)vo-=(74-r)*1.1f;h+=vo;
 /* grove hill */h+=26*sm(300,60,hypotf(u-430,v-1600));
 /* ridge that hides the cove */F t,g=seg(u,v,1905,1560,1985,2130,&t);h+=74*sm(74,18,g+(fb(u*.03f,v*.03f,3)-.5f)*34)*sm(0,30,d);
 /* farm terraces, three steps up to the back */v+=(fb(u*.007f+3,1,2)-.5f)*90;F bx=fmaxf(fabsf(u-1590)-215,fabsf(v-1810)-190);if(bx<60){F s=sm(60,0,bx);F st=v<1690?44:v<1810?28:v<1930?13:0;F e=v<1690?sm(1690,1682,v):0;(void)e;F y=44*sm(1694,1686,v)+28*(1-sm(1694,1686,v))*sm(1814,1806,v)+13*(1-sm(1814,1806,v))*sm(1934,1926,v);(void)st;h=mixf(h,h*.3f+14+y,s);}
 /* flat places to build on */struct{F u,v,r,h;}fl[]={{700,1800,300,25},{430,1600,120,50},{1440,1330,150,25},{420,860,120,158}};for(int i=0;i<4;i++){F k=sm(fl[i].r+90,fl[i].r-30,hypotf(u-fl[i].u,v-fl[i].v));h=mixf(h,fl[i].h,k*.85f);}
 return h;}
static F Hs(F u,F v){u=clampf(u,0,UW-2);v=clampf(v,0,VH-2);int i=(int)u,j=(int)v;F a=u-i,b=v-j;F*p=H+j*UW+i;return mixf(mixf(p[0],p[1],a),mixf(p[UW],p[UW+1],a),b);}
static F path2(F u,F v){static F P[][4]={{1010,2290,1100,2470},{1010,2290,1130,1960},{1130,1960,1180,1800},{1180,1800,660,1660},{1180,1800,1000,1330},{1000,1330,1000,1080},{1000,1080,700,1010},{1000,1080,1560,850},{1180,1800,1840,1650}};F m=1e9;for(int i=0;i<9;i++){F t;F d=seg(u,v,P[i][0],P[i][1],P[i][2],P[i][3],&t);if(d<m)m=d;}return m+(fb(u*.02f,v*.02f,3)-.5f)*36;}
static F path(F u,F v){if(I2)return path2(u,v);/* trodden ways between the places */static F P[][4]={{700,1800,640,2150},{640,2150,560,2430},{700,1800,520,1650},{520,1650,440,1600},{700,1800,860,1560},{860,1560,960,1250},{860,1560,980,1700},{1230,1700,1360,1780},{1200,1360,1420,1340},{1420,1340,1560,1160},{640,2150,900,2330},{900,2330,1130,2400},{440,1600,330,1330}};F m=1e9;for(int i=0;i<13;i++){F t;F d=seg(u,v,P[i][0],P[i][1],P[i][2],P[i][3],&t);if(d<m)m=d;}return m+(fb(u*.02f,v*.02f,3)-.5f)*40;}
static C ground2(F u,F v,F h,F d,F ny){F n=fb(u*.012f+3,v*.012f,4),f=fb(u*.09f,v*.09f,3),g=ns(u*.5f,v*.5f);
 C gr=mx(hx(0x4cb088),hx(0x2f8f86),sm(.35f,.65f,n));gr=mx(gr,hx(0x86d2a0),sm(.55f,.8f,f)*.5f);gr=mx(gr,hx(0x3a7a94),sm(.6f,.85f,fb(u*.02f+9,v*.02f,3))*.55f);gr=mx(gr,hx(0x9a8ad0),sm(.66f,.8f,fb(u*.026f+40,v*.026f,3))*.5f);
 C sa=mx(hx(0xfbe6d4),hx(0xf0c8bc),sm(.35f,.7f,n));sa=mx(sa,hx(0xfff4ea),sm(.6f,.9f,f)*.6f);sa=mx(sa,hx(0xd0a0a0),sm(.86f,.97f,g)*.5f);
 F sd=sm(140,90,d+(n-.5f)*110+(f-.5f)*50-30*sm(2100,2450,v))*sm(60,38,h);C c=mx(gr,sa,sd);
 F di=fmaxf(sm(190,90,hypotf(u-1010,v-2290)+(n-.5f)*140),sm(22,8,path(u,v)))*(1-sd*.85f);di=fmaxf(di,sm(120,60,hypotf(u-700,v-1010)+(n-.5f)*60)*.8f);di=fmaxf(di,sm(130,70,hypotf(u-1690,v-810)+(n-.5f)*60)*.8f);C dr=mx(hx(0xc8a294),hx(0xa88088),sm(.3f,.7f,f));dr=mx(dr,hx(0xe4c4b0),sm(.7f,.95f,g)*.5f);c=mx(c,dr,di*.92f);
 c=mx(c,hx(0xc4988c),sm(26,2,d)*.8f*(d>0));
 F st=1/(1+30*fabsf(sinf(h*.17f+n*7)));C ro=mx(hx(0x9a8cb0),hx(0x6c6088),sm(.3f,.7f,fb(u*.05f,h*.06f,3)));ro=mx(ro,hx(0xc8bcd8),st*.6f);ro=mx(ro,hx(0x3c9484),sm(.62f,.76f,fb(u*.03f+3,h*.04f+v*.01f,3))*.85f);c=mx(c,ro,sm(.76f,.6f,ny));return c;}
static C ground(F u,F v,F h,F d,F sl,F ny){if(I2)return ground2(u,v,h,d,ny);F n=fb(u*.012f,v*.012f,4),f=fb(u*.09f,v*.09f,3),g=ns(u*.5f,v*.5f);
 C gr=mx(hx(0x74c24a),hx(0x4fa83e),sm(.35f,.65f,n));gr=mx(gr,hx(0xa6da5c),sm(.55f,.8f,f)*.55f);gr=mx(gr,hx(0x3c9440),sm(.6f,.85f,fb(u*.03f+9,v*.03f,3))*.5f);
 F jg=sm(420,120,hypotf(u-1470,(v-1310)))+sm(330,120,hypotf(u-1800,(v-1500)))*.8f;gr=mx(gr,hx(0x2f8a44),clampf(jg,0,1)*.6f);
 C sa=mx(hx(0xfbeac0),hx(0xf2d79c),sm(.35f,.7f,n));sa=mx(sa,hx(0xfff6dc),sm(.6f,.9f,f)*.6f);sa=mx(sa,hx(0xd8b478),sm(.86f,.97f,g)*.5f);
 F sd=sm(150,100,d+(n-.5f)*110+(f-.5f)*50-40*sm(1950,2350,v)-90*sm(2150,2500,v)*sm(1500,1200,u))*sm(64,40,h);C c=mx(gr,sa,sd);
 F di=fmaxf(sm(270,150,hypotf(u-700,(v-1800))+(n-.5f)*170),sm(24,8,path(u,v)))*(1-sd*.85f);di=fmaxf(di,sm(110,60,hypotf(u-430,v-1600)+(n-.5f)*60)*.8f);C dr=mx(hx(0xdca468),hx(0xc98a52),sm(.3f,.7f,f));dr=mx(dr,hx(0xf0c48c),sm(.7f,.95f,g)*.5f);c=mx(c,dr,di*.92f);
 /* wet sand */c=mx(c,hx(0xcfa36a),sm(26,2,d)*.8f*(d>0));
 /* volcano: black sand and rock */F r=hypotf(u-1690,v-700);F an2=atan2f(v-700,u-1690);F vk=sm(470,330,r+(n-.5f)*170);C vr=mx(hx(0x6a5c62),hx(0x463e48),f);vr=mx(vr,hx(0xa07a68),sm(.6f,.8f,n)*.5f);vr=mx(vr,hx(0x8a4a3a),sm(150,60,r)*.6f);c=mx(c,vr,vk);
 /* bare rock where it is steep */F st=1/(1+30*fabsf(sinf(h*.17f+n*7)));C ro=mx(hx(0xc89a70),hx(0xa0785a),sm(.3f,.7f,fb(u*.05f,h*.06f,3)));ro=mx(ro,hx(0xe0b888),st*.6f);ro=mx(ro,hx(0x5aa048),sm(.62f,.76f,fb(u*.03f+3,h*.04f+v*.01f,3))*.85f);ro=mx(ro,mx(hx(0x6e6068),hx(0x443c48),fb(an2*9,h*.03f,3)),vk);c=mx(c,ro,sm(.76f,.6f,ny));
 return c;}
int main(int ac,char**av){wet=ac>1&&atoi(av[1]);I2=getenv("ISLE")&&atoi(getenv("ISLE"))==2;mkriver();H=malloc(sizeof(F)*UW*VH);DC=malloc(sizeof(F)*UW*VH);RV=malloc(sizeof(F)*UW*VH);WL=malloc(sizeof(F)*UW*VH);F*AL=malloc(sizeof(F)*UW*VH);
#pragma omp parallel for
 for(int j=0;j<VH;j++)for(int i=0;i<UW;i++){F d=coast(i,j),h=height(i,j,d),w,al,rv=river(i,j,&w,&al);rv+=(ns(i*.05f,j*.05f)-.5f)*9;F bank=sm(16,-10,rv);int id=j*UW+i;F pd=hypotf((i-1060)*.86f,j-1130)-108;F deep=13+15*sm(-5,-80,pd);F lvl=h;if(I2){F p2=pool2(i,j),g2=gorge(i,j);int po=p2<g2;bank=sm(po?14:8,po?-10:-14,rv);deep=po?12+16*sm(-5,-70,p2):fmaxf(20,h-2);if(!po)lvl=16;else lvl=32;}/* the bed */h-=bank*deep;DC[id]=d;RV[id]=rv;AL[id]=al;H[id]=h;WL[id]=I2?(lvl==32?0:10)+(lvl==32?-999:0):lvl-6;}
 /* water level along the river: smooth it so the surface lies flat across */
 F LV[NR+1];for(int k=0;k<NR;k++){int i=(int)R[k][0],j=(int)R[k][1];F s=0;int n=0;for(int a=-170;a<=170;a+=6){int q=clampf(i+a,0,UW-1);F rr=RV[j*UW+q];if(rr>10&&rr<34){s+=H[j*UW+q];n++;}}LV[k]=n?s/n-5:H[j*UW+i]+6;}LV[NR]=0;LV[NR-1]=1;LV[NR-2]=4;LV[4]=LV[5]=LV[5]<34?LV[5]:26;
 for(int k=5;k<NR;k++)if(LV[k]>LV[k-1])LV[k]=LV[k-1];fprintf(stderr,"levels");for(int k=0;k<NR;k++)fprintf(stderr," %.0f",LV[k]);fprintf(stderr,"\n");
if(I2){/* one flat level for the pool, one for the gorge */F s=0;int n=0;for(int id=0;id<UW*VH;id++){int i=id%UW,j=id/UW;F p2=pool2(i,j);if(p2>12&&p2<26){s+=H[id];n++;}}s=s/(n?n:1)-7;for(int id=0;id<UW*VH;id++)if(WL[id]<-900)WL[id]=s;fprintf(stderr,"pool %.0f\n",s);}
 else
#pragma omp parallel for
 for(int id=0;id<UW*VH;id++){F a=clampf(AL[id],0,NR-1);int k=(int)a;WL[id]=k>=3&&k<5?(H[id]>80?LV[3]:LV[5]):mixf(LV[k],LV[k+1<NR?k+1:k],a-k);}
 /* sun and sky on every spot */for(int q=0;q<UW*VH;q++)if(!(H[q]<700&&H[q]>-200))H[q]=H[q>UW?q-UW:0];F*SH=malloc(sizeof(F)*UW*VH),*AO=malloc(sizeof(F)*UW*VH);F lx=-.59f,ly=.79f,lz=-.17f;
#pragma omp parallel for schedule(dynamic,16)
 for(int j=0;j<VH;j++)for(int i=0;i<UW;i++){F h=H[j*UW+i]+.6f,s=1;for(F t=2;t<520;t*=1.09f,t+=1){F d=h+ly/.614f*t-Hs(i+lx/.614f*t,j+lz/.614f*t);if(d<0){s=0;break;}s=fminf(s,d/t*7);}SH[j*UW+i]=clampf(s,0,1);F a=0;static F rr[3]={6,18,50};for(int k=0;k<3;k++){F q=0;for(int m=0;m<8;m++){F an=m*.785f+k;q+=clampf((Hs(i+cosf(an)*rr[k],j+sinf(an)*rr[k])-h)/rr[k],0,1.4f);}a+=q/8*(k==0?.5f:.42f);}AO[j*UW+i]=clampf(1-a,.25f,1);}
 int W=(int)(UW*SC),HH=(int)((VH*.5f+TOP)*SC),W2=W*SS,H2=HH*SS;C*im=malloc(sizeof(C)*W2*H2);F*al=calloc(W2*H2,sizeof(F));F K=SC*SS;
#pragma omp parallel for schedule(dynamic,32)
 for(int x=0;x<W2;x++){F u=(x+.5f)/K;int y=H2-1;for(F v=VH-1.5f;v>0&&y>=0;v-=.34f){F h=Hs(u,v);int ii=(int)clampf(u,0,UW-1),jj=(int)v,id=jj*UW+ii;F d=DC[id],rv=RV[id];F sea=h<0?0:-1e9f;F surf=h;int ws=0;if(h<0&&d<60){surf=0;ws=1;}F wl=WL[id];if(wet&&rv<14&&h<wl&&d>-30&&fabsf(Hs(u,v+3)-Hs(u,v-3))<14&&(I2||!(v>962&&v<1014&&u<1200))){surf=wl;ws=2;}F sy=(v*.5f-surf*.866f+TOP)*K;int yt=(int)ceilf(sy);if(yt>y)continue;
   F e=1.4f;F dx=(Hs(u+e,v)-Hs(u-e,v))/(2*e),dz=(Hs(u,v+e)-Hs(u,v-e))/(2*e);/* clay thumbprints */F bm=.42f;F gx=(fb((u+1)*.11f,v*.11f,4)-fb((u-1)*.11f,v*.11f,4))*bm*3,gz=(fb(u*.11f,(v+1)*.11f,4)-fb(u*.11f,(v-1)*.11f,4))*bm*3;F nx=-dx-gx,ny=1,nz=-dz-gz,l=sqrtf(nx*nx+1+nz*nz);nx/=l;ny/=l;nz/=l;F nyr=1/sqrtf(1+dx*dx+dz*dz);
   C c=ground(u,v,h,d,0,nyr);if(rv<20&&d>0){C bed=mx(hx(0xb89468),hx(0x8a7058),ns(u*.12f,v*.12f));bed=mx(bed,hx(0xd8c8a8),sm(.7f,.8f,ns(u*.2f+7,v*.2f)));c=mx(c,bed,sm(16,2,rv)*.95f);}
   F lam=fmaxf(0,nx*lx+ny*ly+nz*lz),s=SH[id],ao=AO[id];F A=(.52f+ny*.10f)*(.36f+ao*.64f),S=lam*s*.56f;C o={c.r*(A*.94f+S*1.08f),c.g*(A*.98f+S),c.b*(A*1.14f+S*.84f)};
   if(ws==1){F dp=-h;C w=mx(hx(0x9af0dc),hx(0x3fd2c6),sm(1,11,dp));w=mx(w,hx(0x1fa8bc),sm(10,30,dp));w=mx(w,hx(0x147fae),sm(26,58,dp));F cr=fb(u*.018f,v*.018f,3);w=mx(w,hx(0x1c9a94),sm(.6f,.72f,cr)*sm(6,18,dp)*.5f);F t=sm(0,5,dp)*.8f+.18f;o=mx(o,w,t);F fr=sm(1.1f,.0f,dp);o=mx(o,hx(0xffffff),fr*.35f);}
   if(ws==2){F dp=wl-h;C w=mx(hx(0x8ceadc),hx(0x34bcc8),sm(1,9,dp));w=mx(w,hx(0x1c8cb4),sm(8,20,dp));F rp=ns(u*.09f,v*.035f+u*.02f);w=mx(w,hx(0xc8fff4),sm(.7f,.9f,rp)*.16f);w.r*=.82f+.18f*s;w.g*=.84f+.16f*s;o=mx(o,w,sm(-.5f,5,dp)*.9f+.06f);F fo=sm(2.4f,.3f,dp);o=mx(o,hx(0xf4fffc),fo*.5f);}
   F aa=1;if(ac>2)aa=ws==2||(rv<16&&d>0);
   for(;y>=yt&&y>=0;y--){im[y*W2+x]=o;al[y*W2+x]=aa;}}}
 unsigned char*o=malloc(W*HH*4);for(int y=0;y<HH;y++)for(int x=0;x<W;x++){F r=0,g=0,b=0,a=0;for(int p=0;p<SS;p++)for(int q=0;q<SS;q++){int k=(y*SS+p)*W2+x*SS+q;if(al[k]>0){r+=im[k].r;g+=im[k].g;b+=im[k].b;a++;}}if(a){r/=a;g/=a;b/=a;}F m=(r+g+b)/3;r=m+(r-m)*1.03f;g=m+(g-m)*1.03f;b=m+(b-m)*1.03f;unsigned char*t=o+(y*W+x)*4;t[0]=clampf(r,0,1)*255;t[1]=clampf(g,0,1)*255;t[2]=clampf(b,0,1)*255;t[3]=a*255/(SS*SS);}
 char fn[64];sprintf(fn,I2?"out/isle%d.rgba":"out/land%d.rgba",wet);FILE*f=fopen(fn,"wb");fwrite(o,1,W*HH*4,f);fclose(f);printf("%d %d\n",W,HH);
 if(!wet||I2){f=fopen(I2?"out/fields2.bin":"out/fields.bin","wb");for(int j=0;j<VH;j+=10)for(int i=0;i<UW;i+=10){F q[4]={H[j*UW+i],DC[j*UW+i],RV[j*UW+i],WL[j*UW+i]};fwrite(q,4,4,f);}fclose(f);}
 return 0;}

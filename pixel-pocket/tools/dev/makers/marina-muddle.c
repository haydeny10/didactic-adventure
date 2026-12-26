/* Finds the boat puzzles for Marina Muddle: random harbours, solved for the fewest slides.
   gcc -O3 -march=native marina-muddle.c -o /tmp/mm && /tmp/mm > /tmp/mm.txt */
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
typedef unsigned long long u64; typedef struct{int x,y,l,v;}B;
static B b[16];static int n;static u64 rs=88172645463325252ULL;static unsigned R(){rs^=rs<<13;rs^=rs>>7;rs^=rs<<17;return rs>>11;}
#define HS (1<<18)
static u64 hk[HS];static int hv[HS];static int stamp;static u64 Q[200000];static unsigned char D[200000];
/* a state is each boat's place along its line, 3 bits each */
static u64 mask(u64 s){u64 m=0;for(int i=0;i<n;i++){int p=(s>>(3*i))&7;for(int k=0;k<b[i].l;k++)m|=1ULL<<(b[i].v?(p+k)*6+b[i].x:b[i].y*6+p+k);}return m;}
static int add(u64 s){unsigned h=(s*0x9E3779B97F4A7C15ULL)>>46;while(hv[h]==stamp){if(hk[h]==s)return 0;h=(h+1)&(HS-1);}hv[h]=stamp;hk[h]=s;return 1;}
static int solve(){u64 s=0;for(int i=0;i<n;i++)s|=(u64)(b[i].v?b[i].y:b[i].x)<<(3*i);stamp++;int q=0,e=0;Q[e]=s;D[e++]=0;add(s);while(q<e){s=Q[q];int d=D[q++];if((s&7)==4)return d;u64 m=mask(s);for(int i=0;i<n;i++){int p=(s>>(3*i))&7;for(int g=-1;g<2;g+=2){int c=p;for(;;){int f=g>0?c+b[i].l:c-1;if(f<0||f>5)break;u64 t=1ULL<<(b[i].v?f*6+b[i].x:b[i].y*6+f);if(m&t)break;c+=g;u64 z=(s&~(7ULL<<(3*i)))|(u64)c<<(3*i);if(add(z)){if(e>=150000)return -1;Q[e]=z;D[e++]=d+1;}}}}}return -1;}
int main(){int want[36],got[36]={0};for(int i=0;i<36;i++)want[i]=i<9?3+i/1.6:i<18?8+(i-9)*.75:i<27?14+(i-18)*.7:20+(i-27)*.8;int left=36;for(long t=0;t<40000000&&left;t++){n=0;char g[36]={0};int rx=R()%3;b[n++]=(B){rx,2,2,0};g[12+rx]=g[13+rx]=1;int w=6+R()%8;for(int k=0;k<60&&n<w;k++){int l=R()%10<7?2:3,v=R()%100<56,x=R()%(v?6:7-l),y=R()%(v?7-l:6);if(!v&&y==2)continue;int ok=1;for(int i=0;i<l;i++)if(g[(v?y+i:y)*6+(v?x:x+i)])ok=0;if(!ok)continue;for(int i=0;i<l;i++)g[(v?y+i:y)*6+(v?x:x+i)]=1;b[n++]=(B){x,y,l,v};}
 int d=solve();if(d<3)continue;for(int i=0;i<36;i++)if(!got[i]&&want[i]==d){got[i]=1;left--;printf("%d %d ",i,d);for(int k=0;k<n;k++)printf("%d%d%d%d",b[k].x,b[k].y,b[k].l,b[k].v);puts("");fflush(stdout);break;}}
 for(int i=0;i<36;i++)if(!got[i])fprintf(stderr,"missing %d want %d\n",i,want[i]);}

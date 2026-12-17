 // Trunk exercises, locomotion and conditioning
 const has=(...codes)=>codes.includes(n), sides=cb=>[-1,1].map(cb);
 const ph=t*tau, swing=sin(ph);
 const bent=(p,h,b=1)=>[joint(p,h,27,27,b),h];
 const stride=(p,f,b=-1,r=0)=>[joint(p,f,40,39,b),f,r];
 const stability=(x,y,r=36)=>{
   dot([x,y],r,8);dot([x,y-1],r-2,9);
   for(let j of [-.48,-.16,.16,.48]){
     const w=r*Math.sqrt(1-j*j)-2;
     seg([x-w,y+j*r],[x+w,y+j*r],.7,8)
   }
 };
 const ball=(p,r=11)=>{dot(p,r,2);dot(p,r-2,4);seg(add(p,-r*.6,-r*.5),add(p,r*.6,r*.5),1,6)};
 const pad=(p,q)=>{seg(p,q,5,3);seg(add(p,0,-3),add(q,0,-3),1.3,8)};
 const post=(x,y)=>{seg([x,y],[x,184],3,8);seg([x-10,185],[x+10,185],2.8,3)};
 const pulley=(p,h)=>{post(p[0],Math.min(32,p[1]));seg(p,h,1.15,4);dot(p,6,2);dot(p,3,9);dot(h,3,3)};
 const pool=(y)=>{
   for(let row=0;row<3;row++){
     for(let i=0;i<10;i++){
       const x=-3+i*24+sin(ph+row)*3;
       seg([x,y+row*11],[x+9,y+row*11+2],1,row?10:9);
       seg([x+9,y+row*11+2],[x+19,y+row*11],1,row?10:9)
     }
   }
 };
 const helmet=face=>{oval(face[0],face[1]-8,13,7,3);seg(add(face,-9,-6),add(face,12,-10),1.2,7)};
 if(n===10){
   // Overhead view shows lateral flexion and the alternating heel contacts.
   const sh=[106+14*swing,58+6*u],hip=[106,106];
   const legs=sides(k=>[[106+k*15,130],[106+k*29,122],.48]);
   const arms=sides(k=>{
     const touch=.5+.5*k*swing;
     return [add(sh,22*k,26),add(sh,(21-6*touch)*k,46+8*touch)]
   });
   figure(add(sh,7*swing,-19),sh,hip,legs,arms,true)
 }else if(has(0,286,696,183,188,189,198,203,262,485,831,842,862,7,625,367,673)){
   const decline=has(198,203), twist=has(183,203,485,7), side=has(673), v=has(367,673);
   const hip=decline?[104,137]:n===262?[104,106]:[104,173];
   let a=-1.55+s*(n===0?1.07:has(286,696)?1.42:side?.57:v?.99:.5);
   if(decline){a-=.2;post(55,167);post(182,143);pad([28,168],[191,136]);pad([161,123],[178,124])}
   if(n===262){stability(81,150,38);a=-1.87+.66*s}
   if(n===7)a=-1.25+.22*u;
   if(n===625)a=-1.54;
   if(n===831)a=-1.54+.81*s;
   const sh=polar(hip,51,a-PI/2),face=[...polar(sh,20,a-PI/2+.15),a+.24];
   const feet=n===262?[124,181]:decline?[165,130]:[161,181];
   let legs=both(stride(hip,feet)),arms;
   if(n===189){stability(167,152);legs=both([[109,122],[153,111],-1.2])}
   if(n===286)legs=sides(k=>[[136+7*k,151+k*12],[158,179],-.7]);
   if(n===485)legs=[[[142,170],[176,180],-.35],[[139,157],[170,174],-.45]];
   if(n===183)legs=[stride(hip,feet),[[102,133],[138,126],-1.45]];
   if(n===842)legs=both([[87,135],[120,118],-1.5]);
   if(n===831||v){
     const b=n===831?-1.72:-.07-s*(side?.46:1.01);
     legs=sides(k=>[polar(hip,39,b+.035*k),polar(hip,78,b+.035*k),b-.32])
   }
   if(n===625)legs=sides(k=>{const b=-.49+.29*k*sin(2*ph);return [polar(hip,39,b),polar(hip,78,b),b-.35]});
   if(n===7)legs=sides(k=>{
     const b=(1+k*swing)*.5,kn=polar(hip,39,-.29-1.78*b);
     return [kn,polar(kn,38,-.19+.65*b),-.85+.65*b]
   });
   if(has(0,286,696,831,842,367,188,673)){
     let b=has(831)?-.93-.17*s:n===842?-.64:n===188?a-PI/2:n===367?-3.12+2.75*s:n===673?-.49:-.22+.34*s;
     arms=both([polar(sh,27,b),polar(sh,54,b)]);
     if(side)arms=[[add(sh,-23,183-sh[1]),[7,183]],bent(sh,add(face,3,1),1)]
   }else if(n===625)arms=both([add(sh,25,8),add(sh,52,10)]);
   else if(n===862||n===198)arms=both([add(sh,22,-3),add(sh,9,-20)]);
   else{
     const turn=n===7?swing:twist?s:.1;
     arms=sides(k=>[add(sh,7+15*k*turn,-23+6*k*turn),add(face,6,-1)]);
     if(twist){sh[0]+=5*Math.abs(turn);face[0]+=5*Math.abs(turn)}
   }
   figure(face,sh,hip,legs,arms);
   if(n===862)ball(add(sh,9,-21))
 }else if(has(2,113,130,400,791)){
   const kneel=has(113,400), standing=n===791;
   const hip=kneel?[97,140]:standing?[96,106]:[96,137];
   const a=(kneel?.52:standing?.24:.03)+s*(kneel?.89:.86);
   const sh=polar(hip,50,a-PI/2),face=[...polar(sh,19,a-1.23),a+.27];
   const h=add(face,0,3);
   let legs=both(kneel?[[105,179],[65,171],1.51]:stride(hip,[132,181]));
   if(standing)legs=both(stride(hip,[108,181]));
   else if(!kneel){post(94,151);pad([79,152],[126,152])}
   if(n===2){post(64,73);dot([64,136],9,3);seg([64,136],sh,4,4);pad([124,184],[151,184])}
   else pulley([n===130?33:201,10],add(h,-5,-9));
   figure(face,sh,hip,legs,sides(k=>[polar(sh,27,a+.53+k*(n===400?.53*s:.05)),h]));
   if(n===2)pad(add(sh,-9,-6),add(sh,10,-6));
   else seg(add(h,-5,-9),h,2.2,3)
 }else if(has(126,180,205,274,420)){
   const bench=has(205,274),hip=[93-5*s,(bench?126:172)-12*s],sh=[42, n===205?112:bench?126:172];
   if(bench){post(33,141);post(91,143);pad([8,n===205?117:141],[103,144])}
   const kn=polar(hip,40,-.17-1.97*s),f=polar(kn,39,-.04+.44*s);
   if(n===126) {pulley([216,174],f);dot(f,6,3)}
   if(n===180){sh[0]+=14*s;sh[1]-=32*s}
   const a=n===180?-1.53+.67*s:n===205?-1.22:-1.54;
   const h=n===205?[10,112]:bench?[90,141]:[95,182];
   let arms=both(bent(sh,h,-1));
   if(n===180){const b=-3.14+s*2.79;arms=both([polar(sh,27,b),polar(sh,52,b+.7*s)])}
   figure(ahead(sh,a),sh,hip,both([kn,f,-.9]),arms);
   if(n===126)seg(add(f,-4,-4),add(f,4,5),2.2,3);
   if(n===205)dot(h,4,2)
 }else if(n===653){
   post(73,148);pad([36,148],[116,148]);
   const hip=[87,131],a=-.63+s*.39,sh=polar(hip,51,a-PI/2);
   const k=polar(hip,40,-.22-1.03*s);
   stand(hip,a,both([k,polar(k,39,.08+.61*s),-.35]),both(bent(sh,[64,145])))
 }else if(has(263,817,735,108)){
   const pike=n===108,crawl=n===735;
   let sh=[159,pike?153:130],hip=add(sh,-50,13),f=[35,173];
   let legs,arms;
   if(crawl){
     legs=sides(k=>{
       const q=.5+k*swing*.5;
       return [at([70,156],[127,170],q),[36+53*q,174],1.18]
     });
     arms=sides(k=>bent(sh,[161-20*k*swing,182],1))
   }else if(pike){
     sh=[162-25*s,154+9*s];hip=joint(sh,f,51,78,1);
     legs=both([at(hip,f,.51),f,1.17]);arms=both([[161,182],[189,182]])
   }else{
     sh=[161,129];hip=at([110,125],[120,103]);f=at([35,117],[65,143]);
     if(n===263){f[1]=117;f[0]+=11*s;stability(f[0]+13,156,32);hip[1]-=12*s}
     else{seg([34,16],f,1.7,3);seg([41,16],add(f,6,0),1.5,4);pad([25,15],[50,15])}
     legs=both(stride(hip,f,-1,1.24));arms=both([[161,156],[161,182]])
   }
   figure(ahead(sh,1.37),sh,hip,legs,arms);
   if(n===817)seg(add(f,-4,-3),add(f,7,5),2.5,3)
 }else if(has(321,397)){
   const hang=n===321,hip=[101,hang?114:89],sh=add(hip,0,-51);
   const h=hang?[104,10]:[107,91];
   if(hang)pad([75,10],[135,10]);
   else{post(88,94);post(130,94);pad([74,94],[139,94])}
   const k=polar(hip,39,1.49-1.55*s),f=polar(k,38,hang?1.61-1.43*s:2.72-1.43*s);
   stand(hip,0,both([k,f,hang?-.5*s:1-s]),both(bent(sh,h,1)));
   if(!hang)seg([83,95],[138,95],2.7,3)
 }else if(has(3,43,815)){
   const trx=n===815,bar=n===43;
   const k=[65,178],f=[26,171],r=bar?18:10;
   const hip=trx?polar([62,179],77,-1.46+.51*s):polar(k,40,-1.04+.74*s);
   const a=trx?.1+.51*s:1.04+.23*s,sh=polar(hip,51,a-PI/2);
   const h=trx?joint(sh,[18,-61],54,156,1):[sh[0]+49*s,188-r];
   if(trx){pad([7,-61],[29,-61]);seg([18,-61],h,1.6,4)}
   const legs=trx?both([at(hip,[62,179],.5),[62,179],.28]):both([k,f,1.55]);
   stand(hip,a,legs,both(bent(sh,h,1)));
   if(!trx){dot(h,r,2);dot(h,r-3,bar?4:9);dot(h,4,2);dot(h,2,6)}
   else seg(add(h,-4,6),add(h,5,-5),2.6,3)
 }else if(has(62,247,492)){
   const sh=polar([106,103],51,-1.57+.42*s),head=polar(sh,20,-1.57+.42*s);
   const line=x=>polar(sh,x,.42*s);
   if(n===62)seg(line(-83),line(83),2.5,3);
   const arms=sides(k=>{
     const p=add(sh,17*k,0);
     if(n===62)return [add(p,23*k,17),line(50*k)];
     if(n===492&&k<0)return [add(p,-13,23),add(p,-8,-3)];
     return [add(p,k*3,27),add(p,k*4,53)]
   });
   if(n===492)pulley([25,9],arms[0][1]);
   figure(head,sh,[106,103],frontLegs,arms,true);
   if(n===247)weight(arms[1][1],false)
 }else if(has(548,622,832)){
   const b=n===832,y=b?100:170;
   if(b)stability(106,151,37);
   const sh=[106+9*swing,y-47],p=add(sh,21*swing,6);
   const legs=sides(k=>[[106+29*k,b?137:139],[106+k*(b?42:35),181]]);
   const arms=sides(k=>[add(sh,k*23+swing*11,22),add(p,b?-13*k:5*k,0)]);
   figure(add(sh,6*swing,-19),sh,[106,y],legs,arms,true);
   if(n===548)weight(p)
 }else if(has(129,534,759,760)){
   const v=n===534?ease((s-.3)/.7):s;
   const h=at([47,n===759?101:n===760?29:61],[164,n===759?32:n===760?106:61],v);
   if(n===534)h[0]+=35*(1-ease(s/.3));
   pulley([13,n===759?175:n===760?12:61],h);
   const sh=[100+12*v,53];
   const arms=sides(k=>[add(sh,(h[0]-sh[0])*.44+k*12,9+(h[1]-53)*.42+(n===534?20*(1-ease(s/.3)):0)),add(h,k*3,0)]);
   figure(add(sh,(v-.5)*9,-19),sh,[106,104],frontLegs,arms,true);
   seg(add(h,-3,-5),add(h,3,5),2.2,2)
 }else if(n===333){
   post(85,123);seg([34,176],[97,122],4,4);pad([80,132],[99,115]);pad([27,167],[42,179]);
   const hip=[96,111],a=2.24-1.47*s,sh=polar(hip,51,a-PI/2);
   stand(hip,a,both([[68,138],[39,166],.57]),both([polar(sh,26,a+1.13),polar(sh,12,a-.22)]))
 }else if(has(600,811)){
   const bench=n===600,hip=[93,bench?119:172],sh=[144,hip[1]-(bench?0:s*6)];
   if(bench){post(112,134);post(168,134);pad([99,135],[177,135])}
   const b=bench?2.46+.68*s:3.16+.19*s;
   const legs=both([polar(hip,39,b),polar(hip,77,b),1.41]);
   const arms=bench?both(bent(sh,[178,134])):both([add(sh,26,6-6*s),add(sh,52,8-13*s)]);
   figure(ahead(sh,1.51),sh,hip,legs,arms)
 }else if(has(377,378)){
   const halo=n===378,p=halo?[106+32*swing,31+25*cos(ph)]:[106+44*swing,140+10*sin(ph*2)];
   const bell=()=>{seg(add(p,-7,-2),add(p,7,-2),2,3);for(const k of [-1,1])seg(add(p,k*7,-2),add(p,k*8,10),2,3);ball(add(p,0,13),10)};
   const back=halo?cos(ph)<0:sin(ph*2)<0;
   if(back)bell();
   if(halo)front(sides(k=>[add(p,18*k,10),add(p,6*k,0)]));
   else{
     const arms=sides(k=>{const q=at([106+k*35,131],p,ease(.89+k*swing));return [at([106+k*17,89],q,.5),q]});
     figure([106,75],[106,94],[106,123],sides(k=>[[106+27*k,144],[106+36*k,181]]),arms,true)
   }
   if(!back)bell()
 }else if(has(24,271,430,32,702,399,621,833,698)){
   const kneel=n===399,water=n===24,push=n===702,wallMarch=n===430,run=has(621,833),skate=n===698;
   const x=push?114:n===32?56:wallMarch?116:101;
   const a=wallMarch?.63:push?.66:skate?.53:run?.18:n===32?-.15:.04;
   const y=kneel?139:skate?103:push?122:wallMarch?106:n===32?111:111-(n===271?12:run?10:5)*u;
   const hip=[x+(skate?11*swing:0),y],sh=polar(hip,51,a-PI/2);
   const legs=sides(k=>{
     const q=swing*k,v=cos(ph)*k;
     if(kneel)return [[107,178],[69,171],1.42];
     if(skate)return stride(hip,[hip[0]-20+27*q,173-7*Math.max(0,v)],-1,-.08);
     if(push||n===32)return stride(hip,[x-(push?35:0)+22*q,(push?173:181)-Math.max(0,v)*17],-1,push?.59:0);
     if(run)return stride(hip,[x-10+36*q,176-42*Math.max(0,v)],-1,.62+.48*v);
     const h=Math.max(0,q),lift=n===271?6*u:0;
     const f=[x-(wallMarch?37:1)+(wallMarch?51:30)*h,(wallMarch?173:181)-36*h-lift];
     return stride(hip,f,-1,wallMarch?.62:.24*h)
   });
   const arms=sides(k=>{
     if(wallMarch||push){const h=[200,push?92:70+k*2];return [at(sh,h,.5),h]}
     if(n===32)return bent(sh,[93,85+3*k]);
     const b=1.44+.92*k*swing,e=polar(sh,26,b);
     return [e,polar(e,26,b-1.71)]
   });
   if(wallMarch)box(203,14,5,174,9);
   if(water){post(164,60);seg([164,60],[192,60],3,3)}
   if(push||n===32){
     const start=push?200:175;
     seg([start-5,184],[start+54,184],4,3);seg([start+54,184],[start+62,176],4,3);
     seg([start+28,184],[start+28,142],3,8);
     for(let j=0;j<3;j++)seg([start+13,177-j*6],[start+43,177-j*6],2.6,j===1?4:2);
     if(push)seg([start,184],[start,78],3,3);
     else for(const pair of arms)seg(pair[1],[start,181],1.4,4)
   }
   if(n===621){
     pad([34,191],[171,191]);seg([167,189],[185,60],4,8);pad([149,82],[181,82]);pad([176,51],[191,62]);
     seg(hip,[168,103],1,12)
   }
   if(kneel)pad([54,188],[127,188]);
   stand(hip,a,legs,arms);
   if(water)pool(107);
   if(skate){
     helmet(ahead(sh,a));
     for(const [k,f] of legs){
       dot(k,8,3);
       for(let j=-3;j<18;j+=6)dot(add(f,j,10),3,4)
     }
     for(const [el] of arms)dot(el,6,3)
   }
 }else if(n===34){
   post(165,78);pad([145,77],[179,77]);dot([106,181],7,4);
   const ang=.13*swing;
   seg(polar([106,173],43,ang),polar([106,173],-43,ang),4,3);
   const hip=[106+8*swing,93],sh=add(hip,4,-51);
   figure(ahead(sh,.07),sh,hip,sides(k=>stride(hip,polar([106,163],21*k,ang),-1,ang)),both(bent(sh,[148,76])))
 }else if(n===68){
   const hip=[55,122],sh=[74,75];
   const arms=sides(k=>{
     const h=[115,96+26*swing*k];let p=h;
     for(let j=1;j<=36;j++){
       const v=j/36,q=[115+130*v,96+80*v+26*(1-v)*k*sin(ph-v*9)];
       seg(p,q,2.7,k===1?3:8);p=q
     }
     return bent(sh,h)
   });
   dot([245,177],9,4);
   figure(ahead(sh,.39),sh,hip,sides(k=>stride(hip,[61+k*12,181])),arms)
 }else if(has(88,269,585,261,749,798)){
   const bike=has(88,269,585),rec=n===585,road=n===88,air=n===269,ell=n===261,stairs=n===798;
   const hip=rec?[66,122]:bike?[87,82]:[100,75+5*u];
   const a=rec?-.17:road?.67:air?.25:.16,sh=polar(hip,51,a-PI/2);
   const hub=rec?[116,143]:[109,135];
   if(!road)seg([37,185],[184,185],3,4);
   const wheel=(x,y,r)=>{
     dot([x,y],r,2);dot([x,y],r-3,0);
     for(let i=0;i<8;i++)seg([x,y],polar([x,y],r-3,i*PI/4+ph),1,9);
     dot([x,y],4,3)
   };
   if(bike){
     if(road){wheel(46,154,33);wheel(165,154,33);seg([46,154],hub,3,8);seg([46,154],[87,97],3,8)}
     else {wheel(160,151,29);seg([72,184],hub,3,8);seg([75,184],[75,102],3,8)}
     seg(hub,add(hip,0,13),3,8);pad(add(hip,-15,13),add(hip,14,13));dot(hub,12,4);
     if(rec)pad([48,71],[58,133]);
     else{seg(hub,[149,94],3,8);seg([149,94],[87,97],3,8);seg([165,154],[147,67],3,8)}
   }else{
     seg([152,185],[163,32],4,8);pad([136,54],[160,54]);pad([154,29],[170,35]);
     if(stairs)poly([[39,183],[152,183],[152,94]],9);
     if(ell)wheel(52,161,23)
   }
   const legs=sides(k=>{
     let f;
     if(bike)f=add(hub,(rec?18:19)*k*cos(ph)-8,18*k*swing-7);
     else if(ell)f=[100+26*k*cos(ph),141+10*k*swing];
     else if(stairs){const v=(t+(k<0?.5:0))%1,w=v<.65?v/.65:1-ease((v-.65)/.35);f=[122-33*w,118+28*w-(v>.65?16*sin((v-.65)/.35*PI):0)]}
     else f=[101,131+17*k*swing];
     const p=add(f,7,9);
     if(bike)seg(hub,p,2,k>0?3:8);
     else if(!stairs)seg([ell?52:155,ell?161:174],p,2,8);
     seg(add(p,bike?-7:-18,0),add(p,bike?7:18,0),2.8,3);
     return stride(hip,f)
   });
   const arms=sides(k=>{
     const h=rec?[80,117]:air?[139+22*k*cos(ph),55]:road?[147,69]:[140,54];
     if(air)seg([150,149],h,2.7,k===1?3:8);
     return bent(sh,h)
   });
   stand(hip,a,legs,arms);
   if(road)helmet(ahead(sh,a))
 }else if(n===107){
   const down=ease(s/.46),back=ease((s-.46)/.54);
   const hip=at([119,104],[113,142],down);hip[0]-=11*back;hip[1]-=12*back;
   const a=1.23*down+.34*back,sh=polar(hip,51,a-PI/2);
   const legs=sides(k=>{
     const w=k<0?ease(back*2):ease(back*2-1);
     const f=at([125,181],[38,173],w);f[1]-=12*sin(w*PI);
     return stride(hip,f,-1,w*1.23)
   });
   const b=-1.53+3.1*down,arms=both([polar(sh,26,b),polar(sh,52,b)]);
   stand(hip,a,legs,arms)
 }else if(has(145,474,12,410,412)){
   const vine=n===145,band=n===474,bound=has(12,410);
   const w=vine?ease((t-.08)/.24)+ease((t-.58)/.24):s;
   const x=vine?63+41*w:band?106+6*swing:65+82*s;
   const jump=vine||band?0:Math.pow(sin(ph),2),depth=n===12?8*s:band?3*swing:0;
   const hip=[x,(band?119:vine?110:119-31*jump)+depth],sh=add(hip,0,band?-44:-50);
   const legs=sides(k=>{
     let f;
     if(vine){
       const q=t-(k===1?0:.25);
       const step=ease(q*4)+ease((q-.5)*4);
       f=[k===1?76+step*41:52+76*ease(q*4)+6*ease((q-.5)*4),181-12*Math.max(0,sin(2*ph*k))]
     }else if(band)f=[106+19*k+10*swing,181-9*Math.max(0,k*cos(ph))+depth*k];
     else if(bound)f=[x+7*k+23*swing,181+depth-15*(1-k*(2*s-1))-13*jump];
     else f=[x+12*k,181-20*jump];
     return [[x+k*(bound?17:22)+.25*(f[0]-x),.5*(f[1]+hip[1])-6],f]
   });
   const arms=sides(k=>vine?[add(sh,42*k,1),add(sh,67*k,1)]:[add(sh,k*23+(2*s-1)*15,22),add(sh,k*12+(2*s-1)*28,1)]);
   if(n===412)seg([94,186],[118,186],2,12);
   figure(add(sh,0,-19),sh,hip,legs,arms,true);
   if(band)seg(at(hip,legs[0][0],.81),at(hip,legs[1][0],.81),3.8,12)
 }else if(has(284,285,778,740,360,615)){
   const split=n===740,jumpRope=n===615,wide=n===285,db=n===360;
   const jump=split?u:jumpRope?s:db?0:Math.max(0,1-((t-.54)/.2)**2);
   const bend=split?1-u:db?ease((s-.28)/.72):jumpRope?0:Math.max(0,1-((t-.2)/.19)**2,1-((t-.83)/.16)**2);
   const x=n===778?61+85*ease((t-.33)/.41):wide?88+32*ease((t-.33)/.41):106;
   const hip=[x-(split?5:18)*bend,105+(split?21:29)*bend-(jumpRope?10:22)*jump];
   const a=(n===778?.77:split?.28:.53)*bend,sh=polar(hip,51,a-PI/2);
   if(db||wide||jumpRope){
     const mid=[x,hip[1]],neck=add(mid,0,-51+7*bend);
     const legs=sides(k=>{
       const f=[x+k*(wide?40:db?26:10),181-(jumpRope?10:22)*jump];
       return [[x+k*(wide?34:db?22:10)+k*12*bend,(f[1]+mid[1])/2-7*bend],f]
     });
     const arms=sides(k=>{
       const p=add(neck,17*k,0);
       if(db){const b=1.49*ease(s/.29);return [add(p,26*k*cos(b),26*sin(b)),add(p,52*k*cos(b),52*sin(b))]}
       return [add(p,k*5,25),add(p,k*(jumpRope?17:-9),jumpRope?44:52)]
     });
     if(jumpRope){
       const h=arms[0][1];
       let p=h;
       for(let j=1;j<=32;j++){
         const v=j/32,b=v*PI;
         const q=[106-34*cos(b)-28*sin(ph)*sin(b),h[1]-97*cos(ph)*sin(b)];
         seg(p,q,1.2,3);p=q
       }
     }
     figure(add(neck,0,-20),neck,mid,legs,arms,true);
     if(db)for(const pair of arms)weight(pair[1],false)
   }else{
     const legs=sides(k=>stride(hip,[x+(split?32*k*cos(ph):0),181-22*jump],-1,jump*.29));
     const arms=sides(k=>{
       const b=split?1.55+k*cos(ph):1.45+1.18*bend-2.25*jump;
       const e=polar(sh,26,b);return [e,polar(e,26,b-(split?1.68:.31))]
     });
     stand(hip,a,legs,arms)
   }
 }else if(n===468){
   const l=ease(t/.36),launch=ease((t-.25)/.18),drop=ease((t-.55)/.31);
   const hip=[64+24*l,105+15*l],a=.24*l,sh=polar(hip,51,a-PI/2);
   const h=add(sh,16+37*launch,8-13*launch),p=add(h,10+19*ease((t-.42)/.14)-9*drop,drop*113);
   box(194,19,6,169,8);dot([194,65],9,12);
   stand(hip,a,[stride(hip,[58,181]),stride(hip,[76+52*l,181-13*sin(l*PI)])],both(bent(sh,h)));
   ball(p)
 }else if(has(618,619)){
   const water=n===618,slide=ease(s/.69),pull=ease((s-.53)/.47);
   const hip=[103-43*slide,142],a=.43-.68*ease((s-.24)/.64),sh=polar(hip,51,a-PI/2);
   const h=add(sh,52-40*pull,12+8*pull);
   if(water){
     poly([[2,162],[202,162],[181,180],[26,180]],8);
     pool(180)
   }else{
     seg([30,173],[195,173],4,8);post(42,173);post(180,173);
     dot([188,144],27,3);dot([188,144],20,8);dot([188,144],6,2);
     seg([190,124],h,1.3,3)
   }
   pad(add(hip,-13,14),add(hip,13,14));pad([136,172],[148,151]);
   const arms=both([add(sh,26-39*pull,7+18*pull),h]);
   stand(hip,a,both(stride(hip,[134,159],-1,-.75)),arms);
   if(water){
     seg(sh,at(sh,hip,.55),14,12);arm(sh,arms[1],true);
     const tip=[196-h[0]*.8,186-14*Math.max(0,-swing)];
     seg(h,tip,2.2,3);seg(at(h,tip,.81),tip,5,4)
   }
 }else if(n===664){
   const hip=[92+4*swing,112],sh=[97+9*u,61];
   const arms=sides(k=>bent(sh,add(sh,16+37*Math.max(0,k*swing),-10+7*u)));
   figure(ahead(sh,.17),sh,hip,[stride(hip,[73,178],-1,.3),stride(hip,[120,181])],arms);
   for(const [,h] of arms)dot(h,6,3)
 }else if(has(393,821,824,822)){
   const breast=n===822,back=n===821,board=n===393;
   const hip=[85,125],sh=[135,122-(breast?14*s:0)];
   const face=[154,sh[1]-(board?10:breast?10*s:6),back?-1.51:board?.33:breast?1.47-s:1.33];
   const legs=sides(k=>{
     if(breast){
       const m=ease(s),kn=add(hip,-39+17*m,(10+19*k)*m);
       return [kn,add(kn,-38+24*m,(-18+8*k)*m),1.41-1.7*m]
     }
     const b=PI+.18*k*sin(2*ph);
     return [polar(hip,39,b),polar(hip,77,b+.09*k*cos(2*ph)),1.68]
   });
   const arms=sides(k=>{
     if(board)return bent(sh,[187,sh[1]+7+k*3]);
     if(breast)return [add(sh,26-30*s,24*s*k+7),add(sh,52-43*s,18*s+4*k)];
     const b=(back?1:-1)*ph+(k===1?0:PI),e=polar(sh,26,b);
     return [e,polar(e,26,b-(back?.19:.98)*Math.max(0,-sin(b)))]
   });
   if(board)seg([176,129],[215,129],4,12);
   figure(face,sh,hip,legs,arms);
   pool(130)
 }else throw Error('Unknown core exercise '+n)

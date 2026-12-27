/* Plaça d'Espanya: isleta, macetones, palmeras, semáforos y papeleras */
{const libres=(cx,cz,n,sep,m,desde)=>{const l=[];for(let r=desde||0;r<60&&l.length<n;r+=2.5)for(let a=0;a<6.28&&l.length<n;a+=2.5/Math.max(r,2.5)){const x=cx+Math.cos(a)*r,z=cz+Math.sin(a)*r;if(window.libre(x,z,m)&&!l.some(p=>Math.hypot(p[0]-x,p[1]-z)<sep)){l.push([x,z]);window.usados.push([x,z,m])}}return l};
libres(297,6,7,3.5,1).forEach(([x,z])=>{maceton(x,z,x);pared(x-.6,z,x+.6,z,.9)});
libres(310,20,14,8,1.5).forEach(([x,z],i)=>{palmeraZ(x,z,i*2.1,.85+(i%4)*.1);pared(x-.25,z,x+.25,z,6)});
libres(297,6,10,11,.6,6).forEach(([x,z],i)=>papelera(x,z,i));
libres(297,6,5,16,.4,3).forEach(([x,z],i)=>semaforo(x,z,Math.atan2(297-x,6-z),i<2));}

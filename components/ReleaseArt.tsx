"use client";

import { useEffect, useRef } from "react";

const tau=Math.PI*2;
const ease=(x:number)=>1-Math.pow(1-Math.max(0,Math.min(1,x)),3);

export function ReleaseArt({id,color,ambient=false}:{id:string;color:string;ambient?:boolean}) {
  const ref=useRef<HTMLCanvasElement>(null);
  useEffect(()=>{
    const el=ref.current;
    const ctx=el?.getContext("2d");
    if(!el||!ctx) return;
    const media=matchMedia("(prefers-reduced-motion: reduce)");
    const start=performance.now();
    let frame=0,last=-100,w=0,h=0,dpr=1;
    // Seed the particle field so replaying the release repeats its choreography.
    let seed=8473;
    const rand=()=>((seed=seed*16807%2147483647)/2147483647);
    const particles=Array.from({length:ambient?220:520},()=>({
      x:rand(),y:rand(),z:rand(),a:rand()*tau,v:rand(),k:rand(),
    }));
    const petal=new Path2D("M0 0 Q-12 -11 -3 -21 L0 -17 L3 -21 Q13 -12 0 0");
    const flake=new Path2D();
    if(ambient && id==="toshiro"){
      for(let i=0;i<6;i++){
        const a=i*tau/6, x=Math.cos(a), y=Math.sin(a);
        flake.moveTo(0,0);
        flake.lineTo(x,y);
        flake.moveTo(.8*x-.22*y,.8*y+.22*x);
        flake.lineTo(.54*x,.54*y);
        flake.lineTo(.8*x+.22*y,.8*y-.22*x);
      }
    }
    const draw=(now:number)=>{
      if(!media.matches) frame=requestAnimationFrame(draw);
      if(now-last<(ambient?48:30)) return;
      last=now;
      const elapsed=(now-start)/1000;
      const t=media.matches ? 4.1 : ambient ? 4.1+elapsed*.42 : elapsed;
      const size=Math.min(w,h);
      const cx=w*.5, cy=h*.43;
      const reveal=ease(t/1.65);
      ctx.setTransform(dpr,0,0,dpr,0,0);
      ctx.clearRect(0,0,w,h);
      ctx.save();
      ctx.translate(cx,cy);
      ctx.globalAlpha=.78;
      const aura=ctx.createRadialGradient(0,0,0,0,0,size*.62);
      aura.addColorStop(0,"transparent");
      aura.addColorStop(.62,color+"22");
      aura.addColorStop(1,"transparent");
      ctx.fillStyle=aura;
      ctx.fillRect(-cx,-cy,w,h);

      if(id==="byakuya") {
        // Two rising currents of tumbling blossom fragments.
        for(let i=0;i<particles.length;i++){
          const p=particles[i];
          const u=(p.x+t*(.018+p.v*.035))%1;
          const phase=u*tau+.23*t+(i%2)*Math.PI;
          const x=(u-.5)*w*1.3;
          const y=Math.sin(phase)*h*.29+(p.y-.5)*h*(.2+.55*p.z);
          const s=(.1+p.z*p.z*.77)*Math.min(1.25,size/480);
          ctx.save();
          ctx.translate(x*reveal,y*reveal);
          ctx.rotate(p.a+t*(.55+p.v));
          ctx.scale(s*Math.cos(t*1.8+p.a),s);
          ctx.globalAlpha=(.32+p.k*.64)*reveal;
          ctx.fillStyle=["#fff4f9","#ffadc9","#e84286","#f87bb3"][i%4];
          if(ambient && i%13===0) {
            // A few full cherry blossoms among the loose petals.
            ctx.scale(.66,.66);
            for(let j=0;j<5;j++){
              ctx.rotate(tau/5);
              ctx.fill(petal);
            }
            ctx.fillStyle="#ffe2a6";
            ctx.beginPath();ctx.arc(0,0,3,0,tau);ctx.fill();
          } else ctx.fill(petal);
          ctx.restore();
        }
      } else if(id==="ichigo"){
        if(ambient) ctx.translate(w*.21,0);
        ctx.rotate(-.38);
        const r=size*(.405+.014*Math.sin(t*2));
        const sweep=ease((t-.28)/1.2);
        for(let i=0;i<(ambient?86:190);i++){
          const p=particles[i];
          const x=((p.x+t*(.12+p.v*.18))%1-.5)*w*1.8;
          const y=(p.y-.5)*h*1.75;
          ctx.globalAlpha=p.z*.52;
          ctx.fillStyle=i%4?"#ea102e":"#ffbb97";
          ctx.fillRect(x,y,p.v*size*.28,1+p.k);
        }
        ctx.rotate(-1.2+sweep*1.7+.1*Math.sin(t));
        ctx.globalAlpha=sweep;
        ctx.shadowColor="#ff0625";
        ctx.shadowBlur=24;
        ctx.fillStyle="#060207";
        ctx.beginPath();
        ctx.arc(0,0,r,-2.08,2.08);
        ctx.bezierCurveTo(r*.91,r*.91,r*.91,-r*.91,r*Math.cos(2.08),-r*Math.sin(2.08));
        ctx.fill();
        ctx.strokeStyle="#ff2436";
        ctx.lineWidth=Math.max(3,size*.012);
        ctx.stroke();
        ctx.shadowBlur=0;
        for(let i=0;i<42;i++){
          const p=particles[i];
          ctx.lineWidth=p.v*2;
          ctx.globalAlpha=p.z*sweep;
          ctx.strokeStyle=i%4?"#f10e26":"#fff4ce";
          ctx.beginPath();
          const angle=p.a+t*.38;
          ctx.arc(0,0,r*(.95+p.k*.23),angle,angle+p.v*.45);
          ctx.stroke();
        }
      } else if(id==="toshiro"){
        // Paired crystal wings built from translucent triangular facets.
        for(const side of [-1,1]){
          ctx.save();
          ctx.scale(side,1);
          for(let i=0;i<22;i++){
            const p=particles[i];
            const spread=ease((t-i*.032)/1.3);
            const a=i/21;
            const x=w*(.19+.32*(1-a)+p.k*.075)*spread;
            const y=h*((a-.5)*.82+.038*Math.sin(t+i*.38))*spread;
            const base=w*.06, mid=x*.71;
            const stroke=size*(.012+.027*p.z);
            ctx.globalAlpha=spread*(.35+.45*p.v);
            ctx.lineWidth=.8;
            ctx.strokeStyle="#dcffff";
            for(const edge of [-1,1]){
              ctx.fillStyle=edge<0?"#a5f8ff":"#1e79aa";
              ctx.beginPath();
              ctx.moveTo(base,0);ctx.lineTo(mid,y*.6+stroke*edge);
              ctx.lineTo(x,y);ctx.lineTo(mid,y*.73);ctx.closePath();
              ctx.fill();ctx.stroke();
            }
          }
          ctx.restore();
        }
        if(ambient){
          // Preserve the muted wings while letting the snow catch more light.
          ctx.globalCompositeOperation="destination-in";
          ctx.globalAlpha=.4;
          ctx.fillStyle="#fff";
          ctx.fillRect(-cx,-cy,w,h);
          ctx.globalCompositeOperation="source-over";
          ctx.fillStyle="#ecfcff";
          ctx.strokeStyle="#dcf8ff";
          ctx.lineCap="round";
          const count=Math.min(particles.length,Math.max(95,Math.round(w*h/4100)));
          for(let i=0;i<count;i++){
            const p=particles[i];
            const near=i%7===0;
            const depth=near ? .75+.25*p.z : p.z*.7;
            const drift=(12+depth*25)*Math.sin(p.a+t*(.55+p.k*.55));
            const x=(p.x-.5)*w+drift;
            const y=(p.y*(h+32)+t*(34+depth*98))%(h+32)-cy-16;
            ctx.globalAlpha=.48+depth*.5;
            if(near){
              const radius=5+4*p.v;
              ctx.save();
              ctx.translate(x,y);
              ctx.rotate(p.a+t*(p.k-.5));
              ctx.scale(radius,radius);
              ctx.lineWidth=1.25/radius;
              ctx.stroke(flake);
              ctx.restore();
            } else {
              ctx.beginPath();
              ctx.arc(x,y,.8+depth*2,0,tau);
              ctx.fill();
            }
          }
        } else {
          ctx.fillStyle="#e1fcff";
          for(const p of particles.slice(0,210)){
            ctx.globalAlpha=p.v*.82;
            const x=(p.x-.5)*w+10*Math.sin(p.a+t);
            const y=((p.y+.055*t)%1-.43)*h;
            ctx.fillRect(x,y,p.z*3,p.z*3);
          }
        }
      } else {
        // Layers of rising flame with separate, faster currents of sparks.
        ctx.globalCompositeOperation="lighter";
        for(let layer=0;layer<4;layer++){
          const grad=ctx.createLinearGradient(0,-cy,0,h*.57);
          grad.addColorStop(0,"#9c0f0000");
          grad.addColorStop(.45,"#ef300027");
          grad.addColorStop(.8,"#fc4c0090");
          grad.addColorStop(1,ambient?"#ff660f85":"#ffe08d");
          ctx.fillStyle=grad;
          ctx.globalAlpha=ambient ? .52 :.77;
          ctx.beginPath();ctx.moveTo(-cx,h);
          for(let i=0;i<=90;i++){
            const x=(i/90-.5)*w;
            const noise=.12*Math.sin(i*.52+t*3)+.08*Math.cos(i*1.75-t*4+layer)+.1*Math.sin(i*2.4+t*1.7);
            const height=ambient
              ? .14 + .55*Math.pow(Math.abs(x/w)*2,4) + noise*.42 - layer*.036
              : .32 + Math.abs(x/w)*.86 + noise - layer*.078;
            const rise=h*height*reveal;
            const y=h*.57-rise;
            ctx.quadraticCurveTo(x-10,y+55,x+12*Math.sin(i+t*2),y);
          }
          ctx.lineTo(cx,h);ctx.closePath();ctx.fill();
        }
        for(const p of particles){
          const life=(p.y+t*(.065+p.v*.15))%1;
          const x=(p.x-.5)*w+24*Math.sin(t*2+p.a+life*6);
          const y=h*(.57-life);
          ctx.globalAlpha=(1-life)*p.k;
          ctx.fillStyle=p.z>.6?"#ffe8ae":"#ff5616";
          ctx.fillRect(x,y,1+p.z*2,2+p.z*9);
        }
      }
      ctx.restore();
    };
    const resize=()=>{
      w=el.clientWidth;h=el.clientHeight;
      if(!w||!h) return;
      dpr=Math.min(ambient?1:1.6,devicePixelRatio);
      el.width=Math.round(w*dpr);el.height=Math.round(h*dpr);
      cancelAnimationFrame(frame);
      last=-100;
      draw(performance.now());
    };
    const observer=new ResizeObserver(resize);
    observer.observe(el);
    media.addEventListener("change",resize);
    return ()=>{
      observer.disconnect();
      media.removeEventListener("change",resize);
      cancelAnimationFrame(frame);
    };
  },[id,color,ambient]);
  return <canvas ref={ref} aria-hidden="true"/>;
}

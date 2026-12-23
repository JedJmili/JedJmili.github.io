"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { RotateCcw, X } from "lucide-react";
import styles from "./Eclipse.module.css";

export const divisions = ["home","about","skills","ctf","projects","achievements","certifications","experience","writeups","terminal","contact","github"];
const names = ["Home","About","Skills","CTF","Projects","Trophy room","Certificates","Experience","Writeups","Terminal","Contact","GitHub","Seal Bankai"];

export function openEclipse(play = false) {
  window.dispatchEvent(new CustomEvent("eclipse", { detail: play }));
}

function Blade({index}:{index:number}) {
  return <>
    <svg viewBox="0 0 60 210" aria-hidden="true" className={styles.sword}>
      <path d="M30 1 42 52 36 137 30 150 24 137 18 52Z" fill="#340811" stroke="currentColor" strokeWidth="1.2"/>
      <path d="M30 1 42 52 36 137 32 143 35 55Z" fill="#fff1e3"/>
      <path d="M30 1 29 122 22 56Z" fill="currentColor"/>
      <path d="M30 44 33 60 30 96 27 60Z" fill="#0b0105"/>
      <path d="M29 135 30 112 31 135 53 128 43 142 33 146 33 181 30 187 27 181 27 146 17 142 7 128Z" fill="#140007" stroke="currentColor" strokeWidth="1.5"/>
      <path d="M26 149 34 156 26 163 34 170 26 177M34 149 26 156 34 163 26 170 34 177" stroke="currentColor" fill="none"/>
      <path d="M30 130 36 138 30 146 24 138Z" fill="#ffd4a8"/>
    </svg>
    <span>{index===12?"XIII":names[index]}</span>
  </>;
}

export function Eclipse({seal, chime}:{seal:()=>void; chime:()=>void}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [scene,setScene]=useState<"closed"|"release"|"map">("closed");
  const [selected,setSelected]=useState(-1);
  const close=()=>dialog.current?.close();
  const play=(intro:boolean)=>{
    setSelected(-1);
    setScene(intro && !matchMedia("(prefers-reduced-motion: reduce)").matches ? "release" : "map");
  };
  useEffect(()=>{
    const show=(event:Event)=>{
      play((event as CustomEvent<boolean>).detail);
      dialog.current?.showModal();
    };
    window.addEventListener("eclipse",show);
    const element=dialog.current;
    return ()=>{window.removeEventListener("eclipse",show);element?.close();};
  },[]);
  const releasing=scene==="release";
  useEffect(()=>{
    if(!releasing) return;
    const impact=window.setTimeout(chime,1950);
    const end=window.setTimeout(()=>setScene("map"),4650);
    return ()=>{clearTimeout(impact); clearTimeout(end);};
  },[releasing,chime]);
  return <dialog ref={dialog} className={styles.sky} aria-label="Bankai · Crimson Eclipse"
    onClose={()=>{setScene("closed");setSelected(-1);}}>
    {scene!=="closed" && <div className={styles.stage+" "+(releasing?styles.release:"")}>
      <div className={styles.field} aria-hidden="true">
        {Array.from({length:58},(_,i)=><i key={i} style={{
          left:(i*47%101)+"%", top:(i*31%97)+"%",
          animationDelay:-(i%11)*.74+"s", animationDuration:(4+i%6)+"s",
          width:2+i%4, height:4+i%8,
        }}/>)}
      </div>
      <button className={styles.close} aria-label="Close Crimson Eclipse" onClick={close}><X size={22}/></button>
      <header>
        <p>卍解 <span> / </span> BANKAI</p>
        <h2>Crimson Eclipse</h2>
      </header>
      <div className={styles.orbit}>
        <div className={styles.corona}/>
        <div className={styles.sun}>
          <span>{selected<0?"XIII":String(selected+1).padStart(2,"0")}</span>
          <strong>{selected<0?"Blades":names[selected]}</strong>
        </div>
        {names.map((name,i)=>{
          const props={
            className:styles.blade, "aria-label":i===12?"Seal Bankai with blade XIII":name,
            style:{"--angle":((i+1)*360/13)+"deg","--delay":(.65+i*.1)+"s"} as CSSProperties,
            onMouseEnter:()=>setSelected(i),onMouseLeave:()=>setSelected(-1),
            onFocus:()=>setSelected(i), onBlur:()=>setSelected(-1),
            tabIndex:releasing?-1:0,
          };
          return i===12?<button key={name} {...props} onClick={()=>{close();seal();}}><Blade index={i}/></button>:
            <Link key={name} {...props} href={"/#"+divisions[i]} onClick={close}><Blade index={i}/></Link>;
        })}
      </div>
      <footer>
        {releasing ? <><p>Twelve blades open the way. The thirteenth seals it.</p>
          <button onClick={()=>setScene("map")}>Skip to blades →</button></> :
          <><p>Choose a blade to travel. XIII seals Bankai.</p>
          <div className={styles.actions}>
            <button onClick={()=>{close();seal();}}>Seal Bankai</button>
            <button className={styles.replay} onClick={()=>play(true)}><RotateCcw size={14}/> Replay</button>
            <button onClick={close}>Continue →</button>
          </div></>}
      </footer>
      {releasing && <div className={styles.strike}/>}
    </div>}
  </dialog>;
}

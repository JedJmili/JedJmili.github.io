"use client";

import { useEffect, useRef, useState } from "react";
import { AudioLines, VolumeX, Compass, X, Award } from "lucide-react";
import Link from "next/link";
import { Bankai, divisions, openBankai } from "./Eclipse";

export function read(key: string) {
  try { return localStorage.getItem("zan:" + key) || ""; } catch { return ""; }
}
export function save(key: string, value: string) {
  try { localStorage.setItem("zan:" + key, value); } catch { /* Private browsing */ }
  window.dispatchEvent(new Event("zan-change"));
}

const badges = {
  bankai: "Bankai released",
  flag: "Signal recovered",
  reader: "Archivist",
  trophy: "Medal hunter",
};

export function unlock(id: keyof typeof badges) {
  if (read(id)) return;
  save(id, "1");
  window.dispatchEvent(new CustomEvent("zan-badge", { detail: badges[id] }));
}

let audio: AudioContext | undefined;
export function sound(slash = false) {
  if (read("audio") !== "on" || !window.AudioContext) return;
  audio ??= new AudioContext();
  const ctx = audio;
  if (ctx.state === "suspended" && !navigator.userActivation?.isActive) return;
  void ctx.resume().catch(() => {});
  const gain = ctx.createGain();
  const t = ctx.currentTime;
  const duration = slash ? .42 : .075;
  gain.gain.setValueAtTime(.001,t);
  gain.gain.linearRampToValueAtTime(.045,t+.012);
  gain.gain.exponentialRampToValueAtTime(.0001,t+duration);
  gain.connect(ctx.destination);
  if (slash) {
    const noise = ctx.createBuffer(1,Math.floor(ctx.sampleRate*duration),ctx.sampleRate);
    const samples = noise.getChannelData(0);
    for(let i=0;i<samples.length;i++) samples[i]=Math.random()*2-1;
    const src=ctx.createBufferSource();
    src.buffer=noise;
    const filter=ctx.createBiquadFilter();
    filter.type="bandpass";
    filter.frequency.setValueAtTime(6500,t);
    filter.frequency.exponentialRampToValueAtTime(340,t+duration);
    src.connect(filter).connect(gain);
    src.start();
  } else {
    const tone=ctx.createOscillator();
    tone.frequency.value=860;
    tone.connect(gain);
    tone.start();
    tone.stop(t+duration);
  }
}

export function bankai() {
  const active = document.documentElement.classList.toggle("bankai");
  save("theme", active ? "bankai" : "");
  if (active) {
    unlock("bankai");
    openBankai();
  }
  if (!active) sound(true);
  return active;
}


export function Studio() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [state,setState]=useState({ audio:false, red:false, form:"", earned:[] as string[] });
  const [toast,setToast]=useState("");
  useEffect(()=>{
    const update=()=>{
      const form=read("form") || "byakuya";
      document.documentElement.dataset.form=form;
      const red=read("theme")==="bankai";
      document.documentElement.classList.toggle("bankai",red);
      setState({audio:read("audio")==="on",red,form,earned:Object.keys(badges).filter(id=>read(id))});
    };
    update();
    let timer=0;
    const notify=(e:Event)=>{
      setToast((e as CustomEvent).detail);
      clearTimeout(timer);
      timer=window.setTimeout(()=>setToast(""),3000);
    };
    window.addEventListener("zan-change",update);
    window.addEventListener("storage",update);
    window.addEventListener("zan-badge",notify);
    return ()=>{
      window.removeEventListener("zan-change",update);
      window.removeEventListener("storage",update);
      window.removeEventListener("zan-badge",notify);
      clearTimeout(timer);
    };
  },[]);
  return <>
    <Bankai activeForm={state.red ? state.form : ""} seal={bankai} menu={()=>dialog.current?.showModal()} enabled={state.audio} read={read} save={save}/>
    {state.red && <button className="eclipse-key" aria-label="Open Bankai releases" title="Bankai releases" onClick={()=>openBankai()}>卍解</button>}
    <button className="p-2 text-accent" aria-label="Soul Society navigation and settings" onClick={()=>dialog.current?.showModal()}><Compass size={21}/></button>
    <dialog className="society" ref={dialog} aria-label="Soul Society">
      <div className="flex items-center justify-between">
        <h2 className="font-semibold text-xl">Soul Society</h2>
        <button aria-label="Close settings" onClick={()=>dialog.current?.close()}><X/></button>
      </div>
      <div className="my-5 grid grid-cols-2 gap-2">
        {divisions.map((id,i)=><Link key={id} href={"/#"+id} className="flex items-center gap-2 capitalize hover:text-accent" onClick={()=>dialog.current?.close()}>
          <span className="insignia">{String(i+1).padStart(2,"0")}</span>{id}
        </Link>)}
      </div>
      <div className="flex flex-wrap gap-2 border-t border-border py-4">
        <button className="control" aria-pressed={state.audio} onClick={()=>{save("audio",state.audio?"off":"on");sound();}}>
          {state.audio?<AudioLines size={16}/>:<VolumeX size={16}/>} Sound {state.audio?"on":"off"}
        </button>
        <button className="control" onClick={()=>{dialog.current?.close(); if(state.red) openBankai(); else bankai();}}>
          {state.red?"Choose Bankai":"Release Bankai"}
        </button>
        {state.red && <button className="control" onClick={bankai}>Seal Bankai</button>}
      </div>
      <h3 className="font-mono text-xs uppercase tracking-widest text-accent">Badges · {state.earned.length}/4</h3>
      <div className="mt-3 grid grid-cols-2 gap-3">
        {Object.entries(badges).map(([id,name])=><span key={id} className="flex items-center gap-1"><Award size={16}/>{state.earned.includes(id)?name:"Locked"}</span>)}
      </div>
      <p className="mt-5 text-xs text-textSecondary">Bankai releases · Type bankai in the terminal to release or seal your blade.</p>
    </dialog>
    {toast && <div role="status" className="fixed bottom-6 right-5 rounded-lg border border-accent bg-background px-4 py-3 text-sm text-accent">Badge unlocked · {toast}</div>}
  </>;
}

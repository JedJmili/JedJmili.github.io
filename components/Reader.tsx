"use client";

import { useEffect, useRef, useState } from "react";
import { Bookmark, Copy, ChevronRight } from "lucide-react";
import { read, save, unlock } from "./Studio";
import type { TocItem } from "@/lib/toc";

export function useSaved() {
  const [saved,setSaved]=useState<string[]>([]);
  useEffect(()=>{
    const update=()=>setSaved(read("saved").split(",").filter(Boolean));
    update();
    window.addEventListener("zan-change",update);
    window.addEventListener("storage",update);
    return ()=>{
      window.removeEventListener("zan-change",update);
      window.removeEventListener("storage",update);
    };
  },[]);
  return saved;
}

export function SaveButton({slug}:{slug:string}) {
  const saved=useSaved();
  const active=saved.includes(slug);
  return <button className="control" aria-pressed={active} onClick={()=>{
    save("saved",(active?saved.filter(x=>x!==slug):[...saved,slug]).join(","));
    if(!active) unlock("reader");
  }}><Bookmark size={15} fill={active?"currentColor":"none"}/>{active?"Saved":"Save"}</button>;
}

export function CopyBlock({children}:{children:React.ReactNode}) {
  const ref=useRef<HTMLDivElement>(null);
  const [label,setLabel]=useState("Copy");
  return <div ref={ref} className="my-6 overflow-hidden rounded-lg border border-border bg-background">
    <div className="flex justify-end bg-surface px-3 py-2">
      <button className="flex items-center gap-2 text-xs text-accent" onClick={async()=>{
        try {
          await navigator.clipboard.writeText(ref.current?.querySelector("pre")?.textContent || "");
          setLabel("Copied");
        } catch { setLabel("Select code to copy manually"); }
        setTimeout(()=>setLabel("Copy"),2200);
      }}><Copy size={14}/>{label}</button>
    </div>{children}
  </div>;
}

const stages = [
  ["Input","The cashier accepts a quantity from the customer. Treat it as untrusted input."],
  ["Validation gap","A missing sign check lets an invalid quantity reach the pricing logic."],
  ["Impact","An invalid total can distort the balance and bypass the intended price limit."],
  ["Fix","Reject nonpositive quantities and verify the total and balance before charging."],
];

export function Guide({slug,toc}:{slug:string;toc:TocItem[]}) {
  const [step,setStep]=useState(0);
  const [play,setPlay]=useState(false);
  useEffect(()=>{
    if(!play) return;
    const timer=setTimeout(()=>{
      if(step===stages.length-1) setPlay(false);
      else setStep(step+1);
    },3200);
    return ()=>clearTimeout(timer);
  },[step,play]);
  const chapters=toc.filter(t=>t.depth===2);
  const example=slug==="securinets-friendly-rev";
  if(!example && !chapters.length) return null;
  return <details open={example} className="my-6 rounded-xl border border-border bg-surface/70 p-4">
    <summary className="text-sm font-medium text-accent">{example?"Interactive walkthrough · Cashier logic":"Explore section map"}</summary>
    {example && <>
      <div className="my-4 flex flex-wrap items-center gap-2">
        {stages.map(([label],i)=><div className="flex items-center gap-1" key={label}>
          {i>0 && <ChevronRight size={14}/>}
          <button className="control" aria-pressed={step===i} onClick={()=>{setStep(i);setPlay(false);}}>{label}</button>
        </div>)}
      </div>
      <p key={step} className="trace-step text-sm leading-relaxed text-textSecondary" aria-live="polite">{stages[step][1]}</p>
      <button className="mt-3 text-sm text-accent" onClick={()=>{
        if(!play && step===stages.length-1) setStep(0);
        setPlay(!play);
      }}>{play?"Pause":"Play sequence →"}</button>
    </>}
    <ol className="mt-5 border-l border-accent/50 pl-4">
      {chapters.map((c,i)=><li key={i} className="trace-step py-1 text-sm" style={{animationDelay:i*.045+"s"}}>
        <a href={"#"+c.slug} className="hover:text-accent"><span className="mr-3 font-mono text-accent">{String(i+1).padStart(2,"0")}</span>{c.text}</a>
      </li>)}
    </ol>
  </details>;
}

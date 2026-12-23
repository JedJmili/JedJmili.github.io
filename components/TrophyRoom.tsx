"use client";

import { useState } from "react";
import { Medal, Trophy } from "lucide-react";
import { ctf } from "@/data/ctf";
import { achievements } from "@/data/achievements";
import { gallery } from "@/data/gallery";
import { unlock } from "./Studio";

const photos:Record<string,string>={
  "Cybersecurity Tunisian University Championship 2026":"university-championship-2026.jpg",
  "Securinets International Finals 2026":"securinets-finals-2026.jpg",
  "Cybersphere Advanced CTF 2026":"Cybersphere.jpg",
  "CyberCamp Android RE CTF 2025":"cybercamp1.jpg",
  "Securinets International Finals 2025":"finals.jpg",
};

const records = [...ctf.records];
const finals = records.findIndex(r => r.year === "2026" && r.competition === "Securinets International Finals");
const ctuc = records.findIndex(r => r.year === "2026" && r.competition === "Cybersecurity Tunisian University Championship");
if (finals > ctuc && ctuc >= 0) {
  const [entry] = records.splice(finals, 1);
  records.splice(ctuc, 0, entry);
}

export function TrophyRoom() {
  const [index,setIndex]=useState(0);
  const current=records[index];
  const photo=gallery.find(p=>p.filename===photos[current.competition+" "+current.year]);
  return <>
    <div className="grid gap-5 rounded-2xl border border-border bg-surface/80 p-4 sm:p-6 lg:grid-cols-2">
      <div className="order-last lg:order-first">
        {records.map((record,i)=><div key={record.competition+record.year}>
          {record.year!==records[i-1]?.year && <h3 className="my-3 font-mono text-sm tracking-widest text-accent">{record.year}</h3>}
          <button className="flex w-full items-center gap-3 rounded-lg p-3 text-left text-sm hover:bg-surface2 aria-pressed:bg-surface2 aria-pressed:text-accent"
            aria-pressed={index===i} onClick={()=>{setIndex(i);unlock("trophy");}}>
            <Medal size={19} className={"shrink-0 "+(record.result==="1st Place"?"text-amber-300":"text-slate-300")}/>
            <span className="flex-1">{record.competition}</span>
            <span className="font-mono text-xs">{record.result}</span>
          </button>
        </div>)}
      </div>
      <div key={index} aria-live="polite" className="trace-step flex flex-col justify-center gap-4">
        {photo ? <a href={"/images/achievements/"+photo.filename} target="_blank" rel="noopener noreferrer">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img loading="lazy" className="aspect-[4/3] w-full rounded-xl bg-background object-contain" src={"/images/achievements/"+photo.filename} alt={photo.alt||photo.caption}/>
        </a> : <Trophy size={76} className="my-8 text-accent"/>}
        <p className="font-mono text-sm text-accent">{current.year} / {current.result}</p>
        <p className="text-xl font-semibold">{current.competition}</p>
      </div>
    </div>
    {achievements.filter(a=>a.kind!=="placement").map(a=><p key={a.number} className="mt-6 text-sm text-textSecondary"><strong className="text-accent">{a.year} · {a.title}</strong> — {a.detail}</p>)}
  </>;
}

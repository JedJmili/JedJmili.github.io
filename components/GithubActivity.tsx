"use client";

import { useEffect, useRef, useState } from "react";
import { Container } from "./Container";
import { SectionHeading } from "./SectionHeading";

type Repo={full_name:string;html_url:string;language:string|null};
type Commit={sha:string;html_url:string;repository:Repo;commit:{message:string;author:{date:string}}};

const profile="https://github.com/JedJmili";
async function github(path:string, signal:AbortSignal) {
  const response=await fetch("https://api.github.com/"+path,{signal});
  if(!response.ok) throw Error("GitHub unavailable");
  return response.json();
}

function Heatmap({commits}:{commits:Commit[]}) {
  const counts=new Map<string,number>();
  for(const entry of commits) {
    const day=new Date(entry.commit.author.date).toISOString().slice(0,10);
    counts.set(day,(counts.get(day)||0)+1);
  }
  const today=new Date();
  const length=25*7+today.getUTCDay()+1;
  const days=Array.from({length},(_,i)=>new Date(today.getTime()-(length-1-i)*86400000).toISOString().slice(0,10));
  const [selected,setSelected]=useState("");
  return <div className="mt-6">
    <div className="grid grid-flow-col grid-rows-7 gap-1" style={{gridTemplateRows:"repeat(7,minmax(0,1fr))",gridTemplateColumns:"repeat(26,minmax(0,1fr))"}}>
      {days.map(day=>{
        const n=counts.get(day)||0;
        const label=day+" · "+n+(n===1?" commit":" commits");
        return <button key={day} title={label} aria-label={label} tabIndex={n?0:-1}
          onFocus={()=>setSelected(label)} onClick={()=>setSelected(label)} onMouseEnter={()=>setSelected(label)}
          className="aspect-square rounded-sm hover:ring-1 hover:ring-accent"
          style={{background:n?"rgb(var(--accent) / "+Math.min(1,.3+n*.18)+")":"rgb(var(--line))"}}/>;
      })}
    </div>
    <p className="mt-2 text-xs text-textSecondary">{selected||"26 weeks · Select a day"} </p>
    <p className="mt-2 text-xs text-textMuted">Commit contributions in UTC, based on the latest {commits.length} public commits indexed by GitHub.</p>
  </div>;
}

export function GithubActivity(){
  const section=useRef<HTMLElement>(null);
  const [repos,setRepos]=useState<Repo[]>([]);
  const [commits,setCommits]=useState<Commit[]>([]);
  const [ready,setReady]=useState(false);
  useEffect(()=>{
    const controller=new AbortController();
    const observer=new IntersectionObserver(([entry])=>{
      if(!entry.isIntersecting) return;
      observer.disconnect();
      Promise.allSettled([
        github("users/JedJmili/repos?sort=pushed&per_page=4",controller.signal).then(setRepos),
        github("search/commits?q=author:JedJmili&sort=author-date&order=desc&per_page=100",controller.signal).then(data=>setCommits(data.items||[]))
      ]).then(()=>setReady(true));
    },{rootMargin:"400px"});
    observer.observe(section.current!);
    return ()=>{observer.disconnect();controller.abort();};
  },[]);
  return <section ref={section} className="py-20" id="github">
    <Container>
      <SectionHeading eyebrow="github" title="GitHub activity"/>
      <div className="grid gap-6 rounded-2xl border border-border bg-surface/80 p-5 md:grid-cols-2 md:p-8">
        <div className="min-w-0">
          <a href={profile} className="font-mono text-accent">@JedJmili ↗</a>
          {commits.length>0 && <Heatmap commits={commits}/>}
          {ready && !commits.length && <a href={profile+"?tab=overview"} className="mt-5 block">View contributions on GitHub ↗</a>}
        </div>
        <div className="min-w-0 space-y-4">
          <h3 className="font-semibold">Recently updated repositories</h3>
          <div className="flex flex-wrap gap-2">
            {repos.map(repo=><a key={repo.full_name} href={repo.html_url} className="control break-all">{repo.full_name.split("/")[1]}</a>)}
            {ready && !repos.length && <a href={profile+"?tab=repositories"} className="text-accent">View repositories ↗</a>}
          </div>
          {!ready && <p role="status">Loading activity…</p>}
          {commits.slice(0,3).map(c=><a key={c.html_url} href={c.html_url} className="block border-t border-border pt-3 text-sm hover:text-accent">
            <span className="block truncate text-xs text-textSecondary">{c.repository.full_name} · {c.commit.author.date.slice(0,10)}</span>
            <span className="block truncate">{c.commit.message.split("\n")[0]}</span>
          </a>)}
        </div>
      </div>
    </Container>
  </section>;
}

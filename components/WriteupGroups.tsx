"use client";

import { useState } from "react";
import { SaveButton, useSaved } from "./Reader";
import type { WriteupGroup } from "@/lib/writeups";
import { Reveal } from "./Reveal";
import { BlogCard } from "./BlogCard";
import { Trophy } from "lucide-react";

/**
 * Renders writeups grouped by competition/event. Each event is a titled
 * section; the cards under it are the choice between its tasks
 * (e.g. Crypto vs. Reverse).
 */
export function WriteupGroups({ groups }: { groups: WriteupGroup[] }) {
  const [query,setQuery]=useState("");
  const [onlySaved,setOnlySaved]=useState(false);
  const [filters,setFilters]=useState<Record<string,string>>({});
  const saved=useSaved();
  const fields=["category","difficulty","event","year"] as const;
  const posts=groups.flatMap(g=>g.posts);
  const value=(p:typeof posts[number],key:typeof fields[number])=>key==="year"?p.date.slice(0,4):p[key];
  const visible=groups.map(g=>({...g,posts:g.posts.filter(p=>
    (!onlySaved || saved.includes(p.slug)) &&
    fields.every(k=>!filters[k] || filters[k]===value(p,k)) &&
    [p.title,p.excerpt,p.category,p.event,...p.tags].join(" ").toLowerCase().includes(query.trim().toLowerCase())
  )})).filter(g=>g.posts.length);
  return (
    <div className="space-y-16">
      <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
        <input className="control col-span-2" type="search" aria-label="Search writeups" placeholder="Search titles, tags, events…" value={query} onChange={e=>setQuery(e.target.value)}/>
        <button className="control" aria-pressed={onlySaved} onClick={()=>setOnlySaved(!onlySaved)}>Saved ({saved.length})</button>
        <button className="control" onClick={()=>{setQuery("");setOnlySaved(false);setFilters({});}}>Reset</button>
        {fields.map(k=><select className="control" key={k} aria-label={"Filter by "+k} value={filters[k]||""} onChange={e=>setFilters({...filters,[k]:e.target.value})}>
          <option value="">{({category:"All categories",event:"All events",year:"All years",difficulty:"All levels"})[k]}</option>
          {Array.from(new Set(posts.map(p=>value(p,k)))).map(v=><option key={v}>{v}</option>)}
        </select>)}
      </div>
      {!visible.length && <p role="status" className="text-center text-textSecondary">No matching writeups. Try resetting the filters.</p>}
      {visible.map((group, gi) => (
        <section key={group.event} aria-label={group.event}>
          <Reveal>
            <div className="mb-6 flex items-center gap-3">
              <Trophy className="h-5 w-5 text-accent" aria-hidden="true" />
              <h2 className="text-xl font-bold tracking-tight text-textPrimary sm:text-2xl">
                {group.event}
              </h2>
              <span className="rounded-full bg-surface2 px-2.5 py-0.5 font-mono text-xs text-textMuted">
                {group.posts.length}{" "}
                {group.posts.length === 1 ? "writeup" : "writeups"}
              </span>
            </div>
          </Reveal>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {group.posts.map((post, i) => (
              <Reveal key={post.slug} delay={(gi * 2 + i) * 0.05} className="h-full">
                <div className="flex h-full flex-col gap-2">
                  <BlogCard post={post} />
                  <div className="flex items-center justify-between text-xs text-textSecondary">
                    <span>{post.difficulty} · estimated</span><SaveButton slug={post.slug}/>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

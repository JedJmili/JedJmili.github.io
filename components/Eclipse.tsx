"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import { Compass, Flower2, Moon, Snowflake, Flame, RotateCcw, Volume2, VolumeX, X } from "lucide-react";
import { ReleaseArt } from "./ReleaseArt";
import styles from "./Eclipse.module.css";

export const divisions = ["home","about","skills","ctf","projects","achievements","certifications","experience","writeups","terminal","contact","github"];

const forms = [
  {id:"byakuya", name:"Senbonzakura Kageyoshi", jp:"千本桜景厳", owner:"Byakuya Kuchiki", color:"#ff9abd", icon:Flower2, source:"841b8a71-a947-4c24-8e6d-4b1c1d98e130"},
  {id:"ichigo", name:"Tensa Zangetsu", jp:"天鎖斬月", owner:"Ichigo Kurosaki", color:"#ff544b", icon:Moon, source:"21f0b1f7-de74-4f10-84c3-0fe50fae5245"},
  {id:"toshiro", name:"Daiguren Hyōrinmaru", jp:"大紅蓮氷輪丸", owner:"Tōshirō Hitsugaya", color:"#8eeaff", icon:Snowflake, source:"ed8b7f39-8326-4785-b770-7712d6489fdd"},
  {id:"yamamoto", name:"Zanka no Tachi", jp:"残火の太刀", owner:"Genryūsai Yamamoto", color:"#ffad58", icon:Flame, source:"84b73dd2-36ca-4745-b0d0-fe4afeca0753"},
];

export function openBankai() {
  window.dispatchEvent(new Event("bankai-open"));
}

interface Props {
  activeForm:string;
  seal:()=>void;
  menu:()=>void;
  read:(key:string)=>string;
  save:(key:string,value:string)=>void;
  enabled:boolean;
}

export function Bankai({activeForm,seal,menu,read,save,enabled}:Props) {
  const dialog=useRef<HTMLDialogElement>(null);
  const audio=useRef<HTMLAudioElement>(null);
  const [index,setIndex]=useState(0);
  const [take,setTake]=useState(0);
  const [error,setError]=useState(false);
  const form=forms[index];
  const close=()=>dialog.current?.close();

  function voice(id:string,play:boolean) {
    const player=audio.current;
    if(!player) return;
    player.pause();
    setError(false);
    if(!play) return;
    player.src="/audio/bankai/"+id+".mp3";
    player.volume=.72;
    void player.play().catch(e=>{if(e.name!=="AbortError") setError(true);});
  }

  useEffect(()=>{
    const show=()=>{
      const i=Math.max(0,forms.findIndex(f=>f.id===read("form")));
      setIndex(i);
      setTake(n=>n+1);
      dialog.current?.showModal();
      voice(forms[i].id,read("audio")==="on");
    };
    window.addEventListener("bankai-open",show);
    return ()=>window.removeEventListener("bankai-open",show);
  },[read]);

  function release(i:number,play=enabled) {
    setIndex(i);
    setTake(n=>n+1);
    save("form",forms[i].id);
    voice(forms[i].id,play);
  }
  const background=forms.find(f=>f.id===activeForm);
  return <>
    {background && !take && createPortal(
      <div className={styles.ambient} data-bankai={background.id} aria-hidden="true">
        <ReleaseArt id={background.id} color={background.color} ambient/>
      </div>,
      document.body
    )}
    <dialog ref={dialog} className={styles.sky} aria-label="Bankai releases"
    style={{"--ink":form.color} as CSSProperties}
    onClose={()=>{audio.current?.pause();setTake(0);}}
    onKeyDown={e=>{
      if(e.key==="ArrowRight"||e.key==="ArrowLeft") {
        e.preventDefault();
        release((index+(e.key==="ArrowRight"?1:forms.length-1))%forms.length);
      }
    }}>
    <audio ref={audio} preload="none"/>
    {take>0 && <div className={styles.stage}>
      <ReleaseArt key={take} id={form.id} color={form.color}/>
      <header className={styles.tools}>
        <button onClick={()=>{close();menu();}}><Compass/> Sections</button>
        <div>
          <button aria-pressed={enabled} onClick={()=>{
            save("audio",enabled?"off":"on");
            if(enabled) voice(form.id,false); else release(index,true);
          }}>{enabled?<Volume2/>:<VolumeX/>} Sound {enabled?"on":"off"}</button>
          <button aria-label="Close Bankai" onClick={close}><X/></button>
        </div>
      </header>
      <div className={styles.center} key={"title"+take} aria-live="polite">
        <p className={styles.kicker}>卍解 &nbsp; BANKAI &nbsp; / &nbsp; 0{index+1}</p>
        <div lang="ja" className={styles.kanji}>{form.jp}</div>
        <h2>{form.name}</h2>
        <p className={styles.owner}>{form.owner}</p>
      </div>
      <footer className={styles.dock}>
        <div className={styles.choices}>
          {forms.map(({id,owner,icon:Icon,color},i)=><button key={id} aria-pressed={i===index}
            style={{"--tint":color} as CSSProperties} onClick={()=>release(i)}>
            <Icon/><span>{owner.split(" ")[i===3?1:0]}</span>
          </button>)}
        </div>
        <div className={styles.actions}>
          <button onClick={()=>{close();seal();}}>Seal Bankai</button>
          <button onClick={()=>release(index)}><RotateCcw/> Replay</button>
          <button onClick={close}>Continue →</button>
        </div>
        <a href={"https://tuna.voicemod.net/sound/"+form.source} target="_blank" rel="noreferrer">
          {error?"Audio unavailable · Open clip ↗":"Voice clip · Voicemod Tuna ↗"}
        </a>
      </footer>
    </div>}
    </dialog>
  </>;
}

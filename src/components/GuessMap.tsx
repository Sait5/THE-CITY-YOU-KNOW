"use client";
import {motion,useReducedMotion} from "framer-motion";
import {useCallback,useEffect,useRef,useState} from "react";
import type {Coordinates} from "@/data/types";
import {WorldMap} from "./WorldMap";
import Image from "next/image";
export function GuessMap({onConfirm}:{timedOut:boolean;onConfirm:(point:Coordinates|null)=>void}){
 const [guess,setGuess]=useState<Coordinates|null>(null),[revealed,setRevealed]=useState(false),[seconds,setSeconds]=useState(10);
 const locked=useRef(false),remaining=useRef(10000);
 const reduceMotion=useReducedMotion();
 const pick=useCallback((point:Coordinates|null)=>{if(locked.current)return;locked.current=true;setGuess(point);setRevealed(true);},[]);
 useEffect(()=>{
  if(revealed)return;
  let last=performance.now();
  const visibility=()=>{last=performance.now();};
  const timer=setInterval(()=>{const now=performance.now();if(!document.hidden)remaining.current-=now-last;last=now;setSeconds(Math.max(0,Math.ceil(remaining.current/1000)));if(remaining.current<=0)pick(null);},100);
  document.addEventListener("visibilitychange",visibility);
  return()=>{clearInterval(timer);document.removeEventListener("visibilitychange",visibility);};
 },[revealed,pick]);
 useEffect(()=>{if(!revealed)return;const timer=setTimeout(()=>onConfirm(guess),reduceMotion?2600:7000);return()=>clearTimeout(timer);},[revealed,guess,onConfirm,reduceMotion]);
 return <section className={`atlas-screen atlas-v2 ${revealed?"atlas-revealed":""}`}>
  <WorldMap guess={guess} revealed={revealed} onPick={pick}/>
  <div className={`map-heading ${revealed?"map-heading-hidden":""}`}><h1>{revealed?"Лиссабон":"Отметьте город"}</h1>{!revealed&&<span role="timer" aria-label={`До ответа ${seconds} секунд`}>00:{String(seconds).padStart(2,"0")}</span>}</div>
  <p className="sr-only" role="status">{revealed?"Правильный ответ — Лиссабон. Приближаемся к городу.":""}</p>
  {revealed&&<motion.div className="map-to-street" initial={{clipPath:"circle(0% at 58% 55%)"}} animate={{clipPath:"circle(150% at 58% 55%)"}} transition={{delay:reduceMotion?2:5.4,duration:reduceMotion?0:1.4,ease:[.65,0,.2,1]}}><motion.div style={{position:"absolute",inset:0,transformOrigin:"58% 62%"}} initial={{scale:reduceMotion?1:1.13}} animate={{scale:reduceMotion?1:1.02}} transition={{delay:reduceMotion?2:5.4,duration:reduceMotion?0:1.4,ease:[.2,.6,.2,1]}}><Image src="/media/generated/lisbon-street.webp" alt="" fill unoptimized sizes="100vw"/></motion.div></motion.div>}
 </section>;
}


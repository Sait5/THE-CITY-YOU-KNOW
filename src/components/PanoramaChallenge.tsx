"use client";
import {useCallback,useEffect,useRef,useState} from "react";
import Image from "next/image";
import {PanoramaScene} from "./PanoramaScene";
export function PanoramaChallenge({onFinish}:{onFinish:(reason:"early"|"timeout")=>void}){
 const [ready,setReady]=useState(false),[started,setStarted]=useState(false),[paused,setPaused]=useState(false),[seconds,setSeconds]=useState(10);
 const elapsed=useRef(0),finished=useRef(false);
 const [loading,setLoading]=useState(false);
 const onReady=useCallback(()=>setReady(true),[]);
 useEffect(()=>{
  if(!started||paused||!ready||loading)return;
  let frame=0,last=performance.now();
  const tick=(now:number)=>{
   const delta=Math.max(0,now-last);last=now;
   if(!document.hidden){elapsed.current+=delta;setSeconds(Math.max(0,Math.ceil((10000-elapsed.current)/1000)));}
   if(elapsed.current>=10000){if(!finished.current){finished.current=true;onFinish("timeout");}return;}
   frame=requestAnimationFrame(tick);
  };const visibility=()=>{last=performance.now();};document.addEventListener("visibilitychange",visibility);frame=requestAnimationFrame(tick);return()=>{cancelAnimationFrame(frame);document.removeEventListener("visibilitychange",visibility);};
 },[started,paused,ready,loading,onFinish]);
 return <section className={`opening ${started?"opening-entered":""}`} aria-label="Начало путешествия">
  {started&&<PanoramaScene interactive paused={paused} onReady={onReady} onFailure={onReady} onLoading={setLoading}/>}
  {!started&&<div className="opening-landscape"><Image src="/media/generated/garden-v4.webp" fill priority unoptimized sizes="100vw" alt="Светлая садовая терраса над рекой и крышами Лиссабона"/></div>}
  <div className="opening-scrim"/>
  <header className="journey-header"><span className="journey-brand">{started?"Осмотр":"Путешествие"}</span></header>
  {!started&&<div className="opening-copy"><h1>Город,<br/>который<br/>ты знаешь</h1><button className="journey-cta" type="button" onClick={()=>setStarted(true)}>Осмотреться<span aria-hidden="true">↗</span></button></div>}
  {started&&<div className="walk-clock"><span className="sr-only">До карты</span><span role="timer" aria-label={`До карты ${seconds} секунд`}>{!ready?"…":"00:"+String(seconds).padStart(2,"0")}</span><button type="button" aria-label={paused?"Продолжить осмотр":"Приостановить осмотр"} onClick={()=>setPaused(value=>!value)}>{paused?<svg viewBox="0 0 20 20" aria-hidden="true"><path d="m7 4 9 6-9 6Z"/></svg>:<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M6 4v12M14 4v12"/></svg>}</button></div>}
  {!started&&<footer className="opening-footer"><span>01 — Найти город</span></footer>}
 </section>;
}




"use client";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import {useReducedMotion} from "framer-motion";
import route from "@/data/panorama-route.json";
import { createPanorama, INITIAL_CAMERA } from "@/lib/panorama";

type Props = { interactive: boolean; paused: boolean; onReady: () => void; onFailure: () => void; onLoading: (loading: boolean) => void };
export function PanoramaScene({ interactive, paused, onReady, onFailure, onLoading }: Props) {
  const canvas=useRef<HTMLCanvasElement>(null);
  const renderer=useRef<ReturnType<typeof createPanorama> | null>(null);
  const camera=useRef({...INITIAL_CAMERA});
  const pointers=useRef(new Map<number,{x:number;y:number}>());
  const [loaded,setLoaded]=useState(false);
  const [failed,setFailed]=useState(false);
  const [node,setNode]=useState(0);
  const [busy,setBusy]=useState(false);
  const currentNode=useRef(0);
  const request=useRef(0);
  const animation=useRef(0);
  const reduced=useReducedMotion();
  const draw=useCallback(()=>renderer.current?.draw(camera.current),[]);
  useEffect(()=>{
    const element=canvas.current!; let cancelled=false;
    const photo=new window.Image();
    const fail=()=>{setFailed(true);onFailure();};
    photo.onload=()=>{
      if(cancelled)return;
      try { renderer.current=createPanorama(element,photo);renderer.current.setLevel(0,-1.5,.95,-6*Math.PI/180);draw();setLoaded(true);onReady(); } catch { fail(); }
    };
    photo.onerror=fail; photo.src=route[0].image;
    const observer=new ResizeObserver(draw); observer.observe(element);
    element.addEventListener("webglcontextlost",fail);
    return ()=>{cancelled=true;photo.onload=null;photo.onerror=null;observer.disconnect();element.removeEventListener("webglcontextlost",fail);renderer.current?.destroy();renderer.current=null;};
  },[draw,onReady,onFailure]);
  const travel=(next:number)=>{
    if(!loaded||busy||next<0||next>=route.length||paused)return;
    const token=++request.current;setBusy(true);onLoading(true);
    const photo=new window.Image();
    photo.onload=()=>{if(token!==request.current)return;
      const old=route[currentNode.current],destination=route[next];
      const latitude=(old.latitude+destination.latitude)*Math.PI/360;
      const bearing=Math.atan2((destination.longitude-old.longitude)*Math.cos(latitude),destination.latitude-old.latitude);
      const heading=old.heading*Math.PI/180;
      const targetYaw=bearing-heading;
      const fromYaw=camera.current.yaw,fromPitch=camera.current.pitch;
      const delta=Math.atan2(Math.sin(targetYaw-fromYaw),Math.cos(targetYaw-fromYaw));
      const start=performance.now();
      const advance=(now:number)=>{
        if(token!==request.current)return;
        const p=reduced?1:Math.min(1,(now-start)/650),ease=p*p*(3-2*p);
        camera.current.yaw=fromYaw+delta*ease;camera.current.pitch=fromPitch*(1-ease);draw();
        if(p<1){animation.current=requestAnimationFrame(advance);return;}
        try{renderer.current?.setImage(photo);renderer.current?.setLevel([0,8,3,0,-1.5][next]*Math.PI/180,-1.5+(73-destination.heading)*Math.PI/180,next===1?.9:.95,[-6,-5,-8,0,2][next]*Math.PI/180);camera.current.yaw=bearing-destination.heading*Math.PI/180;currentNode.current=next;setNode(next);draw();}catch{setFailed(true);onFailure();}
        setBusy(false);onLoading(false);
      };animation.current=requestAnimationFrame(advance);
    };
    photo.onerror=()=>{if(token!==request.current)return;setBusy(false);onLoading(false);};photo.src=route[next].image;
  };
  useEffect(()=>()=>{request.current++;cancelAnimationFrame(animation.current);},[]);
  const change=(yaw:number,pitch:number,fov=0)=>{
    camera.current.yaw+=yaw;camera.current.pitch=Math.max(-.5,Math.min(.5,camera.current.pitch+pitch));camera.current.fov=Math.max(45,Math.min(75,camera.current.fov+fov));draw();
  };
  const enabled=interactive&&!paused&&!failed&&!busy;
  return <div className={`sphere-scene ${interactive?"is-exploring":""}`}>
    <Image src="/media/panoramas/poster.webp" fill priority unoptimized sizes="100vw" alt="" />
    <canvas ref={canvas} style={{opacity:loaded&&!failed?1:0}} tabIndex={enabled?0:-1} role="region" aria-label="Круговая панорама. Осмотр на 360 градусов: перетаскивайте или используйте стрелки; плюс и минус изменяют приближение."
      onPointerDown={event=>{if(!enabled)return;event.preventDefault();event.currentTarget.focus();event.currentTarget.setPointerCapture(event.pointerId);pointers.current.set(event.pointerId,{x:event.clientX,y:event.clientY});}}
      onPointerMove={event=>{const previous=pointers.current.get(event.pointerId);if(!previous||!enabled)return;const other=[...pointers.current.entries()].find(([id])=>id!==event.pointerId)?.[1];if(other){const before=Math.hypot(previous.x-other.x,previous.y-other.y);const after=Math.hypot(event.clientX-other.x,event.clientY-other.y);change(0,0,(before-after)*.12);}else{change((previous.x-event.clientX)*.0022,(event.clientY-previous.y)*.0022);}pointers.current.set(event.pointerId,{x:event.clientX,y:event.clientY});}}
      onPointerUp={event=>pointers.current.delete(event.pointerId)} onPointerCancel={event=>pointers.current.delete(event.pointerId)} onLostPointerCapture={event=>pointers.current.delete(event.pointerId)}
      onKeyDown={event=>{if(!enabled)return;const keys=["ArrowLeft","ArrowRight","ArrowUp","ArrowDown","+","=","-"];if(!keys.includes(event.key))return;event.preventDefault();change(event.key==="ArrowLeft"?-.09:event.key==="ArrowRight"?.09:0,event.key==="ArrowUp"?.07:event.key==="ArrowDown"?-.07:0,event.key==="-"?4:["+","="].includes(event.key)?-4:0);}} />
    {interactive&&!failed&&<div className="sphere-controls" aria-label="Управление обзором"><button type="button" disabled={paused||busy||!loaded} onClick={()=>change(-.2,0)} aria-label="Посмотреть влево">←</button><button type="button" disabled={paused||busy||!loaded} onClick={()=>change(.2,0)} aria-label="Посмотреть вправо">→</button><button type="button" disabled={paused||busy||!loaded} onClick={()=>change(0,0,-6)} aria-label="Приблизить панораму">＋</button><button type="button" disabled={paused||busy||!loaded} onClick={()=>change(0,0,6)} aria-label="Отдалить панораму">−</button></div>}
    {interactive&&!failed&&<div className="panorama-route"><button disabled={!loaded||busy||paused||node===0} onClick={()=>travel(node-1)} aria-label="На предыдущую точку">Назад</button><span aria-live="polite">{busy?"Загрузка…":String(node+1).padStart(2,"0")+" / 05"}</span><button disabled={!loaded||busy||paused||node===route.length-1} onClick={()=>travel(node+1)} aria-label="Пройти вперёд">Вперёд ↑</button></div>}
    <div className="panorama-credit"><a href={route[node].source} target="_blank" rel="noreferrer">Фото: Rémi_ / Panoramax</a> · <a href={route[node].license} target="_blank" rel="noreferrer">CC BY-SA 4.0</a></div>
    {failed&&<p className="sphere-error" role="status">Круговой просмотр недоступен на этом устройстве. Можно продолжить по неподвижному кадру.</p>}
  </div>;
}

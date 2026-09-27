"use client";
/* Map tiles are native images to retain the provider's URL, browser cache and Referer. */
/* eslint-disable @next/next/no-img-element */
import {useCallback,useEffect,useMemo,useRef,useState} from "react";
import {useReducedMotion} from "framer-motion";
import type {Coordinates} from "@/data/types";
import {clamp,project,unproject,TILE_URL,DESTINATION,distanceKm} from "@/lib/geography";

function TileLayer({level,scale,left,top,width,height,onFailure}:{level:number;scale:number;left:number;top:number;width:number;height:number;onFailure:()=>void}){
 const n=2**level,tileSize=scale/n;
 const minX=Math.floor(left/tileSize),maxX=Math.floor((left+width)/tileSize),minY=Math.max(0,Math.floor(top/tileSize)),maxY=Math.min(n-1,Math.floor((top+height)/tileSize));
 const tiles=useMemo(()=>{const images=[];for(let y=minY;y<=maxY;y++)for(let x=minX;x<=maxX;x++){const wrapped=((x%n)+n)%n;images.push(<img key={x+"/"+y} src={TILE_URL.replace("{z}",String(level)).replace("{x}",String(wrapped)).replace("{y}",String(y))} alt="" draggable={false} decoding="async" referrerPolicy="strict-origin-when-cross-origin" style={{position:"absolute",maxWidth:"none",left:(x-minX)*256,top:(y-minY)*256,width:256.5,height:256.5}} onError={onFailure}/>);}return images;},[level,n,minX,maxX,minY,maxY,onFailure]);
 return <div style={{position:"absolute",left:0,top:0,transformOrigin:"0 0",transform:"translate3d("+(minX*tileSize-left)+"px,"+(minY*tileSize-top)+"px,0) scale("+(tileSize/256)+")",willChange:"transform"}}>{tiles}</div>;
}
type View={x:number;y:number;zoom:number;tileZoom?:number;baseTileZoom?:number};
export function WorldMap({guess,revealed,onPick}:{guess:Coordinates|null;revealed:boolean;onPick:(point:Coordinates)=>void}){
 const root=useRef<HTMLDivElement>(null);
 const [size,setSize]=useState({width:0,height:0});
 const [view,setView]=useState<View>({...project({latitude:28,longitude:0}),zoom:2.5});
 const viewRef=useRef(view);
 const [offline,setOffline]=useState(false);
 const tileFailure=useCallback(()=>setOffline(true),[]);
 const pointers=useRef(new Map<number,{x:number;y:number}>());
 const moved=useRef(false);
 const travel=useRef(0);
 const reduceMotion=useReducedMotion();
 const apply=(next:View)=>{next.y=clamp(next.y,0,1);next.x=((next.x%1)+1)%1;next.zoom=clamp(next.zoom,1,16);viewRef.current=next;setView(next);};
 useEffect(()=>{
  const element=root.current!;let first=true;
  const observer=new ResizeObserver(()=>{setSize({width:element.clientWidth,height:element.clientHeight});if(first){first=false;const next={...viewRef.current,zoom:Math.max(2.2,Math.log2(element.clientWidth/256)+.55)};viewRef.current=next;setView(next);}});
  observer.observe(element);return()=>observer.disconnect();
 },[]);
 useEffect(()=>{
  const element=root.current!;
  const wheel=(event:WheelEvent)=>{
   event.preventDefault();if(revealed)return;
   const current=viewRef.current,bounds=element.getBoundingClientRect();
   const zoom=clamp(current.zoom-event.deltaY*.002,1,16);
   const before=256*2**current.zoom,after=256*2**zoom;
   const dx=event.clientX-bounds.left-bounds.width/2,dy=event.clientY-bounds.top-bounds.height/2;
   const next={x:((current.x+dx/before-dx/after)%1+1)%1,y:clamp(current.y+dy/before-dy/after,0,1),zoom};
   viewRef.current=next;setView(next);
  };
  element.addEventListener("wheel",wheel,{passive:false});
  return()=>element.removeEventListener("wheel",wheel);
 },[revealed]);
 useEffect(()=>{
  if(!revealed)return;
  const from={...viewRef.current},target=project(DESTINATION);let raf=0;
  // Shortest route across the antimeridian; one clock owns the camera.
  const dx=((target.x-from.x+1.5)%1)-.5;
  const start=performance.now()+1300;
  const tick=(now:number)=>{const p=reduceMotion?1:clamp((now-start)/3900,0,1);const pan=clamp(p/.48,0,1),panEase=pan*pan*(3-2*pan),zoomProgress=clamp((p-.32)/.68,0,1),zoomEase=zoomProgress*zoomProgress*(3-2*zoomProgress);const zoom=from.zoom+(8-from.zoom)*zoomEase;const next={x:from.x+dx*panEase,y:from.y+(target.y-from.y)*panEase,zoom,baseTileZoom:Math.max(1,Math.ceil(zoom)-1),tileZoom:Math.ceil(zoom)};viewRef.current=next;setView(next);if(p<1)raf=requestAnimationFrame(tick);};
  raf=requestAnimationFrame(tick);return()=>cancelAnimationFrame(raf);
 },[revealed,reduceMotion]);
 const scale=256*2**view.zoom;
 // Keep the original layer underneath new detail during the flight.
 const tileZoom=view.tileZoom??Math.ceil(view.zoom);
 const levels=[...new Set([view.baseTileZoom??tileZoom,tileZoom])];
 const left=view.x*scale-size.width/2,top=view.y*scale-size.height/2;
 const marker=(point:Coordinates,label:string,correct=false)=>{const p=project(point);let dx=p.x-view.x;dx-=Math.round(dx);return <span className={`world-pin ${correct?"is-destination":""}`} style={{left:size.width/2+dx*scale,top:(p.y-view.y)*scale+size.height/2}}><svg viewBox="0 0 36 46" aria-hidden="true"><path d="M18 44C15 38 2 26 2 18a16 16 0 0 1 32 0c0 8-13 20-16 26Z"/><circle cx="18" cy="18" r="6"/></svg><b>{label}</b></span>;};
 return <div className="world-map-wrap">
  <div ref={root} className="world-map" role="application" tabIndex={revealed?-1:0} aria-label="Карта мира. Перетаскивайте для перемещения. Касание ставит точку; плюс и минус меняют масштаб. Стрелки перемещают карту, Enter отмечает её центр."
   onPointerDown={e=>{if(revealed)return;e.currentTarget.setPointerCapture(e.pointerId);if(pointers.current.size===0){moved.current=false;travel.current=0;}else moved.current=true;pointers.current.set(e.pointerId,{x:e.clientX,y:e.clientY});}}
   onPointerMove={e=>{if(revealed)return;const prev=pointers.current.get(e.pointerId);if(!prev)return;const dx=e.clientX-prev.x,dy=e.clientY-prev.y;travel.current+=Math.hypot(dx,dy);if(travel.current>4)moved.current=true;const other=[...pointers.current.entries()].find(([id])=>id!==e.pointerId)?.[1];const current=viewRef.current;if(other){moved.current=true;const before=Math.hypot(prev.x-other.x,prev.y-other.y),after=Math.hypot(e.clientX-other.x,e.clientY-other.y);if(before>0&&after>0)apply({...current,zoom:current.zoom+Math.log2(after/before)});}else{const s=256*2**current.zoom;apply({...current,x:current.x-dx/s,y:current.y-dy/s});}pointers.current.set(e.pointerId,{x:e.clientX,y:e.clientY});}}
   onPointerUp={e=>{if(!revealed&&pointers.current.has(e.pointerId)&&!moved.current){const bounds=e.currentTarget.getBoundingClientRect(),current=viewRef.current,s=256*2**current.zoom;onPick(unproject(current.x+(e.clientX-bounds.left-size.width/2)/s,current.y+(e.clientY-bounds.top-size.height/2)/s));}pointers.current.delete(e.pointerId);}}
   onPointerCancel={e=>pointers.current.delete(e.pointerId)} onLostPointerCapture={e=>pointers.current.delete(e.pointerId)}
   onKeyDown={e=>{if(revealed)return;const current=viewRef.current;const step=80/(256*2**current.zoom);if(!["ArrowLeft","ArrowRight","ArrowUp","ArrowDown","Enter"," ","+","=","-"].includes(e.key))return;e.preventDefault();if(e.key==="Enter"||e.key===" "){onPick(unproject(current.x,current.y));return;}apply({...current,x:current.x+(e.key==="ArrowLeft"?-step:e.key==="ArrowRight"?step:0),y:current.y+(e.key==="ArrowUp"?-step:e.key==="ArrowDown"?step:0),zoom:current.zoom+(["+","="].includes(e.key)?1:e.key==="-"?-1:0)});}}>
   <div className="world-tiles" aria-hidden="true">{size.width>0&&!offline&&levels.map(level=><TileLayer key={level} level={level} scale={scale} left={left} top={top} width={size.width} height={size.height} onFailure={tileFailure}/>)}{offline&&[-1,0,1].map(wrap=><img key={wrap} src="/media/world-outline.svg" alt="" style={{left:wrap*scale-left,top:-top,width:scale,height:scale}}/>)}</div>
   {!revealed&&<span className="world-crosshair" aria-hidden="true">＋</span>}
   {guess&&(!revealed||distanceKm(guess,DESTINATION)>60)&&marker(guess,"Ваш ответ")}{revealed&&marker(DESTINATION,"Лиссабон",true)}
  </div>
  {!revealed&&<div className="world-controls"><button type="button" aria-label="Приблизить карту" onClick={()=>apply({...viewRef.current,zoom:viewRef.current.zoom+1})}>＋</button><button type="button" aria-label="Отдалить карту" onClick={()=>apply({...viewRef.current,zoom:viewRef.current.zoom-1})}>−</button></div>}
  {offline&&<p className="map-offline" role="status">Подробная карта недоступна. Показаны контуры — точку можно выбрать. <button type="button" onClick={()=>setOffline(false)}>Повторить</button></p>}
  <div className="world-attribution">{offline?<span>Natural Earth · public domain</span>:<a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">© OpenStreetMap contributors</a>}</div>
 </div>;
}





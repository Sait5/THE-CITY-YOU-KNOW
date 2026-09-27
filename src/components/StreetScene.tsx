"use client";
import Image from "next/image";
import {useRef} from "react";
import {motion,useMotionValue,useReducedMotion,useTransform,type MotionValue} from "framer-motion";

// A flat photographic plate: no depth mesh, elastic facades or invented 3D geometry.
export function StreetScene({progress,interactive=false,onReady}:{progress:MotionValue<number>;interactive?:boolean;onReady?:()=>void}){
 const reduce=useReducedMotion();
 const look=useMotionValue(0),pointer=useRef<{id:number;x:number}|null>(null);
 const x=useTransform(look,value=>`${value}%`);
 const scale=useTransform(progress,value=>reduce?1.04:1.04+value*.065);
 const turn=(delta:number)=>look.set(Math.max(-1.8,Math.min(1.8,look.get()+delta)));
 return <div className="street-scene" role="region" aria-label="Осмотр кадра улицы" tabIndex={interactive?0:-1}
  onPointerDown={e=>{if(!interactive)return;e.preventDefault();e.currentTarget.focus({preventScroll:true});e.currentTarget.setPointerCapture(e.pointerId);pointer.current={id:e.pointerId,x:e.clientX};}}
  onPointerMove={e=>{const previous=pointer.current;if(!interactive||!previous||previous.id!==e.pointerId)return;turn((e.clientX-previous.x)*.006);pointer.current={id:e.pointerId,x:e.clientX};}}
  onPointerUp={()=>pointer.current=null} onPointerCancel={()=>pointer.current=null} onLostPointerCapture={()=>pointer.current=null}
  onKeyDown={e=>{if(!interactive||!["ArrowLeft","ArrowRight"].includes(e.key))return;e.preventDefault();turn(e.key==="ArrowLeft"?.3:-.3);}}>
  <motion.div className="street-plate" style={{x,scale}}><Image src="/media/generated/lisbon-street.webp" draggable={false} fill priority sizes="100vw" unoptimized alt="Солнечная улица с голубой плиткой и видом на реку" onLoad={onReady} onError={onReady}/></motion.div>
 </div>;
}


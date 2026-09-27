"use client";
import Image from "next/image";
import {motion,useMotionValueEvent,useScroll,useSpring,useTransform,useReducedMotion,type MotionValue} from "framer-motion";
import {useRef,useState} from "react";
const scenes=[
 {id:"street",name:"Лиссабон",label:"01 / Старый город",image:"/media/generated/lisbon-street.webp",description:"Прогулка начинается среди узких улиц, лестниц и фасадов с азулежу. Спускаясь к Тежу, кварталы постепенно раскрывают вид на воду. На крутых улицах удобнее идти пешком, оставляя время на остановки.",map:"https://www.openstreetmap.org/#map=15/38.7102/-9.1386"},
 {id:"commerce",name:"Площадь Коммерции",label:"02 / У воды",image:"/media/generated/commerce-v3.webp",description:"Praça do Comércio выходит прямо к Тежу. Светлые аркады обрамляют большую открытую площадь, а арка на стороне Rua Augusta связывает её с улицами Байши. Пройдите под аркой и дойдите до ступеней у воды: отсюда особенно хорошо видно, как город встречается с рекой.",map:"https://www.openstreetmap.org/#map=17/38.7076/-9.1364"},
 {id:"belem",name:"Башня Белен",label:"03 / Камень и река",image:"/media/generated/belem-v3.webp",description:"Башня Белен стоит у западной набережной Лиссабона. Рассмотрите каменные балконы, угловые башенки и резьбу на фасаде. Лучший просторный вид открывается с берега. Набережная продолжается в обе стороны — это место удобно включить в долгую прогулку вдоль Тежу.",map:"https://www.openstreetmap.org/#map=17/38.6916/-9.2160"},
 {id:"terrace",name:"Санта-Лузия",label:"04 / Над Алфамой",image:"/media/generated/terrace-v3.webp",description:"Терраса Санта-Лузия — небольшой сад над крышами Алфамы. Голубая плитка, тень перголы и речной горизонт собираются здесь в одном виде. После остановки можно спуститься по лестницам в квартал: за каждым поворотом меняется ракурс улиц и крыш.",map:"https://www.openstreetmap.org/#map=18/38.7117/-9.1300"},
 {id:"roofs",name:"На вершине холма",label:"05 / Сеньора-ду-Монте",image:"/media/generated/roofs-v3.webp",description:"Сеньора-ду-Монте открывает широкий вид на холмы, замок и реку. Подъём ощутимый, поэтому оставьте время на спокойную дорогу и отдых наверху. Здесь стоит задержаться: взгляд постепенно различает площади и улицы, которые снизу кажутся совсем отдельными местами.",map:"https://www.openstreetmap.org/#map=17/38.7191/-9.1327"},
];
const clamp=(v:number)=>Math.max(0,Math.min(1,v));
// Individual camera paths keep the horizon level; no mesh deformation or blur.
const paths=[{x:[0,-2],y:[0,-1],scale:[1.02,1.13],origin:"58% 62%"},{x:[-2,2],y:[1,-1],scale:[1.08,1.02],origin:"50% 55%"},{x:[2,-2],y:[0,-1],scale:[1.02,1.1],origin:"58% 55%"},{x:[-2,1],y:[1,-1],scale:[1.08,1.02],origin:"60% 50%"},{x:[0,-2],y:[2,-1],scale:[1.1,1.02],origin:"50% 65%"}];
function CameraFrame({index,progress,reduced}:{index:number;progress:MotionValue<number>;reduced:boolean}){
 const path=paths[index],start=index/scenes.length;
 const local=useTransform(progress,p=>clamp((p-start+.025)/.225));
 const scale=useTransform(local,v=>reduced?1:path.scale[0]+v*(path.scale[1]-path.scale[0]));
 const x=useTransform(local,v=>reduced?"0%":(path.x[0]+v*(path.x[1]-path.x[0]))+"%");
 const y=useTransform(local,v=>reduced?"0%":(path.y[0]+v*(path.y[1]-path.y[0]))+"%");
 const reveal=useTransform(progress,p=>index===0?"inset(0)":"inset("+(100*(1-(reduced?Number(p>=start):clamp((p-start+.025)/.05))))+"% 0 0 0)");
 const visible=useTransform(progress,p=>p<start-.025&&index>0||p>(index+1)/5+.026&&index<4?"hidden":"visible");
 return <motion.div className="reel-layer" style={{clipPath:reveal,visibility:visible}} aria-hidden="true"><motion.div className="reel-image" style={{scale,x,y,transformOrigin:path.origin}}><Image src={scenes[index].image} fill unoptimized sizes="100vw" alt="" loading={index<2?"eager":"lazy"}/></motion.div></motion.div>;
}
export function LisbonFilm({showBonus,onRestart}:{showBonus:boolean;onRestart?:()=>void}){
 const root=useRef<HTMLElement>(null),slider=useRef<HTMLInputElement>(null);
 const [active,setActive]=useState(0),[info,setInfo]=useState(false);
 const activeRef=useRef(0);
 const {scrollYProgress}=useScroll({target:root,offset:["start start","end end"]});
 useMotionValueEvent(scrollYProgress,"change",value=>{
  if(slider.current)slider.current.value=String(Math.round(value*1000));
  const next=Math.min(scenes.length-1,Math.floor(value*scenes.length));
  if(next!==activeRef.current){activeRef.current=next;setActive(next);setInfo(false);}
 });
 const seek=(value:number)=>{if(!root.current)return;const top=root.current.getBoundingClientRect().top+window.scrollY;window.scrollTo({top:top+(root.current.offsetHeight-window.innerHeight)*value,behavior:"instant"});};
 const reduce=useReducedMotion();
 const eased=useSpring(scrollYProgress,{stiffness:100,damping:30,mass:.7});
 const cameraProgress=reduce?scrollYProgress:eased;
 const current=scenes[active];
 return <>
  <section ref={root} className="reel" aria-label="Прогулка по Лиссабону"><div className="reel-stage">
   <h1 className="sr-only">Прогулка по Лиссабону</h1>
   <div className="reel-world">{scenes.map((scene,index)=><CameraFrame key={scene.id} index={index} progress={cameraProgress} reduced={Boolean(reduce)}/>)}</div><div className="reel-scrim"/>
   <header className="journey-header"><span className="journey-brand">Город, который ты знаешь</span><button type="button" className="quiet-link" onClick={onRestart}>Сначала</button></header>
   <div className="reel-caption"><span>{current.label}</span><motion.h2 key={current.id} initial={{opacity:0,y:reduce?0:14}} animate={{opacity:1,y:0}} transition={{duration:reduce?0:.45}}>{current.name}</motion.h2></div>
   {showBonus&&active===0&&<p className="reel-bonus">Вы узнали Лиссабон.<br/>Город семи холмов. Азулежу на каждом повороте.</p>}
   <a className="places-shortcut" href="#places">Все места ↓</a><div className="place-tools"><button type="button" className="place-button" aria-expanded={info} aria-controls="place-information" onClick={()=>setInfo(value=>!value)}>{info?"Закрыть":"О месте"}<span aria-hidden="true">{info?"−":"+"}</span></button></div>
   {info&&<aside id="place-information" className="place-information"><h3>{current.name}</h3><p>{current.description}</p><a href={current.map} target="_blank" rel="noreferrer">На карте ↗</a></aside>}
   <div className="reel-timeline"><span>{String(active+1).padStart(2,"0")} / 05</span><label><span className="sr-only">Положение в прогулке</span><input ref={slider} type="range" min="0" max="1000" step="1" defaultValue="0" aria-label="Положение в прогулке" aria-valuetext={current.name} onChange={event=>seek(Number(event.target.value)/1000)}/></label><span>Лиссабон</span></div>
  </div></section>
  <section className="landmark-section" id="places"><div className="landmark-heading"><span>Продолжить пешком</span><h2>Места Лиссабона</h2></div><div className="landmark-grid">{scenes.slice(1).map((place,i)=><article key={place.id}><div className="landmark-photo"><Image src={place.image} fill unoptimized loading="lazy" sizes="(max-width: 700px) 100vw, 50vw" alt={place.name}/></div><span>0{i+1}</span><h3>{place.name}</h3><p>{place.description}</p><a href={place.map} target="_blank" rel="noreferrer">На карте ↗</a></article>)}</div></section>
  <footer className="reel-end"><span className="journey-brand">Город, который ты знаешь</span><button type="button" className="quiet-link" onClick={onRestart}>Пройти ещё раз ↗</button><details><summary>Об изображениях</summary><p>Кадры художественно интерпретируют Лиссабон. Движение камеры внутри фотографий управляется прокруткой. Это не видеосъёмка и не круговая панорама.</p></details></footer>
 </>;
}

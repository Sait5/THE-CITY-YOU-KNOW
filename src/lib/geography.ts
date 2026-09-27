import type { Coordinates } from "@/data/types";
export const TILE_URL = "https://tile.openstreetmap.org/{z}/{x}/{y}.png";
export const DESTINATION: Coordinates = {latitude:38.7223,longitude:-9.1393};
export const clamp=(value:number,min:number,max:number)=>Math.max(min,Math.min(max,value));
export function project(point:Coordinates){const lat=clamp(point.latitude,-85.0511,85.0511)*Math.PI/180;return{x:(point.longitude+180)/360,y:(1-Math.log(Math.tan(lat)+1/Math.cos(lat))/Math.PI)/2};}
export function unproject(x:number,y:number):Coordinates{return{longitude:((x*360)%360+360)%360-180,latitude:Math.atan(Math.sinh(Math.PI*(1-2*clamp(y,0,1))))*180/Math.PI};}
export function distanceKm(a:Coordinates,b:Coordinates){const rad=Math.PI/180,lat=(b.latitude-a.latitude)*rad,lon=(b.longitude-a.longitude)*rad;const s=clamp(Math.sin(lat/2)**2+Math.cos(a.latitude*rad)*Math.cos(b.latitude*rad)*Math.sin(lon/2)**2,0,1);return 6371*2*Math.atan2(Math.sqrt(s),Math.sqrt(1-s));}


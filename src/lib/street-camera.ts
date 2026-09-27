// A generated plate projected onto an approximate street mesh. This camera
// study does not reconstruct unseen geometry or replace a filmed walk.
export function createStreetCamera(canvas: HTMLCanvasElement, image: HTMLImageElement) {
 const gl=canvas.getContext("webgl",{alpha:false,antialias:true,powerPreference:"low-power"});
 if(!gl)throw new Error("WebGL unavailable");
 const program=gl.createProgram()!,shaders:WebGLShader[]=[];
 const compile=(type:number,source:string)=>{const shader=gl.createShader(type)!;shaders.push(shader);gl.shaderSource(shader,source);gl.compileShader(shader);if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw new Error("Street shader unavailable");gl.attachShader(program,shader);};
 compile(gl.VERTEX_SHADER,`attribute vec3 position; attribute vec2 texcoord;
 uniform float aspect; uniform float forward; uniform vec2 look; uniform float zoom; varying vec3 uv;
 void main(){vec3 p=position-vec3(look.x*.6,look.y*.4,forward);
 p=vec3(p.x*cos(look.x)-p.z*sin(look.x),p.y,p.x*sin(look.x)+p.z*cos(look.x));
 p=vec3(p.x,p.y*cos(look.y)-p.z*sin(look.y),p.y*sin(look.y)+p.z*cos(look.y));
 float focal=.58/zoom;gl_Position=vec4(p.x/(focal*aspect),p.y/focal,(80.1/79.9)*p.z-16./79.9,p.z);uv=vec3(texcoord*position.z,position.z);}`);
 compile(gl.FRAGMENT_SHADER,`precision mediump float;varying vec3 uv;uniform sampler2D photo;void main(){gl_FragColor=texture2D(photo,uv.xy/uv.z);}`);
 gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw new Error("Street renderer unavailable");gl.useProgram(program);
 const aspect=image.width/image.height;
 const vertex=(u:number,v:number)=>{
  const dx=(u-.58)*2*.58*aspect,dy=(.48-v)*2*.58;
  const floor=dy<-.015?1.65/-dy:80,side=dx<-.01?3.8/-dx:dx>.01?4.2/dx:80;
  const depth=Math.max(5,Math.min(65,floor,side));
  return [(u-.5)*2*.58*aspect*depth,(.5-v)*2*.58*depth,depth,u,1-v];
 };
 const data:number[]=[],columns=100,rows=64;
 for(let y=0;y<rows;y++)for(let x=0;x<columns;x++){
  const a=vertex(x/columns,y/rows),b=vertex((x+1)/columns,y/rows),c=vertex(x/columns,(y+1)/rows),d=vertex((x+1)/columns,(y+1)/rows);data.push(...a,...c,...b,...b,...c,...d);
 }
 const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.STATIC_DRAW);
 const position=gl.getAttribLocation(program,"position"),texcoord=gl.getAttribLocation(program,"texcoord");
 gl.enableVertexAttribArray(position);gl.vertexAttribPointer(position,3,gl.FLOAT,false,20,0);gl.enableVertexAttribArray(texcoord);gl.vertexAttribPointer(texcoord,2,gl.FLOAT,false,20,12);
 const texture=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,texture);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,image);
 gl.enable(gl.DEPTH_TEST);gl.clearColor(.89,.88,.81,1);
 const uniforms=Object.fromEntries(["aspect","forward","look","zoom"].map(key=>[key,gl.getUniformLocation(program,key)]));
 return {
  draw(progress:number,yaw=0,pitch=0){
   const ratio=Math.min(window.devicePixelRatio||1,1.5),width=Math.max(1,Math.round(canvas.clientWidth*ratio)),height=Math.max(1,Math.round(canvas.clientHeight*ratio));
   if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height;gl.viewport(0,0,width,height);}
   gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.uniform1f(uniforms.aspect,width/height);gl.uniform1f(uniforms.forward,Math.min(1,Math.max(0,progress))*1.5);gl.uniform2f(uniforms.look,yaw,pitch);gl.uniform1f(uniforms.zoom,Math.max(1,(width/height)/aspect)*1.09);gl.drawArrays(gl.TRIANGLES,0,data.length/5);
  },
  destroy(){gl.deleteTexture(texture);gl.deleteBuffer(buffer);gl.deleteProgram(program);shaders.forEach(shader=>gl.deleteShader(shader));},
 };
}


export type Camera = { yaw: number; pitch: number; fov: number };
export const INITIAL_CAMERA: Camera = { yaw: 0, pitch: 0, fov: 58 };

// A rectilinear camera looking into a genuine equirectangular sphere.
// Rendering is demand-driven: no permanent animation loop while the view is still.
export function createPanorama(canvas: HTMLCanvasElement, image: HTMLImageElement) {
  const gl = canvas.getContext("webgl", { alpha: false, antialias: false, powerPreference: "low-power" });
  if (!gl) throw new Error("WebGL unavailable");
  const compile = (type: number, source: string) => {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source); gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) { gl.deleteShader(shader); throw new Error("Panorama shader compilation failed"); }
    return shader;
  };
  const vertex = compile(gl.VERTEX_SHADER, `attribute vec2 p; varying vec2 uv; void main(){uv=p;gl_Position=vec4(p,0.,1.);}`);
  const fragment = compile(gl.FRAGMENT_SHADER, `precision highp float;
    varying vec2 uv; uniform sampler2D photo; uniform float aspect; uniform float yaw; uniform float pitch; uniform float fov; uniform float levelRoll; uniform float levelYaw; uniform float crossRoll; uniform float exposureGamma;
    void main(){
      vec3 d=normalize(vec3(uv.x*aspect*tan(fov*.5),uv.y*tan(fov*.5),1.));
      d=vec3(d.x,d.y*cos(pitch)+d.z*sin(pitch),-d.y*sin(pitch)+d.z*cos(pitch));
      d=vec3(d.x*cos(yaw)+d.z*sin(yaw),d.y,-d.x*sin(yaw)+d.z*cos(yaw));
      float lx=d.x*cos(levelYaw)-d.z*sin(levelYaw);float lz=d.x*sin(levelYaw)+d.z*cos(levelYaw);
      float ly=lx*sin(levelRoll)+d.y*cos(levelRoll);lx=lx*cos(levelRoll)-d.y*sin(levelRoll);
      d=vec3(lx*cos(levelYaw)+lz*sin(levelYaw),ly,-lx*sin(levelYaw)+lz*cos(levelYaw));
      float axis=levelYaw+1.57079633;
      lx=d.x*cos(axis)-d.z*sin(axis);lz=d.x*sin(axis)+d.z*cos(axis);
      ly=lx*sin(crossRoll)+d.y*cos(crossRoll);lx=lx*cos(crossRoll)-d.y*sin(crossRoll);
      d=vec3(lx*cos(axis)+lz*sin(axis),ly,-lx*sin(axis)+lz*cos(axis));
      vec2 t=vec2(fract(.5+atan(d.x,d.z)/6.2831853),.5+asin(clamp(d.y,-1.,1.))/3.14159265);
      vec4 pixel=texture2D(photo,t);gl_FragColor=vec4(pow(pixel.rgb,vec3(exposureGamma)),1.);
    }`);
  const program = gl.createProgram()!;
  gl.attachShader(program, vertex); gl.attachShader(program, fragment); gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error("Panorama shader linking failed");
  gl.useProgram(program);
  const buffer=gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),gl.STATIC_DRAW);
  const p=gl.getAttribLocation(program,"p"); gl.enableVertexAttribArray(p); gl.vertexAttribPointer(p,2,gl.FLOAT,false,0,0);
  const texture=gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D,texture);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  const setImage=(photo:HTMLImageElement)=>{
    const max=gl.getParameter(gl.MAX_TEXTURE_SIZE) as number;
    let source:TexImageSource=photo;
    if(photo.width>max){const reduced=document.createElement("canvas");reduced.width=max;reduced.height=Math.round(photo.height*max/photo.width);reduced.getContext("2d")!.drawImage(photo,0,0,reduced.width,reduced.height);source=reduced;}
    gl.bindTexture(gl.TEXTURE_2D,texture);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,source);
  };setImage(image);
  const uniforms=Object.fromEntries(["aspect","yaw","pitch","fov","levelRoll","levelYaw","exposureGamma","crossRoll"].map(key=>[key,gl.getUniformLocation(program,key)]));
  gl.uniform1f(uniforms.exposureGamma,.91);
  return {
    setImage,
    setLevel(roll:number,yaw:number,gamma=.91,cross=0){gl.uniform1f(uniforms.crossRoll,cross);gl.uniform1f(uniforms.exposureGamma,gamma);gl.uniform1f(uniforms.levelRoll,roll);gl.uniform1f(uniforms.levelYaw,yaw);},
    draw(camera: Camera) {
      const ratio=Math.min(devicePixelRatio || 1,2);
      const width=Math.max(1,Math.round(canvas.clientWidth*ratio)),height=Math.max(1,Math.round(canvas.clientHeight*ratio));
      if(canvas.width!==width || canvas.height!==height){canvas.width=width;canvas.height=height;gl.viewport(0,0,width,height);}
      gl.uniform1f(uniforms.aspect,width/height); gl.uniform1f(uniforms.yaw,camera.yaw); gl.uniform1f(uniforms.pitch,camera.pitch); gl.uniform1f(uniforms.fov,camera.fov*Math.PI/180);
      gl.drawArrays(gl.TRIANGLES,0,6);
    },
    destroy(){gl.deleteTexture(texture);gl.deleteBuffer(buffer);gl.deleteProgram(program);gl.deleteShader(vertex);gl.deleteShader(fragment);},
  };
}

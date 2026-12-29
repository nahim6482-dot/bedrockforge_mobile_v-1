import * as THREE from 'three';
export class EntityViewport {
 private renderer:THREE.WebGLRenderer; private scene=new THREE.Scene(); private camera:THREE.PerspectiveCamera;
 private frame=0; private mesh:THREE.Group;
 private resizeObserver:ResizeObserver;
 private visibilityHandler:()=>void;
 constructor(private host:HTMLElement) {
  this.scene.background=new THREE.Color('#303943');
  this.camera=new THREE.PerspectiveCamera(42,1,0.1,50); this.camera.position.set(3,2.4,4); this.camera.lookAt(0,0.8,0);
  this.renderer=new THREE.WebGLRenderer({antialias:false,powerPreference:'low-power',alpha:false});
  this.renderer.setPixelRatio(Math.min(devicePixelRatio,1.5)); this.renderer.setSize(host.clientWidth,host.clientHeight);
  host.appendChild(this.renderer.domElement);
  this.scene.add(new THREE.HemisphereLight(0xdce7f2,0x56606b,2));
  const light=new THREE.DirectionalLight(0xffe5c2,2); light.position.set(3,5,4); this.scene.add(light);
  this.mesh=new THREE.Group(); const body=new THREE.Mesh(new THREE.BoxGeometry(1,1.25,.65),new THREE.MeshStandardMaterial({color:'#7f9b82',roughness:.85}));
  body.position.y=.8; this.mesh.add(body);
  const head=new THREE.Mesh(new THREE.BoxGeometry(.72,.62,.62),new THREE.MeshStandardMaterial({color:'#a9bd9e',roughness:.9})); head.position.y=1.72; this.mesh.add(head);
  const eyeMat=new THREE.MeshStandardMaterial({color:'#24292f'});
  for(const x of [-.18,.18]){const eye=new THREE.Mesh(new THREE.BoxGeometry(.07,.08,.03),eyeMat);eye.position.set(x,1.8,.32);this.mesh.add(eye);}
  this.scene.add(this.mesh);
  const floor=new THREE.Mesh(new THREE.PlaneGeometry(20,20),new THREE.MeshStandardMaterial({color:'#68736c',roughness:1}));floor.rotation.x=-Math.PI/2;floor.position.y=.12;this.scene.add(floor);
  this.resizeObserver=new ResizeObserver(()=>this.resize());this.resizeObserver.observe(host);
  this.visibilityHandler=()=>document.hidden?this.stop():this.start();
  document.addEventListener('visibilitychange',this.visibilityHandler);
  this.start();
 }
 private resize(){const w=Math.max(1,this.host.clientWidth),h=Math.max(1,this.host.clientHeight);this.camera.aspect=w/h;this.camera.updateProjectionMatrix();this.renderer.setSize(w,h,false);}
 private start(){if(this.frame)return;const tick=()=>{if(document.hidden){this.frame=0;return;}this.mesh.rotation.y+=.004;this.renderer.render(this.scene,this.camera);this.frame=requestAnimationFrame(tick);};this.frame=requestAnimationFrame(tick);}
 private stop(){cancelAnimationFrame(this.frame);this.frame=0;}
 dispose(){this.stop();this.resizeObserver.disconnect();document.removeEventListener('visibilitychange',this.visibilityHandler);this.renderer.dispose();this.host.replaceChildren();}
}

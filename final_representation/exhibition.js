import * as THREE from 'three';
import { OrbitControls } from 'three/addons/OrbitControls.js';
import { STLLoader } from 'three/addons/STLLoader.js';

const host = document.querySelector('#space');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x000000);
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.25;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
host.append(renderer.domElement);
const camera = new THREE.OrthographicCamera();
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.minZoom = .55;
controls.maxZoom = 3.5;
controls.maxPolarAngle = Math.PI / 2 - .03;
controls.minPolarAngle = .15;
const target = new THREE.Vector3(0, 1.8, -.8);
function reset() {
  camera.position.copy(target).add(new THREE.Vector3(10, 10, 10));
  camera.zoom = 1;
  camera.updateProjectionMatrix();
  controls.target.copy(target);
  controls.update();
}
function fitExhibition() {
  scene.updateMatrixWorld(true);
  camera.updateMatrixWorld(true);
  const right = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld,0);
  const up = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld,1);
  let minX=Infinity,maxX=-Infinity,minY=Infinity,maxY=-Infinity;
  scene.traverse(object => {
    if(!object.isMesh || object === floor) return;
    object.geometry.computeBoundingBox();
    const {min,max}=object.geometry.boundingBox;
    for(const x of [min.x,max.x]) for(const y of [min.y,max.y]) for(const z of [min.z,max.z]) {
      const point = new THREE.Vector3(x,y,z).applyMatrix4(object.matrixWorld);
      const px=point.dot(right),py=point.dot(up);
      minX=Math.min(minX,px);maxX=Math.max(maxX,px);
      minY=Math.min(minY,py);maxY=Math.max(maxY,py);
    }
  });
  if(!Number.isFinite(minX)) return;
  const shift=right.clone().multiplyScalar((minX+maxX)/2-controls.target.dot(right))
    .addScaledVector(up,(minY+maxY)/2-controls.target.dot(up));
  controls.target.add(shift);camera.position.add(shift);
  const aspect=innerWidth/innerHeight;
  const height=Math.max(maxY-minY,(maxX-minX)/aspect)*1.08;
  camera.zoom=1;
  camera.left=-height*aspect/2;camera.right=height*aspect/2;
  camera.top=height/2;camera.bottom=-height/2;
  camera.updateProjectionMatrix();controls.update();
  camera.updateMatrixWorld(true);
}
function resize() {
  renderer.setSize(innerWidth,innerHeight);
  fitExhibition();
}
reset();
scene.add(new THREE.HemisphereLight(0xe6edff, 0x33303c, 2.5));
function light(color, intensity, x, y, z) {
  const l = new THREE.DirectionalLight(color, intensity);
  l.position.set(x,y,z); scene.add(l); return l;
}
const key = light(0xfff4e5, 4, -3, 9, 6);
key.castShadow = true; key.shadow.mapSize.set(2048,2048);
Object.assign(key.shadow.camera,{left:-8,right:8,top:8,bottom:-8,far:30});
key.shadow.normalBias = .025;
light(0xaebfff, 2.2, 5, 5, -3);
const charcoal = new THREE.MeshStandardMaterial({color:0x17191c, roughness:.72, metalness:.25});
const metal = new THREE.MeshStandardMaterial({color:0x6c7176, roughness:.29, metalness:.8});
const bezel = new THREE.MeshStandardMaterial({color:0x161719,roughness:.46,metalness:.4});
function box(w,h,d,mat,x,y,z,parent=scene) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);
  mesh.position.set(x,y,z);mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh;
}
// A black gallery wall behind all three freestanding monitors.
box(10.4,5.1,.16,charcoal,0,2.55,-2.8);
const floor = new THREE.Mesh(new THREE.PlaneGeometry(200,200),new THREE.MeshBasicMaterial({color:0x000000}));
floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;scene.add(floor);
const manager = new THREE.LoadingManager();
manager.onError = url => console.error('Asset could not load:', url);
manager.onLoad = fitExhibition;
const loader = new THREE.TextureLoader(manager);
function texture(file) {
 const t=loader.load(file);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=renderer.capabilities.getMaxAnisotropy();return t;
}
function imagePlane(file,w,h,x,y,z, name,rotation=0) {
 const mesh=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:texture(file),toneMapped:false,side:THREE.DoubleSide}));
 mesh.position.set(x,y,z);mesh.rotation.x=rotation;scene.add(mesh);
 return mesh;
}
imagePlane('poster1.png',5.5,5.5*480/1224,-.45,4,-2.705,'POSTER / POCKET PROTOCOL');
imagePlane('web-assets/circle.webp',3.4,3.4,0,.015,1.45,'CIRCLE / FLOOR GRAPHIC',-Math.PI/2);
const video = document.createElement('video');
video.src='combined.mp4'; video.muted=true;video.loop=true;video.playsInline=true;video.preload='auto';
const videoTexture=new THREE.VideoTexture(video);videoTexture.colorSpace=THREE.SRGBColorSpace;
video.play().catch(() => {
  renderer.domElement.addEventListener('pointerdown', () => video.play().catch(console.error), {once:true});
});
function monitor(x,file,name,isVideo=false) {
 const group=new THREE.Group();group.position.set(x,0,-.85);scene.add(group);
 box(.93,.08,.72,bezel,0,.07,0,group);
 box(.075,1.9,.075,metal,0,1.02,-.08,group);
 box(.46,.31,.12,bezel,0,1.91,-.025,group);
 const w=2.65,h=w*9/16;
 box(w+.12,h+.12,.11,bezel,0,2.5,0,group);
 const display = new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:isVideo?videoTexture:texture(file),toneMapped:false}));
 display.position.set(0,2.5,.061);group.add(display);

}
monitor(-3,'demo1.png','01 / DEMO1');
monitor(0,'main.png','02 / MAIN');
monitor(3,'combined.mp4','03 / COMBINED',true);
// STL is Z-up; normalize its dimensions for the composition rather than real-world inches.
new STLLoader(manager).load('Folding_Chair_2.stl', geometry => {
 geometry.rotateX(-Math.PI/2);geometry.computeBoundingBox();
 const bounds=geometry.boundingBox,size=bounds.getSize(new THREE.Vector3()),center=bounds.getCenter(new THREE.Vector3());
 geometry.translate(-center.x,-bounds.min.y,-center.z);
 const chair=new THREE.Mesh(geometry,new THREE.MeshStandardMaterial({color:0xc5c7c3,metalness:.42,roughness:.38,side:THREE.DoubleSide}));
 chair.scale.setScalar(2.35/size.y);chair.position.set(0,.03,1.45);chair.castShadow=true;chair.receiveShadow=true;scene.add(chair);
});
// A small open fabric pocket mounted on the chair backrest.
const sensor = new THREE.Group();
sensor.position.set(0, 2.07, .96);
sensor.rotation.x = -.22;
sensor.scale.setScalar(.55);
scene.add(sensor);
const fabric = new THREE.MeshStandardMaterial({
  color:0x111113, roughness:1, metalness:0, side:THREE.DoubleSide
});
// Both cloth panels share a U-shaped silhouette; no rectangular backing remains.
// The bottom drops at the center, while the front gathers into a soft belly.
function pocketPoint(u,v,front=true) {
  const bottom=-.075-.16*Math.sqrt(Math.max(0,1-u*u));
  const top=.16-.025*(1-u*u);
  const x=.19*u*(1+.08*Math.sin(Math.PI*v));
  const y=bottom+(top-bottom)*v;
  const belly=Math.pow(Math.sin(Math.PI*v),.85)*(1-u*u);
  const folds=.009*Math.sin(21*u+3*v)*Math.sin(Math.PI*v)*(.3+.7*Math.abs(u));
  const z=front ? .022+.095*belly+.048*v*(1-u*u)+folds : .007;
  return new THREE.Vector3(x,y,z);
}
function panel(front) {
  const geometry=new THREE.PlaneGeometry(1,1,48,40);
  const positions=geometry.attributes.position;
  for(let i=0;i<positions.count;i++) {
    const point=pocketPoint(positions.getX(i)*2,positions.getY(i)+.5,front);
    positions.setXYZ(i,point.x,point.y,point.z);
  }
  geometry.computeVertexNormals();
  const mesh=new THREE.Mesh(geometry,fabric);mesh.castShadow=true;sensor.add(mesh);
}
panel(true);panel(false);
const thread=new THREE.MeshStandardMaterial({color:0x39393c,roughness:1});
function seam(points,radius,material) {
  const curve=new THREE.CatmullRomCurve3(points);
  sensor.add(new THREE.Mesh(new THREE.TubeGeometry(curve,80,radius,6,false),material));
}
const rim=[],backRim=[],bottomSeam=[];
for(let i=0;i<=48;i++) {
  const u=i/24-1;
  rim.push(pocketPoint(u,1));backRim.push(pocketPoint(u,1,false));
  bottomSeam.push(pocketPoint(u,.035).add(new THREE.Vector3(0,0,.002)));
}
seam(rim,.008,fabric);seam(backRim,.005,thread);seam(bottomSeam,.0025,thread);
const leds = [0xff2020, 0x28ff65].map((color, i) => {
  const housing = new THREE.Mesh(new THREE.CylinderGeometry(.035,.035,.018,20),bezel);
  housing.rotation.x = Math.PI/2;
  const mount=pocketPoint(i === 0 ? -.37 : .37,.7);
  housing.position.copy(mount).add(new THREE.Vector3(0,0,.009));
  sensor.add(housing);
  const material = new THREE.MeshStandardMaterial({color, emissive:color, emissiveIntensity:0, roughness:.22, toneMapped:false});
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(.025,20,12), material);
  bulb.position.copy(housing.position).add(new THREE.Vector3(0,0,.015));sensor.add(bulb);
  const glow = new THREE.PointLight(color,0,.35,2);
  glow.position.copy(bulb.position);glow.position.z += .035;sensor.add(glow);
  return {material,glow,color:new THREE.Color(color)};
});
resize();
addEventListener('resize',resize);
const start = performance.now();
renderer.domElement.style.cursor = 'grab';
renderer.setAnimationLoop(() => {
  const elapsed = (performance.now() - start) / 1000;
  const active = Math.floor((elapsed % 10) / 5);
  const flash = elapsed % .5 < .25;
  leds.forEach((led,i) => {
    const on = i === active && flash;
    led.material.color.copy(led.color).multiplyScalar(on ? 1 : .12);
    led.material.emissiveIntensity = on ? 3 : 0;
    led.glow.intensity = on ? .12 : 0;
  });
  controls.update();renderer.render(scene,camera);
});

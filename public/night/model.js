function buildModel(stage,still){
 const T=THREE,world=new T.Scene(),camera=new T.PerspectiveCamera(31,1,.1,60),renderer=new T.WebGLRenderer({alpha:true,antialias:true});
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.65));renderer.outputEncoding=T.sRGBEncoding;
 const canvas=renderer.domElement,root=new T.Group(),head=new T.Group();world.add(root);root.add(head);head.position.y=.48;
 const pi=Math.PI,v=(...p)=>new T.Vector3(...p);
 const mat=(color,roughness=.62,metalness=0,extra={})=>new T.MeshStandardMaterial({color:new T.Color(color).convertSRGBToLinear(),roughness,metalness,...extra});
 const hoodie=mat(0x0e403c),edge=mat(0x20655a),dark=mat(0x071720),black=mat(0x130f1c),skin=mat(0xa5d6b1),gold=mat(0xefad48,.25,.54),steel=mat(0x839592,.31,.42);
 function mesh(p,g,m,x=0,y=0,z=0){let o=new T.Mesh(g,m);o.position.set(x,y,z);p.add(o);return o}
 function ball(p,m,x,y,z,a,b,c){let o=mesh(p,new T.SphereGeometry(1,48,36),m,x,y,z);o.scale.set(a,b,c);return o}
 function tube(p,m,r,...pts){return mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(q=>v(...q))),40,r,8,false),m)}
 function ring(p,m,x,y,z,r,w){return mesh(p,new T.TorusGeometry(r,w,12,90),m,x,y,z)}
 // The outer hood, piping and inner opening follow different profiles.
 ball(head,hoodie,0,.11,-.17,1.59,1.74,1.36);
 ball(head,dark,0,-.02,.43,1.422,1.51,.96);
 function seam(parent,material,points,r){mesh(parent,new T.TubeGeometry(new T.CatmullRomCurve3(points,true),96,r,10,true),material)}
 const loop=Array.from({length:80},(_,i)=>{let a=i*pi/40;return v(1.38*Math.sin(a),1.49*Math.cos(a)-.04,.57+.17*Math.cos(a))});
 seam(head,edge,loop,.069);seam(head,hoodie,loop.map(p=>v(p.x,p.y,p.z+.05)),.046);
 tube(head,edge,.016,[0,1.46,.77],[0,1.79,.19],[0,1.85,-.18],[0,1.7,-.72],[0,1.09,-1.29],[0,.1,-1.53],[0,-.94,-1.27]);
 // Rounded square face, tapered jaw and shallow chin.
 const face=new T.SphereGeometry(1,96,80),pos=face.attributes.position;
 const sp=(x,n)=>Math.sign(x)*Math.pow(Math.abs(x),n);
 for(let i=0;i<pos.count;i++){
  let x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i);
  pos.setXYZ(i,sp(x,.72)*1.16*(1+Math.min(0,y)*.13),sp(y,.77)*1.23-.09-.085*Math.exp(-x*x*24)*Math.max(0,-y),sp(z,.78)*.84+.72)
 }
 face.computeVertexNormals();mesh(head,face,skin);
 const eyeLid=mat(0x8086a9,.34),glow=mat(0xfff9e3,.12,0,{emissive:0xfff8ff,emissiveIntensity:.42});
 const glass=mat(0xffdda5,.1,.28,{transparent:true,opacity:.19,depthWrite:false});
 for(let s of [-1,1]){
  let eye=new T.Group();eye.position.set(s*.62,.17,1.405);eye.rotation.z=-s*.43;eye.rotation.y=s*.28;head.add(eye);
  ball(eye,black,0,0,0,.427,.526,.268);
  ball(eye,s<0?mat(0xc9801d,.28):mat(0x51454c,.22),0,0,.025,.402,.5,.268);
  if(s>0){ball(eye,mat(0xb5aba8),-.03,-.096,.277,.135,.108,.022);ball(eye,black,-.025,-.055,.3,.054,.052,.012)}
  let lid=mesh(eye,new T.SphereGeometry(1,48,32,0,pi*2,0,pi*.54),eyeLid,0,0,.037);lid.scale.set(.408,.502,.299);
  let lash=[];for(let j=0;j<25;j++){let a=j*pi/24;lash.push([.411*Math.cos(a),-.061,.037+.297*Math.sin(a)])}
  tube(eye,black,.022,...lash);ball(eye,glow,.19,.23,.268,.031,.052,.02);
  let x=s*.435;
  ring(head,gold,x,-.194,1.78,.282,.026);ring(head,black,x,-.194,1.775,.252,.009);
  ball(head,glass,x,-.194,1.775,.27,.27,.04);
  tube(head,glow,.009,[x-.21,-.12,1.813],[x-.15,-.05,1.818],[x-.09,-.015,1.812]);
  ball(head,gold,s*.74,-.19,1.78,.056,.035,.03);
  tube(head,gold,.011,[s*.746,-.2,1.78],[s*.768,-.85,1.65],[s*.74,-1.34,1.44],[s*.55,-1.85,.83]);
  tube(head,edge,.028,[s*.5,-1.43,.61],[s*.4,-1.6,.72],[s*.335,-1.82,.78],[s*.36,-2.43,.834]);
  ball(head,steel,s*.36,-2.45,.834,.036,.088,.036);
 }
 tube(head,gold,.022,[-.16,-.15,1.78],[0,-.09,1.79],[.16,-.15,1.78]);
 ball(head,mat(0x638e6e),-.01,-.385,1.545,.102,.046,.034);
 ball(head,mat(0xc78b69),.02,-.812,1.46,.185,.058,.048);
 tube(head,black,.021,[-.32,-.66,1.48],[-.29,-.759,1.47],[0,-.76,1.51],[.3,-.76,1.49],[.35,-.81,1.44]);
 let dots=[],seed=117,rand=()=>((seed=seed*16807%2147483647)/2147483647);
 for(let i=0;i<4600;i++){
  let x=rand()*2.2-1.1,y=rand()*2.44-1.34;
  if(!(y<-.47&&Math.abs(x)>.27+rand()*.5||y<-.86||y>.72&&y<.95&&rand()<.28))continue;
  let b=sp((y+.09)/1.23,1/.77),a=sp(x/(1.16*(1+Math.min(0,b)*.13)),1/.72),q=1-a*a-b*b;
  if(q>0)dots.push(x,y,.72+.84*q**.39+.008)
 }
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(dots,3));head.add(new T.Points(g,new T.PointsMaterial({color:0x122b18,size:.018,transparent:true,opacity:.8})));
 ball(root,hoodie,0,-1.67,0,1.04,.83,.81);
 for(let s of [-1,1]){ball(root,hoodie,s*.88,-1.64,.04,.355,.63,.427).rotation.z=.4*s}
 tube(root,steel,.023,[0,-1,.6],[0,-1.48,.81],[0,-2.04,.765]);
 ball(root,steel,0,-1.36,.814,.062,.12,.037);
 // Hand-held money gun with illuminated type.
 let prop=new T.Group();root.add(prop);prop.position.set(-1.01,-1.49,.98);prop.rotation.set(.09,.27,-.2);
 const blue=mat(0x3834bf,.32,.15);
 const box=(w,h,d,m,x,y,z)=>mesh(prop,new T.BoxGeometry(w,h,d),m,x,y,z);
 box(.22,.54,.27,blue,.12,-.27,0).rotation.z=-.23;box(.98,.36,.34,blue,0,.03,0);box(.22,.41,.39,blue,-.42,.03,0);
 box(.04,.095,.32,dark,-.54,.04,0);box(.49,.013,.3,mat(0x7d9d79),-.77,.04,0);
 let tag=document.createElement('canvas');tag.width=256;tag.height=106;let pen=tag.getContext('2d');pen.fillStyle='#3d3ae8';pen.fillRect(0,0,256,106);pen.font='bold 82px monospace';pen.fillStyle='white';pen.fillText('FOMO',28,82);
 let texture=new T.CanvasTexture(tag);texture.encoding=T.sRGBEncoding;mesh(prop,new T.PlaneGeometry(.62,.28),new T.MeshBasicMaterial({map:texture}),.075,.032,.173);
 ball(root,skin,-.86,-1.9,1,.24,.225,.21);
 for(let i=0;i<3;i++)ball(root,skin,-.9,-1.78-i*.1,1.14,.167,.061,.095);
 mesh(root,new T.CylinderGeometry(1.42,1.5,.25,96),dark,0,-2.14,0);
 mesh(root,new T.CylinderGeometry(1.51,1.51,.055,96),mat(0xb49bff,.25,.42,{emissive:0x7343cb}),0,-2.277,0);
 mesh(root,new T.CylinderGeometry(1.51,1.51,.24,96),dark,0,-2.412,0);
 world.add(new T.HemisphereLight(0xfff5fd,0x70577c,.29));
 function light(c,i,...p){let l=new T.DirectionalLight(c,i);l.position.set(...p);world.add(l)}
 light(0xffe7d0,.75,-3,5,5);light(0x76ffff,.6,-5,.3,1);light(0xcc74ff,2.8,4,3,-3);light(0xffbd85,.23,4,-1,2);
 let yaw=-.18,pitch=.06,drag=null,frame,touched=false;
 function resize(){let w=stage.clientWidth,h=stage.clientHeight;renderer.setSize(w,h);camera.aspect=w/h;camera.position.z=Math.max(10.6,7.9/camera.aspect);camera.updateProjectionMatrix()}
 stage.replaceChildren(canvas);resize();const observer=new ResizeObserver(resize);observer.observe(stage);
 stage.onpointerdown=e=>{stage.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY];touched=true};
 stage.onpointermove=e=>{if(drag){yaw+=(e.clientX-drag[0])*.013;pitch=Math.max(-.55,Math.min(.55,pitch+(e.clientY-drag[1])*.008));drag=[e.clientX,e.clientY]}};
 stage.onlostpointercapture=()=>drag=null;
 stage.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();yaw+=e.key==='ArrowLeft'?-.2:.2;touched=true}};
 $('#reset').onclick=()=>{yaw=-.18;pitch=.06;touched=false};
 $('#hint').textContent='Drag to rotate • Use the arrow keys to turn';
 function draw(t){let bob=still?0:Math.sin(t*.0016);root.rotation.set(pitch,yaw+(touched?0:bob*.11),0,'XYZ');head.position.y=.48+.014*bob;renderer.render(world,camera);frame=requestAnimationFrame(draw)}
 draw(0);
 return ()=>{cancelAnimationFrame(frame);observer.disconnect();world.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});texture.dispose();renderer.dispose();renderer.forceContextLoss()}
}

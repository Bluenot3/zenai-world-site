/* Reference geometry for the existing data layouts. No additional records. */
window.createPioneerSculpture = function (parent) {
  const root = new THREE.Group(); parent.add(root);
  let theme = false, key = 'ladder';
  const lines = [];
  function clear() {
    [...root.children].forEach(o => { root.remove(o); o.geometry.dispose(); o.material.dispose(); });
    lines.length = 0;
  }
  function curve(points, color, opacity, close) {
    const geometry = new THREE.BufferGeometry().setFromPoints(points.map(p => new THREE.Vector3(...p)));
    const material = new THREE.LineBasicMaterial({color, transparent:true, opacity, depthWrite:false});
    const line = close ? new THREE.LineLoop(geometry, material) : new THREE.Line(geometry, material);
    root.add(line); lines.push({material, opacity, color}); return line;
  }
  function ring(r, y, color, alpha=.15, cx=0, cz=0) {
    return curve(Array.from({length:192},(_,j)=>{const a=j/192*Math.PI*2;return[cx+Math.cos(a)*r,y,cz+Math.sin(a)*r];}),color,alpha,true);
  }
  function build(next) {
    key=next; clear();
    const cyan=theme ? '#35857c' : '#8edcca', gold=theme ? '#9e7438' : '#f2d498';
    if(key==='ladder') {
      for(let k=0;k<8;k++) { const a=k*Math.PI*2*1.08/8,x=Math.cos(a)*7.4,z=Math.sin(a)*7.4,y=-5.6+k*1.55;
        ring(1.65,y-.18,k>4?gold:cyan,.18,x,z); ring(1.75,y-.23,cyan,.07,x,z); }
      curve(Array.from({length:300},(_,j)=>{const s=j/299*7,a=s*Math.PI*2*1.08/8;return[Math.cos(a)*7.4,-5.8+s*1.55,Math.sin(a)*7.4];}),cyan,.18);
    } else if(key==='helix') {
      for(let c=0;c<3;c++) curve(Array.from({length:280},(_,j)=>{const s=j/279*8,a=s*.85+c*Math.PI*2/3;return[Math.cos(a)*5.3,-6+s*1.6,Math.sin(a)*5.3];}),c===2?gold:cyan,.23);
    } else if(key==='globe') {
      for(let k=-2;k<=2;k++){const y=k*2.05;ring(Math.sqrt(49-y*y),y,cyan,.10);}
      for(let k=0;k<6;k++) { const a=k/6*Math.PI;curve(Array.from({length:192},(_,j)=>{const t=j/192*Math.PI*2;return[Math.cos(t)*Math.cos(a)*7,Math.sin(t)*7,Math.cos(t)*Math.sin(a)*7];}),cyan,.1,true); }
    } else if(key==='cohorts') { for(let k=0;k<3;k++){ring(3.3+k*3.2,-.45,k===2?gold:cyan,.24);ring(3.3+k*3.2+.7,-.5,cyan,.09);} }
    else if(key==='galaxy') { for(let k=0;k<4;k++)curve(Array.from({length:240},(_,j)=>{const r=1.9+j/239*7.2,a=k*Math.PI/2+r*.58;return[Math.cos(a)*r,-.27,Math.sin(a)*r];}),k%2?gold:cyan,.16); }
    else if(key==='capability') {for(let k=0;k<3;k++)curve([[-10,-5.5,(k-1)*5],[10,-5.5,(k-1)*5],[10,5.5,(k-1)*5]],cyan,.19);}
    else if(key==='tracks'){for(let k=0;k<4;k++){const a=k*Math.PI/2+Math.PI/4;ring(4,-4.6,k%2?gold:cyan,.16,Math.cos(a)*6.4,Math.sin(a)*6.4);}}
    else if(key==='ribbons'){for(let c=0;c<3;c++)curve([[-9,-5,(c-1)*4.5],[9,-5,(c-1)*4.5],[9,5,(c-1)*4.5],[-9,5,(c-1)*4.5]],cyan,.18,true);}
    else if(key==='chambers'){for(let k=0;k<8;k++)ring(1.55,-4.3,k>4?gold:cyan,.23,(k%4-1.5)*5.2,(Math.floor(k/4)-.5)*7);}
    ring(12,-6.45,cyan,.065);
  }
  return {build, theme(light){theme=light;build(key);}, animate(mix,reveal){const opacity=Math.min(1,Math.max(0,(mix-.3)/.7))*Math.min(1,reveal/.7);lines.forEach(l=>l.material.opacity=l.opacity*opacity);}};
};

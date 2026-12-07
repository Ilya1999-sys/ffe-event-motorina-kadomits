const art = file => new Promise((resolve,reject)=>{
 const image=new Image();image.onload=()=>resolve(image);image.onerror=reject;image.src='art/'+file;
});
function surface(w,h){
 const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
 return canvas.getContext('2d',{willReadFrequently:true});
}
function linesFor(ctx,text,maxWidth){
 const lines=[];
 for(const paragraph of text.split(/\r?\n/)){
   let line='';
   for(const word of paragraph.split(/\s+/).filter(Boolean)){
     const joined=line?line+' '+word:word;
     if(ctx.measureText(joined).width<=maxWidth){line=joined;continue}
     if(line)lines.push(line);line='';
     for(const ch of word){
       if(line && ctx.measureText(line+ch).width>maxWidth){lines.push(line);line=''}
       line+=ch;
     }
   }
   lines.push(line);
 }
 return lines;
}
function lettering(ctx,text,{x,y,w,h,size,color,outline,align='center',verticalAlign='center',family='Kurale'}){
 let lines,leading;
 while(size>0){
   ctx.font=size+'px '+family;leading=size*1.17;lines=linesFor(ctx,text,w);
   if(lines.length*leading<=h || size<=.5)break;
   size=Math.max(.5,size*.95);
 }
 ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillStyle=color;
 ctx.strokeStyle=outline||color;ctx.lineWidth=size*.065;ctx.lineJoin='round';
 const start=verticalAlign==='top'?y:y+(h-lines.length*leading)/2;
 lines.forEach((line,i)=>{
   const px=align==='left'?x:x+w/2,py=start+(i+.5)*leading;
   if(outline)ctx.strokeText(line,px,py);
   ctx.fillText(line,px,py);
 });
}
// Paint a flat design on a four-corner face in the photographed scene.
// Inverse bilinear mapping also accommodates the two differently angled folds.
function project(ctx,source,[tl,tr,bl,br]){
 const scale=ctx.canvas.width/1024;
 const q=[tl,tr,bl,br].map(([x,y])=>[x*scale,y*scale]);
 const left=Math.floor(Math.min(...q.map(p=>p[0]))),top=Math.floor(Math.min(...q.map(p=>p[1])));
 const w=Math.ceil(Math.max(...q.map(p=>p[0])))-left,h=Math.ceil(Math.max(...q.map(p=>p[1])))-top;
 const target=ctx.getImageData(left,top,w,h);
 const sw=source.canvas.width,sh=source.canvas.height,pixels=source.getImageData(0,0,sw,sh).data;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const px=left+x+.5,py=top+y+.5;let u=.5,v=.5;
   for(let it=0;it<4;it++){
     const lx=q[0][0]+v*(q[2][0]-q[0][0]),rx=q[1][0]+v*(q[3][0]-q[1][0]);
     u=(px-lx)/(rx-lx);
     const ty=q[0][1]+u*(q[1][1]-q[0][1]),by=q[2][1]+u*(q[3][1]-q[2][1]);v=(py-ty)/(by-ty);
   }
   if(u<0||u>=1||v<0||v>=1)continue;
   const si=4*(Math.floor(v*sh)*sw+Math.floor(u*sw)),ti=4*(y*w+x),a=pixels[si+3]/255;
   for(let c=0;c<3;c++)target.data[ti+c]=target.data[ti+c]*(1-a)+pixels[si+c]*a;
 }
 ctx.putImageData(target,left,top);
}
export async function paintTable(canvas,state){
 const [scene,cup,pattern]=await Promise.all([art('table.webp'),art(state.cup+'.webp'),art(state.paper+'.png'),document.fonts.load('36px Kurale'),document.fonts.load('42px MarckScript','Письмо')]);
 const ctx=canvas.getContext('2d',{willReadFrequently:true});
 ctx.drawImage(scene,0,0,canvas.width,canvas.height);
 ctx.drawImage(cup,53*1.5,411*1.5,305,352);
 const face=surface(620,520);face.drawImage(pattern,0,0,620,520);
 project(ctx,face,[[298,397],[587,398],[253,631],[550,649]]);
 const note=surface(700,500);
 lettering(note,state.letter,{x:42,y:28,w:616,h:444,size:42,color:'#422c24',align:'left',verticalAlign:'top',family:'MarckScript'});
 const upper=surface(700,250),lower=surface(700,250);
 upper.drawImage(note.canvas,0,0);lower.drawImage(note.canvas,0,-250);
 project(ctx,upper,[[675,389],[983,393],[663,534],[972,538]]);
 project(ctx,lower,[[663,534],[972,538],[617,654],[1010,662]]);
 ctx.save();ctx.scale(1.5,1.5);ctx.shadowBlur=4;ctx.shadowColor='#382d29';
 lettering(ctx,state.slogan.toLocaleUpperCase('ru'),{x:32,y:20,w:960,h:98,size:52,color:'#fff'});
 ctx.restore();
}

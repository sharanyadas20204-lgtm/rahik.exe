/* THE LOST CHRISTMAS — complete 8-chapter pixel-art adventure for Rahik.
   Built with Phaser 3; all character and environment art is drawn at runtime. */
(() => {
"use strict";
const $ = id => document.getElementById(id);
const SAVE_KEY = "the-lost-christmas-save-v2";
const W = 1800, H = 1200, TILE = 32;
const chapterData = [
 {name:"THE CHRISTMAS HEIST",place:"Snowbell Village",quest:"Find the clues to the missing Christmas Star.",desc:"The village tree has gone dark. Someone has stolen its star.",ground:0xe8f1f5,path:0xb8cbd5,accent:0xd85c79,sky:0x9ec8dc},
 {name:"SANTA'S WORST EMPLOYEE",place:"The Toy Workshop",quest:"Recover the scattered gifts and repair the wrapping machine.",desc:"A very small elf has caused a very large present-related disaster.",ground:0x8a6459,path:0xc99a72,accent:0xffc86f,sky:0x5d4354},
 {name:"THE FROZEN FOREST",place:"Whispering Woods",quest:"Follow the fox, gather the tracks and wake the lanterns.",desc:"The forest remembers every Christmas. It has forgotten this one.",ground:0xd9e7ec,path:0xa9c5cf,accent:0x8bd7dc,sky:0x799eae},
 {name:"OPERATION SNOWBALL",place:"North Pole Fair",quest:"Beat the winter arcade challenge.",desc:"The elves have built an arcade. The high score is suspiciously impossible.",ground:0xe6e8f2,path:0xb6bad0,accent:0xe58bb2,sky:0x9b9bc4},
 {name:"THE GREAT GIFT HEIST",place:"Clockwork Factory",quest:"Find the missing gears and disable the patrol system.",desc:"The presents are being redirected. Sneak through the factory.",ground:0x777b91,path:0xb6a7a5,accent:0xf0b66d,sky:0x555b76},
 {name:"THE MISSING CHRISTMAS FILE",place:"North Pole Archives",quest:"Find the lost pages and solve the archive code.",desc:"The original Christmas list has vanished from the oldest library.",ground:0x735d7d,path:0xb99ab6,accent:0xffd77d,sky:0x483b63},
 {name:"THE NORTH POLE UNDERGROUND",place:"The Ice Citadel",quest:"Face the Snow Golem and recover the star fragments.",desc:"The stolen star is powering something enormous beneath the ice.",ground:0x91b9d0,path:0xc8e6ef,accent:0x7be1ed,sky:0x557eae},
 {name:"THE FINAL CHRISTMAS",place:"The Starfall Summit",quest:"Return the star and decide how the story ends.",desc:"One last climb. One last choice. The whole sky is waiting.",ground:0x273d67,path:0x6177a1,accent:0xffd88b,sky:0x17284d}
];
const initialState = () => ({chapter:0,inventory:[],collected:[],progress:[0,0,0,0,0,0,0,0],puzzleStep:[0,0,0,0,0,0,0,0],hidden:0,hearts:5,score:0,ending:"",started:false,flags:{board:false,machine:false,lanterns:false,panel:false,archive:false,boss:false,tree:false},achievements:[],playSeconds:0});
let state = initialState(), sceneRef=null, toastTimer=null, dialogueLines=[], dialogueIndex=0, touch={x:0,y:0};
try { const saved=JSON.parse(localStorage.getItem(SAVE_KEY)); if(saved && saved.chapter>=0) state=Object.assign(initialState(),saved); } catch(e) {}
const config={type:Phaser.AUTO,parent:"game",width:960,height:600,pixelArt:true,backgroundColor:"#c9e0eb",scale:{mode:Phaser.Scale.FIT,autoCenter:Phaser.Scale.CENTER_BOTH},render:{antialias:false,roundPixels:true},physics:{default:"arcade",arcade:{debug:false}},scene:{preload(){},create(){createWorld.call(this)},update(t,dt){updateWorld.call(this,t,dt)}}};
const game=new Phaser.Game(config);

function saveGame(){try{localStorage.setItem(SAVE_KEY,JSON.stringify(state));toast("GAME SAVED ✦");}catch(e){toast("Could not save in this browser.");}}
function toast(msg){const el=$("toast");if(!el)return;el.textContent=msg;el.classList.remove("hidden");clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.add("hidden"),2100);}
function setQuest(){const d=chapterData[state.chapter];$("quest-title").textContent=d.name;$("quest-text").textContent=questLine();$("chapter-name").textContent="CHAPTER "+(state.chapter+1)+" / 8 · "+d.place.toUpperCase();}
function questLine(){
 const c=state.chapter,p=state.progress[c],s=state.puzzleStep[c];
 const lines=[
  p<3?"Search the village for 3 clues ("+p+"/3).":!state.flags.board?"Read the noticeboard by the fountain.":"The village gate is open. Find the glowing exit →",
  p<5?"Collect the scattered presents ("+p+"/5).":!state.flags.machine?"Repair the wrapping machine.":"Workshop cleared! Find the exit →",
  p<4?"Follow the fox tracks ("+p+"/4).":!state.flags.lanterns?"Wake the lanterns in the right order ("+s+"/3).":"The forest path is open →",
  p<5?"Hit the arcade targets ("+p+"/5).":"High score beaten! Find the exit →",
  p<3?"Collect factory gears ("+p+"/3).":!state.flags.panel?"Disable the patrol system.":"Factory secured. Find the exit →",
  p<4?"Recover archive pages ("+p+"/4).":!state.flags.archive?"Solve the three-rune archive code ("+s+"/3).":"The archive door is open →",
  p<3?"Find the star fragments ("+p+"/3).":!state.flags.boss?"Defeat the Snow Golem ("+s+"/3 hits).":"The star is yours. Find the exit →",
  "Reach the tree and return the Christmas Star."
 ];
 return lines[c];
}
function makeTexture(scene,key,rows,palette,scale=2){
 const g=scene.make.graphics({x:0,y:0,add:false});
 rows.forEach((row,y)=>Array.from(row).forEach((ch,x)=>{if(ch!=="."&&palette[ch]!==undefined){g.fillStyle(palette[ch],1);g.fillRect(x*scale,y*scale,scale,scale);}}));
 g.generateTexture(key,rows[0].length*scale,rows.length*scale);g.destroy();
}
function createWorld(){
 sceneRef=this;this.physics?.world?.setBounds(0,0,W,H);
 this.keys=this.input.keyboard.addKeys("W,A,S,D,E,I,J,M,P,SPACE,ESC,ENTER,UP,DOWN,LEFT,RIGHT");
 this.objects=[];this.decor=[];this.blockers=[];this.lastInteract=0;this.walkFrame=0;this.lastStep=0;this.guardTick=0;
 makeTexture(this,"rahik0",["....rrrr....","...rwwwwr...","...wwwwww...","...wweew....","....ssss....","...sbbbb....","..ssssssss..","..s.s..s.s..","..s.s..s.s..","...ss..ss...","...bb..bb...","...bb..bb..."],{r:0x472a3c,w:0xf2c9a8,e:0x30243a,s:0xf3eee7,b:0x3f5c83},2);
 makeTexture(this,"rahik1",["....rrrr....","...rwwwwr...","...wwwwww...","...wweew....","....ssss....","...sbbbb....","..ssssssss..","..s.s..s.s..","..s.s..s.s..","..ss....ss..","...bb..bb...","..bb....bb.."],{r:0x472a3c,w:0xf2c9a8,e:0x30243a,s:0xf3eee7,b:0x3f5c83},2);
 makeTexture(this,"elf",["...gggg...","..gwwwwg..","..wwwwww..","..we..ew..","...ssss...","..ssssss..",".ssssssss.",".s.s..s.s.","..ss..ss.."],{g:0x3d805e,w:0xf0c5a1,e:0x342538,s:0xd95d72},3);
 makeTexture(this,"fox",["...oooo...","..oowwoo..",".owwwwww o".replace(" ",""),"owwe..ewwo","owwwwwwwwo",".ooowwooo.","..oo..oo.."],{o:0xc77d48,w:0xffdfbd,e:0x49303a},3);
 makeTexture(this,"golem",["....cccc....","..cccccccc..",".ccwwwwwwcc.",".cwwwwwwwwc.","ccwwceecwwcc","ccwwwwwwwwcc",".ccwwwwwwcc..","..cccccccc..","...cccccc...","..cc....cc.."],{c:0x6eb3d0,w:0xd9f4f7,e:0x315b78},4);
 makeTexture(this,"robot",["...rrrr...","..rccccr..",".rcwwwwcr.",".rcweewcr.","..rrrrrr..","...bbbb...","..bb..bb..","..bb..bb.."],{r:0x9c647d,c:0x52677f,w:0xe7edf2,e:0x28354a,b:0x34394f},3);
 const fl=this.make.graphics({x:0,y:0,add:false});fl.fillStyle(0xffffff,1);fl.fillRect(0,2,5,1);fl.fillRect(2,0,1,5);fl.fillRect(1,1,3,3);fl.generateTexture("flake",5,5);fl.destroy();
 const d=chapterData[state.chapter];this.drawGround(d);
 this.player=this.physics.add.sprite(150,610,"rahik0").setDepth(700).setCollideWorldBounds(true);
 this.player.body.setSize(15,19).setOffset(4,4);this.player.setScale(1.4);
 this.cameras.main.setBounds(0,0,W,H);this.cameras.main.startFollow(this.player,true,.09,.09);this.cameras.main.setZoom(1.04);
 this.drawDecor(state.chapter);this.makeObjects(state.chapter);
 this.snow=this.add.particles(0,0,"flake",{x:{min:0,max:W},y:{min:-100,max:H},speedY:{min:18,max:65},speedX:{min:-10,max:10},quantity:2,frequency:65,lifespan:19000,alpha:{start:.85,end:.12},scale:{start:.8,end:.35}});this.snow.setDepth(1500);
 this.input.keyboard.on("keydown-E",()=>interact.call(this));this.input.keyboard.on("keydown-ENTER",()=>advanceDialogue());this.input.keyboard.on("keydown-SPACE",()=>{if(state.chapter===6)hitBoss.call(this);});
 this.input.keyboard.on("keydown-I",()=>inventoryPanel());this.input.keyboard.on("keydown-J",()=>journalPanel());this.input.keyboard.on("keydown-M",()=>mapPanel());this.input.keyboard.on("keydown-P",saveGame);this.input.keyboard.on("keydown-ESC",()=>{closePanel();if($("dialogue").classList.contains("hidden")===false)advanceDialogue();});
 $("bag-button").onclick=inventoryPanel;$("journal-button").onclick=journalPanel;$("map-button").onclick=mapPanel;$("save-button").onclick=saveGame;$("panel-close").onclick=closePanel;$("dialogue-next").onclick=advanceDialogue;
 setQuest();updateHearts();$("bag-count").textContent=state.inventory.length;
 if(!state.started){showIntro();}else if(state.chapter===7&&state.ending){showEnding(state.ending);}
}
function drawGround(d){
 const g=this.add.graphics();g.fillStyle(d.ground,1);g.fillRect(0,0,W,H);
 let seed=state.chapter*91+13;const rand=()=>{seed=(seed*9301+49297)%233280;return seed/233280;};
 for(let y=0;y<H;y+=TILE)for(let x=0;x<W;x+=TILE){let r=rand();if(r>.72){g.fillStyle(d.path,.38);g.fillRect(x+5,y+7,3,2);g.fillRect(x+20,y+22,5,2);}if(r<.08){g.fillStyle(0xffffff,.45);g.fillRect(x+12,y+13,7,2);}}
 // winding, readable paths
 g.fillStyle(d.path,.88);g.fillRoundedRect(0,520,W,180,55);g.fillRoundedRect(760,0,220,H,70);
 for(let x=0;x<W;x+=44){g.fillStyle(0xffffff,.13);g.fillRect(x,548,30,3);g.fillRect(x+18,620,20,3);}
 for(let y=0;y<H;y+=48){g.fillStyle(0xffffff,.13);g.fillRect(840,y+12,4,24);}
 g.fillStyle(d.accent,.18);g.fillCircle(900,610,190);g.fillStyle(0xffffff,.12);g.fillCircle(900,610,140);
 g.destroy();
 const title=this.add.text(900,100,d.place.toUpperCase(),{fontFamily:"monospace",fontSize:"28px",fontStyle:"bold",color:"#ffffff",stroke:"#23334c",strokeThickness:7}).setOrigin(.5).setDepth(10);
 this.tweens.add({targets:title,alpha:{from:.7,to:1},duration:1400,yoyo:true,repeat:-1});
}
function drawTree(scene,x,y,scale=1,lights=true){
 const g=scene.add.graphics().setDepth(y+4);g.fillStyle(0x69412f,1);g.fillRect(x-7*scale,y+13*scale,14*scale,23*scale);
 for(let i=0;i<4;i++){g.fillStyle([0x174d40,0x1b5b48,0x21694f,0x17483d][i],1);g.fillTriangle(x,y-55*scale+i*22*scale,x-36*scale+i*7*scale,y+20*scale+i*12*scale,x+36*scale-i*7*scale,y+20*scale+i*12*scale);}
 if(lights)for(let i=0;i<13;i++){let px=x+Math.sin(i*2.1)*24*scale,py=y-22*scale+(i%5)*14*scale;g.fillStyle([0xffd36c,0xe56c8a,0x8bd9e4][i%3],1);g.fillRect(px-2*scale,py-2*scale,5*scale,5*scale);}
 g.fillStyle(0xffe38d,1);g.fillPoints([{x:x,y:y-63*scale},{x:x-7*scale,y:y-48*scale},{x:x+7*scale,y:y-48*scale}],true);
 scene.tweens.add({targets:g,alpha:{from:.85,to:1},duration:800+Math.random()*500,yoyo:true,repeat:-1});
}
function drawDecor(c){
 for(let i=0;i<30;i++){let x=70+(i*173)%1650,y=70+(i*239)%1040;if(Math.abs(y-610)<90||Math.abs(x-870)<95)continue;drawTree(this,x,y,.7+(i%3)*.17,c!==4);}
 // lamps, fences and chapter-specific scenery
 for(let i=0;i<14;i++){let x=100+i*122;let pole=this.add.graphics().setDepth(500);pole.fillStyle(0x51465a,1).fillRect(x,470,5,75);pole.fillStyle(0xffd27b,1).fillRoundedRect(x-7,456,19,19,3);pole.fillStyle(0xfff4c8,1).fillRect(x-2,461,9,9);this.tweens.add({targets:pole,alpha:{from:.7,to:1},duration:900+i*40,yoyo:true,repeat:-1});}
 if(c===0){this.add.rectangle(900,290,260,110,0x7296aa).setStrokeStyle(8,0xf4fbff).setDepth(3);this.add.text(900,285,"FROZEN FOUNTAIN",{fontFamily:"monospace",fontSize:"14px",color:"#ffffff",stroke:"#456274",strokeThickness:4}).setOrigin(.5).setDepth(4);}
 if(c===1){this.add.rectangle(900,300,460,210,0x684957).setStrokeStyle(12,0xe9b57b).setDepth(3);this.add.text(900,270,"SANTA'S TOY WORKSHOP",{fontFamily:"monospace",fontSize:"17px",color:"#ffe7b5",stroke:"#4d3147",strokeThickness:5}).setOrigin(.5).setDepth(4);for(let i=0;i<6;i++)this.add.rectangle(720+i*72,340,45,65,0xffd58a).setStrokeStyle(5,0x51394c).setDepth(4);}
 if(c===2){for(let i=0;i<12;i++){let x=150+i*135;this.add.circle(x,310+(i%3)*90,13,0x7de0e6).setStrokeStyle(3,0xffffff).setDepth(5);}}
 if(c===3){this.add.rectangle(900,300,520,160,0x554d83).setStrokeStyle(12,0xf0b5d2).setDepth(3);this.add.text(900,285,"SNOWBALL ARCADE",{fontFamily:"monospace",fontSize:"19px",color:"#ffe3f1",stroke:"#34294c",strokeThickness:5}).setOrigin(.5).setDepth(4);}
 if(c===4){for(let i=0;i<9;i++){let x=180+i*180;this.add.rectangle(x,270,75,170,0x45485c).setStrokeStyle(7,0xa5a2b4).setDepth(3);this.add.circle(x,270,15,0xf1b66d).setDepth(4);}}
 if(c===5){for(let i=0;i<7;i++){let x=200+i*230;this.add.rectangle(x,270,100,180,0x503e67).setStrokeStyle(7,0xd5b5d7).setDepth(3);for(let j=0;j<4;j++)this.add.rectangle(x,215+j*32,65,4,0xf4dca5).setDepth(4);}}
 if(c===6){this.add.rectangle(900,290,390,210,0x83b9d0).setStrokeStyle(14,0xe4fbff).setDepth(3);this.add.text(900,275,"THE ICE CITADEL",{fontFamily:"monospace",fontSize:"18px",color:"#ffffff",stroke:"#466c8a",strokeThickness:5}).setOrigin(.5).setDepth(4);}
 if(c===7){drawTree(this,900,330,3,true);this.add.text(900,100,"STARFALL SUMMIT",{fontFamily:"monospace",fontSize:"25px",color:"#ffe4a0",stroke:"#26365c",strokeThickness:6}).setOrigin(.5).setDepth(8);}
}
function obj(id,name,x,y,kind,icon,extra={}){return Object.assign({id,name,x,y,kind,icon},extra);}
function makeObjects(c){
 const sets=[
  [obj("lily","Lily",730,610,"npc","🧝"),obj("mittens","Mittens",1050,710,"npc","🐈"),obj("clue1","Glittering Ribbon",300,310,"item","🎀"),obj("clue2","Tiny Footprints",1420,370,"item","🐾"),obj("clue3","Blue Star Dust",1450,880,"item","✨"),obj("board","Village Noticeboard",510,850,"special","📜"),obj("secret","Hidden Snowflake",1650,180,"hidden","❄️"),obj("exit","North Gate",1690,610,"exit","🚪")],
  [obj("tinker","Tinker the Elf",650,650,"npc","🧝"),...Array.from({length:5},(_,i)=>obj("gift"+i,"Lost Present "+(i+1),250+i*285,850-(i%2)*350,"item","🎁")),obj("machine","Wrapping Machine",1120,340,"special","⚙️"),obj("secret","Hidden Snowflake",1640,190,"hidden","❄️"),obj("exit","Workshop Exit",1690,610,"exit","🚪")],
  [obj("fox","The Snow Fox",740,650,"npc","🦊"),...Array.from({length:4},(_,i)=>obj("track"+i,"Fox Track "+(i+1),250+i*390,330+(i%2)*540,"item","🐾")),obj("lantern0","First Lantern",1160,330,"rune","🏮",{n:0}),obj("lantern1","Second Lantern",1350,730,"rune","🏮",{n:1}),obj("lantern2","Third Lantern",490,930,"rune","🏮",{n:2}),obj("secret","Hidden Snowflake",1640,190,"hidden","❄️"),obj("exit","Forest Exit",1690,610,"exit","🚪")],
  [obj("host","Pip the Arcade Elf",640,650,"npc","🧝"),...Array.from({length:5},(_,i)=>obj("target"+i,"Snowball Target "+(i+1),280+(i%3)*580,300+Math.floor(i/3)*600,"target","🎯")),obj("secret","Hidden Snowflake",1640,190,"hidden","❄️"),obj("exit","Fair Exit",1690,610,"exit","🚪")],
  [obj("guard","Clockwork Guard",820,610,"guard","🤖"),...Array.from({length:3},(_,i)=>obj("gear"+i,"Lost Gear "+(i+1),280+i*590,350+(i%2)*480,"item","⚙️")),obj("panel","Security Control Panel",1300,300,"special","🖥️"),obj("secret","Hidden Snowflake",1640,190,"hidden","❄️"),obj("exit","Factory Exit",1690,610,"exit","🚪")],
  [obj("archivist","Moss the Archivist",650,650,"npc","🦉"),...Array.from({length:4},(_,i)=>obj("page"+i,"Lost File Page "+(i+1),250+i*390,330+(i%2)*530,"item","📜")),obj("rune0","Moon Rune",1180,350,"rune","🌙",{n:0}),obj("rune1","Bell Rune",1430,760,"rune","🔔",{n:1}),obj("rune2","Star Rune",450,930,"rune","⭐",{n:2}),obj("secret","Hidden Snowflake",1640,190,"hidden","❄️"),obj("exit","Archive Exit",1690,610,"exit","🚪")],
  [obj("golem","The Snow Golem",1030,610,"boss","☃️"),...Array.from({length:3},(_,i)=>obj("shard"+i,"Star Fragment "+(i+1),260+i*620,350+(i%2)*530,"item","💎")),obj("secret","Hidden Snowflake",1640,190,"hidden","❄️"),obj("exit","Citadel Exit",1690,610,"exit","🚪")],
  [obj("tree","The Christmas Star",900,450,"final","⭐"),obj("secret","The Last Snowflake",1640,190,"hidden","❄️"),obj("memory","A Little Memory",320,840,"memory","💌")]
 ];
 const entries=sets[c];entries.forEach(o=>this.spawnObject(o));
}
function spawnObject(o){
 let icon;
 if(o.kind==="npc"||o.kind==="guard"||o.kind==="boss"){
  const texture=o.id==="fox"?"fox":o.kind==="boss"?"golem":o.kind==="guard"?"robot":"elf";
  icon=this.add.image(o.x,o.y,texture).setScale(o.kind==="boss"?2.25:1.8).setDepth(o.y+20);
  this.add.text(o.x,o.y-49,o.name,{fontFamily:"monospace",fontSize:"12px",fontStyle:"bold",color:"#ffffff",stroke:"#3b344d",strokeThickness:4}).setOrigin(.5).setDepth(o.y+22);
  let glow=this.add.circle(o.x,o.y+18,o.kind==="boss"?55:28,0xffffff,.08).setDepth(o.y);this.tweens.add({targets:glow,scale:{from:.8,to:1.18},alpha:{from:.05,to:.2},duration:1100,yoyo:true,repeat:-1});
  this.tweens.add({targets:icon,scale:{from:o.kind==="boss"?2.2:1.75,to:o.kind==="boss"?2.32:1.85},y:o.y-5,duration:850+(o.x%400),yoyo:true,repeat:-1,ease:"Sine.easeInOut"});
 }else{
  icon=this.add.text(o.x,o.y,o.icon,{fontFamily:"Arial",fontSize:"34px",color:"#ffffff",stroke:"#3b344d",strokeThickness:3}).setOrigin(.5).setDepth(o.y+20);
  this.tweens.add({targets:icon,y:o.y-7,duration:850+(o.x%400),yoyo:true,repeat:-1,ease:"Sine.easeInOut"});
  if(o.kind==="item"||o.kind==="hidden"||o.kind==="memory")this.tweens.add({targets:icon,angle:{from:-5,to:5},duration:700,yoyo:true,repeat:-1});
 }
 if(o.kind==="item"||o.kind==="hidden"||o.kind==="memory")this.tweens.add({targets:icon,angle:{from:-5,to:5},duration:700,yoyo:true,repeat:-1});
 o.sprite=icon;this.objects.push(o);
}
function updateWorld(t,dt){
 if(!this.player)return;
 state.playSeconds+=dt/1000;
 if(!$("dialogue").classList.contains("hidden")||!$("panel").classList.contains("hidden")||!state.started)return;
 let k=this.keys,dx=0,dy=0;
 if(k.A.isDown||k.LEFT.isDown||touch.x<0)dx=-1;if(k.D.isDown||k.RIGHT.isDown||touch.x>0)dx=1;
 if(k.W.isDown||k.UP.isDown||touch.y<0)dy=-1;if(k.S.isDown||k.DOWN.isDown||touch.y>0)dy=1;
 let len=Math.hypot(dx,dy)||1,speed=190;if(state.chapter===4)speed=160;
 let nx=this.player.x+dx/len*speed*dt/1000,ny=this.player.y+dy/len*speed*dt/1000;
 nx=Phaser.Math.Clamp(nx,25,W-25);ny=Phaser.Math.Clamp(ny,25,H-25);
 this.player.setPosition(nx,ny);this.player.setDepth(ny+20);
 if(dx||dy){if(t-this.lastStep>150){this.player.setTexture(this.player.texture.key==="rahik0"?"rahik1":"rahik0");this.lastStep=t;}this.player.setFlipX(dx<0);}
 if(state.chapter===4){this.guardTick+=dt;if(this.guardTick>1200){this.guardTick=0;let guard=this.objects.find(o=>o.id==="guard");if(guard){guard.x+=Math.sin(t/700)*75;guard.sprite.x=guard.x;if(Phaser.Math.Distance.Between(this.player.x,this.player.y,guard.x,guard.y)<48){this.player.setPosition(150,610);state.hearts=Math.max(1,state.hearts-1);updateHearts();toast("Spotted! Back to the entrance.");}}}}
 this.objects.forEach(o=>{if(o.sprite)o.sprite.setDepth(o.y+20);});
}
function interact(){
 if(!$("dialogue").classList.contains("hidden")){advanceDialogue();return;}
 if(!$("panel").classList.contains("hidden"))return;
 let near=this.objects.filter(o=>Phaser.Math.Distance.Between(this.player.x,this.player.y,o.x,o.y)<88).sort((a,b)=>Phaser.Math.Distance.Between(this.player.x,this.player.y,a.x,a.y)-Phaser.Math.Distance.Between(this.player.x,this.player.y,b.x,b.y))[0];
 if(!near){toast("Explore a little — look for the floating icons!");return;}
 handleObject.call(this,near);
}
function removeObject(o){if(o.sprite)o.sprite.destroy();this.objects=this.objects.filter(x=>x!==o);}
function addItem(name){if(!state.inventory.includes(name)){state.inventory.push(name);state.score+=25;$("bag-count").textContent=state.inventory.length;toast("✦ FOUND: "+name);}}
function collect(o){let key=state.chapter+":"+o.id;if(state.collected.includes(key))return;state.collected.push(key);state.progress[state.chapter]++;addItem(o.name);removeObject.call(this,o);setQuest();saveGame();}
function handleObject(o){
 const c=state.chapter;
 if(o.kind==="item"){collect.call(this,o);return;}
 if(o.kind==="hidden"){if(!state.collected.includes(c+":secret")){state.collected.push(c+":secret");state.hidden++;state.score+=100;addItem("Secret Snowflake "+state.hidden);removeObject.call(this,o);unlockAchievement("SNOWFLAKE HUNTER");toast("SECRET FOUND! "+state.hidden+"/8");saveGame();}return;}
 if(o.kind==="memory"){talk("A little memory",["A tiny envelope is tucked beneath the snow.","Inside is a note: “The best presents are the people who make ordinary days feel like Christmas.”","You tuck it safely into your bag."]);addItem("A Little Memory");removeObject.call(this,o);return;}
 if(o.kind==="exit"){if(canLeave(c)){if(c<7){state.chapter++;state.hearts=Math.min(5,state.hearts+1);state.playerX=150;saveGame();this.scene.restart();}else finalChoice.call(this);}else talk("A frosty gate",["Not yet! There is still something to finish here.",questLine()]);return;}
 if(o.kind==="npc"){
  const lines={
   lily:["Oh! You're here! The Christmas Star has vanished from the village tree.","I saw glitter near the fountain, tiny footprints by the gate, and a ribbon caught on a branch.","Please find all three clues. I think they belong to the same visitor."],
   mittens:["Mrrp. I was guarding the fountain. I saw a blue flash under the ice.","The clues are scattered all around the village. Don't forget the noticeboard!"],
   tinker:["WELCOME TO MY WORKSHOP. Please ignore the wrapping-paper avalanche.","Five presents have rolled away. Bring them back and I can repair the machine."],
   fox:["The fox watches you with bright, clever eyes.","It trots in a circle, leaving glowing tracks. Follow all four.","For the lantern puzzle: first the high lantern on the right, then the low lantern on the left, then the low lantern on the right."],
   host:["Welcome to the North Pole Fair!","Five targets. Five snowballs. No pressure. Interact with each target to score a hit."],
   guard:["BEEP. UNAUTHORISED VISITOR.","The guard's red eye scans the factory. Move carefully and keep your distance."],
   archivist:["Shhh! The archive is sleeping.","Four pages have gone missing. Return them, then enter the rune sequence: star, moon, bell.","The star rune is low on the left. The moon rune is high on the right. The bell rune is low on the right."],
   golem:["The Snow Golem rumbles awake. The stolen star glows inside its chest.","Press SPACE or interact three times to launch snowballs. Watch for its little wind-up!"]
  };
  talk(o.name,lines[o.id]||["Happy Christmas, traveller!"]);return;
 }
 if(o.kind==="special"){
  if(o.id==="board"){state.flags.board=true;talk("Village Noticeboard",["MISSING: one Christmas Star. LAST SEEN: the village tree.","Witnesses report glitter, tiny tracks and a ribbon. Someone left a clue for you.","The north gate has unlocked. Follow the snowy path!"]);setQuest();saveGame();return;}
  if(o.id==="machine"){if(state.progress[1]<5){talk("Wrapping Machine",["The machine is jammed with ribbon and empty boxes.","Find all five runaway presents first."]);}else{state.flags.machine=true;talk("Wrapping Machine",["CLUNK. WHIRRR. TADA! The machine springs to life.","A little compartment opens. Inside is a silver forest key.","The forest gate is ready."]);addItem("Silver Forest Key");setQuest();saveGame();}return;}
  if(o.id==="panel"){if(state.progress[4]<3){talk("Security Panel",["GEAR ERROR. The patrol system needs three replacement gears."]);}else{state.flags.panel=true;talk("Security Panel",["You slot the gears into place and flip the big red switch.","The factory lights turn green. The exit is unlocked!"]);setQuest();saveGame();}return;}
 }
 if(o.kind==="rune"){
  const expected=c===2?[0,2,1]:[2,0,1],step=state.puzzleStep[c];
  if(o.n===expected[step]){state.puzzleStep[c]++;toast("✨ The rune glows! "+state.puzzleStep[c]+"/3");}
  else{state.puzzleStep[c]=0;toast("The runes reset. Watch the order carefully!");}
  if(state.puzzleStep[c]===3){if(c===2)state.flags.lanterns=true;else state.flags.archive=true;unlockAchievement(c===2?"LIGHT KEEPER":"THE LOST LIBRARIAN");talk("A hidden mechanism",["A warm light ripples through the room.","The ancient lock clicks open. The way forward is clear!"]);setQuest();saveGame();}
  else{talk(o.name,["A little symbol glows beneath your hand.","Sequence progress: "+state.puzzleStep[c]+"/3."]);}return;
 }
 if(o.kind==="target"){if(!state.collected.includes(c+":"+o.id)){state.collected.push(c+":"+o.id);state.progress[c]++;state.score+=50;removeObject.call(this,o);setQuest();toast("BULLSEYE! "+state.progress[c]+"/5");if(state.progress[c]===5)unlockAchievement("ARCADE CHAMPION");saveGame();}return;}
 if(o.kind==="boss"){hitBoss.call(this);return;}
 if(o.kind==="final"){finalChoice.call(this);return;}
}
function hitBoss(){
 if(state.chapter!==6||state.flags.boss)return;
 state.puzzleStep[6]++;state.score+=75;this.cameras.main.shake(160,.006);this.tweens.add({targets:this.objects.find(o=>o.id==="golem")?.sprite,angle:{from:-7,to:7},duration:90,yoyo:true,repeat:3});
 toast("SNOWBALL HIT! "+state.puzzleStep[6]+"/3");
 if(state.puzzleStep[6]>=3){state.flags.boss=true;unlockAchievement("GOLEM TAMER");talk("The Snow Golem",["The golem freezes, then gently crumbles into sparkling snow.","The Christmas Star fragments tumble out of its chest.","You did it. Gather the three fragments and bring the star home."]);setQuest();saveGame();}
}
function canLeave(c){return [state.progress[0]>=3&&state.flags.board,state.progress[1]>=5&&state.flags.machine,state.progress[2]>=4&&state.flags.lanterns,state.progress[3]>=5,state.progress[4]>=3&&state.flags.panel,state.progress[5]>=4&&state.flags.archive,state.progress[6]>=3&&state.flags.boss,c===7][c];}
function talk(name,lines){dialogueLines=lines;dialogueIndex=0;$("speaker").textContent=name;$("dialogue-text").textContent=lines[0];$("dialogue").classList.remove("hidden");}
function advanceDialogue(){if($("dialogue").classList.contains("hidden"))return;dialogueIndex++;if(dialogueIndex>=dialogueLines.length){$("dialogue").classList.add("hidden");}else{$("dialogue-text").textContent=dialogueLines[dialogueIndex];}}
function unlockAchievement(name){if(!state.achievements.includes(name)){state.achievements.push(name);toast("ACHIEVEMENT UNLOCKED · "+name);saveGame();}}
function updateHearts(){$("hearts").textContent="♥ ".repeat(state.hearts)+"♡ ".repeat(5-state.hearts);}
function inventoryPanel(){showPanel("YOUR BACKPACK",state.inventory.length?'<p>Everything Rahik has found on his adventure:</p><ul>'+state.inventory.map(x=>"<li>✦ "+escapeHTML(x)+"</li>").join("")+"</ul>":'<p>Your backpack is empty. Go exploring!</p>');}
function journalPanel(){showPanel("QUEST JOURNAL",'<h3>'+chapterData[state.chapter].name+'</h3><p>'+chapterData[state.chapter].desc+'</p><p><b>Current quest:</b> '+escapeHTML(questLine())+'</p><p><b>Chapters completed:</b> '+state.chapter+'/8</p><p><b>Score:</b> '+state.score+'</p><p><b>Secret snowflakes:</b> '+state.hidden+'/8</p><h3>Achievements</h3><p>'+(state.achievements.length?state.achievements.map(escapeHTML).join(" · "):"None yet — go make some memories!")+'</p>');}
function mapPanel(){showPanel("THE NORTH POLE MAP",'<p>✦ Snowbell Village → Toy Workshop → Whispering Woods → North Pole Fair → Clockwork Factory → North Pole Archives → Ice Citadel → Starfall Summit</p><p>You are in <b>'+chapterData[state.chapter].place+'</b>.</p><p>Find the floating icons, speak to characters and finish the current quest to unlock the glowing gate.</p>');}
function showPanel(title,html){$("panel-title").textContent=title;$("panel-content").innerHTML=html;$("panel").classList.remove("hidden");}
function closePanel(){$("panel").classList.add("hidden");}
function escapeHTML(s){return String(s).replace(/[&<>"']/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));}
function showIntro(){
 $("intro").classList.remove("hidden");
 $("start-game").onclick=()=>{$("intro").classList.add("hidden");state.started=true;saveGame();talk("A letter from Santa",["RAHIK! The Christmas Star has disappeared from the North Pole.","Without it, the village lights will go out and Christmas morning won't come.","Eight places. Eight quests. One very brave adventurer.","Ready? Let's bring Christmas back."]);};
}
function finalChoice(){
 if(state.ending){showEnding(state.ending);return;}
 showPanel("THE LAST WISH",'<p>The Christmas Star is whole again. The world is waiting for you to place it back.</p><p>What kind of Christmas will you make?</p><div class="choice-list"><button data-ending="heart">💗 A Christmas full of kindness</button><button data-ending="mischief">🎁 A Christmas full of surprises</button><button data-ending="wonder">⭐ A Christmas full of wonder</button></div>');
 document.querySelectorAll("[data-ending]").forEach(b=>b.onclick=()=>{state.ending=b.dataset.ending;state.flags.tree=true;if(state.hidden===8){state.ending="secret";unlockAchievement("THE SECRET CHRISTMAS");}else unlockAchievement("CHRISTMAS SAVIOUR");saveGame();closePanel();showEnding(state.ending);});
}
function showEnding(ending){
 const copy={
 heart:["THE KINDNESS ENDING","Rahik places the star in the tree. Every window glows, every bell rings, and the whole village gathers to share what they have.","The best magic was never in the star. It was in every little good thing you did along the way."],
 mischief:["THE SURPRISE ENDING","The star bursts into a thousand tiny presents. They land on rooftops, in stockings, and right on Santa's head.","Nobody knows who wrapped the entire North Pole in rainbow paper. Rahik is not telling."],
 wonder:["THE WONDER ENDING","The star rises above the village and paints the snow with galaxies. The northern lights dance in colours nobody has ever seen.","Some adventures end. The magic they leave behind doesn't."],
 secret:["THE SECRET CHRISTMAS","You found all eight hidden snowflakes. The star opens like a tiny door, revealing a secret room full of handwritten notes from every character.","A final note reads: “Rahik, you made this Christmas unforgettable. Some people are the plot twist that makes the whole story better.”"]
 }[ending]||["CHRISTMAS SAVIOUR","The North Pole shines again.","Merry Christmas, Rahik!"];
 $("ending-title").textContent=copy[0];$("ending-text").textContent=copy[1];$("ending-extra").textContent=copy[2];$("ending-stats").textContent="SCORE "+state.score+" · "+state.hidden+"/8 SECRETS · "+state.achievements.length+" ACHIEVEMENTS";$("ending").classList.remove("hidden");
 $("restart-game").onclick=()=>{if(confirm("Start a new Christmas adventure? Your current save will be replaced.")){localStorage.removeItem(SAVE_KEY);state=initialState();$("ending").classList.add("hidden");game.scene.scenes[0].scene.restart();}};
}
function touchBind(id,x,y){const b=$(id);if(!b)return;b.addEventListener("pointerdown",e=>{e.preventDefault();touch.x=x;touch.y=y;b.setPointerCapture(e.pointerId);});["pointerup","pointercancel","lostpointercapture"].forEach(ev=>b.addEventListener(ev,()=>{if(touch.x===x&&touch.y===y){touch.x=0;touch.y=0;}}));}
touchBind("up",0,-1);touchBind("down",0,1);touchBind("left",-1,0);touchBind("right",1,0);
$("action-button").onclick=()=>{if(sceneRef)interact.call(sceneRef);};
$("throw-button").onclick=()=>{if(sceneRef&&state.chapter===6)hitBoss.call(sceneRef);};
$("new-game").onclick=()=>{if(confirm("Erase your save and begin again?")){localStorage.removeItem(SAVE_KEY);state=initialState();location.reload();}};
})();

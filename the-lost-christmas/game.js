/* THE LOST CHRISTMAS — Phaser 3
   Original pixel-art scene drawn at runtime. No placeholder image or external art pack. */
const TILE=32, WORLD_W=64*TILE, WORLD_H=42*TILE;
const SAVE_KEY="the-lost-christmas-save-v1";
const $=id=>document.getElementById(id);
const state={chapter:1,area:"village",inventory:[],flags:{metLily:false,metMittens:false,shard:false,note:false,key:false,workshop:false,woods:false,fragment:false},quest:"Find Lily near the village fountain.",dialogueOpen:false,panelOpen:false};
const config={type:Phaser.AUTO,parent:"game",width:960,height:600,pixelArt:true,backgroundColor:"#dfe9ed",physics:{default:"arcade",arcade:{debug:false}},scale:{mode:Phaser.Scale.FIT,autoCenter:Phaser.Scale.CENTER_BOTH},scene:[VillageScene]};
let game;

function VillageScene(){Phaser.Scene.call(this,{key:"VillageScene"});}
VillageScene.prototype=Object.create(Phaser.Scene.prototype);VillageScene.prototype.constructor=VillageScene;
VillageScene.prototype.init=function(data){if(data&&data.area)state.area=data.area};
VillageScene.prototype.create=function(){
 const s=this;this.cursors=this.input.keyboard.createCursorKeys();this.keys=this.input.keyboard.addKeys("W,A,S,D,E,I,J,M,ESC");
 this.physics.world.setBounds(0,0,WORLD_W,WORLD_H);
 this.makeTextures();this.drawArea();const spawn=state.area==="workshop"?{x:960,y:1000}:state.area==="woods"?{x:960,y:1080}:{x:960,y:820};this.player=this.physics.add.sprite(spawn.x,spawn.y,"hero").setDepth(spawn.y+1).setCollideWorldBounds(true).setScale(1.5);
 this.player.body.setSize(12,12).setOffset(2,18);this.cameras.main.setBounds(0,0,WORLD_W,WORLD_H).startFollow(this.player,true,.08,.08);
 this.interactables=[];this.makeNPCs();this.makeObjects();this.snow=this.add.particles(0,0,"flake",{x:{min:0,max:WORLD_W},y:{min:0,max:WORLD_H},speedY:{min:12,max:34},speedX:{min:-5,max:5},quantity:1,frequency:90, lifespan:30000,alpha:{start:.75,end:.15},scale:{start:.7,end:.4}}).setDepth(40);
 this.physics.add.collider(this.player,this.obstacles);
 this.input.keyboard.on("keydown-E",()=>this.interact());this.input.keyboard.on("keydown-ENTER",()=>this.advanceDialogue());
 this.input.keyboard.on("keydown-I",()=>showPanel("INVENTORY",state.inventory.length?'<ul>'+state.inventory.map(x=>'<li>'+x+'</li>').join("")+'</ul>':'<p>Your bag is empty. Look around the village.</p>'));
 this.input.keyboard.on("keydown-J",()=>showPanel("QUEST JOURNAL",'<p><b>Main quest:</b> The Christmas Star has disappeared.</p><p><b>Current objective:</b> '+state.quest+'</p><p><b>Clues found:</b> '+state.inventory.length+'</p>'));
 this.input.keyboard.on("keydown-M",()=>showPanel("VILLAGE MAP",'<p>✦ Village Square · Bakery · Toy Shop · Frozen Fountain · Post Office · Santa’s Workshop · Whispering Woods</p><p>Look for doorways and paths. The map opens as you discover places.</p>'));
 this.input.keyboard.on("keydown-ESC",()=>{hidePanel();if(state.dialogueOpen)this.advanceDialogue()});
 $("bag-button").onclick=()=>showPanel("INVENTORY",state.inventory.length?'<ul>'+state.inventory.map(x=>'<li>'+x+'</li>').join("")+'</ul>':'<p>Your bag is empty.</p>');
 $("panel-close").onclick=hidePanel;
 updateHUD();loadGame();
};
VillageScene.prototype.makeTextures=function(){
 const g=this.make.graphics({x:0,y:0,add:false});
 // 16-bit pixel sprite drawn from chunky pixels
 const heroRows=["....pppp....","...pwwwwp...","...pwwwwp...","....ssss....","...sksks....","...ssssss...","..rrrrrrrr..","..r.r..r.r..","..r.r..r.r..","...rr..rr...","...bb..bb...","...bb..bb..."];
 const palette={p:0x4a2c3c,w:0xf1c8a6,s:0xf4e9e8,k:0x30233a,r:0xb84664,b:0x44354c};
 heroRows.forEach((row,y)=>[...row].forEach((ch,x)=>{if(ch!=="."){g.fillStyle(palette[ch],1);g.fillRect(x*2,y*2,2,2)}}));g.generateTexture("hero",24,24);g.clear();
 g.fillStyle(0xffffff,1);g.fillRect(0,0,3,3);g.generateTexture("flake",3,3);g.destroy();
};
VillageScene.prototype.drawArea=function(){
 this.obstacles=this.physics.add.staticGroup();
 if(state.area==="workshop"){this.drawWorkshop();return}
 if(state.area==="woods"){this.drawWoods();return}
 const ground=this.add.graphics();ground.fillStyle(0xe5edf0,1);ground.fillRect(0,0,WORLD_W,WORLD_H);
 // snowy grass texture, tiny blue shadow flecks
 for(let y=0;y<WORLD_H;y+=32)for(let x=0;x<WORLD_W;x+=32){if(((x/32*7+y/32*13)%9)===0){ground.fillStyle(0xd2e0e7,.8);ground.fillRect(x+5,y+8,3,2);ground.fillRect(x+22,y+23,4,2)}}
 // cobblestone plaza paths
 ground.fillStyle(0xaebfcb,1);ground.fillRect(700,520,560,760);ground.fillRect(400,760,1160,240);ground.fillStyle(0xc8d5dc,1);
 for(let y=540;y<1270;y+=36)for(let x=710;x<1250;x+=42){ground.fillRect(x+3,y+3,34,28);ground.fillStyle(0xdce5e9,1);ground.fillRect(x+6,y+5,28,2);ground.fillStyle(0xc8d5dc,1)}
 this.add.text(900,470,"VILLAGE SQUARE",{fontFamily:"Nunito",fontSize:"16px",color:"#607384",fontStyle:"bold"}).setDepth(2);
 this.drawHouse(120,210,330,250,0x526079,0x987681,"THE BAKERY");this.drawHouse(1500,180,340,270,0x46536d,0x9b7781,"TOY SHOP");this.drawHouse(120,1000,310,220,0x4c536c,0x987b80,"POST OFFICE");
 this.drawHouse(1540,960,330,250,0x564b69,0x8b687b,"SANTA'S WORKSHOP");
 for(const [x,y,sc] of [[550,280,1.6],[1400,300,1.5],[1840,770,1.5],[510,1180,1.3],[1370,1200,1.2],[320,760,1.3],[1780,500,1.1]])this.drawTree(x,y,sc);
 this.drawTree(980,440,2.5);
 this.drawFountain(980,900);
 for(const [x,y] of [[620,650],[1370,650],[640,1120],[1450,1100],[1070,500]])this.drawLamp(x,y);
 this.drawBoard(570,1030);
 // snowbanks / fences to frame village lanes
 this.add.rectangle(970,120,1900,22,0xf8fbfc).setDepth(3);
 for(let x=80;x<1900;x+=120){this.add.rectangle(x,125,90,8,0xffffff).setDepth(3)}
};
VillageScene.prototype.drawWorkshop=function(){
 const g=this.add.graphics().setDepth(1);g.fillStyle(0x765b55,1).fillRect(0,0,WORLD_W,WORLD_H);
 for(let y=0;y<WORLD_H;y+=64)for(let x=0;x<WORLD_W;x+=64){g.lineStyle(2,0x9a786b,.7).strokeRect(x+2,y+2,60,60)}
 g.fillStyle(0xb78b70,1).fillRoundedRect(240,180,1440,900,24);g.fillStyle(0x5a3c45,1).fillRect(360,310,1200,650);
 this.add.text(960,240,"SANTA’S WORKSHOP",{fontFamily:"Nunito",fontSize:"34px",fontStyle:"900",color:"#ffe2a2",stroke:"#593b4b",strokeThickness:7}).setOrigin(.5).setDepth(5);
 for(let x=470;x<1500;x+=190){const w=this.add.graphics().setDepth(4);w.fillStyle(0x624354,1).fillRect(x,390,120,115);w.fillStyle(0xffd27b,1).fillRect(x+8,398,104,98);w.fillStyle(0x4f3748,1).fillRect(x+56,398,5,98)}
 const table=this.add.graphics().setDepth(8);table.fillStyle(0x62404a,1).fillRoundedRect(690,700,550,120,14);table.fillStyle(0xf0c77b,1).fillRect(730,690,470,12);
 this.add.text(965,765,"WRAPPING TABLE",{fontFamily:"Nunito",fontSize:"20px",fontStyle:"bold",color:"#fff0ce"}).setOrigin(.5).setDepth(9);
 this.add.text(960,1130,"EXIT TO VILLAGE",{fontFamily:"Nunito",fontSize:"14px",fontStyle:"bold",color:"#fff",stroke:"#47334b",strokeThickness:4}).setOrigin(.5).setDepth(10);
};
VillageScene.prototype.drawWoods=function(){
 const g=this.add.graphics().setDepth(1);g.fillStyle(0xcbdbe4,1).fillRect(0,0,WORLD_W,WORLD_H);
 for(let y=0;y<WORLD_H;y+=32)for(let x=0;x<WORLD_W;x+=32){if((x/32+y/32)%4===0){g.fillStyle(0xeaf1f3,1).fillRect(x+7,y+9,3,2)}}
 g.fillStyle(0xaebfca,1).fillRoundedRect(770,0,380,WORLD_H,100);
 for(let x=100;x<WORLD_W;x+=180){this.drawTree(x,100,1.8);this.drawTree(x,1180,1.8)}
 for(let x=160;x<WORLD_W;x+=250){this.drawTree(x,560,1.45);this.drawTree(x+90,850,1.3)}
 this.add.text(960,100,"WHISPERING WOODS",{fontFamily:"Nunito",fontSize:"30px",fontStyle:"900",color:"#fff",stroke:"#526779",strokeThickness:6}).setOrigin(.5).setDepth(20);
 this.add.text(960,1110,"PATH BACK TO VILLAGE",{fontFamily:"Nunito",fontSize:"14px",fontStyle:"bold",color:"#fff",stroke:"#526779",strokeThickness:4}).setOrigin(.5).setDepth(20);
};
VillageScene.prototype.drawHouse=function(x,y,w,h,roof,wall,name){
 const g=this.add.graphics().setDepth(4);g.fillStyle(wall,1).fillRect(x,y,w,h);g.fillStyle(roof,1);g.fillTriangle(x-28,y+24,x+w/2,y-115,x+w+28,y+24);g.fillStyle(0xeaf1f2,1).fillTriangle(x-30,y+24,x+w/2,y-115,x+w+30,y+24);g.fillStyle(roof,1).fillTriangle(x-14,y+31,x+w/2,y-92,x+w+14,y+31);
 for(const wx of [x+45,x+w-90]){g.fillStyle(0x513b4a,1).fillRect(wx,y+68,52,68);g.fillStyle(0xffd27b,1).fillRect(wx+6,y+74,40,56);g.lineStyle(5,0x624354,1).strokeRect(wx,y+68,52,68);g.lineStyle(3,0x624354,1).lineBetween(wx+26,y+72,wx+26,y+132).lineBetween(wx+4,y+101,wx+48,y+101)}
 g.fillStyle(0x684354,1).fillRect(x+w/2-32,y+h-90,64,90);g.fillStyle(0x9e6c61,1).fillRect(x+w/2-23,y+h-82,46,80);g.fillStyle(0xffd27b,1).fillCircle(x+w/2+15,y+h-48,4);
 this.add.text(x+w/2,y+h+20,name,{fontFamily:"Nunito",fontSize:"15px",fontStyle:"900",color:"#fff3d5",stroke:"#46344c",strokeThickness:4}).setOrigin(.5).setDepth(5);
 // festive roof garland
 for(let i=0;i<Math.floor(w/28);i++){let px=x+15+i*28;g.fillStyle(i%2?0xe34e67:0xffd46e,1).fillCircle(px,y+28+Math.sin(i*.8)*4,4)}
 this.obstacles.create(x+w/2,y+h/2).setVisible(false).body.setSize(w-25,h-25);
};
VillageScene.prototype.drawTree=function(x,y,sc=1){
 const g=this.add.graphics().setDepth(7);g.fillStyle(0x65412e,1).fillRect(x-7*sc,y+18*sc,14*sc,26*sc);
 for(let i=0;i<3;i++){g.fillStyle([0x164b40,0x1d5d4d,0x15463d][i],1);g.fillTriangle(x,y-54*sc+i*25*sc,x-38*sc+i*8*sc,y+22*sc+i*17*sc,x+38*sc-i*8*sc,y+22*sc+i*17*sc)}
 for(let i=0;i<12;i++){let px=x+Math.sin(i*2.1)*24*sc,py=y-23*sc+(i%5)*15*sc;g.fillStyle([0xffd56e,0xd64f6a,0x8bd0d8][i%3],1).fillRect(px-3*sc,py-3*sc,7*sc,7*sc)}
 g.fillStyle(0xffe28b,1).fillPoints([{x:x,y:y-60*sc},{x:x-7*sc,y:y-45*sc},{x:x+7*sc,y:y-45*sc}],true);
 this.obstacles.create(x,y+18*sc).setVisible(false).body.setSize(48*sc,38*sc);
};
VillageScene.prototype.drawFountain=function(x,y){
 const g=this.add.graphics().setDepth(8);g.fillStyle(0x6e8799,1).fillEllipse(x,y+15,190,122);g.fillStyle(0x8bd1e1,1).fillEllipse(x,y,166,102);g.fillStyle(0xdffaff,1).fillEllipse(x,y-5,125,68);g.fillStyle(0x84b8c8,1).fillRect(x-24,y-83,48,82);g.fillStyle(0xf3ffff,1).fillRect(x-38,y-90,76,12);g.fillStyle(0x8dbdca,1).fillRect(x-15,y-126,30,40);g.fillStyle(0xf4ffff,1).fillRect(x-27,y-132,54,10);g.fillStyle(0xc7f3f7,1).fillRect(x-4,y-158,8,28);
 g.lineStyle(5,0xd5f5f7,1).strokeEllipse(x,y+1,130,70);
 this.obstacles.create(x,y+35).setVisible(false).body.setSize(180,100);
 this.add.text(x,y+105,"FROZEN FOUNTAIN",{fontFamily:"Nunito",fontSize:"12px",fontStyle:"bold",color:"#f7fbff",stroke:"#526779",strokeThickness:3}).setOrigin(.5).setDepth(9);
};
VillageScene.prototype.drawLamp=function(x,y){const g=this.add.graphics().setDepth(9);g.fillStyle(0x4b4557,1).fillRect(x-3,y,6,60);g.fillStyle(0xffd276,1).fillRoundedRect(x-11,y-18,22,22,4);g.fillStyle(0xfff4c6,1).fillRect(x-6,y-13,12,12);g.fillStyle(0x514052,1).fillRect(x-13,y-22,26,5)};
VillageScene.prototype.drawBoard=function(x,y){const g=this.add.graphics().setDepth(10);g.fillStyle(0x79533e,1).fillRect(x-26,y-35,52,70);g.fillStyle(0xe3cfab,1).fillRect(x-20,y-29,40,48);g.fillStyle(0x9c4b5c,1).fillRect(x-3,y-20,6,24);g.fillCircle(x,y+12,4);this.add.text(x,y+47,"NOTICEBOARD",{fontFamily:"Nunito",fontSize:"11px",fontStyle:"bold",color:"#fff0d1",stroke:"#543c4a",strokeThickness:3}).setOrigin(.5).setDepth(11);};
VillageScene.prototype.makeNPCs=function(){
 if(state.area==="workshop"){this.makeNPC("Tinker",960,600,0x4b9a7c,0x563347);return}
 if(state.area==="woods"){this.makeNPC("Snow Fox",960,760,0xc9a77b,0x8c6d58);return}
 const data=[["Lily",790,770,0xb84e6a,0x4a2e40],["Pip the Elf",1390,890,0x4b9a7c,0x563347],["Mittens",620,930,0xe9ddc9,0x978b9a],["Mr. Noel",1280,740,0x7d6aa0,0xe8e3dd]];
 data.forEach(([name,x,y,coat,hair])=>this.makeNPC(name,x,y,coat,hair));
};
VillageScene.prototype.makeNPC=function(name,x,y,coat,hair){let npc=this.add.container(x,y);let body=this.add.graphics();body.fillStyle(hair,1).fillRoundedRect(-13,-28,26,24,5);body.fillStyle(0xf0c8a9,1).fillRect(-10,-21,20,15);body.fillStyle(0x2d2436,1).fillRect(-6,-17,3,3).fillRect(4,-17,3,3);body.fillStyle(coat,1).fillRoundedRect(-14,-7,28,26,4);body.fillStyle(0xf5e9e8,1).fillRect(-16,-10,32,5);body.fillStyle(0x514052,1).fillRect(-10,18,7,9).fillRect(3,18,7,9);npc.add(body);npc.setDepth(y+2);this.add.text(x,y-48,name,{fontFamily:"Nunito",fontSize:"14px",fontStyle:"bold",color:"#fff",stroke:"#49334c",strokeThickness:4}).setOrigin(.5).setDepth(y+3);this.interactables.push({name,x,y,id:name.toLowerCase().replaceAll(" ","-"),kind:"npc"});
};
VillageScene.prototype.makeObjects=function(){
 if(state.area==="workshop"){this.interactables.push({name:"Unmarked Parcel",x:1370,y:700,id:"parcel",kind:"object"},{name:"Village Exit",x:960,y:1130,id:"village-exit",kind:"door"});return}
 if(state.area==="woods"){this.interactables.push({name:"Glittering Tracks",x:960,y:500,id:"tracks",kind:"object"},{name:"Snow Fox",x:960,y:760,id:"snow-fox",kind:"npc"},{name:"Village Path",x:960,y:1110,id:"woods-exit",kind:"door"});return}
 this.interactables.push({name:"Frozen Fountain",x:980,y:900,id:"fountain",kind:"object"},{name:"Christmas Tree",x:980,y:470,id:"tree",kind:"object"},{name:"Noticeboard",x:570,y:1030,id:"board",kind:"object"},{name:"Suspicious Present",x:1110,y:760,id:"present",kind:"object"},{name:"Workshop Door",x:1700,y:1130,id:"workshop-door",kind:"door"},{name:"North Gate",x:980,y:170,id:"north-gate",kind:"door"});
};
VillageScene.prototype.update=function(t,dt){
 if(state.dialogueOpen||state.panelOpen)return;
 const k=this.keys,c=this.cursors;let vx=0,vy=0;if(k.A.isDown||c.left.isDown)vx=-1;if(k.D.isDown||c.right.isDown)vx=1;if(k.W.isDown||c.up.isDown)vy=-1;if(k.S.isDown||c.down.isDown)vy=1;
 const mag=Math.hypot(vx,vy)||1;this.player.setVelocity(vx/mag*175,vy/mag*175);
 if(vx||vy){this.player.setFlipX(vx<0);}else this.player.setVelocity(0,0);
 // Sort the hero by their feet position so NPCs never cover the player incorrectly.
 this.player.setDepth(this.player.y+1);
};
VillageScene.prototype.interact=function(){
 if(state.dialogueOpen){this.advanceDialogue();return}
 const p=this.player;let o=this.interactables.filter(x=>Phaser.Math.Distance.Between(p.x,p.y,x.x,x.y)<94).sort((a,b)=>Phaser.Math.Distance.Between(p.x,p.y,a.x,a.y)-Phaser.Math.Distance.Between(p.x,p.y,b.x,b.y))[0];
 if(!o){toast("Nothing close enough to inspect.");return}
 switch(o.id){
 case "lily":this.talk("Lily",state.flags.metLily?["The Star is still missing. Mittens was near the fountain all night.","Please look beneath the ice, then read the noticeboard."]:["Oh! You made it! The Christmas Star has vanished from the village tree.","The clock stopped at midnight. Nobody saw who took it.","Could you investigate the fountain? Mittens the cat was sitting there all night."]);state.flags.metLily=true;setQuest("Ask Mittens about the frozen fountain.");break;
 case "mittens":this.talk("Mittens",["Mrrp. Something blue is trapped beneath the fountain ice.","I saw tiny footprints leading toward the workshop, too."]);if(!state.flags.shard){state.flags.shard=true;addItem("Blue Star Shard");setQuest("Inspect the frozen fountain.");}state.flags.metMittens=true;break;
 case "pip-the-elf":this.talk("Pip the Elf",["I was on wrapping duty. I definitely did NOT eat the evidence.","Okay, I ate one cookie. But I saw glitter near the north gate!"]);break;
 case "mr.-noel":this.talk("Mr. Noel",["The workshop key went missing this morning.","Read the noticeboard. The tiny print matters."]);break;
 case "fountain":this.talk("Frozen Fountain",state.flags.shard?["The blue shard slots into a tiny hollow beneath the ice.","A hidden compartment clicks open. Inside is a folded note."]:["The ice is too thick to reach through.","Something blue glimmers beneath the surface. Maybe Mittens knows more."]);if(state.flags.shard&&!state.flags.note){state.flags.note=true;addItem("Folded Workshop Note");setQuest("Read the noticeboard and find the workshop key.");}break;
 case "tree":this.talk("Christmas Tree",["The tree is dressed in beautiful ornaments, but its golden star is gone.","At the top is an empty star-shaped socket."]);break;
 case "board":this.talk("Noticeboard",["LOST: workshop key. Last seen near the post office.","P.S. Follow the golden flecks beyond the north gate."]);if(!state.inventory.includes("Workshop Notice"))addItem("Workshop Notice");setQuest("Find the brass key hidden in the suspicious present.");break;
 case "present":this.talk("Suspicious Present",["The tag reads: “For the one who looks beneath the ribbon.”","A tiny brass key is tucked under the bow."]);if(!state.flags.key){state.flags.key=true;addItem("Brass Workshop Key");}setQuest("Unlock the workshop on the east side of the village.");break;
 case "workshop-door":if(state.flags.key){this.enterWorkshop()}else this.talk("Locked Door",["The workshop is locked tight.","A brass keyhole glints beneath the handle."]);break;
 case "north-gate":if(state.flags.workshop){this.enterWoods()}else this.talk("North Gate",["The gate is sealed with a frosty lock.","Tinker in the workshop might know how to open it."]);break;
 case "tinker":this.talk("Tinker",["You found the key! Welcome to Santa’s workshop.","The Star disappeared just before the midnight delivery.","The north gate leads to the Whispering Woods. Take this little compass."]);if(!state.flags.workshop){state.flags.workshop=true;addItem("Tiny Compass")}setQuest("Explore the Whispering Woods through the north gate.");break;
 case "parcel":this.talk("Unmarked Parcel",["Inside is a little compass and a golden star fragment.","The compass needle points deeper into the woods."]);if(!state.flags.fragment){state.flags.fragment=true;addItem("Golden Star Fragment")}break;
 case "tracks":this.talk("Glittering Tracks",["Tiny sparkling footprints weave between the trees.","A golden fleck is caught in the snow."]);if(!state.inventory.includes("Golden Fleck"))addItem("Golden Fleck");break;
 case "snow-fox":this.talk("Snow Fox",["The fox tilts its head. A warm golden glow shines beneath its paws.","It drops a star fragment, then darts between the trees."]);if(!state.flags.fragment){state.flags.fragment=true;addItem("Star Fragment")}setQuest("Return to the village with the star fragment.");break;
 case "village-exit":case "woods-exit":this.scene.restart({area:"village"});break;
 }
};
VillageScene.prototype.talk=function(name,lines){this.dialogueLines=lines;this.dialogueIndex=0;$("speaker").textContent=name;$("dialogue-text").textContent=lines[0];$("dialogue").classList.remove("hidden");state.dialogueOpen=true};
VillageScene.prototype.advanceDialogue=function(){if(!state.dialogueOpen)return;this.dialogueIndex++;if(this.dialogueIndex>=this.dialogueLines.length){state.dialogueOpen=false;$("dialogue").classList.add("hidden")}else $("dialogue-text").textContent=this.dialogueLines[this.dialogueIndex]};
VillageScene.prototype.enterWorkshop=function(){state.flags.workshop=true;setQuest("Speak to Tinker and search the workshop.");this.scene.restart({area:"workshop"});};
VillageScene.prototype.enterWoods=function(){state.flags.woods=true;setQuest("Find the snow fox and recover the star fragment.");this.scene.restart({area:"woods"});};
function addItem(item){if(!state.inventory.includes(item)){state.inventory.push(item);$("bag-count").textContent=state.inventory.length;toast("FOUND · "+item)}}
function setQuest(text){state.quest=text;$("quest-text").textContent=text}
function toast(text){const el=$("toast");el.textContent=text;el.classList.remove("hidden");clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.classList.add("hidden"),1900)}
function showPanel(title,html){$("panel-title").textContent=title;$("panel-content").innerHTML=html;$("panel").classList.remove("hidden");state.panelOpen=true}
function hidePanel(){$("panel").classList.add("hidden");state.panelOpen=false}
function updateHUD(){$("quest-text").textContent=state.quest;$("bag-count").textContent=state.inventory.length}
function saveGame(){localStorage.setItem(SAVE_KEY,JSON.stringify(state));toast("GAME SAVED")}
function loadGame(){try{const d=JSON.parse(localStorage.getItem(SAVE_KEY));if(d){Object.assign(state,d);updateHUD()}}catch(e){}}
$("panel-close").addEventListener("click",hidePanel);
window.addEventListener("keydown",e=>{if(e.key.toLowerCase()==="p")saveGame();if(e.key.toLowerCase()==="escape")hidePanel()});
game=new Phaser.Game(config);

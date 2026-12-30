const fs=require("node:fs"), path=require("node:path");
const root=path.resolve(__dirname,"../../.."), project=path.resolve(__dirname,"..");
const manifest=JSON.parse(fs.readFileSync(path.join(root,"work/manifest.json"),"utf8").replace(/^\uFEFF/,""));
const assets=path.join(project,"public/assets"), projects=[], inventory=[], groups=new Map();
const orgs={"CAMPUS EXPO":"Campus Expo SMAN 3 Blitar",HIMO:"HIMO SMA Blitar Raya",OSSAGA:"OSIS SMAN 3 Blitar","PL FM":"UKM Radio PL FM Politeknik Negeri Malang","BEN CARNIVAL SMAN 3 BLITAR":"BEN Carnival SMAN 3 Blitar"};
const slugify=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
const special={
  a002:["BEN Carnival SMAN 3 Blitar — Digital Banner Design","ben-carnival","Poster & Banner"],
  a003:["Campus Expo — Main Banner","campus-expo","Event Visual Design"],
  a010:["HIMO — Instagram Borders","himo","Social Media Design"],
  a024:["OSSAGA — Dies Natalis Main Banner","ossaga","Poster & Banner"],
  a044:["PL FM — Seminar Background","pl-fm","Event Visual Design"]
};
function category(s,group){
 if(group==="Orderan") return "Independent Design Projects";
 if(/video|trails|\.mp4/i.test(s)) return "Video Editing";
 if(/banner|pamflet|poster|flyer|announcement/i.test(s)) return "Poster & Banner";
 if(/booklet|slide/i.test(s)) return "Presentation Design";
 if(/merch|id card|border|twibbon|background|photobooth|sertifikat/i.test(s)) return "Event Visual Design";
 return "Social Media Design";
}
for(const item of manifest){
 const ext=path.extname(item.file), files=fs.readdirSync(assets);
 const display=files.filter(f=>f===item.id+".webp" || new RegExp("^"+item.id+"-\\d+\\.webp$").test(f) || (ext===".mp4" && f===item.file)).sort((a,b)=>a.localeCompare(b,undefined,{numeric:true}));
 if(item.id==="a001"){inventory.push({...item,category:"Profile",organization:"",sourceLabel:"Profile",placement:"Hero and About",display,review:false});continue;}
 const key=item.source.toLowerCase().endsWith(".zip")?item.source:item.id;
 let p=groups.get(key);
 const label=(item.source.replace(/\.zip$/i,"").replace(/^(CAMPUS EXPO|HIMO|OSSAGA|PL FM|Orderan)\s*-\s*/i,"").replace(/\.png$|\.pdf$|\.mp4$/i,"")).trim();
 const cat=category(item.source+" "+item.entry,item.group);
 const sourceLabel=item.group==="Orderan"?"Personal Commission":item.group.startsWith("BEN")?"Event Project":"Organization";
 if(!p){
   const sp=special[item.id];
   const title=sp?.[0] || (item.group==="Orderan"?"Independent Design — "+label.replace(/^Orderan\s*-\s*/i,""):item.group+" — "+label);
   let slug=sp?.[1] || slugify(title);
   if(projects.some(x=>x.slug===slug)) slug+="-"+item.id;
   p={id:item.id,title,slug,category:sp?.[2]||cat,source:sourceLabel,organization:orgs[item.group]||"",media:[],featured:["a002","a003","a044","a021"].includes(item.id),published:true,order:100+projects.length};
   const year=(item.source.match(/\b(202[3-9])\b/)||item.entry.match(/\b(202[3-9])\b/))?.[1];
   if(year) p.year=year;
   projects.push(p); groups.set(key,p);
 }
 for(const f of display) p.media.push({src:"/assets/"+f,alt:p.title+" — "+path.basename(item.entry)+(display.length>1?" · "+f:""),kind:ext===".mp4"?"video":"image",...(ext===".mp4"?{poster:"/assets/"+item.id+"-poster.webp"}:{})});
 inventory.push({...item,category:p.category,organization:orgs[item.group]||"",sourceLabel,placement:p.slug,display,review:true});
}
const priorities=["ben-carnival","campus-expo","pl-fm","ossaga","himo"];
projects.sort((a,b)=>(priorities.includes(a.slug)?priorities.indexOf(a.slug):99)-(priorities.includes(b.slug)?priorities.indexOf(b.slug):99)||a.order-b.order);
projects.forEach((p,i)=>p.order=i);
fs.mkdirSync(path.join(project,"src/data"),{recursive:true});
fs.writeFileSync(path.join(project,"src/data/projects.json"),JSON.stringify(projects,null,2));
const esc=s=>String(s||"").replace(/\|/g,"\\|").replace(/\n/g," ");
const lines=["# Asset inventory","","Source names and entries are preserved from the supplied ZIP. Display images are optimized WebP copies. PDF pages are rendered individually and videos are compressed for web delivery. Review titles, categories, dates and project grouping in Studio before publishing.","","| ID | Parent file | Original entry | Category | Organization | Project source | Placement | Display files | Review |","|---|---|---|---|---|---|---|---|---|",...inventory.map(r=>"| "+[r.id,r.source,r.entry,r.category,r.organization,r.sourceLabel,r.placement,r.display.join(", "),r.review?"Review metadata":"Profile"].map(esc).join(" | ")+" |"),"","The supplied archive remains untouched. Flat extracted originals and the extraction manifest are retained in the workspace work/ directory."];
fs.writeFileSync(path.join(project,"ASSET_INVENTORY.md"),lines.join("\n"));
console.log("Generated",projects.length,"projects from",inventory.length,"assets");

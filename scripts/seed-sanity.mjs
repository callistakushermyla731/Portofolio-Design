import fs from "node:fs";
import path from "node:path";
import { createClient } from "@sanity/client";
if (fs.existsSync(".env.local")) process.loadEnvFile(".env.local");
const { NEXT_PUBLIC_SANITY_PROJECT_ID: projectId, NEXT_PUBLIC_SANITY_DATASET: dataset, SANITY_WRITE_TOKEN: token } = process.env;
if (!projectId || !token) throw new Error("Set the Sanity project ID and server-side write token in .env.local.");
const client=createClient({projectId,dataset:dataset||"production",token,apiVersion:"2025-02-19",useCdn:false});
const projects=JSON.parse(fs.readFileSync("src/data/projects.json","utf8"));
const {defaultProfile}=await import("../src/config/profile.ts");
const cache=new Map();
async function upload(src,kind="image"){
  const key=kind+src;
  if(cache.has(key))return cache.get(key);
  const promise=client.assets.upload(kind,fs.createReadStream(path.join("public",src.replace(/^\//,""))),{filename:path.basename(src)});
  cache.set(key,promise);
  return promise;
}
const ref=id=>({_type:"reference",_ref:id});
const image=id=>({_type:"image",asset:ref(id)});
for(const p of projects){
  const id="project."+p.slug;
  if(await client.getDocument(id)){console.log("Skipped existing",id);continue}
  const media=[];
  for(const [i,m] of p.media.entries()){
    const asset=await upload(m.src,m.kind==="video"?"file":"image");
    const poster=m.poster?image((await upload(m.poster))._id):undefined;
    media.push({_type:"mediaItem",_key:"m"+i,alt:m.alt,...(poster?{poster}:{}),...(m.kind==="video"?{video:{_type:"file",asset:ref(asset._id)}}:{image:image(asset._id)})});
  }
  const {_id, id:localId, media:localMedia, slug, ...fields}=p;
  void _id; void localId; void localMedia;
  await client.createIfNotExists({_id:id,_type:"project",...fields,slug:{_type:"slug",current:slug},media});
  console.log("Created",id);
}
if(!await client.getDocument("siteProfile")){
 const photo=await upload(defaultProfile.photo);
 await client.createIfNotExists({_id:"siteProfile",_type:"siteProfile",...defaultProfile,photo:image(photo._id),
  experiences:defaultProfile.experiences.map((e,i)=>({...e,_type:"experience",_key:"e"+i}))});
 console.log("Created siteProfile");
}
console.log("Seed complete. Existing documents were left untouched.");

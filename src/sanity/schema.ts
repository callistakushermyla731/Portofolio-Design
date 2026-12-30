import { defineType, defineField, defineArrayMember } from "sanity";
import { categories } from "../lib/types";
const text = (name: string, title?: string) => defineField({name, title, type:"string"});
const long = (name: string, title?: string) => defineField({name, title, type:"text", rows:4});
const strings = (name: string) => defineField({name, type:"array", of:[defineArrayMember({type:"string"})]});
export const schemaTypes = [
  defineType({name:"project", title:"Projects", type:"document", fields:[
    defineField({name:"title", type:"string", validation:r=>r.required()}),
    defineField({name:"slug", type:"slug", options:{source:"title", maxLength:96}, validation:r=>r.required()}),
    defineField({name:"category", type:"string", options:{list:[...categories]}, validation:r=>r.required()}),
    defineField({name:"source", type:"string", options:{list:["Organization","Independent Design","Personal Commission","Event Project","Academic Project","Other"]}}),
    text("organization"), text("year"), text("role"), strings("tools"),
    defineField({name:"media", type:"array", of:[defineArrayMember({type:"object", name:"mediaItem", fields:[
      defineField({name:"image", type:"image", options:{hotspot:true}}),
      defineField({name:"video", type:"file", options:{accept:"video/*"}}), text("alt"),
      defineField({name:"poster", type:"image", options:{hotspot:true}}),
    ], preview:{select:{title:"alt", media:"image"}}})]}),
    long("description"), long("objective"), long("process"), long("result"),
    defineField({name:"featured", type:"boolean", initialValue:false}),
    defineField({name:"published", title:"Visible on website", type:"boolean", initialValue:false}),
    defineField({name:"order", type:"number", initialValue:100}),
  ]}),
  defineType({name:"siteProfile", title:"Site profile", type:"document", fields:[
    text("name"), text("profession"), long("intro"), long("about"), text("education"),
    defineField({name:"photo", type:"image", options:{hotspot:true}}),
    strings("interests"), strings("skills"), strings("tools"),
    defineField({name:"socials", type:"object", fields:[text("instagram"),text("linkedin"),text("tiktok"),text("whatsapp"),text("email")]}),
    defineField({name:"experiences", type:"array", of:[defineArrayMember({type:"object", name:"experience", fields:[
      text("name"), text("year"), text("role"), long("description"), strings("projectSlugs"),
      defineField({name:"documentation", type:"array", of:[defineArrayMember({type:"image"})]}),
    ], preview:{select:{title:"name",subtitle:"year"}}})]}),
  ]}),
];

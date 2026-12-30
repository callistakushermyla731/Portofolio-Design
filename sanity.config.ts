import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import { schemaTypes } from "./src/sanity/schema";
export default defineConfig({
  name:"portfolio", title:"Callista Portfolio",
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || "missing",
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET || "production",
  basePath:"/studio",
  plugins:[structureTool({structure: S => S.list().title("Content").items([
    S.listItem().title("Site profile").child(S.document().schemaType("siteProfile").documentId("siteProfile")),
    S.documentTypeListItem("project").title("Projects"),
  ])})],
  schema:{types:schemaTypes},
});

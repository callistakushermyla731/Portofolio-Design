const fs = require("node:fs");
const path = require("node:path");
const sharp = require("sharp");
const {execFileSync} = require("node:child_process");
const root = path.resolve(__dirname, "../../..");
const work = path.join(root, "work");
const manifest = JSON.parse(fs.readFileSync(path.join(work, "manifest.json"), "utf8").replace(/^\uFEFF/, ""));
const out = path.resolve(__dirname, "../public/assets");
fs.mkdirSync(out, { recursive: true });
async function main() {
  for (const item of manifest) {
    const input = path.join(work, "flat", item.file);
    const ext = path.extname(input).toLowerCase();
    if ([".png", ".jpg", ".jpeg"].includes(ext)) {
      await sharp(input).rotate().resize({ width: 2000, height: 2000, fit: "inside", withoutEnlargement: true }).webp({ quality: 87 }).toFile(path.join(out, item.id + ".webp"));
    } else if (ext === ".pdf") {
      const pages = fs.readdirSync(path.join(work, "render")).filter(f => f.startsWith(item.id + "-") && f.endsWith(".png")).sort((a,b) => a.localeCompare(b, undefined, {numeric:true}));
      for (const [i, page] of pages.entries()) {
        await sharp(path.join(work, "render", page)).resize({width:1800,height:1800,fit:"inside",withoutEnlargement:true}).webp({quality:85}).toFile(path.join(out, item.id + "-" + (i+1) + ".webp"));
      }
    } else if (ext === ".mp4") {
      const dest=path.join(out,item.file);
      if(process.env.FFMPEG_PATH) execFileSync(process.env.FFMPEG_PATH,["-hide_banner","-loglevel","error","-y","-i",input,"-vf","scale='trunc(iw*min(1,1280/iw)/2)*2':'trunc(ih*min(1,1280/iw)/2)*2'","-c:v","libx264","-preset","fast","-crf","25","-c:a","aac","-b:a","96k","-movflags","+faststart",dest]);
      else if(!fs.existsSync(dest)) throw new Error("Set FFMPEG_PATH to prepare video assets.");
    }
  }
  console.log("Prepared", manifest.length, "source assets");
}
main().catch(e => { console.error(e); process.exit(1); });

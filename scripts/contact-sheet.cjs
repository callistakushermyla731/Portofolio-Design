const fs = require("node:fs"), path = require("node:path"), sharp = require("sharp");
const dir = path.resolve(__dirname, "../public/assets");
async function main() {
  const files = fs.readdirSync(dir).filter(f=>f.endsWith(".webp")).sort();
  const layers = [];
  for (const [i,f] of files.entries()) {
    const x=(i%6)*180, y=Math.floor(i/6)*150;
    const thumb=await sharp(path.join(dir,f)).resize(172,124,{fit:"contain",background:"#eee"}).png().toBuffer();
    layers.push({input:thumb,left:x+4,top:y});
    const label=Buffer.from('<svg width="180" height="23"><text x="6" y="17" font-size="14" fill="black">'+f+'</text></svg>');
    layers.push({input:label,left:x,top:y+125});
  }
  await sharp({create:{width:1080,height:Math.ceil(files.length/6)*150,channels:3,background:"white"}}).composite(layers).png().toFile(path.resolve(__dirname,"../../../work/contact.png"));
}
main();

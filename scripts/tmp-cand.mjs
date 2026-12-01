import sharp from 'sharp';import fs from 'fs';import path from 'path';
const UA='PersonalTripApp/1.0 (private hobby use)';
const out=process.argv[2];fs.mkdirSync(out,{recursive:true});
const jobs=JSON.parse(fs.readFileSync(process.argv[3],'utf8'));
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function get(u,bin){for(let i=0;i<6;i++){const r=await fetch(u,{headers:{'User-Agent':UA},signal:AbortSignal.timeout(20000)}).catch(e=>({status:0,ok:false}));if(r.status==429){await sleep(4000*(i+1));continue}if(!r.ok)return null;return bin?Buffer.from(await r.arrayBuffer()):r.json()}return null}
const meta={};
for(const [key,queries] of Object.entries(jobs)){
 const seen=new Map();
 for(const q of queries){
  const u='https://commons.wikimedia.org/w/api.php?action=query&format=json&generator=search&gsrnamespace=6&gsrlimit=12&gsrsearch='+encodeURIComponent(q)+'&prop=imageinfo&iiprop=url|size|mime|extmetadata&iiurlwidth=360';
  const j=await get(u);if(!j||!j.query)continue;
  for(const p of Object.values(j.query.pages)){const ii=p.imageinfo&&p.imageinfo[0];if(!ii||!/jpeg/.test(ii.mime)||ii.width<1000)continue;if(!seen.has(p.title))seen.set(p.title,{title:p.title,url:ii.url,thumb:ii.thumburl,w:ii.width,h:ii.height,page:ii.descriptionurl,lic:ii.extmetadata?.LicenseShortName?.value,au:(ii.extmetadata?.Artist?.value||'').replace(/<[^>]+>/g,'').slice(0,60)})}
  await sleep(1500);
 }
 const c=[...seen.values()].slice(0,18);meta[key]=c;
 const tiles=[];const W=300,H=200;
 for(let i=0;i<c.length;i++){const b=await get(c[i].thumb,true);if(!b)continue;
  try{const t=await sharp(b).resize(W,H,{fit:'cover'}).toBuffer();
  const lab=Buffer.from(`<svg width="${W}" height="20"><rect width="${W}" height="20" fill="black" opacity=".75"/><text x="4" y="14" font-size="13" fill="yellow" font-family="Arial">${i}</text></svg>`);
  tiles.push({input:t,left:(i%6)*W,top:Math.floor(i/6)*H},{input:lab,left:(i%6)*W,top:Math.floor(i/6)*H})}catch(e){}
  await sleep(700)}
 if(tiles.length)await sharp({create:{width:W*6,height:H*Math.ceil(c.length/6),channels:3,background:'#222'}}).composite(tiles).jpeg({quality:72}).toFile(path.join(out,key+'.jpg'));
 console.log(key,c.length);
}
fs.writeFileSync(path.join(out,'meta.json'),JSON.stringify(meta,null,1));

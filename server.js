import http from 'http';import fs from 'fs';import path from 'path';import os from 'os';import crypto from 'crypto';import zlib from 'zlib';
const root=path.resolve('dist'),E=process.env,types={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.webp':'image/webp','.svg':'image/svg+xml'};
const log=o=>fs.appendFileSync('enquiries.jsonl',JSON.stringify({...o,at:new Date()})+'\n');
const post=(url,headers,body)=>fetch(url,{method:'POST',headers:{'content-type':'application/json',...headers},body:JSON.stringify(body)}).then(async r=>{if(!r.ok)throw Error(await r.text());return r.json()});
const chats={},seen=new Set();
async function reply(from,text){const h=(chats[from]??=[]);h.push({role:'user',content:text});
 const a=await post('https://api.anthropic.com/v1/messages',{'x-api-key':E.ANTHROPIC_API_KEY,'anthropic-version':'2023-06-01'},{model:'claude-haiku-5-5',max_tokens:500,system:'You are the AI assistant of Wanderes Holidays, an Indian tour company. Reply briefly in the customer\'s language. Say you are an AI if asked. Ask for destination, dates and group size. Never invent prices or confirm bookings; say the team will confirm.',messages:h.slice(-10)});
 const out=a.content.find(c=>c.type==='text').text;h.push({role:'assistant',content:out});
 await post(`https://graph.facebook.com/v23.0/${E.WA_PHONE_ID}/messages`,{authorization:'Bearer '+E.WA_TOKEN},{messaging_product:'whatsapp',to:from,text:{body:out}});log({from,text,reply:out})}
http.createServer((q,r)=>{const u=new URL(q.url,'http://x'),end=(c,b='')=>r.writeHead(c,{'content-type':'text/plain; charset=utf-8'}).end(b);
 if(u.pathname==='/webhook'&&q.method==='GET')return E.WA_VERIFY&&u.searchParams.get('hub.verify_token')===E.WA_VERIFY?end(200,u.searchParams.get('hub.challenge')):end(403);
 if(u.pathname==='/report')return E.REPORT_KEY&&u.searchParams.get('key')===E.REPORT_KEY?end(200,fs.existsSync('enquiries.jsonl')?fs.readFileSync('enquiries.jsonl','utf8'):'No enquiries yet'):end(404);
 if(q.method==='POST'){let b=[],n=0;q.on('data',c=>{b.push(c);if((n+=c.length)>1e5)q.destroy()});q.on('end',()=>{const raw=Buffer.concat(b);try{
  if(u.pathname==='/api/enquiry'){log(JSON.parse(raw));return end(201,'saved')}
  const sig='sha256='+crypto.createHmac('sha256',E.WA_APP_SECRET||'').update(raw).digest('hex');
  if(u.pathname!=='/webhook'||!E.WA_APP_SECRET||q.headers['x-hub-signature-256']!==sig)return end(403);
  end(200);const m=JSON.parse(raw).entry?.[0]?.changes?.[0]?.value?.messages?.[0];
  if(m?.text&&!seen.has(m.id)){seen.add(m.id);reply(m.from,m.text.body).catch(e=>{console.error(e.message);log({from:m.from,text:m.text.body,error:'auto reply failed'})})}
 }catch{end(400)}});return}
 const file=path.join(root,path.normalize(u.pathname==='/'?'/index.html':u.pathname));
 if(!file.startsWith(root+path.sep))return end(404);
 fs.readFile(file,(e,d)=>{if(e)return end(404,'Not found');const h={'Content-Type':types[path.extname(file)]||'application/octet-stream','Cache-Control':file.includes(path.sep+'assets'+path.sep)?'public,max-age=31536000,immutable':'no-cache'};if(/\.(js|css|html)$/.test(file)&&/gzip/.test(q.headers['accept-encoding']||'')){d=zlib.gzipSync(d);h['Content-Encoding']='gzip'}r.writeHead(200,h).end(d)});
}).listen(3000,()=>{console.log('Laptop: http://localhost:3000');for(const n of Object.values(os.networkInterfaces()).flat())if(n.family==='IPv4'&&!n.internal)console.log('Mobile (same Wi-Fi): http://'+n.address+':3000')});

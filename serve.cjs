const http=require('node:http')
const fs=require('node:fs')
const os=require('node:os')
const routes=new Map([['/','index.html'],['/index.html','index.html'],['/style.css','style.css'],['/game.js','game.js']])
for(const file of fs.readdirSync(__dirname+'/audio')){
  if(/^[a-z-]+\.mp3$/.test(file)) routes.set('/audio/'+file,'audio/'+file)
}
http.createServer((req,res)=>{
  const name=routes.get(req.url.split('?')[0])
  if(!name){res.writeHead(404).end();return}
  const type=name.endsWith('js')?'javascript':name.split('.')[1]
  res.setHeader('Content-Type',type==='mp3'?'audio/mpeg':'text/'+type+'; charset=utf-8')
  fs.createReadStream(__dirname+'/'+name).pipe(res)
}).listen(8080,'0.0.0.0',()=>{
  for(const net of Object.values(os.networkInterfaces()).flat())
    if(net.family==='IPv4') console.log('http://'+net.address+':8080/')
})

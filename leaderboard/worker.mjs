const origin='https://sbr-hkyr.github.io'
const headers={'Access-Control-Allow-Origin':origin,'Cache-Control':'no-store'}
const reply=(body,status=200)=>Response.json(body,{status,headers})
let ready
export default {
 async fetch(req,{DB}){
  const url=new URL(req.url)
  if(url.pathname==='/')return Response.redirect(origin+'/wordpop/',302)
  if(url.pathname!=='/scores')return reply({},404)
  if(!['GET','POST'].includes(req.method))return reply({},405)
  if(req.method==='POST' && (req.headers.get('Origin')!==origin || Number(req.headers.get('Content-Length'))>500))return reply({},403)
  const form=req.method==='POST'?new URLSearchParams(await req.text()):url.searchParams
  const name=(form.get('name')||'').normalize('NFKC').trim().replace(/\s+/g,' ')
  if(name && !/^[\p{L}\p{N}][\p{L}\p{M}\p{N} _-]{0,15}$/u.test(name))return reply({},400)
  const key=name.toLowerCase()
  ready ||= DB.batch([
    DB.prepare('CREATE TABLE IF NOT EXISTS totals (id TEXT PRIMARY KEY, nickname TEXT NOT NULL, points INTEGER NOT NULL)'),
    DB.prepare('CREATE TABLE IF NOT EXISTS plays (event TEXT PRIMARY KEY, player TEXT NOT NULL, label TEXT NOT NULL)'),
    DB.prepare('CREATE TRIGGER IF NOT EXISTS add_points AFTER INSERT ON plays BEGIN INSERT INTO totals VALUES(new.player,new.label,10) ON CONFLICT(id) DO UPDATE SET points=points+10; END')
  ]).catch(e=>{ready=null;throw e})
  await ready
  if(req.method==='POST'){
    const event=form.get('event')
    if(!name||!event||!/^[-a-f0-9]{36}$/.test(event))return reply({},400)
    await DB.prepare('INSERT OR IGNORE INTO plays VALUES(?,?,?)').bind(event,key,name).run()
  }
  const {results}=await DB.prepare('WITH ranked AS (SELECT *,rank() OVER (ORDER BY points DESC) AS place FROM totals) SELECT * FROM ranked ORDER BY points DESC,id LIMIT 50').all()
  const me=await DB.prepare('SELECT *,1+(SELECT count(*) FROM totals t WHERE t.points>p.points) AS place FROM totals p WHERE id=?').bind(key).first()
  return reply({results,me})
 }
}

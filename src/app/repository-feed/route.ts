import catalog from './catalog.json'
export const dynamic='force-dynamic'
type Repo={full_name:string,private:boolean,fork:boolean,archived:boolean,pushed_at:string}
async function read(owner:string){
  const dates:Record<string,string>={}
  for(let page=1;page<=10;page++){
    const response=await fetch('https://api.github.com/users/'+owner+'/repos?per_page=100&sort=pushed&page='+page,
      {next:{revalidate:3600},signal:AbortSignal.timeout(6500),headers:{'User-Agent':'Velcrafting-Portfolio'}})
    if(!response.ok)throw Error('GitHub unavailable')
    const list:Repo[]=await response.json()
    for(const r of list){
      if(r.private!==false||r.fork!==false||r.archived!==false||!/^\d{4}-\d\d-\d\dT/.test(r.pushed_at))continue
      const key=r.full_name.toLowerCase()
      if(key.startsWith(owner.toLowerCase()+'/')&&catalog.includes(key))dates[key]=r.pushed_at.slice(0,10)
    }
    if(list.length<100)return dates
  }
  throw Error('Incomplete account')
}
export async function GET(){
 const accounts=['velcrafting','Vel-Labs']
 const results=await Promise.allSettled(accounts.map(read))
 const dates=Object.assign({},...results.map(r=>r.status==='fulfilled'?r.value:{}))
 const checked=accounts.filter((_,i)=>results[i].status==='fulfilled')
 return Response.json({dates,checked},{headers:{'Cache-Control':'public, max-age=60, s-maxage=300','Access-Control-Allow-Origin':'*'}})
}

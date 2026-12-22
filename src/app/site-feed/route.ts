export const dynamic='force-dynamic'
type Story={slug:string,lane:string,project?:string,title:string,summary:string,media:string|null,featured:boolean,placement?:string}
async function read(){
 const res=await fetch('https://vel-story-desk.vercel.app/api/published',{cache:'no-store',signal:AbortSignal.timeout(9000)})
 if(!res.ok)throw Error()
 const items:Story[]=await res.json()
 return items.map(({slug,lane,project,title,summary,media,featured,placement})=>
   ({slug,lane,project,title,summary,media,featured,placement}))
}
export async function GET(){
 const headers={'Access-Control-Allow-Origin':'*','Cache-Control':'no-store'}
 try{
  return Response.json(await read(),{headers})
 }catch{
  return Response.json([],{headers,status:503})
 }
}

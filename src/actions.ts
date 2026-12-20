// Offline adapter for the Vite demo only. Production uses Next server actions.
const key='twinfy-preview';
export async function load(){return {name:'',data:JSON.parse(sessionStorage.getItem(key) ?? '{"role":"Фанат"}')}}
export async function save(data: object){sessionStorage.setItem(key,JSON.stringify(data))}
export async function demo(role:string,provider:string){await save({role,provider});return load()}
export async function logout(){await save({});return load()}
export async function auth(..._args:string[]):Promise<{error:string}|Awaited<ReturnType<typeof load>>>{return {error:'В превью доступен демо-вход'}}
export async function verification(){return {status:'demo',link:''}}
type Entry={id:string; name:string;owner:string;created:string;body:string;media:string;cover:string;chat:string;bio:string;audience:string;liked:boolean;mine:boolean;video:boolean;expires:number;likes:number;comments:{name:string;text:string}[]}
export async function timeline():Promise<Entry[]>{return []}
export async function library():Promise<{id:string;kind:string}[]>{return []}
async function offline(..._args:unknown[]):Promise<never>{throw Error('Доступно на сервере Twinfy')}
export {offline as publish,offline as removeEntry,offline as interact,offline as putAsset,offline as eraseAsset}
export async function previewVoice(_sample:FormData){return {audio:'',error:'Синтез доступен на сервере Twinfy'}}
export async function testTwin(_text:string,_history:string[]){return {demo:true,answer:'Привет! Рада, что ты здесь. Как проходит день?',stop:false}}

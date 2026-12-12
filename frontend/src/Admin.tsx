import StudentCredentials from './StudentCredentials';
import ExamManagement from './ExamManagement';
import {useEffect,useState} from 'react';import {request} from './api';import {defaults} from './content';
type Row=Record<string,unknown>&{_id?:string};type Field={key:string;label:string;type?:string;options?:string[]};
const field=(key:string,label:string,type='text',options?:string[]):Field=>({key,label,type,options});
const specs:Record<string,Field[]>={batches:[field('name','Batch name'),field('regularPrice','Regular price','number'),field('offerPrice','Offer price','number'),field('status','Status','select',['open','closed','draft']),field('image','Image URL / local asset'),field('features','Features (one per line)','lines'),field('examCount','Total exams'),field('chapterCount','Chapter tests'),field('support','Support'),field('bonus','Free special model tests')],students:[field('name','Full name'),field('phone','Phone'),field('telegram','Telegram username'),field('batchId','Batch','batch'),field('status','Enrollment status','select',['pending','enrolled','cancelled'])],payments:[field('studentId','Student','student'),field('batchId','Batch','batch'),field('method','Payment method','select',['bKash','Nagad']),field('transactionId','Transaction ID'),field('amount','Amount (BDT)','number'),field('status','Verification','select',['pending','verified','rejected'])],notices:[field('title','Title'),field('body','Notice body','textarea'),field('published','Published','boolean')],resources:[field('title','Title'),field('kind','Type','select',['routine','demo','portal','results','pdf','other']),field('url','HTTPS URL'),field('published','Published','boolean')],media:[field('title','Asset name'),field('url','HTTPS image URL or /images/filename')],settings:[field('heroTitle','Hero title'),field('heroDescription','Hero description','textarea'),field('heroImage','Hero image'),field('logo','Logo'),field('communityImage','Community image'),field('facebook','Facebook URL'),field('youtube','YouTube URL'),field('telegram','Telegram URL'),field('whatsapp','WhatsApp country code + number (digits)'),field('email','Official email','email'),field('faq','FAQ array (JSON: question, answer)','json')]};
const names:Record<string,string>={dashboard:'Dashboard',batches:'Batch Management',students:'Student Management',payments:'Payment Management',exams:'Exam Management',credentials:'Student Credentials',notices:'Notice Management',resources:'Resource Management',media:'Media Management',settings:'Website Settings',security:'Admin Security'};
const empty=(key:string):Row=>Object.fromEntries(specs[key].map(f=>[f.key,f.type==='number'?0:f.type==='boolean'?true:f.type==='lines'||f.type==='json'?[]:f.options?.[0]||'']));
const clean=(key:string,r:Row):Row=>Object.fromEntries(specs[key].map(f=>[f.key,r[f.key]]));
const inputClass='w-full border border-neutral-300 bg-white rounded-lg p-3 text-sm focus:ring-2 focus:ring-brand outline-none';const btn='rounded-lg bg-ink text-white font-bold px-4 py-3 hover:bg-neutral-700 disabled:opacity-50';
export default function Admin(){const [token,setToken]=useState(''),[tab,setTab]=useState('dashboard'),[rows,setRows]=useState<Row[]>([]),[edit,setEdit]=useState<Row|null>(null),[error,setError]=useState(''),[message,setMessage]=useState(''),[busy,setBusy]=useState(false),[email,setEmail]=useState(''),[password,setPassword]=useState(''),[current,setCurrent]=useState(''),[next,setNext]=useState(''),[batches,setBatches]=useState<Row[]>([]),[students,setStudents]=useState<Row[]>([]),[stats,setStats]=useState<Record<string,number>>({}),[revision,setRevision]=useState(0),[json,setJson]=useState('');
useEffect(()=>{if(!token||tab==='exams'||tab==='credentials')return;let active=true;setError('');setRows([]);setEdit(null);setBusy(true);Promise.all([request<Row[]>('/admin/batches',token),request<Row[]>('/admin/students',token),tab==='dashboard'?request<Record<string,number>>('/admin/dashboard',token):tab==='security'?Promise.resolve([]):request<Row[]>('/admin/'+tab,token)]).then(([b,s,data])=>{if(!active)return;setBatches(b);setStudents(s);if(tab==='dashboard')setStats(data as Record<string,number>);else if(tab!=='security'){const list=data as Row[];setRows(list);if(tab==='settings'){const item=list[0]||defaults.settings as unknown as Row;setEdit(clean(tab,item));setJson(JSON.stringify(item.faq,null,2));}}}).catch(e=>{if(active){setError(e.message);if(e.status===401){setToken('');history.replaceState(null,'','/admin/login')}};}).finally(()=>{if(active)setBusy(false)});return()=>{active=false}},[token,tab,revision]);
async function action(fn:()=>Promise<void>){setBusy(true);setError('');setMessage('');try{await fn()}catch(e){setError((e as Error).message);if((e as {status?:number}).status===401){setToken('');history.replaceState(null,'','/admin/login')}}finally{setBusy(false)}}

if(token && (tab==='exams'||tab==='credentials'))return (
  <div className="min-h-screen bg-neutral-50">
    <header className="bg-[#111111] text-white p-4 flex flex-wrap justify-between items-center gap-3">
      <div>
        <div className="font-bold">Ekta Seat Lagbe?</div>
        <div className="text-xs text-[#B9F56D]">ADMIN CONTROL PANEL</div>
      </div>
      <div className="flex gap-2">
        <button
          className="bg-[#B9F56D] text-black rounded-lg px-4 py-2"
          onClick={()=>setTab('dashboard')}
        >
          Back to Dashboard
        </button>
        <button
          className="border rounded-lg px-4 py-2"
          onClick={()=>void action(async()=>{
            await request('/auth/logout',token,'POST');
            setToken('');
            history.replaceState(null,'','/admin/login');
          })}
        >
          Logout
        </button>
      </div>
    </header>

    <div className="flex flex-col md:flex-row">
      <aside className="bg-[#F1FBE8] md:w-60 shrink-0 p-3">
        <nav className="flex flex-wrap md:flex-col gap-2">
          {Object.entries(names).map(([key,label])=>(
            <button
              key={key}
              onClick={()=>setTab(key)}
              className={'text-left text-sm font-semibold rounded-lg p-3 '+
                (key===tab?'bg-[#B9F56D]':'hover:bg-white')}
            >
              {label}
            </button>
          ))}
        </nav>
      </aside>

      <main className="flex-1 min-w-0 p-4 md:p-8">
        {tab==='exams' ? (
    <ExamManagement
          token={token}
          onUnauthorized={()=>{
            setToken('');
            history.replaceState(null,'','/admin/login');
          }}
        />
  ) : (
    <StudentCredentials
      token={token}
      onUnauthorized={()=>{
        setToken('');
        history.replaceState(null,'','/admin/login');
      }}
    />
  )}
      </main>
    </div>
  </div>
);


if(!token)return <main className="min-h-screen bg-soft grid place-items-center p-5"><form className="w-full max-w-md rounded-3xl bg-white border p-8 shadow-lg space-y-5" onSubmit={e=>{e.preventDefault();void action(async()=>{const result=await request<{token:string}>('/auth/login','','POST',{email,password});setToken(result.token);setPassword('');history.replaceState(null,'','/admin/dashboard')})}}><img src="/images/logo.jpg" className="size-16 rounded-full" alt="ESL"/><h1 className="text-2xl font-extrabold">Admin sign in</h1><p className="text-muted text-sm">Ekta Seat Lagbe? • Secure management</p><label className="block">Email<input className={inputClass} type="email" required value={email} onChange={e=>setEmail(e.target.value)}/></label><label className="block">Password<input className={inputClass} type="password" required value={password} onChange={e=>setPassword(e.target.value)}/></label>{error&&<p role="alert" className="text-red-700">{error}</p>}<button disabled={busy} className={btn+' w-full'}>Sign in</button><a href="/" className="block text-sm">← Public website</a></form></main>;
return <main className="min-h-screen bg-neutral-50"><header className="bg-ink text-white flex flex-wrap items-center justify-between p-4 gap-3"><div><b>Ekta Seat Lagbe?</b><p className="text-brand text-xs">ADMIN CONTROL PANEL</p></div><div className="flex gap-4 items-center"><a href="/" target="_blank" rel="noreferrer">View website ↗</a><button className="bg-brand text-ink rounded-lg px-4 py-2" disabled={busy} onClick={()=>{void action(async()=>{await request('/auth/logout',token,'POST');setToken('');setTab('dashboard');setRows([]);setEdit(null);history.replaceState(null,'','/admin/login')})}}>Logout</button></div></header><div className="md:grid md:grid-cols-[240px_1fr] min-h-[90vh]"><nav className="bg-soft p-3 flex flex-wrap md:flex-col gap-2">{Object.entries(names).map(([k,n])=><button key={k} className={'text-left rounded-lg p-3 text-sm font-semibold '+(tab===k?'bg-brand':'hover:bg-white')} onClick={()=>{setTab(k);setMessage('');setEdit(null)}}>{n}</button>)}</nav><section className="min-w-0 p-4 md:p-8 space-y-5"><h1 className="text-3xl font-extrabold">{names[tab]}</h1>{busy&&<p role="status">Loading…</p>}{error&&<p role="alert" className="bg-red-50 text-red-800 rounded-lg p-3">{error}</p>}{message&&<p role="status" className="bg-soft p-3 rounded-lg">{message}</p>}{tab==='dashboard'?<div className="grid grid-cols-2 lg:grid-cols-4 gap-3">{[['students','Total students'],['batches','Open batches'],['pending','Pending payments'],['revenue','Verified revenue']].map(([k,n])=><div key={k} className="bg-white border rounded-xl p-5"><p className="text-sm text-muted">{n}</p><b className="text-3xl">{stats[k]===undefined?'—':(k==='revenue'?'৳':'')+stats[k]}</b></div>)}</div>:tab==='security'?<form className="max-w-lg bg-white border rounded-xl p-5 space-y-4" onSubmit={e=>{e.preventDefault();void action(async()=>{await request('/auth/password',token,'POST',{current,newPassword:next});setCurrent('');setNext('');setToken('');setPassword('');history.replaceState(null,'','/admin/login')})}}><label className="block">Current password<input type="password" required className={inputClass} value={current} onChange={e=>setCurrent(e.target.value)}/></label><label className="block">New password (12+ characters)<input type="password" required minLength={12} className={inputClass} value={next} onChange={e=>setNext(e.target.value)}/></label><button className={btn} disabled={busy}>Change password & sign out</button></form>:<>{tab!=='settings'&&<><button className={btn} disabled={busy} onClick={()=>setEdit(empty(tab))}>+ Add new</button>{tab==='media'&&<p className="text-sm text-muted">Register an externally hosted HTTPS image, then copy its URL into Batch or Website Settings. Direct file upload is not included.</p>}{tab==='payments'&&<p className="text-sm text-muted">Verify transactions manually against your payment provider. Changing status does not automatically enroll a student.</p>}<div className="space-y-2">{rows.map(r=><div key={r._id} className="bg-white border rounded-xl p-4 flex flex-wrap items-center gap-3"><div className="flex-1 min-w-[180px]"><b>{String(r.name||r.title||r.transactionId||r._id)}</b><p className="text-xs text-muted break-all">{String(r.status||r.kind||r.phone||r.url||'')}</p>{tab==='media'&&<img src={String(r.url)} alt={String(r.title)} className="max-h-28 mt-2 rounded-lg"/>}</div><button className="border rounded-lg px-3 py-2" onClick={()=>setEdit({...clean(tab,r),_id:r._id})}>Edit</button><button disabled={busy} className="text-ink border rounded-lg px-3 py-2" onClick={()=>{if(confirm('Delete this record?'))void action(async()=>{await request('/admin/'+tab+'/'+r._id,token,'DELETE');setMessage('Deleted');setRevision(v=>v+1)})}}>Delete</button></div>)}</div></>}{edit&&<form className="bg-white border rounded-xl p-5 grid gap-4 max-w-3xl" onSubmit={e=>{e.preventDefault();void action(async()=>{const data=clean(tab,edit);if(tab==='settings')data.faq=JSON.parse(json);await request('/admin/'+tab+(tab!=='settings'&&edit._id?'/'+edit._id:''),token,tab==='settings'||edit._id?'PUT':'POST',data);setMessage('Saved successfully');setEdit(null);setRevision(v=>v+1)})}}><h2 className="font-bold text-xl">{edit._id?'Edit record':tab==='settings'?'Website content':'New record'}</h2>{specs[tab].map(f=><label key={f.key} className="block text-sm font-semibold">{f.label}{f.type==='boolean'?<input type="checkbox" className="ml-3" checked={Boolean(edit[f.key])} onChange={e=>setEdit({...edit,[f.key]:e.target.checked})}/>:['select','batch','student'].includes(f.type||'')?<select className={inputClass} value={String(edit[f.key]||'')} required onChange={e=>setEdit({...edit,[f.key]:e.target.value})}><option value="">Select…</option>{f.options?f.options.map(x=><option key={x}>{x}</option>):(f.type==='batch'?batches:students).map(x=><option key={x._id} value={x._id}>{String(x.name)}{f.type==='student'?' · '+String(x.phone):''}</option>)}</select>:['textarea','lines','json'].includes(f.type||'')?<textarea rows={5} className={inputClass} value={f.type==='json'?json:f.type==='lines'?(edit[f.key] as string[]).join('\n'):String(edit[f.key]||'')} onChange={e=>f.type==='json'?setJson(e.target.value):setEdit({...edit,[f.key]:f.type==='lines'?e.target.value.split('\n'):e.target.value})}/>:<input className={inputClass} type={f.type} value={String(edit[f.key]??'')} onChange={e=>setEdit({...edit,[f.key]:f.type==='number'?Number(e.target.value):e.target.value})}/>}</label>)}<div className="flex gap-3"><button disabled={busy} className={btn}>Save changes</button>{tab!=='settings'&&<button type="button" onClick={()=>setEdit(null)}>Cancel</button>}</div></form>}</>}</section></div></main>}

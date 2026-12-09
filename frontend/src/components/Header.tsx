import {useContent} from "../content";
import { useState } from "react";
export default function Header(){
const {settings,batches,resources}=useContent();const batch=batches.find(b=>b.status==="open")||batches[0];
const [menuOpen,setMenuOpen]=useState(false);
return (<>
<div className="bg-ink text-white text-center py-[9px] px-3 text-[13px] [&_a]:ml-3 [&_a]:font-bold [&_a]:text-brand">{batch ? `${batch.name} — Admission ${batch.status === "open" ? "Open" : "Closed"}` : "Ekta Seat Lagbe?"} <a href={`https://wa.me/${settings.whatsapp}`} target="_blank" rel="noopener noreferrer">{batch?.status==="open"?`মাত্র ৳${batch.offerPrice} ↗`:"Contact us ↗"}</a>
</div>
<header className="sticky top-0 bg-white z-10 border-b border-[#e7e7e7]">
<div className="mx-auto max-w-[1240px] px-7 max-[480px]:px-[18px]">
<nav className="flex items-center justify-between gap-6 min-h-[82px]">
<a className="flex items-center gap-3 text-[22px] max-[480px]:text-lg font-extrabold tracking-[-.7px] leading-tight [&_img]:size-[58px] [&_img]:rounded-full [&_img]:object-contain [&_small]:block [&_small]:text-[11px] [&_small]:text-neutral-500 [&_small]:font-normal [&_small]:tracking-normal [&_small]:mt-1" href="#home">
<img src={settings.logo} alt="Ekta Seat Lagbe logo" />
<span>Ekta Seat Lagbe?<small>Your admission companion.</small>
</span>
</a>
<div className="flex items-center gap-[26px] text-sm font-semibold max-[850px]:hidden [&_a:hover]:text-[#4b7821]">
<a href="#home">Home</a>
<a href="#batches">Batches</a>
<details className="relative [&_summary]:cursor-pointer [&_summary]:list-none [&_div]:absolute [&_div]:top-[34px] [&_div]:-left-5 [&_div]:w-[210px] [&_div]:bg-white [&_div]:border [&_div]:rounded-xl [&_div]:shadow-lg [&_div]:p-3 [&_a]:block [&_a]:p-2">
<summary>Resources ⌄</summary>
<div>
<a href={resources.find(r=>r.kind==="routine")?.url||settings.telegram} target="_blank" rel="noopener noreferrer">Exam Routine ↗</a>
<a href="#demo">Free Demo Exams</a>
<a href="#resources">Exam Portal &amp; Results</a>
<a href={settings.telegram} target="_blank" rel="noopener noreferrer">Notices ↗</a>
</div>
</details>
<a href="#about">About Us</a>
</div>
<a className="inline-flex items-center justify-center px-[22px] py-[13px] rounded-[10px] font-bold text-sm border transition hover:-translate-y-0.5 bg-brand text-ink border-brand max-[850px]:hidden" href={`https://wa.me/${settings.whatsapp}`} target="_blank" rel="noopener noreferrer">Contact Us ↗</a>
<button className="hidden max-[850px]:block bg-transparent border-0 text-[26px] cursor-pointer" aria-label="Toggle navigation" type="button" aria-expanded={menuOpen} aria-controls="mobile-menu" onClick={() => setMenuOpen(v => !v)}>☰</button>
</nav>{menuOpen && <div className="gap-[14px] pb-[22px] max-[850px]:grid" id="mobile-menu" hidden={!menuOpen} onClick={() => setMenuOpen(false)}>
<a href="#home">Home</a>
<a href="#batches">Batches</a>
<a href="#resources">Resources</a>
<a href="#demo">Demo Exams</a>
<a href="#about">About Us</a>
<a href={`https://wa.me/${settings.whatsapp}`} target="_blank" rel="noopener noreferrer">Contact Us ↗</a>
</div>}</div>
</header>
</>);
}

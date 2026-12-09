import {useContent} from "../content";
export default function Footer(){const {settings,resources}=useContent();return (<>
<footer className="bg-ink text-white pt-12 pb-5 [&_p]:text-[#aaa] [&_p]:text-sm">
<div className="mx-auto max-w-[1240px] px-7 max-[480px]:px-[18px]">
<div className="grid grid-cols-[1.5fr_1fr_1fr] gap-8 max-[850px]:grid-cols-2 max-[480px]:gap-[18px]">
<div className="max-[850px]:col-span-full">
<div className="flex items-center gap-3 text-[22px] max-[480px]:text-lg font-extrabold tracking-[-.7px] leading-tight [&_img]:size-[58px] [&_img]:rounded-full [&_img]:object-contain [&_small]:block [&_small]:text-[11px] [&_small]:text-neutral-500 [&_small]:font-normal [&_small]:tracking-normal [&_small]:mt-1  text-brand">
<img src={settings.logo} alt="Brand logo" />Ekta Seat Lagbe?</div>
<p className="text-muted my-3 !text-white">One Dream. One Seat. One Destination.</p>
<p className="text-muted my-3">তোমার বিশ্ববিদ্যালয় ভর্তি প্রস্তুতির সঙ্গী।</p>
<div className="flex gap-2.5 flex-wrap my-[22px] [&_a]:size-[42px] [&_span]:size-[42px] [&_a]:border [&_span]:border [&_a]:border-[#444] [&_span]:border-[#444] [&_a]:rounded-full [&_span]:rounded-full [&_a]:grid [&_span]:grid [&_a]:place-items-center [&_span]:place-items-center [&_a]:text-brand [&_span]:text-brand [&_a:hover]:bg-brand [&_a:hover]:text-ink [&_svg]:size-[21px] [&_svg]:fill-current">
<a href={settings.facebook} target="_blank" rel="noopener noreferrer" title="Facebook" aria-label="Facebook">
<svg viewBox="0 0 24 24">
<path d="M14 22v-9h3l.5-4H14V7c0-1 .3-2 2-2h2V2H15c-3 0-5 2-5 5v2H7v4h3v9z">
</path>
</svg>
</a>
<a href={settings.youtube} target="_blank" rel="noopener noreferrer" title="YouTube" aria-label="YouTube">
<svg viewBox="0 0 24 24">
<path d="M23 7a4 4 0 0 0-3-3H4a4 4 0 0 0-3 3v10a4 4 0 0 0 3 3h16a4 4 0 0 0 3-3zM9 8l7 4-7 4z" fillRule="evenodd">
</path>
</svg>
</a>
<a href={settings.telegram} target="_blank" rel="noopener noreferrer" aria-label="Telegram" title="Telegram">
<svg viewBox="0 0 24 24">
<path d="M2 10 22 2l-4 20-6-5-3 3 1-7L19 5 7 12z">
</path>
</svg>
</a>
<a href={`mailto:${settings.email}`} title="Email" aria-label="Email">
<svg viewBox="0 0 24 24">
<rect x="2" y="4" width="20" height="16" rx="3" fill="none" stroke="currentColor" strokeWidth="2">
</rect>
<path d="m3 6 9 7 9-7" fill="none" stroke="currentColor" strokeWidth="2">
</path>
</svg>
</a>
<a href={`https://wa.me/${settings.whatsapp}`} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp" title="WhatsApp">
<svg viewBox="0 0 24 24">
<path d="M12 1a11 11 0 0 0-9.5 16.5L1 23l5.7-1.5A11 11 0 1 0 12 1zm0 2a9 9 0 1 1-4.8 16.6l-3.3.9.9-3.3A9 9 0 0 1 12 3zm-4 4c-2 1-1 5 2 8s7 4 8 2l.3-2-3-1-1 1c-2-1-3-2-4-4l1-1-1-3z">
</path>
</svg>
</a>
</div>
</div>
<div className="[&_a]:block [&_a]:text-[#ccc] [&_a]:my-2.5 [&_a]:text-sm [&_a:hover]:text-brand">
<h4 className="font-bold">Quick Links</h4>
<a href="#home">Home</a>
<a href="#batches">Our Batches</a>
<a href={resources.find(r=>r.kind==="routine")?.url||settings.telegram} target="_blank" rel="noopener noreferrer">Exam Routine</a>
<a href="#demo">Free Demo Exams</a>
<a href="#about">About Us</a>
</div>
<div className="[&_a]:block [&_a]:text-[#ccc] [&_a]:my-2.5 [&_a]:text-sm [&_a:hover]:text-brand">
<h4 className="font-bold">Get in Touch</h4>
<a href={`tel:+${settings.whatsapp}`}>{"+"+settings.whatsapp}</a>
<a href={`https://wa.me/${settings.whatsapp}`} target="_blank" rel="noopener noreferrer">WhatsApp Support ↗</a>
<a href={settings.telegram} target="_blank" rel="noopener noreferrer">Telegram ↗</a>
<a className="break-all" href={`mailto:${settings.email}`}>{settings.email}</a>
<p className="text-muted my-3">Bangladesh</p>
</div>
</div>
<div className="border-t border-[#333] text-[#aaa] text-xs pt-5 mt-[25px] flex justify-between gap-[15px] flex-wrap">
<span>© 2026 Ekta Seat Lagbe? All rights reserved.</span>
<span>Made for Future Publicians.</span>
</div>
</div>
</footer>
<a className="fixed bottom-5 right-5 size-14 bg-brand border-2 border-ink rounded-full grid place-items-center z-20 shadow-lg [&_svg]:size-[29px] [&_svg]:fill-current" href={`https://wa.me/${settings.whatsapp}`} aria-label="Chat on WhatsApp" target="_blank" rel="noopener noreferrer" title="WhatsApp support">
<svg viewBox="0 0 24 24">
<path d="M12 1a11 11 0 0 0-9.5 16.5L1 23l5.7-1.5A11 11 0 1 0 12 1zm0 2a9 9 0 1 1-4.8 16.6l-3.3.9.9-3.3A9 9 0 0 1 12 3zm-4 4c-2 1-1 5 2 8s7 4 8 2l.3-2-3-1-1 1c-2-1-3-2-4-4l1-1-1-3z">
</path>
</svg>
</a>
</>);}

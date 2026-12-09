export default function Home(){return (
<main>
<div className="bg-soft py-[72px] max-[850px]:py-10" id="home">
<div className="mx-auto max-w-[1240px] px-7 max-[480px]:px-[18px] grid grid-cols-2 items-center gap-12 max-[850px]:grid-cols-1">
<div>
<span className="text-[11px] font-extrabold tracking-[2px] uppercase">✳ Your admission journey starts here</span>
<h1 className="text-[clamp(40px,5.4vw,76px)] leading-[1.04] tracking-[-3px] max-[480px]:tracking-[-2px] my-[18px] font-extrabold [&_span]:bg-brand [&_span]:px-[5px]">Dream big.<br />Prepare <span>smart.</span>
</h1>
<h2 className="font-bold text-[clamp(26px,3vw,42px)] leading-[1.2] tracking-[-1px] my-3">একটা সিট, একটা স্বপ্ন।</h2>
<p className="text-muted my-3">পরিকল্পিত প্রস্তুতি, নিয়মিত পরীক্ষা এবং সঠিক দিকনির্দেশনা। স্বপ্নের পাবলিক বিশ্ববিদ্যালয়ে পৌঁছানোর যাত্রা শুরু হোক আমাদের সঙ্গে।</p>
<div className="flex gap-3 flex-wrap mt-[26px]">
<a className="inline-flex items-center justify-center px-[22px] py-[13px] rounded-[10px] font-bold text-sm border transition hover:-translate-y-0.5 bg-ink text-white border-ink" href="#batches">Explore Batches ↗</a>
<a className="inline-flex items-center justify-center px-[22px] py-[13px] rounded-[10px] font-bold text-sm border transition hover:-translate-y-0.5 bg-transparent text-ink border-[#bbb]" href="#demo">Try Free Demo ▷</a>
</div>
</div>
<div className="relative [&_img]:w-full [&_img]:block [&_img]:rounded-[26px] [&_img]:aspect-[5/4] [&_img]:object-cover [&_img]:shadow-xl">
<img src="/images/student.jpg" alt="পড়াশোনায় মনোযোগী একজন ভর্তিপ্রার্থী" />
<div className="absolute bottom-5 left-[18px] bg-white py-3 px-[18px] rounded-xl shadow-lg text-[13px] [&_b]:block [&_b]:text-[17px] max-[480px]:static max-[480px]:mt-3">
<b>Future Publician.</b>Today's Aspirant. Tomorrow's Publician.</div>
</div>
</div>
</div>
<div className="mx-auto max-w-[1240px] px-7 max-[480px]:px-[18px]">
<div className="grid grid-cols-4 py-[26px] border-b border-[#eee] max-[850px]:grid-cols-2 max-[850px]:gap-5">
<div className="text-center border-r border-[#ddd] last:border-0 max-[850px]:even:border-0 [&_b]:block [&_b]:text-[33px] [&_span]:text-[13px] [&_span]:text-muted">
<b>40+</b>
<span>Chapter Tests</span>
</div>
<div className="text-center border-r border-[#ddd] last:border-0 max-[850px]:even:border-0 [&_b]:block [&_b]:text-[33px] [&_span]:text-[13px] [&_span]:text-muted">
<b>57+</b>
<span>Total Exams</span>
</div>
<div className="text-center border-r border-[#ddd] last:border-0 max-[850px]:even:border-0 [&_b]:block [&_b]:text-[33px] [&_span]:text-[13px] [&_span]:text-muted">
<b>24h</b>
<span>Q&amp;A Support</span>
</div>
<div className="text-center border-r border-[#ddd] last:border-0 max-[850px]:even:border-0 [&_b]:block [&_b]:text-[33px] [&_span]:text-[13px] [&_span]:text-muted">
<b>৳199</b>
<span>Offer Price</span>
</div>
</div>
</div>
<section className="py-[66px] max-[850px]:py-[42px]" id="batches">
<div className="mx-auto max-w-[1240px] px-7 max-[480px]:px-[18px]">
<div className="mb-8 text-center">
<span className="text-[11px] font-extrabold tracking-[2px] uppercase">Our running batches</span>
<h2 className="font-bold text-[clamp(26px,3vw,42px)] leading-[1.2] tracking-[-1px] my-3">Find your next opportunity.</h2>
<p className="text-muted my-3">সঠিক পরিকল্পনায় শুরু হোক তোমার ভর্তি প্রস্তুতি।</p>
</div>
<div className="grid grid-cols-[.95fr_1.05fr] border border-[#dce4d7] rounded-3xl overflow-hidden max-[850px]:grid-cols-1 batch-panel">
<div className="batch-art bg-soft p-5 sm:p-7 flex flex-col justify-center gap-4">
<div className="flex items-center justify-between gap-2 flex-wrap">
<span className="inline-flex items-center gap-2 rounded-full bg-white border border-[#dce4d7] px-3 py-1 text-xs font-bold"><span className="admission-dot" aria-hidden="true" />Admission Open</span>
<span className="text-xs font-bold tracking-wider text-muted">GST · A UNIT</span>
</div>
<a href="/images/gst-batch.webp" target="_blank" rel="noopener noreferrer" className="poster-link relative block w-full rounded-2xl overflow-hidden shadow-lg aspect-video" aria-label="View full GST A Unit study desk image">
<img src="/images/gst-batch.webp" alt="Rainy night GST model test preparation with question paper, OMR sheet, pen, timer and sleeping cat" width={1439} height={810} loading="lazy" decoding="async" className="w-full h-full object-cover block" />
<span className="batch-glow" aria-hidden="true" />
<span className="batch-rain" aria-hidden="true" />
<span className="absolute right-3 top-3 bg-black/60 text-white rounded-lg p-2 grid place-items-center" aria-hidden="true"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M8 3H3v5M16 3h5v5M21 16v5h-5M3 16v5h5"/></svg></span>
</a>
<h3 className="text-xl sm:text-2xl font-extrabold tracking-tight leading-tight">GST A Unit Special Exam Batch</h3>
<div className="grid grid-cols-3 gap-2">
{[["57+","Total Exams"],["40+","Chapter Tests"],["24h","Q&A Support"]].map(([value,label])=><div key={label} className="batch-stat bg-white rounded-xl border border-[#dce4d7] py-3 px-1 text-center"><b className="block text-2xl leading-tight">{value}</b><span className="text-[11px] text-muted">{label}</span></div>)}
</div>
</div>
<div className="p-5 sm:p-7 lg:p-8 flex flex-col justify-center">
<span className="text-[11px] font-extrabold tracking-[2px] uppercase">Complete exam preparation</span>
<h2 className="font-bold text-[clamp(26px,3vw,42px)] leading-[1.2] tracking-[-1px] my-3">Everything in one batch.</h2>
<div className="grid grid-cols-2 gap-3 my-4 text-sm max-[480px]:grid-cols-1 [&_span]:before:content-['✓'] [&_span]:before:inline-grid [&_span]:before:place-items-center [&_span]:before:bg-soft [&_span]:before:size-[23px] [&_span]:before:rounded-full [&_span]:before:mr-2 [&_span]:before:font-bold">
<span>40+ Chapter-wise Tests</span>
<span>8 Paper Final Tests</span>
<span>4 Subject Final Tests</span>
<span>5 Model Tests</span>
<span>Important PDFs</span>
<span>Doubt Solving Group</span>
<span>24-Hour Q&amp;A Service</span>
<span>One-to-One Session</span>
</div>
<div className="bg-soft p-4 rounded-xl">
<b>FREE Special Model Tests</b>
<br />JU (A+D) · RU (C) · CU (A) · Agriculture</div>
<div className="flex items-center justify-between gap-[15px] border-t border-[#eee] pt-4 mt-4 [&_strong]:text-[40px] [&_del]:text-neutral-500 max-[480px]:flex-wrap">
<div>
<del>৳399</del> <strong>৳199</strong>
<br />Save ৳200</div>
<a className="inline-flex items-center justify-center px-[22px] py-[13px] rounded-[10px] font-bold text-sm border transition hover:-translate-y-0.5 bg-brand text-ink border-brand hover:bg-ink hover:text-white batch-enroll" href="https://wa.me/8801915746417" target="_blank" rel="noopener noreferrer">Enroll Now ↗</a>
</div>
</div>
</div>
</div>
</section>
<section className="bg-[#f6f8f4] py-[66px] max-[850px]:py-[42px]" id="resources">
<div className="mx-auto max-w-[1240px] px-7 max-[480px]:px-[18px]">
<div className="mb-8 text-center">
<span className="text-[11px] font-extrabold tracking-[2px] uppercase">Student resources</span>
<h2 className="font-bold text-[clamp(26px,3vw,42px)] leading-[1.2] tracking-[-1px] my-3">Everything you need.</h2>
<p className="text-muted my-3">তোমার প্রস্তুতির প্রয়োজনীয় সব তথ্য এক জায়গায়।</p>
</div>
<div className="grid grid-cols-3 gap-[18px] max-[850px]:grid-cols-2 max-[480px]:grid-cols-1">
<article className="bg-white border border-[#e1e6dd] p-[25px] rounded-2xl [&_i]:not-italic [&_i]:text-[25px] [&_i]:bg-soft [&_i]:size-12 [&_i]:grid [&_i]:place-items-center [&_i]:rounded-xl [&_h3]:mt-[14px] [&_h3]:mb-2 [&_p]:text-sm [&_a]:text-[13px] [&_a]:font-bold">
<i>▦</i>
<h3 className="font-bold text-lg">Exam Routine</h3>
<p className="text-muted my-3">সম্পূর্ণ পরীক্ষার সময়সূচি দেখে নাও।</p>
<a href="https://t.me/EktaSeatLagbe/3438" target="_blank" rel="noopener noreferrer">View Routine ↗</a>
</article>
<article className="bg-white border border-[#e1e6dd] p-[25px] rounded-2xl [&_i]:not-italic [&_i]:text-[25px] [&_i]:bg-soft [&_i]:size-12 [&_i]:grid [&_i]:place-items-center [&_i]:rounded-xl [&_h3]:mt-[14px] [&_h3]:mb-2 [&_p]:text-sm [&_a]:text-[13px] [&_a]:font-bold">
<i>✓</i>
<h3 className="font-bold text-lg">Free Demo Exams</h3>
<p className="text-muted my-3">ভর্তির আগে প্রশ্নের মান যাচাই করো।</p>
<a href="#demo">Explore Exams ↗</a>
</article>
<article className="bg-white border border-[#e1e6dd] p-[25px] rounded-2xl [&_i]:not-italic [&_i]:text-[25px] [&_i]:bg-soft [&_i]:size-12 [&_i]:grid [&_i]:place-items-center [&_i]:rounded-xl [&_h3]:mt-[14px] [&_h3]:mb-2 [&_p]:text-sm [&_a]:text-[13px] [&_a]:font-bold">
<i>↗</i>
<h3 className="font-bold text-lg">Exam Portal</h3>
<p className="text-muted my-3">নির্ধারিত ওয়েবসাইটে পরীক্ষা দাও।</p>
<small>Portal link pending</small>
</article>
<article className="bg-white border border-[#e1e6dd] p-[25px] rounded-2xl [&_i]:not-italic [&_i]:text-[25px] [&_i]:bg-soft [&_i]:size-12 [&_i]:grid [&_i]:place-items-center [&_i]:rounded-xl [&_h3]:mt-[14px] [&_h3]:mb-2 [&_p]:text-sm [&_a]:text-[13px] [&_a]:font-bold">
<i>♜</i>
<h3 className="font-bold text-lg">Results</h3>
<p className="text-muted my-3">প্রকাশিত পরীক্ষার ফলাফল ও আপডেট।</p>
<small>Result links pending</small>
</article>
<article className="bg-white border border-[#e1e6dd] p-[25px] rounded-2xl [&_i]:not-italic [&_i]:text-[25px] [&_i]:bg-soft [&_i]:size-12 [&_i]:grid [&_i]:place-items-center [&_i]:rounded-xl [&_h3]:mt-[14px] [&_h3]:mb-2 [&_p]:text-sm [&_a]:text-[13px] [&_a]:font-bold">
<i>◎</i>
<h3 className="font-bold text-lg">Notice Board</h3>
<p className="text-muted my-3">গুরুত্বপূর্ণ ঘোষণা ও আপডেট।</p>
<a href="https://t.me/EktaSeatLagbe" target="_blank" rel="noopener noreferrer">View Notices ↗</a>
</article>
<article className="bg-white border border-[#e1e6dd] p-[25px] rounded-2xl [&_i]:not-italic [&_i]:text-[25px] [&_i]:bg-soft [&_i]:size-12 [&_i]:grid [&_i]:place-items-center [&_i]:rounded-xl [&_h3]:mt-[14px] [&_h3]:mb-2 [&_p]:text-sm [&_a]:text-[13px] [&_a]:font-bold">
<i>☏</i>
<h3 className="font-bold text-lg">Student Support</h3>
<p className="text-muted my-3">আমাদের সঙ্গে যোগাযোগ করো।</p>
<a href="https://wa.me/8801915746417" target="_blank" rel="noopener noreferrer">WhatsApp ↗</a>
</article>
</div>
</div>
</section>
<section className="py-[66px] max-[850px]:py-[42px]" id="demo">
<div className="mx-auto max-w-[1240px] px-7 max-[480px]:px-[18px]">
<div className="mb-8">
<span className="text-[11px] font-extrabold tracking-[2px] uppercase">Experience before enrollment</span>
<h2 className="font-bold text-[clamp(26px,3vw,42px)] leading-[1.2] tracking-[-1px] my-3">Try our free demo exams.</h2>
<p className="text-muted my-3">ভর্তির আগে সম্পূর্ণ ফ্রিতে পরীক্ষা দিয়ে নিজের প্রস্তুতি যাচাই করো।</p>
</div>
<div className="flex items-center gap-[18px] border border-[#ddd] rounded-[14px] p-[18px] my-3 [&_h3]:m-0 [&_p]:m-0 max-[480px]:gap-2.5 max-[480px]:p-3">
<div className="bg-soft p-3 font-bold text-[23px] rounded-[10px]">01</div>
<div className="flex-1">
<h3 className="font-bold text-lg">GST A Unit — Demo Exam 01</h3>
<p className="text-muted my-3">Free access · Telegram</p>
</div>
<a className="inline-flex items-center justify-center px-[22px] py-[13px] rounded-[10px] font-bold text-sm border transition hover:-translate-y-0.5 bg-transparent text-ink border-[#bbb]" href="https://t.me/EktaSeatLagbe/3439" target="_blank" rel="noopener noreferrer">Start ↗</a>
</div>
<div className="flex items-center gap-[18px] border border-[#ddd] rounded-[14px] p-[18px] my-3 [&_h3]:m-0 [&_p]:m-0 max-[480px]:gap-2.5 max-[480px]:p-3">
<div className="bg-soft p-3 font-bold text-[23px] rounded-[10px]">02</div>
<div className="flex-1">
<h3 className="font-bold text-lg">GST A Unit — Demo Exam 02</h3>
<p className="text-muted my-3">Free access · Telegram</p>
</div>
<a className="inline-flex items-center justify-center px-[22px] py-[13px] rounded-[10px] font-bold text-sm border transition hover:-translate-y-0.5 bg-transparent text-ink border-[#bbb]" href="https://t.me/EktaSeatLagbe/3443" target="_blank" rel="noopener noreferrer">Start ↗</a>
</div>
<div className="flex items-center gap-[18px] border border-[#ddd] rounded-[14px] p-[18px] my-3 [&_h3]:m-0 [&_p]:m-0 max-[480px]:gap-2.5 max-[480px]:p-3">
<div className="bg-soft p-3 font-bold text-[23px] rounded-[10px]">03</div>
<div className="flex-1">
<h3 className="font-bold text-lg">GST A Unit — Demo Exam 03</h3>
<p className="text-muted my-3">Free access · Telegram</p>
</div>
<a className="inline-flex items-center justify-center px-[22px] py-[13px] rounded-[10px] font-bold text-sm border transition hover:-translate-y-0.5 bg-transparent text-ink border-[#bbb]" href="https://t.me/EktaSeatLagbe/3444" target="_blank" rel="noopener noreferrer">Start ↗</a>
</div>
</div>
</section>
<section className="bg-[#f6f8f4] py-[66px] max-[850px]:py-[42px]" id="about">
<div className="mx-auto max-w-[1240px] px-7 max-[480px]:px-[18px]">
<div className="mb-8 text-center">
<span className="text-[11px] font-extrabold tracking-[2px] uppercase">Why Ekta Seat Lagbe?</span>
<h2 className="font-bold text-[clamp(26px,3vw,42px)] leading-[1.2] tracking-[-1px] my-3">Prepare with purpose.</h2>
</div>
<div className="grid grid-cols-3 gap-[18px] max-[850px]:grid-cols-2 max-[480px]:grid-cols-1">
<article className="bg-white border border-[#e1e6dd] p-[25px] rounded-2xl [&_i]:not-italic [&_i]:text-[25px] [&_i]:bg-soft [&_i]:size-12 [&_i]:grid [&_i]:place-items-center [&_i]:rounded-xl [&_h3]:mt-[14px] [&_h3]:mb-2 [&_p]:text-sm [&_a]:text-[13px] [&_a]:font-bold">
<i>▤</i>
<h3 className="font-bold text-lg">Structured Preparation</h3>
<p className="text-muted my-3">Chapter-wise থেকে Full Model Test পর্যন্ত পরিকল্পিত পরীক্ষা।</p>
<small>
</small>
</article>
<article className="bg-white border border-[#e1e6dd] p-[25px] rounded-2xl [&_i]:not-italic [&_i]:text-[25px] [&_i]:bg-soft [&_i]:size-12 [&_i]:grid [&_i]:place-items-center [&_i]:rounded-xl [&_h3]:mt-[14px] [&_h3]:mb-2 [&_p]:text-sm [&_a]:text-[13px] [&_a]:font-bold">
<i>৳</i>
<h3 className="font-bold text-lg">Affordable Education</h3>
<p className="text-muted my-3">সাশ্রয়ী মূল্যে সম্পূর্ণ Exam Batch।</p>
<small>
</small>
</article>
<article className="bg-white border border-[#e1e6dd] p-[25px] rounded-2xl [&_i]:not-italic [&_i]:text-[25px] [&_i]:bg-soft [&_i]:size-12 [&_i]:grid [&_i]:place-items-center [&_i]:rounded-xl [&_h3]:mt-[14px] [&_h3]:mb-2 [&_p]:text-sm [&_a]:text-[13px] [&_a]:font-bold">
<i>♡</i>
<h3 className="font-bold text-lg">Academic Support</h3>
<p className="text-muted my-3">Doubt Solving, Q&amp;A ও One-to-One Session।</p>
<small>
</small>
</article>
</div>
</div>
</section>
<section className="py-[66px] max-[850px]:py-[42px]">
<div className="mx-auto max-w-[1240px] px-7 max-[480px]:px-[18px]">
<div className="grid grid-cols-[1fr_240px] gap-[30px] items-center bg-ink text-white rounded-3xl p-[42px] [&_h2]:text-brand [&_p]:text-[#ddd] [&_img]:w-full [&_img]:rounded-full max-[850px]:grid-cols-[1fr_140px] max-[480px]:grid-cols-1 max-[480px]:p-6 max-[480px]:[&_img]:max-w-40">
<div>
<span className="text-[11px] font-extrabold tracking-[2px] uppercase">Our exclusive student community</span>
<h2 className="font-bold text-[clamp(26px,3vw,42px)] leading-[1.2] tracking-[-1px] my-3">Future Publician.</h2>
<h3 className="font-bold text-lg">আজকের ভর্তিযোদ্ধা, আগামী দিনের Publician!</h3>
<p className="text-muted my-3">ভর্তি হওয়া শিক্ষার্থীদের জন্য আমাদের Exclusive Private Community।</p>
<a className="inline-flex items-center justify-center px-[22px] py-[13px] rounded-[10px] font-bold text-sm border transition hover:-translate-y-0.5 bg-brand text-ink border-brand" href="https://wa.me/8801915746417" target="_blank" rel="noopener noreferrer">Join Our Batch ↗</a>
</div>
<img loading="lazy" decoding="async" src="/images/community.jpg" alt="Future Publician community logo" />
</div>
</div>
</section>
<section className="py-[66px] max-[850px]:py-[42px]">
<div className="mx-auto max-w-[1240px] px-7 max-[480px]:px-[18px]">
<div className="mb-8 text-center">
<span className="text-[11px] font-extrabold tracking-[2px] uppercase">Get started</span>
<h2 className="font-bold text-[clamp(26px,3vw,42px)] leading-[1.2] tracking-[-1px] my-3">Your journey in 3 steps.</h2>
</div>
<div className="grid grid-cols-3 gap-[25px] max-[850px]:grid-cols-1">
<div className="border-t-[3px] border-brand pt-5 [&_b]:text-[30px]">
<b>01.</b>
<h3 className="font-bold text-lg">Explore the Batch</h3>
<p className="text-muted my-3">Course Details, Routine ও Free Demo Exam দেখে নাও।</p>
</div>
<div className="border-t-[3px] border-brand pt-5 [&_b]:text-[30px]">
<b>02.</b>
<h3 className="font-bold text-lg">Complete Enrollment</h3>
<p className="text-muted my-3">WhatsApp-এ যোগাযোগ করে bKash বা Nagad-এর মাধ্যমে ভর্তি হও।</p>
</div>
<div className="border-t-[3px] border-brand pt-5 [&_b]:text-[30px]">
<b>03.</b>
<h3 className="font-bold text-lg">Start Preparing</h3>
<p className="text-muted my-3">Future Publician Community-তে যুক্ত হয়ে প্রস্তুতি শুরু করো।</p>
</div>
</div>
</div>
</section>
<section className="bg-[#f6f8f4] [&_details]:border-b [&_details]:border-[#ddd] [&_details]:py-[18px] [&_summary]:cursor-pointer [&_summary]:font-bold py-[66px] max-[850px]:py-[42px]">
<div className="mx-auto max-w-[1240px] px-7 max-[480px]:px-[18px]">
<div className="mb-8 text-center">
<span className="text-[11px] font-extrabold tracking-[2px] uppercase">Frequently asked questions</span>
<h2 className="font-bold text-[clamp(26px,3vw,42px)] leading-[1.2] tracking-[-1px] my-3">Got questions?</h2>
</div>
<details>
<summary>ভর্তি ফি কত?</summary>
<p className="text-muted my-3">নিয়মিত ফি ৩৯৯ টাকা। অফার মূল্য ১৯৯ টাকা।</p>
</details>
<details>
<summary>ভর্তির আগে Demo Exam দিতে পারব?</summary>
<p className="text-muted my-3">হ্যাঁ, উপরে তিনটি Free Demo Exam-এর লিংক দেওয়া আছে।</p>
</details>
<details>
<summary>কীভাবে ভর্তি হব?</summary>
<p className="text-muted my-3">WhatsApp নম্বর 01915746417-এ যোগাযোগ করো।</p>
</details>
<details>
<summary>পরীক্ষা কোথায় হবে?</summary>
<p className="text-muted my-3">নির্ধারিত External Exam Website-এ পরীক্ষা অনুষ্ঠিত হবে।</p>
</details>
<details>
<summary>Free Special Model Tests কী কী?</summary>
<p className="text-muted my-3">JU (A+D), RU (C), CU (A) ও Agriculture।</p>
</details>
</div>
</section>
<section className="py-[66px] max-[850px]:py-[42px]">
<div className="mx-auto max-w-[1240px] px-7 max-[480px]:px-[18px]">
<div className="bg-brand rounded-3xl p-[42px] text-center max-[480px]:p-6">
<span className="text-[11px] font-extrabold tracking-[2px] uppercase">Your future starts today</span>
<h2 className="font-bold text-[clamp(26px,3vw,42px)] leading-[1.2] tracking-[-1px] my-3">Ready to become a Publician?</h2>
<p className="text-muted my-3">স্বপ্নের বিশ্ববিদ্যালয়ের প্রস্তুতি শুরু হোক আজ থেকেই।</p>
<a className="inline-flex items-center justify-center px-[22px] py-[13px] rounded-[10px] font-bold text-sm border transition hover:-translate-y-0.5 bg-ink text-white border-ink" href="https://wa.me/8801915746417" target="_blank" rel="noopener noreferrer">Enroll Now — ৳199 ↗</a>
</div>
</div>
</section>
</main>
);}

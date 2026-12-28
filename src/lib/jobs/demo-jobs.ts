import type { Job } from "./types";

const DAY_MS = 86_400_000;

function daysAgo(days: number): Date {
  return new Date(Date.now() - days * DAY_MS);
}

/**
 * Returns true when the URL query enables the local preview dataset (`?demo=1`).
 */
export function isDemoMode(searchParams: {
  get: (key: string) => string | null;
}): boolean {
  return searchParams.get("demo") === "1";
}

/**
 * Six candid, human Jordan & GCC sample roles for previewing The Seating Room
 * and Interview Room layouts without touching production Firestore.
 */
export const DEMO_JOBS: Job[] = [
  {
    id: "demo-executive-chef-amman",
    title: "Executive Chef, Design Boutique Hotel",
    titleAr: "شيف تنفيذي - فندق بوتيك",
    slug: "executive-chef-amman",
    category: "hospitality",
    location: "Amman, Jordan",
    employmentType: "full-time",
    companyName: "Confidential 5-Star Property",
    salary: "JOD 2,800 - 3,500 / month",
    shortDescription:
      "The dining room already has a waitlist. Now it needs a chef with a real point of view on Levantine food.",
    fullDescription: `
      <h2>The role</h2>
      <p>The dining room already has a waitlist. Now it needs a chef with a real point of view on Levantine food. An intimate, design-led boutique property in Amman wants an Executive Chef to shape its culinary identity across three distinct concepts alongside the General Manager and local growers.</p>
      <h2>What you will own</h2>
      <ul>
        <li>Set the menu direction, seasonal sourcing, and daily kitchen rhythm across the flagship restaurant, rooftop lounge, and private dining room.</li>
        <li>Coach and protect a 28-person brigade of chefs, stewards, and pastry specialists so great people want to stay.</li>
        <li>Run honest food cost, vendor negotiations, and inventory targets without quietly lowering ingredient quality.</li>
        <li>Keep hygiene, calm service pacing, and guest trust unshakeable on sold-out nights.</li>
      </ul>
      <h2>Who belongs in this seat</h2>
      <ul>
        <li>At least 8 years in demanding kitchens, with 3+ years leading as Executive Chef or Executive Sous Chef in luxury hospitality.</li>
        <li>Deep curiosity for Levantine ingredients paired with crisp modern technique.</li>
        <li>Steady energy during rush hour and a genuine habit of crediting your team.</li>
      </ul>
    `,
    fullDescriptionAr: `
      <h2>عن الوظيفة</h2>
      <p>قائمة الانتظار في المطعم ممتلئة بالفعل، والآن حان وقت شيف يملك رؤية حقيقية للمطبخ الشامي المعاصر. يبحث فندق بوتيك فاخر في عمّان عن شيف تنفيذي لقيادة ثلاثة مفاهيم ضيافة مميزة بالتعاون مع المدير العام والمزارعين والموردين المحليين.</p>
      <h2>المسؤوليات الرئيسية</h2>
      <ul>
        <li>إدارة العمليات اليومية للمطبخ وتطوير قوائم الطعام الموسمية لجميع المطاعم.</li>
        <li>قيادة وتدريب فريق مكوّن من 28 طاهياً ومختصاً في الحلويات بروح داعمة.</li>
        <li>متابعة تكاليف الطعام والتفاوض مع الموردين دون التنازل عن جودة المكونات.</li>
        <li>الالتزام بأعلى معايير السلامة الغذائية وهدوء الخدمة في الليالي المزدحمة.</li>
      </ul>
      <h2>لمن يناسب هذا المقعد؟</h2>
      <ul>
        <li>خبرة لا تقل عن 8 سنوات في المطابخ الفاخرة، منها 3 سنوات في دور قيادي.</li>
        <li>شغف بالمكونات الشامية مع إتقان التقنيات العالمية الحديثة.</li>
        <li>قيادة هادئة وقدرة حقيقية على بناء الفريق.</li>
      </ul>
    `,
    allowWhatsApp: true,
    allowEmail: true,
    allowBooking: false,
    createdAt: daysAgo(1),
    updatedAt: daysAgo(1),
    expiresAt: null,
    isActive: true,
  },
  {
    id: "demo-senior-product-designer-dubai",
    title: "Founding Product Designer",
    slug: "senior-product-designer-dubai",
    category: "design",
    location: "Dubai, UAE",
    employmentType: "full-time",
    companyName: "Series B Fintech",
    salary: "AED 24,000 - 30,000 / month",
    shortDescription:
      "Four designers, zero bureaucracy. Shape treasury and FX products used by 12,000 Gulf businesses every morning.",
    fullDescription: `
      <h2>The role</h2>
      <p>Four designers, zero bureaucracy. You will join a focused team building treasury and cross-border payment tools relied on by 12,000+ Gulf businesses every single morning. Based in Dubai with a sane hybrid rhythm: three days in the studio, two days wherever you think best.</p>
      <h2>What you will own</h2>
      <ul>
        <li>Drive discovery, flows, interaction craft, and sharp UI for multi-currency treasury and FX workflows.</li>
        <li>Work shoulder to shoulder with PMs and engineers from messy whiteboard sketch to shipped pixel.</li>
        <li>Evolve our shared design system so both Arabic (RTL) and English feel genuinely native, not mirrored as an afterthought.</li>
        <li>Sit down with real finance managers every two weeks to challenge our assumptions before we write code.</li>
      </ul>
      <h2>Who belongs in this seat</h2>
      <ul>
        <li>5+ years designing complex web or mobile products in fintech, SaaS, or serious B2B tools.</li>
        <li>A portfolio that walks through real decisions and trade-offs, not just glossy hero shots.</li>
        <li>Fluency in Figma, quick prototyping, and accessible component states.</li>
      </ul>
    `,
    allowWhatsApp: true,
    allowEmail: true,
    allowBooking: true,
    createdAt: daysAgo(3),
    updatedAt: daysAgo(3),
    expiresAt: null,
    isActive: true,
  },
  {
    id: "demo-regional-director-fb-operations",
    title: "Regional Director of F&B Operations",
    titleAr: "مدير إقليمي لعمليات الأغذية والمشروبات",
    slug: "regional-director-fb-operations",
    category: "fnb",
    location: "Riyadh, Saudi Arabia",
    employmentType: "full-time",
    companyName: "Hospitality Group",
    salary: "SAR 32,000 - 40,000 / month",
    shortDescription:
      "Fourteen busy rooms today, four flagship openings next year. Build the teams who keep the standards high.",
    fullDescription: `
      <h2>The role</h2>
      <p>Fourteen busy rooms today, four flagship openings next year. This Saudi hospitality group is growing fast and needs a grounded operator who cares just as much about people culture as store-level margin.</p>
      <h2>What you will own</h2>
      <ul>
        <li>Mentor area managers and venue general managers across Riyadh and Jeddah to hold consistent guest standards.</li>
        <li>Sharpen pre-opening playbooks, SOPs, and service training before the next four doors open.</li>
        <li>Lead honest P&amp;L reviews with finance and procurement without starving the guest experience.</li>
        <li>Bring the floor reality straight into executive leadership decisions.</li>
      </ul>
      <h2>Who belongs in this seat</h2>
      <ul>
        <li>10+ years running multi-unit F&amp;B operations across the GCC with real P&amp;L ownership.</li>
        <li>Strong command of both English and Arabic.</li>
        <li>A track record of building calm, resilient teams through rapid expansion.</li>
      </ul>
    `,
    fullDescriptionAr: `
      <h2>عن الوظيفة</h2>
      <p>أربعة عشر فرعاً نشطاً اليوم، وأربعة افتتاحات رئيسية العام القادم. تحتاج هذه المجموعة السعودية سريعة النمو إلى قائد عمليات يوازن بين ثقافة الفريق وربحية الفروع.</p>
      <h2>المسؤوليات الرئيسية</h2>
      <ul>
        <li>توجيه مديري المناطق ومديري الفروع في الرياض وجدة للحفاظ على معايير الضيافة.</li>
        <li>تطوير أدلة التشغيل والتدريب للفروع الأربعة الجديدة قبل الافتتاح.</li>
        <li>إدارة الأرباح والخسائر بوضوح بالتعاون مع فرق المالية والمشتريات.</li>
        <li>نقل واقع الفروع مباشرة إلى طاولة القيادة العليا.</li>
      </ul>
      <h2>لمن يناسب هذا المقعد؟</h2>
      <ul>
        <li>خبرة تزيد عن 10 سنوات في إدارة عدة فروع للأغذية والمشروبات في دول الخليج.</li>
        <li>إتقان اللغتين العربية والإنجليزية.</li>
        <li>سجل واضح في بناء فرق متماسكة خلال فترات النمو السريع.</li>
      </ul>
    `,
    allowWhatsApp: false,
    allowEmail: true,
    allowBooking: true,
    createdAt: daysAgo(5),
    updatedAt: daysAgo(5),
    expiresAt: null,
    isActive: true,
  },
  {
    id: "demo-fullstack-engineer-remote",
    title: "Senior Full-Stack Engineer (Next.js & TypeScript)",
    slug: "fullstack-engineer-remote",
    category: "tech",
    location: "Remote",
    employmentType: "full-time",
    companyName: "Growth-Stage SaaS",
    salary: "$4,500 - $6,000 / month",
    shortDescription:
      "Ship fast, reliable software with five senior engineers who hate pointless meetings and care deeply about craft.",
    fullDescription: `
      <h2>The role</h2>
      <p>Ship fast, reliable software with five senior engineers who hate pointless meetings and care deeply about craft. Work remotely from Jordan or anywhere in GMT+1 to GMT+4 with real autonomy over features from schema to UI.</p>
      <h2>What you will own</h2>
      <ul>
        <li>Build and refine TypeScript services, PostgreSQL queries, and crisp Next.js App Router views.</li>
        <li>Pair directly with design and customer success to kill annoying workflow friction fast.</li>
        <li>Write focused tests and give direct, generous code reviews.</li>
        <li>Keep observability, deploys, and page speed boringly dependable.</li>
      </ul>
      <h2>Who belongs in this seat</h2>
      <ul>
        <li>4+ years shipping production TypeScript and React products.</li>
        <li>Comfort moving smoothly between frontend polish and backend API design.</li>
        <li>Clear written thinking and strong follow-through in an async-friendly team.</li>
      </ul>
    `,
    allowWhatsApp: true,
    allowEmail: true,
    allowBooking: false,
    createdAt: daysAgo(9),
    updatedAt: daysAgo(9),
    expiresAt: null,
    isActive: true,
  },
  {
    id: "demo-brand-growth-lead-amman",
    title: "Brand & Launch Lead",
    titleAr: "قائد العلامة التجارية والإطلاق",
    slug: "brand-growth-lead-amman",
    category: "marketing",
    location: "Amman, Jordan",
    employmentType: "contract",
    companyName: "",
    salary: "",
    shortDescription:
      "Six months to take a beloved local brand across Jordan and Egypt, working side by side with the founders.",
    fullDescription: `
      <h2>The role</h2>
      <p>Six months to take a beloved local brand across Jordan and Egypt, working side by side with the founders. This is a hands-on contract role with a clear path to permanent once the expansion lands.</p>
      <h2>What you will own</h2>
      <ul>
        <li>Tighten brand voice and launch calendars in both Arabic and English.</li>
        <li>Direct paid social, creator partnerships, and retail launch moments people actually remember.</li>
        <li>Report weekly acquisition costs and retention signals straight, including what flopped.</li>
      </ul>
      <h2>Who belongs in this seat</h2>
      <ul>
        <li>5+ years in consumer brand building or growth marketing across the Levant or GCC.</li>
        <li>Equal comfort with creative taste and honest spreadsheet math.</li>
        <li>Ready to jump in within two to four weeks in Amman.</li>
      </ul>
    `,
    allowWhatsApp: false,
    allowEmail: true,
    allowBooking: false,
    createdAt: daysAgo(14),
    updatedAt: daysAgo(14),
    expiresAt: null,
    isActive: true,
  },
  {
    id: "demo-vip-cabin-operations-doha",
    title: "VIP Private Aviation Coordinator",
    slug: "vip-cabin-operations-doha",
    category: "aviation",
    location: "Doha, Qatar",
    employmentType: "full-time",
    companyName: "Private Aviation Operator",
    salary: "QAR 16,000 - 20,000 / month",
    shortDescription:
      "Quiet precision at 40,000 feet. Orchestrate bespoke cabins, crews, and last-minute principal requests out of Doha.",
    fullDescription: `
      <h2>The role</h2>
      <p>Quiet precision at 40,000 feet. An established private aviation operator in Doha needs a calm, detail-obsessed coordinator to make every charter departure feel effortless before the engines even turn on.</p>
      <h2>What you will own</h2>
      <ul>
        <li>Coordinate bespoke catering, florals, linens, and special guest requests across international stations.</li>
        <li>Sync flight dispatch, cabin crew, and ground handlers through tight last-minute schedule changes.</li>
        <li>Keep discreet preference notes and sharp vendor quality standards for repeat principals.</li>
      </ul>
      <h2>Who belongs in this seat</h2>
      <ul>
        <li>3+ years in VIP aviation, luxury hotel concierge, or private client operations.</li>
        <li>Unflappable judgment when timelines shift and total discretion always.</li>
        <li>Fluent English; Arabic is a big plus.</li>
      </ul>
    `,
    allowWhatsApp: false,
    allowEmail: true,
    allowBooking: false,
    createdAt: daysAgo(21),
    updatedAt: daysAgo(21),
    expiresAt: null,
    isActive: true,
  },
];

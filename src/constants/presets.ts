import {
  AccountProfile,
  AspectRatio,
  ContentType,
  HashtagSet,
  PostRecord,
  PostTemplate,
  ScriptTone,
} from '../types';

export interface SelectMeta<T extends string> {
  id: T;
  label: string;
  description: string;
  badge?: string;
}

export const CONTENT_TYPE_OPTIONS: SelectMeta<ContentType>[] = [
  {
    id: 'long_video',
    label: 'فيديو طويل',
    description: 'حلقات يوتيوب الكاملة وشروحات فيسبوك وتيليجرام',
    badge: '16:9',
  },
  {
    id: 'short_reel',
    label: 'ريلز وشورتس',
    description: 'مقاطع عمودية سريعة لـ Shorts وتيك توك وريلز',
    badge: '9:16',
  },
  {
    id: 'image',
    label: 'صورة مفردة',
    description: 'تصميم بصري أو غلاف إعلاني مع تعليق مخصص',
    badge: '1:1 / 9:16',
  },
  {
    id: 'carousel',
    label: 'كاروسيل (شرائح)',
    description: 'ألبوم صور متسلسل لإنستقرام وتيك توك وفيسبوك',
    badge: 'متعدد',
  },
  {
    id: 'text',
    label: 'منشور نصي',
    description: 'محتوى فكري أو نقاشي سريع لفيسبوك وX وتيليجرام',
    badge: 'نصي',
  },
  {
    id: 'link',
    label: 'مشاركة رابط',
    description: 'مقال أو منتج مع معاينة رابط واضحة',
    badge: 'رابط',
  },
];

export const SCRIPT_TONE_OPTIONS: SelectMeta<ScriptTone>[] = [
  {
    id: 'professional',
    label: 'احترافي موثوق',
    description: 'أسلوب رصين وواضح يناسب العلامات التجارية والشركات',
  },
  {
    id: 'energetic',
    label: 'حماسي سريع',
    description: 'إيقاع حيوي يجذب الانتباه في أول 3 ثوانٍ للريلز',
  },
  {
    id: 'storytelling',
    label: 'قصصي مؤثر',
    description: 'سرد إنساني يبني ارتباطاً عاطفياً مع الجمهور',
  },
  {
    id: 'educational',
    label: 'تعليمي مبسط',
    description: 'خطوات عملية واضحة تزيد الحفظ والمشاركة',
  },
  {
    id: 'marketing',
    label: 'تسويقي إقناعي',
    description: 'يركز على القيمة المضافة ودعوة اتخاذ الإجراء CTA',
  },
];

export const ASPECT_RATIO_OPTIONS: SelectMeta<AspectRatio>[] = [
  {
    id: '16:9',
    label: '16:9 أفقي عريض',
    description: 'المقاس القياسي لفيديوهات يوتيوب وصفحات فيسبوك',
    badge: '1920×1080',
  },
  {
    id: '9:16',
    label: '9:16 عمودي كامل',
    description: 'المقاس المثالي لـ TikTok وReels وShorts وSnapchat',
    badge: '1080×1920',
  },
  {
    id: '1:1',
    label: '1:1 مربع متوازن',
    description: 'الأفضل لمنشورات إنستقرام والكاروسيل والصور',
    badge: '1080×1080',
  },
];

export const DEFAULT_HASHTAG_SETS: HashtagSet[] = [
  {
    id: 'hs-tech',
    name: 'تقنية وذكاء اصطناعي',
    category: 'تقنية',
    tags: ['#الذكاء_الاصطناعي', '#تقنية', '#أدوات_رقمية', '#إنتاجية', '#تطوير_الذات'],
  },
  {
    id: 'hs-marketing',
    name: 'تسويق وصناعة المحتوى',
    category: 'تسويق',
    tags: ['#صناعة_المحتوى', '#تسويق_رقمي', '#ريادة_الأعمال', '#نمو_الحسابات', '#سوشيال_ميديا'],
  },
  {
    id: 'hs-education',
    name: 'تعليم وشروحات سريعة',
    category: 'تعليم',
    tags: ['#تعلم_بذكاء', '#شروحات', '#نصائح_يومية', '#مهارات_المستقبل', '#معرفة'],
  },
  {
    id: 'hs-ecommerce',
    name: 'إطلاق منتج وعروض',
    category: 'تجارة',
    tags: ['#إطلاق_جديد', '#جودة_عالية', '#تجارة_إلكترونية', '#عروض_خاصة', '#تسوق_الآن'],
  },
  {
    id: 'hs-story',
    name: 'قصص وبودكاست',
    category: 'إلهام',
    tags: ['#بودكاست_عربي', '#قصة_نجاح', '#إلهام', '#تجربة_واقعية', '#محتوى_هادف'],
  },
];

export const DEFAULT_POST_TEMPLATES: PostTemplate[] = [
  {
    id: 'tpl-product-launch',
    name: 'قالب إطلاق ميزة أو منتج جديد',
    category: 'تسويق',
    contentType: 'short_reel',
    tone: 'marketing',
    aspectRatio: '9:16',
    title: 'أخيراً وصل التحديث الذي طلبه الجميع 🚀',
    caption:
      'بعد أسابيع من العمل المتواصل، نكشف اليوم عن النسخة الجديدة المصممة لتوفير نصف وقتك اليومي.\n\nأبرز 3 مزايا ستحصل عليها فوراً:\n1️⃣ سرعة إنجاز مضاعفة بواجهة عربية صافية\n2️⃣ جدولة ونشر متزامن لجميع حساباتك\n3️⃣ تقارير أداء واضحة في شاشة واحدة',
    cta: 'جرّب النسخة الآن وأخبرنا بأكثر ميزة أعجبتك في التعليقات!',
    suggestedPlatforms: ['youtube', 'instagram', 'tiktok', 'facebook'],
    tags: ['#إطلاق_جديد', '#إنتاجية', '#صناعة_المحتوى'],
  },
  {
    id: 'tpl-quick-tutorial',
    name: 'قالب فيديو تعليمي في 60 ثانية',
    category: 'تعليم',
    contentType: 'long_video',
    tone: 'educational',
    aspectRatio: '16:9',
    title: '3 أخطاء تمنع انتشار محتواك (وكيف تصلحها اليوم)',
    caption:
      'في هذا الشرح العملي نستعرض أهم 3 أخطاء يقع فيها صناع المحتوى عند النشر المتعدد، مع خطوات تطبيقية سريعة لرفع معدل المشاهدات والاحتفاظ بالجمهور.',
    cta: 'احفظ المنشور للعودة إليه لاحقاً وشاركه مع صديق مهتم.',
    suggestedPlatforms: ['youtube', 'facebook', 'telegram'],
    tags: ['#شروحات', '#صناعة_المحتوى', '#نمو_الحسابات'],
  },
  {
    id: 'tpl-carousel-tips',
    name: 'قالب كاروسيل خطوات متسلسلة',
    category: 'إنستقرام',
    contentType: 'carousel',
    tone: 'professional',
    aspectRatio: '1:1',
    title: 'خارطة النشر الأسبوعي الذكي لـ 5 منصات',
    caption:
      'اسحب الشرائح لاكتشاف كيف توزع فكرة واحدة على مدار الأسبوع بدون إرهاق:\n• السبت: فيديو رئيسي عميق\n• الإثنين: مقطع ريلز مركز\n• الأربعاء: كاروسيل تلخيصي\n• الجمعة: سؤال تفاعلي للجمهور',
    cta: 'أي يوم تفضل فيه النشر عادة؟ شاركنا جدولك!',
    suggestedPlatforms: ['instagram', 'facebook', 'tiktok'],
    tags: ['#تسويق_رقمي', '#سوشيال_ميديا', '#تنظيم_الوقت'],
  },
  {
    id: 'tpl-story-post',
    name: 'قالب منشور قصصي ملهم',
    category: 'تفاعل',
    contentType: 'text',
    tone: 'storytelling',
    aspectRatio: '1:1',
    title: 'الدرس الأهم بعد نشر 100 حلقة متواصلة',
    caption:
      'عندما بدأنا لم تكن الأدوات مثالية ولا التفاعل فورياً، لكن الالتزام بالتحسين البسيط كل أسبوع صنع الفارق الحقيقي.\n\nالاستمرارية الهادئة تتفوق دائماً على الحماس المؤقت.',
    cta: 'ما العادة التي تتمنى الاستمرار عليها هذا الشهر؟',
    suggestedPlatforms: ['facebook', 'x', 'telegram'],
    tags: ['#قصة_نجاح', '#إلهام', '#محتوى_هادف'],
  },
];

export const SANDBOX_SAMPLE_COVERS: { id: string; label: string; url: string; ratio: AspectRatio }[] = [
  {
    id: 'cover-navy-studio',
    label: 'استوديو صناعة المحتوى (كحلي وسماوي)',
    ratio: '16:9',
    url:
      'data:image/svg+xml;utf8,' +
      encodeURIComponent(
        `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#0F2942"/><stop offset="60%" stop-color="#1A456E"/><stop offset="100%" stop-color="#0284C7"/></linearGradient></defs><rect width="1280" height="720" fill="url(#g)"/><circle cx="1050" cy="140" r="210" fill="#38BDF8" fill-opacity="0.16"/><circle cx="220" cy="600" r="240" fill="#7DD3FC" fill-opacity="0.1"/><rect x="110" y="130" width="1060" height="460" rx="38" fill="#FFFFFF" fill-opacity="0.06" stroke="#7DD3FC" stroke-opacity="0.3" stroke-width="2"/><text x="640" y="340" text-anchor="middle" fill="#F8FAFC" font-family="Cairo, sans-serif" font-size="62" font-weight="700">مُجمِّع المنصات الاحترافي</text><text x="640" y="425" text-anchor="middle" fill="#BAE6FD" font-family="Tajawal, sans-serif" font-size="34">نشر موحد • معاينة ذكية • إنتاجية فائقة</text></svg>`
      ),
  },
  {
    id: 'cover-vertical-reel',
    label: 'غلاف ريلز وشورتس عمودي 9:16',
    ratio: '9:16',
    url:
      'data:image/svg+xml;utf8,' +
      encodeURIComponent(
        `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 1280"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#0B1E33"/><stop offset="55%" stop-color="#143D66"/><stop offset="100%" stop-color="#0369A1"/></linearGradient></defs><rect width="720" height="1280" fill="url(#g)"/><circle cx="360" cy="480" r="220" fill="#38BDF8" fill-opacity="0.18"/><rect x="70" y="380" width="580" height="420" rx="44" fill="#FFFFFF" fill-opacity="0.08" stroke="#7DD3FC" stroke-opacity="0.32" stroke-width="2"/><text x="360" y="565" text-anchor="middle" fill="#FFFFFF" font-family="Cairo, sans-serif" font-size="54" font-weight="700">3 أسرار للنمو السريع</text><text x="360" y="645" text-anchor="middle" fill="#BAE6FD" font-family="Tajawal, sans-serif" font-size="30">في 45 ثانية فقط</text></svg>`
      ),
  },
  {
    id: 'cover-square-carousel',
    label: 'غلاف كاروسيل لؤلؤي مربع 1:1',
    ratio: '1:1',
    url:
      'data:image/svg+xml;utf8,' +
      encodeURIComponent(
        `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 900"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#E0F2FE"/><stop offset="100%" stop-color="#F8FAFC"/></linearGradient></defs><rect width="900" height="900" fill="url(#g)"/><rect x="64" y="64" width="772" height="772" rx="48" fill="#0F2942"/><circle cx="720" cy="200" r="140" fill="#38BDF8" fill-opacity="0.2"/><text x="450" y="420" text-anchor="middle" fill="#F8FAFC" font-family="Cairo, sans-serif" font-size="54" font-weight="700">دليل المحتوى المتكامل</text><text x="450" y="505" text-anchor="middle" fill="#7DD3FC" font-family="Tajawal, sans-serif" font-size="32">اسحب لليمين لقراءة الخطوات</text></svg>`
      ),
  },
];

export const INITIAL_ACCOUNTS: AccountProfile[] = [
  {
    id: 'acc-main-studio',
    name: 'استوديو آفاق الرقمية',
    handle: '@afaq.digital',
    role: 'القناة الرئيسية للتقنية وصناعة المحتوى',
    avatarInitials: 'آف',
    accentColor: '#0284C7',
    connectedPlatforms: ['youtube', 'facebook', 'instagram', 'tiktok', 'telegram'],
    followersCount: 184500,
    monthlyViews: 942000,
  },
  {
    id: 'acc-academy',
    name: 'أكاديمية مسار الإبداع',
    handle: '@masar.academy',
    role: 'حساب الدورات والشروحات التعليمية',
    avatarInitials: 'مس',
    accentColor: '#0F2942',
    connectedPlatforms: ['youtube', 'instagram', 'facebook', 'x'],
    followersCount: 67200,
    monthlyViews: 318400,
  },
];

function isoRelativeDays(daysOffset: number, hour = 18, minute = 0): string {
  const date = new Date();
  date.setDate(date.getDate() + daysOffset);
  date.setHours(hour, minute, 0, 0);
  return date.toISOString();
}

export function createInitialPosts(): PostRecord[] {
  return [
    {
      id: 'post-seed-1',
      accountId: 'acc-main-studio',
      title: 'كيف تبني نظام نشر يومي لجميع منصاتك في 15 دقيقة فقط',
      caption:
        'في هذه الحلقة نشرح منهجية العمل الموحد لتحويل الفكرة الواحدة إلى فيديو يوتيوب، ومقطع ريلز، ومنشور تفاعلي متزامن مع الحفاظ على أعلى جودة.',
      contentType: 'long_video',
      tone: 'educational',
      aspectRatio: '16:9',
      media: [
        {
          id: 'm-seed-1',
          name: 'حلقة-النظام-الموحد.mp4',
          kind: 'video',
          url: SANDBOX_SAMPLE_COVERS[0].url,
          sizeLabel: '48.2 MB',
        },
      ],
      thumbnailUrl: SANDBOX_SAMPLE_COVERS[0].url,
      hashtags: ['#صناعة_المحتوى', '#إنتاجية', '#يوتيوب'],
      platforms: ['youtube', 'facebook', 'telegram'],
      platformOverrides: {},
      mode: 'sandbox',
      status: 'published',
      publishedAt: isoRelativeDays(-2, 19, 30),
      createdAt: isoRelativeDays(-2, 18, 0),
      metrics: { views: 48200, likes: 3940, comments: 412, shares: 685 },
      deliveries: [
        {
          platform: 'youtube',
          status: 'published',
          formattedText: 'كيف تبني نظام نشر يومي لجميع منصاتك في 15 دقيقة فقط',
          externalUrl: 'https://youtube.com/watch?v=sandbox-demo-1',
          retryCount: 0,
          updatedAt: isoRelativeDays(-2, 19, 30),
        },
        {
          platform: 'facebook',
          status: 'published',
          formattedText: 'في هذه الحلقة نشرح منهجية العمل الموحد...',
          externalUrl: 'https://facebook.com/sandbox-demo-1',
          retryCount: 0,
          updatedAt: isoRelativeDays(-2, 19, 30),
        },
        {
          platform: 'telegram',
          status: 'published',
          formattedText: 'حلقة جديدة على القناة حول بناء نظام النشر اليومي',
          externalUrl: 'https://t.me/sandbox_demo/101',
          retryCount: 0,
          updatedAt: isoRelativeDays(-2, 19, 30),
        },
      ],
    },
    {
      id: 'post-seed-2',
      accountId: 'acc-main-studio',
      title: '3 أسرار تجعل المشاهد يكمل الفيديو للنهاية',
      caption:
        'الخطاف البصري في أول 3 ثوانٍ هو سر تضاعف المشاهدات في TikTok وInstagram Reels. طبّق هذه القاعدة في الفيديو القادم!',
      contentType: 'short_reel',
      tone: 'energetic',
      aspectRatio: '9:16',
      media: [
        {
          id: 'm-seed-2',
          name: 'ريلز-أسرار-الانتشار.mp4',
          kind: 'video',
          url: SANDBOX_SAMPLE_COVERS[1].url,
          sizeLabel: '14.6 MB',
        },
      ],
      thumbnailUrl: SANDBOX_SAMPLE_COVERS[1].url,
      hashtags: ['#ريلز', '#تيك_توك', '#نمو_الحسابات'],
      platforms: ['tiktok', 'instagram', 'youtube', 'facebook'],
      platformOverrides: {},
      mode: 'sandbox',
      status: 'scheduled',
      scheduledFor: isoRelativeDays(2, 20, 0),
      createdAt: isoRelativeDays(-1, 14, 0),
      metrics: { views: 0, likes: 0, comments: 0, shares: 0 },
      deliveries: [
        {
          platform: 'tiktok',
          status: 'scheduled',
          formattedText: 'الخطاف البصري في أول 3 ثوانٍ هو سر تضاعف المشاهدات...',
          retryCount: 0,
          updatedAt: isoRelativeDays(-1, 14, 0),
        },
        {
          platform: 'instagram',
          status: 'scheduled',
          formattedText: 'الخطاف البصري في أول 3 ثوانٍ هو سر تضاعف المشاهدات...',
          retryCount: 0,
          updatedAt: isoRelativeDays(-1, 14, 0),
        },
        {
          platform: 'youtube',
          status: 'scheduled',
          formattedText: '3 أسرار تجعل المشاهد يكمل الفيديو للنهاية #Shorts',
          retryCount: 0,
          updatedAt: isoRelativeDays(-1, 14, 0),
        },
        {
          platform: 'facebook',
          status: 'scheduled',
          formattedText: '3 أسرار تجعل المشاهد يكمل الفيديو للنهاية',
          retryCount: 0,
          updatedAt: isoRelativeDays(-1, 14, 0),
        },
      ],
    },
    {
      id: 'post-seed-3',
      accountId: 'acc-main-studio',
      title: 'خطة المحتوى الأسبوعية في 5 بطاقات مركزة',
      caption:
        'كيف تحول فكرة رئيسية واحدة إلى جدول متكامل يغطي كل المنصات بدون ضغط أو تكرار ممل.',
      contentType: 'carousel',
      tone: 'professional',
      aspectRatio: '1:1',
      media: [
        {
          id: 'm-seed-3a',
          name: 'شريحة-1.png',
          kind: 'image',
          url: SANDBOX_SAMPLE_COVERS[2].url,
          sizeLabel: '1.2 MB',
        },
        {
          id: 'm-seed-3b',
          name: 'شريحة-2.png',
          kind: 'image',
          url: SANDBOX_SAMPLE_COVERS[0].url,
          sizeLabel: '1.1 MB',
        },
      ],
      thumbnailUrl: SANDBOX_SAMPLE_COVERS[2].url,
      hashtags: ['#كاروسيل', '#تسويق_رقمي', '#سوشيال_ميديا'],
      platforms: ['instagram', 'facebook', 'tiktok'],
      platformOverrides: {},
      mode: 'sandbox',
      status: 'failed',
      createdAt: isoRelativeDays(-1, 11, 20),
      metrics: { views: 14100, likes: 1120, comments: 89, shares: 164 },
      deliveries: [
        {
          platform: 'instagram',
          status: 'published',
          formattedText: 'كيف تحول فكرة رئيسية واحدة إلى جدول متكامل...',
          externalUrl: 'https://instagram.com/p/sandbox-demo-3',
          retryCount: 0,
          updatedAt: isoRelativeDays(-1, 11, 22),
        },
        {
          platform: 'facebook',
          status: 'published',
          formattedText: 'كيف تحول فكرة رئيسية واحدة إلى جدول متكامل...',
          externalUrl: 'https://facebook.com/sandbox-demo-3',
          retryCount: 0,
          updatedAt: isoRelativeDays(-1, 11, 22),
        },
        {
          platform: 'tiktok',
          status: 'failed',
          formattedText: 'كيف تحول فكرة رئيسية واحدة إلى جدول متكامل...',
          errorMessage: 'انتهت مهلة الاتصال المؤقتة بخادم TikTok Content API (504). جاهز لإعادة المحاولة الفورية.',
          retryCount: 1,
          updatedAt: isoRelativeDays(-1, 11, 23),
        },
      ],
    },
    {
      id: 'post-seed-4',
      accountId: 'acc-main-studio',
      title: 'ملخص أدوات الذكاء الاصطناعي لصناع المحتوى 2026',
      caption:
        'مقال تفاعلي يجمع أفضل الأدوات المجانية والاحترافية لكتابة السكربت وتوليد الصور المصغرة بدقة عالية.',
      linkUrl: 'https://afaq.digital/ai-tools-2026',
      contentType: 'link',
      tone: 'marketing',
      aspectRatio: '16:9',
      media: [],
      thumbnailUrl: SANDBOX_SAMPLE_COVERS[0].url,
      hashtags: ['#الذكاء_الاصطناعي', '#أدوات_رقمية'],
      platforms: ['facebook', 'x', 'telegram'],
      platformOverrides: {},
      mode: 'sandbox',
      status: 'scheduled',
      scheduledFor: isoRelativeDays(5, 17, 30),
      createdAt: isoRelativeDays(0, 9, 0),
      metrics: { views: 0, likes: 0, comments: 0, shares: 0 },
      deliveries: [
        {
          platform: 'facebook',
          status: 'scheduled',
          formattedText: 'ملخص أدوات الذكاء الاصطناعي لصناع المحتوى 2026',
          retryCount: 0,
          updatedAt: isoRelativeDays(0, 9, 0),
        },
        {
          platform: 'x',
          status: 'scheduled',
          formattedText: 'ملخص أدوات الذكاء الاصطناعي لصناع المحتوى 2026 #الذكاء_الاصطناعي',
          retryCount: 0,
          updatedAt: isoRelativeDays(0, 9, 0),
        },
        {
          platform: 'telegram',
          status: 'scheduled',
          formattedText: 'ملخص أدوات الذكاء الاصطناعي لصناع المحتوى 2026',
          retryCount: 0,
          updatedAt: isoRelativeDays(0, 9, 0),
        },
      ],
    },
    {
      id: 'post-seed-5',
      accountId: 'acc-academy',
      title: 'مقدمة مسار احتراف التصميم والمونتاج السريع',
      caption:
        'الدرس الافتتاحي للدورة الجديدة: كيف تصمم هوية بصرية متماسكة تجعل محتواك معروفاً من النظرة الأولى.',
      contentType: 'long_video',
      tone: 'educational',
      aspectRatio: '16:9',
      media: [
        {
          id: 'm-seed-5',
          name: 'الدرس-الأول.mp4',
          kind: 'video',
          url: SANDBOX_SAMPLE_COVERS[0].url,
          sizeLabel: '62.0 MB',
        },
      ],
      thumbnailUrl: SANDBOX_SAMPLE_COVERS[0].url,
      hashtags: ['#تعلم_بذكاء', '#تصميم', '#مهارات_المستقبل'],
      platforms: ['youtube', 'facebook'],
      platformOverrides: {},
      mode: 'sandbox',
      status: 'published',
      publishedAt: isoRelativeDays(-4, 16, 0),
      createdAt: isoRelativeDays(-4, 15, 20),
      metrics: { views: 22900, likes: 1850, comments: 204, shares: 310 },
      deliveries: [
        {
          platform: 'youtube',
          status: 'published',
          formattedText: 'مقدمة مسار احتراف التصميم والمونتاج السريع',
          externalUrl: 'https://youtube.com/watch?v=sandbox-academy-1',
          retryCount: 0,
          updatedAt: isoRelativeDays(-4, 16, 0),
        },
        {
          platform: 'facebook',
          status: 'published',
          formattedText: 'الدرس الافتتاحي للدورة الجديدة...',
          externalUrl: 'https://facebook.com/sandbox-academy-1',
          retryCount: 0,
          updatedAt: isoRelativeDays(-4, 16, 0),
        },
      ],
    },
  ];
}

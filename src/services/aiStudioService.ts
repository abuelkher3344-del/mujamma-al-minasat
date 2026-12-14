import { GoogleGenAI } from '@google/genai';
import {
  AIGeneratedPackage,
  AIHookIdea,
  AIRepurposedPack,
  AIVisualPrompt,
  AspectRatio,
  ContentDialect,
  ContentLength,
  ContentType,
  ScriptTone,
  TargetAudience,
} from '../types';

export function calculateArabicReadingStats(text: string): {
  wordCount: number;
  estimatedSeconds: number;
  estimatedDurationLabel: string;
} {
  const words = text
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  const wordCount = words.length;
  const estimatedSeconds = Math.max(5, Math.round((wordCount / 135) * 60));
  const mins = Math.floor(estimatedSeconds / 60);
  const secs = estimatedSeconds % 60;
  const estimatedDurationLabel =
    mins > 0 ? `${mins} د ${secs > 0 ? `و ${secs} ث` : ''}`.trim() : `${secs} ثانية`;
  return { wordCount, estimatedSeconds, estimatedDurationLabel };
}

const TONE_LABELS: Record<ScriptTone, string> = {
  professional: 'احترافي موثوق ومركز',
  energetic: 'مشوق وحماسي سريع الإيقاع',
  educational: 'تعليمي مبسط وعملي',
  storytelling: 'قصصي درامي مؤثر',
  marketing: 'تسويقي بيعي مقنع',
  modern_youth: 'شبابي عصري حيوي',
};

const LENGTH_LABELS: Record<ContentLength, string> = {
  '15s': '15 ثانية (سريع جداً ومكثف، حوالي 35 كلمة)',
  '30s': '30 ثانية (ريلز وشورتس قياسي، حوالي 70 كلمة)',
  '60s': '60 ثانية (دقيقة كاملة متكاملة، حوالي 135 كلمة)',
  '3m': '3 دقائق (حلقة شرح عميقة، حوالي 380 كلمة)',
  long_post: 'بوست طويل احترافي (مقال منصات متكامل)',
  thread: 'ثريد متسلسل (5 إلى 7 تغريدات مرقمة)',
};

const AUDIENCE_LABELS: Record<TargetAudience, string> = {
  entrepreneurs: 'رواد الأعمال وأصحاب المشاريع',
  shoppers: 'المتسوقون والعملاء الباحثون عن قيمة',
  students: 'الطلاب والمتعلمون',
  creators: 'صناع المحتوى والمسوقون',
  general_gulf_arab: 'جمهور عام خليجي وعربي',
};

const DIALECT_LABELS: Record<ContentDialect, string> = {
  modern_arabic: 'العربية الفصحى العصرية الواضحة',
  gulf_saudi: 'اللهجة السعودية / الخليجية البيضاء الجذابة',
  egyptian: 'اللهجة المصرية العصرية القريبة من الجمهور',
  english: 'English (Modern, crisp social media copy)',
};

function buildLocalHookIdeas(
  topic: string,
  tone: ScriptTone,
  dialect: ContentDialect,
): AIHookIdea[] {
  if (dialect === 'english') {
    return [
      {
        id: 'hook-1',
        style: 'Curiosity Shock',
        text: `Stop scrolling! Almost everyone gets "${topic}" completely wrong — here is the 30-second fix.`,
      },
      {
        id: 'hook-2',
        style: 'Direct Benefit',
        text: `If you want 3x better results with "${topic}" without burning hours every week, watch this till the end.`,
      },
      {
        id: 'hook-3',
        style: 'Story Hook',
        text: `Last month we tested 5 approaches to "${topic}", and only one outperformed everything else.`,
      },
    ];
  }

  if (dialect === 'gulf_saudi') {
    return [
      {
        id: 'hook-1',
        style: 'صدمة فضول',
        text: `لحظة! لو للحين تسوي "${topic}" بالطريقة التقليدية، ترى فاتك نص النتيجة! شوف الطريقة الصح.`,
      },
      {
        id: 'hook-2',
        style: 'فائدة مباشرة',
        text: `تبغى نتائج مضاعفة في "${topic}" بأقل وقت وجهد؟ ركّز معي في الثلاث خطوات الجاية.`,
      },
      {
        id: 'hook-3',
        style: 'سرد واقعي',
        text: `قبل فترة جربنا أكثر من أسلوب في "${topic}"، والسر اللي فرق معنا فعلاً كان أبسط مما تتخيل!`,
      },
    ];
  }

  if (dialect === 'egyptian') {
    return [
      {
        id: 'hook-1',
        style: 'خطف انتباه',
        text: `استنى ثانية! لو لسه بتعمل "${topic}" بالطريقة القديمة، يبقى الفيديو ده هيوفر عليك وقت ومجهود رهيب.`,
      },
      {
        id: 'hook-2',
        style: 'وعد واضح',
        text: `إزاي تضاعف نتايجك في "${topic}" في خطوات بسيطة تطبقها النهارده فوراً؟ تعالى أقولك السر.`,
      },
      {
        id: 'hook-3',
        style: 'قصة قصيرة',
        text: `في الأول كنت فاكر "${topic}" محتاج تعقيد كبير، لحد ما جربنا التعديل البسيط ده والفرق كان خيالي!`,
      },
    ];
  }

  const toneTag = tone === 'modern_youth' ? 'بأسلوب عصري سريع' : 'بصيغة قوية';
  return [
    {
      id: 'hook-1',
      style: `سؤال استفزازي (${toneTag})`,
      text: `توقف لحظة! لماذا ينجح 10% فقط في "${topic}" بينما يكرر الباقون نفس الخطأ كل يوم؟`,
    },
    {
      id: 'hook-2',
      style: 'نتيجة ملموسة',
      text: `إليك الطريقة العملية لإتقان "${topic}" ومضاعفة نتائجك خلال وقت قياسي دون أي تعقيد.`,
    },
    {
      id: 'hook-3',
      style: 'حكاية تحوّل',
      text: `قبل عدة أسابيع غيّرنا تفصيلاً واحداً فقط في "${topic}"، وكانت النتيجة قفزة لم نتوقعها أبداً.`,
    },
  ];
}

function buildLocalSmartPackage(params: {
  topic: string;
  contentType: ContentType;
  tone: ScriptTone;
  aspectRatio: AspectRatio;
  length: ContentLength;
  audience: TargetAudience;
  dialect: ContentDialect;
}): AIGeneratedPackage {
  const cleanTopic = params.topic.trim() || 'مضاعفة التفاعل والانتشار عبر منصات التواصل';
  const hooks = buildLocalHookIdeas(cleanTopic, params.tone, params.dialect);
  const primaryHook = hooks[0].text;
  const audienceLabel = AUDIENCE_LABELS[params.audience];

  let body = '';
  let cta = '';

  if (params.dialect === 'english') {
    body = [
      `Tailored for ${audienceLabel}: mastering "${cleanTopic}" comes down to three high-leverage moves.`,
      `1) Nail the first 3 seconds with clarity and visual contrast.`,
      `2) Deliver one actionable takeaway per section instead of generic fluff.`,
      `3) Adapt ratio and caption rhythm natively for every platform.`,
    ].join('\n\n');
    cta = 'Save this post for your next workflow and drop your favorite tip in the comments!';
  } else if (params.dialect === 'gulf_saudi') {
    body = [
      `المحتوى هذا موجه خصيصاً لـ ${audienceLabel}: عشان تضبط "${cleanTopic}" صح، امشِ على هالقاعدة:`,
      `1️⃣ وضوح الفكرة من أول ثانية بدون مقدمات طويلة.`,
      `2️⃣ قدّم خطوة تطبيقية وحدة يقدر المتابع ينفذها اليوم فوراً.`,
      `3️⃣ نسّق المقاس والنص على حسب المنصة عشان الخوارزمية تدعمك.`,
    ].join('\n\n');
    cta = 'احفظ المقطع عندك للرجعة السريعة، واكتب لي في التعليقات وش أكثر تحدي يواجهك!';
  } else if (params.dialect === 'egyptian') {
    body = [
      `الكلام ده مهم جداً لـ ${audienceLabel}: علشان تطلع بأعلى نتيجة من "${cleanTopic}" ركز في 3 حاجات:`,
      `1️⃣ ادخل في المفيد من أول 3 ثواني وبلاش مقدمات مملة.`,
      `2️⃣ قدّم مثال عملي حقيقي يلمس مشكلة الجمهور بشكل مباشر.`,
      `3️⃣ اختم بسؤال ذكي يخلي الناس تشارك برأيها في الكومنتات.`,
    ].join('\n\n');
    cta = 'اعمل Save للفيديو علشان ترجعله وقت التنفيذ، واكتبلي رأيك تحت في الكومنتات!';
  } else {
    body =
      params.length === 'thread'
        ? [
            `1/5 لماذا أصبح "${cleanTopic}" أولوية قصوى لـ ${audienceLabel} في 2026؟ التفاصيل في هذا الثريد المختصر 🧵`,
            `2/5 الخطأ الأول: النشر العشوائي دون تكييف الرسالة والمقاس لكل منصة.`,
            `3/5 الخطوة الذكية: البدء بفكرة جوهرية واحدة وتفريعها إلى فيديو قصير ومنشور تحليلي.`,
            `4/5 الأداة الأهم: قياس الأداء وتكرار الصيغ التي حققت أعلى حفظ ومشاركة.`,
            `5/5 الخلاصة: الاستمرارية الذكية تتفوق دائماً على العمل العشوائي المكثف.`,
          ].join('\n\n')
        : [
            `في هذا المحتوى المخصص لـ ${audienceLabel} نضع بين يديك خلاصة "${cleanTopic}" بأسلوب ${TONE_LABELS[params.tone]}:`,
            `أولاً — التأسيس والتركيز: حدد الفائدة الواحدة التي تغير يوم جمهورك واجعلها محور الرسالة.`,
            `ثانياً — التنفيذ البصري والنصي: اعتمد إيقاعاً واضحاً وفواصل مريحة تجذب الانتباه وتزيد مدة المشاهدة.`,
            `ثالثاً — التوزيع الذكي: انشر المحتوى بالصيغة الأنسب لكل منصة وتابع التفاعل لتطوير النسخ القادمة.`,
          ].join('\n\n');

    cta =
      params.tone === 'marketing'
        ? 'ابدأ التطبيق الآن عبر الرابط المرفق، واحفظ المنشور للعودة إليه في حملتك القادمة!'
        : 'احفظ المنشور للرجوع إليه لاحقاً، وشاركنا في التعليقات الخطوة التي ستبدأ بها اليوم.';
  }

  const fullScript = `🎬 الجملة الخطافية (Hook — أول 3 ثوانٍ):\n${primaryHook}\n\n📝 صلب الموضوع (${LENGTH_LABELS[params.length]}):\n${body}\n\n📣 دعوة لاتخاذ إجراء (CTA):\n${cta}`;
  const stats = calculateArabicReadingStats(`${primaryHook} ${body} ${cta}`);

  const topicTag = `#${cleanTopic
    .replace(/[^\p{L}\p{N}\s]/gu, '')
    .trim()
    .split(/\s+/)
    .slice(0, 3)
    .join('_')}`;

  const hashtags =
    params.dialect === 'english'
      ? ['#ContentCreator', '#DigitalGrowth', '#SocialMediaStrategy', '#AIWorkflow', '#ReelsTips', '#Marketing2026']
      : Array.from(
          new Set([
            topicTag.length > 2 ? topicTag : '#صناعة_المحتوى',
            '#محتوى_عربي',
            '#تسويق_رقمي',
            '#نمو_الحسابات',
            '#إنتاجية',
            '#نصائح_يومية',
          ]),
        );

  const keywords =
    params.dialect === 'english'
      ? [cleanTopic, 'content strategy', 'hook ideas', 'social media growth', 'creator tools', 'SEO workflow']
      : [cleanTopic, 'صناعة المحتوى', 'زيادة التفاعل', 'جملة خطافية', 'تحسين السيو', 'استراتيجية النشر'];

  const visualPrompts: AIVisualPrompt[] = [
    {
      id: 'vp-1',
      title: 'استوديو إنديجو وزمردي فاخر (Studio Pro)',
      promptAr: `خلفية استوديو عصرية فخمة لموضوع "${cleanTopic}" بإضاءة بنفسجية داكنة ولمسات زمردية مشرقة ومساحة نظيفة للخط العربي`,
      promptEn: `Ultra sleek modern creator studio background for "${cleanTopic}", midnight slate with deep indigo and luminous emerald rim lighting, glassmorphic depth, clean space for bold typography, no text`,
      recommendedRatio: params.aspectRatio,
    },
    {
      id: 'vp-2',
      title: 'لقطة درامية عالية التباين',
      promptAr: `مشهد بصري مشوّق وعالي التباين يبرز فكرة "${cleanTopic}" بتدرجات عميقة ومساحة واضحة للعنوان`,
      promptEn: `High-contrast editorial studio photography aesthetic representing "${cleanTopic}", dramatic spotlight on dark slate backdrop, sharp depth of field, clean center space, no text`,
      recommendedRatio: params.aspectRatio,
    },
    {
      id: 'vp-3',
      title: 'تصميم ريلز وشورتس عمودي 9:16',
      promptAr: `خلفية عمودية جذابة لمحتوى "${cleanTopic}" بتدرج لوني حيوي مناسب للريلز وتيك توك`,
      promptEn: `Vibrant vertical 9:16 social media background for "${cleanTopic}", smooth indigo to cyan and emerald ambient glow, crisp minimalist shapes, no text`,
      recommendedRatio: '9:16',
    },
  ];

  return {
    topic: cleanTopic,
    tone: params.tone,
    contentType: params.contentType,
    aspectRatio: params.aspectRatio,
    length: params.length,
    audience: params.audience,
    dialect: params.dialect,
    source: 'local_engine',
    script: {
      hook: primaryHook,
      body,
      cta,
      fullScript,
      ...stats,
    },
    hookIdeas: hooks,
    platformTitles: {
      youtube: `${cleanTopic} | الدليل العملي الكامل خطوة بخطوة`,
      tiktok: `السر الذي غيّر كل شيء في ${cleanTopic} ⚡`,
      instagram: `${cleanTopic}: خلاصة مركزة للحفظ والمشاركة`,
      facebook: `كيف تحقق أفضل نتائج في ${cleanTopic} بدون تعقيد؟`,
      x: `أهم 3 نقاط في ${cleanTopic} — خلاصة سريعة 👇`,
    },
    seoDescription: {
      youtube: `في هذا الفيديو الموجه لـ ${audienceLabel} نستعرض خطوة بخطوة كل ما تحتاجه حول ${cleanTopic}.\n\n📌 فصول الفيديو:\n00:00 الهوك والمقدمة\n00:20 الأساس العملي\n01:05 خطوات التطبيق السريع\n02:15 الخلاصة والدعوة للتفاعل\n\n${hashtags.join(' ')}`,
      social: `${primaryHook}\n\n${body}\n\n${cta}\n\n${hashtags.join(' ')}`,
    },
    keywords,
    hashtags,
    visualPrompts,
  };
}

function extractTextFromInteraction(interaction: {
  output_text?: string | null;
  steps?: Array<{
    type?: string;
    content?: Array<{ type?: string; text?: string }>;
  }>;
}): string {
  if (interaction.output_text && interaction.output_text.trim()) {
    return interaction.output_text;
  }
  const chunks: string[] = [];
  for (const step of interaction.steps ?? []) {
    if (step.type === 'model_output') {
      for (const item of step.content ?? []) {
        if (item.type === 'text' && item.text) {
          chunks.push(item.text);
        }
      }
    }
  }
  return chunks.join('\n').trim();
}

interface GeminiRawPayload {
  hook?: string;
  hookIdeas?: string[];
  body?: string;
  cta?: string;
  titles?: {
    youtube?: string;
    tiktok?: string;
    instagram?: string;
    facebook?: string;
    x?: string;
  };
  youtubeDescription?: string;
  socialDescription?: string;
  keywords?: string[];
  hashtags?: string[];
  visualPrompts?: {
    title?: string;
    promptAr?: string;
    promptEn?: string;
  }[];
}

export async function generateAIContentPackage(params: {
  topic: string;
  contentType: ContentType;
  tone: ScriptTone;
  aspectRatio: AspectRatio;
  length: ContentLength;
  audience: TargetAudience;
  dialect: ContentDialect;
  geminiApiKey?: string;
}): Promise<AIGeneratedPackage> {
  const key = params.geminiApiKey?.trim();
  if (!key) {
    return buildLocalSmartPackage(params);
  }

  const ai = new GoogleGenAI({ apiKey: key });
  const prompt = `أنت خبير أول في كتابة السكربتات وصناعة المحتوى وتحسين محركات البحث (SEO).
أنشئ حزمة محتوى احترافية مطابقة بدقة للمعايير التالية:
- الموضوع: "${params.topic.trim()}"
- النبرة والأسلوب: ${TONE_LABELS[params.tone]}
- طول المحتوى المطلوب: ${LENGTH_LABELS[params.length]}
- الجمهور المستهدف: ${AUDIENCE_LABELS[params.audience]}
- اللغة واللهجة المطلوبة: ${DIALECT_LABELS[params.dialect]}
- مقاس التصميم: ${params.aspectRatio}

أعد JSON مطابق للمخطط فقط:
- hook: جملة خطافية قوية لأول 3 ثوانٍ باللهجة المحددة.
- hookIdeas: مصفوفة من 3 أفكار هوك بديلة ومختلفة الزاوية.
- body: صلب الموضوع متناسب مع الطول والجمهور والمنصات.
- cta: دعوة واضحة لاتخاذ إجراء.
- titles: عناوين مخصصة لكل من youtube, tiktok, instagram, facebook, x.
- youtubeDescription: وصف SEO لليوتيوب.
- socialDescription: وصف جاهز لمنصات التواصل.
- keywords: 6 كلمات مفتاحية.
- hashtags: 6 وسوم تبدأ بـ #.
- visualPrompts: 3 مقترحات بصرية للغلاف (title, promptAr, promptEn بدون أي نصوص داخل الصورة).`;

  const response = await ai.interactions.create({
    model: 'gemini-4-hydrogen',
    input: prompt,
    response_format: {
      type: 'text',
      mime_type: 'application/json',
      schema: {
        type: 'object',
        properties: {
          hook: { type: 'string' },
          hookIdeas: { type: 'array', items: { type: 'string' } },
          body: { type: 'string' },
          cta: { type: 'string' },
          titles: {
            type: 'object',
            properties: {
              youtube: { type: 'string' },
              tiktok: { type: 'string' },
              instagram: { type: 'string' },
              facebook: { type: 'string' },
              x: { type: 'string' },
            },
            required: ['youtube', 'tiktok', 'instagram', 'facebook', 'x'],
          },
          youtubeDescription: { type: 'string' },
          socialDescription: { type: 'string' },
          keywords: { type: 'array', items: { type: 'string' } },
          hashtags: { type: 'array', items: { type: 'string' } },
          visualPrompts: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                title: { type: 'string' },
                promptAr: { type: 'string' },
                promptEn: { type: 'string' },
              },
              required: ['title', 'promptAr', 'promptEn'],
            },
          },
        },
        required: [
          'hook',
          'hookIdeas',
          'body',
          'cta',
          'titles',
          'youtubeDescription',
          'socialDescription',
          'keywords',
          'hashtags',
          'visualPrompts',
        ],
      },
    },
  });

  const rawText = extractTextFromInteraction(
    response as unknown as {
      output_text?: string | null;
      steps?: Array<{ type?: string; content?: Array<{ type?: string; text?: string }> }>;
    },
  );
  const parsed = JSON.parse(rawText) as GeminiRawPayload;
  const fallback = buildLocalSmartPackage(params);

  const hook = parsed.hook?.trim() || fallback.script.hook;
  const body = parsed.body?.trim() || fallback.script.body;
  const cta = parsed.cta?.trim() || fallback.script.cta;
  const fullScript = `🎬 الجملة الخطافية (Hook — أول 3 ثوانٍ):\n${hook}\n\n📝 صلب الموضوع:\n${body}\n\n📣 دعوة لاتخاذ إجراء (CTA):\n${cta}`;
  const stats = calculateArabicReadingStats(`${hook} ${body} ${cta}`);

  const hookIdeas: AIHookIdea[] =
    parsed.hookIdeas && parsed.hookIdeas.length >= 2
      ? parsed.hookIdeas.slice(0, 3).map((text, idx) => ({
          id: `hook-g-${idx + 1}`,
          style: `هوك ذكي ${idx + 1}`,
          text,
        }))
      : fallback.hookIdeas;

  const normalizedHashtags = (parsed.hashtags?.length ? parsed.hashtags : fallback.hashtags).map(
    (tag) => (tag.startsWith('#') ? tag.trim() : `#${tag.trim()}`),
  );

  const visualPrompts: AIVisualPrompt[] = (
    parsed.visualPrompts?.length ? parsed.visualPrompts : fallback.visualPrompts
  ).map((item, idx) => ({
    id: `vp-gemini-${idx + 1}`,
    title: item.title || `مقترح بصري ${idx + 1}`,
    promptAr: item.promptAr || fallback.visualPrompts[0].promptAr,
    promptEn: item.promptEn || fallback.visualPrompts[0].promptEn,
    recommendedRatio: params.aspectRatio,
  }));

  return {
    topic: params.topic.trim(),
    tone: params.tone,
    contentType: params.contentType,
    aspectRatio: params.aspectRatio,
    length: params.length,
    audience: params.audience,
    dialect: params.dialect,
    source: 'gemini',
    script: {
      hook,
      body,
      cta,
      fullScript,
      ...stats,
    },
    hookIdeas,
    platformTitles: {
      youtube: parsed.titles?.youtube || fallback.platformTitles.youtube,
      tiktok: parsed.titles?.tiktok || fallback.platformTitles.tiktok,
      instagram: parsed.titles?.instagram || fallback.platformTitles.instagram,
      facebook: parsed.titles?.facebook || fallback.platformTitles.facebook,
      x: parsed.titles?.x || fallback.platformTitles.x,
    },
    seoDescription: {
      youtube: parsed.youtubeDescription || fallback.seoDescription.youtube,
      social: parsed.socialDescription || fallback.seoDescription.social,
    },
    keywords: parsed.keywords?.length ? parsed.keywords : fallback.keywords,
    hashtags: normalizedHashtags,
    visualPrompts,
  };
}

export async function generateThreeHooks(params: {
  topic: string;
  tone: ScriptTone;
  dialect: ContentDialect;
  audience: TargetAudience;
  geminiApiKey?: string;
}): Promise<AIHookIdea[]> {
  const key = params.geminiApiKey?.trim();
  if (!key) {
    return buildLocalHookIdeas(params.topic.trim() || 'موضوع الفيديو', params.tone, params.dialect);
  }

  try {
    const ai = new GoogleGenAI({ apiKey: key });
    const response = await ai.interactions.create({
      model: 'gemini-4-hydrogen',
      input: `اكتب 3 أفكار جمل خطافية (Hooks لأول 3 ثوانٍ) حول "${params.topic}" بلهجة ${DIALECT_LABELS[params.dialect]} وأسلوب ${TONE_LABELS[params.tone]} لجمهور ${AUDIENCE_LABELS[params.audience]}. أعد JSON فيه hooks: [{style, text}].`,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            hooks: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  style: { type: 'string' },
                  text: { type: 'string' },
                },
                required: ['style', 'text'],
              },
            },
          },
          required: ['hooks'],
        },
      },
    });
    const raw = extractTextFromInteraction(
      response as unknown as {
        output_text?: string | null;
        steps?: Array<{ type?: string; content?: Array<{ type?: string; text?: string }> }>;
      },
    );
    const parsed = JSON.parse(raw) as { hooks?: Array<{ style: string; text: string }> };
    if (parsed.hooks?.length) {
      return parsed.hooks.slice(0, 3).map((h, i) => ({
        id: `hook-g-${i + 1}`,
        style: h.style,
        text: h.text,
      }));
    }
  } catch {
    // Graceful fallback to local smart hooks
  }
  return buildLocalHookIdeas(params.topic.trim() || 'موضوع الفيديو', params.tone, params.dialect);
}

export async function enhanceAndPolishScript(params: {
  text: string;
  tone: ScriptTone;
  dialect: ContentDialect;
  geminiApiKey?: string;
}): Promise<string> {
  const clean = params.text.trim();
  if (!clean) return clean;
  const key = params.geminiApiKey?.trim();
  if (key) {
    try {
      const ai = new GoogleGenAI({ apiKey: key });
      const res = await ai.interactions.create({
        model: 'gemini-4-hydrogen',
        input: `حسّن وقوِّ الصياغة التالية لتصبح أكثر جاذبية ووضوحاً بأسلوب ${TONE_LABELS[params.tone]} وبلهجة ${DIALECT_LABELS[params.dialect]} دون إطالة زائدة:\n\n${clean}`,
        store: false,
      });
      const out = extractTextFromInteraction(
        res as unknown as {
          output_text?: string | null;
          steps?: Array<{ type?: string; content?: Array<{ type?: string; text?: string }> }>;
        },
      );
      if (out) return out;
    } catch {
      // Fall through to local polish
    }
  }

  return `✨ نسخة محسّنة ومكثفة (${TONE_LABELS[params.tone]}):\n\n${clean
    .replace(/\n{3,}/g, '\n\n')
    .trim()}\n\n💡 نصيحة الإلقاء: ركّز على إبراز أول جملة بنبرة واضحة، واترك ثانية صمت قبل الدعوة للتفاعل.`;
}

export async function generateTrendingHashtags(params: {
  topic: string;
  dialect: ContentDialect;
  audience: TargetAudience;
  geminiApiKey?: string;
}): Promise<string[]> {
  const pkg = await generateAIContentPackage({
    topic: params.topic,
    contentType: 'short_reel',
    tone: 'energetic',
    aspectRatio: '9:16',
    length: '30s',
    audience: params.audience,
    dialect: params.dialect,
    geminiApiKey: params.geminiApiKey,
  });
  return Array.from(
    new Set([
      ...pkg.hashtags,
      params.dialect === 'english' ? '#TrendingNow' : '#اكسبلور',
      params.dialect === 'english' ? '#CreatorEconomy' : '#صناع_المحتوى_العرب',
    ]),
  ).slice(0, 8);
}

export async function generateProImagePrompt(params: {
  topic: string;
  aspectRatio: AspectRatio;
  tone: ScriptTone;
  geminiApiKey?: string;
}): Promise<{ promptAr: string; promptEn: string }> {
  const cleanTopic = params.topic.trim() || 'صناعة المحتوى الاحترافي';
  const key = params.geminiApiKey?.trim();
  if (key) {
    try {
      const ai = new GoogleGenAI({ apiKey: key });
      const res = await ai.interactions.create({
        model: 'gemini-4-hydrogen',
        input: `أنشئ برومبت صورة احترافي لغلاف بمقاس ${params.aspectRatio} حول "${cleanTopic}" بأسلوب ${TONE_LABELS[params.tone]}. أعد JSON: {promptAr, promptEn} حيث promptEn بالإنجليزية دقيق وخالٍ من أي نصوص مكتوبة.`,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              promptAr: { type: 'string' },
              promptEn: { type: 'string' },
            },
            required: ['promptAr', 'promptEn'],
          },
        },
      });
      const raw = extractTextFromInteraction(
        res as unknown as {
          output_text?: string | null;
          steps?: Array<{ type?: string; content?: Array<{ type?: string; text?: string }> }>;
        },
      );
      const parsed = JSON.parse(raw) as { promptAr?: string; promptEn?: string };
      if (parsed.promptAr && parsed.promptEn) {
        return { promptAr: parsed.promptAr, promptEn: parsed.promptEn };
      }
    } catch {
      // Local prompt fallback
    }
  }

  return {
    promptAr: `تكوين بصري سينمائي لموضوع "${cleanTopic}" بإضاءة استوديو احترافية (إنديجو عميق ولمسات زمردية) مع مساحة نظيفة لإبراز العنوان العربي بمقاس ${params.aspectRatio}`,
    promptEn: `Cinematic editorial studio thumbnail background for "${cleanTopic}", ${params.aspectRatio} composition, midnight slate with deep indigo and glowing emerald accents, ultra sharp focal balance, clean negative space for Arabic typography, no text`,
  };
}

export async function repurposeLongContent(params: {
  sourceText: string;
  tone: ScriptTone;
  dialect: ContentDialect;
  audience: TargetAudience;
  geminiApiKey?: string;
}): Promise<AIRepurposedPack> {
  const cleanSource = params.sourceText.trim();
  const shortSummary = cleanSource.slice(0, 110) + (cleanSource.length > 110 ? '...' : '');
  const key = params.geminiApiKey?.trim();

  if (key) {
    try {
      const ai = new GoogleGenAI({ apiKey: key });
      const res = await ai.interactions.create({
        model: 'gemini-4-hydrogen',
        input: `أعد تدوير المحتوى الطويل التالي بلهجة ${DIALECT_LABELS[params.dialect]} وأسلوب ${TONE_LABELS[params.tone]} لجمهور ${AUDIENCE_LABELS[params.audience]} إلى:
1) 3 مقاطع فيديو قصيرة (Shorts/Reels/TikTok) مع title وhook وscript وduration
2) منشور تحليلي احترافي للينكدإن وفيسبوك (authorityPost)
3) ثريد من 4 تغريدات متسلسلة لـ X وثريدز (threadPosts)
4) رسالة بث سريعة لقنوات تيليجرام وواتساب (broadcastMessage)
5) 6 وسوم مناسبة (hashtags)

النص الأصلي:
${cleanSource}`,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              sourceSummary: { type: 'string' },
              shorts: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    title: { type: 'string' },
                    hook: { type: 'string' },
                    script: { type: 'string' },
                    duration: { type: 'string' },
                  },
                  required: ['title', 'hook', 'script', 'duration'],
                },
              },
              authorityPost: { type: 'string' },
              threadPosts: { type: 'array', items: { type: 'string' } },
              broadcastMessage: { type: 'string' },
              hashtags: { type: 'array', items: { type: 'string' } },
            },
            required: [
              'sourceSummary',
              'shorts',
              'authorityPost',
              'threadPosts',
              'broadcastMessage',
              'hashtags',
            ],
          },
        },
      });
      const raw = extractTextFromInteraction(
        res as unknown as {
          output_text?: string | null;
          steps?: Array<{ type?: string; content?: Array<{ type?: string; text?: string }> }>;
        },
      );
      const parsed = JSON.parse(raw) as Omit<AIRepurposedPack, 'source'> & {
        shorts: Array<{ title: string; hook: string; script: string; duration: string }>;
      };
      if (parsed.shorts?.length) {
        return {
          sourceSummary: parsed.sourceSummary,
          shorts: parsed.shorts.map((s, idx) => ({
            id: `rep-short-${idx + 1}`,
            title: s.title,
            hook: s.hook,
            script: s.script,
            duration: s.duration,
          })),
          authorityPost: parsed.authorityPost,
          threadPosts: parsed.threadPosts,
          broadcastMessage: parsed.broadcastMessage,
          hashtags: parsed.hashtags.map((t) => (t.startsWith('#') ? t : `#${t}`)),
          source: 'gemini',
        };
      }
    } catch {
      // Fallback to local repurposer
    }
  }

  return {
    sourceSummary: `تم تحليل الفكرة الرئيسية: "${shortSummary}" وتحويلها إلى 4 صيغ جاهزة للنشر المتزامن.`,
    shorts: [
      {
        id: 'rep-short-1',
        title: 'المقطع 1: الفكرة الصادمة من الدقيقة الأولى',
        hook: 'أغلب الناس يغفلون عن هذه النقطة البسيطة عند البدء!',
        script: `الخلاصة من المحتوى الرئيسي: ركز على زاوية واحدة حاسمة (${shortSummary}) وقدّم النتيجة مباشرة خلال 30 ثانية.\n\nدعوة التفاعل: احفظ المقطع وتابعنا للجزء الثاني.`,
        duration: '30 ثانية',
      },
      {
        id: 'rep-short-2',
        title: 'المقطع 2: خطأ شائع وكيف تتفاداه',
        hook: 'توقف عن تكرار هذا الخطأ إذا كنت تريد نتائج أسرع!',
        script: `بدلاً من إهدار الوقت في التفاصيل الثانوية، ابدأ بالخطوة العملية الأولى التي أوضحناها في الشرح، وسترى الفرق من أول أسبوع.`,
        duration: '45 ثانية',
      },
      {
        id: 'rep-short-3',
        title: 'المقطع 3: القاعدة الذهبية للتطبيق الفوري',
        hook: 'لو أخذت نصيحة واحدة فقط اليوم، فلتكن هذه القاعدة!',
        script: `حوّل المعلومة إلى خطوة يومية قابلة للقياس، وشاركنا تجربتك في التعليقات لنبني عليها في الحلقة القادمة.`,
        duration: '25 ثانية',
      },
    ],
    authorityPost: `💡 خلاصة مركزة (${AUDIENCE_LABELS[params.audience]}):\n\nمن خلال استعراضنا لـ "${shortSummary}" تتضح 3 ركائز عملية للنجاح:\n\n1️⃣ البساطة والوضوح قبل التعقيد.\n2️⃣ التدرج في التنفيذ وقياس النتائج أسبوعياً.\n3️⃣ تكييف الرسالة لتناسب طبيعة كل منصة.\n\nما الركيزة التي تركز عليها هذا الشهر؟ شاركنا رأيك 👇`,
    threadPosts: [
      `1/4 🧵 خلاصة سريعة حول: ${shortSummary} — إليك أهم الدروس العملية في أقل من دقيقة 👇`,
      `2/4 الخطوة الأولى دائماً هي تحديد الهدف الواحد بوضوح وتجنب التشتت بين عشرات الأدوات.`,
      `3/4 الخطوة الثانية: حول الفكرة الكبيرة إلى 3 قطع محتوى قصيرة تخدم نفس الرسالة على مدار الأسبوع.`,
      `4/4 أخيراً: راقب التفاعل واحتفظ بما يلاقي أعلى حفظ ومشاركة. احفظ الثريد وشاركه مع فريقك!`,
    ],
    broadcastMessage: `📢 ملخص سريع لقناتنا:\n\nأبرز ما جاء في محتوانا الجديد حول (${shortSummary}):\n✅ خطوات عملية مختصرة\n✅ أمثلة قابلة للتطبيق الفوري\n\nتصفح المنشور الكامل الآن ولا تتردد في إرسال سؤالك!`,
    hashtags: ['#إعادة_تدوير_المحتوى', '#صناعة_المحتوى', '#ريلز', '#ثريد', '#إنتاجية', '#نمو_رقمي'],
    source: 'local_engine',
  };
}

export async function generateAIThumbnailImage(params: {
  prompt: string;
  aspectRatio: AspectRatio;
  geminiApiKey: string;
}): Promise<string> {
  const key = params.geminiApiKey.trim();
  if (!key) {
    throw new Error('أضف مفتاح Gemini API في صفحة الإعدادات لتوليد الصور بالذكاء الاصطناعي.');
  }

  const ai = new GoogleGenAI({ apiKey: key });
  const ratioPrompt =
    params.aspectRatio === '16:9'
      ? 'widescreen 16:9 horizontal composition'
      : params.aspectRatio === '9:16'
        ? 'vertical 9:16 portrait composition'
        : params.aspectRatio === '4:5'
          ? 'vertical 4:5 portrait editorial composition'
          : 'balanced 1:1 square composition';

  const interaction = await ai.interactions.create({
    model: 'gemini-nano-banana-2.1',
    response_modalities: ['image'],
    input: `${params.prompt.trim()}. Clean editorial thumbnail background, ${ratioPrompt}, rich midnight slate, deep indigo and emerald studio lighting, high aesthetic quality, leave clean visual breathing room for Arabic overlay typography, no text or letters in the image.`,
  });

  const typed = interaction as unknown as {
    output_image?: { data?: string; mime_type?: string } | null;
    steps?: Array<{
      type?: string;
      content?: Array<{ type?: string; data?: string; mime_type?: string }>;
    }>;
  };

  if (typed.output_image?.data) {
    const mime = typed.output_image.mime_type || 'image/png';
    return `data:${mime};base64,${typed.output_image.data}`;
  }

  for (const step of typed.steps ?? []) {
    if (step.type === 'model_output') {
      for (const item of step.content ?? []) {
        if (item.type === 'image' && item.data) {
          const mime = item.mime_type || 'image/png';
          return `data:${mime};base64,${item.data}`;
        }
      }
    }
  }

  throw new Error('لم يُرجع النموذج صورة صالحة. جرّب صياغة وصف بصري آخر.');
}

export async function verifyGeminiConnection(
  apiKey: string,
): Promise<{ ok: boolean; message: string }> {
  const cleanKey = apiKey.trim();
  if (!cleanKey) {
    return { ok: false, message: 'الرجاء إدخال مفتاح Gemini API أولاً.' };
  }
  try {
    const ai = new GoogleGenAI({ apiKey: cleanKey });
    const interaction = await ai.interactions.create({
      model: 'gemini-4-hydrogen',
      input: 'أجب بكلمة واحدة: جاهز',
      store: false,
    });
    const text = extractTextFromInteraction(
      interaction as unknown as {
        output_text?: string | null;
        steps?: Array<{ type?: string; content?: Array<{ type?: string; text?: string }> }>;
      },
    );
    return {
      ok: true,
      message: text
        ? `تم الاتصال بنجاح بنموذج Gemini (${text.slice(0, 30)}).`
        : 'تم التحقق من مفتاح Gemini API بنجاح.',
    };
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    return {
      ok: false,
      message: `تعذر التحقق من المفتاح: ${msg}`,
    };
  }
}

export async function generateSmartInboxReplies(params: {
  authorName: string;
  platformName: string;
  kind: 'dm' | 'comment';
  lastMessage: string;
  postTitle?: string;
  geminiApiKey?: string;
}): Promise<string[]> {
  const fallback = [
    `أهلاً بك ${params.authorName}، يسعدنا تواصلك معنا عبر ${params.platformName}! ${params.kind === 'dm' ? 'تم استلام رسالتك وسنوافيك بالتفاصيل كاملة حالاً.' : 'شكراً لتفاعلك الجميل، رأيك يهمنا جداً.'}`,
    `مرحباً ${params.authorName} 🌟 شكراً لتواصلك${params.postTitle ? ` بخصوص "${params.postTitle}"` : ''}. تواصل معنا بأي استفسار إضافي وسنخدمك فوراً.`,
    `حياك الله ${params.authorName}! تم تسجيل طلبك بنجاح، هل تفضل استلام التفاصيل هنا أم عبر رابط الموقع الرسمي؟`,
  ];

  const cleanKey = params.geminiApiKey?.trim();
  if (!cleanKey) {
    return fallback;
  }

  try {
    const ai = new GoogleGenAI({ apiKey: cleanKey });
    const interaction = await ai.interactions.create({
      model: 'gemini-4-hydrogen',
      input: `اكتب 3 ردود عربية احترافية ومختصرة (كل رد في سطر منفصل بدون ترقيم) للرد على ${params.kind === 'dm' ? 'رسالة خاصة' : 'تعليق'} من "${params.authorName}" على منصة ${params.platformName}${params.postTitle ? ` بخصوص "${params.postTitle}"` : ''}.\nنص الرسالة: "${params.lastMessage}"\nاجعل الردود ودودة، عملية، ومناسبة لخدمة العملاء.`,
      store: false,
    });
    const text = extractTextFromInteraction(
      interaction as unknown as {
        output_text?: string | null;
        steps?: Array<{ type?: string; content?: Array<{ type?: string; text?: string }> }>;
      },
    );
    const lines = text
      .split(/\r?\n/)
      .map((l) => l.replace(/^[\d\-*•.)\s]+/, '').trim())
      .filter((l) => l.length > 8)
      .slice(0, 3);
    return lines.length > 0 ? lines : fallback;
  } catch {
    return fallback;
  }
}

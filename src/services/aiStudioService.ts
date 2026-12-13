import { GoogleGenAI } from '@google/genai';
import {
  AIGeneratedPackage,
  AIVisualPrompt,
  AspectRatio,
  ContentType,
  ScriptTone,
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
  // ~135 Arabic spoken words per minute (approx 2.25 words/sec)
  const estimatedSeconds = Math.max(5, Math.round((wordCount / 135) * 60));
  const mins = Math.floor(estimatedSeconds / 60);
  const secs = estimatedSeconds % 60;
  const estimatedDurationLabel =
    mins > 0 ? `${mins} د ${secs > 0 ? `و ${secs} ث` : ''}`.trim() : `${secs} ثانية`;
  return { wordCount, estimatedSeconds, estimatedDurationLabel };
}

const TONE_LABELS: Record<ScriptTone, string> = {
  professional: 'احترافية موثوقة ومركزة',
  energetic: 'حماسية سريعة الإيقاع',
  storytelling: 'قصصية إنسانية مؤثرة',
  educational: 'تعليمية عملية واضحة',
  marketing: 'تسويقية إقناعية عالية التحويل',
};

const CONTENT_LABELS: Record<ContentType, string> = {
  long_video: 'فيديو يوتيوب طويل',
  short_reel: 'فيديو قصير (Reels / Shorts / TikTok)',
  image: 'صورة مفردة بتعليق مركز',
  carousel: 'كاروسيل شرائح تعليمية',
  text: 'منشور نصي تفاعلي',
  link: 'مشاركة مقال أو رابط',
};

function buildLocalSmartPackage(params: {
  topic: string;
  contentType: ContentType;
  tone: ScriptTone;
  aspectRatio: AspectRatio;
}): AIGeneratedPackage {
  const cleanTopic = params.topic.trim() || 'تحسين إنتاجية صناعة المحتوى بالذكاء الاصطناعي';

  const hookByTone: Record<ScriptTone, string> = {
    energetic: `توقف لحظة! لو كنت تظن أن "${cleanTopic}" يحتاج ساعات طويلة، فالأمر سيتغير تماماً خلال الـ 45 ثانية القادمة!`,
    professional: `كيف تتقن "${cleanTopic}" بأسلوب منهجي يضاعف نتائجك دون إهدار وقتك أو ميزانيتك؟`,
    storytelling: `قبل عدة أشهر كنا نكرر نفس الخطأ عند التعامل مع "${cleanTopic}"، حتى اكتشفنا هذه القاعدة البسيطة التي قلبت المعادلة.`,
    educational: `إليك الخلاصة العملية لـ "${cleanTopic}" في 3 خطوات مباشرة يمكنك تطبيقها اليوم فوراً.`,
    marketing: `لماذا يحقق البعض نتائج مضاعفة في "${cleanTopic}" بينما يتعثر الآخرون؟ السر في هذه النقلة الذكية.`,
  };

  const bodyByType: Record<ContentType, string> = {
    long_video: [
      `أهلاً بكم في هذا الشرح الكامل حول ${cleanTopic}.`,
      `أولاً — التأسيس الصحيح: قبل التنفيذ، حدد النتيجة الواحدة التي يبحث عنها جمهورك ورتّب الفكرة في ثلاث نقاط مترابطة لا تتشتت.`,
      `ثانياً — التنفيذ الذكي: استخدم قوالب موحدة وتنسيقاً بصرياً مريحاً للعين، وراقب أول 30 ثانية لضمان بقاء المشاهد حتى النهاية.`,
      `ثالثاً — التوزيع والمتابعة: انشر المحتوى بالصيغة المناسبة لكل منصة مع قياس التفاعل وتحسين العنوان والصورة المصغرة بناءً على البيانات.`,
    ].join('\n\n'),
    short_reel: [
      `الخطوة الأولى: ركز في "${cleanTopic}" على زاوية واحدة واضحة تلامس مشكلة حقيقية.`,
      `الخطوة الثانية: اختصر المقدمة وادخل مباشرة في الفائدة العملية مع نص كبير واضح على الشاشة.`,
      `الخطوة الثالثة: اختم بجملة تفتح باب النقاش في التعليقات لرفع الوصول التلقائي.`,
    ].join('\n\n'),
    image: `لقطة مركزة تلخص جوهر "${cleanTopic}": وضوح الفكرة، اختيار التوقيت المناسب، والالتزام بهوية بصرية ثابتة تبني الثقة مع كل ظهور.`,
    carousel: [
      `الشريحة 1: لماذا يهمك موضوع "${cleanTopic}" الآن؟`,
      `الشريحة 2: الخطأ الشائع الذي يقلل التفاعل بنسبة 60%.`,
      `الشريحة 3: الخطة العملية من 3 خطوات للتنفيذ السريع.`,
      `الشريحة 4: خلاصة قابلة للحفظ والمشاركة مع فريقك.`,
    ].join('\n'),
    text: `تأمل سريع حول "${cleanTopic}": الجودة لا تعني التعقيد، بل تعني تقديم قيمة صافية تصل للمتلقي بأقل جهد ممكن وبأسلوب يحترم وقته واهتمامه.`,
    link: `جمعنا لك في هذا الدليل العملي كل ما تحتاجه لإتقان "${cleanTopic}" مع أمثلة واقعية وأدوات مجربة توفر عليك ساعات من البحث.`,
  };

  const ctaByTone: Record<ScriptTone, string> = {
    energetic: 'احفظ الفيديو الآن وشاركنا رأيك في التعليقات: أي خطوة ستبدأ بها اليوم؟',
    professional: 'إذا وجدت هذا الطرح مفيداً، احفظ المنشور للرجوع إليه وشاركه مع المهتمين في مجالك.',
    storytelling: 'أخبرني في التعليقات عن تجربتك الشخصية مع هذا الموضوع، فقصتك قد تلهم غيرك.',
    educational: 'اكتب كلمة "دليل" أو احفظ المنشور لتطبيقه خطوة بخطوة في مشروعك القادم.',
    marketing: 'ابدأ التطبيق الآن عبر الرابط المرفق ولا تتردد في ترك سؤالك لنرد عليك فوراً.',
  };

  const hook = hookByTone[params.tone];
  const body = bodyByType[params.contentType];
  const cta = ctaByTone[params.tone];
  const fullScript = `🎬 الجملة الخطافية (0-3 ثوانٍ):\n${hook}\n\n📝 صلب الموضوع:\n${body}\n\n📣 دعوة لاتخاذ إجراء (CTA):\n${cta}`;
  const stats = calculateArabicReadingStats(`${hook} ${body} ${cta}`);

  const topicHashtag = `#${cleanTopic
    .replace(/[^\p{L}\p{N}\s]/gu, '')
    .trim()
    .split(/\s+/)
    .slice(0, 3)
    .join('_')}`;

  const hashtags = Array.from(
    new Set([
      topicHashtag.length > 2 ? topicHashtag : '#صناعة_المحتوى',
      '#محتوى_عربي',
      '#نصائح_عملية',
      '#إنتاجية',
      '#تطوير_المهارات',
      '#نمو_رقمي',
    ]),
  );

  const keywords = [
    cleanTopic,
    'دليل عملي',
    'صناعة المحتوى',
    'استراتيجية النشر',
    'زيادة التفاعل',
    'أدوات ذكية',
  ];

  const visualPrompts: AIVisualPrompt[] = [
    {
      id: 'vp-1',
      title: 'غلاف استوديو فاخر (كحلي وسماوي)',
      promptAr: `تصميم غلاف احترافي لموضوع "${cleanTopic}" بأسلوب عصري هادئ بدرجات الكحلي الداكن والأزرق السماوي المضيء مع إضاءة سينمائية ناعمة`,
      promptEn: `Ultra clean luxury studio background for "${cleanTopic}", deep calm navy blue and warm sky blue glowing ambient gradients, minimalist geometric glassmorphism, dramatic rim lighting, no text`,
      recommendedRatio: params.aspectRatio,
    },
    {
      id: 'vp-2',
      title: 'أسلوب تقني حديث عالي التباين',
      promptAr: `خلفية تقنية أنيقة لموضوع "${cleanTopic}" تجمع بين الرمادي اللؤلؤي والعمق الزجاجي لإبراز العنوان العربي بوضوح فائق`,
      promptEn: `Modern pearl slate and deep ocean blue editorial background, crisp glass layers, subtle light rays, high contrast focal space for bold typography, no text`,
      recommendedRatio: params.aspectRatio,
    },
    {
      id: 'vp-3',
      title: 'لقطة درامية جذابة للريلز والشورتس',
      promptAr: `مشهد بصري مشرق ومُلهم يعبر عن "${cleanTopic}" بتدرجات سماوية دافئة ومساحة نظيفة لكتابة العنوان في المنتصف`,
      promptEn: `Inspiring editorial photography aesthetic, warm golden hour meets deep teal and sky blue tones, soft bokeh, clean center composition for Arabic headline, no text`,
      recommendedRatio: '9:16',
    },
  ];

  return {
    topic: cleanTopic,
    tone: params.tone,
    contentType: params.contentType,
    aspectRatio: params.aspectRatio,
    source: 'local_engine',
    script: {
      hook,
      body,
      cta,
      fullScript,
      ...stats,
    },
    platformTitles: {
      youtube: `${cleanTopic} | الدليل العملي الكامل خطوة بخطوة`,
      tiktok: `لا تفوّت هذا السر في ${cleanTopic} ⚡`,
      instagram: `${cleanTopic}: 3 خطوات تصنع الفارق`,
      facebook: `كيف تتقن ${cleanTopic} بذكاء وبدون تعقيد؟`,
      x: `الخلاصة السريعة حول ${cleanTopic} في 3 نقاط 👇`,
    },
    seoDescription: {
      youtube: `في هذا الفيديو نستعرض بشكل عملي ومباشر كل ما يخص ${cleanTopic}.\n\n📌 محاور الحلقة:\n00:00 المقدمة والجملة الخطافية\n00:15 الخطوة الأولى والأساس الصحيح\n01:00 التطبيق العملي وأبرز الأدوات\n02:10 الخلاصة ودعوة التفاعل\n\n🔔 اشترك في القناة وفعّل التنبيهات ليصلك كل جديد.\n\n${hashtags.join(' ')}`,
      social: `${hook}\n\n${body}\n\n${cta}\n\n${hashtags.join(' ')}`,
    },
    keywords,
    hashtags,
    visualPrompts,
  };
}

interface GeminiRawPayload {
  hook?: string;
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

export async function generateAIContentPackage(params: {
  topic: string;
  contentType: ContentType;
  tone: ScriptTone;
  aspectRatio: AspectRatio;
  geminiApiKey?: string;
}): Promise<AIGeneratedPackage> {
  const key = params.geminiApiKey?.trim();
  if (!key) {
    return buildLocalSmartPackage(params);
  }

  const ai = new GoogleGenAI({ apiKey: key });
  const prompt = `أنت خبير عربي أول في كتابة السكربتات وصناعة المحتوى وتحسين محركات البحث (SEO) لمنصات التواصل الاجتماعي.
المطلوب إنشاء حزمة محتوى متكاملة واحترافية باللغة العربية الفصحى السلسة حول الموضوع التالي:
- الموضوع: "${params.topic.trim()}"
- نوع المحتوى: ${CONTENT_LABELS[params.contentType]}
- نبرة الأسلوب: ${TONE_LABELS[params.tone]}
- مقاس التصميم: ${params.aspectRatio}

أعد النتيجة بصيغة JSON مطابقة للمخطط فقط بدون أي نص إضافي:
- hook: جملة خطافية قوية لأول 3 ثوانٍ.
- body: صلب الموضوع مقسماً لفقرات مركزة وعملية.
- cta: دعوة واضحة لاتخاذ إجراء.
- titles: عناوين مخصصة لكل من youtube, tiktok, instagram, facebook, x.
- youtubeDescription: وصف احترافي متوافق مع SEO لليوتيوب مع طوابع زمنية وفواصل.
- socialDescription: وصف جاهز للنشر على المنصات الاجتماعية.
- keywords: مصفوفة من 6 كلمات مفتاحية عربية.
- hashtags: مصفوفة من 6 وسوم عربية تبدأ بـ #.
- visualPrompts: مصفوفة من 3 أفكار بصرية للغلاف (title بالعربية، promptAr بالعربية، promptEn وصف بصري دقيق بالإنجليزية خالٍ من النصوص لكي ينجح توليد الصورة).`;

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
  const fullScript = `🎬 الجملة الخطافية (0-3 ثوانٍ):\n${hook}\n\n📝 صلب الموضوع:\n${body}\n\n📣 دعوة لاتخاذ إجراء (CTA):\n${cta}`;
  const stats = calculateArabicReadingStats(`${hook} ${body} ${cta}`);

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
    source: 'gemini',
    script: {
      hook,
      body,
      cta,
      fullScript,
      ...stats,
    },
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
        : 'balanced 1:1 square composition';

  const interaction = await ai.interactions.create({
    model: 'gemini-nano-banana-2.1',
    response_modalities: ['image'],
    input: `${params.prompt.trim()}. Clean editorial thumbnail background, ${ratioPrompt}, rich calm navy and warm sky-blue accents, high aesthetic quality, leave clean visual breathing room for Arabic overlay typography, no text or letters in the image.`,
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

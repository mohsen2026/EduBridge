
"use strict";

// Bilingual text helper
const B = (ar, en) => ({ ar, en });

const LEVELS = {
    bachelor: B("بكالوريوس", "Bachelor's"),
    master: B("ماجستير", "Master's"),
    phd: B("دكتوراه", "PhD"),
    exchange: B("تبادل طلابي", "Exchange")
};

const FUNDING = {
    full: B("تمويل كامل", "Fully funded"),
    partial: B("تمويل جزئي", "Partially funded"),
    tuition: B("إعفاء الرسوم", "Tuition waiver")
};

const TOPICS = {
    technology: B("التقنية والبرمجة", "Technology"),
    career: B("المهارات المهنية", "Career skills"),
    language: B("اللغات", "Languages"),
    research: B("البحث العلمي", "Research")
};

const STATUSES = {
    planning: B("قيد التخطيط", "Planning"),
    preparing: B("قيد التجهيز", "Preparing"),
    submitted: B("تم التقديم", "Submitted"),
    accepted: B("تم القبول", "Accepted"),
    closed: B("مغلق", "Closed")
};

/*
    جميع المنح التالية أمثلة للتدريب.
    These are fictional, illustrative scholarship listings.
*/

const SCHOLARSHIPS = [
    {
        id: "s1",
        title: B("مسار هندسة المستقبل", "Future Engineering Track"),
        country: B("ألمانيا", "Germany"),
        flag: "🇩🇪",
        code: "DE",
        level: "master",
        funding: "full",
        deadline: "2027-03-15",
        color: "mint",
        description: B(
            "نموذج فرصة لدراسة الهندسة والتقنيات المستدامة.",
            "An illustrative opportunity in engineering and sustainable technologies."
        )
    },
    {
        id: "s2",
        title: B("مسار الابتكار العلمي", "Science Innovation Track"),
        country: B("اليابان", "Japan"),
        flag: "🇯🇵",
        code: "JP",
        level: "bachelor",
        funding: "full",
        deadline: "2027-04-10",
        color: "rose",
        description: B(
            "نموذج برنامج جامعي في العلوم والابتكار.",
            "An illustrative undergraduate science and innovation program."
        )
    },
    {
        id: "s3",
        title: B("جسور آسيا للتعليم", "Asia Education Bridges"),
        country: B("إندونيسيا", "Indonesia"),
        flag: "🇮🇩",
        code: "ID",
        level: "master",
        funding: "tuition",
        deadline: "2027-05-20",
        color: "blue",
        description: B(
            "نموذج للدراسات الاجتماعية والثقافية.",
            "An example for social and cultural studies."
        )
    },
    {
        id: "s4",
        title: B("قادة الغد", "Tomorrow's Leaders"),
        country: B("المملكة المتحدة", "United Kingdom"),
        flag: "🇬🇧",
        code: "UK",
        level: "master",
        funding: "partial",
        deadline: "2027-06-01",
        color: "gold",
        description: B(
            "مسار افتراضي في القيادة والإدارة.",
            "An illustrative leadership and management track."
        )
    },
    {
        id: "s5",
        title: B("زمالة الباحثين الشباب", "Young Researchers Fellowship"),
        country: B("كندا", "Canada"),
        flag: "🇨🇦",
        code: "CA",
        level: "phd",
        funding: "full",
        deadline: "2027-06-18",
        color: "mint",
        description: B(
            "نموذج زمالة لدراسة الدكتوراه والبحث العلمي.",
            "A sample fellowship for doctoral research."
        )
    },
    {
        id: "s6",
        title: B("مسار المهارات الرقمية", "Digital Skills Track"),
        country: B("ماليزيا", "Malaysia"),
        flag: "🇲🇾",
        code: "MY",
        level: "bachelor",
        funding: "partial",
        deadline: "2027-07-10",
        color: "blue",
        description: B(
            "نموذج للدراسة في الحوسبة وعلوم البيانات.",
            "An example undergraduate computing and data science program."
        )
    },
    {
        id: "s7",
        title: B("مسار التعليم العالمي", "Global Education Track"),
        country: B("تركيا", "Türkiye"),
        flag: "🇹🇷",
        code: "TR",
        level: "bachelor",
        funding: "full",
        deadline: "2027-07-25",
        color: "rose",
        description: B(
            "مسار افتراضي متعدد التخصصات.",
            "An illustrative multidisciplinary academic opportunity."
        )
    },
    {
        id: "s8",
        title: B("آفاق الدراسات الدولية", "International Studies Horizons"),
        country: B("فرنسا", "France"),
        flag: "🇫🇷",
        code: "FR",
        level: "master",
        funding: "tuition",
        deadline: "2027-08-15",
        color: "purple",
        description: B(
            "نموذج للعلوم السياسية والعلاقات الدولية.",
            "An illustrative political science and international relations program."
        )
    },
    {
        id: "s9",
        title: B("مسار أبحاث المناخ", "Climate Research Track"),
        country: B("أستراليا", "Australia"),
        flag: "🇦🇺",
        code: "AU",
        level: "phd",
        funding: "partial",
        deadline: "2027-08-30",
        color: "gold",
        description: B(
            "نموذج لدراسة المناخ والبيئة.",
            "An example climate and environmental research program."
        )
    },
    {
        id: "s10",
        title: B("تبادل الابتكار الرقمي", "Digital Innovation Exchange"),
        country: B("كوريا الجنوبية", "South Korea"),
        flag: "🇰🇷",
        code: "KR",
        level: "exchange",
        funding: "partial",
        deadline: "2027-09-12",
        color: "blue",
        description: B(
            "نموذج تبادل طلابي في التقنية.",
            "An illustrative technology student exchange."
        )
    },
    {
        id: "s11",
        title: B("الاقتصاد المستدام", "Sustainable Economics"),
        country: B("هولندا", "Netherlands"),
        flag: "🇳🇱",
        code: "NL",
        level: "master",
        funding: "tuition",
        deadline: "2027-09-25",
        color: "mint",
        description: B(
            "نموذج لدراسة الاقتصاد والتنمية المستدامة.",
            "An example sustainable economics program."
        )
    },
    {
        id: "s12",
        title: B("التميز الأكاديمي", "Academic Excellence"),
        country: B("السعودية", "Saudi Arabia"),
        flag: "🇸🇦",
        code: "SA",
        level: "bachelor",
        funding: "full",
        deadline: "2027-10-10",
        color: "purple",
        description: B(
            "نموذج فرصة تعليمية متنوعة التخصصات.",
            "An illustrative multidisciplinary education opportunity."
        )
    }
];

// Course lesson structure

const lesson = (title, body, question, options, answer) => ({
    title,
    body,
    question,
    options,
    answer
});

const COURSES = [
    {
        id: "c1",
        title: B("تطوير مواقع الويب", "Web Development"),
        description: B(
            "تعلم أساسيات HTML وCSS وJavaScript.",
            "Learn HTML, CSS and JavaScript fundamentals."
        ),
        topic: "technology",
        color: "mint",
        symbol: "</>",
        lessons: [
            lesson(
                B("HTML", "HTML"),
                B(
                    "HTML هي اللغة المسؤولة عن بناء هيكل صفحات الويب، مثل العناوين والفقرات والروابط.",
                    "HTML defines the structure of web pages, including headings, paragraphs and links."
                ),
                B("ما اللغة المستخدمة لبناء الهيكل؟", "Which language defines page structure?"),
                ["CSS", "HTML", "SQL"],
                1
            ),
            lesson(
                B("CSS", "CSS"),
                B(
                    "تستخدم CSS لتنسيق الألوان والخطوط والمسافات والتخطيط المتجاوب.",
                    "CSS controls colors, fonts, spacing and responsive layouts."
                ),
                B("ما اللغة المسؤولة عن التصميم؟", "Which language handles styling?"),
                ["CSS", "Python", "SQL"],
                0
            ),
            lesson(
                B("JavaScript", "JavaScript"),
                B(
                    "تضيف JavaScript التفاعل للموقع من خلال الأحداث والدوال وتحديث عناصر الصفحة.",
                    "JavaScript adds interaction using events, functions and DOM updates."
                ),
                B("ما اللغة التي تضيف التفاعل؟", "Which language adds interactivity?"),
                ["HTML", "CSS", "JavaScript"],
                2
            )
        ]
    },

    {
        id: "c2",
        title: B("الأمن السيبراني", "Cybersecurity"),
        description: B(
            "تعلم مبادئ حماية المعلومات والأنظمة.",
            "Learn information and system protection principles."
        ),
        topic: "technology",
        color: "purple",
        symbol: "01",
        lessons: [
            lesson(
                B("مثلث CIA", "CIA Triad"),
                B(
                    "السرية والسلامة والتوافر هي المبادئ الأساسية لأمن المعلومات.",
                    "Confidentiality, integrity and availability are core information security principles."
                ),
                B("أي مبدأ يضمن الوصول عند الحاجة؟", "Which principle enables access when needed?"),
                [
                    B("السرية", "Confidentiality"),
                    B("التوافر", "Availability"),
                    B("السلامة", "Integrity")
                ],
                1
            ),
            lesson(
                B("حماية الحسابات", "Account Security"),
                B(
                    "استخدم كلمات مرور فريدة والمصادقة متعددة العوامل والتحديثات الأمنية.",
                    "Use unique passwords, multi-factor authentication and security updates."
                ),
                B("أي خيار يساعد في حماية الحساب؟", "Which option protects an account?"),
                ["MFA", B("كلمة مرور مكررة", "Password reuse"), B("إلغاء التحديثات", "Disable updates")],
                0
            ),
            lesson(
                B("التصيد الإلكتروني", "Phishing"),
                B(
                    "تحقق من المرسل والروابط عبر قناة مستقلة قبل مشاركة أي معلومات.",
                    "Verify senders and links through an independent channel before sharing information."
                ),
                B("ماذا تفعل عند استلام رسالة مشبوهة؟", "What should you do with a suspicious message?"),
                [
                    B("فتح المرفقات", "Open attachments"),
                    B("مشاركة كلمة المرور", "Share password"),
                    B("التحقق من المصدر", "Verify the source")
                ],
                2
            )
        ]
    },
    {
        id: "c3",
        title: B("اللغة الإنجليزية الأكاديمية", "Academic English"),
        description: B(
            "تطوير مهارات الكتابة والقراءة الأكاديمية.",
            "Develop academic writing and reading skills."
        ),
        topic: "language",
        color: "blue",
        symbol: "Aa",
        lessons: [
            lesson(
                B("الكتابة الأكاديمية", "Academic Writing"),
                B(
                    "ابدأ الفقرة بفكرة رئيسية ثم قدم الأدلة والتفسير.",
                    "Begin a paragraph with a topic sentence, then provide evidence and explanation."
                ),
                B("كيف تبدأ الفقرة؟", "How should a paragraph begin?"),
                ["Topic sentence", "Random words", "References only"],
                0
            ),
            lesson(
                B("القراءة النقدية", "Critical Reading"),
                B(
                    "حدد الادعاء الرئيسي وافحص جودة الأدلة المستخدمة.",
                    "Identify the main claim and evaluate supporting evidence."
                ),
                B("ما الذي يجب تقييمه؟", "What should you evaluate?"),
                ["Colors", "Evidence", "Font size"],
                1
            ),
            lesson(
                B("إعادة الصياغة", "Paraphrasing"),
                B(
                    "اكتب الفكرة بأسلوبك مع المحافظة على معناها وتوثيق مصدرها.",
                    "Express ideas in your own words while preserving meaning and citing sources."
                ),
                B("ما المهم عند إعادة الصياغة؟", "What matters when paraphrasing?"),
                ["Same font", "Same length", "Meaning and citation"],
                2
            )
        ]
    },
    {
        id: "c4",
        title: B("كتابة السيرة الذاتية", "CV Writing"),
        description: B(
            "تعلم إعداد سيرة ذاتية وخطاب دافع احترافي.",
            "Prepare a professional CV and motivation letter."
        ),
        topic: "career",
        color: "gold",
        symbol: "CV",
        lessons: [
            lesson(
                B("هيكل السيرة", "CV Structure"),
                B(
                    "أضف التعليم والخبرة والمهارات والإنجازات الحقيقية.",
                    "Include education, experience, skills and genuine achievements."
                ),
                B("ما الذي تضيفه للسيرة؟", "What should a CV include?"),
                [
                    B("إنجازات حقيقية", "Real achievements"),
                    B("خبرات وهمية", "Fake experience"),
                    B("معلومات خاطئة", "False information")
                ],
                0
            ),
            lesson(
                B("خطاب الدافع", "Motivation Letter"),
                B(
                    "اشرح أهدافك وأسباب اختيارك للبرنامج واربطها بخبرتك.",
                    "Explain your goals, why you chose the program and how your experience relates."
                ),
                B("ما العنصر الأهم؟", "What is most important?"),
                [
                    B("نص عام", "Generic text"),
                    B("ربط أهدافك بالبرنامج", "Connect your goals to the program"),
                    B("المديح فقط", "Praise alone")
                ],
                1
            ),
            lesson(
                B("مراجعة الطلب", "Application Review"),
                B(
                    "تحقق من المستندات والمتطلبات والتواريخ قبل إرسال الطلب.",
                    "Verify documents, requirements and deadlines before applying."
                ),
                B("ماذا تفعل قبل التقديم؟", "What should you do before applying?"),
                [
                    B("تجاهل الشروط", "Ignore requirements"),
                    B("التخمين", "Guess"),
                    B("مراجعة المستندات", "Review documents")
                ],
                2
            )
        ]
    },
    {
        id: "c5",
        title: B("البحث العلمي", "Research Methods"),
        description: B(
            "أساسيات إعداد الأبحاث واختيار المصادر.",
            "Research preparation and source evaluation."
        ),
        topic: "research",
        color: "rose",
        symbol: "∑",
        lessons: [
            lesson(
                B("السؤال البحثي", "Research Question"),
                B(
                    "اختر سؤالاً واضحاً ومحدداً وقابلاً للبحث.",
                    "Choose a clear, focused and researchable question."
                ),
                B("كيف يكون السؤال الجيد؟", "What makes a good research question?"),
                [B("محدد", "Focused"), B("غامض", "Vague"), B("عشوائي", "Random")],
                0
            ),
            lesson(
                B("تقييم المصادر", "Source Evaluation"),
                B(
                    "تحقق من المؤلف والمنهجية وتاريخ النشر.",
                    "Verify the author, methodology and publication date."
                ),
                B("ماذا تتحقق منه؟", "What should you verify?"),
                ["Color", "Methodology", "Page size"],
                1
            ),
            lesson(
                B("التوثيق", "Citation"),
                B(
                    "اذكر المصادر التي اعتمدت عليها وتجنب اختلاق المراجع.",
                    "Cite sources and never fabricate references."
                ),
                B("هل اختلاق المراجع مقبول؟", "Is fabricating references acceptable?"),
                [B("نعم", "Yes"), B("أحياناً", "Sometimes"), B("لا", "No")],
                2
            )
        ]
    },
    {
        id: "c6",
        title: B("إدارة الوقت", "Time Management"),
        description: B(
            "تنظيم الأهداف وتحسين عادات التعلم.",
            "Organize your goals and improve study habits."
        ),
        topic: "career",
        color: "mint",
        symbol: "↗",
        lessons: [
            lesson(
                B("الأولويات", "Priorities"),
                B(
                    "حدد المهام المهمة وقسم المشاريع الكبيرة إلى خطوات.",
                    "Identify important tasks and divide large projects into steps."
                ),
                B("كيف تنظم مشروعاً كبيراً؟", "How should you organize a large project?"),
                [
                    B("تقسيمه إلى خطوات", "Divide it into steps"),
                    B("تجاهله", "Ignore it"),
                    B("تأجيله دائماً", "Always postpone")
                ],
                0
            ),
            lesson(
                B("المراجعة النشطة", "Active Recall"),
                B(
                    "اختبر نفسك من الذاكرة ثم راجع إجاباتك.",
                    "Test yourself from memory and then review your answers."
                ),
                B("ما مثال المراجعة النشطة؟", "Which is active recall?"),
                [
                    B("النسخ فقط", "Copying only"),
                    B("الإجابة من الذاكرة", "Answering from memory"),
                    B("القراءة دون تركيز", "Unfocused reading")
                ],
                1
            ),
            lesson(
                B("تقييم التقدم", "Progress Review"),
                B(
                    "راجع إنجازاتك أسبوعياً وعدل خطتك وفق النتائج.",
                    "Review achievements weekly and adapt your plan."
                ),
                B("متى تراجع خطتك؟", "When should you review your plan?"),
                [B("أبداً", "Never"), B("بعد سنة", "After a year"), B("أسبوعياً", "Weekly")],
                2
            )
        ]
    }
];

const CHECKLIST = [
    B("مراجعة شروط الأهلية", "Review eligibility"),
    B("تجهيز الشهادات", "Prepare academic certificates"),
    B("تجهيز كشف الدرجات", "Prepare transcript"),
    B("كتابة السيرة الذاتية", "Prepare CV"),
    B("كتابة خطاب الدافع", "Write motivation letter"),
    B("تجهيز خطابات التوصية", "Prepare recommendation letters")
];

const RESOURCES = [
    {
        id: "r1",
        icon: "✓",
        title: B("دليل التقديم للمنح", "Scholarship Guide"),
        description: B(
            "تعرف على مراحل إعداد طلب المنحة.",
            "Learn how to prepare a scholarship application."
        ),
        items: CHECKLIST
    },
    {
        id: "r2",
        icon: "✎",
        title: B("دليل خطاب الدافع", "Motivation Letter Guide"),
        description: B("هيكل كتابة خطاب الدافع.", "Motivation letter structure."),
        items: [
            B("عرف بنفسك وهدفك الأكاديمي.", "Introduce yourself and your academic goal."),
            B("اربط تجربتك بالبرنامج.", "Connect your experience to the program."),
            B("وضح خطتك المستقبلية.", "Explain your future plans.")
        ]
    },
    {
        id: "r3",
        icon: "◎",
        title: B("التحقق من المنح", "Verifying Scholarships"),
        description: B("طرق تجنب الفرص غير الموثوقة.", "How to avoid unreliable opportunities."),
        items: [
            B("راجع الموقع الرسمي للجامعة.", "Check the official university website."),
            B("تحقق من المواعيد والشروط.", "Verify deadlines and requirements."),
            B("احذر من ضمان القبول مقابل المال.", "Beware of guaranteed admission for payment.")
        ]
    },
    {
        id: "r4",
        icon: "▤",
        title: B("خطة الدراسة", "Study Plan"),
        description: B("تنظيم أهدافك الأسبوعية.", "Organize weekly goals."),
        items: [
            B("حدد ثلاثة أهداف أسبوعية.", "Set three weekly goals."),
            B("قسم المهام إلى جلسات.", "Divide tasks into study sessions."),
            B("راجع نتائجك.", "Review your results.")
        ]
    },
    {
        id: "r5",
        icon: "↗",
        title: B("المقابلات الجامعية", "University Interviews"),
        description: B("استعد للمقابلة بثقة.", "Prepare confidently for interviews."),
        items: [
            B("اقرأ معلومات البرنامج.", "Read about the program."),
            B("تدرب على التعريف بنفسك.", "Practice introducing yourself."),
            B("قدم أمثلة حقيقية من خبرتك.", "Provide authentic examples from your experience.")
        ]
    },
    {
        id: "r6",
        icon: "◇",
        title: B("التخطيط المالي للدراسة", "Study Budgeting"),
        description: B("احسب تكاليف الدراسة والمعيشة.", "Estimate tuition and living costs."),
        items: [
            B("حدد الرسوم الدراسية.", "Identify tuition fees."),
            B("احسب السكن والطعام والنقل.", "Estimate accommodation, food and transport."),
            B("ضع احتياطياً للمصروفات الطارئة.", "Keep a reserve for unexpected expenses.")
        ]
    }
];

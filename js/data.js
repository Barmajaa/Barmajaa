export const data = {
    applicationCriteria: [
        {
            name: "gitWorkflowCriterion",
            title: "استخدام Git وإدارة الفروع",
            question: "هل تستطيع استخدام Git وإدارة الفروع (Branches) ودمجها (Merging) وحل تعارضات الدمج (Merge Conflicts)؟"
        },
        {
            name: "gitProjectsCriterion",
            title: "المشاريع باستخدام Git",
            question: "هل أنجزت 3 مشاريع على الأقل باستخدام Git؟",
            // yesLabel: "نعم، أنجزت ذلك",
            // noLabel: "لا، ليس بعد"
        },
        {
            name: "readOthersCodeCriterion",
            title: "قراءة شيفرات الآخرين",
            question: "هل تستطيع قراءة وفهم شيفرة برمجية (Code) كتبها مطور آخر، وتتبع طريقة عملها؟"
        },
        {
            name: "programmingFundamentalsCriterion",
            title: "أساسيات التخصص",
            question: "هل تمتلك فهمًا جيدًا لأساسيات لغة البرمجة والتقنيات المرتبطة بتخصصك؟"
        },
        {
            name: "debuggingCriterion",
            title: "تحليل الأخطاء البرمجية",
            question: "هل تستطيع تحليل الأخطاء البرمجية (Debugging)، وتحديد أسبابها، والوصول إلى حلول مناسبة بنفسك؟"
        },
        {
            name: "cleanCodeCriterion",
            title: "جودة الشيفرة البرمجية",
            question: "هل تلتزم بكتابة شيفرة برمجية (Code) نظيفة ومنظمة وقابلة للتطوير والصيانة (Clean & Maintainable Code)؟"
        },
        {
            name: "pullRequestsCriterion",
            title: "طلبات السحب والمراجعة",
            question: "هل سبق لك إنشاء Pull Requests ومراجعتها والتعامل مع الملاحظات المتعلقة بها؟"
        },
        {
            name: "codeReviewCriterion",
            title: "تقبّل مراجعة الشيفرة",
            question: "هل تتقبل مراجعة شيفرتك البرمجية (Code) وانتقادها تقنيًا، وتستطيع التعامل مع الملاحظات وتحسين عملك بناءً عليها؟"
        },
        {
            name: "deadlinesCriterion",
            title: "الالتزام بالمواعيد",
            question: "هل تستطيع الالتزام بالمهام المسندة إليك والمواعيد النهائية المتفق عليها، وإبلاغ الفريق مسبقًا عند توقع تأخير؟"
        },
        {
            name: "communicationCriterion",
            title: "التواصل وشرح القرارات",
            question: "هل تستطيع شرح المشكلات والحلول والقرارات التقنية التي تتخذها بطريقة واضحة ومفهومة لبقية أعضاء الفريق بشكل تقني وبغير تقني؟"
        },
        {
            name: "teamDecisionsCriterion",
            title: "قرارات الفريق التقنية",
            question: "هل تستطيع الالتزام بالقرارات التقنية التي يتفق عليها الفريق، حتى عند اختلافها مع وجهة نظرك الشخصية؟"
        },
        {
            name: "continuousLearningCriterion",
            title: "التعلم والتطوير المستمر",
            question: "هل لديك استعداد لتعلم تقنيات وأدوات جديدة وتطوير مهاراتك باستمرار وفقًا لاحتياجات المشروع؟"
        }
    ],
    members: [
        {
            id: 0,
            name: "أبُو عُثمَان الهَمَّامِي الهَوَّارِي",
            role: "مهندس برمجيات — مطوّر متكامل بلغة Kotlin",
            bio: "شغوف ببناء أنظمة متكاملة باستخدام Kotlin ومنصاتها المتعددة، يركّز على الأداء والجودة.",
            experienceStart: "1443-10-25",
            cvDetails: {
                "لغات البرمجة": ["Java", "Kotlin", "SQL", "HTML", "CSS", "JavaScript", "C++", "C#", "Python", "PHP", "Bash"],
                "تطوير الموبايل": ["Jetpack Compose", "Legacy Code", "Material Design", "Room Database", "KMP"],
                "تطوير المواقع": ["Kobweb", "Wasm"],
                "تطوير سطح المكتب": ["tkinter"],
                "الواجهة الخلفية": ["Ktor", "JWT", "RESTful APIs", "Exposed", "Firebase", "Supabase"],
                "أُخرى": ["Telegram Bot Development"],
                "قواعد البيانات": ["SQL", "MySQL", "SQL Server", "PostgreSQL", "HSQLDB", "SQLite", "NoSQL MongoDB", "Data Grip"],
                "الأدوات والمنصات": ["Git", "GitHub", "Android Studio", "IntelliJ IDEA", "WebStorm", "Fleet", "Rider", "CLion", "PyCharm", "PhpStorm", "Docker"],
                "التوثيق": ["Markdown", "Mermaid", "JSON", "XML", "Writerside", "Libre Office"],
                "التصميم والإبداع": ["Inkscape", "Canva", "Davinci Resolve", "Logo Design", "Content Creation"]
            },
            skillDetails: {
                "Java": {description: "لغة كائنية التوجه تُستخدم لبناء تطبيقات تعمل على منصات متعددة؛ تشمل المهارة كتابة الشيفرة وتنظيمها والاستفادة من مكتبات Java القياسية.", quote: "The Java programming language is designed to be object oriented from the ground up.", source: "Oracle Java", url: "https://www.oracle.com/java/technologies/introduction-to-java.html"},
                "Kotlin": {description: "لغة حديثة موجزة تعمل على JVM وتتكامل مع Java، وتدعم تطوير تطبيقات أندرويد والخدمات الخلفية ومشاركة الشيفرة بين المنصات.", quote: "Kotlin is a modern language that's concise, multiplatform", source: "Kotlin Documentation", url: "https://kotlinlang.org/docs/getting-started.html"},
                "SQL": {description: "لغة للاستعلام عن البيانات العلائقية وتعديلها؛ تشمل كتابة أوامر القراءة والإضافة والتحديث، وفهم الجداول والعلاقات والقيود.", quote: "uses and extends the SQL language.", source: "PostgreSQL: About", url: "https://www.postgresql.org/about/"},
                "HTML": {description: "لغة ترميز تصف بنية صفحة الويب ومحتواها، مثل العناوين والفقرات والروابط والنماذج، لتتمكن المتصفحات من عرضها.", quote: "HTML is the most basic building block of the Web.", source: "MDN Web Docs", url: "https://developer.mozilla.org/en-US/docs/Web/HTML"},
                "CSS": {description: "لغة تنسيق تتحكم بمظهر صفحات الويب وتخطيطها، من الألوان والخطوط إلى الاستجابة لأحجام الشاشات والحركة.", quote: "CSS is a stylesheet language used to describe the presentation of a document.", source: "MDN Web Docs", url: "https://developer.mozilla.org/en-US/docs/Web/CSS"},
                "JavaScript": {description: "لغة برمجة تضيف السلوك والتفاعل إلى صفحات الويب، وتُستخدم أيضًا خارج المتصفح لبناء أدوات وخدمات تعمل على الخادم.", quote: "JavaScript (JS) is a lightweight interpreted", source: "MDN Web Docs", url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript"},
                "C++": {description: "لغة برمجة عامة تجمع التحكم منخفض المستوى مع التجريدات عالية المستوى؛ تُستخدم في الأنظمة والألعاب والتطبيقات التي تحتاج أداءً.", quote: "C++ is a general-purpose programming language with a bias towards systems programming.", source: "Standard C++", url: "https://isocpp.org/wiki/faq/big-picture"},
                "C#": {description: "لغة حديثة من منظومة .NET، تدعم البرمجة الكائنية والأنواع الآمنة، وتُستخدم في تطبيقات الويب وسطح المكتب والألعاب.", quote: "C# is a modern, object-oriented, and type-safe programming language.", source: "Microsoft Learn", url: "https://learn.microsoft.com/en-us/dotnet/csharp/tour-of-csharp/overview"},
                "Python": {description: "لغة عالية المستوى ذات صياغة واضحة ومكتبات واسعة؛ تناسب الأتمتة والبرمجة النصية وتطبيقات الويب وتحليل البيانات.", quote: "Python is an easy to learn, powerful programming language.", source: "Python Documentation", url: "https://docs.python.org/3/tutorial/"},
                "PHP": {description: "لغة برمجة نصية تُستخدم غالبًا على الخادم لإنشاء صفحات وتطبيقات ويب ديناميكية، ومعالجة الطلبات والتعامل مع قواعد البيانات.", quote: "PHP is a widely-used open source general-purpose scripting language.", source: "PHP Manual", url: "https://www.php.net/manual/en/introduction.php"},
                "Bash": {description: "مفسّر أوامر وبيئة برمجية في أنظمة Unix-like؛ تُستخدم أوامره وسكربتاته لأتمتة المهام وإدارة الملفات وتشغيل الأدوات.", quote: "Bash contains features that appear in other popular shells.", source: "GNU Bash Reference Manual", url: "https://www.gnu.org/software/bash/manual/"},
                "Jetpack Compose": {description: "مجموعة أدوات تصريحية لبناء واجهات أندرويد بلغة Kotlin؛ تصف الواجهة بوصفها دوالًا قابلة للتركيب وتحدّثها استجابةً لتغير الحالة.", quote: "Jetpack Compose is Android's recommended modern toolkit for building native UI.", source: "Android Developers", url: "https://developer.android.com/develop/ui/compose"},
                "Legacy Code": {description: "التعامل مع شيفرة قائمة قد تفتقر إلى اختبارات أو توثيق كافٍ؛ يتطلب فهم سلوكها أولًا ثم تعديلها تدريجيًا مع الحفاظ على عملها.", quote: "Modernize legacy applications and infrastructure faster with AI.", source: "Google Cloud", url: "https://cloud.google.com/solutions/modernize"},
                "Material Design": {description: "نظام تصميم من Google يوفّر إرشادات ومكونات وأدوات لبناء واجهات متناسقة؛ يشمل الألوان والطباعة والأشكال وأنماط التفاعل.", quote: "Material Design is an adaptable system of guidelines, components, and tools.", source: "Material Design", url: "https://m3.material.io/"},
                "Room Database": {description: "طبقة تجريد فوق SQLite لأندرويد؛ تعرّف مخطط قاعدة البيانات عبر الكيانات وتتيح الاستعلام والوصول إلى البيانات باستخدام DAO.", quote: "The Room persistence library provides an abstraction layer over SQLite.", source: "Android Developers", url: "https://developer.android.com/training/data-storage/room"},
                "KMP": {description: "Kotlin Multiplatform يتيح مشاركة منطق التطبيق والشيفرة بين منصات مختلفة، مع إمكانية الاحتفاظ بواجهات وتجارب مستخدم أصلية لكل منصة.", quote: "Write your app's data handling and business logic once with Kotlin Multiplatform.", source: "Kotlin Multiplatform", url: "https://kotlinlang.org/multiplatform/"},
                "Kobweb": {description: "إطار عمل لتطوير مواقع وتطبيقات ويب باستخدام Kotlin؛ يوفر أدوات لبناء الواجهات والتنقل وتنسيق الصفحات ضمن مشروع Kotlin.", quote: "Kobweb is an opinionated Kotlin framework for creating websites and web apps.", source: "Kobweb Documentation", url: "https://kobweb.varabyte.com/docs"},
                "Wasm": {description: "تنسيق تعليمات ثنائي محمول للويب، صُمم ليعمل بكفاءة داخل المتصفح إلى جانب JavaScript، ويسمح بتشغيل شيفرة مترجمة من لغات أخرى.", quote: "WebAssembly is a type of code that can be run in modern web browsers.", source: "MDN Web Docs", url: "https://developer.mozilla.org/en-US/docs/WebAssembly"},
                "tkinter": {description: "الواجهة القياسية في Python لمجموعة أدوات Tcl/Tk؛ تتيح إنشاء نوافذ وعناصر تحكم رسومية لتطبيقات سطح المكتب.", quote: "The tkinter package is the standard Python interface to the Tcl/Tk GUI toolkit.", source: "Python Documentation", url: "https://docs.python.org/3/library/tkinter.html"},
                "Ktor": {description: "إطار عمل من Kotlin لإنشاء خدمات وتطبيقات غير متزامنة؛ يتضمن مكونات لبناء خوادم HTTP والعملاء والتعامل مع المسارات والملحقات.", quote: "Create asynchronous client and server applications.", source: "Ktor Framework", url: "https://ktor.io/"},
                "JWT": {description: "صيغة مدمجة وآمنة للروابط لتمثيل المطالبات بين طرفين؛ قد تُوقّع للتحقق من سلامتها أو تُشفّر لحماية محتواها.", quote: "JSON Web Token (JWT) is a compact, URL-safe means of representing claims.", source: "RFC 7519 (IETF)", url: "https://www.rfc-editor.org/rfc/rfc7519"},
                "RESTful APIs": {description: "تصميم واجهات خدمات وفق أسلوب REST؛ ينظم الموارد وعناوينها والتفاعل معها عبر تمثيلات وعمليات HTTP.", quote: "The Representational State Transfer (REST) style is an abstraction.", source: "Roy Fielding's Dissertation", url: "https://www.ics.uci.edu/~fielding/pubs/dissertation/top.htm"},
                "Exposed": {description: "مكتبة SQL من JetBrains للغة Kotlin؛ توفر واجهة DSL لبناء الاستعلامات وواجهة DAO للوصول إلى الكيانات وقواعد البيانات.", quote: "Exposed is a lightweight SQL library on top of a JDBC driver for Kotlin.", source: "JetBrains Exposed Documentation", url: "https://www.jetbrains.com/help/exposed/about.html"},
                "Firebase": {description: "مجموعة خدمات تطوير تطبيقات من Google تشمل تخزين البيانات والمصادقة والاستضافة والتحليلات؛ تختار منها الخدمات المناسبة للتطبيق.", quote: "Get to market quickly and securely with products that can scale globally.", source: "Firebase Documentation", url: "https://firebase.google.com/docs"},
                "Supabase": {description: "منصة تطوير تطبيقات مبنية حول PostgreSQL؛ تجمع قاعدة البيانات مع خدمات مثل المصادقة والتخزين وواجهات API.", quote: "Build in a weekend. Scale to millions.", source: "Supabase", url: "https://supabase.com/"},
                "Telegram Bot Development": {description: "إنشاء برامج تتفاعل مع Telegram عبر Bot API؛ تستقبل التحديثات وترسل الرسائل وتنفذ إجراءات البوت من خلال طلبات HTTP.", quote: "The Bot API is an HTTP-based interface.", source: "Telegram Bot API", url: "https://core.telegram.org/bots/api"},
                "MySQL": {description: "نظام إدارة قواعد بيانات علائقية؛ تُستخدم فيه SQL لتعريف البيانات وتخزينها والاستعلام عنها وإدارة الوصول إليها.", quote: "MySQL is the world's most popular open source database.", source: "About MySQL", url: "https://www.mysql.com/about/"},
                "SQL Server": {description: "نظام إدارة قواعد بيانات علائقية من Microsoft؛ يخزن البيانات ويعالجها ويؤمنها، وتُدار قواعده وتُستعلم باستخدام T-SQL.", quote: "Microsoft SQL Server is a relational database management system (RDBMS).", source: "Microsoft Learn", url: "https://learn.microsoft.com/en-us/sql/sql-server/what-is-sql-server"},
                "PostgreSQL": {description: "نظام قواعد بيانات علائقي كائني مفتوح المصدر؛ يدعم SQL وميزات متقدمة للمعاملات والتكامل والفهارس والامتدادات.", quote: "open source object-relational database system.", source: "PostgreSQL: About", url: "https://www.postgresql.org/about/"},
                "HSQLDB": {description: "محرك قواعد بيانات علائقية مكتوب بجافا؛ يمكن تشغيله داخل الذاكرة أو على القرص، وبوضع مضمّن أو كخادم.", quote: "HSQLDB is the leading SQL relational database system written in Java.", source: "HSQLDB", url: "https://hsqldb.org/"},
                "SQLite": {description: "محرك SQL صغير ومضمّن لا يحتاج إلى خادم مستقل؛ يخزن قاعدة البيانات كاملة في ملف، ويستخدم كثيرًا في التطبيقات المحلية.", quote: "self-contained, serverless, zero-configuration, transactional SQL database engine.", source: "About SQLite", url: "https://www.sqlite.org/about.html"},
                "NoSQL MongoDB": {description: "قاعدة بيانات مستندية تخزن السجلات في مستندات مرنة شبيهة بـJSON؛ تتيح تمثيل البيانات المتداخلة والاستعلام عنها وتوسيعها.", quote: "MongoDB is a document database.", source: "MongoDB Manual", url: "https://www.mongodb.com/docs/manual/introduction/"},
                "Data Grip": {description: "بيئة تطوير من JetBrains لقواعد البيانات وSQL؛ تساعد على الاتصال بمصادر البيانات واستكشاف المخططات وكتابة الاستعلامات.", quote: "Many databases, one tool.", source: "DataGrip", url: "https://www.jetbrains.com/datagrip/"},
                "Git": {description: "نظام موزع للتحكم بالإصدارات؛ يسجل تغييرات الملفات، ويتيح إنشاء الفروع ودمجها والعمل على المشروع دون اتصال دائم بخادم مركزي.", quote: "Speed and performance has always been a primary design goal of Git.", source: "Git", url: "https://git-scm.com/about/small-and-fast"},
                "GitHub": {description: "منصة لاستضافة مستودعات Git والتعاون حول الشيفرة؛ توفر مراجعة التغييرات وإدارة المشكلات وأدوات أتمتة التطوير.", quote: "Write and store code, develop new features safely.", source: "GitHub Docs", url: "https://docs.github.com/en/get-started/start-your-journey/what-is-github"},
                "Android Studio": {description: "بيئة التطوير الرسمية لتطبيقات Android؛ تجمع محرر الشيفرة ونظام البناء والمحاكي وأدوات الاختبار وتحليل الأداء.", quote: "the official Integrated Development Environment (IDE) for Android app development.", source: "Android Developers", url: "https://developer.android.com/studio/intro"},
                "IntelliJ IDEA": {description: "بيئة تطوير متكاملة من JetBrains تدعم Java وKotlin؛ توفر أدوات تحرير الشيفرة والتنقل وإعادة الهيكلة والاختبار.", quote: "The Leading IDE for Professional Development in Java and Kotlin.", source: "IntelliJ IDEA", url: "https://www.jetbrains.com/idea/"},
                "WebStorm": {description: "بيئة تطوير من JetBrains لتطبيقات JavaScript وTypeScript؛ تضم محررًا ذكيًا وأدوات تصحيح واختبار وتكاملًا مع أطر الويب.", quote: "The JavaScript and TypeScript IDE.", source: "WebStorm", url: "https://www.jetbrains.com/webstorm/"},
                "Fleet": {description: "محرر وبيئة تطوير تجريبي سابق من JetBrains. أعلنت الشركة إيقاف تنزيله وتحديثه في ٢٢ ديسمبر ٢٠٢٥، لذا يُذكر هنا كخبرة سابقة لا كمنتج متاح حاليًا.", quote: "Starting December 22, 2025, Fleet will no longer be available for download.", source: "The Future of Fleet — JetBrains", url: "https://blog.jetbrains.com/fleet/2025/12/the-future-of-fleet"},
                "Rider": {description: "بيئة تطوير متكاملة متعددة المنصات من JetBrains لتطبيقات .NET؛ توفر أدوات تحرير وتصحيح واختبار ومراجعة للشيفرة.", quote: "Cross-platform .NET IDE.", source: "Rider", url: "https://www.jetbrains.com/rider/"},
                "CLion": {description: "بيئة تطوير متكاملة من JetBrains للغتي C وC++؛ تتكامل مع أنظمة البناء وأدوات التصحيح وتحليل الشيفرة.", quote: "A cross-platform IDE for C and C++.", source: "CLion", url: "https://www.jetbrains.com/clion/"},
                "PyCharm": {description: "بيئة تطوير من JetBrains للغة Python؛ تساعد على كتابة الشيفرة والتنقل فيها وتصحيحها واختبار تطبيقات Python.", quote: "The only Python IDE you need.", source: "PyCharm", url: "https://www.jetbrains.com/pycharm/"},
                "PhpStorm": {description: "بيئة تطوير من JetBrains للغة PHP وتطبيقات الويب؛ توفر أدوات تحرير وتصحيح وتكاملًا مع أطر العمل وقواعد البيانات.", quote: "The IDE for Web and PHP.", source: "PhpStorm", url: "https://www.jetbrains.com/phpstorm/"},
                "Docker": {description: "منصة لبناء التطبيقات وتغليفها وتشغيلها داخل حاويات؛ تساعد على نقل بيئات التشغيل والاعتماديات بصورة متسقة بين الأجهزة.", quote: "Docker is an open platform for developing, shipping, and running applications.", source: "Docker Documentation", url: "https://docs.docker.com/get-started/docker-overview/"},
                "Markdown": {description: "صيغة نصية خفيفة لكتابة مستندات منظمة؛ تستخدم علامات بسيطة للعناوين والقوائم والروابط والتأكيد ومقاطع الشيفرة.", quote: "Markdown is a plain text format for writing structured documents.", source: "CommonMark Specification", url: "https://commonmark.org/"},
                "Mermaid": {description: "أداة لإنشاء مخططات ورسوم بيانية انطلاقًا من تعريفات نصية؛ تدمج المخططات في الوثائق وتحدّثها مع تغيّر الشيفرة.", quote: "Mermaid lets you create diagrams and visualizations using text and code.", source: "Mermaid Documentation", url: "https://mermaid.js.org/intro/"},
                "JSON": {description: "صيغة نصية خفيفة ومستقلة عن لغة البرمجة لتبادل البيانات؛ تمثل القيم والكائنات والمصفوفات بطريقة قابلة للقراءة والمعالجة.", quote: "JSON is a lightweight data-interchange format.", source: "JSON.org", url: "https://www.json.org/json-en.html"},
                "XML": {description: "لغة ترميز قابلة للتوسعة لوصف البيانات المنظمة؛ تستخدم عناصر وسمات متداخلة، وتُستعمل لتبادل البيانات وتوثيقها.", quote: "a simple, very flexible text format derived from SGML.", source: "W3C", url: "https://www.w3.org/XML/"},
                "Writerside": {description: "أداة تأليف توثيق من JetBrains؛ تنظّم محتوى المساعدة وتتيح كتابة المقالات وإدارة بنية موقع الوثائق ونشرها.", quote: "Write, Test, Build, and Publish Great Product and API Documentation.", source: "Writerside", url: "https://www.jetbrains.com/writerside/"},
                "Libre Office": {description: "حزمة مكتبية حرة ومفتوحة المصدر لإنشاء المستندات والجداول والعروض التقديمية والرسوم، مع دعم صيغ ملفات متعددة.", quote: "LibreOffice is a powerful and free office suite.", source: "LibreOffice", url: "https://www.libreoffice.org/discover/libreoffice/"},
                "Inkscape": {description: "محرر رسومات متجهية حر ومفتوح المصدر؛ يستخدم للرسم التوضيحي التقني والفني وتصميم الشعارات والرسوم القابلة للتكبير.", quote: "Inkscape is a Free and open source vector graphics editor.", source: "Inkscape", url: "https://inkscape.org/about/"},
                "Canva": {description: "أداة تصميم مرئي عبر الويب؛ تساعد على إعداد منشورات وعروض ومواد تسويقية باستخدام القوالب والعناصر الرسومية.", quote: "Canva is an online design and publishing tool.", source: "About Canva", url: "https://www.canva.com/about"},
                "Davinci Resolve": {description: "برنامج إنتاج مرئي يجمع تحرير الفيديو وتصحيح الألوان والمؤثرات البصرية والرسوم والصوت ضمن تطبيق واحد.", quote: "All in one solution for editing, color, VFX, motion graphics and audio.", source: "Blackmagic Design", url: "https://www.blackmagicdesign.com/products/davinciresolve"},
                "Logo Design": {description: "تصميم علامة بصرية تعرّف مشروعًا أو جهة؛ يشمل تطوير فكرة وشكل وألوان واضحة قابلة للاستخدام في أحجام ووسائط مختلفة.", quote: "Canva’s logo maker and editor is made for non-designers.", source: "Canva Logo Maker", url: "https://www.canva.com/create/logos/"},
                "Content Creation": {description: "إعداد مواد رقمية لجمهور محدد، من الفكرة والبحث إلى الإنتاج والتحرير والنشر، مع مراعاة المنصة وهدف المحتوى.", quote: "Everything you need to create and manage a channel.", source: "YouTube Creators", url: "https://www.youtube.com/creators/search"}
            }
        }
    ],
    projects: [
        {
            id: "munazzim-meem-alef",
            title: "مُنَظِّم مِيم أَلِف",
            year: "1448",
            comingSoon: true,
            category: "Desktop",
            desc: "مساحة عمل مكتبية محلية لتنظيم المهام والأفكار والفرص المهنية والوقت، مع بحث موحد وتقويم هجري ولوحة ملخصات.",
            longDescription: "تطبيق سطح مكتب للتخطيط الشخصي يجمع تنظيم المهام والأفكار والفرص المهنية ومتابعة الوقت في مكان واحد. يعمل ببيانات محلية دون حساب سحابي أو مزامنة، ويوفر واجهة عربية وإنجليزية مع دعم اتجاه الكتابة من اليمين إلى اليسار.",
            targetAudience: "للأفراد الذين يريدون تنظيم أعمالهم ومهامهم وأفكارهم وفرصهم المهنية في مساحة تخطيط شخصية واحدة.",
            features: [
                {
                    title: "تنظيم المهام",
                    description: "إنشاء المهام وترتيبها حسب الحالة والأولوية والتصنيف وتاريخ الاستحقاق والشركة المرتبطة اختياريًا، مع البحث والتصفية والفرز."
                },
                {
                    title: "أساليب تخطيط متعددة",
                    description: "اختيار أسلوب التخطيط المناسب: Kanban أو Scrum أو Timeboxing أو GTD أو MoSCoW أو مصفوفة أيزنهاور."
                },
                {
                    title: "قالب دورة حياة المشروع",
                    description: "إنشاء مهام المشروع من قالب قابل للتخصيص لدورة حياة تطوير البرمجيات باللغتين العربية والإنجليزية، مع اختيار المراحل اللازمة فقط."
                },
                {
                    title: "تجميع الأفكار",
                    description: "تسجيل الأفكار وتنظيمها بحسب حالتها وتصنيفها للعودة إليها ومتابعتها."
                },
                {
                    title: "متابعة الفرص المهنية",
                    description: "تسجيل فرص العمل ومراحل التقديم والشركات والمواقع ومواعيد المتابعة المرتبطة بكل فرصة."
                },
                {
                    title: "التقويم والوقت",
                    description: "مراجعة تواريخ المهام والفرص المهنية في تقويم هجري، وتسجيل الوقت ومراجعته ضمن عروض يومية وأسبوعية وشهرية."
                },
                {
                    title: "بحث موحد",
                    description: "البحث في المهام والأفكار والفرص المهنية والشركات من نقطة واحدة."
                },
                {
                    title: "لوحة ملخصات وإشعارات",
                    description: "عرض ملخصات عن العمل وإدارة الإشعارات داخل التطبيق."
                },
                {
                    title: "تخصيص ونسخ احتياطي",
                    description: "ضبط اللغة والمظهر وشاشة بدء التشغيل وتفضيلات الشريط الجانبي، وإنشاء نسخة احتياطية من قاعدة البيانات أو استعادتها من الإعدادات."
                }
            ],
            planningMethods: ["Kanban", "Scrum", "Timeboxing", "GTD", "MoSCoW", "مصفوفة أيزنهاور"],
            technicalDetails: [
                {label: "لغة البرمجة", value: "Kotlin 2.4.21 مع Kotlin Multiplatform"},
                {label: "واجهة المستخدم", value: "Compose Multiplatform 1.12.2 وMaterial 3"},
                {label: "قاعدة البيانات", value: "SQLite محلية عبر SQLDelight 2.4.1"},
                {label: "البنية", value: "تطبيق سطح المكتب في desktopApp، ومنطق وواجهات ومخازن بيانات مشتركة في shared"},
                {label: "أدوات البناء", value: "Gradle Wrapper 9.5.1 وJDK 25 للتطوير والبناء"}
            ],
            privacy: "تُحفظ بيانات التخطيط في قاعدة SQLite محلية ضمن مجلد بيانات التطبيق في نظام التشغيل. لا يتطلب التطبيق حسابًا سحابيًا ولا يتضمن مزامنة سحابية؛ ويمكن إنشاء نسخة احتياطية محلية أو استعادتها من الإعدادات.",
            releaseInfo: {
                version: "1.0.0",
                status: "مرشح إصدار قيد التجهيز، وليس إصدارًا منشورًا.",
                distribution: "أُعدّت حزم Windows MSI وLinux x64 DEB وفُحصت، لكنها لم تُنشر بعد. التثبيت والتشغيل التفاعلي على Linux ما زالا بحاجة إلى تحقق."
            },
            tags: ["Kotlin", "Kotlin Multiplatform", "Compose Multiplatform", "SQLDelight", "SQLite"],
            media: [
                // {type: "video", src: "videos/1.mp4", poster: "images/1.png", alt: "عرض للمشروع"},
                {type: "image", src: "images/mma/munazzim-meem-alef-preview.webp", alt: "لقطة شاشة من واجهة تطبيق مُنَظِّم مِيم أَلِف", label: "واجهة مُنَظِّم مِيم أَلِف"}
            ],
            githubLink: "https://github.com/Barmajaa/MunazzimMeemAlef"
            // websiteLink: ""
        }
    ],
    contributedProjects: [],
    contacts: [
        {
            icon: "■",
            label: "البريد الإلكتروني",
            value: "barmajaa.tech@gmail.com"
        },
        {
            icon: "◆",
            label: "جيتهب",
            value: "https://github.com/Barmajaa",
            audience: {count: 4, label: "متابع"}
        },
        {
            icon: "▲",
            label: "تيليجرام",
            items: [
                {
                    label: "القناة",
                    value: "https://t.me/Barmajaa",
                    audience: {count: 4378, label: "مشترك"}
                },
                {
                    label: "المجموعة",
                    value: "https://t.me/HadeethBarmajaa",
                    audience: {count: 347, label: "عضو"}
                },
                {
                    label: "خاص",
                    value: "https://t.me/BarmajaaChat"
                }
            ]
        },
        {
            icon: "▰",
            label: "يوتيوب",
            value: "https://www.youtube.com/@Barmajaa",
            audience: {count: 58, label: "مشترك"}
        }
    ]
};

export const chartState = {
    selectedYear: "all"
};
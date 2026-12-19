export const data = {
    members: [
        {
            id: 0,
            name: "أبُو عُثمَان الهَمَّامِي الهَوَّارِي",
            role: "مهندس برمجيات — مطوّر Full-Stack بلغة Kotlin",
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
            }
        }
    ],
    projects: [
        {
            title: "مُنَظِّم مِيم أَلِف",
            year: "1448",
            comingSoon: true,
            category: "Desktop",
            desc: "إدارة التقديم على الوظائف وتتبع أفكار المشاريع وسيرها وتسعيرها.",
            tags: ["Kotlin", "Jetpack Compose", "KMP"],
            media: [
                {type: "video", src: "videos/project-demo.mp4", poster: "images/project-poster.png", alt: "عرض للمشروع"},
                {type: "image", src: "images/project-screen.png", alt: "لقطة من المشروع"},
                {type: "image", src: "images/project-screen.png", alt: "لقطة من المشروع"},
                {type: "image", src: "images/project-screen.png", alt: "لقطة من المشروع"},
                {type: "image", src: "images/project-screen.png", alt: "لقطة من المشروع"},
                {type: "image", src: "images/project-screen.png", alt: "لقطة من المشروع"},
                {type: "image", src: "images/project-screen.png", alt: "لقطة من المشروع"},
                {type: "image", src: "images/project-screen.png", alt: "لقطة من المشروع"},
            ],
            githubLink: "https://github.com/Barmajaa/MunazzimMeemAlef",
            websiteLink: ""
        }
    ],
    contacts: [
        {
            icon: "■",
            label: "البريد الإلكتروني",
            value: "barmajaa.tech@gmail.com"
        },
        {
            icon: "◆",
            label: "جيتهب",
            value: "https://github.com/Barmajaa"
        },
        {
            icon: "▲",
            label: "تيليجرام",
            items: [
                {
                    label: "القناة",
                    value: "https://t.me/Barmajaa"
                },
                {
                    label: "المجموعة",
                    value: "https://t.me/HadeethBarmajaa"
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
            value: "https://www.youtube.com/@Barmajaa"
        }
    ]
};

export const chartState = {
    selectedYear: "all"
};
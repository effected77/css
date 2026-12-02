export type Language = 'en' | 'fr' | 'ar';

export interface Translations {
  [key: string]: {
    en: string;
    fr: string;
    ar: string;
  };
}

export const translations: Translations = {
  // Institutional Univ Saida Header
  'univ.republic': {
    en: "People's Democratic Republic of Algeria",
    fr: "République Algérienne Démocratique et Populaire",
    ar: "الجمهورية الجزائرية الديمقراطية الشعبية",
  },
  'univ.ministry': {
    en: "Ministry of Higher Education and Scientific Research",
    fr: "Ministère de l'Enseignement Supérieur et de la Recherche Scientifique",
    ar: "وزارة التعليم العالي والبحث العلمي",
  },
  'univ.name': {
    en: "University of Saida Dr. Moulay Tahar",
    fr: "Université Dr. Moulay Tahar de Saïda",
    ar: "جامعة الدكتور مولاي الطاهر - سعيدة",
  },
  'univ.faculty': {
    en: "Faculty of Mathematics, Computer Science & Telecommunications",
    fr: "Faculté des Mathématiques, de l'Informatique et des Télécommunications",
    ar: "كلية الرياضيات والإعلام الآلي والاتصالات",
  },
  'univ.portal': {
    en: "University Portal",
    fr: "Portail Universitaire",
    ar: "بوابة الجامعة",
  },
  'univ.moodle': {
    en: "E-Learning (Moodle)",
    fr: "E-Learning (Moodle)",
    ar: "التعليم عن بعد (Moodle)",
  },
  'univ.library': {
    en: "Digital Library",
    fr: "Bibliothèque Numérique",
    ar: "المكتبة الرقمية",
  },
  'univ.progres': {
    en: "PROGRES Student Portal",
    fr: "Portail Étudiant PROGRES",
    ar: "بوابة الطالب بروقرس",
  },
  'univ.iso': {
    en: "ISO 8601 Standard Quality Compliant · MESRS Club Accreditation N° 2024/09",
    fr: "Conforme aux normes ISO 8601 · Agrément Club MESRS N° 2024/09",
    ar: "مطابق لمعايير الجودة الدولية ISO 8601 · اعتماد نادي علمي MESRS رقم 2024/09",
  },

  // Navbar
  'nav.home': { en: 'HOME', fr: 'ACCUEIL', ar: 'الرئيسية' },
  'nav.upcoming': { en: 'UPCOMING', fr: 'À VENIR', ar: 'القادمة' },
  'nav.about': { en: 'ABOUT', fr: 'À PROPOS', ar: 'عن النادي' },
  'nav.voices': { en: 'VOICES', fr: 'TÉMOIGNAGES', ar: 'آراء' },
  'nav.workshops': { en: 'WORKSHOPS', fr: 'ATELIERS', ar: 'الورشات' },
  'nav.join': { en: 'JOIN', fr: 'REJOINDRE', ar: 'الانضمام' },
  'nav.team': { en: 'TEAM', fr: 'ÉQUIPE', ar: 'الأعضاء' },
  'nav.contact': { en: 'CONTACT', fr: 'CONTACT', ar: 'اتصل بنا' },
  'nav.terminal': { en: 'TERMINAL', fr: 'TERMINAL', ar: 'الموجّه' },
  'nav.admin': { en: 'ADMIN', fr: 'ADMIN', ar: 'لوحة التحكم' },
  'nav.digital_pass': { en: 'DIGITAL PASS', fr: 'PASS DIGITAL', ar: 'بطاقة النادي' },

  // Hero Section
  'hero.badge': {
    en: 'FACULTY OF MIT • UNIVERSITY OF SAIDA',
    fr: 'FACULTÉ DES MIT • UNIVERSITÉ DE SAÏDA',
    ar: 'كلية الرياضيات والإعلام الآلي • جامعة سعيدة',
  },
  'hero.title_part1': {
    en: 'WHERE STUDENTS BECOME',
    fr: 'LÀ OÙ LES ÉTUDIANTS DEVIENNENT',
    ar: 'حيث يتحول الطلاب إلى',
  },
  'hero.title_part2': {
    en: 'ENGINEERS & BUILDERS',
    fr: 'INGÉNIEURS & BÂTISSEURS',
    ar: 'مهندسين ومبتكرين',
  },
  'hero.description': {
    en: 'Computer Science Students Club (CSSC) at Dr. Moulay Tahar University. Hands-on coding bootcamps, low-level systems, Linux administration, and collaborative open-source engineering.',
    fr: 'Club des Étudiants en Informatique (CSSC) à l’Université Dr. Moulay Tahar. Bootcamps intensifs, systèmes bas niveau, administration Linux et ingénierie open source.',
    ar: 'نادي طلاب الإعلام الآلي (CSSC) بجامعة الدكتور مولاي الطاهر بسعيدة. ورشات برمجية تطبيقية، أنظمة تشغيل، تدريب لينكس، وتطوير برمجيات حقيقية بالتعاون الجماعي.',
  },
  'hero.explore_events': {
    en: 'Explore Workshops',
    fr: 'Explorer les Ateliers',
    ar: 'استكشاف الورشات',
  },
  'hero.join_club': {
    en: 'Join The Club',
    fr: 'Rejoindre le Club',
    ar: 'انضم إلى النادي',
  },
  'hero.open_terminal': {
    en: 'Open CSSC Terminal',
    fr: 'Ouvrir Terminal CSSC',
    ar: 'فتح موجّه الأوامر',
  },
  'hero.stat_members': { en: 'Executive Board Leads', fr: 'Membres du Bureau', ar: 'مسؤولو المكتب التنفيذي' },
  'hero.stat_events': { en: 'Technical Workshops', fr: 'Ateliers Techniques', ar: 'ورشة تدريبية' },
  'hero.stat_hours': { en: 'Training Hours', fr: 'Heures de Formation', ar: 'ساعة تكوين' },
  'hero.stat_founded': { en: 'Academic Year', fr: 'Année Universitaire', ar: 'سنة التأسيس' },
  'hero.proven_impact': {
    en: 'PROVEN CLUB IMPACT BY THE NUMBERS',
    fr: 'L\'IMPACT DU CLUB EN CHIFFRES',
    ar: 'إنجازات النادي بالأرقام',
  },
  'hero.learners_label': {
    en: 'Active Student Learners',
    fr: 'Étudiants Formés',
    ar: 'طالب مستفيد من التكوين',
  },
  'hero.student_led_label': {
    en: 'Student-Driven Initiatives',
    fr: 'Initiatives Étudiantes',
    ar: 'مبادرات طلابية 100%',
  },

  // Spotlight Section (Workshop & Events Spotlight)
  'spotlight.title_part1': {
    en: 'Workshop & events',
    fr: 'Ateliers & événements',
    ar: 'الورشات والفعاليات',
  },
  'spotlight.title_part2': {
    en: 'Spotlight',
    fr: 'En Vedette',
    ar: 'المميزة',
  },
  'spotlight.subtitle': {
    en: 'Reserve your seat for the next in-person interactive session at the university. No sign-up fees. Ever.',
    fr: 'Réservez votre place pour la prochaine session interactive en présentiel à l\'université. Gratuit, toujours.',
    ar: 'احجز مقعدك في الجلسة التفاعلية الحضورية القادمة بالجامعة. مجانية تماماً ودون أي رسوم.',
  },
  'spotlight.next_session': {
    en: 'Next Live Session',
    fr: 'Prochaine Session en Direct',
    ar: 'الجلسة الحضورية القادمة',
  },
  'spotlight.started': {
    en: 'Started · Live Now',
    fr: 'En Cours · En Direct',
    ar: 'انطلقت الآن · بث مباشر',
  },
  'spotlight.hands_on': {
    en: 'Hands-on Session',
    fr: 'Session Pratique',
    ar: 'جلسة تطبيقية',
  },
  'spotlight.starts': {
    en: 'Starts',
    fr: 'Débute à',
    ar: 'يبدأ في',
  },
  'spotlight.free_entry': {
    en: 'Free Entry · All Students',
    fr: 'Entrée Gratuite · Tous Étudiants',
    ar: 'دخول مجاني · لجميع الطلبة',
  },
  'spotlight.register_btn': {
    en: 'Register for Event',
    fr: 'S\'inscrire à l\'Événement',
    ar: 'التسجيل في الفعالية',
  },
  'spotlight.registration_closed': {
    en: 'Registration Closed',
    fr: 'Inscriptions Clôturées',
    ar: 'التسجيل مغلق',
  },
  'spotlight.explore_events': {
    en: 'Explore Events',
    fr: 'Explorer les Événements',
    ar: 'استكشاف الفعاليات',
  },
  'spotlight.empty_title': {
    en: 'No currently upcoming event',
    fr: 'Aucun événement à venir pour le moment',
    ar: 'لا توجد فعاليات قادمة حالياً',
  },
  'spotlight.empty_p': {
    en: 'All currently scheduled workshops have wrapped up. Browse the archive below, or check back - next term\'s lineup drops soon.',
    fr: 'Tous les ateliers actuellement programmés sont terminés. Parcourez les archives ci-dessous ou revenez bientôt.',
    ar: 'جميع الورشات المجدولة حالياً قد اختتمت. تصفح الأرشيف أدناه أو ترقب الإعلان عن ورشات جديدة قريباً.',
  },
  'spotlight.explore_archive': {
    en: 'Explore Events Archive',
    fr: 'Explorer l\'Archive des Événements',
    ar: 'تصفح أرشيف الفعاليات',
  },
  'spotlight.day_session': {
    en: '1 Day Session',
    fr: 'Session d\'un Jour',
    ar: 'جلسة يوم كامل',
  },
  'spotlight.days_bootcamp': {
    en: 'Days Bootcamp',
    fr: 'Jours de Bootcamp',
    ar: 'أيام مخيم تدريبي',
  },

  // Upcoming Event Banner
  'upcoming.badge': {
    en: 'NEXT SCHEDULED SESSION',
    fr: 'PROCHAINE SESSION PLANIFIÉE',
    ar: 'الورشة القادمة المجدولة',
  },
  'upcoming.iso_format': {
    en: 'ISO 8601 Date Standard',
    fr: 'Norme de Date ISO 8601',
    ar: 'معيار التاريخ الدولي ISO 8601',
  },
  'upcoming.register': {
    en: 'Register Now',
    fr: 'S\'inscrire Maintenant',
    ar: 'سجل حضورك الآن',
  },
  'upcoming.details': {
    en: 'Event Details',
    fr: 'Détails de l\'Événement',
    ar: 'تفاصيل الورشة',
  },

  // About Section
  'about.eyebrow': { en: 'OUR PILLARS', fr: 'NOS PILIERS', ar: 'ركائز النادي' },
  'about.why_join': { en: 'Why Join', fr: 'Pourquoi Rejoindre', ar: 'لماذا تنضم إلى' },
  'about.lead': {
    en: 'We\'re more than just a club — we\'re a community of passionate tech enthusiasts working together to learn, grow, and create amazing things.',
    fr: 'Nous sommes plus qu\'un simple club — nous sommes une communauté d\'étudiants passionnés travaillant ensemble pour apprendre, grandir et créer.',
    ar: 'نحن أكثر من مجرد نادٍ — نحن مجتمع من الطلبة الشغوفين بالتقنية نعمل سوياً للتعلم والتطوير وبناء مشاريع حقيقية.',
  },
  'about.feature1_title': { en: 'Hands-on Learning', fr: 'Apprentissage Pratique', ar: 'تعلم تطبيقي مباشر' },
  'about.feature1_desc': {
    en: 'Practical workshops and coding sessions to build real-world skills.',
    fr: 'Ateliers pratiques et sessions de programmation pour forger de réelles compétences.',
    ar: 'ورشات عمل تدريبية وبرمجة مباشرة لاكتساب مهارات حقيقية مطلوبة في الميدان.',
  },
  'about.feature2_title': { en: 'Community', fr: 'Communauté Solidaire', ar: 'مجتمع طلابي ملهم' },
  'about.feature2_desc': {
    en: 'Connect with like-minded students and industry professionals.',
    fr: 'Échangez avec des étudiants passionnés, des mentors et des professionnels du secteur.',
    ar: 'تواصل مع زملاء يشاركونك نفس الاهتمامات التقنية وتعرف على موجهين ومختصين.',
  },
  'about.feature3_title': { en: 'Competitions', fr: 'Compétitions & Hackathons', ar: 'مسابقات وهاكاثونات' },
  'about.feature3_desc': {
    en: 'Participate in hackathons and coding competitions on campus and nationally.',
    fr: 'Participez à des hackathons et à des concours universitaires de programmation.',
    ar: 'خوض غمار المسابقات البرمجية والهاكاثونات الوطنية لتحدي قدراتك وتطوير حلول ذكية.',
  },
  'about.feature4_title': { en: 'Resources', fr: 'Ressources & Mentorat', ar: 'موارد وتوجيه مستمر' },
  'about.feature4_desc': {
    en: 'Access to learning materials, technical mentorship, and career guidance.',
    fr: 'Accès aux ressources pédagogiques, au mentorat technique et à l\'orientation.',
    ar: 'استفد من مراجع تقنية متخصصة، مرافقة وإرشاد لتطوير مسارك المهني والجامعي.',
  },
  'about.title': {
    en: 'Bridging Academic Theory with Real Software Engineering',
    fr: 'Relier la Théorie Académique à l’Ingénierie Logicielle Réelle',
    ar: 'الجسر بين الدراسة الأكاديمية وهندسة البرمجيات الحقيقية',
  },
  'about.p1': {
    en: 'CSSC was established under the Faculty of MIT at the University of Saïda with a singular vision: to empower computer science students with production-grade skills before graduation.',
    fr: 'Le CSSC a été créé sous l’égide de la Faculté des MIT de l’Université de Saïda avec une vision claire : préparer les étudiants aux standards réels de l’industrie logicielle.',
    ar: 'تأسس نادي طلاب الإعلام الآلي تحت إشراف كلية الرياضيات والإعلام الآلي والاتصالات بجامعة سعيدة بهدف تزويد الطلبة بالمهارات البرمجية والعملية المطلوبة في سوق العمل.',
  },
  'about.pillar1_title': { en: 'Hands-on Workshops', fr: 'Ateliers Pratiques', ar: 'ورشات تطبيقية' },
  'about.pillar1_desc': {
    en: 'No theoretical slides only. We build compilers, install Linux kernels, deploy Django web applications, and manipulate databases directly.',
    fr: 'Pas seulement des cours théoriques. Nous codons, installons Linux, déployons des applications Django et manipulons les bases de données.',
    ar: 'تطبيق عملي مباشر: تثبيت أنظمة لينكس، برمجة بلغة C، بناء تطبيقات الويب باستخدام دجانغو ورياكت، وتدريب حقيقي خطوة بخطوة.',
  },
  'about.pillar2_title': { en: 'Peer Mentorship', fr: 'Mentorat entre Pairs', ar: 'تأطير ومرافقة الأقران' },
  'about.pillar2_desc': {
    en: 'Senior students guide freshmen through algorithms, data structures, and university project workflows with empathy and patience.',
    fr: 'Les étudiants chevronnés guident les nouveaux venus dans les algorithmes, les structures de données et les projets universitaires.',
    ar: 'الطلبة المتفوقون يرافقون زملاءهم الجدد في استيعاب الخوارزميات، هياكل البيانات، ومشاريع التخرج.',
  },
  'about.pillar3_title': { en: 'ISO & Open Standards', fr: 'Normes ISO & Open Source', ar: 'المعايير الدولية والمصدر المفتوح' },
  'about.pillar3_desc': {
    en: 'We advocate for open source, Git version control, ISO data formats, Linux environments, and global software engineering ethics.',
    fr: 'Nous promouvons l’open source, Git, les formats ISO, les environnements Linux et l’éthique du génie logiciel mondial.',
    ar: 'نعتمد برمجيات المصدر المفتوح، نظام التحكم في الإصدارات Git، المعايير الدولية ISO، وبيئات عمل لينكس الاحترافية.',
  },

  // Testimonials / Voices Section
  'testimonials.title_part1': { en: 'Participant', fr: 'Témoignages des', ar: 'آراء' },
  'testimonials.title_part2': { en: 'Voices', fr: 'Participants', ar: 'المشاركين' },
  'testimonials.subtitle': {
    en: 'Real feedback from students and attendees who built projects with us on campus.',
    fr: 'Retours d\'expérience des étudiants qui ont codé et créé avec nous sur le campus.',
    ar: 'انطباعات وتجارب حقيقية لطلبة الجامعة الذين شاركوا معنا في مختلف الورشات والمخيمات البرمجية.',
  },
  'testimonials.item1_role': { en: 'Workshop Participant', fr: 'Participant à l\'Atelier', ar: 'مشارك في الورشة' },
  'testimonials.item1_quote': {
    en: 'Thank you for the course, and thank you for your efforts. It was truly special and hands-on.',
    fr: 'Merci pour cette formation et pour vos efforts. C\'était vraiment pratique et enrichissant.',
    ar: 'شكراً جزيلاً لكم على هذا التكوين الرائع وجهودكم المبذولة. كانت تجربة تطبيقية استثنائية.',
  },
  'testimonials.item2_role': { en: 'CS Undergrad Attendee', fr: 'Étudiante en Informatique', ar: 'طالبة في الإعلام الآلي' },
  'testimonials.item2_quote': {
    en: 'I truly enjoyed the experience - it was incredible. We\'re already waiting for the next bootcamp.',
    fr: 'J\'ai énormément apprécié cette expérience incroyable. Nous attendons déjà le prochain bootcamp avec impatience.',
    ar: 'استمتعت بالتجربة كثيراً، كانت رائعة ومفيدة جداً ونحن بانتظار المخيم التدريبي القادم.',
  },
  'testimonials.item3_role': { en: 'Bootcamp Graduate', fr: 'Diplômé du Bootcamp', ar: 'خريج المخيم التدريبي' },
  'testimonials.item3_quote': {
    en: 'The best thing I\'ve ever joined. I picked up more practical knowledge in three days than in a full semester.',
    fr: 'La meilleure initiative que j\'ai rejointe. J\'ai acquis plus de connaissances pratiques en trois jours qu\'en un semestre entier.',
    ar: 'أفضل مبادرة التحقت بها، تعلمت في ثلاثة أيام من التطبيق العملي أكثر مما تعلمته في سداسي كامل.',
  },
  'testimonials.item4_role': { en: 'Frontend Lab Attendee', fr: 'Participante Lab Frontend', ar: 'مشاركة في ورشة تطوير الويب' },
  'testimonials.item4_quote': {
    en: 'The guidance was clear and the peer mentors were genuinely supportive. Already counting down to next term.',
    fr: 'Les explications étaient limpides et les mentors très attentionnés. Vivement la suite au prochain semestre.',
    ar: 'الشرح كان واضحاً والمؤطرون كانوا في قمة التعاون والدعم، متحمسة للورشات القادمة.',
  },
  'testimonials.item5_role': { en: 'Linux Session Participant', fr: 'Participant Session Linux', ar: 'مشارك في ورشة لينكس' },
  'testimonials.item5_quote': {
    en: 'A hands-on coding experience that finally demystified Linux and system-level development for me.',
    fr: 'Une expérience pratique qui m\'a enfin permis de maîtriser Linux et le développement système.',
    ar: 'تجربة تطبيقية فريدة أزالت الغموض عن نظام لينكس والبرمجة منخفضة المستوى بالنسبة لي.',
  },

  // Events Section
  'events.eyebrow': { en: 'TIMELINE & ARCHIVES', fr: 'CALENDRIER & ARCHIVES', ar: 'سجل الفعاليات والورشات' },
  'events.badge_interactive': { en: 'EXPLORE OUR SESSIONS', fr: 'EXPLOREZ NOS SESSIONS', ar: 'استكشف جلساتنا' },
  'events.heading_workshops': { en: 'Interactive Workshops & Bootcamps', fr: 'Ateliers Interactifs & Bootcamps', ar: 'ورشات عمل تفاعلية ومخيمات تدريبية' },
  'events.subheading': {
    en: 'Hands-on, project-driven technical sessions at the University of Saida Faculty of MIT rooms.',
    fr: 'Sessions techniques pratiques axées sur des projets réels à la Faculté des MIT.',
    ar: 'جلسات تطبيقية تركز على إنجاز مشاريع حقيقية بقاعات كلية الرياضيات والإعلام الآلي.',
  },
  'events.title': {
    en: 'Chronicle of Technical Milestones',
    fr: 'Chronologie des Événements Techniques',
    ar: 'سجل الورشات والدورات التدريبية',
  },
  'events.search_placeholder': { en: 'Search events, topics, or technologies...', fr: 'Rechercher des événements, sujets...', ar: 'ابحث عن الفعاليات، المواضيع أو التقنيات...' },
  'events.filter_all': { en: 'All Events', fr: 'Tous les Événements', ar: 'جميع الفعاليات' },
  'events.filter_workshops': { en: 'Workshops', fr: 'Ateliers', ar: 'الورشات' },
  'events.filter_bootcamps': { en: 'Bootcamps', fr: 'Bootcamps', ar: 'المخيمات التدريبية' },
  'events.filter_news': { en: 'News', fr: 'Actualités', ar: 'الأخبار' },
  'events.filter_unclassified': { en: 'Unclassified', fr: 'Non classés', ar: 'غير مصنفة' },
  'events.type_all': { en: 'All Types', fr: 'Tous les Types', ar: 'جميع الأنواع' },
  'events.type_workshop': { en: 'Workshop', fr: 'Atelier', ar: 'ورشة عمل' },
  'events.type_bootcamp': { en: 'Bootcamp', fr: 'Bootcamp', ar: 'مخيم تدريبي' },
  'events.type_news': { en: 'News', fr: 'Actualité', ar: 'خبر' },
  'events.type_unclassified': { en: 'Unclassified', fr: 'Non classé', ar: 'غير مصنف' },
  'events.days': { en: 'Day(s)', fr: 'Jour(s)', ar: 'يوم/أيام' },
  'events.location': { en: 'Location', fr: 'Lieu', ar: 'المكان' },
  'events.date_iso': { en: 'ISO Date', fr: 'Date ISO', ar: 'تاريخ ISO' },
  'events.view_photos': { en: 'View Event Gallery', fr: 'Voir la Galerie', ar: 'معاينة الصور' },
  'events.close_modal': { en: 'Close', fr: 'Fermer', ar: 'إغلاق' },
  'events.loading': { en: 'Loading curriculum events...', fr: 'Chargement des événements...', ar: 'جاري تحميل جدول الفعاليات...' },
  'events.view_details': { en: 'View Details & Photo Archive', fr: 'Détails & Archive Photos', ar: 'عرض التفاصيل وأرشيف الصور' },
  'events.about_session': { en: 'About This Session', fr: 'À Propos de Cette Session', ar: 'حول هذه الجلسة التدريبية' },
  'events.photo_archive': { en: 'Photo Archive', fr: 'Archive Photos', ar: 'أرشيف الصور' },
  'events.standalone_page': { en: 'Standalone page archive', fr: 'Page dédiée à l\'événement', ar: 'صفحة الفعالية المستقلة' },
  'events.day_session': { en: 'Day Session', fr: 'Journée de Formation', ar: 'جلسة يوم كامل' },
  'events.days_bootcamp': { en: 'Days Bootcamp', fr: 'Jours de Bootcamp', ar: 'أيام مخيم تدريبي' },
  'events.started_badge': { en: 'Started · Live Now', fr: 'En Cours · En Direct', ar: 'انطلقت الآن · بث مباشر' },
  'events.completed_badge': { en: 'Completed', fr: 'Terminé', ar: 'مكتمل' },
  'events.upcoming_badge': { en: 'Upcoming', fr: 'À venir', ar: 'قادم' },
  'events.starts_at': { en: 'Starts', fr: 'Débute à', ar: 'يبدأ في' },
  'events.no_results': { en: 'No matching sessions found', fr: 'Aucune session correspondante trouvée', ar: 'لم يتم العثور على فعاليات مطابقة' },
  'events.try_adjusting': { en: 'Try adjusting your search query or filter selection.', fr: 'Essayez de modifier votre recherche ou vos filtres.', ar: 'جرّب تعديل كلمة البحث أو تغيير الفلتر المحدد.' },
  'events.no_news': { en: 'No news yet to display here', fr: 'Aucune actualité à afficher pour le moment', ar: 'لا توجد أخبار لعرضها هنا حالياً' },
  'events.no_news_sub': { en: 'Check back soon for new club announcements and curriculum updates.', fr: 'Revenez bientôt pour suivre les nouvelles annonces et mises à jour du club.', ar: 'تابعنا قريباً للاطلاع على أحدث إعلانات النادي ومستجدات البرامج التكوينية.' },
  'events.no_workshops': { en: 'No workshops found yet.', fr: 'Aucun atelier trouvé pour le moment.', ar: 'لم يتم العثور على ورشات عمل حالياً.' },
  'events.no_bootcamps': { en: 'No bootcamps found yet.', fr: 'Aucun bootcamp trouvé pour le moment.', ar: 'لم يتم العثور على مخيمات تدريبية حالياً.' },
  'events.no_unclassified': { en: 'No unclassified events found.', fr: 'Aucun événement non classé trouvé.', ar: 'لا توجد فعاليات غير مصنفة.' },

  // Members Section
  'members.eyebrow': { en: 'LEADERSHIP & TALENT', fr: 'DIRECTION & TALENTS', ar: 'فريق العمل والقيادة' },
  'members.title': {
    en: 'The Students Powering The Club',
    fr: 'Les Étudiants qui Font Vivre le Club',
    ar: 'الطلبة القائمون على قيادة النادي',
  },
  'members.subtitle': {
    en: 'The student organizers, mentors, and administrators behind every workshop, bootcamp, and community sprint at the University of Saida Dr. Moulay Tahar.',
    fr: 'Les étudiants organisateurs, mentors et administrateurs derrière chaque atelier et bootcamp à l\'Université Dr. Moulay Tahar de Saïda.',
    ar: 'الطلبة المنظمون والمؤطرون القائمون على إعداد وتنفيذ كل ورشة ومخيم تدريبي بجامعة الدكتور مولاي الطاهر بسعيدة.',
  },
  'members.exec_board': { en: 'Executive Board', fr: 'Bureau Exécutif', ar: 'المكتب التنفيذي' },
  'members.active_roster': { en: 'Active Members & Department Leads', fr: 'Membres Actifs & Responsables', ar: 'الأعضاء النشطون ومسؤولو اللجان' },
  'members.roster_subtitle': {
    en: 'Dedicated student organizers, developers, and designers across the Faculty of MIT.',
    fr: 'Étudiants organisateurs, développeurs et designers dévoués de la Faculté des MIT.',
    ar: 'نخبة من الطلبة المطورين والمصممين والمنظمين بكلية الرياضيات والإعلام الآلي.',
  },
  'members.unconfirmed': {
    en: 'Members have not been confirmed yet.',
    fr: 'Les membres n\'ont pas encore été confirmés.',
    ar: 'لم يتم تأكيد قائمة الأعضاء بعد.',
  },
  'members.unconfirmed_sub': {
    en: 'The official team roster for the current term will be published here once finalized by the club board.',
    fr: 'La liste officielle de l\'équipe pour le trimestre en cours sera publiée ici dès sa validation.',
    ar: 'سيتم نشر القائمة الرسمية لأعضاء النادي بمجرد اعتمادها من طرف المكتب التنفيذي.',
  },

  // How to Join
  'join.eyebrow': { en: 'MEMBERSHIP', fr: 'ADHÉSION', ar: 'الانخراط في النادي' },
  'join.heading_part1': { en: 'How to get involved in', fr: 'Comment participer en', ar: 'كيفية الانضمام في' },
  'join.heading_part2': { en: 'just 3 simple steps', fr: 'seulement 3 étapes simples', ar: '3 خطوات بسيطة فقط' },
  'join.subtitle': {
    en: 'Getting started is easy! Three steps. Zero fees. No prerequisites. Follow our simple roadmap to join the community, connect with peer mentors, and build real-world software on campus.',
    fr: 'C\'est très simple ! Trois étapes. Zéro frais. Aucun prérequis. Rejoignez la communauté, rencontrez des mentors et développez des compétences réelles.',
    ar: 'البداية في غاية السهولة! ثلاث خطوات، دون أي رسوم، وبدون شروط مسبقة. اتبع الخطوات للانضمام إلى النادي وبناء مشاريع برمجية مميزة.',
  },
  'join.title': {
    en: 'Become Part of the CSSC Legacy',
    fr: 'Rejoignez la Communauté CSSC',
    ar: 'كن جزءاً من مجتمع نادي CSSC',
  },
  'join.step1_num': { en: 'Step 1', fr: 'Étape 1', ar: 'الخطوة 1' },
  'join.step1_title': { en: 'Fill out the form in just 30 seconds', fr: 'Remplir le formulaire en 30 secondes', ar: 'ملء استمارة الانضمام' },
  'join.step1_desc': { en: 'Takes 30 seconds. Tell us your name, academic year, and the tech tracks that interest you.', fr: 'Prend 30 secondes. Indiquez votre nom, votre niveau d\'études et vos centres d\'intérêt tech.', ar: 'يستغرق الأمر 30 ثانية فقط، شاركنا اسمك، مستواك الدراسي، والمجالات التقنية التي تستهويك.' },
  'join.step2_num': { en: 'Step 2', fr: 'Étape 2', ar: 'الخطوة 2' },
  'join.step2_title': { en: 'Join our community', fr: 'Rejoindre notre communauté', ar: 'الانضمام إلى مجتمعنا' },
  'join.step2_desc': { en: 'Get access to study rooms, workshop announcements, resource drops, and event updates.', fr: 'Accédez aux annonces d\'ateliers, aux ressources partagées et aux événements à venir.', ar: 'تابع إعلانات الورشات الجديدة، المقاعد المتاحة، وتبادل المراجع البرمجية مباشرة.' },
  'join.step3_num': { en: 'Step 3', fr: 'Étape 3', ar: 'الخطوة 3' },
  'join.step3_title': { en: 'Show up and start building', fr: 'Participer et commencer à coder', ar: 'حضور الورشات وبدء التطبيق' },
  'join.step3_desc': { en: 'Pick a workshop or bootcamp from the schedule and walk in. Zero fees, no prerequisites. That\'s it.', fr: 'Choisissez un atelier sur le calendrier et venez nous rejoindre en amphi. Gratuit et accessible à tous.', ar: 'اختر الورشة المناسبة من الجدول والتحق بنا مباشرة. ورشات مجانية مفتوحة لكافة الطلبة.' },
  'join.btn': { en: 'JOIN CSSC', fr: 'REJOINDRE LE CSSC', ar: 'انضم إلى نادي CSSC' },

  // Recruitment / Join Team Form & Status
  'recruitment.title': { en: 'Join CSSC Scientific Club', fr: 'Rejoindre le Club Scientifique CSSC', ar: 'الانضمام إلى النادي العلمي CSSC' },
  'recruitment.subtitle': { en: 'Fill out this form to apply for membership in our scientific club.', fr: 'Remplissez ce formulaire pour postuler au club scientifique.', ar: 'املأ هذا النموذج للتقديم على الانضمام إلى النادي العلمي.' },
  'recruitment.full_name': { en: 'Full Name *', fr: 'Nom & Prénom *', ar: 'الاسم الكامل *' },
  'recruitment.degree': { en: 'Degree / Academic Level & Branch *', fr: 'Niveau d\'études & Spécialité *', ar: 'المستوى الدراسي والتخصص *' },
  'recruitment.degree_placeholder': { en: 'e.g. L2 Computer Science, M1 AI...', fr: 'ex: L2 Informatique, M1 IA...', ar: 'مثال: سنة ثانية إعلام آلي، ماستر ذكاء اصطناعي...' },
  'recruitment.email': { en: 'Email Address *', fr: 'Adresse E-mail *', ar: 'البريد الإلكتروني *' },
  'recruitment.phone': { en: 'Phone Number (Optional)', fr: 'Numéro de Téléphone (Optionnel)', ar: 'رقم الهاتف (اختياري)' },
  'recruitment.submit': { en: 'Submit Application', fr: 'Soumettre ma candidature', ar: 'إرسال طلب الانضمام' },
  'recruitment.submitting': { en: 'Submitting...', fr: 'Envoi en cours...', ar: 'جاري الإرسال...' },
  'recruitment.success_title': { en: 'Application Received!', fr: 'Candidature reçue !', ar: 'تم استلام طلبك بنجاح!' },
  'recruitment.success_msg': { en: 'Thank you for your interest in joining CSSC. Our board will review your application and contact you soon!', fr: 'Merci pour votre intérêt. Notre bureau examinera votre candidature et vous contactera bientôt !', ar: 'شكراً لاهتمامك بالانضمام إلى نادينا. ستقوم إدارة النادي بمراجعة طلبك والتواصل معك قريباً!' },
  'recruitment.closed_title': { en: 'Registration is Currently Closed', fr: 'Les inscriptions sont actuellement fermées', ar: 'التسجيلات مغلقة حالياً' },
  'recruitment.closed_msg': { en: 'Unfortunately the registration is closed. Follow us on our social media so when the registration opens you\'ll get notified.', fr: 'Malheureusement, les inscriptions sont actuellement fermées. Suivez-nous sur nos réseaux sociaux pour être notifié dès la réouverture !', ar: 'للأسف التسجيلات مغلقة حالياً. تابعنا على حساباتنا على مواقع التواصل الاجتماعي ليصلك إشعار فور فتح باب التسجيل مجدداً.' },
  'recruitment.follow_us': { en: 'Follow Our Social Channels', fr: 'Suivez nos réseaux sociaux', ar: 'تابع حساباتنا الرسمية' },
  'recruitment.close_btn': { en: 'Close', fr: 'Fermer', ar: 'إغلاق' },

  // Contact
  'contact.eyebrow': { en: 'GET IN TOUCH', fr: 'CONTACTEZ-NOUS', ar: 'تواصل معنا' },
  'contact.title_part1': { en: 'Get in', fr: 'Entrer en', ar: 'ابقَ على' },
  'contact.title_part2': { en: 'touch', fr: 'contact', ar: 'تواصل معنا' },
  'contact.title': {
    en: 'Connect With Our Academic Club',
    fr: 'Échangez avec Notre Club',
    ar: 'تواصل مع النادي العلمي',
  },
  'contact.subtitle': {
    en: 'Have a question or need help? We\'re here for you.',
    fr: 'Une question ou besoin d\'aide ? Notre équipe est à votre disposition.',
    ar: 'لديك استفسار أو ترغب في التعاون معنا؟ يسعدنا دائماً تواصلك.',
  },
  'contact.your_name': { en: 'Your Name', fr: 'Votre Nom', ar: 'الاسم الكامل' },
  'contact.email': { en: 'Email', fr: 'Adresse Email', ar: 'البريد الإلكتروني' },
  'contact.message': { en: 'Your Message', fr: 'Votre Message', ar: 'رسالتك' },
  'contact.send_message': { en: 'Send Message', fr: 'Envoyer le Message', ar: 'إرسال الرسالة' },
  'contact.sending': { en: 'Sending...', fr: 'Envoi en cours...', ar: 'جاري الإرسال...' },
  'contact.success': {
    en: 'Thank you! Your message has been sent successfully. We will reply soon.',
    fr: 'Merci ! Votre message a été envoyé avec succès. Nous vous répondrons bientôt.',
    ar: 'شكراً لك! تم إرسال رسالتك بنجاح وسنقوم بالرد عليك في أقرب وقت.',
  },
  'contact.name_placeholder': { en: 'Your Full Name', fr: 'Votre Nom Complet', ar: 'الاسم الكامل' },
  'contact.email_placeholder': { en: 'Your Academic or Personal Email', fr: 'Votre Email Universitaire ou Personnel', ar: 'البريد الإلكتروني' },
  'contact.subject_placeholder': { en: 'Subject / Inquiry', fr: 'Sujet / Objet', ar: 'موضوع الرسالة' },
  'contact.message_placeholder': { en: 'Write your message here...', fr: 'Écrivez votre message ici...', ar: 'اكتب رسالتك هنا...' },

  // Footer
  'footer.rights': { en: 'All rights reserved.', fr: 'Tous droits réservés.', ar: 'جميع الحقوق محفوظة.' },
  'footer.club_subtitle': { en: 'Computer Science Students Club', fr: 'Club des Étudiants en Informatique', ar: 'نادي طلاب الإعلام الآلي' },

  // Event Registration Page
  'register.title': { en: 'Participant Registration Form', fr: 'Formulaire d\'Inscription Participant', ar: 'استمارة تسجيل المشاركين' },
  'register.subtitle': { en: 'Please enter your academic credentials to reserve your attendance pass.', fr: 'Veuillez renseigner vos coordonnées académiques pour réserver votre place.', ar: 'يرجى إدخال معلوماتك الجامعية لتأكيد حجز مقعدك في الورشة.' },
  'register.fullname': { en: 'Full Name (Nom & Prénom)', fr: 'Nom & Prénom', ar: 'الاسم واللقب' },
  'register.degree': { en: 'Academic Degree / Field of Study', fr: 'Filière / Niveau d\'Études', ar: 'التخصص والمستوى الدراسي' },
  'register.degree_hint': { en: 'Mention your faculty level (Licence, Master, Doctorat, or Specialty).', fr: 'Mentionnez votre niveau d\'études (Licence, Master, Doctorat ou Spécialité).', ar: 'اذكر مستواك وتخصصك بالكلية (ليسانس، ماستر، دكتوراه أو تخصص تقني).' },
  'register.email': { en: 'University Email', fr: 'Email Universitaire', ar: 'البريد الإلكتروني الجامعي' },
  'register.email_hint': { en: 'Used to send event materials and attendance verification.', fr: 'Utilisé pour l\'envoi des supports de formation et la confirmation.', ar: 'يُستخدم لإرسال المراجع البرمجية وتأكيد الحضور.' },
  'register.submit': { en: 'Confirm Event Registration', fr: 'Confirmer Mon Inscription', ar: 'تأكيد تسجيل الحضور' },
  'register.submitting': { en: 'Booking your seat...', fr: 'Réservation en cours...', ar: 'جاري تأكيد الحجز...' },
  'register.closed_title': { en: 'Registration Is Currently Closed', fr: 'Inscriptions Actuellement Clôturées', ar: 'التسجيل مغلق حالياً' },
  'register.closed_desc': { en: 'The organizers have closed public registration for this workshop or it is invitation-only.', fr: 'Les organisateurs ont clôturé les inscriptions publiques pour cet atelier.', ar: 'قام المنظمون بإغلاق التسجيل العام لهذه الورشة أو أنها مخصصة للمدعوين فقط.' },
  'register.confirmed_title': { en: 'You\'re Officially Registered!', fr: 'Vous Êtes Officiellement Inscrit !', ar: 'تم تأكيد تسجيلك بنجاح!' },
  'register.return_home': { en: 'Return to Club Home', fr: 'Retour à l\'Accueil', ar: 'العودة إلى الصفحة الرئيسية' },
  'register.back_link': { en: 'Back to CSSC Website', fr: 'Retour au Site CSSC', ar: 'العودة إلى موقع النادي' },
  'register.official_badge': { en: 'University of Saïda · CSS Club Official Inscription', fr: 'Université de Saïda · Inscription Officielle CSSC', ar: 'جامعة سعيدة · التسجيل الرسمي لنادي CSSC' },
  'register.attendee': { en: 'Attendee', fr: 'Participant', ar: 'المشارك' },
  'register.degree_level': { en: 'Degree / Level', fr: 'Niveau / Filière', ar: 'المستوى / التخصص' },
  'register.workshop_datetime': { en: 'Workshop Date & Time', fr: 'Date & Heure', ar: 'تاريخ وتوقيت الفعالية' },
  'register.location': { en: 'Location', fr: 'Lieu', ar: 'المكان' },
  'register.conf_id': { en: 'Confirmation ID', fr: 'ID de Confirmation', ar: 'رقم التأكيد' },
  'register.not_found_title': { en: 'Event Not Found', fr: 'Événement Non Trouvé', ar: 'الفعالية غير موجودة' },
  'register.not_found_desc': { en: 'The event invitation link is invalid or may have been deleted.', fr: 'Le lien d\'invitation est invalide ou l\'événement a été supprimé.', ar: 'رابط الدعوة غير صالح أو قد تم حذف الفعالية.' },
  'register.loading': { en: 'Loading academic event details...', fr: 'Chargement des détails de l\'événement...', ar: 'جاري تحميل تفاصيل الفعالية...' },
  'events.badge_record': { en: 'Curriculum Record', fr: 'Fiche du Calendrier', ar: 'سجل البرنامج التكويني' },

  // Admin Panel
  'admin.title': { en: 'CSSC Club Administration Console', fr: 'Console d\'Administration CSSC', ar: 'لوحة إدارة النادي العلمي CSSC' },
  'admin.subtitle': { en: 'University of Saida Dr. Moulay Tahar · Faculty of MIT', fr: 'Université Dr. Moulay Tahar de Saïda · Faculté des MIT', ar: 'جامعة الدكتور مولاي الطاهر سعيدة · كلية الرياضيات والإعلام الآلي' },
  'admin.login_title': { en: 'Admin Authentication', fr: 'Authentification Administrateur', ar: 'تسجيل دخول الإدارة' },
  'admin.username': { en: 'Username or Admin Key', fr: 'Nom d\'utilisateur', ar: 'اسم المستخدم' },
  'admin.password': { en: 'Password', fr: 'Mot de passe', ar: 'كلمة المرور' },
  'admin.login_btn': { en: 'Sign In to Dashboard', fr: 'Accéder au Tableau de Bord', ar: 'دخول لوحة التحكم' },
  'admin.logout': { en: 'Sign Out', fr: 'Déconnexion', ar: 'تسجيل الخروج' },
  'admin.tab_overview': { en: 'Overview', fr: 'Vue d\'ensemble', ar: 'نظرة عامة' },
  'admin.tab_events': { en: 'Manage Events', fr: 'Gestion des Événements', ar: 'إدارة الفعاليات' },
  'admin.tab_members': { en: 'Manage Members', fr: 'Gestion des Membres', ar: 'إدارة الأعضاء' },
  'admin.add_event': { en: 'Add New Event', fr: 'Ajouter un Événement', ar: 'إضافة فعالية جديدة' },
  'admin.add_member': { en: 'Add New Member', fr: 'Ajouter un Membre', ar: 'إضافة عضو جديد' },
  'admin.save_changes': { en: 'Save Changes', fr: 'Enregistrer', ar: 'حفظ التعديلات' },
  'admin.delete_confirm': { en: 'Are you sure you want to delete this item?', fr: 'Êtes-vous sûr de vouloir supprimer cet élément ?', ar: 'هل أنت متأكد من رغبتك في حذف هذا العنصر؟' },
  'admin.success_saved': { en: 'Changes saved successfully!', fr: 'Modifications enregistrées avec succès !', ar: 'تم حفظ التعديلات بنجاح!' },

  // Terminal Creative Feature
  'terminal.title': { en: 'CSSC Interactive UNIX Shell v2.4 (Saida OS)', fr: 'Shell Interactif CSSC v2.4 (Saida OS)', ar: 'موجّه أوامر CSSC التفاعلي v2.4' },
  'terminal.hint': { en: 'Type "help" to see available commands, or "events", "members", "univ", "matrix"', fr: 'Tapez "help" pour voir les commandes disponibles', ar: 'اكتب "help" لعرض الأوامر المتاحة، أو "events" أو "members"' },
  'terminal.close': { en: 'Exit Shell', fr: 'Quitter le Shell', ar: 'إغلاق الموجّه' },

  // Digital Club Pass
  'pass.title': { en: 'Official CSSC Digital Membership Pass', fr: 'Pass Membre Digital Officiel CSSC', ar: 'بطاقة العضوية الرقمية الرسمية لنادي CSSC' },
  'pass.univ_affiliation': { en: 'University of Saida Dr. Moulay Tahar', fr: 'Université Dr. Moulay Tahar de Saïda', ar: 'جامعة الدكتور مولاي الطاهر - سعيدة' },
  'pass.generate_btn': { en: 'Generate My Pass', fr: 'Générer Mon Pass', ar: 'توليد بطاقتي الرقمية' },
  'pass.download_btn': { en: 'Save / Print Pass', fr: 'Enregistrer / Imprimer', ar: 'حفظ / طباعة البطاقة' },
  'pass.student_id': { en: 'Student Matricule / ID', fr: 'Matricule Étudiant', ar: 'رقم التسجيل الجامعي' },
  'pass.department': { en: 'Department / Year', fr: 'Département / Année', ar: 'التخصص / السنة الجامعية' },
};

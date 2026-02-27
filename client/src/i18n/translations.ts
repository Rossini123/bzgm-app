export type Language = "en" | "fr" | "es" | "pt" | "zh" | "sw";

export interface Translations {
  nav: {
    home: string;
    about: string;
    services: string;
    portfolio: string;
    contact: string;
    booking: string;
  };
  hero: {
    title: string;
    subtitle: string;
    cta: string;
  };
  services: {
    title: string;
    subtitle: string;
    videography: string;
    photography: string;
    both: string;
  };
  booking: {
    title: string;
    stepService: string;
    stepDate: string;
    stepPackage: string;
    stepDetails: string;
    stepConfirm: string;
    selectService: string;
    selectDate: string;
    selectPackage: string;
    contactDetails: string;
    fullName: string;
    email: string;
    phone: string;
    projectDetails: string;
    inspiration: string;
    inspirationDesc: string;
    addLink: string;
    visionNotes: string;
    next: string;
    back: string;
    review: string;
    confirm: string;
    success: string;
    successMessage: string;
    reference: string;
    returnHome: string;
    availableSlots: string;
    noSlots: string;
    selectDateFirst: string;
    confirmTitle: string;
    confirmSubtitle: string;
    service: string;
    date: string;
    package: string;
    contact: string;
    confirming: string;
    confirmButton: string;
    successTitle: string;
    emailConfirmation: string;
  };
  packages: {
    basic: string;
    standard: string;
    premium: string;
  };
  contact: {
    title: string;
    subtitle: string;
    name: string;
    email: string;
    message: string;
    send: string;
    success: string;
  };
  footer: {
    copyright: string;
    privacy: string;
    terms: string;
  };
  common: {
    loading: string;
    error: string;
    retry: string;
    viewAll: string;
    learnMore: string;
  };
}

export const translations: Record<Language, Translations> = {
  en: {
    nav: {
      home: "Home",
      about: "About",
      services: "Services",
      portfolio: "Portfolio",
      contact: "Contact",
      booking: "Book Now",
    },
    hero: {
      title: "Cinematic Storytelling",
      subtitle: "Transforming moments into timeless visual narratives",
      cta: "Start Your Project",
    },
    services: {
      title: "Our Services",
      subtitle: "Professional media production for every occasion",
      videography: "Videography",
      photography: "Photography",
      both: "Full Coverage",
    },
    booking: {
      title: "Book Your Session",
      stepService: "Service",
      stepDate: "Date",
      stepPackage: "Package",
      stepDetails: "Details",
      stepConfirm: "Confirm",
      selectService: "What services do you need?",
      selectDate: "When is your project?",
      selectPackage: "Select a Package",
      contactDetails: "Contact & Vision",
      fullName: "Full Name",
      email: "Email",
      phone: "Phone",
      projectDetails: "Project Details",
      inspiration: "Inspiration & References",
      inspirationDesc: "Share links to images or videos that inspire your vision",
      addLink: "Add",
      visionNotes: "Notes about your vision",
      next: "Next Step",
      back: "Back",
      review: "Review",
      confirm: "Confirm Booking",
      success: "Booking Confirmed!",
      successMessage: "Thank you, {name}. We've received your booking request for {date}.",
      reference: "Booking Reference",
      returnHome: "Return to Home",
      availableSlots: "Available Time Slots",
      noSlots: "No scheduled slots for this date",
      selectDateFirst: "Select a date to see available slots",
      confirmTitle: "Ready to Book?",
      confirmSubtitle: "Please review your details before confirming.",
      service: "Service",
      date: "Date",
      package: "Package",
      contact: "Contact",
      confirming: "Confirming...",
      confirmButton: "Confirm Booking",
      successTitle: "Booking Confirmed!",
      emailConfirmation: "A confirmation email has been sent to {email}. We will review your request and get back to you within 24 hours.",
    },
    packages: {
      basic: "Essential",
      standard: "Signature",
      premium: "Cinematic",
    },
    contact: {
      title: "Get in Touch",
      subtitle: "Let's discuss your next project",
      name: "Your Name",
      email: "Your Email",
      message: "Your Message",
      send: "Send Message",
      success: "Message sent successfully!",
    },
    footer: {
      copyright: "All rights reserved",
      privacy: "Privacy Policy",
      terms: "Terms of Service",
    },
    common: {
      loading: "Loading...",
      error: "An error occurred",
      retry: "Try Again",
      viewAll: "View All",
      learnMore: "Learn More",
    },
  },
  fr: {
    nav: {
      home: "Accueil",
      about: "À Propos",
      services: "Services",
      portfolio: "Portfolio",
      contact: "Contact",
      booking: "Réserver",
    },
    hero: {
      title: "Narration Cinématique",
      subtitle: "Transformer les moments en récits visuels intemporels",
      cta: "Commencer Votre Projet",
    },
    services: {
      title: "Nos Services",
      subtitle: "Production média professionnelle pour toutes occasions",
      videography: "Vidéographie",
      photography: "Photographie",
      both: "Couverture Complète",
    },
    booking: {
      title: "Réservez Votre Session",
      stepService: "Service",
      stepDate: "Date",
      stepPackage: "Forfait",
      stepDetails: "Détails",
      stepConfirm: "Confirmer",
      selectService: "De quels services avez-vous besoin?",
      selectDate: "Quand est votre projet?",
      selectPackage: "Sélectionnez un Forfait",
      contactDetails: "Contact & Vision",
      fullName: "Nom Complet",
      email: "Email",
      phone: "Téléphone",
      projectDetails: "Détails du Projet",
      inspiration: "Inspiration & Références",
      inspirationDesc: "Partagez des liens vers des images ou vidéos qui inspirent votre vision",
      addLink: "Ajouter",
      visionNotes: "Notes sur votre vision",
      next: "Étape Suivante",
      back: "Retour",
      review: "Réviser",
      confirm: "Confirmer la Réservation",
      success: "Réservation Confirmée!",
      successMessage: "Merci, {name}. Nous avons reçu votre demande pour le {date}.",
      reference: "Référence de Réservation",
      returnHome: "Retour à l'Accueil",
      availableSlots: "Créneaux Disponibles",
      noSlots: "Aucun créneau pour cette date",
      selectDateFirst: "Sélectionnez une date pour voir les créneaux",
      confirmTitle: "Prêt à Réserver?",
      confirmSubtitle: "Veuillez vérifier vos informations avant de confirmer.",
      service: "Service",
      date: "Date",
      package: "Forfait",
      contact: "Contact",
      confirming: "Confirmation...",
      confirmButton: "Confirmer la Réservation",
      successTitle: "Réservation Confirmée!",
      emailConfirmation: "Un email de confirmation a été envoyé à {email}. Nous reviendrons vers vous dans les 24 heures.",
    },
    packages: {
      basic: "Essentiel",
      standard: "Signature",
      premium: "Cinématique",
    },
    contact: {
      title: "Contactez-nous",
      subtitle: "Discutons de votre prochain projet",
      name: "Votre Nom",
      email: "Votre Email",
      message: "Votre Message",
      send: "Envoyer",
      success: "Message envoyé avec succès!",
    },
    footer: {
      copyright: "Tous droits réservés",
      privacy: "Politique de Confidentialité",
      terms: "Conditions d'Utilisation",
    },
    common: {
      loading: "Chargement...",
      error: "Une erreur s'est produite",
      retry: "Réessayer",
      viewAll: "Voir Tout",
      learnMore: "En Savoir Plus",
    },
  },
  es: {
    nav: {
      home: "Inicio",
      about: "Nosotros",
      services: "Servicios",
      portfolio: "Portafolio",
      contact: "Contacto",
      booking: "Reservar",
    },
    hero: {
      title: "Narrativa Cinematográfica",
      subtitle: "Transformando momentos en narrativas visuales atemporales",
      cta: "Iniciar Tu Proyecto",
    },
    services: {
      title: "Nuestros Servicios",
      subtitle: "Producción de medios profesional para cada ocasión",
      videography: "Videografía",
      photography: "Fotografía",
      both: "Cobertura Completa",
    },
    booking: {
      title: "Reserva Tu Sesión",
      stepService: "Servicio",
      stepDate: "Fecha",
      stepPackage: "Paquete",
      stepDetails: "Detalles",
      stepConfirm: "Confirmar",
      selectService: "¿Qué servicios necesitas?",
      selectDate: "¿Cuándo es tu proyecto?",
      selectPackage: "Selecciona un Paquete",
      contactDetails: "Contacto y Visión",
      fullName: "Nombre Completo",
      email: "Correo",
      phone: "Teléfono",
      projectDetails: "Detalles del Proyecto",
      inspiration: "Inspiración y Referencias",
      inspirationDesc: "Comparte enlaces a imágenes o videos que inspiren tu visión",
      addLink: "Agregar",
      visionNotes: "Notas sobre tu visión",
      next: "Siguiente",
      back: "Atrás",
      review: "Revisar",
      confirm: "Confirmar Reserva",
      success: "¡Reserva Confirmada!",
      successMessage: "Gracias, {name}. Hemos recibido tu solicitud para el {date}.",
      reference: "Referencia de Reserva",
      returnHome: "Volver al Inicio",
      availableSlots: "Horarios Disponibles",
      noSlots: "Sin horarios para esta fecha",
      selectDateFirst: "Selecciona una fecha para ver horarios",
      confirmTitle: "¿Listo para Reservar?",
      confirmSubtitle: "Por favor revisa tus datos antes de confirmar.",
      service: "Servicio",
      date: "Fecha",
      package: "Paquete",
      contact: "Contacto",
      confirming: "Confirmando...",
      confirmButton: "Confirmar Reserva",
      successTitle: "¡Reserva Confirmada!",
      emailConfirmation: "Se ha enviado un correo de confirmación a {email}. Te contactaremos en 24 horas.",
    },
    packages: {
      basic: "Esencial",
      standard: "Firma",
      premium: "Cinematográfico",
    },
    contact: {
      title: "Contáctanos",
      subtitle: "Hablemos de tu próximo proyecto",
      name: "Tu Nombre",
      email: "Tu Correo",
      message: "Tu Mensaje",
      send: "Enviar",
      success: "¡Mensaje enviado!",
    },
    footer: {
      copyright: "Todos los derechos reservados",
      privacy: "Política de Privacidad",
      terms: "Términos de Servicio",
    },
    common: {
      loading: "Cargando...",
      error: "Ocurrió un error",
      retry: "Reintentar",
      viewAll: "Ver Todo",
      learnMore: "Saber Más",
    },
  },
  pt: {
    nav: {
      home: "Início",
      about: "Sobre",
      services: "Serviços",
      portfolio: "Portfólio",
      contact: "Contato",
      booking: "Reservar",
    },
    hero: {
      title: "Narrativa Cinematográfica",
      subtitle: "Transformando momentos em narrativas visuais atemporais",
      cta: "Comece Seu Projeto",
    },
    services: {
      title: "Nossos Serviços",
      subtitle: "Produção de mídia profissional para cada ocasião",
      videography: "Videografia",
      photography: "Fotografia",
      both: "Cobertura Completa",
    },
    booking: {
      title: "Reserve Sua Sessão",
      stepService: "Serviço",
      stepDate: "Data",
      stepPackage: "Pacote",
      stepDetails: "Detalhes",
      stepConfirm: "Confirmar",
      selectService: "Quais serviços você precisa?",
      selectDate: "Quando é seu projeto?",
      selectPackage: "Selecione um Pacote",
      contactDetails: "Contato e Visão",
      fullName: "Nome Completo",
      email: "Email",
      phone: "Telefone",
      projectDetails: "Detalhes do Projeto",
      inspiration: "Inspiração e Referências",
      inspirationDesc: "Compartilhe links de imagens ou vídeos que inspiram sua visão",
      addLink: "Adicionar",
      visionNotes: "Notas sobre sua visão",
      next: "Próximo",
      back: "Voltar",
      review: "Revisar",
      confirm: "Confirmar Reserva",
      success: "Reserva Confirmada!",
      successMessage: "Obrigado, {name}. Recebemos sua solicitação para {date}.",
      reference: "Referência da Reserva",
      returnHome: "Voltar ao Início",
      availableSlots: "Horários Disponíveis",
      noSlots: "Sem horários para esta data",
      selectDateFirst: "Selecione uma data para ver horários",
      confirmTitle: "Pronto para Reservar?",
      confirmSubtitle: "Por favor, revise seus dados antes de confirmar.",
      service: "Serviço",
      date: "Data",
      package: "Pacote",
      contact: "Contato",
      confirming: "Confirmando...",
      confirmButton: "Confirmar Reserva",
      successTitle: "Reserva Confirmada!",
      emailConfirmation: "Um email de confirmação foi enviado para {email}. Entraremos em contato em 24 horas.",
    },
    packages: {
      basic: "Essencial",
      standard: "Assinatura",
      premium: "Cinematográfico",
    },
    contact: {
      title: "Entre em Contato",
      subtitle: "Vamos discutir seu próximo projeto",
      name: "Seu Nome",
      email: "Seu Email",
      message: "Sua Mensagem",
      send: "Enviar",
      success: "Mensagem enviada!",
    },
    footer: {
      copyright: "Todos os direitos reservados",
      privacy: "Política de Privacidade",
      terms: "Termos de Serviço",
    },
    common: {
      loading: "Carregando...",
      error: "Ocorreu um erro",
      retry: "Tentar Novamente",
      viewAll: "Ver Tudo",
      learnMore: "Saiba Mais",
    },
  },
  zh: {
    nav: {
      home: "首页",
      about: "关于",
      services: "服务",
      portfolio: "作品集",
      contact: "联系",
      booking: "预订",
    },
    hero: {
      title: "电影式叙事",
      subtitle: "将时刻转化为永恒的视觉叙事",
      cta: "开始您的项目",
    },
    services: {
      title: "我们的服务",
      subtitle: "专业媒体制作，适合各种场合",
      videography: "摄像",
      photography: "摄影",
      both: "全程覆盖",
    },
    booking: {
      title: "预订您的会议",
      stepService: "服务",
      stepDate: "日期",
      stepPackage: "套餐",
      stepDetails: "详情",
      stepConfirm: "确认",
      selectService: "您需要什么服务？",
      selectDate: "您的项目是什么时候？",
      selectPackage: "选择套餐",
      contactDetails: "联系方式和愿景",
      fullName: "全名",
      email: "电子邮件",
      phone: "电话",
      projectDetails: "项目详情",
      inspiration: "灵感和参考",
      inspirationDesc: "分享激发您愿景的图片或视频链接",
      addLink: "添加",
      visionNotes: "关于您愿景的备注",
      next: "下一步",
      back: "返回",
      review: "审核",
      confirm: "确认预订",
      success: "预订已确认！",
      successMessage: "谢谢您，{name}。我们已收到您{date}的预订请求。",
      reference: "预订参考",
      returnHome: "返回首页",
      availableSlots: "可用时间段",
      noSlots: "该日期无可用时段",
      selectDateFirst: "选择日期以查看可用时段",
      confirmTitle: "准备好预订了吗？",
      confirmSubtitle: "请在确认前检查您的信息。",
      service: "服务",
      date: "日期",
      package: "套餐",
      contact: "联系方式",
      confirming: "确认中...",
      confirmButton: "确认预订",
      successTitle: "预订已确认！",
      emailConfirmation: "确认邮件已发送至{email}。我们将在24小时内与您联系。",
    },
    packages: {
      basic: "基础版",
      standard: "标准版",
      premium: "电影版",
    },
    contact: {
      title: "联系我们",
      subtitle: "让我们讨论您的下一个项目",
      name: "您的姓名",
      email: "您的电子邮件",
      message: "您的留言",
      send: "发送",
      success: "消息发送成功！",
    },
    footer: {
      copyright: "版权所有",
      privacy: "隐私政策",
      terms: "服务条款",
    },
    common: {
      loading: "加载中...",
      error: "发生错误",
      retry: "重试",
      viewAll: "查看全部",
      learnMore: "了解更多",
    },
  },
  sw: {
    nav: {
      home: "Nyumbani",
      about: "Kuhusu",
      services: "Huduma",
      portfolio: "Kazi",
      contact: "Wasiliana",
      booking: "Weka Booking",
    },
    hero: {
      title: "Hadithi za Sinema",
      subtitle: "Kubadilisha wakati kuwa hadithi za kuona za milele",
      cta: "Anza Mradi Wako",
    },
    services: {
      title: "Huduma Zetu",
      subtitle: "Uzalishaji wa media kitaalamu kwa kila tukio",
      videography: "Upigaji Video",
      photography: "Upigaji Picha",
      both: "Huduma Kamili",
    },
    booking: {
      title: "Weka Nafasi Yako",
      stepService: "Huduma",
      stepDate: "Tarehe",
      stepPackage: "Kifurushi",
      stepDetails: "Maelezo",
      stepConfirm: "Thibitisha",
      selectService: "Unahitaji huduma gani?",
      selectDate: "Mradi wako ni lini?",
      selectPackage: "Chagua Kifurushi",
      contactDetails: "Mawasiliano na Maono",
      fullName: "Jina Kamili",
      email: "Barua Pepe",
      phone: "Simu",
      projectDetails: "Maelezo ya Mradi",
      inspiration: "Msukumo na Marejeleo",
      inspirationDesc: "Shiriki viungo vya picha au video zinazokuvutia",
      addLink: "Ongeza",
      visionNotes: "Maelezo kuhusu maono yako",
      next: "Hatua Inayofuata",
      back: "Nyuma",
      review: "Kagua",
      confirm: "Thibitisha Booking",
      success: "Booking Imethibitishwa!",
      successMessage: "Asante, {name}. Tumepokea ombi lako la {date}.",
      reference: "Nambari ya Booking",
      returnHome: "Rudi Nyumbani",
      availableSlots: "Nafasi Zinazopatikana",
      noSlots: "Hakuna nafasi kwa tarehe hii",
      selectDateFirst: "Chagua tarehe kuona nafasi",
      confirmTitle: "Uko Tayari Kuweka Booking?",
      confirmSubtitle: "Tafadhali kagua maelezo yako kabla ya kuthibitisha.",
      service: "Huduma",
      date: "Tarehe",
      package: "Kifurushi",
      contact: "Mawasiliano",
      confirming: "Inathibitisha...",
      confirmButton: "Thibitisha Booking",
      successTitle: "Booking Imethibitishwa!",
      emailConfirmation: "Barua pepe ya uthibitisho imetumwa kwa {email}. Tutawasiliana nawe ndani ya saa 24.",
    },
    packages: {
      basic: "Msingi",
      standard: "Kawaida",
      premium: "Sinema",
    },
    contact: {
      title: "Wasiliana Nasi",
      subtitle: "Tujadili mradi wako ujao",
      name: "Jina Lako",
      email: "Barua Pepe Yako",
      message: "Ujumbe Wako",
      send: "Tuma",
      success: "Ujumbe umetumwa!",
    },
    footer: {
      copyright: "Haki zote zimehifadhiwa",
      privacy: "Sera ya Faragha",
      terms: "Masharti ya Huduma",
    },
    common: {
      loading: "Inapakia...",
      error: "Hitilafu imetokea",
      retry: "Jaribu Tena",
      viewAll: "Ona Zote",
      learnMore: "Jifunze Zaidi",
    },
  },
};

export const languageNames: Record<Language, string> = {
  en: "English",
  fr: "Français",
  es: "Español",
  pt: "Português",
  zh: "中文",
  sw: "Kiswahili",
};

export const languageFlags: Record<Language, string> = {
  en: "🇬🇧",
  fr: "🇫🇷",
  es: "🇪🇸",
  pt: "🇧🇷",
  zh: "🇨🇳",
  sw: "🇰🇪",
};

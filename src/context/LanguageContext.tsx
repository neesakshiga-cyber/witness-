import React, { createContext, useContext, useState } from 'react';

export type Language = 'en' | 'te' | 'hi';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

const translations: Record<Language, Record<string, string>> = {
  en: {
    // Header & Navigation
    church_name: "Witness Church",
    location: "Vikarabad, Telangana",
    online: "Online",
    offline: "Offline",
    nav_home: "Home",
    nav_bible: "Bible",
    nav_live: "Live",
    nav_prayer: "Prayer",
    nav_contact: "Contact",

    // Home Tab
    welcome_title: "Welcome to Witness Church",
    subtitle: "Sowing Seeds of Faith, Love & Gospel across Vikarabad",
    verse_of_day: "Verse of the Day",
    daily_manna: "Daily Manna",
    pastor_card_title: "Pastoral Guidance",
    pastor_name: "Pastor Srikanth Kavali",
    pastor_tagline: "Always interceding for your salvation, healing & blessings in Vikarabad.",
    contact_pastor_btn: "Contact Pastor Srikanth",
    quick_categories: "Explore Ministry",
    menu_sermons: "Sermons",
    menu_sermons_sub: "Listen to word of God",
    menu_events: "Church Events",
    menu_events_sub: "Join our fellowship",
    menu_gallery: "Photo Gallery",
    menu_gallery_sub: "Our community memories",
    menu_giving: "Sow a Seed",
    menu_giving_sub: "Support gospel missions",
    menu_songs: "Worship Songs",

    // Bible Tab
    bible_header: "Daily Scripture",
    reflection_by: "Reflection by Pastor Srikanth",
    search_placeholder: "Search verses...",
    reflection_title: "Pastoral Reflection",

    // Live Tab
    live_stream: "Live Stream",
    live_notice: "Streamed from Vikarabad Congregation • Pastor Srikanth Kavali",
    live_chat: "Live Fellowship Chat",
    stream_offline: "Stream is Offline",
    broadcast_schedule: "Next Broadcast: Sunday 10:30 AM",

    // Prayer Tab
    prayer_warriors: "Prayer Wall",
    prayer_sub: "Post requests & intercede with our prayer team",
    post_prayer: "Submit Prayer Request",
    form_name: "Your Name",
    form_phone: "Mobile Number",
    form_request: "Prayer Need",
    submit_request: "Send Prayer Request",

    // Contact Tab & Settings
    contact_info: "Church Info",
    get_in_touch: "Get in touch for spiritual counseling & guidance",
    address_label: "Physical Address",
    phone_label: "Phone Support",
    phone_sub: "Available 24/7 for urgent emergency prayers",
    services_label: "Primary Services",
    sunday_worship: "Sunday Corporate Worship: 10:30 AM",
    friday_prayer: "Friday Fasting Prayer: 10:00 AM – 3:00 PM",
    quick_actions: "Quick Actions",
    send_message_title: "Send Pastoral Message",
    send_message_sub: "Need help, counseling, or have a question? Leave a note here.",
    app_settings: "App Settings",
    app_settings_sub: "Configure your church app preferences",
    language_label: "App Language",
    language_sub: "Toggle between English, Telugu, and Hindi",
  },
  te: {
    // Header & Navigation
    church_name: "సాక్షి చర్చి",
    location: "వికారాబాద్, తెలంగాణ",
    online: "ఆన్‌లైన్",
    offline: "ఆఫ్‌లైన్",
    nav_home: "హోమ్",
    nav_bible: "బైబిల్",
    nav_live: "లైవ్",
    nav_prayer: "ప్రార్థన",
    nav_contact: "సంప్రదించండి",

    // Home Tab
    welcome_title: "సాక్షి చర్చికి స్వాగతం",
    subtitle: "వికారాబాద్ అంతటా విశ్వాసం, ప్రేమ మరియు సువార్త విత్తనాలను నాటడం",
    verse_of_day: "ఈనాటి వాక్యం",
    daily_manna: "దినసరి మన్నా",
    pastor_card_title: "పాస్టర్ గారి సందేశం",
    pastor_name: "పాస్టర్ శ్రీకాంత్ కావలి",
    pastor_tagline: "వికారాబాద్‌లో మీ రక్షణ, స్వస్థత మరియు ఆశీర్వాదాల కోసం ఎల్లప్పుడూ ప్రార్థిస్తున్నారు.",
    contact_pastor_btn: "పాస్టర్ శ్రీకాంత్ గారిని సంప్రదించండి",
    quick_categories: "పరిచర్యను అన్వేషించండి",
    menu_sermons: "ప్రసంగాలు",
    menu_sermons_sub: "దేవుని వాక్యాన్ని వినండి",
    menu_events: "చర్చి ఈవెంట్స్",
    menu_events_sub: "మా సహవాసంలో చేరండి",
    menu_gallery: "ఫోటో గ్యాలరీ",
    menu_gallery_sub: "చర్చి కుటుంబ జ్ఞాపకాలు",
    menu_giving: "కానుకలు",
    menu_giving_sub: "సువార్త సేవకు మద్దతు ఇవ్వండి",
    menu_songs: "ఆరాధన గీతాలు",

    // Bible Tab
    bible_header: "రోజువారీ లేఖనం",
    reflection_by: "పాస్టర్ శ్రీకాంత్ గారి వివరణ",
    search_placeholder: "వాక్యాలను శోధించండి...",
    reflection_title: "పాస్టోరల్ రిఫ్లెక్షన్",

    // Live Tab
    live_stream: "లైవ్ ప్రసారం",
    live_notice: "వికారాబాద్ సంఘం నుండి ప్రత్యక్ష ప్రసారం • పాస్టర్ శ్రీకాంత్ కావలి",
    live_chat: "లైవ్ ఫెలోషిప్ చాట్",
    stream_offline: "లైవ్ ప్రసారం ఆఫ్‌లైన్‌లో ఉంది",
    broadcast_schedule: "తదుపరి ప్రసారం: ఆదివారం ఉదయం 10:30 గంటలకు",

    // Prayer Tab
    prayer_warriors: "ప్రార్థన గోడ",
    prayer_sub: "మీ ప్రార్థన అవసరాలను తెలియజేయండి",
    post_prayer: "ప్రార్థన అభ్యర్థనను సమర్పించండి",
    form_name: "మీ పేరు",
    form_phone: "మొబైల్ సంఖ్య",
    form_request: "ప్రార్థన అవసరం",
    submit_request: "ప్రార్థన అభ్యర్థనను పంపండి",

    // Contact Tab & Settings
    contact_info: "చర్చి సమాచారం",
    get_in_touch: "ఆధ్యాత్మిక కౌన్సెలింగ్ & మార్గదర్శకత్వం కోసం సంప్రదించండి",
    address_label: "చిరునామా",
    phone_label: "ఫోన్ సపోర్ట్",
    phone_sub: "అత్యవసర ప్రార్థనల కోసం 24/7 అందుబాటులో ఉంది",
    services_label: "ప్రధాన కూడికలు",
    sunday_worship: "ఆదివారం ఆరాధన కూడిక: ఉదయం 10:30 గంటలకు",
    friday_prayer: "శుక్రవారం ఉపవాస ప్రార్థన: ఉదయం 10:00 నుండి మధ్యాహ్నం 3:00 వరకు",
    quick_actions: "త్వరిత చర్యలు",
    send_message_title: "పాస్టర్ గారికి సందేశం",
    send_message_sub: "సహాయం, కౌన్సెలింగ్ లేదా ప్రశ్నలు ఉన్నాయా? ఇక్కడ సందేశాన్ని పంపండి.",
    app_settings: "యాప్ సెట్టింగ్స్",
    app_settings_sub: "యాప్ భాషను మార్చుకోండి",
    language_label: "యాప్ భాష",
    language_sub: "ఇంగ్లీష్, తెలుగు మరియు హిందీ మధ్య మార్చండి",
  },
  hi: {
    // Header & Navigation
    church_name: "विटनेस चर्च",
    location: "विकाराबाद, तेलंगाना",
    online: "ऑनलाइन",
    offline: "ऑफ़लाइन",
    nav_home: "होम",
    nav_bible: "बाइबल",
    nav_live: "लाइव",
    nav_prayer: "प्रार्थना",
    nav_contact: "संपर्क",

    // Home Tab
    welcome_title: "विटनेस चर्च में आपका स्वागत है",
    subtitle: "विकाराबाद में विश्वास, प्रेम और सुसमाचार के बीज बोना",
    verse_of_day: "आज का वचन",
    daily_manna: "दैनिक मन्ना",
    pastor_card_title: "पास्टोरल मार्गदर्शन",
    pastor_name: "पास्टर श्रीकांत कवली",
    pastor_tagline: "विकाराबाद में आपके उद्धार, चंगाई और आशीषों के लिए हमेशा मध्यस्थता करते हैं।",
    contact_pastor_btn: "पास्टर श्रीकांत से संपर्क करें",
    quick_categories: "मंत्रालय का अन्वेषण करें",
    menu_sermons: "उपदेश",
    menu_sermons_sub: "परमेश्वर का वचन सुनें",
    menu_events: "चर्च कार्यक्रम",
    menu_events_sub: "हमारी संगति में शामिल हों",
    menu_gallery: "फोटो गैलरी",
    menu_gallery_sub: "हमारे समुदाय की यादें",
    menu_giving: "दान दें",
    menu_giving_sub: "सुसमाचार मिशन का समर्थन करें",
    menu_songs: "आराधना गीत",

    // Bible Tab
    bible_header: "दैनिक शास्त्र",
    reflection_by: "पास्टर श्रीकांत द्वारा चिंतन",
    search_placeholder: "वचन खोजें...",
    reflection_title: "पास्टोरल चिंतन",

    // Live Tab
    live_stream: "लाइव स्ट्रीम",
    live_notice: "विकाराबाद कलीसिया से प्रसारित • पास्टर श्रीकांत कवली",
    live_chat: "लाइव संगति चैट",
    stream_offline: "लाइव स्ट्रीम ऑफ़लाइन है",
    broadcast_schedule: "अगला प्रसारण: रविवार सुबह 10:30 बजे",

    // Prayer Tab
    prayer_warriors: "प्रार्थना वाल",
    prayer_sub: "प्रार्थना अनुरोध पोस्ट करें और हमारी टीम के साथ जुड़ें",
    post_prayer: "प्रार्थना अनुरोध भेजें",
    form_name: "आपका नाम",
    form_phone: "मोबाइल नंबर",
    form_request: "प्रार्थना की जरूरत",
    submit_request: "प्रार्थना अनुरोध सबमिट करें",

    // Contact Tab & Settings
    contact_info: "चर्च की जानकारी",
    get_in_touch: "आध्यात्मिक परामर्श और मार्गदर्शन के लिए संपर्क करें",
    address_label: "पता",
    phone_label: "फ़ोन सहायता",
    phone_sub: "आपातकालीन प्रार्थनाओं के लिए 24/7 उपलब्ध",
    services_label: "मुख्य आराधना सभाएं",
    sunday_worship: "रविवार आराधना सभा: सुबह 10:30 बजे",
    friday_prayer: "शुक्रवार उपवास प्रार्थना: सुबह 10:00 से दोपहर 3:00 बजे तक",
    quick_actions: "त्वरित कार्रवाई",
    send_message_title: "पास्टर को संदेश भेजें",
    send_message_sub: "मदद, परामर्श या कोई सवाल है? यहाँ संदेश छोड़ें।",
    app_settings: "ऐप सेटिंग्स",
    app_settings_sub: "अपनी चर्च ऐप प्राथमिकताएं कॉन्फ़िगर करें",
    language_label: "ऐप की भाषा",
    language_sub: "अंग्रेजी, तेलुगु और हिंदी के बीच स्विच करें",
  }
};

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>(() => {
    const saved = localStorage.getItem('app_language');
    return (saved as Language) || 'en';
  });

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem('app_language', lang);
  };

  const t = (key: string): string => {
    return translations[language]?.[key] || translations['en']?.[key] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};

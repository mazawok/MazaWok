import { Lang } from '../types';

export interface Translations {
  nav: {
    home: string;
    menu: string;
    order: string;
    about: string;
    gallery: string;
    contact: string;
    reservations: string;
    privacy: string;
    admin: string;
    orderCta: string;
    openMenu: string;
    closeMenu: string;
  };
  mobileBar: {
    call: string;
    whatsapp: string;
    directions: string;
  };
  status: {
    openNow: string;
    closedNow: string;
    closesAt: string;
    opensAt: string;
    closedToday: string;
  };
  home: {
    kicker: string;
    headline: string;
    subcopy: string;
    orderWhatsapp: string;
    viewMenu: string;
    getDirections: string;
    signaturesHeading: string;
    signaturesSub: string;
    exploreFullMenu: string;
    alsoPopular: string;
    cafeHeading: string;
    cafeBody: string;
    cafeHoursLabel: string;
    cafeServiceLabel: string;
    cafeServiceValue: string;
    readStory: string;
    viewGallery: string;
    bookTable: string;
    findUsHeading: string;
    findUsSub: string;
    reviewsHeading: string;
    reviewsEmpty: string;
    leaveReview: string;
    promises: { title: string; detail: string }[];
  };
  menu: {
    heading: string;
    subcopy: string;
    portionNote: string;
    searchPlaceholder: string;
    downloadPdf: string;
    allProteins: string;
    chicken: string;
    prawns: string;
    fish: string;
    vegetarian: string;
    allPrices: string;
    under500: string;
    mid500to900: string;
    above900: string;
    single: string;
    family: string;
    add: string;
    added: string;
    unavailable: string;
    whatsappItem: string;
    noResults: string;
    clearFilters: string;
    allergenTitle: string;
    allergenBody: string;
    dishesCount: string;
  };
  order: {
    heading: string;
    subcopy: string;
    yourOrder: string;
    emptyCart: string;
    browseMenu: string;
    subtotal: string;
    deliveryFee: string;
    total: string;
    minOrderNote: string;
    paymentTerm: string;
    delivery: string;
    takeaway: string;
    dineIn: string;
    nameLabel: string;
    phoneLabel: string;
    zoneLabel: string;
    addressLabel: string;
    landmarkLabel: string;
    notesLabel: string;
    notesPlaceholder: string;
    submitWhatsapp: string;
    submitting: string;
    confirmedHeading: string;
    confirmedSub: string;
    openWhatsappBtn: string;
    copyMessageBtn: string;
    copied: string;
    emailCopyBtn: string;
    newOrderBtn: string;
    remove: string;
    clearCart: string;
    proceedCheckout: string;
    etaLabel: string;
  };
  about: {
    heading: string;
    lead: string;
    storyTitle: string;
    storyP1: string;
    storyP2: string;
    craftTitle: string;
    craftPoints: { title: string; body: string }[];
    ambienceTitle: string;
    ambienceBody: string;
    ctaMenu: string;
    ctaReserve: string;
  };
  gallery: {
    heading: string;
    subcopy: string;
    all: string;
    food: string;
    cafe: string;
    events: string;
    close: string;
    previous: string;
    next: string;
  };
  reservations: {
    heading: string;
    subcopy: string;
    name: string;
    phone: string;
    email: string;
    date: string;
    time: string;
    guests: string;
    occasion: string;
    notes: string;
    submit: string;
    submitting: string;
    successTitle: string;
    successBody: string;
    confirmWhatsapp: string;
    sendEmail: string;
    another: string;
    manualNote: string;
  };
  contact: {
    heading: string;
    subcopy: string;
    addressLabel: string;
    phonesLabel: string;
    emailsLabel: string;
    hoursLabel: string;
    daily: string;
    closedOn: string;
    directionsBtn: string;
    chatWhatsapp: string;
    broadcastTitle: string;
    broadcastBody: string;
    broadcastBtn: string;
    formTitle: string;
    formSub: string;
    name: string;
    phone: string;
    message: string;
    send: string;
    sending: string;
    sentTitle: string;
    sentBody: string;
    sendAnother: string;
  };
  privacy: {
    heading: string;
    updated: string;
  };
  footer: {
    tagline: string;
    quickLinks: string;
    visitUs: string;
    connect: string;
    rights: string;
    staffLogin: string;
    languageLabel: string;
  };
  notFound: {
    heading: string;
    body: string;
    backHome: string;
    viewMenu: string;
  };
}

export const TRANSLATIONS: Record<Lang, Translations> = {
  en: {
    nav: {
      home: 'Home',
      menu: 'Menu',
      order: 'Order',
      about: 'About',
      gallery: 'Gallery',
      contact: 'Contact',
      reservations: 'Reservations',
      privacy: 'Privacy & Terms',
      admin: 'Staff Login',
      orderCta: 'Order',
      openMenu: 'Open navigation menu',
      closeMenu: 'Close navigation menu',
    },
    mobileBar: {
      call: 'Call',
      whatsapp: 'WhatsApp',
      directions: 'Directions',
    },
    status: {
      openNow: 'Open now',
      closedNow: 'Closed',
      closesAt: 'Closes',
      opensAt: 'Opens',
      closedToday: 'Closed today',
    },
    home: {
      kicker: 'RTA Plaza, G-15 Markaz, Islamabad',
      headline: 'Flame-tossed Chinese & Thai, cooked fresh to order.',
      subcopy:
        'Maza Wok serves freshly prepared chow mein, flavourful fried rice, chicken momos, hearty soups and Chinese-style chicken gravies. Join us for dine-in, pick up takeaway, or order delivery on WhatsApp.',
      orderWhatsapp: 'Order on WhatsApp',
      viewMenu: 'View Menu',
      getDirections: 'Get Directions',
      signaturesHeading: 'From the Wok',
      signaturesSub:
        'Guest favourites prepared to order in Single and Family portions, priced clearly in PKR.',
      exploreFullMenu: 'Explore full menu',
      alsoPopular: 'Also ordered every evening',
      cafeHeading: 'A warm table in the heart of G-15 Markaz',
      cafeBody:
        'Whether you are stopping by for a quick weekday lunch or gathering family around marble tables for dinner, our dining room pairs deep teal walls, plush maroon seating, and warm evening light with food brought straight from the flame.',
      cafeHoursLabel: 'Opening hours',
      cafeServiceLabel: 'Dining options',
      cafeServiceValue: 'Dine-in · Takeaway · WhatsApp Delivery',
      readStory: 'Our Story',
      viewGallery: 'View Gallery',
      bookTable: 'Reserve a Table',
      findUsHeading: 'Visit Maza Wok',
      findUsSub: 'Located in RTA Plaza, right next to Punjab Milk Shop in G-15 Markaz, Islamabad.',
      reviewsHeading: 'Guest impressions',
      reviewsEmpty:
        'Have you dined with us or ordered from Maza Wok? Share your honest experience on Google to help neighbours in G-15, G-13, and G-14 discover us.',
      leaveReview: 'Leave a review on Google',
      promises: [
        {
          title: 'Cooked fresh to order',
          detail: 'Every bowl of soup, chow mein, and gravy hits a hot wok only after you place your order.',
        },
        {
          title: 'Single & family portions',
          detail: 'Clear PKR pricing with Single plates for one and Family servings built for three to four.',
        },
        {
          title: 'Direct WhatsApp ordering',
          detail: 'Build your basket here and send your formatted order straight to our café counter with zero app markups.',
        },
      ],
    },
    menu: {
      heading: 'Our Menu',
      subcopy: 'Chinese classics, bold Thai stir-fries, handmade chicken momos, soups, and noodles.',
      portionNote: 'Single serves 1 person · Family serves 3–4 people · All prices in PKR',
      searchPlaceholder: 'Search dishes (e.g. momos, chow mein, prawns)...',
      downloadPdf: 'Download PDF Menu',
      allProteins: 'All',
      chicken: 'Chicken',
      prawns: 'Prawns',
      fish: 'Fish',
      vegetarian: 'Vegetarian',
      allPrices: 'All prices',
      under500: 'Under Rs. 500',
      mid500to900: 'Rs. 500 – 900',
      above900: 'Above Rs. 900',
      single: 'Single',
      family: 'Family',
      add: 'Add',
      added: 'Added',
      unavailable: 'Unavailable',
      whatsappItem: 'Order via WhatsApp',
      noResults: 'No dishes match your current search and filter.',
      clearFilters: 'Clear filters',
      allergenTitle: 'Allergen & preparation notice',
      allergenBody:
        'Our kitchen prepares dishes containing seafood (prawns and fish), tree nuts (cashews and almonds), soy, wheat/gluten, eggs, sesame, and dairy. Please note any allergies when placing your order.',
      dishesCount: 'dishes',
    },
    order: {
      heading: 'Order Online',
      subcopy: 'Review your items, choose delivery, takeaway, or dine-in, and send your order directly to our WhatsApp.',
      yourOrder: 'Your Basket',
      emptyCart: 'Your basket is currently empty.',
      browseMenu: 'Browse the Menu',
      subtotal: 'Subtotal',
      deliveryFee: 'Delivery charge',
      total: 'Total (PKR)',
      minOrderNote: 'Minimum delivery order for this area is',
      paymentTerm: 'Cash on delivery or pay at the café counter (PKR).',
      delivery: 'Delivery',
      takeaway: 'Takeaway',
      dineIn: 'Dine-in',
      nameLabel: 'Full name',
      phoneLabel: 'Phone / WhatsApp number',
      zoneLabel: 'Delivery area',
      addressLabel: 'House / Street address',
      landmarkLabel: 'Nearest landmark (optional)',
      notesLabel: 'Cooking or arrival notes (optional)',
      notesPlaceholder: 'Spice preference, cutlery needed, or preferred pickup time...',
      submitWhatsapp: 'Prepare WhatsApp Order',
      submitting: 'Saving order...',
      confirmedHeading: 'Order ready to send on WhatsApp',
      confirmedSub: 'Your order has been logged at Maza Wok. Tap below to open WhatsApp with your complete pre-filled message so our team can confirm immediately.',
      openWhatsappBtn: 'Open WhatsApp & Send Order',
      copyMessageBtn: 'Copy Order Message',
      copied: 'Copied',
      emailCopyBtn: 'Send Email Copy',
      newOrderBtn: 'Start Another Order',
      remove: 'Remove',
      clearCart: 'Clear',
      proceedCheckout: 'Proceed to Order',
      etaLabel: 'Est. delivery',
    },
    about: {
      heading: 'Our Story',
      lead: 'A neighbourhood Chinese and Thai café built around fresh ingredients, high-flame woks, and genuine Islamabad hospitality.',
      storyTitle: 'Fresh Asian flavours in G-15 Markaz',
      storyP1:
        'Maza Wok began with a straightforward idea: bring comforting, freshly tossed Chinese and Thai cooking to residents, families, students, and offices in G-15 and surrounding sectors — without long drives across the city or compromised quality.',
      storyP2:
        'From pleated chicken momos steamed to order and rich bowls of house special soup to crisp dynamite prawns, smoky chow mein, and family-sized gravies, every dish is cooked fresh in small batches so flavour and heat arrive intact at your table or doorstep.',
      craftTitle: 'What guides our kitchen',
      craftPoints: [
        {
          title: 'High heat, honest ingredients',
          body: 'Crisp hand-cut vegetables, marinated chicken, fresh prawns and fish, and balanced house sauces cooked quickly for authentic wok aroma.',
        },
        {
          title: 'Portions for every table',
          body: 'Order a Single serving for a quick solo lunch or Family bowls designed generously for three to four guests.',
        },
        {
          title: 'Direct café service',
          body: 'Call us directly or message on WhatsApp for transparent menu prices, custom spice adjustments, and prompt neighbourhood delivery.',
        },
      ],
      ambienceTitle: 'Step inside the dining room',
      ambienceBody:
        'Our single branch at RTA Plaza pairs deep teal and crisp white walls with framed landscapes, white marble tables, plush maroon velvet chairs, and warm brass pendant lights — relaxed enough for a casual meal with friends, welcoming enough for family evenings and small celebrations.',
      ctaMenu: 'Explore the Menu',
      ctaReserve: 'Plan a Table or Event',
    },
    gallery: {
      heading: 'Gallery',
      subcopy: 'Inside the kitchen, across the table, and around our dining room in G-15 Markaz.',
      all: 'All',
      food: 'Food',
      cafe: 'Café',
      events: 'Events',
      close: 'Close',
      previous: 'Previous photo',
      next: 'Next photo',
    },
    reservations: {
      heading: 'Reservations & Events',
      subcopy: 'Planning a family dinner, birthday gathering, or office lunch? Send your request and our owner will confirm directly.',
      name: 'Your name',
      phone: 'Phone / WhatsApp number',
      email: 'Email address (optional)',
      date: 'Preferred date',
      time: 'Preferred time',
      guests: 'Number of guests',
      occasion: 'Occasion',
      notes: 'Seating or menu notes (optional)',
      submit: 'Submit Booking Request',
      submitting: 'Sending request...',
      successTitle: 'Booking request received',
      successBody: 'Thank you. Your request has been saved and is awaiting manual confirmation from our team. You may also send it straight to our WhatsApp for a faster reply.',
      confirmWhatsapp: 'Send Request on WhatsApp',
      sendEmail: 'Send via Email',
      another: 'Make Another Request',
      manualNote: 'Reservations are confirmed manually by phone or WhatsApp during opening hours.',
    },
    contact: {
      heading: 'Contact & Location',
      subcopy: 'Visit our café in G-15 Markaz, give us a call, or send a quick enquiry.',
      addressLabel: 'Address',
      phonesLabel: 'Phone & WhatsApp',
      emailsLabel: 'Email',
      hoursLabel: 'Opening hours',
      daily: 'Open daily',
      closedOn: 'Weekly off',
      directionsBtn: 'Get Directions',
      chatWhatsapp: 'Chat on WhatsApp',
      broadcastTitle: 'Seasonal offers & updates',
      broadcastBody: 'Message us on WhatsApp to hear about new dishes, family deals, and Ramadan or seasonal specials.',
      broadcastBtn: 'Join WhatsApp Updates',
      formTitle: 'Send an enquiry',
      formSub: 'Questions about delivery areas, catering, allergies, or menu items? Write to us below.',
      name: 'Your name',
      phone: 'Phone number',
      message: 'Message',
      send: 'Send Message',
      sending: 'Sending...',
      sentTitle: 'Message sent',
      sentBody: 'Thank you for reaching out. Our team at Maza Wok will respond shortly.',
      sendAnother: 'Send another message',
    },
    privacy: {
      heading: 'Privacy Policy & Terms',
      updated: 'Last updated: December 2026',
    },
    footer: {
      tagline: 'Freshly prepared Chinese & Thai café in G-15 Markaz, Islamabad. Dine-in, takeaway, and WhatsApp delivery.',
      quickLinks: 'Explore',
      visitUs: 'Visit & Call',
      connect: 'Hours & Info',
      rights: 'All rights reserved.',
      staffLogin: 'Staff Login',
      languageLabel: 'اردو',
    },
    notFound: {
      heading: 'Page not found',
      body: 'The page you are looking for may have moved or is no longer available.',
      backHome: 'Back to Home',
      viewMenu: 'View Menu',
    },
  },
  ur: {
    nav: {
      home: 'ہوم',
      menu: 'مینو',
      order: 'آرڈر',
      about: 'ہمارے بارے میں',
      gallery: 'گیلری',
      contact: 'رابطہ',
      reservations: 'ٹیبل بکنگ',
      privacy: 'پرائیویسی اور شرائط',
      admin: 'اسٹاف لاگ ان',
      orderCta: 'آرڈر کریں',
      openMenu: 'مینو کھولیں',
      closeMenu: 'مینو بند کریں',
    },
    mobileBar: {
      call: 'کال',
      whatsapp: 'واٹس ایپ',
      directions: 'راستہ',
    },
    status: {
      openNow: 'ابھی کھلا ہے',
      closedNow: 'بند ہے',
      closesAt: 'بند ہونے کا وقت',
      opensAt: 'کھلنے کا وقت',
      closedToday: 'آج چھٹی ہے',
    },
    home: {
      kicker: 'آر ٹی اے پلازہ، جی-15 مرکز، اسلام آباد',
      headline: 'تیز آنچ پر تازہ تیار چائنیز اور تھائی ذائقے۔',
      subcopy:
        'مزہ ووک جی-15، اسلام آباد میں ایک چائنیز اور تھائی کیفے ہے جہاں تازہ چاؤمین، خوشبودار فرائیڈ رائس، چکن موموز، لذیذ سوپ اور چائنیز گریویز پیش کی جاتی ہیں۔ ڈائن ان، ٹیک اوے یا واٹس ایپ ڈیلیوری کے لیے رابطہ کریں۔',
      orderWhatsapp: 'واٹس ایپ پر آرڈر کریں',
      viewMenu: 'مینو دیکھیں',
      getDirections: 'راستہ دیکھیں',
      signaturesHeading: 'ہماری خاص ڈشز',
      signaturesSub: 'مہمانوں کی پسندیدہ ڈشز، سنگل اور فیملی سائز میں، واضح پاکستانی روپے (PKR) کی قیمتوں کے ساتھ۔',
      exploreFullMenu: 'مکمل مینو دیکھیں',
      alsoPopular: 'روزانہ سب سے زیادہ آرڈر کی جانے والی ڈشز',
      cafeHeading: 'جی-15 مرکز میں ایک پُرسکون اور خوشگوار ماحول',
      cafeBody:
        'چاہے دوپہر کا فوری کھانا ہو یا فیملی اور دوستوں کے ساتھ شام کا ڈنر، ہمارے کیفے کی گہری سبز دیواریں، ماربل کی میزیں اور مخملی نشستیں ہر ملاقات کو یادگار بناتی ہیں۔',
      cafeHoursLabel: 'اوقاتِ کار',
      cafeServiceLabel: 'سہولیات',
      cafeServiceValue: 'ڈائن ان · ٹیک اوے · واٹس ایپ ڈیلیوری',
      readStory: 'ہماری کہانی',
      viewGallery: 'گیلری دیکھیں',
      bookTable: 'ٹیبل بک کریں',
      findUsHeading: 'ہم تک پہنچیں',
      findUsSub: 'آر ٹی اے پلازہ، پنجاب ملک شاپ کے ساتھ، جی-15 مرکز، اسلام آباد۔',
      reviewsHeading: 'مہمانوں کی آراء',
      reviewsEmpty:
        'اگر آپ نے مزہ ووک کا کھانا آزمایا ہے تو گوگل پر اپنی قیمتی رائے ضرور دیں تاکہ جی-15، جی-13 اور جی-14 کے دیگر لوگ بھی ہمیں جان سکیں۔',
      leaveReview: 'گوگل پر ریویو دیں',
      promises: [
        {
          title: 'ہر آرڈر پر تازہ تیاری',
          detail: 'ہر سوپ، چاؤمین اور گریوی آپ کے آرڈر کے فوراً بعد گرم ووک میں تازہ تیار کی جاتی ہے۔',
        },
        {
          title: 'سنگل اور فیملی سائز',
          detail: 'ایک فرد کے لیے سنگل اور تین سے چار افراد کے لیے فیملی سرونگ، شفاف قیمتوں کے ساتھ۔',
        },
        {
          title: 'براہِ راست واٹس ایپ آرڈر',
          detail: 'بغیر کسی اضافی ایپ فیس کے اپنا آرڈر یہاں بنائیں اور سیدھا ہمارے واٹس ایپ پر بھیجیں۔',
        },
      ],
    },
    menu: {
      heading: 'ہمارا مینو',
      subcopy: 'کلاسک چائنیز، تھائی اسٹر فرائی، تازہ چکن موموز، سوپ اور نوڈلز۔',
      portionNote: 'سنگل: 1 فرد کے لیے · فیملی: 3 تا 4 افراد کے لیے · تمام قیمتیں PKR میں ہیں',
      searchPlaceholder: 'ڈش تلاش کریں (مثلاً موموز، چاؤمین، پرونز)...',
      downloadPdf: 'پی ڈی ایف مینو ڈاؤن لوڈ',
      allProteins: 'سب',
      chicken: 'چکن',
      prawns: 'جھینگے',
      fish: 'مچھلی',
      vegetarian: 'سبزی',
      allPrices: 'تمام قیمتیں',
      under500: '500 روپے سے کم',
      mid500to900: '500 تا 900 روپے',
      above900: '900 روپے سے زیادہ',
      single: 'سنگل',
      family: 'فیملی',
      add: 'شامل کریں',
      added: 'شامل ہو گیا',
      unavailable: 'دستیاب نہیں',
      whatsappItem: 'واٹس ایپ پر آرڈر',
      noResults: 'آپ کی تلاش کے مطابق کوئی ڈش نہیں ملی۔',
      clearFilters: 'فلٹر صاف کریں',
      allergenTitle: 'الرجی اور تیاری کی اطلاع',
      allergenBody:
        'ہمارے کچن میں سمندری غذا (جھینگے اور مچھلی)، خشک میوہ جات (کاجو اور بادام)، سویا، گندم، انڈے، تل اور ڈیری استعمال ہوتے ہیں۔ کسی بھی الرجی کی صورت میں آرڈر کرتے وقت ضرور آگاہ کریں۔',
      dishesCount: 'ڈشز',
    },
    order: {
      heading: 'آن لائن آرڈر',
      subcopy: 'اپنی منتخب ڈشز چیک کریں، ڈیلیوری، ٹیک اوے یا ڈائن ان منتخب کریں اور سیدھا واٹس ایپ پر آرڈر بھیجیں۔',
      yourOrder: 'آپ کی ٹوکری',
      emptyCart: 'آپ کی ٹوکری ابھی خالی ہے۔',
      browseMenu: 'مینو دیکھیں',
      subtotal: 'ذیلی کل',
      deliveryFee: 'ڈیلیوری چارجز',
      total: 'کل رقم (PKR)',
      minOrderNote: 'اس علاقے کے لیے کم از کم ڈیلیوری آرڈر ہے',
      paymentTerm: 'ڈیلیوری پر نقد ادائیگی یا کیفے کاؤنٹر پر ادائیگی (PKR)۔',
      delivery: 'ڈیلیوری',
      takeaway: 'ٹیک اوے',
      dineIn: 'ڈائن ان',
      nameLabel: 'پورا نام',
      phoneLabel: 'فون / واٹس ایپ نمبر',
      zoneLabel: 'ڈیلیوری کا علاقہ',
      addressLabel: 'مکمل پتہ (گھر / گلی نمبر)',
      landmarkLabel: 'قریبی مشہور جگہ (اختیاری)',
      notesLabel: 'خاص ہدایات (اختیاری)',
      notesPlaceholder: 'مرچوں کی مقدار، کٹلری یا پک اپ کا وقت...',
      submitWhatsapp: 'واٹس ایپ آرڈر تیار کریں',
      submitting: 'آرڈر محفوظ ہو رہا ہے...',
      confirmedHeading: 'آرڈر واٹس ایپ پر بھیجنے کے لیے تیار ہے',
      confirmedSub: 'آپ کا آرڈر محفوظ کر لیا گیا ہے۔ نیچے دیے گئے بٹن پر کلک کر کے واٹس ایپ کھولیں اور پیغام بھیجیں تاکہ ہمارا عملہ فوری تصدیق کر سکے۔',
      openWhatsappBtn: 'واٹس ایپ کھولیں اور آرڈر بھیجیں',
      copyMessageBtn: 'آرڈر پیغام کاپی کریں',
      copied: 'کاپی ہو گیا',
      emailCopyBtn: 'ای میل کاپی بھیجیں',
      newOrderBtn: 'نیا آرڈر شروع کریں',
      remove: 'ہٹائیں',
      clearCart: 'خالی کریں',
      proceedCheckout: 'آرڈر مکمل کریں',
      etaLabel: 'متوقع وقت',
    },
    about: {
      heading: 'ہمارے بارے میں',
      lead: 'تازہ اجزاء، تیز آنچ اور گرمجوش مہمان نوازی کے ساتھ جی-15 مرکز کا اپنا چائنیز اور تھائی کیفے۔',
      storyTitle: 'جی-15 مرکز میں تازہ ایشیائی ذائقے',
      storyP1:
        'مزہ ووک کا مقصد جی-15 اور قریبی سیکٹرز کے رہائشیوں، فیملیز، طلبہ اور دفتری عملے کو شہر کے دوسرے کونے تک جائے بغیر تازہ اور معیاری چائنیز اور تھائی کھانے فراہم کرنا ہے۔',
      storyP2:
        'بھاپ میں پکے چکن موموز اور اسپیشل سوپ سے لے کر کرسپی ڈائنامائٹ پرونز، چاؤمین اور فیملی گریویز تک، ہر ڈش تازہ تیار کی جاتی ہے تاکہ اصل ذائقہ برقرار رہے۔',
      craftTitle: 'ہمارے کچن کے اصول',
      craftPoints: [
        {
          title: 'تازہ اجزاء اور اصل ذائقہ',
          body: 'تازہ سبزیاں، معیاری چکن، جھینگے اور مچھلی، اور متوازن ساسز کے ساتھ تیز آنچ پر پکائی۔',
        },
        {
          title: 'ہر ضرورت کے مطابق سائز',
          body: 'فوری لنچ کے لیے سنگل پلیٹ اور فیملی یا دوستوں کے لیے کشادہ فیملی سرونگ۔',
        },
        {
          title: 'براہِ راست اور آسان سروس',
          body: 'کال یا واٹس ایپ کے ذریعے اصل مینو قیمتوں پر آرڈر اور تیز ڈیلیوری۔',
        },
      ],
      ambienceTitle: 'کیفے کا ماحول',
      ambienceBody:
        'آر ٹی اے پلازہ میں ہماری برانچ گہری ٹیل اور سفید دیواروں، خوبصورت پینٹنگز، ماربل کی میزوں اور مہرون مخملی کرسیوں سے آراستہ ہے — جو دوستوں اور فیملی دونوں کے لیے موزوں ہے۔',
      ctaMenu: 'مینو دیکھیں',
      ctaReserve: 'ٹیبل یا ایونٹ بک کریں',
    },
    gallery: {
      heading: 'گیلری',
      subcopy: 'ہمارے کچن، لذیذ کھانوں اور جی-15 مرکز میں کیفے کے ماحول کی جھلکیاں۔',
      all: 'سب',
      food: 'کھانے',
      cafe: 'کیفے',
      events: 'تقریبات',
      close: 'بند کریں',
      previous: 'پچھلی تصویر',
      next: 'اگلی تصویر',
    },
    reservations: {
      heading: 'ٹیبل بکنگ اور تقریبات',
      subcopy: 'فیملی ڈنر، سالگرہ یا آفس لنچ کا ارادہ ہے؟ درخواست بھیجیں اور ہمارا عملہ براہِ راست تصدیق کرے گا۔',
      name: 'آپ کا نام',
      phone: 'فون / واٹس ایپ نمبر',
      email: 'ای میل (اختیاری)',
      date: 'تاریخ',
      time: 'وقت',
      guests: 'مہمانوں کی تعداد',
      occasion: 'موقع',
      notes: 'خاص ہدایات (اختیاری)',
      submit: 'بکنگ درخواست بھیجیں',
      submitting: 'بھیجی جا رہی ہے...',
      successTitle: 'بکنگ درخواست موصول ہو گئی',
      successBody: 'شکریہ! آپ کی درخواست محفوظ ہو چکی ہے۔ فوری تصدیق کے لیے نیچے دیے گئے بٹن سے واٹس ایپ پر بھی پیغام بھیج سکتے ہیں۔',
      confirmWhatsapp: 'واٹس ایپ پر درخواست بھیجیں',
      sendEmail: 'ای میل کے ذریعے بھیجیں',
      another: 'مزید بکنگ کریں',
      manualNote: 'تمام بکنگز کی تصدیق اوقاتِ کار میں فون یا واٹس ایپ کے ذریعے کی جاتی ہے۔',
    },
    contact: {
      heading: 'رابطہ اور مقام',
      subcopy: 'جی-15 مرکز میں ہمارے کیفے تشریف لائیں، کال کریں یا پیغام بھیجیں۔',
      addressLabel: 'پتہ',
      phonesLabel: 'فون اور واٹس ایپ',
      emailsLabel: 'ای میل',
      hoursLabel: 'اوقاتِ کار',
      daily: 'روزانہ کھلا',
      closedOn: 'ہفتہ وار چھٹی',
      directionsBtn: 'راستہ دیکھیں',
      chatWhatsapp: 'واٹس ایپ پر بات کریں',
      broadcastTitle: 'آفرز اور نئی اپ ڈیٹس',
      broadcastBody: 'نئی ڈشز، فیملی ڈیلز اور خصوصی آفرز کی اطلاع کے لیے ہمیں واٹس ایپ پر پیغام بھیجیں۔',
      broadcastBtn: 'واٹس ایپ اپ ڈیٹس جوائن کریں',
      formTitle: 'پیغام بھیجیں',
      formSub: 'ڈیلیوری، کیٹرنگ یا مینو کے بارے میں کوئی سوال ہے؟ نیچے لکھیں۔',
      name: 'آپ کا نام',
      phone: 'فون نمبر',
      message: 'پیغام',
      send: 'پیغام بھیجیں',
      sending: 'بھیجا جا رہا ہے...',
      sentTitle: 'پیغام موصول ہو گیا',
      sentBody: 'رابطہ کرنے کا شکریہ۔ ہماری ٹیم جلد آپ کو جواب دے گی۔',
      sendAnother: 'نیا پیغام بھیجیں',
    },
    privacy: {
      heading: 'پرائیویسی پالیسی اور شرائط',
      updated: 'آخری اپ ڈیٹ: دسمبر 2026',
    },
    footer: {
      tagline: 'جی-15 مرکز، اسلام آباد میں تازہ چائنیز اور تھائی کیفے۔ ڈائن ان، ٹیک اوے اور واٹس ایپ ڈیلیوری۔',
      quickLinks: 'صفحات',
      visitUs: 'پتہ اور رابطہ',
      connect: 'اوقات اور معلومات',
      rights: 'جملہ حقوق محفوظ ہیں۔',
      staffLogin: 'اسٹاف لاگ ان',
      languageLabel: 'English',
    },
    notFound: {
      heading: 'صفحہ نہیں ملا',
      body: 'آپ جو صفحہ تلاش کر رہے ہیں وہ موجود نہیں ہے یا منتقل ہو چکا ہے۔',
      backHome: 'ہوم پر واپس جائیں',
      viewMenu: 'مینو دیکھیں',
    },
  },
};

import { useLang, type Lang } from "./LangContext";

export interface RosengardCopy {
  home: string; menu: string; seafood: string; about: string; find: string;
  order: string; seeMenu: string; close: string; chooseLanguage: string;
  heroTitle: string; heroLead: string; heroNote: string; heroAlt: string;
  seafoodEyebrow: string; seafoodContents: string; sauceLabel: string; sauces: string[];
  seafoodOrder: string; seafoodMore: string; generalOrder: string;
  menuTitle: string; menuLead: string; menuNote: string; menuFull: string;
  categories: string; servedWith: string; moreDishes: string; allergy: string;
  grilled: string; fried: string; sides: string; drinks: string;
  grillLead: string; friedLead: string; sidesLead: string; drinksLead: string;
  orderShort: string; inOrderingMenu: string; addSides: string; addDrinks: string;
  aboutTitle: string; aboutLead: string; wagonTitle: string; wagonBody: string;
  whatWeCook: string; fromGrill: string; fromGrillBody: string; fromFryer: string; fromFryerBody: string;
  seafoodDish: string; seafoodDishBody: string; storyEyebrow: string; storyTitle: string; storyBody: string;
  findEyebrow: string; findTitle: string; findLead: string; address: string; hours: string;
  phone: string; directions: string; openMaps: string; call: string; pickupTitle: string;
  pickupSteps: string[]; deliveryTitle: string; deliveryBody: string; eatInTitle: string; eatInBody: string;
  support: string; visit: string; mapLabel: string; todayHours: string;
  welcomeEyebrow: string; welcomeTitle: string; welcomeBody: string; seeMenuFirst: string;
  directLinkFallback: string; share: string; copied: string; shareFail: string;
  backToMenu: string; deliveryTipTitle: string; deliveryTipBody: string; reviewsTitle: string;
  reviewsLead: string; reviewsSource: string; reviewsTranslated: string; reviewsMore: string; reviewsNote: string; reviewsPrev: string; reviewsNext: string;
  goodToKnowTitle: string; faqTitle: string; paymentQuestion: string; paymentAnswer: string; halalQuestion: string; halalAnswer: string;
  parkingQuestion: string; parkingAnswer: string; cateringQuestion: string; cateringAnswer: string; freshFishQuestion: string; freshFishAnswer: string;
  /** Start-page headings. */
  homeMenuTitle: string; homeFindEyebrow: string; homeFindTitle: string; homeFindLead: string;
  /** Additional questions from the December 2026 review. */
  allergyQuestion: string; allergyAnswer: string; deliveryQuestion: string; deliveryAnswer: string; whereQuestion: string; whereAnswer: string;
}

const sv: RosengardCopy = {
  home: "Hem", menu: "Meny", seafood: "Seafood Boil", about: "Om oss", find: "Hitta hit",
  order: "Beställ mat", seeMenu: "Se menyn", close: "Stäng", chooseLanguage: "Välj språk",
  heroTitle: "Välkommen till EuroFisk i Malmö",
  heroLead: "EuroFisk är din fiskrestaurang i Malmö. Här grillar vi fisk och räkor över kol, friterar fisk och bläckfiskringar och kokar Seafood Boil i cajunsås. Välj din favorit.",
  heroNote: "Vi kör hem maten till dig. Beställ direkt här.",
  heroAlt: "Laxfilé och räkor grillas över glödande kol hos EuroFisk i Rosengård, Malmö",
  seafoodEyebrow: "Vår signaturrätt",
  seafoodContents: "Saftiga räkor, musslor, kräftor och mör bläckfisk med söt majs – allt i vår fylliga, kryddiga cajunsås.",
  sauceLabel: "Välj sås när du beställer", sauces: ["Srirachamajonnäs", "Citron- och vitlökssås", "Krämig taratoursås"],
  seafoodOrder: "Beställ Seafood Boil", seafoodMore: "Mer om rätten", generalOrder: "Öppna beställningssidan",
  menuTitle: "Ett urval från menyn", menuLead: "Fisk och skaldjur från kolgrillen och fritösen – och vår Seafood Boil.",
  menuNote: "Där finns alla rätter och valet mellan hemleverans och avhämtning.", menuFull: "Till beställningssidan",
  categories: "Kategorier", servedWith: "Alla rätter från grillen och fritösen serveras med friterat pitabröd, fattoushsallad, färsk citron och en valfri sås.",
  moreDishes: "Fler rätter finns på beställningssidan.", allergy: "Har du en allergi? Ring Rosengård på {phone} innan du beställer.",
  grilled: "Kolgrillat", fried: "Friterat", sides: "Tillbehör", drinks: "Dryck",
  grillLead: "Grillat över glödande kol.", friedLead: "Frasiga räkor, sardiner och bläckfiskringar.", sidesLead: "Gott till fisken. Lägg till i samma beställning.", drinksLead: "Burkar på 33 cl.",
  orderShort: "Beställ", inOrderingMenu: "På beställningssidan:", addSides: "Lägg till tillbehör på beställningssidan", addDrinks: "Lägg till dryck på beställningssidan",
  aboutTitle: "Om oss", aboutLead: "EuroFisk är fiskvagnen på Adlerfelts väg 2 i Rosengård. Hos oss får du kolgrillad fisk, friterade skaldjur och Seafood Boil.",
  wagonTitle: "Vagnen på Adlerfelts väg 2", wagonBody: "Här hämtar du din beställning, och du är välkommen att äta på plats. Vill du hellre äta hemma väljer du hemleverans på beställningssidan.",
  whatWeCook: "Det här lagar vi", fromGrill: "Från kolgrillen", fromGrillBody: "Guldsparid, havsabborre, lax och räkor som får sin smak av glöden.", fromFryer: "Från fritösen", fromFryerBody: "Sardiner, räkor, bläckfiskringar och guldsparid – friterade först när du beställer.", seafoodDish: "Seafood Boil", seafoodDishBody: "Vår skaldjursrätt: räkor, musslor, kräftor och bläckfisk med majs i kryddig cajunsås.",
  storyEyebrow: "Från havet till glöden", storyTitle: "Smaker man gärna kommer tillbaka till", storyBody: "Bra fisk börjar med bra råvara. Samma färska fisk som vi grillar och friterar säljer vi också över disk.",
  findEyebrow: "Rosengård, Malmö", findTitle: "Hitta hit", findLead: "Vagnen står på Adlerfelts väg 2 i Rosengård. Hämta din beställning här eller ät på plats.", address: "Adress", hours: "Öppettider", phone: "Telefon", directions: "Vägbeskrivning", openMaps: "Öppna i Google Maps", call: "Ring oss", pickupTitle: "Så hämtar du", pickupSteps: ["Tryck på Beställ mat.", "Välj Avhämtning på beställningssidan.", "Hämta maten vid vagnen på Adlerfelts väg 2."], deliveryTitle: "Hemleverans", deliveryBody: "Välj Utkörning på beställningssidan och skriv in din adress. Där kan du också följa leveransen.", eatInTitle: "Ät hos oss", eatInBody: "Du är välkommen att äta på plats.", support: "Har du frågor om en beställning du redan har lagt? Leverans och kundtjänst sköts via beställningssidan.", visit: "Besök oss", mapLabel: "Adlerfelts väg 2, 213 70 Malmö", todayHours: "Öppettider i dag",
  welcomeEyebrow: "Adlerfelts väg 2, Rosengård", welcomeTitle: "Välkommen till EuroFisk", welcomeBody: "Välj hemleverans eller avhämtning på beställningssidan.", seeMenuFirst: "Se menyn först", directLinkFallback: "Direktlänken till Seafood Boil fungerar inte just nu. Öppna beställningssidan och se dagens utbud.", share: "Dela rätten", copied: "Länken är kopierad", shareFail: "Kopiera länken från adressfältet", backToMenu: "Tillbaka till menyn", deliveryTipTitle: "Hemleverans eller avhämtning?", deliveryTipBody: "Du väljer på beställningssidan.", reviewsTitle: "Vad våra gäster säger", reviewsLead: "Google-omdömen", reviewsSource: "Omdömen från Google, hämtade i", reviewsTranslated: "Översatt av Google.", reviewsMore: "Se våra Google-omdömen", reviewsNote: "Ett urval av omdömen från Google.", reviewsPrev: "Föregående omdöme", reviewsNext: "Nästa omdöme", goodToKnowTitle: "Bra att veta", faqTitle: "Vanliga frågor", paymentQuestion: "Hur kan jag betala?", paymentAnswer: "På plats kan du betala med kort, Swish eller kontant.", halalQuestion: "Är maten halal?", halalAnswer: "Ja, maten hos EuroFisk är halal.", parkingQuestion: "Finns det parkering?", parkingAnswer: "Ja, det finns gratis parkering på plats.", cateringQuestion: "Tar ni emot större beställningar och catering?", cateringAnswer: "Ja. Ring oss på {phone} eller beställ på beställningssidan.", freshFishQuestion: "Säljer ni färsk fisk?", freshFishAnswer: "Ja, vi säljer även färsk, rå fisk på plats.",
  homeMenuTitle: "Färsk fisk, skaldjur och Seafood Boil i Malmö", homeFindEyebrow: "Hitta hit", homeFindTitle: "Fiskrestaurang i Rosengård, Malmö", homeFindLead: "Här hittar du kolgrillad och friterad fisk, Seafood Boil och färsk fisk över disk. Vagnen står på Adlerfelts väg 2 i Rosengård. Hämta din beställning här eller ät på plats.",
  allergyQuestion: "Jag har en allergi, vad gör jag?", allergyAnswer: "Ring Rosengård på {phone} innan du beställer.", deliveryQuestion: "Kör ni hem maten?", deliveryAnswer: "Ja. Beställ på beställningssidan och välj Utkörning, så kör vi hem maten till dig.", whereQuestion: "Var finns ni?", whereAnswer: "På två ställen i Malmö. På Adlerfelts väg 2 (Rosengård Centrums parkering) säljer vi tillagad mat och färsk, rå fisk. På Danska vägen 55 (Abdos parkering) säljer vi bara färsk, rå fisk.",
};

const en: RosengardCopy = {
  ...sv,
  home: "Home",
  menu: "Menu",
  seafood: "Seafood Boil",
  about: "About us",
  find: "Find us",
  order: "Order food",
  seeMenu: "See the menu",
  close: "Close",
  chooseLanguage: "Choose language",
  heroTitle: "Welcome to EuroFisk in Malmö",
  heroLead: "EuroFisk is your fish restaurant in Malmö. Here we grill fish and shrimp over charcoal, fry fish and squid rings, and cook Seafood Boil in Cajun sauce. Choose your favourite.",
  heroNote: "We deliver the food to your door. Order right here.",
  heroAlt: "Salmon fillet and shrimp grilling over glowing charcoal at EuroFisk in Rosengård, Malmö",
  seafoodEyebrow: "Our signature dish",
  seafoodContents: "Juicy shrimp, mussels, crayfish and tender squid with sweet corn – all in our rich, spicy Cajun sauce.",
  sauceLabel: "Choose a sauce when you order",
  sauces: ["Sriracha mayo", "Lemon and garlic sauce", "Creamy taratour sauce"],
  seafoodOrder: "Order Seafood Boil",
  seafoodMore: "More about the dish",
  generalOrder: "Open the ordering page",
  menuTitle: "A selection from our menu",
  menuLead: "Fish and seafood from the charcoal grill and the fryer – plus our Seafood Boil.",
  menuNote: "The ordering page has every dish and the choice between home delivery and pickup.",
  menuFull: "Go to the ordering page",
  categories: "Categories",
  servedWith: "Every dish from the grill and the fryer comes with fried pita bread, fattoush salad, fresh lemon and one sauce of your choice.",
  moreDishes: "More dishes are on the ordering page.",
  allergy: "Do you have an allergy? Call Rosengård on {phone} before you order.",
  grilled: "Charcoal-grilled",
  fried: "Fried",
  sides: "Sides",
  drinks: "Drinks",
  grillLead: "Grilled over glowing charcoal.",
  friedLead: "Crispy shrimp, sardines and squid rings.",
  sidesLead: "Good with the fish. Add them to the same order.",
  drinksLead: "33 cl cans.",
  orderShort: "Order",
  inOrderingMenu: "On the ordering page:",
  addSides: "Add sides on the ordering page",
  addDrinks: "Add drinks on the ordering page",
  aboutTitle: "About us",
  aboutLead: "EuroFisk is the fish restaurant at Adlerfelts väg 2 in Rosengård. Come for charcoal-grilled fish, crispy fried seafood or our Seafood Boil.",
  wagonTitle: "The restaurant on Adlerfelts väg 2",
  wagonBody: "This is where you pick up your order, and you’re welcome to eat on site. If you’d rather eat at home, choose home delivery on the ordering page.",
  whatWeCook: "What we cook",
  fromGrill: "From the charcoal grill",
  fromGrillBody: "Gilt-head bream, sea bass, salmon and shrimp that get their flavour from the embers.",
  fromFryer: "From the fryer",
  fromFryerBody: "Sardines, shrimp, squid rings and bream – fried only once you order.",
  seafoodDish: "Seafood Boil",
  seafoodDishBody: "Our seafood dish: shrimp, mussels, crayfish and squid with corn in a spicy Cajun sauce.",
  storyEyebrow: "From the sea to the embers",
  storyTitle: "Flavours worth coming back for",
  storyBody: "Good fish starts with good ingredients. The same fresh fish that we grill and fry is also sold over the counter.",
  findEyebrow: "Rosengård, Malmö",
  findTitle: "Find us",
  findLead: "We’re at Adlerfelts väg 2 in Rosengård. Pick up your order here or eat on site.",
  address: "Address",
  hours: "Opening hours",
  phone: "Phone",
  directions: "Directions",
  openMaps: "Open in Google Maps",
  call: "Call us",
  pickupTitle: "How pickup works",
  pickupSteps: ["Tap Order food.", "Choose Avhämtning (pickup) on the ordering page.", "Collect your food at Adlerfelts väg 2."],
  deliveryTitle: "Home delivery",
  deliveryBody: "Choose Utkörning (delivery) on the ordering page and enter your address. You can also follow the delivery there.",
  eatInTitle: "Eat with us",
  eatInBody: "You’re welcome to eat on site.",
  support: "Do you have questions about an order you’ve already placed? Delivery and customer service are handled through the ordering page.",
  visit: "Visit us",
  mapLabel: "Adlerfelts väg 2, 213 70 Malmö",
  todayHours: "Today’s hours",
  welcomeEyebrow: "Adlerfelts väg 2, Rosengård",
  welcomeTitle: "Welcome to EuroFisk",
  welcomeBody: "Choose home delivery or pickup on the ordering page.",
  seeMenuFirst: "See the menu first",
  directLinkFallback: "The direct link to Seafood Boil isn’t working right now. Open the ordering page to see what’s available today.",
  share: "Share this dish",
  copied: "Link copied",
  shareFail: "Copy the link from the address bar",
  backToMenu: "Back to the menu",
  deliveryTipTitle: "Home delivery or pickup?",
  deliveryTipBody: "You choose on the ordering page.",
  reviewsTitle: "What our guests say",
  reviewsLead: "Google reviews",
  reviewsSource: "Reviews from Google, collected in",
  reviewsTranslated: "Translated by Google.",
  reviewsMore: "See our Google reviews",
  reviewsNote: "A selection of reviews from Google.",
  reviewsPrev: "Previous review",
  reviewsNext: "Next review",
  goodToKnowTitle: "Good to know",
  faqTitle: "Frequently asked questions",
  paymentQuestion: "How can I pay?",
  paymentAnswer: "On site you can pay by card, Swish or cash.",
  halalQuestion: "Is the food halal?",
  halalAnswer: "Yes, the food at EuroFisk is halal.",
  parkingQuestion: "Is there parking?",
  parkingAnswer: "Yes, there is free parking on site.",
  cateringQuestion: "Do you take large orders and catering?",
  cateringAnswer: "Yes. Call us on {phone} or order on the ordering page.",
  freshFishQuestion: "Do you sell fresh fish?",
  freshFishAnswer: "Yes, we also sell fresh raw fish on site.",
  homeMenuTitle: "Fresh fish, shellfish and Seafood Boil in Malmö",
  homeFindEyebrow: "Find us",
  homeFindTitle: "Fish restaurant in Rosengård, Malmö",
  homeFindLead: "Here you’ll find charcoal-grilled and fried fish, Seafood Boil and fresh fish over the counter. We’re at Adlerfelts väg 2 in Rosengård. Pick up your order here or eat on site.",
  allergyQuestion: "I have an allergy. What should I do?",
  allergyAnswer: "Call Rosengård on {phone} before you order.",
  deliveryQuestion: "Do you deliver?",
  deliveryAnswer: "Yes. Order on the ordering page and choose Utkörning (delivery), and we’ll deliver the food to you.",
  whereQuestion: "Where can I find you?",
  whereAnswer: "In two places in Malmö. At Adlerfelts väg 2 (the Rosengård Centrum car park) we sell cooked food and fresh, raw fish. At Danska vägen 55 (the Abdos car park) we only sell fresh, raw fish.",
};

const ar: RosengardCopy = {
  ...sv,
  home: "الرئيسية", menu: "القائمة", seafood: "Seafood Boil", about: "من نحن", find: "موقعنا", order: "اطلب الطعام", seeMenu: "عرض القائمة", close: "إغلاق", chooseLanguage: "اختر اللغة",
  heroTitle: "أهلاً بك في EuroFisk في مالمو", heroLead: "EuroFisk هو مطعمك للسمك في مالمو. هنا نشوي السمك والروبيان على الفحم، ونقلي السمك وحلقات الحبّار، ونطهو Seafood Boil بصلصة الكاجون. اختر طبقك المفضّل.", heroNote: "نوصّل الطعام إلى منزلك. اطلب مباشرةً من هنا.", heroAlt: "فيليه سلمون وروبيان يُشويان على جمر الفحم في EuroFisk في Rosengård، مالمو", seafoodEyebrow: "طبقنا المميز", seafoodContents: "روبيان وبلح البحر وجراد البحر وحبّار طري مع ذرة حلوة، في صلصة كاجون غنية وحارّة.", sauceLabel: "اختر الصلصة عند الطلب", sauces: ["مايونيز سريراتشا", "صلصة الليمون والثوم", "صلصة الطرطور الكريمية"], seafoodOrder: "اطلب Seafood Boil", seafoodMore: "المزيد عن الطبق", generalOrder: "افتح صفحة الطلب", menuTitle: "مختارات من قائمتنا", menuLead: "سمك ومأكولات بحرية من شواية الفحم والمقلاة، إضافة إلى طبق Seafood Boil.", menuNote: "صفحة الطلب فيها كل الأطباق والاختيار بين التوصيل إلى المنزل والاستلام.", menuFull: "انتقل إلى صفحة الطلب", categories: "الفئات", servedWith: "تُقدّم أطباق الشواية والمقلاة مع خبز بيتا مقلي وسلطة فتوش وليمون طازج وصلصة من اختيارك.", moreDishes: "المزيد من الأطباق في صفحة الطلب.", allergy: "هل لديك حساسية؟ اتصل بفرع Rosengård على {phone} قبل أن تطلب.", grilled: "مشوي على الفحم", fried: "مقلي", sides: "أطباق جانبية", drinks: "مشروبات", grillLead: "مشوي فوق الجمر المتوهج.", friedLead: "روبيان وسردين وحلقات حبّار مقرمشة.", sidesLead: "إضافات لذيذة مع السمك. أضفها إلى الطلب نفسه.", drinksLead: "عبوات 33 سل.", orderShort: "اطلب", inOrderingMenu: "في صفحة الطلب:", addSides: "أضف الأطباق الجانبية في صفحة الطلب", addDrinks: "أضف المشروبات في صفحة الطلب", aboutTitle: "من نحن", aboutLead: "EuroFisk هو مطعم السمك في Adlerfelts väg 2 في Rosengård. نقدّم السمك المشوي على الفحم والمأكولات البحرية المقلية وSeafood Boil.", wagonTitle: "المطعم في Adlerfelts väg 2", wagonBody: "هنا تستلم طلبك، وأهلاً بك لتناول الطعام في المكان. إذا فضّلت الأكل في المنزل، اختر التوصيل في صفحة الطلب.", whatWeCook: "ماذا نطبخ", fromGrill: "من شواية الفحم", fromGrillBody: "سمك أجاج وقاروص وسلمون وروبيان بنكهة الجمر.", fromFryer: "من المقلاة", fromFryerBody: "سردين وروبيان وحلقات حبّار وأجاج، تُقلى عند الطلب.", seafoodDish: "Seafood Boil", seafoodDishBody: "طبقنا البحري: روبيان وبلح البحر وجراد البحر وحبّار مع ذرة في صلصة كاجون حارّة.", storyEyebrow: "من البحر إلى الجمر", storyTitle: "نكهات تستحق العودة", storyBody: "السمك الجيد يبدأ بمكوّنات جيدة. السمك الطازج نفسه الذي نشويه ونقليه نبيعه أيضاً غير مطبوخ في المكان.", findEyebrow: "Rosengård، مالمو", findTitle: "كيف تصل إلينا", findLead: "نحن في Adlerfelts väg 2 في Rosengård. استلم طلبك من هنا أو تناول طعامك في المكان.", address: "العنوان", hours: "أوقات العمل", phone: "الهاتف", directions: "الاتجاهات", openMaps: "افتح في خرائط Google", call: "اتصل بنا", pickupTitle: "طريقة الاستلام", pickupSteps: ["اضغط على اطلب الطعام.", "اختر Avhämtning (الاستلام) في صفحة الطلب.", "استلم الطعام في Adlerfelts väg 2."], deliveryTitle: "التوصيل إلى المنزل", deliveryBody: "اختر Utkörning (التوصيل) في صفحة الطلب وأدخل عنوانك. يمكنك متابعة التوصيل هناك أيضاً.", eatInTitle: "تناول الطعام لدينا", eatInBody: "أهلاً بك لتناول وجبتك في المكان.", support: "هل لديك سؤال عن طلب سبق أن أرسلته؟ التوصيل وخدمة العملاء عبر صفحة الطلب.", visit: "زورونا", mapLabel: "Adlerfelts väg 2، 213 70 Malmö", todayHours: "ساعات العمل اليوم", welcomeEyebrow: "Adlerfelts väg 2، Rosengård", welcomeTitle: "أهلاً بك في EuroFisk", welcomeBody: "اختر التوصيل إلى المنزل أو الاستلام في صفحة الطلب.", seeMenuFirst: "عرض القائمة أولاً", directLinkFallback: "الرابط المباشر إلى Seafood Boil لا يعمل حالياً. افتح صفحة الطلب لترى المتاح اليوم.", share: "شارك الطبق", copied: "تم نسخ الرابط", shareFail: "انسخ الرابط من شريط العنوان", backToMenu: "العودة إلى القائمة", deliveryTipTitle: "توصيل أم استلام؟", deliveryTipBody: "تختار ذلك في صفحة الطلب.", reviewsTitle: "آراء ضيوفنا", reviewsLead: "آراء Google", reviewsSource: "آراء من Google، جُمعت في", reviewsTranslated: "ترجمة Google.", reviewsMore: "شاهد آراء Google", reviewsNote: "مجموعة مختارة من آراء Google.", reviewsPrev: "التقييم السابق", reviewsNext: "التقييم التالي", goodToKnowTitle: "معلومات مفيدة", faqTitle: "الأسئلة الشائعة", paymentQuestion: "كيف يمكنني الدفع؟", paymentAnswer: "يمكنك الدفع في المكان بالبطاقة أو عبر Swish أو نقداً.", halalQuestion: "هل الطعام حلال؟", halalAnswer: "نعم، الطعام في EuroFisk حلال.", parkingQuestion: "هل يوجد موقف للسيارات؟", parkingAnswer: "نعم، يوجد موقف مجاني للسيارات في المكان.", cateringQuestion: "هل تقبلون الطلبات الكبيرة وطلبات المناسبات؟", cateringAnswer: "نعم. اتصل بنا على {phone} أو اطلب من صفحة الطلب.", freshFishQuestion: "هل تبيعون السمك الطازج؟", freshFishAnswer: "نعم، نبيع أيضاً السمك الطازج غير المطبوخ في المكان.",
  homeMenuTitle: "سمك طازج ومأكولات بحرية وSeafood Boil في مالمو", homeFindEyebrow: "موقعنا", homeFindTitle: "مطعم سمك في Rosengård، مالمو", homeFindLead: "هنا تجد السمك المشوي على الفحم والمقلي وSeafood Boil والسمك الطازج غير المطبوخ. نحن في Adlerfelts väg 2 في Rosengård. استلم طلبك من هنا أو تناول طعامك في المكان.", allergyQuestion: "لديّ حساسية، ماذا أفعل؟", allergyAnswer: "اتصل بفرع Rosengård على {phone} قبل أن تطلب.", deliveryQuestion: "هل توصّلون الطعام إلى المنزل؟", deliveryAnswer: "نعم. اطلب من صفحة الطلب واختر Utkörning (التوصيل)، فنوصّل الطعام إلى منزلك.", whereQuestion: "أين أجدكم؟", whereAnswer: "في مكانين في مالمو. في Adlerfelts väg 2 (موقف سيارات Rosengård Centrum) نبيع الطعام المطبوخ والسمك الطازج غير المطبوخ. وفي Danska vägen 55 (موقف سيارات Abdos) نبيع السمك الطازج غير المطبوخ فقط.",
};

// Arabic keeps the start-page headings shared with its menu and find pages.
export const ROSENGARD_COPY: Record<Lang, RosengardCopy> = { sv, en, ar };

export function useRosengardCopy() {
  const { lang } = useLang();
  return ROSENGARD_COPY[lang];
}

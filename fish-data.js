/* صيد مصر — قاعدة بيانات الأسماك
   الأسماء المصرية زي ما بتتباع في السوق، ومعاها الاسم الإنجليزي والعلمي.
   الوسوم (hab / shape / color / marks / size) هي اللي أداة التعرف بتستخدمها
   لما مفيش مفتاح API، عشان كده كل سمكة متوصفة بالشكل اللي الناس بتشوفه.
   الأسعار من قائمة سوق العبور للجملة (11 ديسمبر 2026) وبتتغير كل يوم. */

const FISH_DATA = [
  {
    ar: 'بلطي', en: 'Nile tilapia', latin: 'Oreochromis niloticus',
    hab: ['nile', 'lake'], shape: 'deep', color: ['silver', 'striped-v'], marks: ['long-dorsal'], size: 'm',
    season: 'طوال السنة', price: '69–77 ج/كجم (متوسط وممتاز)',
    facts: ['أشهر سمكة في البيوت المصرية، وبتتقلي وبتتشوي على الفحم.', 'زعانفها الظهرية طويلة وممدودة لآخر الجسم.', 'فيها شوك كتير، وأحسن أكلها مقلي ومقرمش.']
  },
  {
    ar: 'بلطي أسواني', en: 'Blue tilapia', latin: 'Oreochromis aureus',
    hab: ['nile', 'lake'], shape: 'deep', color: ['silver'], marks: ['long-dorsal'], size: 'm',
    season: 'طوال السنة', price: '30–100 ج/كجم حسب الحجم',
    facts: ['بلطي بحيرة ناصر، بيتباع على مقاسات مختلفة وسعره أرخص من البلطي المزارع.', 'شكله قريب من البلطي العادي بس لونه أفتح وأكثر ميل للرمادي.']
  },
  {
    ar: 'قشر بياض', en: 'Nile perch', latin: 'Lates niloticus',
    hab: ['nile', 'lake'], shape: 'long', color: ['silver'], marks: ['spines'], size: 'l',
    season: 'طوال السنة (بحيرة ناصر)', price: '200–360 ج/كجم',
    facts: ['أكبر سمكة في النيل، وبتتطلع من بحيرة ناصر بأحجام ضخمة.', 'لحمه أبيض سميك وشوكه قليل، وده اللي بيخليه أحسن اختيار للفيليه.', 'من أغلى أسماك المياه العذبة في مصر.']
  },
  {
    ar: 'بياض بلدي', en: 'Bayad (Nile catfish)', latin: '',
    hab: ['nile'], shape: 'long', color: ['silver', 'dark'], marks: ['whiskers'], size: 'm',
    season: 'طوال السنة', price: '150–250 ج/كجم (البياض الأملس البلدي)',
    facts: ['من عيلة القراميط، ليه شوارب وجسم طويل أملس.', 'بيتعمل منه شوي وصواني، وطعمه أقوى من البلطي.']
  },
  {
    ar: 'قرموط', en: 'Nile catfish', latin: 'Clarias gariepinus',
    hab: ['nile', 'lake'], shape: 'long', color: ['dark'], marks: ['whiskers'], size: 'm',
    season: 'الصيف (بيزيد في المياه الدافية)', price: 'من أرخص أسماك النيل',
    facts: ['ليه شوارب طويلة وجسم غامق أملس من غير حراشف واضحة.', 'بيتعمل منه شوي على الفحم وطواجن، وبيتعامل معاه بالحرص لأن ليه أشواك عند الخياشيم.']
  },
  {
    ar: 'بوري', en: 'Grey mullet', latin: 'Mugil cephalus',
    hab: ['med', 'lake'], shape: 'long', color: ['silver'], marks: ['big-scales'], size: 'm',
    season: 'الخريف والشتاء', price: '100–200 ج/كجم (الوسط والكبير)',
    facts: ['نجم الفحم في مصر، ودهنه الطبيعي هو سر طعمه.', 'بيتعرف من حراشفه الكبيرة الواضحة وجسمه الأسطواني.', 'بيطلع في البحر المتوسط والبحيرات الشمالية والمصبات.']
  },
  {
    ar: 'قاروص', en: 'Sea bass', latin: 'Dicentrarchus labrax',
    hab: ['med'], shape: 'long', color: ['silver'], marks: ['spines'], size: 'm',
    season: 'الخريف والشتاء (قمة الموسم سبتمبر–نوفمبر)', price: '150–350 ج/كجم',
    facts: ['سمكة المطاعم الكبيرة، لحمها أبيض متماسك بيستحمل أي طريقة طبخ.', 'بتدخل المصبات والشواطئ الصخرية في الخريف.', 'بتتصاد بالسنارة والطعم الحي والجمبري.']
  },
  {
    ar: 'دنيس', en: 'Gilt-head sea bream', latin: 'Sparus aurata',
    hab: ['med'], shape: 'deep', color: ['silver'], marks: ['spines'], size: 'm',
    season: 'الخريف (وأحسن أوزان في أكتوبر–نوفمبر)', price: 'من الأسماك الغالية نسبيًا',
    facts: ['جسمه عالي ومفلطح من الجنب، وعنده خط فضي واضح بين العينين.', 'لحمه متماسك وطعمه نظيف، وبيتشوي كامل على الفحم.']
  },
  {
    ar: 'لوت', en: 'Meagre', latin: 'Argyrosomus regius',
    hab: ['med'], shape: 'long', color: ['silver'], marks: ['spines'], size: 'l',
    season: 'الصيف والخريف', price: 'من الأسماك الغالية',
    facts: ['من أكبر أسماك المتوسط اللي بتتصاد في مصر، وبيوصل لأوزان كبيرة.', 'لحمه أبيض وشوكه قليل، وبيتعمل منه ستيك وفيليه.']
  },
  {
    ar: 'بربوني', en: 'Red mullet', latin: 'Mullus surmuletus',
    hab: ['med'], shape: 'long', color: ['red'], marks: ['none'], size: 's',
    season: 'طوال السنة، وأحسن أوزان في الربيع', price: 'بيتباع بالمقاس (بربون أبو سلطان أكبر وأغلى)',
    facts: ['صغيرة ولونها أحمر، وأشهر حاجة فيها إنها تتقلي مقرمشة.', 'مش هي البوري؛ البوري رمادي وكبير، البربوني أحمر وصغير.']
  },
  {
    ar: 'سمك موسى', en: 'Sole', latin: 'Solea solea',
    hab: ['med'], shape: 'flat', color: ['dark'], marks: ['none'], size: 'm',
    season: 'الربيع والخريف', price: 'من الأسماك الغالية',
    facts: ['جسمه مفلطح زي الطبق وعينيه في ناحية واحدة، وبيعيش على القاع.', 'أقل الأسماك شوكًا، وده اللي بيخليه مناسب للعيال.']
  },
  {
    ar: 'مرجان', en: 'Red porgy', latin: 'Pagrus pagrus',
    hab: ['med', 'red'], shape: 'deep', color: ['red'], marks: ['spines'], size: 'm',
    season: 'طوال السنة', price: '30–60 ج/كجم (المجمد في قائمة العبور)',
    facts: ['لونه أحمر وردي وجسمه عالي، وبيتصاد في المتوسط والبحر الأحمر.', 'بيتشوي كامل وبيتعمل منه فيليه.']
  },
  {
    ar: 'شعور', en: 'Emperor', latin: 'Lethrinus nebulosus',
    hab: ['red'], shape: 'deep', color: ['silver', 'striped-h'], marks: ['spines'], size: 'm',
    season: 'طوال السنة، وموسم هجرته في الربيع', price: '100–300 ج/كجم',
    facts: ['من أسماك البحر الأحمر المحبوبة، لحمه أبيض حلو.', 'بيتشوي وبيتحط في الصينية، وبيتصاد بالسنارة على الشعاب.']
  },
  {
    ar: 'ناجل', en: 'Coral trout', latin: 'Plectropomus pessuliferus',
    hab: ['red'], shape: 'long', color: ['red', 'spot'], marks: ['spines'], size: 'm',
    season: 'طوال السنة', price: 'من الأسماك الغالية',
    facts: ['أحمر برتقاني وعليه نقط زرقا صغيرة، وده اللي بيفرقه عن الشريفة.', 'من عيلة الوقار، ولحمه من أفخر لحوم البحر الأحمر.']
  },
  {
    ar: 'وقار / هامور', en: 'Grouper', latin: 'Epinephelus coioides',
    hab: ['red'], shape: 'long', color: ['dark', 'spot'], marks: ['spines'], size: 'l',
    season: 'طوال السنة', price: '150–350 ج/كجم',
    facts: ['الوقار اسم لعيلة كاملة مش سمكة واحدة، والهامور والشريفة والناجل منها.', 'لحمه أبيض سميك وبيتفصل عن العظم بسهولة.']
  },
  {
    ar: 'شريفة', en: 'Lyretail grouper', latin: 'Variola louti',
    hab: ['red'], shape: 'long', color: ['red', 'spot'], marks: ['spines'], size: 'm',
    season: 'طوال السنة', price: 'من الأسماك الغالية',
    facts: ['حمرا منقطة من عيلة الوقار، وذيلها على شكل قمر.', 'سمكة عزومات وسعرها على قد مقامها.']
  },
  {
    ar: 'كنعد', en: 'Kingfish', latin: 'Scomberomorus commerson',
    hab: ['red'], shape: 'long', color: ['silver'], marks: ['long-dorsal'], size: 'l',
    season: 'الشتاء في البحر الأحمر', price: 'من الأسماك الغالية',
    facts: ['جسمه طويل فضي وأسنانه حادة، وسريع جدًا في الماء.', 'لحمه متماسك وبيتشوي وبيتعمل منه ستيك.']
  },
  {
    ar: 'بلاميطة', en: 'Atlantic bonito', latin: 'Sarda sarda',
    hab: ['med', 'red'], shape: 'long', color: ['silver', 'striped-h'], marks: ['none'], size: 'l',
    season: 'الصيف والخريف', price: 'متوسط السعر',
    facts: ['من عيلة التونة، وعليها خطوط غامقة على الظهر.', 'لحمها غامق وطعمه قوي، وبتتعمل مشوية أو في الصينية.']
  },
  {
    ar: 'تونة', en: 'Tuna', latin: 'Thunnus spp.',
    hab: ['red', 'med'], shape: 'long', color: ['dark'], marks: ['none'], size: 'l',
    season: 'الصيف (يوليو–أغسطس في المتوسط)', price: 'بيختلف حسب النوع والمقاس',
    facts: ['أكبر أسماك الصيد الرياضي في مصر، وبتتصاد في عرض البحر بالجر.', 'لحمها أحمر وغني بالزيت، وبيتعمل منها ستيك.']
  },
  {
    ar: 'مكرونة (سمك)', en: 'Lizardfish', latin: 'Saurida undosquamis',
    hab: ['red'], shape: 'long', color: ['silver', 'spot'], marks: ['none'], size: 'm',
    season: 'طوال السنة (السويس والبحر الأحمر)', price: '120–180 ج/كجم (السويسي)',
    facts: ['اسمها من شكلها الممدود، وبتبقى رخيصة ومتوفرة.', 'لحمها طري وبتتعمل مقلي أو في الصينية.']
  },
  {
    ar: 'سردين', en: 'Sardine', latin: 'Sardinella spp.',
    hab: ['med', 'red'], shape: 'long', color: ['silver'], marks: ['none'], size: 's',
    season: 'الصيف (يونيو–أغسطس)', price: 'من أرخص الأسماك البحرية',
    facts: ['صغيرة وفضية وبتتحرك في مجموعات كبيرة.', 'أحلى حاجة فيها إنها تتقلي، وهي طعم ممتاز لصيد الأسماك الكبيرة.']
  },
  {
    ar: 'ماكريل', en: 'Mackerel', latin: 'Scomber scombrus',
    hab: ['med'], shape: 'long', color: ['silver', 'striped-h'], marks: ['none'], size: 's',
    season: 'الشتاء والربيع', price: '150–250 ج/كجم (مجمد ومستورد)',
    facts: ['عليه خطوط متموجة على الظهر، وأغلب اللي في السوق مستورد مجمد.', 'بيتشوي وبيتعمل منه صينية بصل وتوابل.']
  },
  {
    ar: 'كابوريا', en: 'Blue crab', latin: 'Callinectes sapidus',
    hab: ['med', 'red'], shape: 'odd', color: ['dark'], marks: ['spines'], size: 'm',
    season: 'الصيف والخريف', price: '70–230 ج/كجم حسب المقاس',
    facts: ['مش سمكة: قشرة بعشرة أرجل وزوج أطراف أمامية على شكل مقص.', 'بتتعمل شوربة وطواجن، والدكر الكبير أغلى.']
  },
  {
    ar: 'جمبري', en: 'Shrimp', latin: 'Penaeus spp.',
    hab: ['med', 'red'], shape: 'odd', color: ['silver'], marks: ['none'], size: 's',
    season: 'الصيف والخريف', price: '200–1150 ج/كجم حسب المقاس',
    facts: ['بيتباع بالمقاس، والأرقام زي ٢٠/٣٠ معناها عدد الحبات في الكيلو.', 'الجمبري السويسي أشهر أنواعه، والجامبو أغلاها.']
  },
  {
    ar: 'سبيط', en: 'Cuttlefish', latin: 'Sepia officinalis',
    hab: ['med', 'red'], shape: 'odd', color: ['dark'], marks: ['none'], size: 'm',
    season: 'الصيف', price: '250–450 ج/كجم',
    facts: ['جسمه أعرض من الكاليماري، وفيه كيس حبر بيتعمل بيه الرز الأسود.', 'بيتصاد ليلًا بالسنارة والطعم الصناعي.']
  },
  {
    ar: 'كاليماري', en: 'Squid', latin: 'Loligo vulgaris',
    hab: ['med', 'red'], shape: 'odd', color: ['silver'], marks: ['none'], size: 's',
    season: 'الصيف والخريف', price: 'متوسط السعر',
    facts: ['جسمه أسطواني طويل بعشرة أذرع، ومختلف عن السبيط الأعراض.', 'بيتعمل مقلي حلقات أو محشي.']
  },
  {
    ar: 'أخطبوط', en: 'Octopus', latin: 'Octopus vulgaris',
    hab: ['med', 'red'], shape: 'odd', color: ['red'], marks: ['none'], size: 'm',
    season: 'الصيف', price: 'من الأغلى في الرخويات',
    facts: ['تمانية أذرع من غير قشرة، وبيتغير لونه بسرعة.', 'بيتعمل مشوي أو في طاجن، ومحتاج تسوية طويلة عشان يطرى.']
  },
  {
    ar: 'استاكوزا', en: 'Lobster', latin: '',
    hab: ['med', 'red'], shape: 'odd', color: ['red'], marks: ['spines'], size: 'm',
    season: 'الصيف', price: 'من الأغلى في السوق',
    facts: ['قشرة حمرا ومخالب كبيرة، وبتتصاد في الصخر والشعاب.', 'لحمة الذيل هي اللي بتتاكل، وبتتشوي بالزبدة.']
  }
];

/* خيارات الأسئلة اللي أداة التعرف بتسألها لما مفيش مفتاح API */
const FISH_QUESTIONS = [
  {
    id: 'hab', q: 'صطدتها فين؟',
    opts: [
      { v: 'nile', l: 'نهر أو ترعة' },
      { v: 'lake', l: 'بحيرة' },
      { v: 'med', l: 'البحر المتوسط' },
      { v: 'red', l: 'البحر الأحمر' },
      { v: 'any', l: 'مش متأكد' }
    ]
  },
  {
    id: 'shape', q: 'شكل الجسم إيه؟',
    opts: [
      { v: 'deep', l: 'عالي ومفلطح من الجنب' },
      { v: 'long', l: 'ممدود وانسيابي' },
      { v: 'flat', l: 'مفلطح زي الطبق' },
      { v: 'odd', l: 'مش شكل سمكة عادية' }
    ]
  },
  {
    id: 'color', q: 'اللون الأساسي؟',
    opts: [
      { v: 'silver', l: 'فضي أو رمادي' },
      { v: 'striped-v', l: 'مخطط رأسي' },
      { v: 'striped-h', l: 'خطوط أفقية أو نقط' },
      { v: 'red', l: 'أحمر أو وردي' },
      { v: 'dark', l: 'غامق أو بني' }
    ]
  },
  {
    id: 'marks', q: 'في علامة واضحة؟',
    opts: [
      { v: 'long-dorsal', l: 'زعنفة ظهرية طويلة' },
      { v: 'whiskers', l: 'شوارب' },
      { v: 'big-scales', l: 'حراشف كبيرة' },
      { v: 'spines', l: 'أشواك على الظهر' },
      { v: 'none', l: 'مفيش حاجة واضحة' }
    ]
  },
  {
    id: 'size', q: 'الحجم تقريبًا؟',
    opts: [
      { v: 's', l: 'أصغر من الكف' },
      { v: 'm', l: 'من الكف لشبرين' },
      { v: 'l', l: 'أكبر من كده' }
    ]
  }
];


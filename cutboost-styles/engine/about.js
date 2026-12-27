// What each style looks like, what it suits and how to write for it. One source for guide.html, references/styles.md and list.mjs.
(() => {
  'use strict';
  const A = globalThis.CB.about = {}, add = (id, o) => { A[id] = o; };
  add('line', {
    look: 'شخص خطّي بوشاح أحمر يمشي على خط واحد لا ينقطع. الكاميرا تمشي معه، وكل فكرة تُرسم فوق رأسه وهو يشير إليها ويقفز لها', lookEn: 'A stick figure with a red scarf walks along one unbroken line. The camera walks with them, and every idea is drawn above their head while they point at it and jump for it',
    use: 'القصص والشرح البسيط والنصائح', useEn: 'Stories, simple explainers, tips', tip: 'اكتب كأنك تحكي لصديق: جملة قصيرة لكل مشهد. المقارنة والمراحل أقوى ما فيه', tipEn: 'Write as if you were telling a friend: one short sentence a scene. Comparisons and steps are its best moments',
    fits: ['story', 'explain'], keys: {ground: ['الخلفية', 'background'], back: ['التلال والشمس', 'hills and sun'], ink: ['الحبر', 'ink'], accent: ['اللون البارز', 'accent'], paper: ['الأبيض داخل الرسم', 'light fill']}});
  add('beat', {
    look: 'كلمات بعرض الشاشة تضرب مع الإيقاع، والخلفية تنقلب لوناً كاملاً مع كل فكرة. لا شيء يقف أكثر من نبضتين', lookEn: 'Words as wide as the screen hit on the beat, and the whole background changes colour with every idea. Nothing sits still for more than two beats',
    use: 'الهوكات والعروض والإعلانات السريعة', useEn: 'Hooks, offers, fast ads', tip: 'كلمتان أو ثلاث لكل مشهد. اكتب سرعة الموسيقى (bpm) فتقع الضربات عليها', tipEn: 'Two or three words a scene. Give the tempo of your music (bpm) and the hits land on it',
    fits: ['sell', 'hook'], keys: {one: ['الداكن', 'dark'], two: ['اللون الأول', 'first colour'], three: ['الفاتح', 'light'], four: ['اللون الثاني', 'second colour'], hot: ['خط الشطب', 'strike line']}});
  add('paper', {
    look: 'طاولة عليها ورق ملوّن ممزق ولاصق. كل كلمة قصاصة، وكل صورة ملصق، وكل شيء يتحرك باليد 12 مرة في الثانية', lookEn: 'A table of torn coloured paper and tape. Every word is a clipping, every picture a sticker, and it all moves by hand twelve times a second',
    use: 'المنتجات والأزياء والمطاعم والمحتوى الشبابي', useEn: 'Products, fashion, food, young brands', tip: 'أعطه صورك الحقيقية، فهي تتحول إلى صور ملصوقة على الطاولة', tipEn: 'Give it your real photos: they become prints taped to the table',
    fits: ['sell', 'brand'], keys: {ground: ['الطاولة', 'table'], ink: ['الحبر والورق الأسود', 'ink and black paper'], white: ['الورق الأبيض', 'white paper'], yellow: ['الورق الأصفر', 'yellow paper'], pink: ['الورق الوردي', 'pink paper'], blue: ['الورق الأزرق', 'blue paper'], red: ['ورق الكلمة المهمة', 'the marked word']}});
  add('archive', {
    look: 'مكتب محقق تحت مصباح واحد: أوراق قديمة تُطبع حرفاً حرفاً، وصور بمشابك، وخيط أحمر بين الدبابيس، وختم يهبط، وكاميرا تقترب ببطء', lookEn: 'A detective’s desk under one lamp: old pages typed letter by letter, clipped photographs, red string between pins, a stamp that lands, and a camera that slowly leans in',
    use: 'الوثائقيات والقضايا والتاريخ والأسرار', useEn: 'Documentaries, cases, history, secrets', tip: 'الأرقام والتواريخ تظهر على عدّاد قديم، والمراحل تصير خريطة بدبابيس', tipEn: 'Figures and dates roll on an old counter, and steps become a pinned map',
    fits: ['story', 'explain'], keys: {desk: ['خشب المكتب', 'desk'], page: ['الورق', 'paper'], ink: ['الحبر', 'ink'], red: ['الخيط والختم', 'string and stamp'], photo: ['لون الصور', 'photo tone'], light: ['ضوء المصباح', 'lamp']}});
  add('ink', {
    look: 'فرشاة وماء وورقة قطنية واحدة. الخطوط تُعاد كتابتها 8 مرات في الثانية فتبقى حية، واللون يسيل من تحت الحبر', lookEn: 'A brush, water and one sheet of cotton paper. The lines are redrawn eight times a second so they stay alive, and colour runs out from under the ink',
    use: 'الخواطر والاقتباسات والقهوة والعطور والحرف', useEn: 'Reflections, quotes, coffee, perfume, crafts', tip: 'الاقتباس أجمل مشاهده. اترك الكلمات قليلة حتى يتنفس الورق', tipEn: 'The quote is its finest scene. Keep the words few so the paper can breathe',
    fits: ['story', 'calm'], keys: {ground: ['الورق', 'paper'], ink: ['الحبر', 'ink'], wash: ['الماء الأول', 'first wash'], wash2: ['الماء الثاني', 'second wash'], mark: ['لون الكلمة المهمة', 'the marked word']}});
  add('studio', {
    look: 'شاشة شبه فارغة ومضاءة كلها: قطعة واحدة تدور في الظلام، وخط ضوء ينقلك من مشهد إلى مشهد، وكلمات تصل بهدوء', lookEn: 'An almost empty screen, and all of it lit: one object turning in the dark, a line of light that carries you from scene to scene, and words that arrive quietly',
    use: 'التطبيقات والتقنية والإطلاقات والعلامات الراقية', useEn: 'Apps, tech, launches, premium brands', tip: 'لقطات تطبيقك تدور كأنها جهاز حقيقي. ضعها في مشهد «صورة»', tipEn: 'Screenshots of your app turn like a real device. Put them in a picture scene',
    fits: ['brand', 'calm'], keys: {ground: ['الخلفية', 'background'], ink: ['النص', 'text'], soft: ['النص الهادئ', 'quiet text'], a: ['بداية التدرج', 'gradient start'], b: ['نهاية التدرج', 'gradient end']}});
  add('grid', {
    look: 'بوستر سويسري يتحرك: ستة أعمدة، ولون واحد، وخط ضخم معلّق من بداية السطر، وكل حركة تبدأ وتقف على الشبكة', lookEn: 'A moving Swiss poster: six columns, one colour, enormous type hung from the reading edge, and every move starts and stops on the grid',
    use: 'الشركات والاستشارات والفعاليات والتقارير', useEn: 'Companies, consulting, events, reports', tip: 'الرقم الكبير والقائمة القصيرة يليقان به. لون واحد يكفي', tipEn: 'It loves one big number and a short list. One colour is enough',
    fits: ['brand', 'explain'], keys: {ground: ['الخلفية', 'background'], ink: ['النص', 'text'], a: ['اللون الواحد', 'the one colour'], b: ['خطوط الشبكة', 'grid lines'], on: ['النص فوق اللون', 'text on the colour']}});
  add('pixel', {
    look: 'الفيديو كله داخل جهاز ألعاب قديم: بطل يركض ويقفز مع كل فكرة، وعملات وقلوب وشريط تقدم، وكل شيء بكسلات حتى صورك', lookEn: 'The whole video is played inside an old console: a hero runs and jumps at every idea, with coins, hearts and a progress bar, and everything is pixels, even your photos',
    use: 'الألعاب والمسابقات والتحديات والتعليم', useEn: 'Games, contests, challenges, teaching', tip: 'اجعل الفيديو مرحلة: مراحل، ثم مكافأة بالأرقام، ثم زر البداية', tipEn: 'Make the video a level: steps, then a reward in numbers, then the start button',
    fits: ['hook', 'explain'], keys: {sky: ['أعلى السماء', 'top of the sky'], sky2: ['أسفل السماء', 'bottom of the sky'], dark: ['الداكن', 'dark'], light: ['الفاتح', 'light'], a: ['الأحمر', 'red'], b: ['الأزرق', 'blue'], c: ['لون الكلمة المهمة', 'the marked word'], d: ['الأخضر', 'green']}});
  add('iso', {
    look: 'عالم صغير من المكعبات يُرى من فوق: كل صورة قطعة سميكة تهبط بوزنها على قاعدة، والأبراج ترتفع مع الرقم، والأرض تنقلب بلاطة بلاطة', lookEn: 'A small world of blocks seen from above: every picture is a thick piece that lands with weight, towers rise with the number, and the floor flips over tile by tile',
    use: 'المتاجر والتوصيل والعقار والخدمات', useEn: 'Shops, delivery, property, services', tip: 'اختر أيقونة لكل مشهد، فالمجسمات هي البطل هنا', tipEn: 'Choose a picture for every scene: the solid objects are the heroes here',
    fits: ['sell', 'explain'], keys: {ground: ['الأرض', 'floor'], deep: ['الظل', 'shade'], ink: ['النص', 'text'], a: ['اللون البارز', 'accent'], m: ['اللون الثاني', 'second colour'], b: ['اللون الثالث', 'third colour'], plate: ['البطاقات', 'cards'], on: ['النص على البطاقات', 'text on cards']}});
  add('zellige', {
    look: 'جدار من نجوم ثمانية وإطار ذهبي يُرسم أمامك. الضوء يمشي على الزخرفة، والكلمات تنفتح من داخل نجمة، والمشهد التالي أيضاً', lookEn: 'A wall of eight-point stars and a gold frame drawn before your eyes. Light travels over the pattern, words open from inside a star, and so does the next scene',
    use: 'رمضان والأعياد والدعوات والضيافة والعطور', useEn: 'Ramadan, Eid, invitations, hospitality, perfume', tip: 'صورتك تظهر داخل قوس ذهبي. استخدم الهلال والفانوس والمسجد من الصور الجاهزة', tipEn: 'Your photo appears inside a golden arch. Use the moon, the lantern and the mosque from the built-in pictures',
    fits: ['calm', 'brand'], keys: {ground: ['لون الجدار', 'wall'], deep: ['العمق', 'depth'], gold: ['الذهب', 'gold'], light: ['النص', 'text'], a: ['لون الزخرفة', 'pattern colour']}});
  /** the nine scenes: how to say each one in a line, and in a plan */
  globalThis.CB.scenesAbout = [
    ['title', 'عنوان', 'Title', 'فكرتك تستحق *فيديو* / لا منشوراً فقط [bulb]', 'Your idea deserves *motion* / not just a post [bulb]', 'سطر عادي. ما بعد / سطر ثانٍ أصغر، وما بين [ ] صورة', 'A plain line. After / comes a smaller second line, and [ ] holds a picture'],
    ['words', 'كلمات متتابعة', 'Words', 'بلا تصوير | بلا *مونتاج* | بلا تعب', 'No camera | no *editing* | no stress', 'افصل بعلامة | فتظهر واحدة بعد الأخرى', 'Separate with | and they follow one another'],
    ['list', 'نقاط', 'List', 'كل ما تحتاجه: اكتب فكرتك [pen]، اختر الستايل [star]، استلم الفيديو [play]', 'All you need: write the idea [pen], pick a style [star], get the video [play]', 'عنوان ثم نقطتان ثم النقاط بفواصل، من 2 إلى 6', 'A heading, a colon, then 2 to 6 points with commas'],
    ['number', 'رقم', 'Number', '+10 ستايلات جاهزة [film]', '+10 styles, ready to go [film]', 'ابدأ السطر برقم فيعدّ من الصفر', 'Start the line with a number and it counts up'],
    ['compare', 'مقارنة', 'Compare', 'قبل: أسبوع مونتاج [clock] مقابل بعد: جملة واحدة [bolt]', 'Before: a week of editing [clock] vs After: one sentence [bolt]', 'اكتب «مقابل» بين الطرفين، والكلمة قبل النقطتين هي العنوان الصغير', 'Write vs between the two sides; the word before the colon is the small label'],
    ['steps', 'مراحل', 'Steps', 'الطريق: تطلب [chat] > تعاين [eye] > تنشر [check]', 'The way: ask [chat] > preview [eye] > post [check]', 'افصل المراحل بعلامة > ولا تزد على 5', 'Separate the steps with >, five at most'],
    ['picture', 'صورة', 'Picture', '[phone]', '[phone]', 'سطر فيه صورة فقط، من الصور الجاهزة أو ملفك مثل [photo.jpg]', 'A line with only a picture: a built-in one or your own file, like [photo.jpg]'],
    ['quote', 'اقتباس', 'Quote', '«الستايل أول شيء *يوقف* الإصبع» - CutBoost', '"Style is the first thing that stops a *thumb*" - CutBoost', 'ضع الجملة بين «» ثم شرطة ثم الاسم', 'Put the line in quotes, then a dash and the name'],
    ['end', 'ختام', 'Ending', 'ابدأ *اليوم* / cutboost.com/free [rocket]', 'Start *today* / cutboost.com/free [rocket]', 'آخر سطر هو الختام، وما بعد / يصير زراً', 'The last line is the ending, and what follows / becomes a button'],
  ];
})();

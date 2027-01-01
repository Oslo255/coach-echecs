/* French remains the source language. Bind translations to text and captions
   only. No account data, position or sentence is sent to a translation service. */
(function(host){
'use strict';
const languages={
 fr:['Français','fr-FR','Langue du texte et de la voix','Connecte-toi pour charger cette langue.'],
 en:['English','en-US','Text and voice language','Connect to the internet to load this language.'],
 zh:['简体中文','zh-CN','文字与语音语言','请联网下载此语言。'],
 hi:['हिन्दी','hi-IN','पाठ और आवाज़ की भाषा','भाषा डाउनलोड करने के लिए इंटरनेट से जुड़ें।'],
 es:['Español','es-ES','Idioma del texto y de la voz','Conéctate a Internet para descargar el idioma.'],
 ar:['العربية','ar-SA','لغة النص والصوت','اتصل بالإنترنت لتحميل اللغة.'],
 bn:['বাংলা','bn-IN','লেখা ও কণ্ঠের ভাষা','ভাষা ডাউনলোড করতে ইন্টারনেটে সংযোগ করুন।'],
 pt:['Português','pt-BR','Idioma do texto e da voz','Conecte-se à internet para baixar o idioma.'],
 id:['Bahasa Indonesia','id-ID','Bahasa teks dan suara','Hubungkan ke internet untuk memuat bahasa ini.'],
 ur:['اردو','ur-PK','تحریر اور آواز کی زبان','زبان ڈاؤن لوڈ کرنے کے لیے انٹرنیٹ سے جڑیں۔']
};
const valid=code=>Object.hasOwn(languages,code);
const direction=lang=>lang==='ar'||lang==='ur'?'rtl':'ltr';
const tag=lang=>languages[lang][1];
const normalize=s=>s.replace(/’/g,"'").replace(/‑/g,'-').replace(/\s+/gu,' ').trim();
const fold=s=>normalize(s).toLowerCase();
const word=/[\p{L}\p{M}\p{N}_]/u;
const symbols={C:'N',F:'B',T:'R',D:'Q',R:'K'};
const san=/\b([CFDTR])([a-h]?[1-8]?x?[a-h][1-8])([+#]?)(?![a-zA-Z0-9])/g;
function notation(s){
 return s.replace(san,(_,p,sq,end)=>symbols[p]+sq+end)
  .replace(/([a-h][18]=)([CFDT])\b/g,(_,sq,p)=>sq+symbols[p]);
}
const newLabels=`
Gratuit et Premium|Free and Premium|Gratis y Premium|Grátis e Premium|免费版与高级版|मुफ़्त और प्रीमियम|المجاني والمميز|Gratis dan Premium|বিনামূল্য ও প্রিমিয়াম|مفت اور پریمیم
Tous les outils sont gratuits pendant la bêta.|All tools are free during the beta.|Todas las herramientas son gratuitas durante la beta.|Todas as ferramentas são gratuitas durante o beta.|公测期间所有工具均免费。|बीटा में सभी सुविधाएँ मुफ़्त हैं।|جميع الأدوات مجانية في الفترة التجريبية.|Semua alat gratis selama beta.|বেটা চলাকালীন সব সুবিধা বিনামূল্যে।|بیٹا کے دوران تمام سہولیات مفت ہیں۔
Premium en préparation|Premium is in development|Premium en preparación|Premium em preparação|高级版筹备中|प्रीमियम की तैयारी जारी है|النسخة المميزة قيد الإعداد|Premium sedang disiapkan|প্রিমিয়াম প্রস্তুত হচ্ছে|پریمیم کی تیاری جاری ہے
par mois|per month|al mes|por mês|每月|प्रति माह|شهريًا|per bulan|প্রতি মাসে|ماہانہ
par an|per year|al año|por ano|每年|प्रति वर्ष|سنويًا|per tahun|প্রতি বছর|سالانہ
Tarifs envisagés. Aucun achat ni prélèvement.|Proposed prices. No purchases or charges.|Precios orientativos. Sin compras ni cobros.|Preços propostos. Sem compras nem cobranças.|拟定价格，暂不提供购买，不扣款。|प्रस्तावित कीमतें। खरीद और भुगतान बंद हैं।|أسعار مقترحة. لا شراء ولا خصم.|Usulan harga. Tidak ada pembelian atau tagihan.|প্রস্তাবিত মূল্য। কেনা বা টাকা কাটা হবে না।|مجوزہ قیمتیں۔ کوئی خرید یا کٹوتی نہیں۔
Essayer sans compte|Try without an account|Probar sin cuenta|Testar sem conta|免登录体验|बिना खाते आज़माएँ|جرّب دون حساب|Coba tanpa akun|অ্যাকাউন্ট ছাড়া চেষ্টা করুন|اکاؤنٹ کے بغیر آزمائیں
Premiers pas|First steps|Primeros pasos|Primeiros passos|初学入门|पहले कदम|الخطوات الأولى|Langkah awal|প্রথম ধাপ|پہلے قدم
Enfants|Kids|Niños|Crianças|儿童|बच्चे|الأطفال|Anak|শিশু|بچے
Séance express|Quick practice|Práctica rápida|Treino rápido|快速练习|त्वरित अभ्यास|تدريب سريع|Latihan cepat|দ্রুত অনুশীলন|فوری مشق
12 missions|12 missions|12 misiones|12 missões|12 个任务|12 मिशन|12 مهمة|12 misi|১২টি মিশন|۱۲ مشن
5 min|5 min|5 min|5 min|5 分钟|5 मिनट|5 دقائق|5 menit|৫ মিনিট|۵ منٹ
Défi du jour|Daily challenge|Reto del día|Desafio do dia|每日挑战|आज की चुनौती|تحدي اليوم|Tantangan harian|আজকের চ্যালেঞ্জ|آج کا چیلنج
Défier un ami|Challenge a friend|Retar a un amigo|Desafiar um amigo|挑战好友|दोस्त को चुनौती दें|تحدَّ صديقًا|Tantang teman|বন্ধুকে চ্যালেঞ্জ করুন|دوست کو چیلنج کریں
Autre défi|Another challenge|Otro reto|Outro desafio|换个挑战|अगली चुनौती|تحدٍّ آخر|Tantangan lain|আরেকটি চ্যালেঞ্জ|ایک اور چیلنج
Exercices réussis|Exercises solved|Ejercicios resueltos|Exercícios resolvidos|已完成的练习|हल किए गए अभ्यास|تمارين محلولة|Latihan selesai|সমাধান করা অনুশীলন|حل شدہ مشقیں
Parler au coach|Ask by voice|Hablar con el entrenador|Falar com o treinador|语音提问|कोच से बोलें|تحدّث مع المدرب|Bicara dengan pelatih|কোচকে বলুন|کوچ سے بات کریں
Je t’écoute…|Listening…|Te escucho…|Ouvindo…|正在听…|सुन रहा हूँ…|أستمع إليك…|Mendengarkan…|শুনছি…|سن رہا ہوں…
Le navigateur peut transmettre ta voix à son service de dictée. Activer le micro pour une question ?|Your browser may send your voice to its dictation service. Enable the microphone for one question?|El navegador puede enviar tu voz a su servicio de dictado. ¿Activar el micrófono para una pregunta?|O navegador pode enviar sua voz ao serviço de ditado. Ativar o microfone para uma pergunta?|浏览器可能会将你的语音发送至听写服务。是否开启麦克风提问一次？|ब्राउज़र आपकी आवाज़ अपनी डिक्टेशन सेवा को भेज सकता है। एक सवाल के लिए माइक चालू करें?|قد يرسل المتصفح صوتك إلى خدمة الإملاء. هل تفعّل الميكروفون لسؤال واحد؟|Peramban dapat mengirim suaramu ke layanan dikte. Aktifkan mikrofon untuk satu pertanyaan?|ব্রাউজার আপনার কণ্ঠ তার শ্রুতিলিখন পরিষেবায় পাঠাতে পারে। একটি প্রশ্নের জন্য মাইক চালু করবেন?|براؤزر آپ کی آواز اپنی ڈکٹیشن سروس کو بھیج سکتا ہے۔ ایک سوال کے لیے مائیک فعال کریں؟
Dictée indisponible. Utilise le clavier ou les boutons.|Voice input unavailable. Use the keyboard or buttons.|Dictado no disponible. Usa el teclado o los botones.|Ditado indisponível. Use o teclado ou os botões.|语音输入不可用，请用键盘或按钮。|आवाज़ से लिखना उपलब्ध नहीं है। कीबोर्ड या बटन इस्तेमाल करें।|الإملاء غير متاح. استخدم لوحة المفاتيح أو الأزرار.|Dikte tidak tersedia. Gunakan papan ketik atau tombol.|কণ্ঠ ইনপুট নেই। কীবোর্ড বা বোতাম ব্যবহার করুন।|ڈکٹیشن دستیاب نہیں۔ کی بورڈ یا بٹن استعمال کریں۔
Touche le pion e2, puis la case e4.|Tap the pawn on e2, then the e4 square.|Toca el peón de e2 y luego la casilla e4.|Toque no peão de e2 e depois na casa e4.|先点 e2 的兵，再点 e4 格。|पहले e2 के प्यादे को, फिर e4 खाने को छुएँ।|المس بيدق e2 ثم مربع e4.|Ketuk pion e2, lalu petak e4.|e2 এর প্যাদায় চাপ দিন, তারপর e4 ঘরে।|پہلے e2 کا پیادہ پھر e4 کا خانہ چھوئیں۔
Coup impossible. Essaie une case marquée.|Illegal move. Try a highlighted square.|Jugada ilegal. Prueba una casilla marcada.|Lance ilegal. Tente uma casa marcada.|此走法不合法。请试试标记的格子。|यह चाल मान्य नहीं है। चिह्नित खाना चुनें।|نقلة غير قانونية. جرّب مربعًا محددًا.|Langkah tidak sah. Coba petak yang ditandai.|চালটি বৈধ নয়। চিহ্নিত ঘর বেছে নিন।|یہ چال درست نہیں۔ نشان زدہ خانہ آزمائیں۔
Choisis d’abord une de tes pièces.|Select one of your pieces first.|Elige primero una de tus piezas.|Escolha uma das suas peças primeiro.|请先选择自己的棋子。|पहले अपना एक मोहरा चुनें।|اختر إحدى قطعك أولًا.|Pilih salah satu buahmu dahulu.|আগে নিজের একটি ঘুঁটি বাছুন।|پہلے اپنا ایک مہرہ چنیں۔
Ce coup est légal. Essaie de remplir la consigne.|That move is legal. Try to meet the goal.|La jugada es legal. Intenta cumplir el objetivo.|O lance é legal. Tente cumprir o objetivo.|这步棋合法，请试着完成任务。|चाल मान्य है। अब लक्ष्य पूरा करें।|النقلة قانونية. حاول تحقيق الهدف.|Langkah sah. Coba capai tujuannya.|চালটি বৈধ। এবার লক্ষ্য পূরণের চেষ্টা করুন।|یہ چال جائز ہے۔ ہدف حاصل کرنے کی کوشش کریں۔
Champion des douze missions !|All twelve missions complete!|¡Doce misiones completadas!|Doze missões concluídas!|全部 12 个任务完成！|सभी बारह मिशन पूरे हुए!|أنجزت كل المهام الاثنتي عشرة!|Semua 12 misi selesai!|বারোটি মিশন শেষ!|بارہ مشن مکمل ہو گئے!
★ Mission réussie !|★ Mission complete!|★ ¡Misión cumplida!|★ Missão cumprida!|★ 任务完成！|★ मिशन पूरा हुआ!|★ أنجزت المهمة!|★ Misi berhasil!|★ মিশন সফল!|★ مشن مکمل!
Défi réussi !|Challenge complete!|¡Reto superado!|Desafio concluído!|挑战成功！|चुनौती पूरी हुई!|نجحت في التحدي!|Tantangan berhasil!|চ্যালেঞ্জ সফল!|چیلنج مکمل!
Code de résultat|Result code|Código de resultado|Código de resultado|成绩码|परिणाम कोड|رمز النتيجة|Kode hasil|ফলাফলের কোড|نتیجے کا کوڈ
Copier le résultat|Copy result|Copiar resultado|Copiar resultado|复制成绩|परिणाम कॉपी करें|انسخ النتيجة|Salin hasil|ফলাফল কপি করুন|نتیجہ کاپی کریں
Copié !|Copied!|¡Copiado!|Copiado!|已复制！|कॉपी हो गया!|تم النسخ!|Disalin!|কপি হয়েছে!|کاپی ہو گیا!
Copie ce texte.|Copy this text.|Copia este texto.|Copie este texto.|请复制此文本。|यह पाठ कॉपी करें।|انسخ هذا النص.|Salin teks ini.|এই লেখা কপি করুন।|یہ متن کاپی کریں۔
Mon club|My club|Mi club|Meu clube|我的俱乐部|मेरा क्लब|ناديّ|Klub saya|আমার ক্লাব|میرا کلب
Suivi des élèves|Student progress|Progreso del alumnado|Progresso dos alunos|学员进度|विद्यार्थियों की प्रगति|تقدم الطلاب|Kemajuan siswa|শিক্ষার্থীর অগ্রগতি|طلبہ کی پیش رفت
Mes élèves|My students|Mis alumnos|Meus alunos|我的学员|मेरे विद्यार्थी|طلابي|Siswa saya|আমার শিক্ষার্থীরা|میرے طلبہ
Pseudo|Nickname|Apodo|Apelido|昵称|उपनाम|الاسم المستعار|Nama panggilan|ডাকনাম|عرف
Donner un exercice|Assign an exercise|Asignar un ejercicio|Atribuir um exercício|布置练习|अभ्यास दें|عيّن تمرينًا|Berikan latihan|অনুশীলন দিন|مشق دیں
Partager le défi|Share challenge|Compartir reto|Compartilhar desafio|分享挑战|चुनौती साझा करें|شارك التحدي|Bagikan tantangan|চ্যালেঞ্জ শেয়ার করুন|چیلنج شیئر کریں
Utilise des pseudonymes. Le suivi reste sur cet appareil.|Use nicknames. Progress stays on this device.|Usa apodos. El progreso se guarda en este dispositivo.|Use apelidos. O progresso fica neste dispositivo.|请用昵称。记录只保存在本设备。|उपनाम इस्तेमाल करें। प्रगति इसी डिवाइस पर रहेगी।|استخدم أسماء مستعارة. يبقى التقدم على هذا الجهاز.|Gunakan nama panggilan. Kemajuan tersimpan di perangkat ini.|ডাকনাম ব্যবহার করুন। অগ্রগতি এই ডিভাইসে থাকবে।|عرف استعمال کریں۔ پیش رفت اسی آلے پر رہے گی۔
Demande le code obtenu à la fin du défi. Sélectionne l’élève et colle le code.|Ask for the code at the end of the challenge. Select the student and paste the code.|Pide el código al terminar el reto. Selecciona al alumno y pega el código.|Peça o código ao final do desafio. Selecione o aluno e cole o código.|请索取挑战结束时的成绩码。选中学员，再粘贴成绩码。|चुनौती के अंत का कोड माँगें। विद्यार्थी चुनकर कोड पेस्ट करें।|اطلب رمز نهاية التحدي. اختر الطالب والصق الرمز.|Minta kode di akhir tantangan. Pilih siswa lalu tempel kodenya.|চ্যালেঞ্জের শেষে কোডটি নিন। শিক্ষার্থী বেছে কোডটি পেস্ট করুন।|چیلنج کے آخر میں کوڈ مانگیں۔ طالب علم چن کر کوڈ پیسٹ کریں۔
Retirer cet élève|Remove this student|Quitar alumno|Remover aluno|移除该学员|इस विद्यार्थी को हटाएँ|أزل الطالب|Hapus siswa ini|শিক্ষার্থীকে সরান|طالب علم کو ہٹائیں
Choisis un pseudo unique (60 élèves maximum).|Choose a unique nickname (up to 60 students).|Elige un apodo único (máximo 60 alumnos).|Escolha um apelido único (máximo de 60 alunos).|昵称不能重复（最多60名学员）。|अलग उपनाम चुनें (अधिकतम 60 विद्यार्थी)।|اختر اسمًا فريدًا (60 طالبًا كحد أقصى).|Pilih nama unik (maksimal 60 siswa).|আলাদা নাম বাছুন (সর্বোচ্চ ৬০ জন)।|الگ عرف چنیں (زیادہ سے زیادہ ۶۰ طلبہ)۔
Enregistré.|Saved.|Guardado.|Salvo.|已保存。|सहेजा गया।|تم الحفظ.|Tersimpan.|সংরক্ষিত।|محفوظ ہو گیا۔
Code invalide.|Invalid code.|Código inválido.|Código inválido.|代码无效。|अमान्य कोड।|الرمز غير صالح.|Kode tidak valid.|কোড ভুল।|کوڈ غلط ہے۔
Supprimer cet élève et son historique local ?|Remove this student and their local history?|¿Eliminar al alumno y su historial local?|Excluir o aluno e seu histórico local?|删除该学员和本机记录？|इस विद्यार्थी और उसके स्थानीय रिकॉर्ड को हटाएँ?|حذف الطالب وسجله المحلي؟|Hapus siswa dan riwayat lokalnya?|এই শিক্ষার্থী ও স্থানীয় ইতিহাস মুছবেন?|طالب علم اور اس کا مقامی ریکارڈ حذف کریں؟
Partenaires d’entraînement|Practice partners|Compañeros de entrenamiento|Parceiros de treino|陪练对手|अभ्यास साथी|شركاء التدريب|Mitra latihan|অনুশীলন সঙ্গী|مشق کے ساتھی
Le niveau proposé s’adapte à tes derniers résultats.|The suggested level follows your recent results.|El nivel sugerido se adapta a tus últimos resultados.|O nível sugerido se adapta aos seus resultados recentes.|推荐难度会根据近期成绩调整。|सुझाया गया स्तर हाल के नतीजों के अनुसार बदलता है।|يتكيف المستوى المقترح مع نتائجك الأخيرة.|Level mengikuti hasil terakhirmu.|সাম্প্রতিক ফলের ভিত্তিতে স্তর বদলায়।|حالیہ نتائج کے مطابق سطح بدلتی ہے۔
Les 50 dernières parties publiques terminées sont recherchées à chaque retour.|We check the last 50 completed public games each time you return.|Al volver se buscan las últimas 50 partidas públicas terminadas.|Ao voltar, buscamos as últimas 50 partidas públicas concluídas.|每次返回时检查最近 50 局已结束的公开对局。|हर बार लौटने पर पिछले 50 पूरे हुए सार्वजनिक खेल खोजे जाते हैं।|عند كل عودة نتحقق من آخر 50 مباراة عامة مكتملة.|Setiap kali kembali, 50 partai publik terakhir yang selesai diperiksa.|প্রতিবার ফিরে এলে শেষ ৫০টি সম্পন্ন প্রকাশ্য খেলা খোঁজা হয়।|ہر بار واپسی پر آخری ۵۰ مکمل عوامی بازیاں تلاش کی جاتی ہیں۔
Ton pseudo Lichess|Your Lichess username|Tu usuario de Lichess|Seu nome no Lichess|你的 Lichess 用户名|आपका Lichess नाम|اسمك على Lichess|Nama pengguna Lichess|আপনার Lichess নাম|آپ کا Lichess نام
Synchroniser|Sync|Sincronizar|Sincronizar|同步|सिंक करें|مزامنة|Sinkronkan|সিঙ্ক করুন|ہم آہنگ کریں
Importer un fichier PGN|Import a PGN file|Importar archivo PGN|Importar arquivo PGN|导入 PGN 文件|PGN फ़ाइल आयात करें|استيراد ملف PGN|Impor berkas PGN|PGN ফাইল আনুন|PGN فائل درآمد کریں
Désactiver la synchronisation|Turn off sync|Desactivar sincronización|Desativar sincronização|关闭同步|सिंक बंद करें|أوقف المزامنة|Nonaktifkan sinkronisasi|সিঙ্ক বন্ধ করুন|ہم آہنگی بند کریں
Les parties importées restent dans le profil.|Imported games stay in your profile.|Las partidas importadas se quedan en el perfil.|Os jogos importados ficam no perfil.|导入的对局会保留在个人资料中。|आयात किए खेल प्रोफ़ाइल में रहेंगे।|تبقى المباريات المستوردة في ملفك.|Partai impor tetap di profilmu.|আনা খেলাগুলো প্রোফাইলে থাকবে।|درآمد کردہ بازیاں پروفائل میں رہیں گی۔
Vérifie ton pseudo Lichess.|Check your Lichess username.|Comprueba tu usuario de Lichess.|Confira seu nome no Lichess.|请检查你的 Lichess 用户名。|अपना Lichess नाम जाँचें।|تحقق من اسمك على Lichess.|Periksa nama akun Lichess.|Lichess নাম দেখুন।|اپنا Lichess نام دیکھیں۔
Patiente une minute avant de réessayer.|Wait one minute and try again.|Espera un minuto y vuelve a intentarlo.|Aguarde um minuto e tente de novo.|请稍等一分钟后重试。|एक मिनट बाद दोबारा कोशिश करें।|انتظر دقيقة ثم حاول مجددًا.|Tunggu semenit lalu coba lagi.|এক মিনিট পরে চেষ্টা করুন।|ایک منٹ بعد دوبارہ کوشش کریں۔
Import terminé.|Import complete.|Importación completada.|Importação concluída.|导入完成。|आयात पूरा हुआ।|اكتمل الاستيراد.|Impor selesai.|আমদানি শেষ।|درآمد مکمل۔
Aucune partie standard valide pour ce pseudo.|No valid standard games for this username.|Ninguna partida estándar válida para este usuario.|Não há partidas padrão válidas para este nome.|此用户没有有效的标准对局。|इस नाम के लिए कोई मान्य सामान्य खेल नहीं है।|لا مباريات قياسية صالحة لهذا الاسم.|Tidak ada partai standar yang valid untuk nama ini.|এই নামে কোনো বৈধ সাধারণ খেলা নেই।|اس نام کی کوئی درست معیاری بازی نہیں ملی۔
Lichess indisponible. Vérifie ton pseudo ou importe un fichier PGN.|Cannot reach Lichess. Check your username or import a PGN file.|Lichess no disponible. Comprueba tu usuario o importa un archivo PGN.|Lichess indisponível. Confira o nome ou importe um arquivo PGN.|无法访问 Lichess。请检查用户名或导入 PGN 文件。|Lichess उपलब्ध नहीं। नाम जाँचें या PGN आयात करें।|خدمة Lichess غير متاحة. تحقق من الاسم أو استورد ملف PGN.|Lichess tidak tersedia. Periksa nama atau impor berkas PGN.|Lichess পাওয়া যাচ্ছে না। নাম দেখুন বা PGN ফাইল আনুন।|Lichess دستیاب نہیں۔ نام جانچیں یا PGN فائل درآمد کریں۔
Synchronisation désactivée.|Sync is off.|Sincronización desactivada.|Sincronização desativada.|同步已关闭。|सिंक बंद है।|المزامنة متوقفة.|Sinkronisasi nonaktif.|সিঙ্ক বন্ধ।|ہم آہنگی بند ہے۔
Les deux pseudos compteront dans tes statistiques. Continuer ?|Both usernames will count in your stats. Continue?|Ambos usuarios contarán en tus estadísticas. ¿Continuar?|Os dois nomes contarão nas estatísticas. Continuar?|两个用户名都会计入统计。继续吗？|दोनों नाम आँकड़ों में शामिल होंगे। जारी रखें?|سيُحسب الاسمان في إحصاءاتك. متابعة؟|Kedua nama masuk statistikmu. Lanjutkan?|দুটি নামই পরিসংখ্যানে থাকবে। এগোবেন?|دونوں نام اعداد و شمار میں شامل ہوں گے۔ جاری رکھیں؟
Recherche à chaque retour dans l’application.|Checks each time you return.|Se busca cada vez que vuelves.|Busca ao voltar ao aplicativo.|每次返回时检查。|हर बार वापस आने पर जाँच।|البحث عند كل عودة.|Diperiksa setiap kembali.|প্রতিবার ফিরে এলে খোঁজা হয়।|ہر واپسی پر تلاش۔
La lecture ne demande pas le microphone.|Playback does not use the microphone.|La lectura no usa el micrófono.|A leitura não usa o microfone.|朗读不使用麦克风。|सुनने के लिए माइक नहीं चाहिए।|القراءة لا تستخدم الميكروفون.|Pemutaran tidak memakai mikrofon.|শোনার জন্য মাইক লাগে না।|سننے کے لیے مائیک درکار نہیں۔
La dictée est facultative. Ton navigateur peut envoyer ta voix à son service de reconnaissance. Chess Coach ne conserve aucun enregistrement audio.|Dictation is optional. Your browser may send your voice to its speech recognition service. Chess Coach keeps no audio recordings.|El dictado es opcional. Tu navegador puede enviar tu voz al servicio de reconocimiento. Chess Coach no guarda grabaciones.|O ditado é opcional. O navegador pode enviar sua voz ao serviço de reconhecimento. Chess Coach não guarda gravações.|语音输入可选。浏览器可能把你的语音发送至识别服务。Chess Coach 不保存录音。|बोलना वैकल्पिक है। ब्राउज़र आपकी आवाज़ पहचान सेवा को भेज सकता है। Chess Coach रिकॉर्डिंग नहीं रखता।|الإملاء اختياري. قد يرسل متصفحك صوتك إلى خدمة التعرف. لا يحتفظ Chess Coach بتسجيلات.|Dikte bersifat opsional. Peramban dapat mengirim suara ke layanan pengenalan. Chess Coach tidak menyimpan rekaman.|শ্রুতিলিখন ঐচ্ছিক। ব্রাউজার আপনার কণ্ঠ শনাক্তকরণ সেবায় পাঠাতে পারে। Chess Coach রেকর্ডিং রাখে না।|ڈکٹیشن اختیاری ہے۔ براؤزر آواز کو شناخت کی سروس تک بھیج سکتا ہے۔ Chess Coach ریکارڈنگ نہیں رکھتا۔
Les étoiles et le suivi du club restent sur cet appareil. Les liens de défi et les codes de résultat ne contiennent aucun nom.|Stars and club records stay on this device. Challenge links and result codes contain no names.|Las estrellas y el registro del club se guardan en este dispositivo. Los enlaces y códigos no incluyen nombres.|As estrelas e o registro do clube ficam neste dispositivo. Links e códigos não contêm nomes.|星星和俱乐部记录保存在本机。挑战链接和成绩码不包含姓名。|सितारे और क्लब का रिकॉर्ड इसी डिवाइस पर रहते हैं। चुनौती के लिंक और कोड में नाम नहीं होते।|تبقى النجوم وسجلات النادي على هذا الجهاز. روابط التحديات ورموز النتائج لا تتضمن أسماء.|Bintang dan catatan klub tetap di perangkat ini. Tautan dan kode tidak berisi nama.|তারকা ও ক্লাবের হিসাব এই ডিভাইসে থাকে। লিংক ও কোডে নাম নেই।|ستارے اور کلب کا ریکارڈ اسی آلے پر رہتے ہیں۔ لنکس اور کوڈز میں نام نہیں ہیں۔
La synchronisation envoie ton pseudo à Lichess à chaque retour. Les parties publiques importées font partie du profil et de sa sauvegarde facultative.|Sync sends your username to Lichess when you return. Imported public games are part of your profile and its optional backup.|La sincronización envía tu usuario a Lichess al volver. Las partidas públicas importadas se incluyen en el perfil y su copia opcional.|A sincronização envia seu nome ao Lichess quando você volta. Os jogos públicos importados fazem parte do perfil e do backup opcional.|每次返回时，同步功能都会将用户名发送给 Lichess。导入的公开对局将包含在个人资料及可选备份中。|सिंक हर बार लौटने पर आपका नाम Lichess को भेजता है। आयात किए सार्वजनिक खेल प्रोफ़ाइल और वैकल्पिक बैकअप में रहते हैं।|ترسل المزامنة اسمك إلى Lichess عند العودة. تُحفظ المباريات العامة المستوردة في ملفك ونسخته الاحتياطية الاختيارية.|Sinkronisasi mengirim namamu ke Lichess saat kembali. Partai publik yang diimpor masuk profil dan cadangan opsional.|ফিরে এলে সিঙ্ক আপনার নাম Lichess-কে পাঠায়। আনা প্রকাশ্য খেলা প্রোফাইল ও ঐচ্ছিক ব্যাকআপে থাকে।|واپسی پر ہم آہنگی آپ کا نام Lichess کو بھیجتی ہے۔ درآمد شدہ عوامی بازیاں پروفائل اور اختیاری بیک اپ میں شامل ہیں۔
`.trim().split('\n').map(line=>line.split('|'));
function build(code,keys,pack){
 if(!valid(code)||!Array.isArray(keys)||!pack||pack.lang!==code||pack.values?.length!==keys.length||
    !pack.values.every(t=>typeof t==='string'&&t.trim()))throw Error('Catalogue invalide');
 const extraIndex=['fr','en','es','pt','zh','hi','ar','id','bn','ur'].indexOf(code);
 keys=keys.concat(newLabels.map(row=>row[0]));
 pack={...pack,values:pack.values.concat(newLabels.map(row=>row[extraIndex]))};
 const byKey=new Map(),index=new Map(),templates=[];
 for(let i=0;i<keys.length;i++){
  const src=normalize(keys[i]),key=src.toLowerCase(),val=pack.values[i];
  if(/(?:^| )@[a-z]+/.test(src)){templates.push([src,val]);continue;}
  byKey.set(src,val);
  if(!byKey.has(key))byKey.set(key,val);
  if(!key||key===val||!/\p{L}/u.test(key))continue;
  // A move, a user name, and a technical identifier are not sentence fragments.
  if(key.length<3&&!['à','en','de','du','le','la','un','au','et','ou'].includes(key))continue;
  const first=key[0];
  if(!index.has(first))index.set(first,[]);
  index.get(first).push([key,val]);
 }
 for(const rows of index.values())rows.sort((a,b)=>b[0].length-a[0].length);
 const memo=new Map();
 const term=s=>byKey.get(s)||byKey.get(fold(s))||s;
 const piece='pion|cavalier|fou|tour|dame|roi',side='blanc|blanche|noir|noire';
 const move=new RegExp('^(?:Le|La) ('+piece+') ('+side+') (?:quitte ([a-h][1-8]) pour aller en|avance en|prend (?:le|la) ('+piece+') en|prend en passant et arrive en) ([a-h][1-8])(?: et se transforme en ('+piece+'))?[.]?$','i');
 const pieceName=p=>term(p.toLowerCase());
 // Only the fields in this list can be interpolated. No executable expressions
 // are supplied by a catalogue. Every matching rule keeps the original SAN.
 const rules=[],square='[a-h][1-8]',moveCode='(?:[CFDTKQRNB]?[a-h]?[1-8]?x?'+square+'(?:=[DTFCQRBN])?|O-O(?:-O)?)[+#]?';
 const fields={p:piece,q:piece,x:square,y:square,z:square,u:moveCode,v:moveCode,
  s:'(?:les )?(?:Blancs|Noirs)',color:'blanc|noir',list:square+'(?:, '+square+'){0,6}(?: et '+square+')?',n:'[0-9]+',m:'[0-9]+'};
 for(const [src,value] of templates){
  const tokens=src.split(/(@[a-z]+)/g),args=[];
  let expr='';
  for(const token of tokens){
   if(token.startsWith('@')){
    const name=token.slice(1);
    if(!Object.hasOwn(fields,name))throw Error('Paramètre inconnu');
    expr+='('+fields[name]+')';args.push(name);
   }else expr+=token.replace(/[.*+?^\x24{}()|[\]\\]/g,'\\$&').replace(/\b[Ll]e $/,'(?:le|la) ').replace(/ton $/,'(?:ta|ton) ');
  }
  rules.push([new RegExp('^'+expr+'$','i'),args,value]);
 }
 const capitalize=s=>s[0].toLocaleUpperCase(tag(code))+s.slice(1);
 function interpolate(s){
  for(const [re,args,value] of rules){
   const match=re.exec(s);
   if(!match)continue;
   const substitutions={};
   for(let i=0;i<args.length;i++){
    const name=args[i],data=match[i+1];
    substitutions[name]=name==='p'||name==='q'||name==='color'?pieceName(data):
     name==='s'?term(/blanc/i.test(data)?'Blancs':'Noirs'):
     name==='list'?data.replace(' et ',' '+term('et')+' '):data;
   }
   const text=value.replace(/@([a-z]+)/g,(_,name)=>substitutions[name]);
   return /^[a-h][1-8]/.test(text)?text:capitalize(text);
  }
  return '';
 }
 function action(s){
  const found=s.match(move);
  if(!found)return '';
  const [,who,color,from,captured,to,promo]=found;
  const sideName=term(/^blanc/i.test(color)?'Blancs':'Noirs');
  const template=from?'move':captured?'take':s.includes('en passant')?'ep':'advance';
  const values={side:sideName,p:pieceName(who),from,to,other:captured&&pieceName(captured),prom:promo&&pieceName(promo)};
  return capitalize((pack.moves[template]+(promo?pack.moves.prom:'')+pack.moves.stop).replace(/\{(\w+)\}/g,(_,k)=>values[k]));
 }
 // Match whole sentences first, then the longest authored fragments around
 // interpolations. The original punctuation, move numbers and squares survive.
 function render(input){
  if(!input||typeof input!=='string'||input.length>8000||!/[A-Za-zÀ-ž]/.test(input))return input;
  if(memo.has(input))return memo.get(input);
  const s=normalize(input);
  const hello=s.match(/^Bonjour (.+) !$/);
  if(hello)return term('Bonjour')+' '+hello[1]+' !';
  if(s==='Chess Coach'||s==='Chess.com'||s==='Stockfish'||s==='Google')return input;
  if(s==='ton@email.fr')return term(s);
  if(!s||/^(?:https?:|www\.|\[Event |(?:[prnbqk1-8]+\/){7}|[\w.+-]+@\S+\.|[a-f0-9]{24,})/i.test(s))return input;
  if(s.startsWith('Voix intégrée · '))return term('Voix intégrée')+' · '+render(s.slice('Voix intégrée · '.length));
  if(/^Chess Coach [\d.]+ est prêt$/.test(s))return s.replace('est prêt',term('est prêt'));
  const lower=s.toLowerCase();
  let output=action(s)||byKey.get(s)||byKey.get(lower)||interpolate(s);
  if(!output&&s.includes('. ')&&!/^\d+\./.test(s)){
   const parts=s.split(/(?<=[.!?]) (?=[A-ZÉÀÂÇÎ])/);
   if(parts.length>1)return parts.map(render).join(code==='zh'?'':' ');
  }
  if(!output){
   let result='';
   for(let i=0;i<s.length;){
    const c=lower[i];
    if(s.startsWith('Chess Coach',i)){result+='Chess Coach';i+=11;continue;}
    let best;
    if(!i||!word.test(s[i-1])||!word.test(c)){
     const candidates=index.get(c);
     if(candidates)best=candidates.find(([key])=>lower.startsWith(key,i)&&
       (!word.test(key.at(-1))||!word.test(s[i+key.length]||'')));
    }
    if(!best){result+=s[i++];continue;}
    result+=best[1];i+=best[0].length;
   }
   output=result;
  }
  output=notation(output);
  if(direction(code)==='rtl')output=output.replace(/(?<![a-zA-Z0-9])(?:[KQRNB]?[a-h]?[1-8]?x?[a-h][1-8](?:=[QRNB])?[+#]?|O-O(?:-O)?[+#]?)(?![a-zA-Z0-9])/g,'\u2066$&\u2069');
  const text=input.match(/^\s*/)[0]+output+input.match(/\s*$/)[0];
  if(memo.size>4000)memo.clear();memo.set(input,text);
  return text;
 }
 function spoken(s){
  const a=pack.sound,pcs={R:'tour',N:'cavalier',K:'roi',Q:'dame',B:'fou'};
  const tail=end=>end==='#'?', '+term('Échec et mat'):end==='+'?', '+term('Échec'):'';
  return s.replace(/[\u2066-\u2069]/g,'').replace(/\b(?:https?:\/\/|www\.)\S+/gi,'')
   .replace(/\b(?:[O0]-[O0])(-[O0])?([+#])?/g,(_,q,m)=>term(q?'grand roque':'petit roque')+tail(m))
   .replace(/\b([KQNBR])([a-h]?[1-8]?)(x?)([a-h][1-8])([+#])?/g,(_,p,f,x,to,end)=>pieceName(pcs[p])+' '+f+' '+(x?a.capture+' ':'')+to+tail(end))
   .replace(/\b([a-h])x([a-h][1-8])/g,'$1 '+a.capture+' $2')
   .replace(/\b([a-h][18])=([QRNB])/g,(_,sq,p)=>sq+', '+term('promotion')+' '+pieceName(pcs[p]))
   .replace(/(?:^|(?<=[^a-zA-Z0-9]))([a-h])([1-8])([+#])?(?![a-zA-Z0-9])/g,(_,file,rank,end)=>' '+a.files[file.charCodeAt(0)-97]+' '+a.ranks[+rank-1]+tail(end)+' ')
   .replace(/[·•|→]/g,', ').replace(/\s+/g,' ').replace(/ +([.,!?。])/g,'$1').trim();
 }
 function question(s){
  let q=String(s).toLowerCase();
  for(const [intent,words] of pack.intents||[]){
   if(words.some(w=>q.includes(w)))return intent+' '+(q.match(/\b[a-h][1-8]\b/g)||[]).join(' ');
  }
  return s;
 }
 return {code,render,spoken,question,term};
}
const original={code:'fr',render:x=>x,question:x=>x,term:x=>x};
let active=original;
const api={languages,direction,tag,build,normalize,get lang(){return active.code;},get locale(){return tag(active.code);},
 t:s=>active.render(s),question:q=>active.question(q),spoken:s=>active.spoken?active.spoken(s):s};
if(typeof module==='object'&&module.exports){module.exports=api;return;}
host.CoachLang=api;
const d=host.document,key='coach_language_v1',ver='21.0.0',records=new WeakMap(),originalKeys=new Map();
const attrs=['title','aria-label','alt','placeholder','aria-description','aria-valuetext'];
const skip='script,style,noscript,code,pre,textarea,[translate="no"],[contenteditable],#inviteCode,#myNickname,#profileInitial,.person h3,.cc-language,#hDate';
const root=d.documentElement;
const pickers='[data-language-slot]';
let request=0,loading='',failure='',sourcePromise;
// A spoken prompt must start with the original notation, even if its caption
// has already been translated. A page may also have replaced the caption.
api.sourceText=function sourceText(node){
 if(node.nodeType===3){
  const saved=records.get(node)?.[''];
  return saved&&saved.last===node.data?saved.source:node.data;
 }
 return Array.from(node.childNodes,sourceText).join('');
};
function update(node,attr){
 const value=attr?node.getAttribute(attr):node.data;
 if(!value||!value.trim())return;
 let row=records.get(node);
 const current=row?.[attr],source=current&&value===current.last?current.source:value;
 const result=active.render(source);
 if(value===result&&!current)return;
 if(!row){row=Object.create(null);records.set(node,row);}
 row[attr]={source,last:result};
 if(value===result)return;
 if(attr)node.setAttribute(attr,result);
 else {
  const parent=node.parentElement;
  if(parent?.tagName==='OPTION'&&!parent.hasAttribute('value'))parent.value=parent.value;
  node.data=result;
 }
}
function scan(node){
 if(!node.isConnected)return;
 if(node.nodeType===3){if(!node.parentElement?.closest(skip))update(node,'');return;}
 if(node.nodeType!==1||node.closest(skip))return;
 for(const attr of attrs)if(node.hasAttribute(attr))update(node,attr);

 for(let child=node.firstChild;child;child=child.nextSibling)scan(child);
}
function picker(slot){
 let box=slot.querySelector('.cc-language');
 if(!box){
  box=d.createElement('label');box.className='cc-language';box.translate=false;
  const icon=d.createElementNS('http://www.w3.org/2000/svg','svg');
  icon.setAttribute('viewBox','0 0 24 24');icon.setAttribute('aria-hidden','true');
  const path=d.createElementNS(icon.namespaceURI,'path');
  path.setAttribute('d','M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM2 12h20M12 2c-5.5 5.2-5.5 14.8 0 20 5.5-5.2 5.5-14.8 0-20Z');
  icon.append(path);
  const label=d.createElement('span'),select=d.createElement('select'),note=d.createElement('small');
  note.setAttribute('role','status');
  for(const [code,[name,locale]] of Object.entries(languages)){
   const option=new Option(name,code);option.lang=locale;option.dir=direction(code);select.add(option);
  }
  select.addEventListener('change',()=>choose(select.value,true));
  box.append(icon,label,select,note);slot.append(box);
 }
 const code=loading||active.code,select=box.querySelector('select');
 box.querySelector('span').textContent=languages[active.code][2];
 select.value=code;select.setAttribute('aria-label',languages[active.code][2]);
 select.setAttribute('aria-busy',loading?'true':'false');select.dir=direction(code);
 box.querySelector('small').textContent=failure;
}
function controls(){
 for(const slot of d.querySelectorAll(pickers))picker(slot);
}
const observer=new MutationObserver(changes=>{
 const nodes=new Set();
 for(const m of changes){
  if(m.target.parentElement?.closest('.cc-language')||m.target.closest?.('.cc-language'))continue;
  if(m.type==='attributes'){if(!m.target.closest(skip))update(m.target,m.attributeName);continue;}
  if(m.type==='characterData'){nodes.add(m.target);continue;}
  for(const n of m.addedNodes)nodes.add(n);
 }
 for(const n of nodes){
  if(n.nodeType===1){
   if(n.matches(pickers))picker(n);
   n.querySelectorAll(pickers).forEach(picker);
  }
  if(active!==original)scan(n);
 }
});
function watch(){observer.observe(root,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:attrs});}
const load=async file=>{
 const r=await fetch('i18n/'+file+'.json?v='+ver,{mode:'same-origin',credentials:'omit'});
 if(!r.ok||r.redirected)throw Error('Pack');
 return r.json();
};
async function choose(code,save=false){
 if(!valid(code))return false;
 const serial=++request;
 loading=code;failure='';controls();
 try{
  let next=original;
  if(code!=='fr'){
   if(!originalKeys.has(code)){
    sourcePromise??=load('source').catch(e=>{sourcePromise=null;throw e;});
    const [keys,pack]=await Promise.all([sourcePromise,load(code)]);
    if(serial!==request)return false;
    originalKeys.set(code,build(code,keys,pack));
    if(originalKeys.size>2)originalKeys.delete(originalKeys.keys().next().value);
   }
   next=originalKeys.get(code);
  }
  if(serial!==request)return false;
  const changed=active!==next;
  if(changed)host.dispatchEvent(new Event('coachlanguagechanging'));
  observer.disconnect();active=next;loading='';
  root.lang=tag(code);root.dir=direction(code);
  if(save){
   try{localStorage.setItem(key,code);}catch{}
   const u=new URL(location.href);
   if(u.searchParams.has('lang')&&u.searchParams.get('lang')!==code){
    u.searchParams.set('lang',code);try{history.replaceState(history.state,'',u);}catch{}
   }
  }
  controls();
  if(changed){scan(d.body);if(d.querySelector('title'))scan(d.querySelector('title'));}
  watch();
  if(changed)host.dispatchEvent(new Event('coachlanguagechange'));
  return true;
 }catch{
  if(serial===request){loading='';failure=languages[code][3];controls();}
  return false;
 }finally{watch();}
}
api.choose=choose;
function init(){
 const param=new URL(location.href).searchParams.get('lang');
 let saved;try{saved=localStorage.getItem(key);}catch{}
 const device=String(navigator.language||'').split('-')[0].toLowerCase();
 const initial=valid(param)?param:valid(saved)?saved:valid(device)?device:'fr';
 watch();api.ready=choose(initial,valid(param));
}
if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',init,{once:true});else init();
})(globalThis);

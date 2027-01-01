(function () {
  'use strict';

  var ASSETS = __ASSETS_JSON__;
  var WA_NUMBER = '6283159696918';

  var STR = {
    id: {
      'tagline': 'Small Moments, Meaningful Memories.',
      'meta.title': 'Gutta Moments — Small Moments, Meaningful Memories.',
      'meta.desc': 'Greeting digital interaktif untuk ulang tahun, hari jadi, kelulusan, dan setiap momen yang layak dikenang. Dibuat dengan sungguh-sungguh di Indonesia.',
      'nav.label': 'Navigasi',
      'lang.label': 'Bahasa',
      'nav.moments': 'Momen',
      'nav.template': 'Template',
      'nav.packages': 'Paket',
      'nav.how': 'Cara Kerja',
      'nav.why': 'Kenapa Gutta',
      'nav.faq': 'FAQ',
      'nav.cta': 'Buat sekarang',
      'hero.eyebrow': '(Studio hadiah digital · Indonesia)',
      'hero.line1': 'Tidak semua hadiah',
      'hero.line2': 'bisa dipegang.',
      'hero.line3': 'Yang ini bisa dikenang.',
      'hero.body': 'Gutta Moments mengubah ucapan menjadi pengalaman interaktif: surat berlapis kertas, foto yang bisa digeser, lilin yang harus ditiup, dan suara yang membuat seseorang merasa hadir.',
      'hero.cta1': 'Jelajahi Momen',
      'hero.cta2': 'Lihat cara kerjanya',
      'hero.stat1': '7 momen kehidupan',
      'hero.stat2': 'Paket mulai Rp3.000',
      'hero.stat3': 'Dibuat personal, bukan template instan',
      'hero.cap2': 'hari yang manis',
      'hero.cap4': 'orang-orang terdekat',
      'hero.noteValue': 'buka · geser · tiup lilin',
      'ticker.1': 'Greeting interaktif',
      'ticker.2': 'Foto polaroid',
      'ticker.3': 'Voice note',
      'ticker.4': 'Musik pilihan',
      'ticker.5': 'Bayar QRIS',
      'ticker.6': 'Link pribadi',
      'packages.eyebrow': '(Harga · QRIS manual)',
      'packages.title': 'Pilih masa aktif',
      'packages.tag1': 'Paket 01',
      'packages.tag2': 'Paket 02',
      'packages.tag3': 'Paket 03',
      'packages.basicSub': 'Aktif 1 hari',
      'packages.standardSub': 'Aktif 3 hari',
      'packages.premiumSub': 'Aktif 7 hari',
      'packages.note': 'Template gratis tersedia. Untuk template berbayar, harga template ditambahkan ke paket saat checkout.',
      'packages.cta': 'Pesan via WhatsApp',
      'packages.psst': 'Psst! Masih ragu? Tanya admin dulu, kami bantu pilihkan template yang pas.',
      'packages.psstCta': 'Chat admin',
      'how.eyebrow': 'Cara kerjanya',
      'how.title': 'Empat langkah. Satu cerita yang tinggal.',
      'how.1t': 'Pilih momen',
      'how.1b': 'Mulai dari alasanmu: ulang tahun, hari jadi, kelulusan, atau hal kecil yang berarti.',
      'how.2t': 'Tulis & lengkapi',
      'how.2b': 'Masukkan nama, pesan, tanggal, foto, voice note, dan musik pilihanmu.',
      'how.3t': 'Bayar via QRIS',
      'how.3b': 'Pindai QRIS, kirim bukti lewat WhatsApp, lalu admin memeriksa pembayaranmu secara manual.',
      'how.4t': 'Bagikan link rahasia',
      'how.4b': 'Setelah disetujui, greeting aktif di link pribadi. Kirim ke orang spesialmu.',
      'how.cta': 'Mulai sekarang',
      'how.note1': 'Pembayaran QRIS · Verifikasi manual',
      'how.note2': 'Admin memeriksa bukti secara manual sebelum greeting diterbitkan.',
      'how.cap': 'dibuka dengan sengaja',
      'how.sticker': 'dibuat untuk satu orang',
      'how.ticket': 'Personal · Interaktif',
      'how.tag': 'untuk kamu',
      'intro.note': 'Bukan sekadar kartu. Ini cerita.',
      'intro.eyebrow': 'Tentang Gutta',
      'intro.title': 'Setiap momen punya cerita. Kami memberinya bentuk.',
      'intro.body': 'Kami percaya hadiah terbaik tidak selalu paling besar. Kadang ia hanya perlu datang tepat waktu, ditulis dengan sungguh-sungguh, dan disimpan lama. Gutta Moments adalah studio kecil yang membuat alasan untuk merayakan orang-orang terdekat.',
      'intro.quote': '“Sebuah ucapan bisa hilang dalam guliran chat. Sebuah cerita kecil yang dibuka dengan sengaja akan tinggal lebih lama.”',
      'intro.foot': 'Gutta Moments, untuk alasan-alasan kecil yang besar artinya.',
      'gallery.eyebrow': 'Galeri template',
      'gallery.title': 'Tempat template pilihan dipajang.',
      'gallery.body': 'Setiap template punya alur cerita dan gerakannya sendiri. Admin mengunggah template lewat dashboard, lalu template tampil di halaman momen situs.',
      'gallery.slot1t': 'Template ulang tahun',
      'gallery.slot1b': 'Slot untuk template momen Ulang Tahun.',
      'gallery.slot2t': 'Template momen lain',
      'gallery.slot2b': 'Slot untuk hari jadi, kelulusan, dan momen berikutnya.',
      'gallery.slot3t': 'Pratinjau template',
      'gallery.slot3b': 'Pratinjau template yang siap dibuka dan dibagikan.',
      'gallery.note': 'Galeri ini masih kosong. Template yang sudah diunggah admin dapat dilihat di halaman momen situs.',
      'gallery.cta': 'Tanya template yang tersedia',
      'moments.eyebrow': 'Momen yang tersedia',
      'moments.title': 'Untuk setiap babak yang layak dirayakan.',
      'moments.body': 'Tujuh momen hidup, masing-masing dengan bahasa visualnya sendiri.',
      'moments.available': 'Tersedia',
      'moments.soon': 'Segera hadir',
      'moments.cta': 'Lihat template',
      'm.birthday.name': 'Ulang Tahun',
      'm.birthday.tag': 'Hari yang layak dikenang.',
      'm.anniversary.name': 'Hari Jadi',
      'm.anniversary.tag': 'Untuk setiap tahun yang terlewati.',
      'm.graduation.name': 'Kelulusan',
      'm.graduation.tag': 'Untuk semua kerja keras yang berbuah.',
      'm.wedding.name': 'Pernikahan',
      'm.wedding.tag': 'Awal dari selamanya.',
      'm.friendship.name': 'Persahabatan',
      'm.friendship.tag': 'Untuk teman yang jadi rumah.',
      'm.appreciation.name': 'Ungkapan Terima Kasih',
      'm.appreciation.tag': 'Untuk jasa yang tak ingin dilupakan.',
      'm.special-moments.name': 'Momen Spesial',
      'm.special-moments.tag': 'Untuk alasan kecil yang besar artinya.',
      'why.eyebrow': 'Kenapa Gutta Moments',
      'why.title': 'Hadiah yang terasa dibuat untuk satu orang.',
      'why.1t': 'Personal sampai detail terkecil',
      'why.1b': 'Nama, tanggal, foto, dan suara masuk ke dalam cerita. Bukan sekadar ditempel di sampul.',
      'why.2t': 'Interaksi yang punya arti',
      'why.2b': 'Setiap gerakan membuka bagian cerita berikutnya: membuka ikatan, menggeser foto, meniup lilin, menemukan pesan rahasia.',
      'why.3t': 'Pembayaran yang jelas & aman',
      'why.3b': 'QRIS statis, verifikasi manual oleh admin, dan status pesanan yang bisa kamu pantau. Tidak ada pembayaran otomatis yang menyesatkan.',
      'why.4t': 'Link pribadi dengan masa aktif',
      'why.4b': 'Setiap greeting punya token acak dan masa aktif sesuai paket. Kedaluwarsa diperiksa di server, dan admin bisa memperpanjangnya.',
      'testi.eyebrow': 'Catatan yang masuk',
      'testi.title': 'Kata mereka yang sudah menerima.',
      'testi.emptyTitle': 'Belum ada ulasan pelanggan yang kami tampilkan.',
      'testi.emptyBody': 'Kami memilih tidak mengarang cerita. Ulasan asli akan muncul di sini setelah pelanggan pertama menerima greeting-nya. Sementara itu, ini catatan dari studio kami:',
      'testi.sign': '— Tim Gutta Moments',
      'faq.eyebrow': 'Pertanyaan umum',
      'faq.title': 'Hal yang sering ditanyakan.',
      'faq.help': 'Masih ada yang ingin ditanyakan? Admin kami siap membantu lewat WhatsApp.',
      'faq.contact': 'Hubungi admin',
      'faq.q1': 'Apa yang membuat Gutta Moments berbeda dari ucapan digital biasa?',
      'faq.a1': 'Setiap greeting adalah pengalaman interaktif dengan alur cerita sendiri. Penerima membuka, menggeser, dan menemukan bagian cerita satu per satu. Kamu mengisi nama, pesan, foto, dan suara; kami membungkusnya menjadi momen yang layak dibuka dengan sengaja.',
      'faq.q2': 'Bagaimana cara membayarnya?',
      'faq.a2': 'Setelah checkout, kamu akan melihat QRIS dan tombol WhatsApp berisi Order ID. Pindai QRIS, bayar sesuai total, lalu kirim bukti pembayaran ke admin melalui WhatsApp. Admin memeriksa bukti secara manual. Sistem tidak pernah menandai pembayaran sebagai lunas secara otomatis.',
      'faq.q3': 'Berapa lama greeting aktif?',
      'faq.a3': 'Masa aktif mengikuti paket yang kamu pilih: Basic 1 hari, Standard 3 hari, dan Premium 7 hari. Hitungan dimulai saat admin menerbitkan greeting setelah pembayaran disetujui. Link yang kedaluwarsa menampilkan halaman khusus dan tidak lagi membuka isi greeting.',
      'faq.q4': 'Apakah link bisa diperpanjang?',
      'faq.a4': 'Bisa. Hubungi admin melalui WhatsApp. Admin dapat memperpanjang masa aktif dari dashboard, termasuk untuk link yang sudah kedaluwarsa.',
      'faq.q5': 'Apakah data dan fotoku aman?',
      'faq.a5': 'Halaman pesanan memakai kunci acak, bukan hanya nomor pesanan. Greeting hanya bisa dibuka lewat token acak yang panjang. Data pembayaran dan pesanan tidak dapat dibaca publik. Foto dan audio pelanggan disimpan di Cloudinary, dan template berjalan di iframe yang terisolasi.',
      'faq.q6': 'Bahasa apa saja yang didukung?',
      'faq.a6': 'Seluruh situs, dashboard, dan template peluncuran mendukung Bahasa Indonesia dan Inggris. Gunakan tombol bahasa di kanan atas. Bahasa Indonesia adalah bahasa bawaan.',
      'final.script': 'Mulai dari satu momen.',
      'final.title': 'Ada seseorang yang sedang menunggu ceritamu.',
      'final.body': 'Mulai dari satu momen. Kami bantu ubah menjadi sesuatu yang ingin disimpan lama.',
      'final.cta': 'Mulai buat sekarang',
      'footer.about': 'Studio hadiah digital yang membuat alasan untuk merayakan orang-orang terdekat.',
      'footer.explore': 'Jelajahi',
      'footer.help': 'Bantuan',
      'footer.contact': 'Hubungi admin',
      'footer.payment': 'Pembayaran QRIS · Verifikasi manual',
      'footer.admin': 'Admin · 083159696918',
      'footer.rights': '© {year} Gutta Moments. Dibuat dengan sungguh-sungguh di Indonesia.',
      'wa.message': 'Halo Admin Gutta Moments, saya ingin membuat greeting digital. Bisa dibantu?'
    },
    en: {
      'tagline': 'Small Moments, Meaningful Memories.',
      'meta.title': 'Gutta Moments — Small Moments, Meaningful Memories.',
      'meta.desc': 'Interactive digital greeting experiences for birthdays, anniversaries, graduations, and every moment worth remembering. Made with care in Indonesia.',
      'nav.label': 'Navigation',
      'lang.label': 'Language',
      'nav.moments': 'Moments',
      'nav.template': 'Templates',
      'nav.packages': 'Packages',
      'nav.how': 'How it works',
      'nav.why': 'Why Gutta',
      'nav.faq': 'FAQ',
      'nav.cta': 'Create now',
      'hero.eyebrow': '(Digital greeting studio · Indonesia)',
      'hero.line1': 'Not every gift',
      'hero.line2': 'can be held.',
      'hero.line3': 'This one can be remembered.',
      'hero.body': 'Gutta Moments turns a greeting into an interactive experience: a layered paper letter, photos you can drag, candles you have to blow out, and a voice that makes someone feel present.',
      'hero.cta1': 'Explore Moments',
      'hero.cta2': 'See how it works',
      'hero.stat1': '7 life moments',
      'hero.stat2': 'Packages from Rp3.000',
      'hero.stat3': 'Personally made, not instantly generated',
      'hero.cap2': 'a sweet day',
      'hero.cap4': 'the closest people',
      'hero.noteValue': 'open · drag · blow the candle',
      'ticker.1': 'Interactive greeting',
      'ticker.2': 'Polaroid photos',
      'ticker.3': 'Voice note',
      'ticker.4': 'Chosen music',
      'ticker.5': 'QRIS payment',
      'ticker.6': 'Private link',
      'packages.eyebrow': '(Pricing · manual QRIS)',
      'packages.title': 'Choose how long it stays live',
      'packages.tag1': 'Package 01',
      'packages.tag2': 'Package 02',
      'packages.tag3': 'Package 03',
      'packages.basicSub': 'Active for 1 day',
      'packages.standardSub': 'Active for 3 days',
      'packages.premiumSub': 'Active for 7 days',
      'packages.note': 'Free templates are available. For paid templates, the template price is added to the package at checkout.',
      'packages.cta': 'Order via WhatsApp',
      'packages.psst': 'Psst! Still unsure? Ask the admin first. We will help you pick the right template.',
      'packages.psstCta': 'Chat the admin',
      'how.eyebrow': 'How it works',
      'how.title': 'Four steps. One story that stays.',
      'how.1t': 'Choose a moment',
      'how.1b': 'Start from your reason: a birthday, an anniversary, a graduation, or a small thing that matters.',
      'how.2t': 'Write & complete',
      'how.2b': 'Add names, a message, a date, photos, a voice note, and your chosen music.',
      'how.3t': 'Pay via QRIS',
      'how.3b': 'Scan the QRIS, send the proof on WhatsApp, and the admin checks your payment by hand.',
      'how.4t': 'Share the private link',
      'how.4b': 'Once approved, the greeting is live on a private link. Send it to your favourite person.',
      'how.cta': 'Start now',
      'how.note1': 'QRIS payment · Manual verification',
      'how.note2': 'An admin checks the proof by hand before a greeting is published.',
      'how.cap': 'opened on purpose',
      'how.sticker': 'made for one person',
      'how.ticket': 'Personal · Interactive',
      'how.tag': 'for you',
      'intro.note': 'Not just a card. This is a story.',
      'intro.eyebrow': 'About Gutta',
      'intro.title': 'Every moment has a story. We give it a form.',
      'intro.body': 'We believe the best gift is not always the biggest. Sometimes it only needs to arrive at the right time, be written with care, and be kept for a long while. Gutta Moments is a small studio that makes reasons to celebrate the people closest to us.',
      'intro.quote': '“A greeting can disappear in a scroll of chat. A small story opened on purpose stays longer.”',
      'intro.foot': 'Gutta Moments, for small reasons that mean a lot.',
      'gallery.eyebrow': 'Template gallery',
      'gallery.title': 'Where the chosen templates are shown.',
      'gallery.body': 'Every template has its own storyline and motion. The admin uploads templates from the dashboard, and they appear on the moment pages of the site.',
      'gallery.slot1t': 'Birthday template',
      'gallery.slot1b': 'A slot for a Birthday moment template.',
      'gallery.slot2t': 'Other moment templates',
      'gallery.slot2b': 'A slot for anniversaries, graduations, and the next moments.',
      'gallery.slot3t': 'Template preview',
      'gallery.slot3b': 'A preview of a template ready to open and share.',
      'gallery.note': 'This gallery is still empty. Templates uploaded by the admin can be seen on the moment pages of the site.',
      'gallery.cta': 'Ask which templates are ready',
      'moments.eyebrow': 'Available moments',
      'moments.title': 'For every chapter worth celebrating.',
      'moments.body': 'Seven life moments, each with its own visual language.',
      'moments.available': 'Available',
      'moments.soon': 'Coming soon',
      'moments.cta': 'See the template',
      'm.birthday.name': 'Birthday',
      'm.birthday.tag': 'A day worth remembering.',
      'm.anniversary.name': 'Anniversary',
      'm.anniversary.tag': 'For every year you chose each other.',
      'm.graduation.name': 'Graduation',
      'm.graduation.tag': 'For all the hard work that bloomed.',
      'm.wedding.name': 'Wedding',
      'm.wedding.tag': 'The beginning of always.',
      'm.friendship.name': 'Friendship',
      'm.friendship.tag': 'For the friend who became home.',
      'm.appreciation.name': 'Appreciation',
      'm.appreciation.tag': 'For kindness you never want to forget.',
      'm.special-moments.name': 'Special Moments',
      'm.special-moments.tag': 'For small reasons that mean a lot.',
      'why.eyebrow': 'Why Gutta Moments',
      'why.title': 'A gift that feels made for one person.',
      'why.1t': 'Personal down to the smallest detail',
      'why.1b': 'Names, dates, photos, and voice become part of the story. They are not just pasted on the cover.',
      'why.2t': 'Interaction with meaning',
      'why.2b': 'Each action opens the next part of the story: opening the wrap, dragging the photos, blowing out the candle, finding the hidden note.',
      'why.3t': 'Clear & safe payment',
      'why.3b': 'A static QRIS, manual verification by the admin, and an order status you can follow. No misleading automatic payment.',
      'why.4t': 'Private link with an active period',
      'why.4b': 'Every greeting has a random token and an active period that follows your package. Expiry is checked on the server, and the admin can extend it.',
      'testi.eyebrow': 'Notes that came in',
      'testi.title': 'Words from those who have received one.',
      'testi.emptyTitle': 'We do not show customer reviews yet.',
      'testi.emptyBody': 'We chose not to make up stories. Real reviews will appear here after the first customers receive their greetings. Until then, here is a note from our studio:',
      'testi.sign': '— The Gutta Moments team',
      'faq.eyebrow': 'Common questions',
      'faq.title': 'Things people often ask.',
      'faq.help': 'Still have a question? Our admin is happy to help on WhatsApp.',
      'faq.contact': 'Contact the admin',
      'faq.q1': 'What makes Gutta Moments different from an ordinary digital greeting?',
      'faq.a1': 'Every greeting is an interactive experience with its own storyline. The recipient opens, drags, and discovers each part of the story one at a time. You fill in names, messages, photos, and voice; we wrap it into a moment worth opening on purpose.',
      'faq.q2': 'How do I pay?',
      'faq.a2': 'After checkout, you will see a QRIS code and a WhatsApp button with your Order ID. Scan the QRIS, pay the exact total, then send your payment proof to the admin on WhatsApp. The admin checks the proof by hand. The system never marks a payment as paid automatically.',
      'faq.q3': 'How long does a greeting stay active?',
      'faq.a3': 'The active period follows your package: Basic 1 day, Standard 3 days, and Premium 7 days. It starts when the admin publishes the greeting after your payment is approved. An expired link shows a special page and no longer opens the greeting.',
      'faq.q4': 'Can the link be extended?',
      'faq.a4': 'Yes. Contact the admin on WhatsApp. The admin can extend the active period from the dashboard, including for links that have already expired.',
      'faq.q5': 'Are my data and photos safe?',
      'faq.a5': 'The order page uses a random key, not just an order number. A greeting only opens through a long random token. Payment and order data cannot be read by the public. Customer photos and audio are stored on Cloudinary, and templates run in an isolated frame.',
      'faq.q6': 'Which languages are supported?',
      'faq.a6': 'The whole site, the dashboard, and the templates support Indonesian and English. Use the language button at the top right. Indonesian is the default language.',
      'final.script': 'Start with one moment.',
      'final.title': 'Someone is waiting for your story.',
      'final.body': 'Start with one moment. We will help you turn it into something worth keeping.',
      'final.cta': 'Start creating now',
      'footer.about': 'A digital gift studio that makes reasons to celebrate the people closest to us.',
      'footer.explore': 'Explore',
      'footer.help': 'Help',
      'footer.contact': 'Contact the admin',
      'footer.payment': 'QRIS payment · Manual verification',
      'footer.admin': 'Admin · 083159696918',
      'footer.rights': '© {year} Gutta Moments. Made with care in Indonesia.',
      'wa.message': 'Hello Gutta Moments Admin, I would like to create a digital greeting. Could you help me?'
    }
  };

  var locale = 'id';
  try {
    var saved = localStorage.getItem('gm_locale');
    if (saved === 'en' || saved === 'id') locale = saved;
  } catch (e) {}

  var header = document.getElementById('siteHeader');

  // Inline page images from the embedded asset table.
  var assetEls = document.querySelectorAll('[data-asset]');
  for (var i = 0; i < assetEls.length; i++) {
    var key = assetEls[i].getAttribute('data-asset');
    if (ASSETS[key]) assetEls[i].src = ASSETS[key];
  }

  function t(k) {
    var v = STR[locale] && STR[locale][k];
    if (v == null) v = STR.id[k];
    return v == null ? k : v;
  }

  function waHref() {
    return 'https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(t('wa.message'));
  }

  function applyLocale(next, persist) {
    locale = next === 'en' ? 'en' : 'id';
    document.documentElement.lang = locale;
    document.title = t('meta.title');
    var md = document.querySelector('meta[name="description"]');
    if (md) md.setAttribute('content', t('meta.desc'));

    var nodes = document.querySelectorAll('[data-i18n]');
    for (var n = 0; n < nodes.length; n++) {
      var el = nodes[n];
      var text = t(el.getAttribute('data-i18n'));
      if (el.hasAttribute('data-year')) text = text.replace('{year}', String(new Date().getFullYear()));
      el.textContent = text;
    }

    var langButtons = document.querySelectorAll('[data-lang]');
    for (var b = 0; b < langButtons.length; b++) {
      langButtons[b].setAttribute('aria-pressed', langButtons[b].getAttribute('data-lang') === locale ? 'true' : 'false');
    }
    var groups = document.querySelectorAll('.lang');
    for (var g = 0; g < groups.length; g++) groups[g].setAttribute('aria-label', t('lang.label'));
    var nav = document.querySelector('nav.nav');
    if (nav) nav.setAttribute('aria-label', t('nav.label'));

    var links = document.querySelectorAll('[data-wa]');
    for (var a = 0; a < links.length; a++) links[a].setAttribute('href', waHref());

    if (persist) {
      try { localStorage.setItem('gm_locale', locale); } catch (e) {}
    }
  }

  var langButtons = document.querySelectorAll('[data-lang]');
  for (var lb = 0; lb < langButtons.length; lb++) {
    langButtons[lb].addEventListener('click', function () {
      applyLocale(this.getAttribute('data-lang'), true);
    });
  }

  // Reveal elements on scroll.
  var reduce = false;
  try { reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
  (function () {
    var items = document.querySelectorAll('.reveal');
    if (reduce || !('IntersectionObserver' in window)) {
      for (var r = 0; r < items.length; r++) items[r].classList.add('in');
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    for (var r2 = 0; r2 < items.length; r2++) io.observe(items[r2]);
  })();

  // Sticky header shadow.
  if (header) {
    var onScroll = function () { header.classList.toggle('scrolled', (window.scrollY || 0) > 8); };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  applyLocale(locale, false);
})();

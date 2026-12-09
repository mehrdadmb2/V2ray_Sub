(() => {
  'use strict';

  const modal = document.getElementById('guideModal');
  const titleEl = document.getElementById('guideTitle');
  const subtitleEl = document.getElementById('guideSubtitle');
  const bodyEl = document.getElementById('guideBody');
  const closeButton = document.getElementById('guideClose');
  const lightbox = document.getElementById('lightboxModal');
  const lightboxImage = document.getElementById('lightboxImage');
  const lightboxTitle = document.getElementById('lightboxTitle');
  const lightboxCaption = document.getElementById('lightboxCaption');
  if (!modal || !titleEl || !subtitleEl || !bodyEl) return;

  const ROOT = 'https://raw.githubusercontent.com/mehrdadmb2/V2ray_Sub/refs/heads/main/';
  const asset = path => `./${String(path).split('/').map(encodeURIComponent).join('/')}`;
  const remote = path => ROOT + String(path).split('/').map(encodeURIComponent).join('/');
  const esc = value => String(value ?? '').replace(/[&<>"']/g, ch => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' })[ch]);

  const guides = {
    v2rayng: {
      title: 'V2rayNG · راهنمای کامل اندروید', subtitle: 'Android · Subscription Group · شش تصویر واقعی از برنامه',
      art: 'Pic/guide-art/android-secure.webp', platform: 'ANDROID', format: 'URIهای VLESS / VMess / Trojan / Shadowsocks و خروجی Base64 متداول',
      note: 'نام دقیق گزینه‌ها ممکن است با نسخه برنامه فرق کند. اگر گروه Subscription قبلی داری، قبل از افزودن لینک جدید، آدرس آن را بررسی کن.',
      download: 'https://github.com/2dust/v2rayNG/releases',
      steps: [
        ['برنامه را باز کن', 'V2rayNG را اجرا کن و مطمئن شو نسخه را از مخزن رسمی گرفته‌ای.', 'Pic/Screenshot_2025-02-27-14-41-55-096_com.v2ray.ang-edit.jpg'],
        ['منوی Subscription را باز کن', 'از منوی برنامه وارد مدیریت گروه‌های Subscription شو.', 'Pic/Screenshot_2025-02-27-14-42-51-665_com.v2ray.ang-edit.jpg'],
        ['افزودن اشتراک جدید', 'گزینه افزودن Subscription را انتخاب کن؛ آن را با Import از فایل اشتباه نگیر.', 'Pic/Screenshot_2025-02-27-14-43-25-782_com.v2ray.ang-edit.jpg'],
        ['آدرس و نام را وارد کن', 'URL اشتراک اصلی Mix را Paste کن و یک نام قابل تشخیص برای گروه بگذار.', 'Pic/Screenshot_2025-02-27-14-44-08-341_com.v2ray.ang-edit.jpg'],
        ['ذخیره و Update', 'گروه را ذخیره کن و از منوی Subscription گزینه Update را اجرا کن.', 'Pic/Screenshot_2025-02-27-14-46-29-900_com.v2ray.ang-edit.jpg'],
        ['انتخاب سرور و اتصال', 'پس از دریافت لیست، یک Node انتخاب کن و اتصال VPN را فعال کن.', 'Pic/Screenshot_2025-02-27-14-46-54-915_com.v2ray.ang.jpg']
      ]
    },
    v2rayn: {
      title: 'v2rayN · راهنمای دسکتاپ', subtitle: 'Windows · Linux · macOS · Subscription Groups',
      art: 'Pic/guide-art/desktop-suite.webp', platform: 'DESKTOP', format: 'V2Ray share links / Base64 subscription؛ خروجی Mix این پروژه',
      note: 'در v2rayN به بخش Subscription Group برو. اگر برنامه گزینه متفاوتی نشان می‌دهد، از Wiki رسمی همان نسخه کمک بگیر؛ اسامی منوها بین نسخه‌ها تغییر می‌کند.',
      download: 'https://github.com/2dust/v2rayN/releases',
      steps: [
        ['v2rayN را اجرا کن', 'نسخه متناسب با سیستم‌عامل و معماری دستگاه را از GitHub Releases دریافت کن.'],
        ['Subscription Group را باز کن', 'از نوار منو وارد بخش مدیریت گروه‌های اشتراک شو.'],
        ['Add را انتخاب کن', 'یک گروه جدید بساز و برای آن نامی مانند V2ray_Sub Mix قرار بده.'],
        ['URL اشتراک را Paste کن', 'لینک Mix.txt را در فیلد URL وارد و تنظیمات را ذخیره کن.'],
        ['Update Subscription را اجرا کن', 'از منوی گروه، Update/Refresh را اجرا کن و تا پایان دریافت صبر کن.'],
        ['Node را فعال کن', 'سرور مناسب را انتخاب و آن را به‌عنوان Active تنظیم کن؛ سپس System Proxy یا TUN را آگاهانه فعال کن.']
      ]
    },
    hiddify: {
      title: 'Hiddify · راهنمای چندسکویی', subtitle: 'Android · iOS · Windows · macOS · Linux',
      art: 'Pic/guide-art/cross-platform.webp', platform: 'CROSS-PLATFORM', format: 'V2Ray plain links / Base64 و فرمت‌های متداول Clash / sing-box',
      note: 'در فهرست رسمی Hiddify فرمت‌های مختلف Subscription ذکر شده‌اند. اگر Feed از قالبی ناسازگار استفاده کند، خطای Import را از داخل همان پروفایل بررسی کن.',
      download: 'https://github.com/hiddify/hiddify-app/releases',
      steps: [
        ['Hiddify را نصب و اجرا کن', 'نسخه مخصوص Android، iOS یا Desktop را فقط از صفحه رسمی پروژه بگیر.'],
        ['افزودن پروفایل را انتخاب کن', 'از صفحه اصلی روی افزودن پروفایل یا آیکون + بزن.'],
        ['لینک اشتراک را وارد کن', 'URL اشتراک Mix را Paste کن؛ در صورت نمایش گزینه Clipboard، همان را انتخاب کن.'],
        ['Import / Update را تأیید کن', 'برای دریافت فهرست سرورها، پروفایل را ذخیره یا بروزرسانی کن.'],
        ['سرور را انتخاب کن', 'یک سرور را انتخاب و Connect را بزن؛ برای تعویض سرور از فهرست پروفایل استفاده کن.']
      ]
    },
    npv: {
      title: 'NPV Tunnel · راهنمای iOS', subtitle: 'iPhone / iPad · NPV Tunnel در iOS · NapsternetV در Android',
      art: 'Pic/guide-art/apple-devices.webp', platform: 'APPLE + ANDROID COUNTERPART', format: 'VLESS / VMess / Trojan / Shadowsocks و Subscriptionهای سازگار',
      note: 'تصاویر مرحله‌ای موجود در پروژه مربوط به NPV Tunnel هستند. روی Android نام محصول NapsternetV است و چیدمان آن ممکن است متفاوت باشد.',
      download: 'https://apps.apple.com/us/app/npv-tunnel/id1629465476',
      downloadLinks: [{label:'NPV Tunnel · App Store',url:'https://apps.apple.com/us/app/npv-tunnel/id1629465476'},{label:'NapsternetV · Google Play',url:'https://play.google.com/store/apps/details?id=com.napsternetlabs.napsternetv'}],
      steps: [
        ['وارد Config شو', 'برنامه را باز کن و از نوار پایین وارد بخش Config شو.', 'Pic/NPV tunnel/1.jpg'],
        ['دکمه + را بزن', 'برای ایجاد ورودی جدید، علامت + را انتخاب کن.', 'Pic/NPV tunnel/2.jpg'],
        ['Add Subscription', 'گزینه افزودن Subscription را انتخاب کن.', 'Pic/NPV tunnel/3.jpg'],
        ['نام و URL را وارد کن', 'نام دلخواه و لینک اشتراک را Paste کن و ذخیره کن.', 'Pic/NPV tunnel/4.jpg'],
        ['Refresh و انتخاب سرور', 'اشتراک را Refresh کن، Ping بگیر و یک سرور مناسب انتخاب کن.', 'Pic/NPV tunnel/5.jpg']
      ]
    },
    v2box: {
      title: 'V2Box · راهنمای Android و Apple', subtitle: 'Android · iPhone · iPad · macOS · Import / Profile',
      art: 'Pic/guide-art/profile-import.webp', platform: 'ANDROID / APPLE DEVICES', format: 'V2Ray/Xray Subscription Link و JSON V2ray؛ همچنین VLESS / VMess / Trojan / Reality',
      note: 'V2Box در Google Play و App Store برای دستگاه‌های موبایل عرضه شده است. صفحه Google Play از V2Ray/Xray Subscription Link و JSON V2ray نام می‌برد؛ رفتار هر Feed را با نسخه نصب‌شده آزمایش کن.',
      download: 'https://play.google.com/store/apps/details?id=dev.hexasoftware.v2box',
      downloadLinks: [{label:'Google Play',url:'https://play.google.com/store/apps/details?id=dev.hexasoftware.v2box'},{label:'App Store',url:'https://apps.apple.com/us/app/v2box-v2ray-client/id6446814690'}],
      steps: [
        ['V2Box را باز کن', 'نسخه Android یا iOS را از فروشگاه رسمی نصب و بخش Profile یا Subscription را باز کن.'],
        ['افزودن پروفایل را بزن', 'گزینه + یا افزودن Profile را انتخاب کن.'],
        ['نوع ورودی را انتخاب کن', 'در صورت وجود، Subscription / URL را انتخاب کن؛ برای یک URI منفرد از Import Link استفاده کن.'],
        ['لینک را Paste و ذخیره کن', 'URL سازگار را وارد کن و Profile را ذخیره کن.'],
        ['Sync و اتصال', 'پروفایل را بروزرسانی کن، یک سرور را انتخاب و اتصال را فعال کن.']
      ]
    },
    streisand: {
      title: 'Streisand · راهنمای iPhone و iPad', subtitle: 'iOS / iPadOS · Import Link / QR',
      art: 'Pic/guide-art/apple-devices.webp', platform: 'IOS / IPADOS', format: 'VLESS Reality / VMess / Trojan / Shadowsocks / Hysteria / WireGuard؛ روش ورود را با نسخه بررسی کن',
      note: 'Streisand در این پروژه به‌عنوان کلاینت iOS معرفی می‌شود. پشتیبانی از پروتکل لزوماً به معنی پشتیبانی از همه قالب‌های Subscription URL نیست؛ اگر URL کامل پذیرفته نشد، از خروجی URI یا QR سازگار استفاده کن.',
      download: 'https://apps.apple.com/us/app/streisand/id6450534064',
      steps: [
        ['Streisand را نصب کن', 'از App Store نصب و برنامه را باز کن.'],
        ['Import یا Add را انتخاب کن', 'در صفحه اصلی روی + یا گزینه واردکردن کانفیگ بزن.'],
        ['منبع ورودی را مشخص کن', 'در نسخه‌ای که در دسترس داری، Link / Clipboard / QR را انتخاب کن.'],
        ['لینک یا URI را وارد کن', 'لینک سازگار را Paste کن؛ اگر اشتراک تجمیعی شناخته نشد، یک URI منفرد یا QR را آزمایش کن.'],
        ['پروفایل را انتخاب و شروع کن', 'کانفیگ افزوده‌شده را انتخاب و اتصال را روشن کن.']
      ]
    },
    clashverge: {
      title: 'Clash Verge Rev · راهنمای دسکتاپ', subtitle: 'Windows · macOS · Linux · Mihomo Profiles',
      art: 'Pic/guide-art/network-lab.webp', platform: 'DESKTOP · CLASH / MIHOMO', format: 'Remote Profile با قالب Clash/Mihomo YAML؛ فایل Mix.txt به‌تنهایی YAML نیست',
      note: 'این پروژه در حال حاضر Mix.txt را به‌صورت لیست URI منتشر می‌کند. آن را مستقیماً به‌عنوان Clash YAML وارد نکن؛ برای Clash Verge Rev باید از Provider/Panel یک خروجی Clash-compatible بگیری.',
      download: 'https://github.com/clash-verge-rev/clash-verge-rev/releases',
      steps: [
        ['Clash Verge Rev را اجرا کن', 'نسخه مناسب سیستم‌عامل را از Release رسمی دریافت کن.'],
        ['به Profiles برو', 'بخش Profile را باز کن و Add / New Profile را انتخاب کن.'],
        ['Remote Profile را انتخاب کن', 'آدرس HTTPS پروفایل Clash/Mihomo با فرمت YAML را وارد کن.'],
        ['پروفایل را دریافت کن', 'Fetch / Update را بزن و مطمئن شو فایل به‌عنوان YAML معتبر شناخته شده است.'],
        ['Proxy Group را انتخاب کن', 'یک گروه یا Node را انتخاب کن و پس از بررسی تنظیمات، System Proxy یا TUN را فعال کن.']
      ]
    },
    flclash: {
      title: 'FlClash · راهنمای چندسکویی', subtitle: 'Android · Windows · macOS · Linux · Clash Profile',
      art: 'Pic/guide-art/profile-import.webp', platform: 'CROSS-PLATFORM · CLASH / MIHOMO', format: 'Subscription URL / Xray JSON / Share Link و پروفایل‌های Clash؛ Scheme اختصاصی clash://install-config',
      note: 'FlClash در راهنمای کاربری خود Subscription URL، Xray JSON، Share Link و پروفایل‌های Clash را پوشش می‌دهد. سازگاری Feed Mix را با نسخه نصب‌شده آزمایش کن؛ اگر Parser آن را نپذیرفت، از V2rayNG یا Hiddify استفاده کن.',
      download: 'https://github.com/concord-net/FlClash/releases',
      steps: [
        ['FlClash را نصب کن', 'نسخه متناسب با سیستم‌عامل را از مخزن رسمی دریافت کن.'],
        ['صفحه Profiles را باز کن', 'بخش پروفایل‌ها را باز و گزینه افزودن را انتخاب کن.'],
        ['URL پروفایل را وارد کن', 'Subscription URL، فایل Xray JSON یا Share Link سازگار را وارد کن؛ در صورت خطای parser از خروجی متناسب با نسخه استفاده کن.'],
        ['Import و Update را اجرا کن', 'پروفایل را ذخیره کن و دریافت اطلاعات را اجرا کن.'],
        ['Proxy Group را انتخاب کن', 'گروه یا Node مناسب را انتخاب و سپس اتصال را فعال کن.']
      ]
    }
  };

  let previousFocus = null;
  function showImageInLightbox(src, caption) {
    if (!lightbox || !lightboxImage) return;
    lightboxImage.src = src;
    lightboxImage.alt = caption || 'راهنمای تصویری';
    lightboxImage.dataset.fallback = '';
    lightboxImage.onerror = () => {
      const original = lightboxImage.dataset.originalPath;
      if (original && !lightboxImage.dataset.fallback) { lightboxImage.dataset.fallback = '1'; lightboxImage.src = remote(original); }
    };
    lightboxImage.dataset.originalPath = src.replace(/^\.\//, '').split('/').map(decodeURIComponent).join('/');
    if (lightboxTitle) lightboxTitle.textContent = 'نمایش تصویر راهنما';
    if (lightboxCaption) lightboxCaption.textContent = caption || '';
    lightbox.classList.add('open'); lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }
  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove('open'); lightbox.setAttribute('aria-hidden', 'true');
    if (!modal.classList.contains('open')) document.body.style.overflow = '';
  }
  function openGuide(key) {
    const data = guides[key];
    if (!data) return;
    previousFocus = document.activeElement;
    titleEl.textContent = data.title;
    subtitleEl.textContent = data.subtitle;
    const steps = data.steps.map((step, index) => {
      const image = step[2] ? `<img src="${esc(asset(step[2]))}" data-guide-image="${esc(step[2])}" alt="${esc(step[0])}" loading="lazy">` : '';
      return `<article class="guide-step ${image ? 'has-image' : 'text-only'}">${image}<div><small>STEP ${String(index + 1).padStart(2, '0')}</small><h4>${esc(step[0])}</h4><p>${esc(step[1])}</p></div></article>`;
    }).join('');
    const formatNote = `<div class="v6-guide-format-note"><b>فرمت قابل استفاده:</b> ${esc(data.format)}<br>${esc(data.note)}</div>`;
    bodyEl.innerHTML = `
      <div class="v6-guide-modal-hero"><img src="${esc(asset(data.art))}" alt="تصویر مفهومی ${esc(data.title)}" loading="lazy"><div><small>${esc(data.platform)} · GUIDE ART</small><p>این تصویر برای معرفی این گروه از کلاینت‌ها طراحی شده و اسکرین‌شات واقعی رابط برنامه نیست. مراحل زیر راهنمای متنی است؛ در بخش گالری، تصاویر واقعی موجود در پروژه مشخص شده‌اند.</p></div></div>
      <div class="v6-guide-steps">${steps}</div>
      ${formatNote}
      <div class="v6-guide-links">${(data.downloadLinks || [{label:'منبع رسمی دانلود',url:data.download}]).map(item => `<a href="${esc(item.url)}" target="_blank" rel="noopener noreferrer"><i class="fas fa-download"></i> ${esc(item.label)}</a>`).join('')}<a href="https://mehrdadmb2.github.io/V2ray_Sub/#subscriptions"><i class="fas fa-link"></i> بازگشت به لینک اشتراک Mix</a></div>`;
    bodyEl.querySelectorAll('img[data-guide-image]').forEach(img => {
      img.addEventListener('error', () => {
        if (img.dataset.fallback) return;
        img.dataset.fallback = '1'; img.src = remote(img.dataset.guideImage);
      }, { once: true });
      img.addEventListener('click', () => showImageInLightbox(img.src, img.alt));
    });
    const heroImg = bodyEl.querySelector('.v6-guide-modal-hero img');
    heroImg?.addEventListener('error', () => { if (!heroImg.dataset.fallback) { heroImg.dataset.fallback = '1'; heroImg.src = remote(data.art); } }, { once: true });
    modal.classList.add('open'); modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    closeButton?.focus({ preventScroll: true });
  }
  function closeGuide() {
    modal.classList.remove('open'); modal.setAttribute('aria-hidden', 'true');
    if (!lightbox?.classList.contains('open')) document.body.style.overflow = '';
    previousFocus?.focus?.({ preventScroll: true });
  }

  // Capture before the legacy V5 click handlers; this makes every client card use one consistent guide system.
  document.addEventListener('click', event => {
    const trigger = event.target.closest('[data-guide]');
    if (!trigger) return;
    const key = trigger.dataset.guide;
    if (!guides[key]) return;
    event.preventDefault(); event.stopPropagation(); event.stopImmediatePropagation();
    openGuide(key);
  }, true);

  closeButton?.addEventListener('click', closeGuide);
  modal.addEventListener('click', event => { if (event.target === modal) closeGuide(); });
  document.getElementById('lightboxClose')?.addEventListener('click', closeLightbox);
  lightbox?.addEventListener('click', event => { if (event.target === lightbox) closeLightbox(); });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    if (lightbox?.classList.contains('open')) closeLightbox();
    else if (modal.classList.contains('open')) closeGuide();
  });
})();

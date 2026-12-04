(() => {
  const ui = {
    id: {
      title: 'Cong Bao Bao Farm — 蔥寶寶體驗農場 | Panduan DIY',
      back: '← DIY di Yilan',
      toc: 'Daftar isi',
      eyebrow: 'Panduan wisata edukatif · Sanxing, Yilan',
      sub: 'Mengenal daun bawang Sanxing dan membuat pancake warna-warni sambil belajar Mandarin Taiwan.',
      note: 'Kegiatan utama: DIY pancake sekitar 50 menit · visual ilustrasi edukatif',
      index: 'DIY di Yilan',
      backIndex: '← Kembali ke indeks DIY',
      top: 'Kembali ke atas ↑',
      status: 'Bahasa: Indonesia'
    },
    'zh-Hant': {
      title: '蔥寶寶體驗農場｜DIY 指南',
      back: '← 宜蘭 DIY',
      toc: '目錄',
      eyebrow: '旅遊教育指南 · 宜蘭三星',
      sub: '認識三星蔥、製作彩色蔥油餅，同時學習台灣華語。',
      note: '主要活動：DIY 蔥油餅約 50 分鐘 · 教育插圖',
      index: '宜蘭 DIY',
      backIndex: '← 回到 DIY 索引',
      top: '回到頂端 ↑',
      status: '語言：中文'
    },
    en: {
      title: 'Cong Bao Bao Farm | DIY Guide',
      back: '← Yilan DIY',
      toc: 'Contents',
      eyebrow: 'Educational travel guide · Sanxing, Yilan',
      sub: 'Learn about Sanxing scallions, make a colorful scallion pancake, and practice Taiwanese Mandarin.',
      note: 'Main activity: about 50 minutes of scallion-pancake DIY · educational illustrations',
      index: 'Yilan DIY',
      backIndex: '← Back to DIY index',
      top: 'Back to top ↑',
      status: 'Language: English'
    }
  };

  const targetMap = {
    '.back': 'back',
    '.toc strong': 'toc',
    '.hero .eyebrow': 'eyebrow',
    '.hero .sub': 'sub',
    '.hero-note': 'note',
    '.crumb a': 'index',
    '.bottom-nav a:first-child': 'backIndex',
    '.bottom-nav a:last-child': 'top',
    '.language-status': 'status'
  };

  function setLanguage(language) {
    const copy = ui[language] || ui.id;
    document.documentElement.lang = language;
    document.body.dataset.language = language;
    document.title = copy.title;
    Object.entries(targetMap).forEach(([selector, key]) => {
      const node = document.querySelector(selector);
      if (node) node.textContent = copy[key];
    });
    document.querySelectorAll('[data-language]').forEach(button => {
      const active = button.dataset.language === language;
      button.setAttribute('aria-current', active ? 'true' : 'false');
      button.classList.toggle('active', active);
    });
    try { localStorage.setItem('cong-language', language); } catch (_) {}
  }

  document.querySelectorAll('[data-language]').forEach(button => {
    button.addEventListener('click', () => setLanguage(button.dataset.language));
  });
  let language = 'id';
  try { language = localStorage.getItem('cong-language') || 'id'; } catch (_) {}
  setLanguage(ui[language] ? language : 'id');

  const canSpeak = 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
  function mandarinText(element) {
    const clone = element.cloneNode(true);
    clone.querySelectorAll('.speak-button').forEach(button => button.remove());
    const text = clone.textContent.trim();
    const han = text.match(/[\u3400-\u9fff\u3000-\u303f]+/g);
    return (han ? han.join('') : text.split(/[—–-]/)[0].trim()).trim();
  }
  document.querySelectorAll('[lang="zh-Hant"]').forEach(element => {
    if (element.querySelector('.speak-button') || element.closest('.speak-button')) return;
    const spokenText = mandarinText(element);
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'speak-button';
    button.textContent = '🔊';
    button.title = 'Dengarkan Mandarin';
    button.setAttribute('aria-label', `Dengarkan ${spokenText}`);
    button.disabled = !canSpeak;
    button.addEventListener('click', () => {
      if (!canSpeak) return;
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(spokenText);
      utterance.lang = 'zh-TW';
      utterance.rate = 0.82;
      window.speechSynthesis.speak(utterance);
    });
    element.append(button);
  });
})();

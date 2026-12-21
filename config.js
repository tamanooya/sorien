/* Sorien 小作農 早鳥預購頁設定
 * 改價格：只改這裡的 tiers，index.html 價目表的數字要一起改（兩邊要一樣）。
 * endpoint：Apps Script 網頁應用程式網址（/exec 結尾）。
 * lineUrl：LINE 官方帳號加好友網址，開好之後填進來，頁面會自動出現「加 LINE 好友」按鈕。
 */
window.SORIEN = {
  endpoint: 'https://script.google.com/macros/s/AKfycbwGefr_qxbpu-11jSauc15wda-kvG91CAr33YTYVFz8AFVqGdDkp_zE9aq8idj5Ak64/exec',
  lineUrl: 'https://line.me/R/ti/p/@688lywnv',
  phone: '0979-629-375',
  phoneTel: '+886979629375',
  email: 'sorien.kosakunou@gmail.com',
  minCups: 6,
  // 杯數級距用 Gelato＋雪酪的總杯數算；由大到小排
  tiers: [
    { min: 100, gelato: 45, sorbet: 70 },
    { min: 50,  gelato: 48, sorbet: 72 },
    { min: 24,  gelato: 50, sorbet: 75 },
    { min: 18,  gelato: 52, sorbet: 76 },
    { min: 12,  gelato: 53, sorbet: 78 },
    { min: 6,   gelato: 55, sorbet: 80 }
  ],
  ship: { store: 129, home: 190 }
};

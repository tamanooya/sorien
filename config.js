/* Sorien 小作農 預購頁設定
 * 價格：預購一律成本價，estGelato 是 Gelato 每杯的預估（index.html 文案寫「約 NT$50」，兩邊一起改）。
 * endpoint：Apps Script 網頁應用程式網址（/exec 結尾）。
 * lineUrl：LINE 官方帳號加好友網址；lineId：LINE 預購按鈕用的基本 ID。
 */
window.SORIEN = {
  endpoint: 'https://script.google.com/macros/s/AKfycbwGefr_qxbpu-11jSauc15wda-kvG91CAr33YTYVFz8AFVqGdDkp_zE9aq8idj5Ak64/exec',
  lineUrl: 'https://line.me/R/ti/p/@688lywnv',
  lineId: '@688lywnv',
  phone: '0979-629-375',
  phoneTel: '+886979629375',
  email: 'sorien.kosakunou@gmail.com',
  estGelato: 50,   // 成本價預估，每杯
  minCups: 1       // Gelato＋雪酪合計至少幾杯
};
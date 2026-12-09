// Cart Runner — console tester (companion to cart-runner-poc.html)
// Paste into DevTools console on www.samsung.com/hk (or /hk_en) while LOGGED IN.
// Mirrors the POC flow: one multi add-to-cart POST, then one POST per voucher.
// 2026-12-09

// ===== CONFIG =====
const LANG = 'hk';                       // 'hk' (zh_HK) or 'hk_en' (en_HK)
const SKUS = ['SM-F9760ZKPTGY:1'];       // 'PRODUCT_CODE:QTY'
const VOUCHERS = ['SPAY2026'];           // codes to apply after cart add; [] to skip
// ===================

const voucherLang = LANG === 'hk_en' ? 'en_HK' : 'zh_HK';
const products = SKUS.map(s => {
  const [code, q] = s.split(':');
  return { productCode: code.trim(), qty: Math.max(1, parseInt(q, 10) || 1), services: [] };
});

const ATC_URL = `https://api.shop.samsung.com/tokocommercewebservices/v2/${LANG}/addToCart/multi/?fields=BASIC`;
const VOU_URL = `https://p1-sms-api-cdn.shop.samsung.com/tokocommercewebservices/v2/${LANG}/users/current/carts/current/vouchers?lang=${voucherLang}&curr=HKD`;

async function post(label, url, body) {
  const res = await fetch(url, {
    method: 'POST',
    credentials: 'include', // login cookies (JSESSIONID, jwt_token, ...)
    headers: { 'Content-Type': 'application/json', 'Accept': 'application/json, text/javascript, */*; q=0.01' },
    body: JSON.stringify(body)
  });
  const text = await res.text(); // never assume JSON — Samsung can answer XML on failure
  console.log(`${res.ok ? '✅' : '❌'} [${label}] HTTP ${res.status} (${res.headers.get('content-type') || '?'})`);
  console.log(text.slice(0, 500));
  return res;
}

console.log('Payload:', JSON.stringify(products));
const cart = await post('addToCart', ATC_URL, products);

if (cart.ok) {
  for (const v of VOUCHERS) {
    await post(`voucher ${v}`, VOU_URL, { voucherId: v, voucherPopup: false });
  }
} else {
  console.warn('Cart POST failed — vouchers skipped.');
}

console.log(`Done. Verify at: https://shop.samsung.com/${LANG}/cart`);

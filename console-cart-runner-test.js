// Cart Runner — console tester (companion to cart-runner-poc.html)
// Paste into DevTools console on www.samsung.com/hk (or /hk_en) while LOGGED IN.
// Mirrors the POC flow: one multi add-to-cart POST, then one POST per voucher.
// ES5-safe + async-IIFE wrapped: no template literals / emoji / top-level await,
// survives chat-app copy-paste and re-pastes cleanly in the same console.
// 2026-12-09

(async function() {
  // ===== CONFIG =====
  var LANG = 'hk';                          // 'hk' or 'hk_en'
  var SKUS = ['SM-F9760ZKPTGY:1'];          // 'PRODUCT_CODE:QTY'
  var VOUCHERS = ['SPAY2026', 'HOLIDAY26']; // applied one POST each, in order
  // ===================

  var voucherLang = (LANG === 'hk_en') ? 'en_HK' : 'zh_HK';
  var products = SKUS.map(function(s) {
    var p = s.split(':');
    return { productCode: p[0].trim(), qty: Math.max(1, parseInt(p[1], 10) || 1), services: [] };
  });
  var ATC_URL = 'https://api.shop.samsung.com/tokocommercewebservices/v2/' + LANG + '/addToCart/multi/?fields=BASIC';
  var VOU_URL = 'https://p1-sms-api-cdn.shop.samsung.com/tokocommercewebservices/v2/' + LANG + '/users/current/carts/current/vouchers?lang=' + voucherLang + '&curr=HKD';

  async function crPost(label, url, body) {
    var res = await fetch(url, {
      method: 'POST',
      credentials: 'include', // login cookies (JSESSIONID, jwt_token, ...)
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json, text/javascript, */*; q=0.01' },
      body: JSON.stringify(body)
    });
    var text = await res.text(); // never assume JSON — Samsung can answer XML on failure
    console.log((res.ok ? 'OK' : 'FAIL') + ' [' + label + '] HTTP ' + res.status + ' (' + (res.headers.get('content-type') || '?') + ')');
    console.log(text.slice(0, 500));
    return res;
  }

  console.log('Payload: ' + JSON.stringify(products));
  var cartRes = await crPost('addToCart', ATC_URL, products);
  if (cartRes.ok) {
    for (var i = 0; i < VOUCHERS.length; i++) {
      await crPost('voucher ' + VOUCHERS[i], VOU_URL, { voucherId: VOUCHERS[i], voucherPopup: false });
    }
  } else {
    console.warn('Cart POST failed - vouchers skipped.');
  }
  console.log('Done. Verify at: https://shop.samsung.com/' + LANG + '/cart');
})();

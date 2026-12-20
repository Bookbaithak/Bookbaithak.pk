const WA_NUMBER = "923390020375";   // apna WhatsApp number (92 se shuru, bina + ke)
const CART_KEY = "bookbaithak-cart";
const money = n => "Rs. " + n.toLocaleString("en-PK");
const esc = s => s.replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const $ = id => document.getElementById(id);

// ---- Price logic (settings prices.js mein hain) ----
function priceOf(key) {
  const o = PRICING.overrides[key] || {};
  const face = o.price ?? PRICING.basePrice;
  const disc = Math.min(100, Math.max(0, o.discount ?? PRICING.discountPercent));
  return {face, disc, final: Math.round(face * (1 - disc / 100))};
}
// Kitab ka unique naam (do "Dopamine Detox" ko alag rakhne ke liye author sath jorta hai)
function keyOf(card) {
  const t = card.querySelector("h3").textContent.trim();
  const a = card.querySelector(".info p span").textContent.trim();
  return t === "The Dopamine Detox" ? `${t} (${a})` : t;
}
const priceHTML = p => p.disc > 0
  ? `<s>${money(p.face)}</s>${money(p.final)}<span class="badge-off">-${p.disc}%</span>`
  : money(p.face);

// Har card par price dikhao
const items = document.querySelectorAll(".book-item");
items.forEach(el => el.querySelector(".price").innerHTML = priceHTML(priceOf(keyOf(el))));

// Offer section (discount ke mutabiq khud likha jata hai)
const D = PRICING.discountPercent;
if ($("offerTitle")) {
  if (D > 0) {
    $("offerTitle").textContent = `${PRICING.offerName}: ${D}% off all books`;
    $("offerSub").innerHTML = PRICING.offerCode
      ? `Use code <strong>${esc(PRICING.offerCode)}</strong> at checkout.`
      : "Discount cart mein khud lag jata hai.";
  } else {
    $("offers").classList.add("d-none");
    $("offersLink").parentElement.classList.add("d-none");
  }
}

// 1) Search + genre filter (sirf books.html par)
if (document.body.dataset.page === "books") {
  const search = $("search");
  let genre = "all";
  const chips = document.querySelectorAll("#filters button");
  const filter = () => {
    const q = search.value.trim().toLowerCase();
    let shown = 0;
    items.forEach(el => {
      const ok = (genre === "all" || el.dataset.cat === genre) && el.textContent.toLowerCase().includes(q);
      el.classList.toggle("d-none", !ok);
      if (ok) shown++;
    });
    $("empty").classList.toggle("d-none", shown > 0);
  };
  const setGenre = g => { genre = g; chips.forEach(b => b.classList.toggle("active", b.dataset.cat === g)); filter(); };
  search.addEventListener("input", filter);
  chips.forEach(b => b.addEventListener("click", () => setGenre(b.dataset.cat)));
  const p = new URLSearchParams(location.search);
  if (p.get("q")) search.value = p.get("q");
  setGenre(p.get("genre") || "all");
}

// 2) Authors slider
const track = $("track");
if (track) {
  const step = () => track.clientWidth * 0.6;
  $("next").onclick = () => track.scrollBy({left: step()});
  $("prev").onclick = () => track.scrollBy({left: -step()});
}

// 3) Cart  (sirf quantity save hoti hai, price hamesha taaza settings se aati hai)
let cart = {};   // { "Title": qty }
try {
  const saved = JSON.parse(localStorage.getItem(CART_KEY)) || {};
  for (const k in saved) { const q = typeof saved[k] === "object" ? saved[k].qty : saved[k]; if (q > 0) cart[k] = q; }
} catch (e) {}

function renderCart() {
  const names = Object.keys(cart);
  let total = 0, qty = 0, saved = 0;
  $("cartItems").innerHTML = names.length ? names.map(n => {
    const q = cart[n], p = priceOf(n);
    total += p.final * q; qty += q; saved += (p.face - p.final) * q;
    return `<div class="c-row">
      <div><div class="t">${esc(n)}</div><small>${p.disc > 0 ? `<s>${money(p.face)}</s> ` : ""}${money(p.final)} each</small></div>
      <div class="text-end">
        <div class="c-qty justify-content-end">
          <button data-dec="${esc(n)}" aria-label="Less">−</button><span>${q}</span><button data-inc="${esc(n)}" aria-label="More">+</button>
        </div>
        <small>${money(p.final * q)}</small>
      </div></div>`;
  }).join("") : '<p class="text-secondary pt-3">Your cart is empty. Add a book to get started.</p>';
  $("cartTotal").textContent = money(total);
  $("cartSave").textContent = saved > 0 ? `You save ${money(saved)}` : "";
  $("cartQty").textContent = qty + (qty === 1 ? " book" : " books");
  $("fabCount").textContent = qty;
  $("waOrder").disabled = !qty;
  try { localStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch (e) {}
}

document.addEventListener("click", e => {
  const add = e.target.closest("[data-add]");
  if (add) {
    const key = keyOf(add.closest(".book-item"));
    cart[key] = (cart[key] || 0) + 1;
    renderCart();
    add.textContent = "Added ✓";
    setTimeout(() => add.textContent = "Add to Cart", 900);
    return;
  }
  const inc = e.target.closest("[data-inc]"), dec = e.target.closest("[data-dec]");
  if (inc) { cart[inc.dataset.inc]++; renderCart(); }
  if (dec) { if (--cart[dec.dataset.dec] <= 0) delete cart[dec.dataset.dec]; renderCart(); }
});

$("clearCart").onclick = () => { cart = {}; renderCart(); };

$("waOrder").onclick = () => {
  let total = 0, saved = 0;
  const lines = Object.keys(cart).map((n, i) => {
    const q = cart[n], p = priceOf(n);
    total += p.final * q; saved += (p.face - p.final) * q;
    return `${i + 1}. ${n} x ${q} = ${money(p.final * q)}`;
  });
  const msg = "Assalam o Alaikum, Mujhy yeh eBook Buy Krni he :\n\n" + lines.join("\n") +
    "\n\nTotal: " + money(total) + (saved > 0 ? `\n( ${money(saved)} Discount)` : "");
  openWhatsApp(msg);
};

// WhatsApp ko pehle app mein kholne ki koshish, na khule to wa.me
function openWhatsApp(msg) {
  const text = encodeURIComponent(msg);
  const web = `https://wa.me/${WA_NUMBER}?text=${text}`;
  const ua = navigator.userAgent;
  if (/Android/i.test(ua)) {
    // Android: seedha app kholta hai, app na ho to wa.me par chala jata hai
    location.href = `intent://send/?phone=${WA_NUMBER}&text=${text}#Intent;scheme=whatsapp;S.browser_fallback_url=${encodeURIComponent(web)};end`;
  } else if (/iPhone|iPad|iPod/i.test(ua)) {
    location.href = `whatsapp://send?phone=${WA_NUMBER}&text=${text}`;
    setTimeout(() => { if (!document.hidden) location.href = web; }, 2500);
  } else {
    window.open(web, "_blank");   // computer par WhatsApp Web / Desktop
  }
}

// Instagram / Facebook / TikTok ke andar khuli website par hidayat
if (/Instagram|FBAN|FBAV|TikTok|musical_ly|Snapchat/i.test(navigator.userAgent)) {
  const note = document.createElement("p");
  note.className = "small text-secondary mt-2 mb-0";
  note.textContent = "WhatsApp na khule to upar ke teen dots (⋮) se 'Open in browser' chunein, phir dobara try karein.";
  $("waOrder").after(note);
}

renderCart();

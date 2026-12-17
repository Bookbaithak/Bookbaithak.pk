/* ==========================================================
   PRICE & DISCOUNT SETTINGS  (sirf yahin se sab kuch badlein)
   ========================================================== */
const PRICING = {

  // 1) Sab kitabon ki asal (face) price
  basePrice: 250,

  // 2) Sab kitabon par discount (percent mein). Discount nahi dena to 0 likhein
  discountPercent: 20,
  

  // 3) Offer section ka text
  offerName: "Winter Sale",   // offer ka naam
  offerCode: "",              // coupon code (khali "" ho to code wali line nahi dikhegi)

  // 4) Kisi khaas kitab ki alag price ya discount
  //    Kitab ka naam bilkul waisa likhein jaisa website par hai.
  //    price    -> us kitab ki asal price
  //    discount -> us kitab ka alag discount (0 likhein to us par discount nahi lagega)
  //    Dono mein se sirf ek bhi likh sakte hain.
  overrides: {
    // "Atomic Habits":      { price: 300 },
    // "48 Laws of Power":   { price: 400, discount: 20 },
    // "Rich Dad Poor Dad":  { discount: 0 },
    // "The Dopamine Detox (Nick Trenton)": { price: 250 },
  }
};

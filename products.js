/*
 * Scents by Racheal — product catalogue
 * -------------------------------------
 * To add a new perfume: copy one object below, give it a unique `id`,
 * fill in the fields, and drop two photos in /images/ named
 * `[id]-bottle.jpg` and `[id]-box.jpg`. That's it.
 *
 * Fields used by the site:
 *   id          unique slug, also the image prefix and URL (#/perfume/<id>)
 *   name        display name
 *   brand       brand / house (small grey line)
 *   gender      "him" | "her" | "unisex"   (used by filters + quiz)
 *   genderLabel small uppercase label on cards
 *   smell       "fresh" | "sweet" | "bold"  (used by filters + quiz)
 *   ages        array of "young" | "mid" | "mature"  (quiz only)
 *   badge       small pill badge on the card photo
 *   mood        short mood phrase (grey tag)
 *   bestFor     short "best for" phrase (grey tag)
 *   type        e.g. "Eau de Parfum"
 *   size        e.g. "100ml"
 *   price       number, Ghana cedis (GHS)
 *   family      scent family
 *   tagline     one short line under the name
 *   keyNotes    3 key notes shown on the card ("A · B · C")
 *   searchNotes extra words the search box matches on (not shown)
 *   description full paragraph on the product page
 *   why         one line the quiz uses to explain the match
 *   points      bullet points for "About this scent"
 *   details     extra rows merged into the Details table
 */

const PRODUCTS = [
  {
    id: "khair", name: "Khair Fusion", brand: "Paris Corner",
    gender: "unisex", genderLabel: "Unisex", smell: "sweet", ages: ["young", "mid"],
    badge: "Gift favourite", mood: "Sweet and fruity", bestFor: "Everyday",
    type: "Eau de Parfum", size: "100ml", price: 700, family: "Fruity floral",
    tagline: "Juicy, sweet and impossible to forget.",
    keyNotes: "Lychee · Vanilla · Sandalwood",
    searchNotes: "lychee blackcurrant apple jasmine rose violet vanilla sandalwood brown sugar fruity floral sweet gift",
    description: "A bright, juicy fruit opening that softens into flowers and finishes warm and creamy. Easy to love and easy to wear every day.",
    why: "It opens juicy and sweet, then turns soft and creamy. People notice it in a good way, and it suits anyone.",
    points: ["Unisex, suits both men and women", "Opens with juicy lychee, blackcurrant and red apple", "Heart of jasmine, rose and violet", "Dries down to warm vanilla, sandalwood and brown sugar", "Great for daytime, work and gifting"],
    details: { "Best for": "Day, everyday wear" }
  },
  {
    id: "perseus", name: "Perseus", brand: "Inspired by Parfums de Marly",
    gender: "him", genderLabel: "For him", smell: "fresh", ages: ["young", "mid"],
    badge: "Office fresh", mood: "Fresh and citrusy", bestFor: "Day and office",
    type: "Eau de Parfum", size: "100ml", price: 550, family: "Fresh citrus",
    tagline: "Clean, sharp and sunny.",
    keyNotes: "Bergamot · Grapefruit · Woods",
    searchNotes: "bergamot grapefruit citrus blackcurrant woody fresh clean marly office",
    description: "A clean, sunny scent inspired by Parfums de Marly Perseus. Zesty citrus up front with a smooth woody finish. Not the designer brand, priced for everyday wear.",
    why: "Clean, zesty citrus that stays fresh in the Accra heat. He will smell put together from morning meetings to evening plans.",
    points: ["For men", "Inspired by Parfums de Marly Perseus", "Fresh opening of bergamot, grapefruit and blackcurrant bud", "Clean woody base", "Perfect for daytime, the office and hot weather"],
    details: { "Best for": "Day, office, warm weather" }
  },
  {
    id: "faris", name: "Al Faris", brand: "Arabiyat by My Perfumes",
    gender: "unisex", genderLabel: "Unisex", smell: "bold", ages: ["mid", "mature"],
    badge: "Head turner", mood: "Bold and warm", bestFor: "Evenings and events",
    type: "Eau de Parfum", size: "100ml", price: 425, family: "Oriental woody",
    tagline: "Rich oud for when you walk in and own the room.",
    keyNotes: "Oud · Rose · Amber",
    searchNotes: "oud rose geranium amber sandalwood patchouli musk oriental woody arabian bold rich wedding",
    description: "A rich Arabian scent named after the noble horseman. Deep oud and rose over warm amber and woods. Confident and long lasting.",
    why: "Deep oud and warm amber with a classic, grown feel. It lasts all night and gets compliments at weddings and events.",
    points: ["Unisex, leans masculine", "Heart of oud, rose and geranium", "Base of amber, sandalwood, patchouli and musk", "Strong projection, noticed when you walk in", "Best for evenings, weddings and special occasions"],
    details: { "Best for": "Evening, events" }
  },
  {
    id: "claire", name: "Claire Caramel", brand: "Brosia",
    gender: "her", genderLabel: "For her", smell: "sweet", ages: ["young", "mid"],
    badge: "Date night", mood: "Sweet and cosy", bestFor: "Evenings and dates",
    type: "Extrait de Parfum", size: "100ml", price: 425, family: "Sweet gourmand",
    tagline: "Warm caramel that feels like a soft hug.",
    keyNotes: "Caramel · Vanilla · Musk",
    searchNotes: "caramel sweet gourmand vanilla cosy warm extrait date soft",
    description: "A soft, warm caramel scent that feels comforting and inviting. Extrait strength, so it is richer and lasts longer than a regular perfume.",
    why: "Soft, sweet caramel that feels cosy and inviting. It is extrait strength, so it stays on her skin for hours.",
    points: ["For women", "Sweet caramel at its heart", "Warm, cosy and inviting", "Extrait de Parfum: higher concentration, longer lasting", "Lovely for evenings, dates and cooler days"],
    details: { "Best for": "Evening, dates" }
  }
];

// Make it available to app.js (plain script, no modules/build step).
window.PRODUCTS = PRODUCTS;

const money = n => "₹" + Math.round(n).toLocaleString("en-IN");
export const starters = ["Plan a holiday", "Quiet places for a solo trip", "Speak to customer care"];
const groups = {
  family: /family|kids|children|parents|grandparents|bachche/,
  bachelorette: /bachelorette|bridesmaid|hen party/,
  couple: /couple|honeymoon|partner|anniversary|romantic|wife|husband/,
  friends: /friends?|buddies|gang|dost/,
  solo: /solo|alone|by myself|akele/
};
const landscapes = { mountains:/mountains?|hills?|snow|trek|pahad/, rivers:/rivers?|backwaters?|houseboat/, beaches:/beach|seaside/ };
const matchKey = (patterns, text) => Object.keys(patterns).find(k => patterns[k].test(text));
const norm = s => s.toLowerCase().replace(/[’']/g,"").replace(/[^a-z0-9₹.]+/g," ").trim();
const matchesName = (t, s) => (" " + t + " ").includes(" " + norm(s) + " ");

function budgetOf(text) {
  const m = text.match(/(?:₹|rs\.?|inr|under|below|within|budget(?: is| of)?|up to)\s*(?:₹|rs\.?|inr)?\s*([\d,]+(?:\.\d+)?)\s*(thousand|k|lakh|lac)?\b/i)
    || text.match(/\b([\d,]+(?:\.\d+)?)\s*(thousand|k|lakh|lac|rupees)\b/i)
    || text.trim().match(/^([\d,]+)$/);
  if (!m) return undefined;
  const unit = (m[2] || "").toLowerCase();
  return Number(m[1].replaceAll(",","")) * (/lakh|lac/.test(unit) ? 100000 : /k|thousand/.test(unit) ? 1000 : 1);
}

export function respond(query, { packages, gems, offers }, previous = {}) {
  const t = norm(query);
  const state = { ...previous };
  const answer = (text, suggestions = [], extra = {}) => ({ text, suggestions, state, ...extra });
  if (/start over|reset|new trip|start again/.test(t)) return { text:"Let’s plan a fresh trip. Who’s travelling?", suggestions:["Solo","As a couple","With family"], state:{} };
  if (/payment failed|money (was )?debited|already paid|charged twice|payment stuck/.test(t))
    return answer("I can help you reach the team to check that transfer. Include your booking and transaction references in the callback request.", [], {contact:true});
  if (/customer\s*(care|service|support)|support|human|agent|real person|someone|call\s*(me|back)|call chahiye|baat kar|speak to|talk to|contact|representative|helpline|complaint|refund|cancel/.test(t))
    return answer("Of course. Tap Request a callback, leave your number and tell the team what happened. If you have a booking reference, include it so they can find your trip.", [], {contact:true});
  if (/pay|upi|checkout|transaction|qr code/.test(t)) return answer("Open Checkout with a holiday in your cart. You can ask a query or continue to online payment. Once availability is confirmed, use the UPI button or scan the QR and include your booking reference.", ["Speak to customer care"]);
  if (/my booking|booking status|track|where is my/.test(t)) return answer("If you booked while signed in, open Bookings to see your status. For a guest booking, customer care can check your booking reference.", [], {contact:true});
  if (/discount|coupon|offer|promo/.test(t)) return answer(offers.length ? "You can try these codes at checkout: " + offers.map(o => o.code + " (" + o.title + ")").join(", ") + "." : "There are no listed offers right now.");
  const detail = /includ|exclud|itinerary|day by day|how long|how much|duration|price|cost|best time|season|tell me more|more about|whats covered/.test(t);
  if (/\b(flights?|cabs?|taxi)\b/.test(t) && !/includ|exclud|transfer/.test(t)) return answer("Standalone flight and cab bookings are coming soon. Would you like to see the holidays you can book now?", ["Show holidays"]);
  if (/how (do|can) i book|book (it|this)|book now|how to book/.test(t)) return answer("Open the holiday you like, add it to your cart, then choose Checkout. You can ask the team a question there before paying.", ["How do I pay?"]);
  if (/^(hi+|hello+|hey+|hii+|namaste|hola|good (morning|afternoon|evening))( there| yatra| bro)?$/.test(t)) return answer("Hi! Are you planning a getaway or do you need a hand with a booking?", starters);
  if (/how are (you|u)|whats up|kaise ho/.test(t)) return answer("Doing well, thanks for asking! Where would you like to go?", ["Show holidays","Quiet places"]);
  if (/^(thanks|thank you|thankyou|shukriya|dhanyavaad|great|awesome|perfect|ok|okay)( a lot| so much| bro)?$/.test(t)) return answer("You’re welcome. I’m here if you have another question.", ["Start over","Speak to customer care"]);
  if (/^(bye|goodbye|see you|good night)$/.test(t)) return answer("Take care, and happy travels!");
  const all = [...packages.map(item=>({kind:"pkg",item})), ...gems.map(item=>({kind:"gem",item}))];
  const group = matchKey(groups,t);
  const terrain = matchKey(landscapes,t);
  const budget = budgetOf(query);
  const quiet = /quiet|offbeat|off beat|hidden gem|uncrowded|peaceful/.test(t);
  const freshFilters = group || terrain || budget !== undefined || quiet;
  const named = all.find(p => matchesName(t,p.item.name)) || all.find(p => matchesName(t,p.item.name.split(" ")[0]));
  const rank = [/\b(first|1st)\b/, /\b(second|2nd)\b/, /\b(third|3rd)\b/].findIndex(pattern=>pattern.test(t));
  const last = state.results || [];
  const selectedId = rank >= 0 ? last[rank] : state.selected || last[0];
  const chosen = named || ((detail || rank >= 0) && !freshFilters && all.find(p => p.kind + ":" + p.item.id === selectedId));
  const regional = packages.find(p => p.region && matchesName(t,p.region))?.region;
  const locationFilter = freshFilters && (regional || named?.item.name);
  if (chosen && !locationFilter) {
    const {kind,item} = chosen;
    state.selected = kind + ":" + item.id;
    const next = kind === "pkg" ? ["What's included?", "Show itinerary", "How do I book?"] : ["Best time to visit?", "Start over"];
    let text = kind === "pkg" ? item.name + " starts at " + money(item.price) + " per person for " + item.days + ". " + (item.details || item.blurb || "") : item.name + " · " + item.region + ". " + item.blurb + " Best season: " + item.season + ". Suggested stay: " + item.days + ".";
    if (kind === "pkg" && /includ|exclud|itinerary|day by day|covered/.test(t)) {
      const itinerary = /itinerary|day by day/.test(t);
      const exclusions = /exclud|not included/.test(t);
      const field = itinerary ? item.itinerary : exclusions ? item.exclusions : item.inclusions;
      const lines = (field || []).map(v=>typeof v === "string" ? v : [v.title,v.text].filter(Boolean).join(" — "));
      text = item.name + (itinerary ? " itinerary" : exclusions ? " exclusions" : " inclusions") + (lines.length ? "\n• " + lines.join("\n• ") : ": the team can confirm the details.");
    } else if (kind === "pkg" && /season|best time/.test(t)) text = item.name + ": the catalogue doesn’t list a best season. Ask customer care about the dates you have in mind.";
    return answer(text,next,{picks:[chosen]});
  }
  if (rank >= 0) return answer("I don’t have that many options in the last list. Which destination would you like to look at?", last.length ? ["The first one"] : ["Show holidays"]);
  if (detail && !freshFilters) return answer("Which holiday should I check? You can type its name or browse the packages.", ["Show holidays"]);
  if (/plan a (holiday|trip)|plan my trip|need a vacation/.test(t) && !freshFilters) return answer("Who’s coming along? You can also tell me your budget per person.", ["Solo","As a couple","With family"]);
  const cheaper = /cheaper|less expensive|lower price/.test(t);
  const show = /holidays|packages|recommend|suggest|show (me )?(all|options)|any budget|any destination/.test(t);
  if (!freshFilters && !show && !cheaper) return answer("Could you give me a little more detail? A destination, a budget like “under ₹25,000”, or a question about a booking will help.", starters);
  if (locationFilter) state.location = locationFilter;
  if (/any destination/.test(t)) delete state.location;
  if (group) state.group = group;
  if (terrain) state.terrain = terrain;
  if (budget !== undefined) state.budget = budget;
  if (/any budget/.test(t)) delete state.budget;
  if (quiet) state.quiet = true;
  if (/packages|show holidays/.test(t)) state.quiet = false;
  if (cheaper) {
    const prior = all.find(p=>p.kind === "pkg" && "pkg:" + p.item.id === selectedId);
    if (prior) state.budget = Math.min(state.budget ?? Infinity, prior.item.price - 1);
  }
  const candidates = state.quiet ? gems : packages;
  const list = candidates.filter(p => (!state.location || p.region === state.location || p.name === state.location) && (!state.group || p.trips?.includes(state.group)) && (!state.terrain || p.category === state.terrain) && (state.quiet || state.budget == null || p.price <= state.budget))
    .sort((a,b)=>state.quiet ? a.crowd-b.crowd : a.price-b.price).slice(0,3);
  const kind = state.quiet ? "gem" : "pkg";
  const picks = list.map(item=>({kind,item}));
  state.results = picks.map(p=>kind + ":" + p.item.id);
  delete state.selected;
  if (!list.length) return answer("I couldn’t find a listed match for those preferences. Would you like to change the budget or start a fresh search?", ["Any budget","Start over","Speak to customer care"]);
  const price = state.budget == null ? "" : " up to " + money(state.budget) + " per person";
  const text = state.quiet ? "These are the quietest listed places that fit your trip." + (state.budget != null ? " Hidden gems don’t have listed prices, so the team would need to check your budget." : "") : "Here are " + (state.group ? state.group + " " : "") + "holidays" + price + ", starting with the lowest price.";
  return answer(text, list.length > 1 ? ["Tell me about the first one","The second one","Start over"] : ["Tell me more","Start over"], {picks});
}

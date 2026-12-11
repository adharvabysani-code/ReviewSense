/* ReviewSense NLP engine: text cleaning + Multinomial Naive Bayes (sentiment) + one-vs-rest Naive Bayes (topics)
   + a transparent sarcasm check. Runs in the browser and in Node (same file is used for testing). */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.ReviewSense = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  var TOPICS = ["quality", "shipping", "price", "service", "safety"];
  var TOPIC_LABEL = { quality: "Product Quality", shipping: "Shipping", price: "Price", service: "Customer Service", safety: "Defect / Safety" };
  var SENTS = ["positive", "negative", "neutral"];
  var STOP = new Set("a an the is are was were be been am i me my we our you your it its this that these those of to in on at for with as by from and or if then than there their them they he she his her what which who when where how have has had do does did will would can could should might may".split(" "));
  var NEGATORS = new Set(["not", "no", "never", "without", "nothing", "nobody", "hardly", "barely", "neither", "nor"]);
  var SLANG = { u: "you", ur: "your", pls: "please", plz: "please", vry: "very", gud: "good", bcoz: "because", n: "and", thx: "thanks", awsm: "awesome", gr8: "great", tho: "though", cuz: "because" };
  var POS_EMOJI = ["😊", "😍", "👍", "❤️", "❤", "🥰", "😁", "🙂", "👌", "🔥", "💯", "🤩", "😀", "😃"];
  var NEG_EMOJI = ["😡", "😠", "👎", "😤", "😞", "😢", "🤬", "💔", "😭", "😒"];
  var NEU_EMOJI = ["😐", "🤔", "😕"];
  var ALPHA = 1;

  function normalize(text) {
    var t = String(text).toLowerCase().replace(/[’‘]/g, "'");
    POS_EMOJI.forEach(function (e) { t = t.split(e).join(" emojipos "); });
    NEG_EMOJI.forEach(function (e) { t = t.split(e).join(" emojineg "); });
    NEU_EMOJI.forEach(function (e) { t = t.split(e).join(" emojineu "); });
    t = t.replace(/won't/g, "will not").replace(/can't|cannot/g, "can not").replace(/n't/g, " not");
    t = t.replace(/'/g, "").replace(/(\w)-(\w)/g, "$1$2").replace(/(.)\1{2,}/g, "$1$1");
    return t;
  }
  function stem(w) {
    if (w.length > 5 && w.slice(-3) === "ing") w = w.slice(0, -3);
    else if (w.length > 4 && w.slice(-2) === "ed") w = w.slice(0, -2);
    else if (w.length > 4 && w.slice(-3) === "ies") w = w.slice(0, -3) + "y";
    else if (w.length > 3 && w.slice(-1) === "s" && w.slice(-2) !== "ss") w = w.slice(0, -1);
    if (w.length > 4 && w.slice(-1) === "e") w = w.slice(0, -1);
    if (w.length > 3 && w[w.length - 1] === w[w.length - 2] && !/[aeiou]/.test(w[w.length - 1])) w = w.slice(0, -1);
    return w;
  }
  var CLAUSE_BREAK = /[.!?,;:\n()—–]+|\b(?:but|however|though|although|yet|while)\b/;
  function features(text) {
    var out = [], clauses = normalize(text).split(CLAUSE_BREAK);
    clauses.forEach(function (cl) {
      var words = cl.match(/[a-z0-9]+/g) || [], scope = 0, prev = null;
      words.forEach(function (w) {
        w = SLANG[w] || w;
        if (NEGATORS.has(w)) { scope = 3; return; }
        if (STOP.has(w)) return;
        var tok = stem(w);
        if (scope > 0) { tok = "not_" + tok; scope--; }
        out.push(tok);
        if (prev) out.push(prev + "_" + tok);
        prev = tok;
      });
    });
    return out;
  }

  function NB(classes) {
    this.classes = classes; this.cnt = {}; this.tot = {}; this.docs = {}; this.vocab = new Set();
    var self = this;
    classes.forEach(function (c) { self.cnt[c] = new Map(); self.tot[c] = 0; self.docs[c] = 0; });
  }
  NB.prototype.add = function (feats, c, w) {
    w = w || 1; var m = this.cnt[c], i;
    for (i = 0; i < feats.length; i++) { m.set(feats[i], (m.get(feats[i]) || 0) + w); this.vocab.add(feats[i]); }
    this.tot[c] += feats.length * w; this.docs[c] += w;
  };
  NB.prototype.probs = function (feats) {
    var V = this.vocab.size || 1, self = this, known = 0, ls = {}, i;
    for (i = 0; i < feats.length; i++) if (this.vocab.has(feats[i])) known++;
    this.classes.forEach(function (c) {
      var s = 0, m = self.cnt[c], den = self.tot[c] + V * ALPHA;
      for (var j = 0; j < feats.length; j++) { if (!self.vocab.has(feats[j])) continue; s += Math.log(((m.get(feats[j]) || 0) + ALPHA) / den); }
      ls[c] = s;
    });
    var T = Math.max(1, Math.sqrt(known)), mx = -Infinity, sum = 0, p = {};
    this.classes.forEach(function (c) { mx = Math.max(mx, ls[c] / T); });
    this.classes.forEach(function (c) { p[c] = Math.exp(ls[c] / T - mx); sum += p[c]; });
    this.classes.forEach(function (c) { p[c] /= sum; });
    return { p: p, known: known };
  };

  function createModel(train, opts) {
    var m = { sent: new NB(SENTS), topics: {}, overrides: new Map(), opts: Object.assign({ sarcasmRule: true, topicThreshold: 0.5 }, opts || {}) };
    TOPICS.forEach(function (t) { m.topics[t] = new NB(["yes", "no"]); });
    train.forEach(function (ex) { learn(m, ex.text, ex.sentiment, ex.topics, 1); });
    return m;
  }
  function learn(m, text, sentiment, topics, w) {
    var f = features(text);
    m.sent.add(f, sentiment, w);
    TOPICS.forEach(function (t) { m.topics[t].add(f, topics.indexOf(t) >= 0 ? "yes" : "no", w); });
  }
  function correct(m, text, sentiment, topics) {  // human correction: retrain + remember exact text
    learn(m, text, sentiment, topics, 4);
    m.overrides.set(normalize(text).trim(), { sentiment: sentiment, topics: topics.slice() });
  }

  // ---- sarcasm check (transparent heuristic) ----
  var POS_W = /\b(great|good|amazing|fantastic|perfect|brilliant|wonderful|excellent|best|super|awesome|fast|nice|love|loved|loves|thanks|thank|wow|premium|impressive|lovely|genius|superb|gem|five stars?|5 stars?|appreciate|helpful)\b/;
  var FAIL_W = /\b(broke|broken|breaks|snapped|fell off|fell apart|falls off|falls apart|stopped working|stops working|died|dead|smashed|crushed|cracked|ruined|leak|leaks|leaking|leaked|late|wrong|ignored|ignoring|ignores|useless|damaged|missing|torn|ripped|peeled|melted|shattered|jammed|overheated|sparked|soaked|delayed|returning)\b/;
  var NEGATED_FAIL = /\b(no|not|never|nothing|without|nobody)\s+(?:\w+\s+){0,2}(?:broke|broken|damaged|leak|leaks|late|wrong|cracked|missing|ripped|torn)\b/;
  var SARC_PHRASE = /\b(yeah right|oh great|oh perfect|just what i needed|thanks for nothing|thanks a lot|so much for|how nice|what a joke|what a gem|if you enjoy|if you like)\b/;
  var ONLY_AFTER = /\bonly\s+(?:\w+\s+){0,2}(?:after|lasted|worked)\b|\blasted\s+(?:exactly\s+)?(?:a\s+)?(?:one|1|two|2|few)\b/;
  function looksSarcastic(text) {
    var s = normalize(text), sents = s.split(/[.!?\n]+/), i;
    for (i = 0; i < sents.length; i++) {
      var x = sents[i];
      if (!x.trim()) continue;
      if (SARC_PHRASE.test(x) && !/(good|great|perfect)\s+(?:and|product|item)\s+(?:no|not)/.test(x)) return true;
      if (POS_W.test(x) && (FAIL_W.test(x) || ONLY_AFTER.test(x)) && !NEGATED_FAIL.test(x)) return true;
    }
    return false;
  }

  var SAFETY_LEX = /\b(safe|safety|unsafe|danger\w*|hazard\w*|toxic|hot|heat\w*|overheat\w*|fire|burn\w*|smok\w*|spark\w*|shock\w*|rash|allerg\w*|chok\w*|sharp|explod\w*|melt\w*|chemical\w*|fume\w*|electrocut\w*|poison\w*|risk|swollen|injur\w*)\b/;
  function priorityOf(sentiment, topics) {
    if (sentiment === "negative") {
      if (topics.indexOf("safety") >= 0) return "Urgent";
      if (topics.indexOf("quality") >= 0 || topics.indexOf("shipping") >= 0 || topics.indexOf("service") >= 0) return "High";
      return "Medium";
    }
    return sentiment === "neutral" ? "Low" : "None";
  }
  var ACTIONS = {
    "negative:safety": "Escalate now: pause the product or batch, contact the customer today and alert the product team.",
    "negative:quality": "Apologize, offer a refund or replacement, and send it to the product team to check for a defect.",
    "negative:shipping": "Contact the courier, send the customer a tracking update and log the delay.",
    "negative:service": "A support lead should reply personally within 24 hours.",
    "negative:price": "Check the price and any extra charges shown at checkout against competitors.",
    "negative:": "Reply with an apology and ask what went wrong.",
    "neutral:price": "Pricing team: compare this product with competitor prices.",
    "neutral:quality": "Product team: note the feature gaps customers mention.",
    "neutral:shipping": "Logistics: check whether delivery estimates are realistic.",
    "neutral:": "Low priority. Ask the customer how to make it a 5-star experience.",
    "positive:shipping": "Marketing: use this as proof of fast delivery in the next campaign.",
    "positive:quality": "Marketing: feature this as a testimonial. Thank the customer.",
    "positive:service": "Recognise the support team and share the review with them.",
    "positive:price": "Marketing: highlight the value-for-money message.",
    "positive:": "Send a thank-you message and ask for a photo review."
  };
  function actionFor(sentiment, topics) {
    var order = sentiment === "negative" ? ["safety", "quality", "shipping", "service", "price"] : ["shipping", "quality", "service", "price"];
    for (var i = 0; i < order.length; i++) if (topics.indexOf(order[i]) >= 0 && ACTIONS[sentiment + ":" + order[i]]) return ACTIONS[sentiment + ":" + order[i]];
    return ACTIONS[sentiment + ":"] || ACTIONS["neutral:"];
  }

  function predict(m, text) {
    var f = features(text), sp = m.sent.probs(f), sentiment = "neutral", best = -1, tl = [], key, ov;
    SENTS.forEach(function (c) { if (sp.p[c] > best) { best = sp.p[c]; sentiment = c; } });
    var confidence = best, topicProbs = {};
    var hasSafetyWord = SAFETY_LEX.test(normalize(text));
    TOPICS.forEach(function (t) { var r = m.topics[t].probs(f); topicProbs[t] = (t === "safety" && !hasSafetyWord) ? 0 : r.p.yes; if (topicProbs[t] >= m.opts.topicThreshold) tl.push({ key: t, label: TOPIC_LABEL[t], p: r.p.yes }); });
    if (!tl.length && sp.known >= 2) { var bt = null, bp = 0.3; TOPICS.forEach(function (t) { if (topicProbs[t] > bp) { bp = topicProbs[t]; bt = t; } }); if (bt) tl.push({ key: bt, label: TOPIC_LABEL[bt], p: bp }); }
    tl.sort(function (a, b) { return b.p - a.p; });
    var sarcasm = false, overridden = false;
    if (m.opts.sarcasmRule && looksSarcastic(text)) { sarcasm = true; if (sentiment !== "negative") { sentiment = "negative"; confidence = Math.max(0.6, 1 - sp.p.negative); } }
    ov = m.overrides.get(normalize(text).trim());
    if (ov) { sentiment = ov.sentiment; tl = ov.topics.map(function (t) { return { key: t, label: TOPIC_LABEL[t], p: 1 }; }); overridden = true; sarcasm = false; confidence = 1; }
    var keys = tl.map(function (x) { return x.key; });
    return { sentiment: sentiment, probs: sp.p, confidence: confidence, topics: tl, topicKeys: keys, sarcasm: sarcasm,
      lowConfidence: !overridden && !sarcasm && (confidence < 0.55 || sp.known < 2), overridden: overridden,
      priority: priorityOf(sentiment, keys), action: actionFor(sentiment, keys) };
  }

  return { TOPICS: TOPICS, TOPIC_LABEL: TOPIC_LABEL, SENTS: SENTS, features: features, createModel: createModel, learn: learn, correct: correct, predict: predict, looksSarcastic: looksSarcastic, normalize: normalize, priorityOf: priorityOf };
});

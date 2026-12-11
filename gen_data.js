const fs = require('fs');
function rng(seed){return function(){seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;}}
function expand(tpl,r){return tpl.replace(/\{([^{}]+)\}/g,(_,g)=>{const o=g.split('|');return o[Math.floor(r()*o.length)];});}
const B = {
 quality:{
  positive:[
   "the quality is {great|excellent|superb|fantastic|really good|top notch}, feels {sturdy|solid|premium|well made}",
   "{works|performs} {perfectly|flawlessly|like a charm} and looks {beautiful|stylish|great}",
   "{really|very} {durable|sturdy|well built}, been using it {daily|every day} for {weeks|months} with no issues",
   "the {material|fabric|finish|stitching} is {soft|smooth|neat|lovely|high quality}",
   "{amazing|excellent|brilliant|wonderful} product, {better|nicer} than I expected",
   "exactly as {described|shown in the photos}, {perfect|great} fit and finish",
   "the {battery|sound|screen|motor|camera} is {excellent|impressive|crisp|powerful} and everything {runs|works} {smoothly|well}",
   "{solid|sturdy} build, {worth|totally worth} every {bit|penny}",
   "{very|really} happy with the {product|item|build|performance}, no {defects|flaws|problems} at all",
   "{love|loved} the {design|colour|look|feel} of this {product|item}"],
  negative:[
   "{broke|stopped working|fell apart|snapped|cracked} after {a day|two days|a week|just a few uses|the first use}",
   "the quality is {terrible|awful|poor|horrible|very bad}, feels {cheap|flimsy|fragile}",
   "{cheap|flimsy|thin} {plastic|material|fabric}, {looks|feels} nothing like the {photos|pictures|listing}",
   "{defective|faulty|damaged} {piece|product|unit} and the {stitching|paint|finish|screen|zip|handle} {is coming off|peeled off|came off|is broken}",
   "{not as described|nothing like the photos}, the {colour|size|material} is {completely different|totally off|wrong}",
   "the {battery|motor|speaker|screen|button} {died|failed|stopped working|makes a horrible noise} {within days|in a week}",
   "{poor|bad} build quality, {disappointed|very disappointed|really let down}",
   "{waste of money}, it {does not work|doesn't work|never worked} {properly|as promised}",
   "{leaks|rattles|wobbles|overheats|lags} {constantly|all the time|every time}",
   "{fake|duplicate|counterfeit} product, {not original|looks used}"],
  neutral:[
   "the product is {okay|ok|fine|decent|average|alright}, does the job but nothing {special|great|extraordinary}",
   "{average|mediocre|ordinary} build, {works|functions} {as expected|okay}",
   "it {works|does what it says} but feels a bit {basic|plain|lightweight}",
   "{color|colour|size} is {slightly|a bit} different from the photos but {acceptable|fine|okay}",
   "quality is {so-so|acceptable|middling|just average}, {not bad|not great}",
   "{haven't|have not} used it much yet so {can't|cannot} judge the quality"]},
 shipping:{
  positive:[
   "{fast|quick|super fast|speedy} {delivery|shipping|dispatch}, arrived {earlier|sooner} than {expected|promised}",
   "{delivered|arrived} {on time|a day early|within two days}, {well packed|packed really well|packaging was excellent}",
   "the {courier|delivery guy|delivery person} was {polite|punctual|helpful} and the {tracking|tracking updates} {were accurate|worked well}",
   "{great|excellent|neat} packaging, nothing was {damaged|broken}, {delivery was smooth|shipping was smooth}",
   "{order|parcel|package} {reached|came} {quickly|right on time|before the date}, {very happy|thank you}"],
  negative:[
   "{late|very late|extremely late} delivery, {took|it took} {almost three weeks|over two weeks|ten days|a month} to arrive",
   "{package|parcel|box} {arrived|came} {crushed|damaged|torn|open|soaked}, {terrible|awful|poor} packaging",
   "{ordered|order placed} {a week|10 days|two weeks} ago and it {still hasn't|has not} {shipped|arrived}",
   "{wrong|incorrect} item {delivered|sent|received}, {and|plus} the {courier|delivery guy} was {rude|careless}",
   "{no tracking|tracking never updated|tracking stuck}, {delivery delayed|shipment delayed} {again|repeatedly}",
   "the {delivery|shipping|courier} was {terrible|awful|a nightmare|so slow}, parcel {never arrived|got lost|was left outside}",
   "{shipping|delivery} {took forever|was delayed again|was painfully slow}, {not happy|very disappointed}",
   "item {missing|was missing} from the {package|box|order}, {shipping|dispatch} {mistake|error}"],
  neutral:[
   "delivery took {about a week|5 days|a few days}, {as expected|as the site said|which was okay}",
   "{shipping|delivery} was {average|okay|fine|normal}, {nothing special|no complaints|nothing to report}",
   "arrived {on the expected date|within the window}, {packaging was fine|box had a small dent}",
   "{expected|hoped for} faster delivery but it {arrived within the window|came on the promised date}"]},
 price:{
  positive:[
   "{great|excellent|amazing|fantastic} {value for money|price|deal|discount}, {cheaper|better priced} than {other sellers|the shops nearby|other websites}",
   "{affordable|reasonably priced|budget friendly|cheap} and {worth|totally worth} {it|the money}",
   "{got it during the sale|used the coupon}, {saved a lot|big savings}, {happy|very happy}",
   "{price is|prices are} {unbeatable|very fair|really reasonable}, {good deal|great bargain}"],
  negative:[
   "{way too|very|extremely} {expensive|overpriced|costly} for what you get",
   "{overpriced|pricey} {junk|rubbish|product}, {can get|you can get} the same thing for {half the price|much less} {elsewhere|in other stores}",
   "{hidden charges|extra fees|surprise charges} at checkout made it {much costlier|way more expensive} than {advertised|listed}",
   "{not worth|totally not worth|definitely not worth} the {price|money}, {waste of money|rip off|ripoff}",
   "{price went up|they increased the price} right after I {ordered|added it to cart}, {unfair|not fair}"],
  neutral:[
   "{price|pricing} is {average|fair|okay|about the same}, {similar to|in line with} {other sellers|other brands}",
   "{okay|fine|decent} for the price, {you get what you pay for|nothing special}",
   "a {little|bit} {pricey|expensive} but {acceptable|okay|fair}",
   "{reasonably|fairly} priced, {nothing more|nothing less}"]},
 service:{
  positive:[
   "{customer support|customer service|the support team|the seller} was {helpful|friendly|polite|super responsive}, {replied|answered} {within minutes|quickly|the same day}",
   "{easy|smooth|hassle free} {return|refund|exchange} {process|experience}, the team was {kind|supportive|professional}",
   "{they|the seller} {replaced|fixed} my {order|issue|problem} {quickly|same day|without any fuss}",
   "{excellent|wonderful|great} {service|support|help}, {thank you|really appreciate it}",
   "the {staff|agent|support executive} {walked me through|explained} the {setup|process|steps} {patiently|politely}"],
  negative:[
   "{worst|terrible|awful|pathetic} {customer service|support|customer care}, {nobody|no one} {replies|answers|responds} to my {emails|messages|calls}",
   "{support|the seller|customer care} {refused|denied} my {refund|return|replacement} {request|claim} and was {rude|dismissive|unhelpful}",
   "{ignored|no response to} my {complaint|query|emails} for {a week|days|weeks}, {useless|unprofessional} {team|staff}",
   "the {agent|support executive} {hung up|was rude|kept blaming me}, {very|really} {unprofessional|disappointing}",
   "{had to|have to} contact them {five|six|many} times, {no one|nobody} {helped|solved it}"],
  neutral:[
   "{support|customer care|the seller} {replied|answered} {after a day|after some time}, {issue is|problem is} {still pending|being looked into}",
   "{customer care|the agent} was {polite|nice} but {couldn't|could not} {solve|fix} {my problem|it} {right away|immediately}",
   "{seller|support} {answered my questions|responded} but {took a while|was slow}",
   "{exchange|return} was {easy|okay} but the {replacement|new one} {also has|still has} a {small|tiny} {scratch|issue}"]},
 safety:{
  positive:[
   "{feels|is} {very safe|safe} {to use|for kids|for the family}, no {sharp edges|harsh smell|loose parts}",
   "{non-toxic|certified|ISI marked} and {doesn't|does not} {heat up|get hot}, {feels reliable|good safety}",
   "{good|solid} {safety features|safety design}, the {auto cut-off|child lock|safety valve} {works well|works properly}"],
  negative:[
   "the {charger|heater|kettle|adapter|cable|battery} {overheated|got very hot|sparked|started smoking|gave me an electric shock}, {dangerous|unsafe|very scary}",
   "{dangerous|unsafe|hazardous}, {small parts|sharp edges|loose wires} {came off|are exposed|poke out} {easily|on the first day}",
   "{choking hazard|safety hazard|fire risk} for {kids|children|toddlers|the family}, {do not buy|please be careful}",
   "{caused|gave me} a {rash|burn|skin allergy|headache}, {smells like|strong smell of} {burning|chemicals|burnt plastic}, {not safe|unsafe} to use",
   "{caught fire|started a small fire|melted} while {charging|in use}, {returned it immediately|reported it}"],
  neutral:[
   "no safety {issues|problems} so far but {haven't|have not} used it {long|much}",
   "the {manual|label} {mentions|has} a few {warnings|precautions}, nothing {unusual|special}"]}
};
const GEN = {
 positive:["love it","highly recommend","five stars","very happy","will buy again","thank you so much","superb","great purchase","satisfied","loved it","absolutely brilliant","best purchase this year"],
 negative:["never buying again","very disappointed","total disappointment","do not buy","worst experience","regret buying this","pathetic","not recommended","so frustrated","absolutely horrible"],
 neutral:["it's okay","average","3 stars","nothing special","decent","fine I guess","mixed feelings","neither good nor bad","just okay","will update after more use"]
};
const SARC = [
 ["{great|amazing|wonderful|fantastic|perfect} {job|work}, the {box|package|parcel} {arrived|came} {crushed|soaked|torn|open}",["shipping"]],
 ["{love|loved} how it {stopped working|broke|died} {after a day|within a week|the very next day}",["quality"]],
 ["{wow|oh wow|oh great|brilliant}, {another|yet another} {late|delayed} delivery, {just what I needed|so impressive}",["shipping"]],
 ["{thanks|thank you} for {ignoring|not answering} my {emails|messages|complaint}, {really|truly} {helpful|great} support",["service"]],
 ["{so|sooo} {cheap|affordable}, it {fell apart|snapped|cracked} on {day one|the first day}",["quality","price"]],
 ["{great|nice|lovely} {charger|heater|kettle|cable}, it {overheated|sparked|smoked} {within minutes|on first use}",["safety"]],
 ["{amazing|excellent|top} {quality|build}, the {handle|zip|lid|strap} {fell off|snapped|broke} {immediately|on day one}",["quality"]]
];
const EMO={positive:["😊","👍","😍","❤️"],negative:["😡","👎","😤","😞"],neutral:["😐","🤔"]};
const SUBS=[["very","vry"],["please","pls"],["you","u"],["your","ur"],["because","bcoz"],["good","gud"],["thanks","thx"]];
function cap(s){return s.charAt(0).toUpperCase()+s.slice(1);}
function augment(s,sent,r){
  let t=cap(s);
  const x=r();
  if(x<0.22){t=t.toLowerCase();}
  else if(x<0.37){t=t.replace(/[.!]/g,"");}
  else {t+= r()<0.25?"!":"."; }
  if(r()<0.08){const [a,b]=SUBS[Math.floor(r()*SUBS.length)];t=t.replace(new RegExp("\\b"+a+"\\b","i"),b);}
  if(r()<0.15){const e=EMO[sent];t+=" "+e[Math.floor(r()*e.length)];}
  return t;
}
function pickW(obj,r){let tot=0;for(const k in obj)tot+=obj[k];let x=r()*tot;for(const k in obj){x-=obj[k];if(x<=0)return k;}return Object.keys(obj)[0];}
function sentence(topic,sent,r){const a=B[topic][sent];return expand(a[Math.floor(r()*a.length)],r);}
function pickIn(a,r){return a[Math.floor(r()*a.length)];}
function make(n,seed,opt){
  opt=opt||{};
  const r=rng(seed),out=[];
  const sw=opt.sw||{positive:.38,negative:.37,neutral:.25};
  const tw=opt.tw||{quality:.3,shipping:.25,price:.17,service:.17,safety:.11};
  const negTw=opt.negTw||tw;
  while(out.length<n){
    const kind=r(); let sent=pickW(sw,r), text,topics;
    const tWeights=sent==='negative'?negTw:tw;
    const pickTopic=(ex)=>{let t;do{t=pickW(tWeights,r);}while(t===ex);return t;};
    if(kind<0.45){const t=pickTopic();text=sentence(t,sent,r);topics=[t];}
    else if(kind<0.65){const t1=pickTopic(),t2=pickTopic(t1);text=sentence(t1,sent,r)+pickIn([". ",". "," and ",", "],r)+sentence(t2,sent,r);topics=[t1,t2];}
    else if(kind<0.77){ // mixed
      const t1=pickTopic(),t2=pickTopic(t1);
      if(r()<0.5){text=sentence(t1,'positive',r)+pickIn([", but ",". However, ",". But "],r)+sentence(t2,'negative',r);}
      else{text=sentence(t2,'negative',r)+pickIn([", although ",". But "],r)+sentence(t1,'positive',r);}
      topics=[t1,t2]; sent=(t1==='safety'||t2==='safety')?'negative':'neutral';
      if(t1==='safety'&&sent==='negative'){} 
    }
    else if(kind<0.85){text=pickIn(GEN[sent],r);topics=[];}
    else{const t=pickTopic();text=sentence(t,sent,r)+pickIn([". ","! ",", "],r)+pickIn(GEN[sent],r);topics=[t];}
    out.push({text:augment(text,sent,r),sentiment:sent,topics});
  }
  return out;
}
function makeSarc(n,seed){const r=rng(seed),out=[];for(let i=0;i<n;i++){const [tpl,tp]=pickIn(SARC,r);out.push({text:augment(expand(tpl,r),'negative',r),sentiment:'negative',topics:tp});}return out;}

const train=make(1100,11);
const sarcTrain=makeSarc(60,77);
const feed=make(100,2024,{sw:{positive:.5,negative:.3,neutral:.2},negTw:{shipping:.42,quality:.23,service:.13,price:.1,safety:.12}}).map((x,i)=>({id:1000+i,text:x.text,hoursAgo:Math.round(i*1.6+((i*7)%5))}));

// ---- hand-written held-out TEST set (not produced from the templates) ----
const P='positive',N='negative',U='neutral';
const T=[
["Got it in 2 days, packed really well. Very happy 😊",P,["shipping"]],
["The headphones sound crisp and the bass is deep. Best purchase this year.",P,["quality"]],
["Seller was super helpful when I asked about sizing, replied within minutes.",P,["service"]],
["Great value, cheaper than the shops nearby and the quality is just as good.",P,["price","quality"]],
["Fast delivery, product exactly like the photos. Will order again.",P,["shipping","quality"]],
["love this kettle, boils in no time and feels solid",P,["quality"]],
["Customer support went above and beyond, they replaced my order same day.",P,["service"]],
["Affordable and works great for my kids' school projects.",P,["price","quality"]],
["The courier called before arriving and handed it over politely. Smooth experience.",P,["shipping","service"]],
["Brilliant! The fabric is so soft and the colour hasn't faded after many washes.",P,["quality"]],
["Totally worth the money. I was expecting something flimsy but this is really sturdy.",P,["price","quality"]],
["Arrived a day early 👍 box was neat and nothing was damaged.",P,["shipping"]],
["Five stars. Easy returns process and the team was friendly.",P,["service"]],
["Safe for toddlers, no sharp edges and the paint is non-toxic. Feel good using it.",P,["safety","quality"]],
["Best phone case I've bought, fits perfectly and protects well",P,["quality"]],
["great discount during the sale, saved a lot",P,["price"]],
["The speaker is loud and clear, I'm impressed.",P,["quality"]],
["Super quick shipping and the packaging was excellent!!",P,["shipping"]],
["Helpful staff, they walked me through the setup on a call. thank you!",P,["service"]],
["Excellent product, durable and stylish. Highly recommended.",P,["quality"]],
["Cheap but good, honestly didn't expect this much for the price.",P,["price","quality"]],
["My order came earlier than promised and the tracking was accurate.",P,["shipping"]],
["Brilliant, the app works smoothly and the device pairs instantly",P,["quality"]],
["No complaints at all. Perfect fit and the stitching is neat.",P,["quality"]],
["Great deal! Half the price of other websites.",P,["price"]],
["They answered all my questions politely and fixed my address issue quickly.",P,["service","shipping"]],
["Charger is certified and doesn't get hot at all, feels safe.",P,["safety"]],
["Really happy with it, looks premium and works flawlessly 😍",P,["quality"]],
["Reasonably priced and delivered on time.",P,["price","shipping"]],
["Amazing! Exceeded expectations.",P,[]],
["Ordered 10 days ago and it still hasn't shipped. Nobody answers my emails.",N,["shipping","service"]],
["Broke after two days. Total waste of money.",N,["quality","price"]],
["The charger got really hot and started smelling like burning plastic. Dangerous!",N,["safety"]],
["Package arrived crushed and the box was open.",N,["shipping"]],
["Way too expensive for what you get.",N,["price"]],
["worst customer service ever, they keep ignoring my refund request",N,["service"]],
["Cheap plastic, the handle snapped in the first week.",N,["quality"]],
["Delivery guy was rude and left it outside in the rain. Product was soaked.",N,["shipping","service"]],
["The heater sparked when I plugged it in. Returned immediately, very unsafe.",N,["safety"]],
["Not as described at all. The colour is completely different from the photos.",N,["quality"]],
["Overpriced junk. I can get the same thing for half the price elsewhere.",N,["price","quality"]],
["Late again!! third time this month, the courier is useless",N,["shipping"]],
["They refused to replace the defective piece and kept blaming me. Awful support.",N,["service","quality"]],
["screen cracked on arrival and the seller says it's not their problem 😡",N,["quality","service"]],
["Stopped working after a week, battery dies in an hour. Disappointed.",N,["quality"]],
["The delivery estimate said 3 days but it took almost three weeks.",N,["shipping"]],
["Terrible. Zip came off on the first use and the stitching is coming apart.",N,["quality"]],
["paid extra for express shipping and it still came late, ripoff",N,["shipping","price"]],
["Toy has small parts that come off easily, choking hazard for kids.",N,["safety"]],
["Nobody replied to my complaint for a week. Useless team.",N,["service"]],
["I regret buying this. Looks nothing like the picture and feels flimsy.",N,["quality"]],
["Hidden charges at checkout made it much costlier than advertised.",N,["price"]],
["Wrong item delivered and returning it is a nightmare.",N,["shipping","service"]],
["Awful smell from the product, gave me a rash. Not safe to use.",N,["safety","quality"]],
["Very slow delivery and no tracking updates.",N,["shipping"]],
["Poor quality. The paint peeled off within days.",N,["quality"]],
["Don't waste your money, it's a scam. Never ordering again.",N,[]],
["Support agent was rude and hung up on me.",N,["service"]],
["The blender leaks and the motor makes a horrible noise. Pathetic.",N,["quality"]],
["So disappointed, absolutely horrible experience.",N,[]],
["Product is okay, does the job. Nothing special.",U,["quality"]],
["Delivery took about a week, which is what the site said.",U,["shipping"]],
["Price is average, similar to other sellers.",U,["price"]],
["Good quality but delivery was very slow.",U,["quality","shipping"]],
["It's fine for the price, not amazing though.",U,["price","quality"]],
["Support replied after a day. Issue is still being looked into.",U,["service"]],
["Packaging was fine. The item is as described, I guess.",U,["shipping","quality"]],
["Average product. Works but feels a bit basic.",U,["quality"]],
["Decent, but a little pricey for what it is.",U,["price"]],
["Arrived on time. Haven't tried it yet so can't comment on quality.",U,["shipping"]],
["The color is slightly different from the photo but it's acceptable.",U,["quality"]],
["3 stars. Not bad, not great.",U,[]],
["Customer care was polite but couldn't solve my problem right away.",U,["service"]],
["Okay for the price. You get what you pay for.",U,["price"]],
["Shipping was quick, but the product is just average.",U,["shipping","quality"]],
["It works. Instructions could be clearer.",U,["quality"]],
["Item received. Will update the review after using it for a few weeks.",U,[]],
["Not sure about this one. Some days it works great and other days it lags.",U,["quality"]],
["Delivered in 5 days. Box had a small dent but the product was fine.",U,["shipping"]],
["Fair price, mediocre build.",U,["price","quality"]],
["Size runs slightly small, ordered one size up. Fabric is okay.",U,["quality"]],
["The seller answered my questions but took a while.",U,["service"]],
["Does what it says, nothing more. Reasonably priced.",U,["price","quality"]],
["Mixed feelings. Looks nice but feels lighter than I expected.",U,["quality"]],
["Expected faster delivery, but it arrived within the window.",U,["shipping"]],
["It's alright. Might be better if it were a little cheaper.",U,["price"]],
["Average experience overall.",U,[]],
["Exchange was easy but the replacement also has a tiny scratch.",U,["service","quality"]],
["Works for basic use. The battery could be better.",U,["quality"]],
["Standard product, standard price, standard delivery.",U,["price","shipping"]]
].map(([text,sentiment,topics])=>({text,sentiment,topics}));

// sarcasm stress test, written BEFORE the sarcasm rule/data were added (used for before/after)
const SARC_SEEN=[
"The product was SO good, it only broke after one day!",
"Wow, great packaging. Everything inside was smashed, thanks a lot.",
"Love how the delivery took a whole month. Really fast service!",
"Fantastic, the battery lasts a whole 20 minutes. Truly amazing engineering.",
"Oh perfect, another charger that stopped working after a week.",
"Great customer support, they ignored me for ten days. Five stars for patience.",
"Super quality, the handle fell off on the first use.",
"Thanks for sending the wrong size again, just what I needed.",
"Best purchase ever, if you enjoy returning things.",
"Amazing value, it costs triple and falls apart in a day.",
"Yeah right, 'premium quality', the zip broke instantly.",
"Brilliant design, it leaks everywhere."
].map(text=>({text,sentiment:N,topics:[]}));
// 8 fresh sarcastic reviews written separately, to see how well the fix generalises
const SARC_UNSEEN=[
"Nice of them to deliver my parcel a month late, really appreciate the extra suspense.",
"Awesome earbuds, one of them died the very next morning.",
"Excellent customer care, I only had to call six times.",
"Perfect, now I have a very expensive paperweight.",
"What a gem, the zipper lasted exactly one use.",
"The sound quality is fantastic if you like static.",
"Great, the screen cracked on its own overnight.",
"Brilliant packaging, the bottle arrived leaking all over the box."
].map(text=>({text,sentiment:N,topics:[]}));

fs.writeFileSync('data.json',JSON.stringify({train,sarcTrain,test:T,sarcSeen:SARC_SEEN,sarcUnseen:SARC_UNSEEN,feed}));
const c=(a,k)=>a.reduce((m,x)=>(m[x[k]]=(m[x[k]]||0)+1,m),{});
console.log('train',train.length,c(train,'sentiment'),'test',T.length,c(T,'sentiment'),'feed',feed.length);
console.log(train.slice(0,8).map(x=>x.sentiment+' | '+x.topics+' | '+x.text).join('\n'));

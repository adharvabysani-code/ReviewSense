const R=require('./model.js'), D=require('./data.json'), fs=require('fs');
function prf(tp,fp,fn){const p=tp+fp?tp/(tp+fp):0,r=tp+fn?tp/(tp+fn):0;return{p,r,f1:p+r?2*p*r/(p+r):0};}
function evalSent(m,set){
  const cm={};R.SENTS.forEach(a=>{cm[a]={};R.SENTS.forEach(b=>cm[a][b]=0);});
  let ok=0;const wrong=[];
  set.forEach(x=>{const p=R.predict(m,x.text);cm[x.sentiment][p.sentiment]++;if(p.sentiment===x.sentiment)ok++;else wrong.push({text:x.text,truth:x.sentiment,pred:p.sentiment,sarcasm:p.sarcasm});});
  const per={};let mf=0;
  R.SENTS.forEach(c=>{let tp=cm[c][c],fp=0,fn=0;R.SENTS.forEach(o=>{if(o!==c){fp+=cm[o][c];fn+=cm[c][o];}});per[c]=prf(tp,fp,fn);mf+=per[c].f1/3;});
  return{n:set.length,acc:ok/set.length,macroF1:mf,cm,per,wrong};
}
function evalTopics(m,set){
  const per={};let TP=0,FP=0,FN=0,exact=0;
  R.TOPICS.forEach(t=>per[t]={tp:0,fp:0,fn:0});
  set.forEach(x=>{const p=R.predict(m,x.text).topicKeys;let same=p.length===x.topics.length&&p.every(t=>x.topics.includes(t));if(same)exact++;
    R.TOPICS.forEach(t=>{const a=p.includes(t),b=x.topics.includes(t);if(a&&b){per[t].tp++;TP++;}else if(a){per[t].fp++;FP++;}else if(b){per[t].fn++;FN++;}});});
  const out={};R.TOPICS.forEach(t=>out[t]=prf(per[t].tp,per[t].fp,per[t].fn));
  return{micro:prf(TP,FP,FN),exact:exact/set.length,per:out};
}
const base=R.createModel(D.train,{sarcasmRule:false});
const ref=R.createModel(D.train.concat(D.sarcTrain),{sarcasmRule:true});
const res={};
for(const [name,m] of [['baseline',base],['refined',ref]]){
  res[name]={sent:evalSent(m,D.test),topics:evalTopics(m,D.test),sarcSeen:evalSent(m,D.sarcSeen),sarcUnseen:evalSent(m,D.sarcUnseen)};
}
// false-sarcasm check on genuine positive/neutral test reviews
res.falseSarcasm=D.test.filter(x=>x.sentiment!=='negative'&&R.predict(ref,x.text).sarcasm).map(x=>x.text);
// 5-fold CV on training data (synthetic -> optimistic)
let cv=[];const k=5;for(let i=0;i<k;i++){const tr=D.train.filter((_,j)=>j%k!==i),te=D.train.filter((_,j)=>j%k===i);cv.push(evalSent(R.createModel(tr,{sarcasmRule:false}),te).acc);}
res.cvTrain=cv.reduce((a,b)=>a+b,0)/k;
fs.writeFileSync('eval_results.json',JSON.stringify(res,null,1));
const f=x=>(x*100).toFixed(1)+'%';
for(const n of ['baseline','refined']){const r=res[n];console.log('\n==',n,'==\nSentiment acc',f(r.sent.acc),'macroF1',f(r.sent.macroF1),'| topics microF1',f(r.topics.micro.f1),'P',f(r.topics.micro.p),'R',f(r.topics.micro.r),'exact',f(r.topics.exact));
 console.log('CM',JSON.stringify(r.sent.cm));console.log('per-topic F1',JSON.stringify(Object.fromEntries(Object.entries(r.topics.per).map(([k,v])=>[k,f(v.f1)]))));
 console.log('sarcasm seen',f(r.sarcSeen.acc),'unseen',f(r.sarcUnseen.acc));}
console.log('\n5-fold CV on synthetic training data',f(res.cvTrain));
console.log('false sarcasm flags on pos/neu test reviews:',res.falseSarcasm);
console.log('\nRefined wrong:');res.refined.sent.wrong.forEach(w=>console.log(' -',w.truth,'->',w.pred,'|',w.text));
console.log('\nBaseline sarcasm unseen wrong:',res.baseline.sarcUnseen.wrong.length,'Refined unseen wrong:');res.refined.sarcUnseen.wrong.forEach(w=>console.log(' -',w.pred,'|',w.text));
console.log('Refined seen wrong:');res.refined.sarcSeen.wrong.forEach(w=>console.log(' -',w.pred,'|',w.text));

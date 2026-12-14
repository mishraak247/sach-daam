// sach-daam core — pure, tested shopping mathematics. No network, no storage of prices server-side.
const num=(v,name)=>{const n=Number(v);if(!Number.isFinite(n)||n<0)throw new RangeError(`${name} must be a non-negative number`);return n};
export const round2=n=>Math.round((n+Number.EPSILON)*100)/100;

/** True payable price after capped bank offer, flat coupon and delivery. Sale price is GST-inclusive (Indian retail convention). */
export function truePrice({mrp,salePrice,delivery=0,bankOfferPct=0,bankOfferCap=Infinity,bankMinOrder=0,coupon=0,gstRate=0}={}){
  mrp=num(mrp,'mrp');salePrice=num(salePrice,'salePrice');delivery=num(delivery,'delivery');
  bankOfferPct=num(bankOfferPct,'bankOfferPct');coupon=num(coupon,'coupon');gstRate=num(gstRate,'gstRate');
  if(bankOfferPct>100)throw new RangeError('bankOfferPct must be <= 100');
  const cap=bankOfferCap===Infinity?Infinity:num(bankOfferCap,'bankOfferCap');
  const bankDiscount=salePrice>=num(bankMinOrder,'bankMinOrder')?Math.min(salePrice*bankOfferPct/100,cap,salePrice):0;
  const couponApplied=Math.min(coupon,Math.max(0,salePrice-bankDiscount));
  const payable=Math.max(0,salePrice-bankDiscount-couponApplied)+delivery;
  const exGst=gstRate>0?salePrice/(1+gstRate/100):salePrice;
  return {payable:round2(payable),bankDiscount:round2(bankDiscount),couponApplied:round2(couponApplied),
    claimedDiscountPct:mrp>0?round2((1-salePrice/mrp)*100):0,
    effectiveDiscountPct:mrp>0?round2((1-payable/mrp)*100):0,
    gstInsidePrice:round2(salePrice-exGst),priceExGst:round2(exGst)};
}

/** Fake-discount check: claimed % off MRP vs real % off the usual (e.g. 90-day median) price the user observed. */
export function fakeDiscount({mrp,salePrice,usualPrice}={}){
  mrp=num(mrp,'mrp');salePrice=num(salePrice,'salePrice');usualPrice=num(usualPrice,'usualPrice');
  if(mrp===0||usualPrice===0)throw new RangeError('mrp and usualPrice must be > 0');
  const claimed=(1-salePrice/mrp)*100, real=(1-salePrice/usualPrice)*100;
  const verdict=real<0?'PRICE_RISEN':real<5?'MRP_THEATRE':real<15?'SMALL_REAL_DEAL':'REAL_DEAL';
  return {claimedDiscountPct:round2(claimed),realDiscountPct:round2(real),inflationGapPct:round2(claimed-real),verdict};
}

/** No-cost EMI true cost. Instalments sum to price; bank books a smaller loan at its rate,
    seller discount cancels interest, but 18% GST on interest + processing fee (+GST) and any
    lost full-pay discount survive. */
export function noCostEmi({price,months,annualRatePct,processingFee=199,gstRate=18,lostFullPayDiscount=0}={}){
  price=num(price,'price');processingFee=num(processingFee,'processingFee');lostFullPayDiscount=num(lostFullPayDiscount,'lostFullPayDiscount');
  if(!Number.isInteger(months)||months<1||months>60)throw new RangeError('months must be an integer 1..60');
  annualRatePct=num(annualRatePct,'annualRatePct');gstRate=num(gstRate,'gstRate');
  const emi=price/months, r=annualRatePct/1200;
  const principal=r===0?price:emi*(1-Math.pow(1+r,-months))/r;
  const interest=price-principal, gstOnInterest=interest*gstRate/100;
  const feeWithGst=processingFee*(1+gstRate/100);
  const extra=gstOnInterest+feeWithGst+lostFullPayDiscount;
  return {emi:round2(emi),loanPrincipal:round2(principal),interestCancelledBySeller:round2(interest),
    gstOnInterest:round2(gstOnInterest),processingFeeWithGst:round2(feeWithGst),
    extraOverFullPay:round2(extra),totalOutflow:round2(price+extra),
    verdict:extra<=0?'TRULY_FREE':extra/price<0.02?'SMALL_HIDDEN_COST':'EMI_TRAP'};
}

/** Unit-price comparer: price per 100 units (g/ml/piece), cheaper pack + saving %. */
export function unitPriceCompare(a,b){
  const per100=x=>{const p=num(x.price,'price'),q=num(x.qty,'qty');if(q===0)throw new RangeError('qty must be > 0');return p/q*100};
  const pa=per100(a),pb=per100(b);
  const cheaper=pa===pb?'TIE':pa<pb?'A':'B';
  const savingPct=Math.max(pa,pb)===0?0:(1-Math.min(pa,pb)/Math.max(pa,pb))*100;
  return {per100A:round2(pa),per100B:round2(pb),cheaper,savingPct:round2(savingPct)};
}

/** WCAG 2.x relative-luminance contrast ratio (skill of the day, applied to palette). */
export function contrastRatio(hexA,hexB){
  const lum=h=>{const c=h.replace('#','');if(!/^[0-9a-f]{6}$/i.test(c))throw new RangeError('hex colour #rrggbb required');
    const f=i=>{const s=parseInt(c.slice(i,i+2),16)/255;return s<=0.03928?s/12.92:Math.pow((s+0.055)/1.055,2.4)};
    return 0.2126*f(0)+0.7152*f(2)+0.0722*f(4)};
  const [hi,lo]=[lum(hexA),lum(hexB)].sort((x,y)=>y-x);
  return round2((hi+0.05)/(lo+0.05));
}
export const inr=n=>'₹'+Number(n).toLocaleString('en-IN',{minimumFractionDigits:2,maximumFractionDigits:2});

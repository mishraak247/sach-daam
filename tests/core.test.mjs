import test from 'node:test';import assert from 'node:assert/strict';
import {truePrice,fakeDiscount,noCostEmi,unitPriceCompare,contrastRatio} from '../core.mjs';
import {STRINGS} from '../i18n.mjs';
// Known-value (worked examples cross-checked against published India no-cost-EMI math, 15-16% p.a.)
test('no-cost EMI ₹60,000/6mo/15%/₹199 fee: GST on interest ≈ ₹457, extra ≈ ₹692',()=>{
  const r=noCostEmi({price:60000,months:6,annualRatePct:15,processingFee:199});
  assert.equal(r.emi,10000);assert.ok(Math.abs(r.gstOnInterest-457.18)<1,r.gstOnInterest);
  assert.ok(Math.abs(r.extraOverFullPay-692)<2,r.extraOverFullPay);});
test('lost full-pay discount dominates EMI trap verdict',()=>{
  const r=noCostEmi({price:60000,months:6,annualRatePct:15,processingFee:199,lostFullPayDiscount:3000});
  assert.equal(r.verdict,'EMI_TRAP');assert.ok(r.extraOverFullPay>3600);});
test('true price: capped bank offer + coupon + delivery, GST breakup',()=>{
  const r=truePrice({mrp:10000,salePrice:6000,delivery:99,bankOfferPct:10,bankOfferCap:500,bankMinOrder:5000,coupon:200,gstRate:18});
  assert.equal(r.bankDiscount,500);assert.equal(r.payable,5399);assert.equal(r.claimedDiscountPct,40);
  assert.ok(Math.abs(r.priceExGst+r.gstInsidePrice-6000)<0.02);});
test('bank offer below min order does not apply',()=>{
  assert.equal(truePrice({mrp:2000,salePrice:1000,bankOfferPct:10,bankMinOrder:5000}).bankDiscount,0);});
test('fake discount: 70% claimed, 6% real = MRP theatre',()=>{
  const r=fakeDiscount({mrp:10000,salePrice:3000,usualPrice:3191});
  assert.equal(r.claimedDiscountPct,70);assert.ok(r.realDiscountPct>5&&r.realDiscountPct<7);});
test('price risen vs usual',()=>assert.equal(fakeDiscount({mrp:5000,salePrice:3000,usualPrice:2500}).verdict,'PRICE_RISEN'));
test('unit price: bigger pack can be worse (shrinkflation trap)',()=>{
  const r=unitPriceCompare({price:90,qty:400},{price:200,qty:800});
  assert.equal(r.per100A,22.5);assert.equal(r.cheaper,'A');});
test('WCAG contrast: black/white = 21, palette text passes AA 4.5',()=>{
  assert.equal(contrastRatio('#000000','#ffffff'),21);
  assert.ok(contrastRatio('#14213d','#fff8e7')>=4.5);assert.ok(contrastRatio('#ffffff','#0f766e')>=4.5);});
test('i18n parity EN/HI/MR',()=>{
  const keys=Object.keys(STRINGS.en).sort();
  for(const l of ['hi','mr'])assert.deepEqual(Object.keys(STRINGS[l]).sort(),keys);});
// Property tests (seeded, deterministic)
let seed=42;const rnd=()=>{seed=(seed*1103515245+12345)%2147483648;return seed/2147483648};
test('property: payable never negative, never exceeds sale+delivery',()=>{
  for(let i=0;i<500;i++){const sale=rnd()*100000,r=truePrice({mrp:sale+rnd()*50000,salePrice:sale,delivery:rnd()*500,bankOfferPct:rnd()*30,bankOfferCap:rnd()*2000,coupon:rnd()*5000});
    assert.ok(r.payable>=0&&r.payable<=sale+500+0.01);}});
test('property: EMI extra grows with tenure at same rate; instalments sum to price',()=>{
  let prev=-1;for(const m of [3,6,9,12,24]){const r=noCostEmi({price:60000,months:m,annualRatePct:16,processingFee:199});
    assert.ok(r.extraOverFullPay>prev);prev=r.extraOverFullPay;assert.ok(Math.abs(r.emi*m-60000)<0.1);}});
test('property: real discount <= claimed when usual <= MRP',()=>{
  for(let i=0;i<500;i++){const mrp=1000+rnd()*9000,usual=mrp*(0.3+rnd()*0.7),sale=usual*(0.5+rnd());
    const r=fakeDiscount({mrp,salePrice:sale,usualPrice:usual});assert.ok(r.realDiscountPct<=r.claimedDiscountPct+0.01);}});
test('invalid input throws, never silently computes',()=>{
  assert.throws(()=>truePrice({mrp:-1,salePrice:10}),RangeError);
  assert.throws(()=>noCostEmi({price:100,months:0,annualRatePct:10}),RangeError);
  assert.throws(()=>unitPriceCompare({price:10,qty:0},{price:10,qty:1}),RangeError);});

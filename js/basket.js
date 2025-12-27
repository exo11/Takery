'use strict';

class NutrientChart {
  
  constructor() {
    this.chart = document.querySelector('.nutrients-chart');
    this.segP = this.chart.querySelector('.donut-proteins-segment');
    this.segF = this.chart.querySelector('.donut-fats-segment');
    this.segC = this.chart.querySelector('.donut-carbs-segment');
    this.textCal = this.chart.querySelector('.chart-сalories-number');
    this.textP = this.chart.querySelector('.desc-proteins-text');
    this.textF = this.chart.querySelector('.desc-fats-text');
    this.textC = this.chart.querySelector('.desc-carbs-text');
  }

  sum(arr) {
    return arr.reduce((sObj, cObj) => {
      return {
        cal: sObj.cal + (Number(cObj.calories) * Number(cObj.count)),
        p: sObj.p + (Number(cObj.proteins) * Number(cObj.count)),
        f: sObj.f + (Number(cObj.fats) * Number(cObj.count)),
        c: sObj.c + (Number(cObj.carbs) * Number(cObj.count))
      };
    }, {cal: 0, p: 0, f: 0, c: 0});
  }

  segment({p, f, c}) {
    const shift = 25;
    const precentage = (pr, n, l) => pr * n / l;
    const long = p + f + c;
    let pr;
    
    if (f === 0 && c === 0 || p === 0 && c === 0 || p === 0 && f === 0) {
      pr = 100;
    } else if (p === 0 || f === 0 || c === 0) {
      pr = 98;
    } else {
      pr = 97;
    }

    const pl = precentage(pr, p, long);
    const fl = precentage(pr, f, long);
    const cl = precentage(pr, c, long); 
    const op = shift;
    const of = (100 - pl) + (shift - 1);
    const oc = f === 0 ? (100 - (pl + fl)) + (shift - 1) : (100 - (pl + fl)) + (shift - 2);

    return {
      p: {long: `${pl} ${100 - pl}`, offset: op},
      f: {long: `${fl} ${100 - fl}`, offset: of},
      c: {long: `${cl} ${100 - cl}`, offset: oc}
    };  

  }

  attribute(seg, obj) {
    seg.setAttribute('stroke-dasharray', obj.long);
    seg.setAttribute('stroke-dashoffset', obj.offset);
  }

  description(obj) {
    this.textCal.textContent = Math.round(obj.cal);
    this.textP.textContent = `- ${Math.round(obj.p)} г`;
    this.textF.textContent = `- ${Math.round(obj.f)} г`;
    this.textC.textContent = `- ${Math.round(obj.c)} г`;
  }

  render(arr) {
    const sumObj = this.sum(arr);
    const longObj = this.segment(sumObj);
    
    this.attribute(this.segP, longObj.p);
    this.attribute(this.segF, longObj.f);
    this.attribute(this.segC, longObj.c);
    
    this.description(sumObj);
  }

}

const CHART = new NutrientChart();

class Basket {
  
  constructor() {
    this.arr = [];
    this.basket = document.querySelector('.basket');
    this.row = this.basket.querySelector('.basket-content-row');
    this.basketBtn = this.basket.querySelector('.basket-btn');
    this.basketMBtnWrap = document.querySelector('.basket-m-btn-wrapper');
    this.basketMBtn = this.basketMBtnWrap.querySelector('.basket-m-btn');
    this.navLink = document.querySelector('.basket-link');
    this.headerClose = this.basket.querySelector('.basket-header-close');
    this.btnsPrice = document.querySelectorAll('.basket-btn-price');
    this.bCont = document.querySelector('.big-cont');
    this.productCards = document.querySelectorAll('.product-card');
    this.body = document.querySelector('.body');
    //this.primeCategories = document.querySelectorAll('.prime-category');
  }


  addProducts(obj, type = '') {
    const title = e('div', { 'class': 'col-5 basket-product-title-wrapper' },
      e('p', { 'class': 'basket-product-title' }, obj.title)
    );
    const count = e('div', { 'class': 'col-4 basket-product-count-wrapper' },
      e('button', { 'class': 'btn p-0 minus-btn', 'data-id': obj.id, 'data-sign': 'minus' }, '-'),
      e('div', { 'class': 'basket-product-count-circle' },
        e('div', { 'class': 'basket-product-count count-group', 'data-id': obj.id  }, `${obj.count}`)
      ),
      e('button', { 'class': 'btn p-0 plus-btn', 'data-id': obj.id, 'data-sign': 'plus' }, '+')
    );
    const price = e('div', { 'class': 'col-3 basket-product-price-wrapper' },
      e('p', { 'class': 'basket-product-price' }, `${obj.finalPrice * obj.count}`),
      e('span', {'class': 'ruble mt-n1 ml-1'}, '')
    );
    const minus = e('div', { 'class': 'col-4 basket-prime-minus-btn-wrapper' },
      e('span', { 'class': 'basket-prime-minus-btn prime-minus-btn', 'data-id': obj.id, 'data-sign': 'minus' }, 
        e('i', {'class': 'bi bi-x-circle' }, '')
      )
    );
    const childs = type === 'prime' ? 
      createElement(e('div', { 'class': 'row basket-product-row', 'data-id': obj.id }, title, price, minus)) :
        createElement(e('div', { 'class': 'row basket-product-row', 'data-id': obj.id }, title, count, price));
    //cart.add(obj.id, obj.count); // rufs
    this.row.appendChild(childs);
  }

  open() {
    this.basket.classList.add('basket-open');
    this.basketMBtnWrap.classList.add('basket-m-btn-show');
  }

  close() {
    this.basket.classList.remove('basket-open');
    this.basketMBtnWrap.classList.remove('basket-m-btn-show');
    this.basket.classList.remove('basket-show');
    this.btnsPrice.forEach(b => b.textContent = 0);
  }

  clean() {
    removeChilds(this.row);
  }

  toggle(evt) {
    evt.preventDefault();
    this.basket.classList.toggle('basket-show');
  }

  addPrice(arr) {
    const price = arr.reduce((sum, obj) => {
      return sum + (Number(obj.finalPrice) * Number(obj.count));
    }, 0);
     this.btnsPrice.forEach(b => b.textContent = price);
  }

  recalculate() {
    CHART.render(this.arr);
    this.addPrice(this.arr);
  }

  createObj(data, count) {
    return {
      id: data.id,
      title: data.title,
      price: data.price,
      finalPrice: data.finalPrice,
      calories: data.calories,
      proteins: data.proteins,
      fats: data.fats,
      carbs: data.carbs,
      count: count
    };  
  }

  counting(cards, obj, sign) {
    const btns = Array.from(cards).map(card => card.querySelector('.product-btn'));
    let quantity = Number(btns[0].dataset.quantity);
    if (sign === 'plus' && quantity > 0) {
      obj.count++;
      quantity--;
      quantity === 0 && cards.forEach(card => card.classList.add('ended-card'));
    } else if (sign === 'minus') {
      obj.count--;
      quantity++;
      quantity === 1 && cards.forEach(card => card.classList.remove('ended-card'));  
    }
    btns.forEach(btn => btn.dataset.quantity = quantity);
    return obj.count;
  }

  remove(arr, obj, row, nodes, cl) {
    BASKET.row.removeChild(row);
    arr.splice(arr.findIndex(o => o.id == obj.id), 1);
    nodes.forEach(node => node.classList.remove(cl));
    if (arr.length) {
      BASKET.recalculate();
    } else {
      BASKET.close();
    }
  }

  buy() {
    if (this.body.dataset.auth) {
      const preloader = document.querySelector('.preloader');
      preloader.classList.remove('peloader_invisible');
      window.scrollTo({top: 0});
      setTimeout(() => {
        this.bCont.classList.add('order-stage');
        preloader.classList.add('peloader_invisible');
      }, 1000);
      ORDER.begin();
    } else {
      $('#authStartModal').modal('show');
    }
  }
}

const BASKET = new Basket(); 

function addedProductHandler(evt) {
  const plus = evt.target.classList.contains('plus-btn');
  const minus = evt.target.classList.contains('minus-btn');
  if (plus || minus) {
    evt.preventDefault();
    const id = evt.target.dataset.id;
    const row = BASKET.row.querySelector(`.basket-product-row[data-id="${id}"]`);
    const counts = document.querySelectorAll(`.count-group[data-id="${id}"]`);
    const price = row.querySelector('.basket-product-price');
    const obj = BASKET.arr.find(i => i.id === id);
    const cards = document.querySelectorAll(`.added-card[data-id="${id}"]`);
    const sign = evt.target.dataset.sign;
    
    var added_products = document.querySelectorAll(`.basket-product-row[data-id="${id}"]`); //rufs
    var key = ''; //rufs
    if (added_products.length > 0 ) { //rufs
      added_products.forEach(c => key = c.dataset.id); //rufs
    } //rufs
    
    console.log(BASKET.arr); //rufs
    console.log(id); //rufs
    console.log(obj); //rufs
    console.log(added_products); //rufs
    
    const addText = obj => {
      counts.forEach(c => c.textContent = obj.count);
      price.textContent = `${obj.finalPrice * obj.count}`;
    }
    
    if (BASKET.counting(cards, obj, sign) === 0) {
      BASKET.remove(BASKET.arr, obj, row, cards, 'added-card');
      cart.remove(key); //rufs
      return;
    }
    cart.update(key, obj.count); //rufs
    addText(obj);
    BASKET.recalculate();
  }
}

function productsBtnHandler(evt) {
  if (evt.target.classList.contains('product-btn')) {
    evt.preventDefault();
    const {id, sign} = evt.target.dataset;
    const selectors = `.product-card[data-id="${id}"], .big-product-card[data-id="${id}"]`;
    const cards = document.querySelectorAll(selectors);
    const obj = BASKET.createObj(evt.target.dataset, 0);
    BASKET.counting(cards, obj, sign);
    BASKET.addProducts(obj);
    cart.add(obj.id, obj.count); // rufs
    BASKET.arr.push(obj);
    BASKET.open();
    BASKET.recalculate();
    cards.forEach(card => card.classList.add('added-card'));
  }
}

function productCardHandlers(evt) {
  const etc = evt.target.classList;
  if (etc.contains('product-btn')) {
    productsBtnHandler(evt);
  } else if (etc.contains('plus-btn') || etc.contains('minus-btn')) {
    addedProductHandler(evt);
  } 
}

function addAbsentCard(cards) {
  cards.forEach(card => {
    const btn = card.querySelector('.product-btn');
    if (btn.dataset.quantity === '0') {
      card.classList.add('absent-card');
    }
  });
}

function removeAddedCard(cards) {
  cards.forEach(card => {
    if (card.classList.contains('added-card')) {
      card.classList.remove('added-card');
    }
  });
}

document.addEventListener("DOMContentLoaded", () => {
  removeAddedCard(BASKET.productCards);
  addAbsentCard(BASKET.productCards);
  BASKET.basketBtn.addEventListener('click', BASKET.buy.bind(BASKET));
  BASKET.navLink.addEventListener('click', BASKET.toggle.bind(BASKET));
  BASKET.basketMBtn.addEventListener('click', BASKET.toggle.bind(BASKET));
  BASKET.headerClose.addEventListener('click', BASKET.toggle.bind(BASKET));
  BASKET.row.addEventListener('click', addedProductHandler);
  BASKET.productCards.forEach(card => card.addEventListener('click', productCardHandlers));
});

window.addEventListener("pageshow", () => removeAddedCard(BASKET.productCards));

/* PRIME-HANDLERS

function primeBtnHandler(evt) {
  if (evt.target.classList.contains('prime-category-btn')) {
    evt.preventDefault();
    const etd = evt.target.dataset;
    const cat = document.querySelector(`.prime-category[data-id="${etd.id}"]`);
    const obj = BASKET.createObj(etd, 1);
    BASKET.addProducts(obj, 'prime');
    BASKET.arr.push(obj);
    BASKET.open();
    BASKET.recalculate();
    cat.classList.add('added-prime-category');
  }
}

function primeMinusBtnHandler(evt) {
  if (evt.target.classList.contains('prime-minus-btn')) {
    evt.preventDefault();
    const id = evt.target.dataset.id;
    const row = BASKET.row.querySelector(`.basket-product-row[data-id="${id}"]`);
    const obj = BASKET.arr.find(i => i.id === id);
    const cat = document.querySelectorAll(`.added-prime-category[data-id="${id}"]`);

    var added_products = document.querySelectorAll(`.basket-product-row[data-id="${id}"]`); // rufs
    var key = ''; // rufs
    if (added_products.length > 0 ) { // rufs
      added_products.forEach(c => key = c.dataset.id); // rufs
    }
    
    console.log(BASKET.arr); // rufs
    console.log(id); // rufs
    console.log(obj); // rufs
    console.log(added_products); // rufs

    BASKET.remove(BASKET.arr, obj, row, cat, 'added-prime-category');
    cart.remove(key); // rufs
  }
}

function primeCategoriesHandlers(evt) {
  const etc = evt.target.classList;
  if (etc.contains('prime-category-btn')) {
    primeBtnHandler(evt);
  } else if (etc.contains('prime-minus-btn')) {
    primeMinusBtnHandler(evt);
  }
}

document.addEventListener("DOMContentLoaded", () => {
  BASKET.row.addEventListener('click', primeMinusBtnHandler);
  BASKET.primeCategories.forEach(cat => cat.addEventListener('click', primeCategoriesHandlers));
});

*/
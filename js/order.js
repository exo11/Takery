'use strict';

class Bonus {
  
  constructor() {
    this.navNode = document.querySelector('.nav-bonus-number');
    this.wrapper = document.querySelector('.order-bonus-wrapper');
    this.number = this.wrapper.querySelector('.order-bonus-number');
    this.checkbox = this.wrapper.querySelector('#bonusCheck');
    this.listWrappers = document.querySelectorAll('.order-list-bonus-wrapper');
    this.listSums = document.querySelectorAll('.order-list-bonus-sum');
    this.orderlistPrices = document.querySelectorAll('.order-list-price');
    this.bonus = 0;
  }

  begin(price) {
    const userBonus = Number(this.navNode.dataset.bonus);
    const amount = price - 1;
    if (userBonus > 0) {
      const bonus = userBonus < amount ? userBonus : amount; 
      this.bonus = this.number.textContent = bonus;
    } else {
      this.wrapper.classList.add('d-none');
    }
  }

  query(bonus) {
    postQuery('extension/total/reward/reward', `reward=${JSON.stringify(bonus)}`)
      .then(response => response.json())
      .then(obj => console.log(obj))
      .catch(err => console.log(err));
  }

  clear() {
    this.query(0);
    this.checkbox.checked = false;
    this.wrapper.classList.remove('d-none');
    this.listWrappers.forEach(w => w.classList.add('d-none'));
  }

  change() {
    const price = Number(this.orderlistPrices[0].textContent);
    if (this.checkbox.checked) {
      this.query(this.bonus);
      this.listWrappers.forEach(lw => lw.classList.remove('d-none'));
      this.listSums.forEach(ls => ls.textContent = this.bonus);
      this.orderlistPrices.forEach(olp => olp.textContent = price - this.bonus);
    } else {
      this.query(0);
      this.listWrappers.forEach(w => w.classList.add('d-none'));
      this.orderlistPrices.forEach(olp => olp.textContent = price + this.bonus);
    }
  }

  order(price) {
    this.begin(price);
    this.checkbox.checked && this.change();
  }

}

const BONUS = new Bonus();

class Order {
  
  constructor() {
    this.oCont = document.querySelector('.order');
    this.listBodys = document.querySelectorAll('.order-list-body');
    this.sListLink = document.querySelector('.order-small-list-link');
    this.listPrices = document.querySelectorAll('.order-list-price');
    this.dCont = document.querySelector('.order-delivery');
    this.payBtn = document.querySelector('.order-pay-btn');
    this.inPhone = document.querySelector('.auth-order-start');
    this.comment = document.querySelector('#orderComment');
    this.optionalWrapper = document.querySelector('.order-optional');
    this.cutlery = document.querySelector('#cutleryCheck');
    this.saltPepper = document.querySelector('#saltPepperCheck');
    this.errorWrapper = document.querySelector('.order-error-wrapper');
    this.errorText = document.querySelector('.order-error-text');
    this.returnBtn = document.querySelector('.order-return');
    this.changeReturnBtn = document.querySelector('.och-return-btn');
    this.payMethodBtn = document.querySelector('.order-pay-method');
    this.changesWrapper = document.querySelector('.order-changes-wrapper');
    this.pCodeWrapper = document.querySelector('.order-promocode-wrapper');
    this.pCodeTitle = document.querySelector('.order-promocode-title-wrapper');
    this.pCodeLink = document.querySelector('.order-promocode-link');
    this.pCodeInput = document.querySelector('.order-promocode-input');
    this.pCodeBtn = document.querySelector('.order-promocode-btn');
    this.pCodeDisSum = document.querySelectorAll('.order-promocode-discount-sum');
    this.crossoutPrices = document.querySelectorAll('.order-price-crossout');
    this.homePage = document.querySelector('.home-body');
    this.paymethod = 'rbs';
    this.optionalArr = [];
    this.discount = 0;
    this.oPrice = 0;
    this.bPrice = 0;
  }

  addOrderProducts(obj) {
    const title = e('div', { 'class': 'col-5 order-product-title-wrapper' },
      e('p', { 'class': 'order-product-title' }, obj.title)
    );
    const count = e('div', { 'class': 'col-4 order-product-count-wrapper' },
      e('div', { 'class': 'order-product-count' }, `${obj.count}`)
    );
    const price = e('div', { 'class': 'col-3 order-product-price-wrapper' },
      e('p', { 'class': 'order-product-price' }, `${obj.finalPrice * obj.count}`),
      e('span', {'class': 'ruble mt-n1 ml-1'}, '')
    );
    this.listBodys.forEach(body => {
      body.appendChild(createElement(e('div', 
        { 'class': 'row order-product-row', 'data-id': obj.id },
        title, count, price
      )));
    });
  }

  addPrice(nodes, price) { 
    nodes.forEach(node => node.textContent = price);
  }

  addListPrice(price) { 
    this.addPrice(this.listPrices, price);
  }

  addDiscountPrice(price) { 
    this.addPrice(this.pCodeDisSum, price);
  }

  addCrossoutPrice() { 
    this.addPrice(this.crossoutPrices, this.bPrice + this.oPrice);
  }

  addSumDiscount(discount) {
    this.addDiscountPrice(discount);
    this.addCrossoutPrice();
    this.oCont.classList.add('discount-sum-success');
  }

  clearSumDiscount() {
    this.discount = 0;
    this.oCont.classList.remove('discount-sum-success');
  }

  basketChanges(arr) {
    BASKET.clean();
    if (arr.length) {
      arr.forEach(obj => BASKET.addProducts(obj));
      BASKET.recalculate();
    } else {
      BASKET.close();
    }
  }

  cardChanges(obj) {
    const cards = document.querySelectorAll(`.added-card[data-id="${obj.id}"]`);
    cards.forEach(card => {
      const btn = card.querySelector('.product-btn');
      const count = card.querySelector('.p-card-count');
      if (obj.count === 0) {
        card.classList.remove('added-card');
        card.classList.remove('ended-card');
        card.classList.add('absent-card');
      } 
      count.textContent = obj.count;
      btn.dataset.quantity = 0;
    });
  }

  modalChanges(obj) {
    let text;
    if (obj.count === 0) {
      text = e('div', {'class': 'order-changes-text'}, `Товар "${obj.title}"`, 
        e('span', {'class': 'och-danger-text'}, ' закончился ',
          e('i', {'class': 'bi bi-emoji-frown'})
        )
      );
    } else {
      text = e('div', {'class': 'order-changes-text'}, `Товар "${obj.title}"`, 
        e('span', {'class': 'och-danger-text'}, ` осталось только ${obj.count} шт.`)
      );
    }
    const card = document.querySelector(`.product-card[data-id="${obj.id}"]`);
    const src = card.querySelector(`.card-img-top`).getAttribute('src');
    const node = e('div', {'class': 'order-changes-row my-2'}, 
      e('img', {'class': 'order-changes-img border mr-2', 'src': src}),
      text
    );
    this.changesWrapper.appendChild(createElement(node));
  }

  changes(arr, obj) {
    const {status, products: changes} = obj;
    if (status === 'changes') {
      removeChilds(this.changesWrapper);
      arr.forEach(product => {
        const found = changes.find(o => `${o.id}` === product.id);
        if (found && found.count < product.count) {
          product.count = found.count;
          this.cardChanges(found);
          this.modalChanges(product);
        }
      });
      BASKET.arr = arr.filter(obj => obj.count > 0);
      this.basketChanges(BASKET.arr);
      this.bPrice = Number(BASKET.btnsPrice[0].textContent);
      $('#orderChangesModal').modal('show');
    }
  }

  existence(arr) {
    const queryArr = arr.map(obj => ({id: obj.id, count: obj.count}));
    const type = this.homePage ? 'home' : 'office';
    fetch(`index.php?route=checkout/${type}_order/existence`, {
      method: "POST",
      headers: {"Content-type": "application/x-www-form-urlencoded"},
      body: `request=${JSON.stringify(queryArr)}`
    }).then(response => response.json())
      .then(obj => {
        console.log(obj);
        this.changes(arr, obj);
        if (obj.discount) {
          this.discount = Math.round(obj.discount);
          this.addSumDiscount(this.discount);
        }
        const price = (this.bPrice + this.oPrice) - this.discount;
        this.addListPrice(price);
        BONUS.begin(price);
        BASKET.arr.forEach(obj => this.addOrderProducts(obj)); 
      })
      .catch(err => console.log(err));
  }

  begin() {
    this.bPrice = Number(BASKET.btnsPrice[0].textContent);
    this.pCodeInput.value = '';
    this.listBodys.forEach(b => removeChilds(b));
    this.existence(BASKET.arr);
  }

  showError(text = '') {
    const errCl = this.errorWrapper.classList;
    text ? errCl.add('order-error-show') : errCl.remove('order-error-show');
    this.errorText.textContent = text;
  }

  returnBtnHandler() {
    BASKET.bCont.classList.remove('order-stage');
    this.showError();
    this.clearPromoCode();
    this.clearSumDiscount();
    this.optionalClear();
    BONUS.clear();
  }

  changeReturnBtnHandler() {
    $('#orderChangesModal').modal('hide');
    this.returnBtnHandler();
  }

  sListLinkHandler(evt) {
    evt.preventDefault();
    this.oCont.classList.toggle('small-list-show');
  }

  optionalAddPrice(code) {
    if (code) {
      this.promoCodeQuery();
    } else {
      const price = (this.bPrice + this.oPrice) - this.discount;
      this.addListPrice(price);
      this.discount > 0 && this.addCrossoutPrice();
      BONUS.order(price);
    }
  }

  optionalList(checkbox, action) {
    const nodes = this.oCont.querySelectorAll('.order-list-optional');
    nodes.forEach(node => {
      const wrap = node.querySelector(`.order-list-${checkbox}-wrapper`);
      if (action === 'add') {
        this.optionalWrapper.classList.add(`order-${checkbox}-row-visible`);
        node.classList.add('border-bottom');
        wrap.classList.add('order-list-optional-visible');
      } else if (action === 'remove') {
        this.optionalWrapper.classList.remove(`order-${checkbox}-row-visible`);
        wrap.classList.remove('order-list-optional-visible');
        if (!node.querySelector('.order-list-optional-visible')) {
          node.classList.remove('border-bottom');
        }
      }
    });
  }
  
  optionalRemove(checkbox, obj) {
    this.optionalArr.splice(this.optionalArr.findIndex(o => o.id == obj.id), 1);
    this.optionalList(checkbox, 'remove');
    this.oCont.querySelector(`#${checkbox}`).checked = false;
  }

  optionalCounting(sign, obj) {
    const count = this.oCont.querySelector(`.order-optional-count[data-id="${obj.id}"]`);
    const prices = this.oCont.querySelectorAll(`.order-optional-price[data-id="${obj.id}"]`);
    const price = obj.finalPrice;
    if (sign === 'plus') {
      count.dataset.count = count.textContent = Number(count.dataset.count) + 1;
      this.oPrice += Number(price);
      obj.count++;
    } else if (sign === 'minus') {
      count.dataset.count = count.textContent = Number(count.dataset.count) - 1;
      this.oPrice -= Number(price);
      obj.count--;
    }
    if (Number(price) > 0) {
      prices.forEach(pr => pr.textContent = Number(price) * Number(count.dataset.count));
    }
    return obj.count;
  }

  optionalCheckboxHandler(evt) {
    const etc = evt.target.classList;
    if (etc.contains('order-optional-checkbox')) {
      const etd = evt.target.dataset;
      const obj = BASKET.createObj(etd, 0);
      const code = this.oCont.classList.contains('promocode-success');
      this.optionalCounting(etd.sign, obj);
      this.optionalArr.push(obj);
      cart.add(obj.id, obj.count); // rufs
      this.optionalList(evt.target.id, 'add');
      this.optionalAddPrice(code);
    }
  }

  optionalBtnHandler(evt) {
    const etc = evt.target.classList;
    if (etc.contains('order-optional-btn')) {
      const etd = evt.target.dataset;
      const obj = this.optionalArr.find(i => i.id === etd.id);
      const code = this.oCont.classList.contains('promocode-success');
      if (this.optionalCounting(etd.sign, obj) === 0) {
        this.optionalRemove(etd.checkbox, obj);
        cart.remove(obj.id); //rufs
      } else {
        cart.update(obj.id, obj.count); //rufs
      }
      this.optionalAddPrice(code);
    }
  }

  optionalClear() {
    this.optionalArr.forEach(obj => {
      const node = this.oCont.querySelector(`.order-optional-checkbox[data-id="${obj.id}"]`);
      const checkbox = node.id;
      const count = this.oCont.querySelector(`.order-optional-count[data-id="${obj.id}"]`);
      count.dataset.count = 0;
      this.optionalList(checkbox, 'remove');
      this.oCont.querySelector(`#${checkbox}`).checked = false;
      cart.remove(obj.id);
    });
    this.optionalArr = [];
    this.oPrice = 0;
  }

  showPromoCode(evt) {
    evt.preventDefault();
    this.pCodeWrapper.classList.add('order-promocode-show');
  }

  promoCodeQuery() {
    const code = this.pCodeInput.value;
    const price = encodeURIComponent(JSON.stringify((this.bPrice + this.oPrice) - this.discount));
    const arr = BASKET.arr.concat(this.optionalArr);
    const products = encodeURIComponent(JSON.stringify(arr));
    fetch('index.php?route=extension/total/coupon/coupon', {
      method: "POST",
      headers: {"Content-type": "application/x-www-form-urlencoded"},
      body: `code=${code}&price=${price}&products=${products}`
    }).then(response => response.json())
      .then(obj => {
        if (obj.status) {
          console.log(obj);
          this.addListPrice(obj.price);
          this.addDiscountPrice((this.bPrice + this.oPrice) - parseInt(obj.price));
          this.addCrossoutPrice();
          BONUS.order(obj.price);
          this.oCont.classList.add('promocode-success');
        } else {
          console.log(obj);
          this.oCont.classList.add('promocode-error');
        }
      })
      .catch(err => console.log(err));
  }

  clearPromoCode() {
    const price = (this.bPrice + this.oPrice) - this.discount;
    this.addListPrice(price);
    this.oCont.classList.remove('promocode-success');
    this.oCont.classList.remove('promocode-error');
    this.discount > 0 && this.addSumDiscount(this.discount);
    BONUS.order(price);
  }

}

const ORDER = new Order();
document.addEventListener("DOMContentLoaded", () => {
  BONUS.checkbox.addEventListener('change', BONUS.change.bind(BONUS));
  ORDER.sListLink.addEventListener('click', ORDER.sListLinkHandler.bind(ORDER));
  ORDER.returnBtn.addEventListener('click', ORDER.returnBtnHandler.bind(ORDER));
  ORDER.pCodeLink.addEventListener('click', ORDER.showPromoCode.bind(ORDER));
  ORDER.pCodeBtn.addEventListener('click', ORDER.promoCodeQuery.bind(ORDER));
  ORDER.pCodeInput.addEventListener('input', ORDER.clearPromoCode.bind(ORDER));
  ORDER.changeReturnBtn.addEventListener('click', ORDER.changeReturnBtnHandler.bind(ORDER));
  ORDER.optionalWrapper.addEventListener('change', ORDER.optionalCheckboxHandler.bind(ORDER));
  ORDER.optionalWrapper.addEventListener('click', ORDER.optionalBtnHandler.bind(ORDER));
  ORDER.cutlery.checked = ORDER.saltPepper.checked = false;
});
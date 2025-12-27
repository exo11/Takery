'use strict';

class BigCard {
  
  constructor() {
    this.card = document.querySelector('.big-product-card');
    this.imageWrapper = this.card.querySelector('.bpc-img-wrapper');
    this.imageCircleWrapper = this.card.querySelector('.bpc-img-circle-wrapper');
    this.brand = this.card.querySelector('.big-product-card-brand');
    this.title = this.card.querySelector('.big-product-card-title');
    this.weight = this.card.querySelector('.big-product-card-weight');
    this.proteins = this.card.querySelector('.big-product-card-proteins-text');
    this.fats = this.card.querySelector('.big-product-card-fats-text');
    this.carbs = this.card.querySelector('.big-product-card-carbs-text');
    this.calories = this.card.querySelector('.big-product-card-calories-text');
    this.structureTitle = this.card.querySelector('.big-product-card-structure-title');
    this.structure = this.card.querySelector('.big-product-card-structure-text');
    this.descriptionTitle = this.card.querySelector('.big-product-card-description-title');
    this.description = this.card.querySelector('.big-product-card-description-text');
    this.priceWrapper = this.card.querySelector('.big-product-card-price-wrapper');  
    this.starsWrapper = this.card.querySelector('.big-product-card-stars-wrapper');
    this.starWrappers = this.card.querySelectorAll('.big-product-card-star-wrapper');
    this.infoTexts = this.card.querySelectorAll('.big-product-card-nutrients-info-text');
    this.errorText = this.card.querySelector('.big-product-card-error-text');
    this.btnWrapper = this.card.querySelector('.big-product-card-btn-wrapper');
    this.auth = document.querySelector('.body').dataset.auth;
    this.clArr = ['added-card', 'favorites-product', 'ended-card'];
    this.day = JSON.parse(document.querySelector('.body').dataset.userNutrients);
    this.precentage = (d,n) => `~ ${Math.round((n / d) * 100)}%`;
  }

  addText(data) {
    this.brand.textContent = data.brand;
    this.title.textContent = data.title;
    this.weight.textContent = `${data.weight} ${data.weightUnit} `;
    if (data.calories > 0) this.weight.textContent += `(${Math.round(data.calories)} ккал)`;
    this.proteins.textContent = `Белки: ${data.proteins} г ${this.precentage(this.day.proteins, data.proteins)}`;
    this.fats.textContent = `Жиры: ${data.fats} г ${this.precentage(this.day.fats, data.fats)}`;
    this.carbs.textContent = `Углеводы: ${data.carbs} г ${this.precentage(this.day.carbs, data.carbs)}`;
    this.calories.textContent = `Калории: ${data.calories} ккал ${this.precentage(this.day.calories, data.calories)}`;
    data.structure ? this.structure.textContent = data.structure : this.structureTitle.classList.add('d-none');
    data.description ? this.description.textContent = data.description : this.descriptionTitle.classList.add('d-none');
    
    this.infoTexts.forEach(t => {
      const m = t.dataset.nutrient === 'calories' ? ' ккал' : ' г';
      const n = this.day[t.dataset.nutrient] + m;
      t.textContent = `*Средняя суточная норма ${n} (Вскоре здесь будет учитываться ваша норма Prime).`;
    });
  }

  addImages(data) {
    const images = [data.image];
    //const addit = JSON.parse(data.addImages);
    const addit = [
      {popup: 'image/catalog/Goods/vkusvill/2290029436.jpg'},
      {popup: 'image/catalog/Goods/karavaevi/20352035.jpg'}
    ];
    
    if (addit) addit.forEach(obj => images.push(obj.popup));
    
    const img = url => e('img', {'class': 'big-product-card-img pb-0 pb-lg-2', 'src': url, 'alt': '...'});
    const cl = i => i > 0 ? 'bpc-img-circle' : 'bpc-img-circle bpc-img-circle-paint';
    const circle = i => e('div', {'class': cl(i)});
    
    const addChilds = (url, i, arr) => {
      this.imageWrapper.appendChild(createElement(img(url)));
      if (arr.length > 1) this.imageCircleWrapper.appendChild(createElement(circle(i)));
    };

    images.forEach((url, i, arr) => addChilds(url, i, arr));
  }

  addAtribute(data) {
    this.card.dataset.id = data.id;
    this.starsWrapper.dataset.id = data.id;
  }

  addClone(btn, price) {
    this.btnWrapper.appendChild(btn.cloneNode(true));
    this.priceWrapper.appendChild(price.cloneNode(true));
  }

  addClass(card) {
    this.clArr.forEach(cl => {
      if (card.classList.contains(cl)) this.card.classList.add(cl);
    });
  }

  paintStars(score) {
    this.starWrappers.forEach(w => {
      w.classList.remove('big-product-card-painted-star');
      if (w.dataset.userScore <= score) {
        w.classList.add('big-product-card-painted-star');
      }
    });
  }

  clean() {
    removeChilds(this.btnWrapper);
    removeChilds(this.priceWrapper);
    removeChilds(this.imageWrapper);
    removeChilds(this.imageCircleWrapper);
    this.imageWrapper.scrollLeft = 0;
    this.card.classList.remove('added-card');
    this.card.classList.remove('favorites-product');
    this.card.classList.remove('ended-card');
    this.infoTexts.forEach(t => t.style.maxHeight = t.style.marginBottom = null);
    this.errorText.classList.remove('big-product-card-error-text-show');
    this.structureTitle.classList.remove('d-none');
    this.descriptionTitle.classList.remove('d-none');
    this.structure.textContent = this.description.textContent = '';
  }

  hide(evt) { 
    evt.target.querySelector('.bpc-img-wrapper').scrollLeft = 0;
  }

  info(evt) {
	  const t = evt.target.parentNode.nextElementSibling;
	  if (t.style.maxHeight) {
	    t.style.maxHeight = t.style.marginBottom = null;
	  } else {
	    t.style.maxHeight = t.scrollHeight + "px";
	    t.style.marginBottom = "2px";
	  } 
	}

	score(evt) {
	  if (this.auth) {
	    const score = evt.target.dataset.userScore;
	    const id = evt.target.parentNode.dataset.id;
	    this.paintStars(score);
	    const btns = document.querySelectorAll(`.product-btn[data-id="${id}"]`);
	    btns.forEach(btn => btn.dataset.userScore = score);
	    const body = `product_id=${id}&rating=${score}`;
	    postQuery('product/product/write', body)
	     .then(response => response.json())
	     .then(obj => console.log(obj.result))
	     .catch(err => console.log(err));
	  } else {
	    this.errorText.classList.add('big-product-card-error-text-show');
	  }
	}

	scroll(evt) {
	  const imgs = evt.target.childNodes;
	  const cont = evt.target.parentNode;
	  const width = imgs[0].getBoundingClientRect().width;
	  const circles = cont.querySelectorAll('.bpc-img-circle');
	  circles.forEach(c => c.classList.remove('bpc-img-circle-paint'));
	  const i = Math.round(evt.target.scrollLeft / width);
	  circles[i].classList.add('bpc-img-circle-paint');
	}

	click(evt) {
	  const etc = evt.target.classList;
	  if (etc.contains('product-btn')) {
	    productsBtnHandler(evt); //basket.js
	  } else if (etc.contains('plus-btn') || etc.contains('minus-btn')) {
	    addedProductHandler(evt); //basket.js
	  } else if (etc.contains('big-product-card-star-wrapper')) {
	    this.score(evt);
	  } else if (etc.contains('big-product-card-info-circle')) {
	    this.info(evt);
	  }
	}

  update(evt) { 
    const abCl = evt.currentTarget.classList.contains('absent-card');
		const prCl = evt.target.classList.contains('product-btn');
		const plCl = evt.target.classList.contains('plus-btn');
		const mnCl = evt.target.classList.contains('minus-btn');
  
		if (!abCl && !prCl && !plCl && !mnCl) {
      const data = evt.currentTarget.querySelector('.product-btn').dataset;
      const pBtn = evt.currentTarget.querySelector('.p-card-btn-wrapper');
      const price = evt.currentTarget.querySelector('.product-card-price-wrapper');
      this.clean();
      this.addClass(evt.currentTarget);
      this.addAtribute(data);
      this.addText(data);
      this.addImages(data);
      this.addClone(pBtn, price);
      this.paintStars(data.userScore);
      setTimeout(() => {
        $('#bigProductCardModal').modal('show');
      }, 200);
    }
  }

}

const BIGCARD = new BigCard();

document.addEventListener("DOMContentLoaded", () => {
  BASKET.productCards.forEach(card => card.addEventListener('click', BIGCARD.update.bind(BIGCARD)));
  BIGCARD.card.addEventListener('click', BIGCARD.click.bind(BIGCARD));
  BIGCARD.imageWrapper.addEventListener('scroll', debounce(BIGCARD.scroll.bind(BIGCARD), 100));
  $('#bigProductCardModal').on('hide.bs.modal', BIGCARD.hide);
});
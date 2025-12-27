'use strict';

function primeCardsOffset() {
	const categorys = document.querySelectorAll('.prime-category');
	categorys.forEach(cat => {
		const row = cat.querySelector('.product-cards');
		const cols = row.querySelectorAll('.col');
		const rowWidth = row.clientWidth;
		const cards = row.querySelectorAll('.product-card');
		const cardsWidth = cards.length * cards[0].clientWidth;
		if (cardsWidth > rowWidth) {
			cat.classList.add('prime-products-cards-offset');
			const offset = (cardsWidth - rowWidth) / (cards.length - 1);
			const height = Math.max.apply(Math, Array.from(cards).map(c => c.offsetHeight));
			cols.forEach((col, i) => {
				col.style.left = (((cards[0].clientWidth - offset) * i)) + 'px';
				row.style.height = col.style.height = height + 'px';
			})
		} else {
			cat.classList.remove('prime-products-cards-offset');
		}
	});
}

function debounce(func, ms, now) {
	let onLast;
	return function() {
		const context = this;
    const args = arguments;
		const onFirst = now && !onLast;
		clearTimeout(onLast);
		onLast = setTimeout(() => {
			onLast = null;
      if (!now) func.apply(context, args);
		}, ms);
		if (onFirst) func.apply(context, args);
	}
}

function primeModals() {
	const data = document.querySelector('.prime-body').dataset;
	if (!data.auth) {
		$('#authStartModal').modal('show');
	} else if (!data.menu) {
		$('#targetModal').modal('show');
	} else if (data.menu === 'calculated') {
		$('#calcMenuModal').modal('show');
	} else if (!data.office) {
		$('#officeChoiceModal').modal('show');
	} else if (!data.prime) {
		$('#buyPrimeModal').modal('show');
	} 
}    

document.addEventListener("DOMContentLoaded", () => {
  primeCardsOffset();
  window.addEventListener('resize', debounce(primeCardsOffset, 500));
  primeModals();
});
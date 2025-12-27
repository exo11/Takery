'use strict';

class Calories {

	constructor() {
		this.user = {};
		this.row = document.querySelector('.cal-calc-row');
		this.form = this.row.querySelector('.cal-calc-form');
		this.gender = this.form.querySelector('#calcGender');
		this.age = this.form.querySelector('#calcAge');
		this.height = this.form.querySelector('#calcHeight');
	  this.weight = this.form.querySelector('#calcWeight');
		this.activity = this.form.querySelector('#calcActivity');
		this.activityRd = this.form.querySelectorAll('.calcActivityRadio');
		this.activityFG = this.form.querySelector('.cal-calc-activity-form-group');
		this.stateBtn = this.row.querySelector('.cal-calc-row-btn');
    this.howBtn = this.row.querySelector('.cal-calc-how-btn');
    this.howCurtainBtn = this.row.querySelector('.cal-calc-how-curtain-btn');
		this.againBtn = this.row.querySelector('.cal-calc-again-btn');
		this.beginBtn = this.row.querySelector('.cal-calc-begin-btn');
	  this.txtCurrents = this.row.querySelectorAll('.cal-calc-current-weight');
    this.txtIdeals = this.row.querySelectorAll('.cal-calc-ideal-weight');
		this.txtDiffs = this.row.querySelectorAll('.cal-calc-diff-weight');
		this.txtDiffWords = this.row.querySelectorAll('.cal-calc-diff-weight-word');
		this.txtCalories = this.row.querySelector('.cal-calc-standard-calories');
		this.lineNumbers = this.row.querySelectorAll('.cal-calc-line-number');
		this.line = this.row.querySelector('.cal-calc-line');
		this.lineSegments = this.row.querySelectorAll('.cal-calc-line-seg');
		this.cardsRow = this.row.querySelector('.cal-calc-cards-row');
		this.cards = this.cardsRow.querySelectorAll('.cal-calc-card');
		this.resultToday = this.row.querySelector('.cal-calc-result-today');
	}

	activityRadio() {
    this.activityRd.forEach(r => {
      if (r.checked) this.user.activity = r.value;
    });
  }

  addInvalid(el) {
    el.parentNode.classList.add('invalid-wrapper');
  }

  removeInvalid(el) {
    el.parentNode.classList.remove('invalid-wrapper');
  }

  inputHandler(evt) {
    const eti = evt.target.id;
    if (eti === 'calcAge' || eti === 'calcHeight' || eti === 'calcWeight') {
    	this.removeInvalid(evt.target);
    }
  }

  verify(user) {
    const {gender, age, height, weight, activity} = user;
    if (!gender) {
      this.addInvalid(this.gender);
    } else if (!age || (age.length <= 1 || age.length > 3)) {
      this.addInvalid(this.age);
    } else if (!height || (height.length <= 1 || height.length > 3)) {
      this.addInvalid(this.height);
    } else if (!weight || (weight.length <= 1 || weight.length > 3)) {
      this.addInvalid(this.weight);
    } else if (!activity) {
      this.addInvalid(this.activity);
    } else {
      return false;
    }
    return true; 
  }

  formHandler(evt) {
		const etc = evt.target.classList;
    if (evt.target.id === 'calcGender') {
      this.user.gender = this.gender.value;
      this.removeInvalid(evt.target);
    } else if (evt.target.id === 'calcAge') {
      this.user.age = this.age.value;
    } else if (evt.target.id === 'calcHeight') {
      this.user.height = this.height.value;
    } else if (evt.target.id === 'calcWeight') {
      this.user.weight = this.weight.value;
    } else if (evt.target.id === 'calcActivity') {
      this.user.activity = this.activity.value;
      this.removeInvalid(evt.target);
    } else if (etc.contains('calcActivityRadio')) {
    	this.activityRadio();
    } 
  }

  gen(m, f) {
		return this.user.gender === 'male' ? m : f;
	}

	formula(x, y) {
		return x + y * (0.393701 * this.user.height - 60);
	}

	broke({height}) {
		if (height < 155 || height > 185) return 0;
		return (height - 100) * this.gen(0.9, 0.85);
	}

	brokeBrug({height}) {
		return height - (height < 165 ? 100 : height > 175 ? 110 : 105);
	}

	brokeAge({age, height}) {
		return height - (age > 40 ? 100 : 110);
	}

	lorenco({age, height}) {
		if (age < 18 || (height < 140 || height > 220)) return 0;
		return (height - 100) - ((height - 150) / this.gen(4, 2));
	}

	potton({height}) {
		return height - 100 - height / this.gen(200, 100);
	}

	robinson() {
		return this.formula(this.gen(52, 49), this.gen(1.9, 1.7));
	}

	miller() {
		return this.formula(this.gen(56.2, 53.1), this.gen(1.41, 1.36));
	}

	hamvi() {
		return this.formula(this.gen(48, 45.5), this.gen(2.7, 2.2));
	}

	devin() {
		return this.formula(this.gen(50, 45.5), 2.3);
	}

	kreff({age, height}) {
		return (height - 100 + (age / 10)) * 0.9;
	}

	nagler() {
		return this.formula(this.gen(48, 45.3), this.gen(2.7, 2.27));
	}

	metro({age, height}) {
		if (age < 25 || age > 59) return 0;
		return 50 + 0.75 * (height - 150) + (age - 20) / 4;
	}

	calories({age, height, weight, activity}) {
		const ratio = {low: 1.2, middle: 1.462, high: 1.725};
		return ((10 * weight) + (6.25 * height) - (5 * age) + this.gen(5, -161)) * ratio[activity];
	}

	slim(x, y) {
    const c = x - y;
    const g = this.gen(1400, 1200);
		const cal = c < g ? g : c;
		const kg = (x - cal) / 256;
		return {cal: cal, month: kg};
	}

	calc() {
    const arr = [
      {n: 'broke', w: this.broke(this.user)},
      {n: 'brokeBrug', w: this.brokeBrug(this.user)},
      {n: 'brokeAge', w: this.brokeAge(this.user)},
      {n: 'lorenco', w: this.lorenco(this.user)},
      {n: 'potton', w: this.potton(this.user)},
      {n: 'robinson', w: this.robinson()},
      {n: 'miller', w: this.miller()},
      {n: 'hamvi', w: this.hamvi()},
      {n: 'devin', w: this.devin()},
      {n: 'kreff', w: this.kreff(this.user)},
      {n: 'nagler', w: this.nagler()},
      {n: 'metro', w: this.metro(this.user)}
		];
		
		const filter = arr.filter(obj => obj.w > 0);
    const ideal = filter.reduce((sum, obj) => sum + obj.w, 0) / filter.length;
	  const cal = this.calories(this.user);
		const diet = {
      comfort: this.slim(cal, 250),
      fast: this.slim(cal, 500),
      extrim: this.slim(cal, this.gen(1400, 1266))
		};
		
		return {
			weight: this.user.weight,
			ideal: ideal,
			diff: this.user.weight - ideal,
			calories: cal,
			diet: diet
		};

	}

	txt(obj, date) {
		const tc = (arr, num) => arr.forEach(node => node.textContent = num);
		const {weight, ideal, diff, calories} = obj;
		const word = diff >= 0 ? 'сбросить' : 'набрать';
		tc(this.txtCurrents, weight);
    tc(this.txtIdeals, Math.round(ideal));
    tc(this.txtDiffWords, word);
		tc(this.txtDiffs, Math.abs(Math.round(diff)));
		this.txtCalories.textContent = Math.round(calories);
		this.resultToday.textContent = date.today;
	}

	lnSegments(height, ideal) {
		const n2 = val => Number(val.toFixed(2));
    const ln = num => n2(Math.pow(height * 0.01, 2) * num);
    const nt = wgt => n2(wgt + 0.01);
		
		return [
		  {name: 'disadvantage', s: 0, f: ln(16)}, 
		  {name: 'standard', s: nt(ln(16)), f: n2(ideal)},
		  {name: 'excess', s: nt(ideal), f: ln(30)},
		  {name: 'obesity-one', s: nt(ln(30)), f: ln(35)},
		  {name: 'obesity-two', s: nt(ln(35)), f: ln(35) + 50}
		];
	}

	lnTxt(segments) {
		this.lineNumbers.forEach((n,i) => n.textContent = segments[i].f);
	}

	lnCircle(segments, weight) {
		const max = segments[segments.length - 1].f;
		
		const visible = (name, pr) => {
      this.lineSegments.forEach(seg => seg.classList.remove('cal-calc-line-circle-visible'));
      const segment = this.line.querySelector(`.cal-calc-line-${name}`);
      const circle = segment.querySelector('.cal-calc-line-circle');
      setTimeout(() => {
      	segment.classList.add('cal-calc-line-circle-visible');
        circle.style.left = pr;
      }, 100);
    };
		
		if (weight < max) {
      const obj = segments.find(seg => (weight >= seg.s && weight <= seg.f));
      const long = obj.f - obj.s;
      const dot = weight - obj.s;
      const precentage = `${Math.round((dot / long) * 100)}%`;
      visible(obj.name, precentage);
		} else {
		  visible('obesity-two', '99%');
		}
  }

  cardsDate() {
  	const monthArr = [
  	  'января',
  	  'февраля',
  	  'марта',
  	  'апреля',
  	  'мая',
  	  'июня',
  	  'июля',
  	  'августа',
  	  'сентября',
  	  'октября',
  	  'ноября',
  	  'декабря'
  	];
	  const day = 86400000;
  	const threeMonth = day * 90;
	  const date = new Date();
	  const time = date.getTime() + threeMonth;
	  const dt = new Date(time);
	  const today = `${date.getDate()} ${monthArr[date.getMonth()]}`;
	  const after = `${dt.getDate()} ${monthArr[dt.getMonth()]}`;
	  return {today: today, after: after};
  }

  cardsTxt(date, diet, weight) {
	  const after = date.after;
    
    const addTxt = card => {
      if (card.dataset.plan === 'none') return;
	    const {cal, month} = diet[card.dataset.plan];
	    const caloriesTxt = card.querySelector('.cal-calc-card-calories-txt');
	    const monthTxt = card.querySelector('.cal-calc-card-month-txt');
	    const threeMonthTxt = card.querySelector('.cal-calc-card-three-month-txt');
      const tmw = (weight - (month * 3)).toFixed(1);
	    const tm = (month * 3).toFixed(1);
	    caloriesTxt.textContent = Math.round(cal);
	    monthTxt.textContent = month.toFixed(1);
	    threeMonthTxt.textContent = `(к ${after}) Ваш вес составит ${tmw} кг (-${tm} кг)`;
	  };
	  
	  this.cards.forEach(card => addTxt(card));
  }

	state() {
    let st = Number(this.row.dataset.state);
    if (st === 0) {
      if (this.verify(this.user)) return;
      const calc = this.calc();
      const segments = this.lnSegments(this.user.height, calc.ideal);
      const date = this.cardsDate();
      this.txt(calc, date);
      this.lnTxt(segments);
      this.lnCircle(segments, calc.weight);
      this.cardsTxt(date, calc.diet, calc.weight);
    } else if (st === 2) {
    	if (!this.cardsRow.querySelector('.cal-calc-card-selected')) {
		    this.cardsRow.classList.add('cal-calc-cards-row-invalid');
		    return;
    	}
    }
    st < 3 && st++;
    this.row.dataset.state = st;
	}

	cardsBtn(evt) {
		if (!evt.target.classList.contains('cal-calc-card-btn')) return;
		const card = evt.target.parentNode;
		this.cardsRow.classList.remove('cal-calc-cards-row-invalid');
		this.cards.forEach(c => c.classList.remove('cal-calc-card-selected'));
		card.classList.add('cal-calc-card-selected');
		const content = card.querySelector('.cal-calc-card-content-wrapper');
		const wrap = this.row.querySelector('.cal-calc-result-card-content-wrapper');
		const clone = content.cloneNode(true);
		console.log(clone);
    removeChilds(wrap);
		wrap.appendChild(clone);
	}

	how() {
		this.row.classList.toggle('cal-calc-how-visible');
	}

	again() {
		this.row.dataset.state = 0;
	}

	activityRadioBegin() {
    if (getComputedStyle(this.activityFG).display === 'none') {
    	this.activityRadio();
    }
  }

}

const CALORIES = new Calories();

document.addEventListener("DOMContentLoaded", () => {
  CALORIES.form.addEventListener('change', CALORIES.formHandler.bind(CALORIES));
  CALORIES.form.addEventListener('input', CALORIES.inputHandler.bind(CALORIES));
  CALORIES.stateBtn.addEventListener('click', CALORIES.state.bind(CALORIES));
  CALORIES.howBtn.addEventListener('click', CALORIES.how.bind(CALORIES));
  CALORIES.howCurtainBtn.addEventListener('click', CALORIES.how.bind(CALORIES));
  CALORIES.againBtn.addEventListener('click', CALORIES.again.bind(CALORIES));
  CALORIES.cardsRow.addEventListener('click', CALORIES.cardsBtn.bind(CALORIES));
  CALORIES.activityRadioBegin();
});
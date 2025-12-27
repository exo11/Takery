'use strict';

class TargetModal {
  
  constructor() {
    this.bCont = document.querySelector('.big-cont');
    this.form = document.querySelector('.tmForm');
    this.gender = this.form.querySelectorAll('.tmGenderRadio');
    this.genderh = this.form.querySelectorAll('.tmGenderRadio');
    this.target = this.form.querySelectorAll('.tmTargetRadio');
    this.height = this.form.querySelector('#tmHeightSelect');
    this.heighth = this.form.querySelector('#tmHeightSelect');
    this.age = this.form.querySelector('#tmAgeSelect');
    this.ageh = this.form.querySelector('#tmAgeSelect');
    this.weight = this.form.querySelector('#tmWeightSelect');
    this.weighth = this.form.querySelector('#tmWeightSelect');
    this.activity = this.form.querySelector('#tmActivitySelect');
    this.activityh = this.form.querySelector('#tmActivitySelect');
    this.btn = this.form.querySelector('#tmBtn');
    this.profile = {};
  }

  verify(obj) {
    const {gender, target, height, age, weight, activity} = obj;
    let text = '';
    if (!gender) {
      text = 'Выбери свой пол';
    } else if (!target) {
      text = 'Выбери свою цель';
    } else if (!height) {
      text = 'Выбери свой рост';
    } else if (!age) {
      text = 'Выбери свой возраст';
    } else if (!weight) {
      text = 'Выбери свой вес';
    } else if (!activity) {
      text = 'Выбери уровень активности';
    } else {
      return true;
    }
    this.btn.classList.add('btn-danger');
    this.btn.textContent = text;
    return false; 
  }

  genderRadio() {
    this.gender.forEach(r => {
      if(r.checked) {
        this.profile.gender = r.value;
        this.profile.genderh = r;
      }
    });
  }

  targetRadio() {
    this.target.forEach(r => {
      r.parentNode.classList.remove('target-opacity');
      if (r.checked) {
        this.profile.target = r.value
      } else {
        r.parentNode.classList.add('target-opacity');
      }
    });
  }

  show() {
    $('#targetModal').modal('show');
  }

  hide() {
    $('#targetModal').modal('hide');
  }

  load() {
    if (this.form.dataset.auth === 'true') {
      if (this.form.dataset.gender) {
        this.gender.forEach(r => {
          if (r.value === this.form.dataset.gender) {
            r.checked = true;
            this.genderRadio();
          }
        });
        this.target.forEach(r => {
          if (r.value === this.form.dataset.target) {
            r.checked = true;
            this.targetRadio();
          }
        });
        this.profile.height = this.height.value = this.form.dataset.height;
        this.profile.age = this.age.value = this.form.dataset.age;
        this.profile.weight = this.weight.value = this.form.dataset.weight;
        this.profile.activity = this.activity.value = this.form.dataset.activity;
      } else {
        if (this.bCont.classList.contains('rations-cont')) this.show();
      }
    }
    console.log(this.profile);
  }

  formHandler(evt) {
    this.btn.classList.remove('btn-danger');
    this.btn.textContent = 'Оставить заявку на расчет';
    const etc = evt.target.classList;
    if (etc.contains('tmGenderRadio')) {
      this.genderRadio();
    } else if (etc.contains('tmTargetRadio')) {
      this.targetRadio();
    } else if (evt.target.id === 'tmHeightSelect') {
      this.profile.height = this.height.value;
      this.profile.heighth = this.height.dataset.id;
    } else if (evt.target.id === 'tmAgeSelect') {
      this.profile.age = this.age.value;
      this.profile.ageh = this.age.dataset.id;
    } else if (evt.target.id === 'tmWeightSelect') {
      this.profile.weight = this.weight.value;
      this.profile.weighth = this.weight.dataset.id;
    } else if (evt.target.id === 'tmActivitySelect') {
      this.profile.activity = this.activity.value;
      this.profile.activityh = this.activity.dataset.id;
    } 
  }

  btnHandler() {
    console.log(this.profile);
    if (this.verify(this.profile)) {
     /* const gn = encodeURIComponent(JSON.stringify(this.profile.gender));
      const tr = encodeURIComponent(JSON.stringify(this.profile.target));
      const hg = encodeURIComponent(JSON.stringify(this.profile.height));
      const ag = encodeURIComponent(JSON.stringify(this.profile.age));
      const wg = encodeURIComponent(JSON.stringify(this.profile.weight));
      const ac = encodeURIComponent(JSON.stringify(this.profile.activity));*/

      const gn = this.profile.gender;
      const tr = this.profile.target;
      const hg = this.profile.height;
      const ag = this.profile.age;
      const wg = this.profile.weight;
      const ac = this.profile.activity;
      var formd = new FormData(this.form);
      fetch("index.php?route=account/account/savetargets", {
        method: 'post',
        body: formd
       /* body: `gender=${gn}-${this.profile.genderh.dataset.id}&target=${tr}&height=${hg}-${this.profile.heighth}&age=${ag}-${this.profile.ageh}&weight=${wg}-${this.profile.weighth}&activity=${ac}-${this.profile.activityh}`*/
      }).then(response => response.json())
        .then(obj => {
          console.log(obj);
          if (obj.status === 'true') {
            this.hide();
            $('#calcMenuModal').modal('show');
            console.log(this.profile);
          } else if (obj.status === 'error') {
            console.log(obj.message); 
          }
        })
        .catch(function(err) {console.log(err)});
    }
  }

}

const TARGETMODAL = new TargetModal();

document.addEventListener("DOMContentLoaded", () => {
  TARGETMODAL.load.bind(TARGETMODAL)();
  TARGETMODAL.form.addEventListener('change', TARGETMODAL.formHandler.bind(TARGETMODAL));
  TARGETMODAL.btn.addEventListener('click', TARGETMODAL.btnHandler.bind(TARGETMODAL));
});
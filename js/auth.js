'use strict';

class Mask {

  numbers(val) {
    return val.replace(/\D/g, '');
  }

  format(num) {
    let f = '';
    num = num[0] === '9' ? num : num.slice(1);
    if (num.length > 0) f += '(' + num.substring(0, 3);
    if (num.length >= 4) f += ') ' + num.substring(3, 6);
    if (num.length >= 7) f += '-' + num.substring(6, 8);
    if (num.length >= 9) f += '-' + num.substring(8, 10);
    return f;
  }

  paste(evt) {
    const num = this.numbers(evt.target.value);
    const pasted = evt.clipboardData || window.clipboardData;
    if (pasted && /\D/g.test(pasted.getData('Text'))) {
      evt.target.value = num;
      return;
    }
  }

  input(evt) {
    const num = this.numbers(evt.target.value);
    const start = evt.target.selectionStart;
    if (!num) {
      evt.target.value = "";
      return;
    }
    if (evt.target.value.length != start) {
      if (evt.data && /\D/g.test(evt.data)) {
        evt.target.value = num;
      }  
      return;
    }
    evt.target.value = this.format(num);
  }

}

const MASK = new Mask();

class Auth {

  constructor() {
    this.phone = '';
    this.modalS = document.querySelector('#authStartModal');
    this.inputS = this.modalS.querySelector('.auth-input-start');
    this.btnS = this.modalS.querySelector('.auth-start-btn');
    this.modalF = document.querySelector('#authFinishModal');
    this.inputName = this.modalF.querySelector('#authName');
    this.inputSurname = this.modalF.querySelector('#authSurname');
    this.inputEmail = this.modalF.querySelector('#authEmail');
    this.inputF = this.modalF.querySelector('.auth-input-finish');
    this.btnF = this.modalF.querySelector('.auth-finish-btn');
    this.phoneCt = this.modalF.querySelector('.auth-phone-content');
    this.smsTimer = this.modalF.querySelector('.auth-sms-timer');
    this.smsTimerCt = this.modalF.querySelector('.auth-sms-timer-content');
    this.smsRepeat = this.modalF.querySelector('.auth-sms-repeat-link');
    this.chPhone = this.modalF.querySelector('.auth-change-phone-link');
    this.modalBodyF = this.modalF.querySelector('.auth-finish-modal-body');
    this.orAuth = document.querySelector('.order-auth');
    this.orInputS = this.orAuth.querySelector('.auth-order-start');
    this.orBtnS = this.orAuth.querySelector('.order-auth-btn');
    this.orErrorWrap = document.querySelector('.order-error-wrapper');
    this.orErrorText = document.querySelector('.order-error-text');
    this.authNav = document.querySelector('.auth-general-nav');
    this.prime = document.querySelector('.prime-body');
    this.body = document.querySelector('.body');
    this.timerId;
  }

  validate(evt) {
    if (evt.target.classList.contains('authIS')) {
      MASK.input(evt);
      const num = MASK.numbers(evt.target.value);
      const btn = evt.currentTarget.querySelector('.authBS');
      btn.disabled = ! /^9\d{9}$/.test(num); 
    }
  }

  addSmsTimer() {
    this.modalBodyF.classList.remove('sms-timer-show');
    this.smsTimer.textContent = '1:0';
    const checkSecond = s => s < 10 && s >= 0 ? '0' + s : s < 0 ? '59' : s;
    const startTimer = () => {
      let [min, sec] = this.smsTimer.textContent.split(/[:]+/);
      sec = checkSecond(sec - 1);
      sec == 59 && min--; 
      if (min < 0) {
        this.modalBodyF.classList.add('sms-timer-show');
        clearInterval(this.timerId);
      }
      this.smsTimer.textContent = `${min}:${sec}`;
    };
    clearInterval(this.timerId);
    this.timerId = setInterval(startTimer, 1000);
  }

  exist(ex) {
    this.modalF.classList.toggle('exist', ex === 'true');
  }

  requestCode() {
    const body = `phone=${encodeURIComponent(this.phone)}`;
    
    const reaction = obj => {
      console.log(obj);
      if (obj.status === 'accepted') {
        this.addSmsTimer();
        this.phoneCt.textContent = '+' + this.phone;
        this.exist(obj.exist);
        $('#authStartModal').modal('hide');
        $('#authFinishModal').modal('show');
      } else if (obj.status === 'error') {
        console.log(obj.message); 
      }
    };

    postQuery('account/login/getPassword', body)
      .then(response => response.json())
      .then(obj => reaction(obj))
      .catch(err => console.log(err));
  }

  btnRequest(evt) {
    if (evt.target.classList.contains('authBS')) {
      const input = evt.currentTarget.querySelector('.authIS');
      this.phone = `7${ MASK.numbers(input.value)}`;
      this.requestCode();
    }
  }

  autoRequest(evt) {
    MASK.input(evt);
    const num = MASK.numbers(evt.target.value);
    const bool = /^9\d{9}$/.test(num) && !sessionStorage.getItem('return');
    if (num.length === 10 && bool) {
      this.phone = `7${num}`;
      this.requestCode();
    }
  }

  changePhone(evt) {
    evt.preventDefault();
    $('#authFinishModal').modal('hide');
    $('#authStartModal').modal('show');
  }

  addProfile(obj) {
    const profile = this.authNav.querySelector('.profile-link-name');
    profile.textContent = obj.firstname.toUpperCase();
    this.authNav.classList.add('profile-visible');
  }

  addBonus(obj) {
    const wrapper = document.querySelector('.nav-bonus-wrapper');
    const number = wrapper.querySelector('.nav-bonus-number');
    number.dataset.bonus = number.textContent = obj.points;
    wrapper.classList.remove('d-none');
  }

  addInvalid(input) {
    input.parentNode.classList.add('invalid-wrapper');
  }

  removeInvalid(evt) {
    evt.target.parentNode.classList.remove('invalid-wrapper');
  }
  
  addUserScore(arr) {
    const btns = Array.from(document.querySelectorAll('.product-btn'));
    arr.forEach(obj => {
      const btn = btns.find(b => b.dataset.id === obj.id);
      if (btn) btn.dataset.userScore = obj.score; 
    });  
  }
  
  addOrderIcebox(id) {
    const select = document.querySelector('#orderIcebox');
    if (select) select.value = id;
  }

  orderAuth(obj) {
    if (this.orInputS) {
      this.orInputS.dataset.auth = obj.phone;
      this.orInputS.value = String(obj.phone).slice(1);
      this.orInputS.setAttribute('readonly', true);
      this.orInputS.parentNode.classList.add('disabled-wrapper');
      this.orBtnS.disabled = true;
      this.orErrorWrap.classList.remove('order-error-show');
      this.orErrorText.textContent = '';
    }
  }

  addAuth(evt) {
    evt.preventDefault();
    const phone = this.phone;
    const code = this.inputF.value;
    const name = this.inputName.value;
    const surname = this.inputSurname.value;
    const email = emailPattern.test(this.inputEmail.value) ? this.inputEmail.value : '';
    const exist = this.modalF.classList.contains('exist');

    if ((exist) || (!exist && name && surname && email)) {
      const p = encodeURIComponent(phone);
      const c = encodeURIComponent(code);
      const n = encodeURIComponent(name);
      const s = encodeURIComponent(surname);
      const e = encodeURIComponent(email);
      const body = `phone=${p}&user_code=${c}&user_name=${n}&user_surname=${s}&user_email=${e}`;

      const reaction = obj => {
        console.log('auth', obj);
        if (obj.status === 'true') {
          if (this.prime) {
            window.location.href = 'index.php?route=product/prime';
          } else {
            this.addProfile(obj.info);
            this.addBonus(obj.info);
            $('#authFinishModal').modal('hide');
            this.body.dataset.auth = obj.info.phone;
            this.body.dataset.userIcebox = obj.info.friedge_id;
            this.orderAuth(obj.info);
            if (exist) {
              this.addOrderIcebox(obj.info.friedge_id);
              this.addUserScore(obj.info.rating);
            }
          }
        } else if (obj.status === 'error') {
          this.addInvalid(this.inputF);
        }
      };

      postQuery('account/login/auth', body)
        .then(response => response.json())
        .then(obj => reaction(obj))
        .catch(err => console.log(err));
    
    } else {
      if (!name) this.addInvalid(this.inputName);
      if (!surname) this.addInvalid(this.inputSurname);
      if (!email) this.addInvalid(this.inputEmail);
    }
  }

  inputCodeHandler(evt) {
    const length = evt.target.value.length;
    const exist = this.modalF.classList.contains('exist');
    if (length === 5 && exist) this.addAuth(evt);
  }

  triggerInputs() {
    if (!iOS()) {
      $('#authStartModal').on('shown.bs.modal', function () {
        $('#authStart').trigger('focus');
      });
      $('#authFinishModal').on('shown.bs.modal', function () {
        $('#authFinish').trigger('focus');
      });
    }
  }

  enterKeyHandler(evt) {
    if (evt.code === 'Enter') {
      if (this.modalS.classList.contains('show') && !this.btnS.disabled) {
        this.phone = `7${ MASK.numbers(this.inputS.value)}`;
        this.requestCode();
      } else if(this.modalF.classList.contains('show')) {
        this.addAuth(evt);
      }
    }
  }

}

const AUTH = new Auth();

document.addEventListener("DOMContentLoaded", () => {
  AUTH.modalS.addEventListener('input', AUTH.validate.bind(AUTH));
  AUTH.inputS.addEventListener('paste', MASK.paste.bind(MASK));
  AUTH.modalS.addEventListener('click', AUTH.btnRequest.bind(AUTH));
  if (AUTH.orInputS) {
    AUTH.orAuth.addEventListener('input', AUTH.validate.bind(AUTH));
    AUTH.orInputS.addEventListener('input', AUTH.autoRequest.bind(AUTH));
    AUTH.orInputS.addEventListener('paste', MASK.paste.bind(MASK));
    AUTH.orAuth.addEventListener('click', AUTH.btnRequest.bind(AUTH));
  }
  AUTH.smsRepeat.addEventListener('click', AUTH.requestCode.bind(AUTH));
  AUTH.chPhone.addEventListener('click', AUTH.changePhone);
  AUTH.inputF.addEventListener('input', AUTH.removeInvalid.bind(AUTH));
  AUTH.inputF.addEventListener('input', AUTH.inputCodeHandler.bind(AUTH));
  AUTH.inputName.addEventListener('input', AUTH.removeInvalid.bind(AUTH));
  AUTH.inputSurname.addEventListener('input', AUTH.removeInvalid.bind(AUTH));
  AUTH.inputEmail.addEventListener('input', AUTH.removeInvalid.bind(AUTH));
  AUTH.btnF.addEventListener('click', AUTH.addAuth.bind(AUTH));
  window.addEventListener('keyup', AUTH.enterKeyHandler.bind(AUTH));
  AUTH.triggerInputs();
});
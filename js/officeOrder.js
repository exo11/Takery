'use strict';

class OfficeOrder extends Order {
  
  constructor() {
    super();
    this.iceboxSelect = document.querySelector('#orderIcebox');
    this.icebox = document.querySelector('#icebox');
    this.userIceboxId = document.querySelector('.body').dataset.userIcebox;
  }

  iceboxSelectHandler(evt) {
    this.showError();
  }

  addUserIcebox(id) {
    const option = this.oCont.querySelector(`.order-icebox-option[value="${id}"]`);
    if (option) {
      option.setAttribute('selected', 'selected');
    }
  }
  
  iceboxHandler() { // rufs
    var but = $('#orderIcebox option:selected');
    var image = $(but).data('image');
    var name = $(but).data('name');
    console.log(name);
    console.log(image);
    $('#iceboxModal').find('.order-map-img').attr('src',image);
    $('#iceboxModalLabel').html(name);
    $('#iceboxModal').modal('show');
  }

  timeVerify() {
    const dt = new Date();
    const h = Number(dt.getHours());
    const d = Number(dt.getDay());
    const input = document.querySelector('.non-work-time-curtain-input');
    return ((h >= 9 && h < 18) && (d !== 6 && d !== 0)) || (input && input.dataset.code);
  }
  
  zeroVerify() {
    if (Number(this.listPrices[0].textContent) <= 0) {
      return (this.pCodeInput.value.toUpperCase() === 'SPISANIE01' && this.oCont.classList.contains('promocode-success'));
    } else {
      return true;
    }
  }
  
  verify(obj) {
    const {delivery, user} = obj;
    let text = ''; 
    if (!user.phone) {
      text = 'Вы не авторизованы';
    } else if (!delivery.office) {
      text = 'Выберите офис';  
    } else if (!delivery.icebox || delivery.icebox === '0') {
      text = 'Выберите холодильник';
    } else if (!this.paymethod) {
      text = 'Выберите оплату';
    } else if (!BASKET.arr.length) {
      text = 'Ваша корзина пуста';
    } else if (!this.zeroVerify()) {
      text = 'Что-то не то...';
    } else if (!this.timeVerify()) {
      text = 'Извините, мы уже закрылись';
    } else {
      return true;
    }
    this.showError(text);
    return false; 
  }

  pay() {
    const obj = { 
      products: BASKET.arr.concat(ORDER.optionalArr), 
      payment: this.paymethod,
      delivery: {
        office: this.oCont.dataset.office,
        icebox: this.iceboxSelect.value,
        comment: this.comment.value
      }, 
      user: { 
        phone: this.inPhone.dataset.auth 
      },
      discount: {
        promocode: this.pCodeInput.value,
        points: BONUS.checkbox.checked ? BONUS.bonus : 0
      }  
    };
    if (this.verify(obj)) {
      sessionStorage.setItem('return', 1);
      this.showError();
      document.querySelector('.preloader').classList.remove('peloader_invisible');
      fetch("index.php?route=checkout/checkout/customcheckout", {
        method: 'post',
        headers: {"Content-type": "application/x-www-form-urlencoded"},
        body: `order=${JSON.stringify(obj)}`
      }).then(response => response.json())
        .then(obj => {
          if (obj.status === 'true') {
            console.log(obj.status);
          } else if (obj.status === 'clearing') {
            window.location.href = 'index.php?route=product/office';
          } else if (obj.status === 'error') {
            document.querySelector('.preloader').classList.add('peloader_invisible');
            this.showError(obj.message);
            console.log(obj.message); 
          }
          if (obj.payment) { // rufs
            document.querySelector('.hiden_payment_info').innerHTML = obj.payment;
            var hiden_payment = document.querySelector('.hiden_payment_info');
            console.log(hiden_payment.querySelector('form'));
            hiden_payment.querySelector('form').submit();
          }
        })
        .catch(function(err) {console.log(err)});
    }
  }
}

const OFFICEORDER = new OfficeOrder();
document.addEventListener("DOMContentLoaded", () => {
  OFFICEORDER.addUserIcebox(OFFICEORDER.userIceboxId);
  OFFICEORDER.iceboxSelect.addEventListener('change', OFFICEORDER.iceboxSelectHandler.bind(OFFICEORDER));
  OFFICEORDER.payBtn.addEventListener('click', OFFICEORDER.pay.bind(OFFICEORDER));
  OFFICEORDER.icebox.addEventListener('click', OFFICEORDER.iceboxHandler);
});

window.addEventListener("pageshow", ()=> {
  if (sessionStorage.getItem('return')) {
    sessionStorage.removeItem('return');
    document.location.reload();
  }
});

 /*payBtnHandler(){ // rufs
    var but = event.target;
    var paym = but.dataset.value;
    this.paymethod = paym;
  }*/

  /*document.querySelectorAll('.order-pay-variant').forEach(function(item) {
    item.addEventListener('click',OFFICEORDER.payBtnHandler.bind(OFFICEORDER));
  });*/
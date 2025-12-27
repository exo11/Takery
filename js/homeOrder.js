'use strict';

class HomeOrder extends Order {
  
  constructor() {
    super();
    this.inDate = document.querySelector('#orderDate');
    this.inAddress = document.querySelector('#orderAddress');
    this.inEntrance = document.querySelector('#orderEntrance');
    this.inIntercom = document.querySelector('#orderIntercom');
    this.inFloor = document.querySelector('#orderFloor');
  }

  verify(obj) {
    const {user} = obj;
    let text = ''; 
    if (!user.phone) {
      text = 'Вы не авторизованы';
    } else if(!this.paymethod) {
      text = 'Выберите оплату';
    } else {
      return true;
    }
    this.showError(text);
    return false; 
  } 

  pay() {
    const obj = { 
      products: BASKET.arr, 
      delivery: {
        address: this.inAddress.value,
        date: this.inDate.value,
        entrance: this.inEntrance.value,
        intercom: this.inIntercom.value,
        floor: this.inFloor.value,
        comment: this.comment.value
      }, 
      user: { 
        phone: this.inPhone.dataset.auth 
      },
      discount: {
        promocode: this.pCodeInput.value
      }  
    };
    if (this.verify(obj)) {
      fetch("index.php?route=checkout/checkout/customcheckout", {
        method: 'post',
        headers: {"Content-type": "application/x-www-form-urlencoded"},
        body: `order=${JSON.stringify(obj)}`
      }).then(response => response.json())
        .then(obj => {
          if (obj.status === 'true') {
            console.log(obj.status); 
          } else if (obj.status === 'error') {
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

const HOMEORDER = new HomeOrder();
document.addEventListener("DOMContentLoaded", () => {
  HOMEORDER.payBtn.addEventListener('click', HOMEORDER.pay.bind(HOMEORDER));
});
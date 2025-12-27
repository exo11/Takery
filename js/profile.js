'use strict';

class ProfileForm {
  
  constructor() {
    this.form = document.querySelector('.profile-form');
    this.name = this.form.querySelector('#pfName');
    this.surname = this.form.querySelector('#pfSurname');
    this.phone = this.form.querySelector('#pfPhone');
    this.email = this.form.querySelector('#pfEmail');
    this.location = this.form.querySelector('#pfLocation');
    this.office = this.form.querySelector('#pfOffice');
    this.icebox = this.form.querySelector('#pfIcebox');
    this.btn = this.form.querySelector('#pfBtn');
    this.formEls = this.form.querySelectorAll('.pf-form-el');
    this.profile = {
      name: this.name.value,
      surname: this.surname.value,
      phone: this.phone.value,
      email: this.email.value,
      location: this.location.value,
      office: this.office.value,
      icebox: this.icebox.value
    };
  }

  verify(obj) {
    const {name, surname, phone, email, location, office, icebox} = obj;
    let text = '';
    if (!name) {
      text = 'Укажите имя';
    } else if (!surname) {
      text = 'Укажите фамилию';
    } else if (!phone) {
      text = 'Укажите номер телефона';
    } else if (!email) {
      text = 'Укажите email';
    } else if (!location || location === '0') {
      text = 'Выберите магазин';  
    } else if (!office || office === '0') {
      text = 'Выберите офис';
    } else if (!icebox || icebox === '0') {
      text = 'Выберите холодильник';
    } else {
      return true;
    }
    this.btn.classList.add('btn-danger');
    this.btn.textContent = text;
    return false; 
  }

  formElHandler() {
    this.btn.classList.remove('btn-danger');
    this.btn.textContent = 'Сохранить';
  }

  addOptionTitles(arr) { 
    if (arr[0].name[0] === '$') {
      const crush = (letter, name) => {
        return arr.reduce((sum, obj) => {
          obj.name[1] === letter && sum.push({id: obj.id, name: obj.name.substr(2)});
          return sum;
        }, [{id: 'title', name: name}]);
      };
      return crush('B', 'БИЛАЙН').concat(crush('I', 'ИНГРАД'));
    } else {
      return arr;
    }
  }

  addOption(obj, node, type) {
    removeChilds(node);
    const bool = type === 'Office';
    const arr = bool ? obj.offices : this.addOptionTitles(obj.iceboxes);
    const uId = bool ? obj.office_id : obj.friedge_id;
    const pHl = bool ? {office_id: '0', name: 'ОФИСЫ'} : {id: '0', name: 'ХОЛОДИЛЬНИК'};
    
    arr.unshift(pHl);
    arr.forEach(box => {
      const id = bool ? box.office_id : box.id;
      const atr = id === '0' ? {'value': id, 'hidden': 'hidden'} :
        id === 'title' ? {'class': 'font-weight-bold dark-green', 'value': id, 'disabled': 'disabled'} :
          uId === id ? {'value': id, 'selected': 'selected'} : {'value': id};
      const option = e('option', atr, box.name);
      node.appendChild(createElement(option));
    });

    if (bool && arr.find(box => box.office_id === uId)) {
      this.addSelect(uId, 'Icebox');
    }
  }

  addSelect(id, type) {
    const cont = this.form.querySelector(`.pf${type}-cont`);
    
    if (Number(id) > 0) {
      const bool = type === 'Office';
      const body = bool ? `location_id=${Number(id)}` : `office_id=${JSON.stringify(Number(id))}`;
      const url = bool ? 'account/account/getoffices' : 'api/office/getfridges';
      const node = bool ? this.office : this.icebox;

      const reaction = obj => {
        console.log(obj);
        this.addOption(obj, node, type);
        cont.classList.add(`pf${type}-cont-visible`);
        if (bool) {
          this.profile.office = this.office.value;
        } else {
          this.profile.icebox = this.icebox.value;
        }
      };

      postQuery(url, body)
        .then(response => response.json())
        .then(obj => reaction(obj))
        .catch(err => console.log(err));

    } else {
      cont.classList.remove(`pf${type}-cont-visible`);
    }
  }

  locationHandler() {
    const icebox = this.form.querySelector('.pfIcebox-cont');
    icebox.classList.remove('pfIcebox-cont-visible');
    this.addSelect(this.location.value, 'Office'); 
    this.profile.icebox = this.icebox.value = '0';
  }
  
  formHandler(evt) {
    if (evt.target.id === 'pfName') {
      this.profile.name = this.name.value;
    } else if (evt.target.id === 'pfSurname') {
      this.profile.surname = this.surname.value;
    } else if (evt.target.id === 'pfEmail') {
      this.profile.email = emailPattern.test(this.email.value) ? this.email.value : '';
    } else if (evt.target.id === 'pfLocation') {
      this.profile.location = this.location.value;
      this.locationHandler();
    } else if (evt.target.id === 'pfOffice') {
      this.profile.office = this.office.value;
      this.addSelect(this.office.value, 'Icebox');
    } else if (evt.target.id === 'pfIcebox') {
      this.profile.icebox = this.icebox.value;
    }
    console.log(this.profile);
  }

  info() {
    $('#infoModal').modal('show');
    setTimeout(() => {$('#infoModal').modal('hide')}, 1000);
  }

  btnHandler() {
    if (this.verify(this.profile)) {
      const n = this.profile.name;
      const s = this.profile.surname;
      const e = this.profile.email;
      const p = this.profile.phone.slice(1);
      const l = this.profile.location;
      const o = this.profile.office;
      const i = this.profile.icebox;
      const body = `firstname=${n}&lastname=${s}&email=${e}&telephone=${p}&location_id=${l}&office_id=${o}&friedge_id=${i}`;
      
      const reaction = obj => {
        console.log(obj);
        if (obj.status === 'true') {
          this.info();
          console.log(this.profile);
        } else if (obj.status === 'error') {
          console.log(obj.message); 
        }
      };

      postQuery('account/account/save', body)
        .then(response => response.json())
        .then(obj => reaction(obj))
        .catch(err => console.log(err));
    }
  }

}

const PROFILEFORM = new ProfileForm();
document.addEventListener("DOMContentLoaded", () => {
  PROFILEFORM.addSelect(PROFILEFORM.location.dataset.location, 'Office');
  //PROFILEFORM.addSelect(PROFILEFORM.office.dataset.office, 'Icebox');
  PROFILEFORM.form.addEventListener('change', PROFILEFORM.formHandler.bind(PROFILEFORM));
  PROFILEFORM.btn.addEventListener('click', PROFILEFORM.btnHandler.bind(PROFILEFORM));
  PROFILEFORM.formEls.forEach(el => el.addEventListener('click', PROFILEFORM.formElHandler.bind(PROFILEFORM)));
});
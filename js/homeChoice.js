'use strict';

function homeChoice(node) {

  const dtBtnsWrapper = node.querySelector('.home-choice-date');
  const dtBtns = node.querySelectorAll('.home-choice-date-btn');
  const inAddress = node.querySelector('.home-choice-input-address');
  const btn = node.querySelector('.home-choice-modal-btn');
  const dateBlock = node.querySelector('.home-choice-date');
  const hChBtn = document.querySelector('.home-choice-btn');
  const hChLinks = document.querySelectorAll('.home-choice-link');
  const cNav = document.querySelector('.c-nav');
  const holidays = [
    '01.05.2021','02.05.2021','03.05.2021','08.05.2021','09.05.2021','10.05.2021',
    '12.06.2021','13.06.2021','14.06.2021','04.11.2021','05.11.2021','06.11.2021',
    '07.11.2021','31.12.2021','01.01.2022','02.01.2022','03.01.2022','04.01.2022',
    '05.01.2022','06.01.2022','07.01.2022','08.01.2022','09.01.2022','23.02.2022',
    '05.03.2022','06.03.2022','07.03.2022','08.03.2022','30.04.2022','01.05.2022',
    '02.05.2022','03.05.2022','07.05.2022','08.05.2022','09.05.2022','11.06.2022',
    '12.06.2022','13.06.2022','04.11.2022','05.11.2022','06.11.2022','01.01.2023'
  ];

  function addWorkDate(btns) {
    const day = 86400000;
    let date = new Date().getTime();
    const wD = ['Вс','Пн','Вт','Ср','Чт','Пт','Сб'];
    const dates = [];
    const doubleDigit = str => str.length === 1 ? 0 + str : str;
  
    while(dates.length < 3) {
      date += day;
      const dt = new Date(date);
      
      const holiday = holidays.find(h => {
        const d = doubleDigit(String(dt.getDate()));
        const m = doubleDigit(String(dt.getMonth() + 1));
        const y = dt.getFullYear();
        return h === `${d}.${m}.${y}`;
      });
      
      if (dt.getDay() !== 6 && dt.getDay() !== 0 && !holiday) {
        const d = doubleDigit(String(dt.getDate()));
        const m = doubleDigit(String(dt.getMonth() + 1));
        const w = wD[dt.getDay()];
        const y = dt.getFullYear();
        dates.push({
          text: `${d}.${m} ${w}`,
          date: `${d}.${m}.${y}`
        });
      }
    }

    btns.forEach(btn => {
      const text = btn.querySelector('.home-choice-date-btn-text');
      text.textContent = dates[btn.dataset.number].text;
      btn.dataset.date = dates[btn.dataset.number].date;
    });
    
  }

  addWorkDate(dtBtns);

  function dateBtnsHandler(evt) {
    if (evt.target.classList.contains('home-choice-date-btn')) {
      dtBtns.forEach(b => b.classList.remove('hc-date-btn-active'));
      evt.target.classList.add('hc-date-btn-active');
    }
  }

  function hChHandler(evt) {
    evt.preventDefault();
    const dateBtn = node.querySelector('.hc-date-btn-active');
    const date = dateBtn.dataset.date;
    const address = inAddress.value;
    if (date && address) {
     //const d = encodeURIComponent(JSON.stringify(date));
     //const a = encodeURIComponent(JSON.stringify(address));
      fetch("index.php?route=product/home/savedateaddress", {
        method: 'post',
        headers: {"Content-type": "application/x-www-form-urlencoded"},
        body: `date=${date}&address=${address}`
      }).then(() => window.location.href = 'index.php?route=product/home')
        .catch(function(err) {console.log(err)});
    } 
  }

  function hChLinksHandler(evt) {
    evt.preventDefault();
    $('#homeChoiceModal').modal('show');
  }

  if (!hChBtn.dataset.date || !hChBtn.dataset.address) {
    $('#homeChoiceModal').modal('show');
    cNav.style.display = 'none';
  } 

  if (dtBtnsWrapper.dataset.date) {
    dtBtns.forEach(btn => {
      if (dtBtnsWrapper.dataset.date === btn.dataset.date) {
        btn.classList.add('hc-date-btn-active');
      }
    });
  }

  function streetChoice(){ //rufs
    var input = event.target;
    /*$(input).suggestions({
        token: "bc2140d7e8794833741de7121774d4675b946071",
        type: "ADDRESS",
        onSelect: function(suggestion) {
            console.log(suggestion);
        }
    });*/
    $(input).autocomplete({
    'source': function(request, response) {
      $.ajax({
        url: 'index.php?route=product/home/autocompletestreet&filter_name=' + encodeURIComponent(request),
        dataType: 'json',
        success: function(json) {
          response($.map(json, function(item) {
            return {
              label: item['value'],
              value: item['value']
            }
          }));
        }
      });
    },
    'select': function(item) {
      inAddress.value = '';

      inAddress.value = item['value'];
    }
  });
  }

  btn.addEventListener('click', hChHandler);
  hChLinks.forEach(link => link.addEventListener('click', hChLinksHandler));
  dateBlock.addEventListener('click', dateBtnsHandler);
  inAddress.addEventListener('click', streetChoice);
}

document.addEventListener("DOMContentLoaded", () => {
  homeChoice(document.querySelector('#homeChoiceModal'));
});


/*function saveAddress(address) {
  fetch("/handlers/profile_handler.php", {
    method: 'post',
    headers: {"Content-type": "application/x-www-form-urlencoded"},
    body: `order_address=${address}`
  }).then(response => response.json())
    .then(obj => {
      if (obj.status === 'true') {
        console.log(obj.status); 
      } else if (obj.status === 'error') {
        console.log(obj.message); 
      }
    })
    .catch(err => console.log(err));
}*/











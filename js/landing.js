'use strict';

function landing(node) {

	const header = node.querySelector('.land-header');
	const navMob = header.querySelector('.land-nav-mob');
	const returnTopBtn = node.querySelector('.return-top-btn');
	const menuCont = node.querySelector('.land-main-menu');
	const addressCont = node.querySelector('.land-main-address');
	const contactsTitle = node.querySelector('.land-main-contacts-title');
	const officeLinks = node.querySelectorAll('.office-link');
	const modal = document.querySelector('#officeChoiceModal');
  const mBody = modal.querySelector('.modal-body');

	navMob.addEventListener('click', () => header.classList.toggle('nav-mob-open'));

	returnTopBtn.addEventListener('click', () => {
		window.scrollTo({
			top: 0, 
			behavior: 'smooth'
		});
	});

	window.addEventListener('scroll', () => {
	  returnTopBtn.hidden = pageYOffset < menuCont.getBoundingClientRect().bottom;
	});

	header.addEventListener('click', evt => {
		if (evt.target.classList.contains('contacts-link')) {
			evt.preventDefault();
			window.scrollTo({
				top: contactsTitle.getBoundingClientRect().top, 
				behavior: 'smooth'
			});
		}
	});

  officeLinks.forEach(link => link.addEventListener('click', evt => {
  	const top = addressCont.getBoundingClientRect().top;
    window.scrollTo({
    	top: top - 80 + window.scrollY, 
    	behavior: 'smooth'
    });
  }));

	function saveOffice(obj) {
  	saveOfficeQuery(obj)
      .then(() => sessionStorage.setItem('first', 1))
      .then(() => window.location.href = 'index.php?route=product/office')
      .catch(err => console.log(err));
  }

	function officeHandler(evt) {
    saveOffice(evt.currentTarget.dataset);
  }

  function addCard(obj, location, node) {
  	const {office_id: id, name, image, address} = obj;
  	
  	const imgAtr = {
  		'class':'col-6 col-sm-4 office-choice-img',
  		'style': `background-image: url(${image});`
  	};

  	const cardAtr = {
  		'class': 'card mb-3 shadow-sm office-choice-card',
  		'data-office': name,
  		'data-office_id': id,
  		'data-location_id': location
  	};
  	
  	const col = e('div', {'class': 'col-6 col-sm-8'}, 
		  e('div', {'class': 'card-body pl-0'},
	      e('h5', {'class': 'card-title'}, name),
	      e('p', {'class': 'card-text'}, address),
	      e('span', {'class': 'card-link'},
				  e('small', {'class': 'text-info office-choice-card-link'}, 'Выбрать')
	      )
		  )
    );
    
    const img = e('div', imgAtr);
    const row = e('div', {'class': 'row mx-0'}, img, col);
    const card = createElement(e('div', cardAtr, row));

    card.addEventListener('click', officeHandler);
		node.appendChild(card);
  }

	function addOffices(evt) {
    if (evt.target.classList.contains('address-btn')) { 
			const location = evt.target.dataset.location_id;
			const body = `location_id=${location}`;

			const reaction = obj => {
        if (obj.offices.length === 1) {
				  const {office_id, name, location_id} = obj.offices[0];
					saveOffice({office_id: office_id, office: name, location_id: location_id});
        } else {
        	removeChilds(mBody); 
	        obj.offices.forEach(office => addCard(office, location, mBody));
	        $('#officeChoiceModal').modal('show');
        }
      };
			
			postQuery('account/account/getoffices', body)
        .then(response => response.json())
        .then(obj => reaction(obj))
        .catch(err => console.log(err));		
    }
  }

  addressCont.addEventListener('click', addOffices);
  
  const animation = () => {
	  const entry = en => en.forEach(ch => ch.isIntersecting && ch.target.classList.add('element-show'));
		const observer = new IntersectionObserver(entry, {threshold: [0.01]});
		const elements = document.querySelectorAll('.element-animation');
		elements.forEach(el => observer.observe(el));
  };

  animation();
	
}

document.addEventListener("DOMContentLoaded", () => {
  landing(document.querySelector('.landing-body'));
  document.querySelector('.preloader').classList.add('peloader_invisible');
});
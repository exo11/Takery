'use strict';

function officeChoice(node) {

  const cards = node.querySelectorAll('.office-choice-card');
  const btn = document.querySelector('.office-choice-btn');
  const links = document.querySelectorAll('.office-choice-link');
  const cNav = document.querySelector('.c-nav');
  const prime = document.querySelector('.prime-body');

  function oChHandler(evt) {
    saveOfficeQuery(evt.currentTarget.dataset)
      .then(() => document.location.reload())  
      .catch(err => console.log(err));
  }

  function oChLinksHandler(evt) {
    evt.preventDefault();
    $('#officeChoiceModal').modal('show');
  }

  if (!btn.dataset.office && !prime) {
    $('#officeChoiceModal').modal('show');
    cNav.style.display = 'none';
  } 

  cards.forEach(card => card.addEventListener('click', oChHandler));
  links.forEach(link => link.addEventListener('click', oChLinksHandler));
}

document.addEventListener("DOMContentLoaded", () => {
  officeChoice(document.querySelector('#officeChoiceModal'));
});
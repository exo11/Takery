'use strict';

class Decoration {

  constructor() {
    this.header = document.querySelector('.header');
    this.gNav = document.querySelector('.general-nav-wrapper');
    this.gNavlinks = document.querySelectorAll('.general-nav-link');
    this.cNav = document.querySelector('.category-nav');
    this.bCont = document.querySelector('.big-cont');
    this.gNavH = this.gNav.getBoundingClientRect().height;
    this.cNavH = this.cNav.getBoundingClientRect().height;
    this.headerH = this.header.getBoundingClientRect().height;
    this.offset = this.gNavH + this.cNavH - 1;
    this.offsetTop = this.headerH - this.cNavH;
    this.anchors = document.querySelectorAll('.category-anchor');
    this.gnavAnchors = document.querySelectorAll('.g-nav-anchor');
  }

  smoothScroll(evt) {
    evt.preventDefault();
    let link = evt.currentTarget.dataset.link;
    let anchor = document.querySelector(link);
    let anchorTop = anchor.getBoundingClientRect().top;
    window.scrollTo({
      top: anchorTop - this.offset + window.scrollY,
      behavior: 'smooth'
    });
  }

  stickyOn() {
    this.gNav.classList.remove('fixed-g-nav');
    this.header.classList.add('fixed-header');
    this.bCont.style.paddingTop = this.headerH + 'px';
  }

  stickyOff() {
    this.gNav.classList.add('fixed-g-nav');
    this.header.classList.remove('fixed-header');
    this.bCont.style.paddingTop = '0px';
  }

  catNavSticky() {
    if (!this.bCont.classList.contains('order-stage')) {
      const scrolled = window.pageYOffset;
      if (scrolled > this.offsetTop - this.gNavH) { 
        this.stickyOn();
      } else if (scrolled < this.offsetTop - this.gNavH) {
        this.stickyOff();
      }
    }
  }

  linkDecorator() {
    this.gNavlinks.forEach(l => {
      if (this.bCont.dataset.link === l.dataset.link) {
        l.classList.add('active');
      }
    });
  }

}

const DECORATION = new Decoration();
document.addEventListener("DOMContentLoaded", () => {
  DECORATION.linkDecorator.bind(DECORATION)();
  DECORATION.anchors.forEach(a => a.addEventListener('click', DECORATION.smoothScroll.bind(DECORATION)));
  DECORATION.gnavAnchors.forEach(a => a.addEventListener('click', DECORATION.smoothScroll.bind(DECORATION)));
  //window.addEventListener('scroll', DECORATION.catNavSticky.bind(DECORATION));
});


class NavSlider {

  constructor() {
    this.wrap = document.querySelector('.nav-wrapper');
    this.nav = this.wrap.querySelector('.c-nav');
    this.items = this.nav.querySelectorAll('.nav-item');
    this.btnP = this.wrap.querySelector('.slider-prev');
    this.btnN = this.wrap.querySelector('.slider-next');
    this.w = this.wrap.getBoundingClientRect().width;
    this.n = this.sum();
    this.offset = 0;
    this.posInit = 0;
    this.touch = false;
  }

  detectMob() {
    const arrM = [
      /Android/i,
      /webOS/i,
      /iPhone/i,
      /iPad/i,
      /iPod/i,
      /BlackBerry/i,
      /Windows Phone/i
    ];
    return arrM.some(m => navigator.userAgent.match(m));
  }

  load() {
    if (this.detectMob()) {
      this.touch = true;
      this.nav.style.overflowX = 'auto';
    } else {
      this.sum() > this.w && this.btnN.classList.add('slider-nav-h');
    }
  }

  sum() {
    return Array.from(this.items).reduce((s, i) => {
      return s + i.getBoundingClientRect().width;
    }, 0);
  }

  next() {
    !this.touch && this.btnP.classList.add('slider-nav-h');
    if ((this.n / this.w) >= 2) {
      this.offset += this.w;
      this.n -= this.w;
    } else {
      this.offset = this.sum() - this.w;
      this.btnN.classList.remove('slider-nav-h');
    }
    this.nav.style.transform = `translateX(-${this.offset}px)`;
  }

  prev() {
    !this.touch && this.btnN.classList.add('slider-nav-h');
    if (this.offset > this.w) {
      this.offset -= this.w;
      this.n = this.n + this.w;
    } else {
      this.n = this.sum();;
      this.offset = 0;
      this.btnP.classList.remove('slider-nav-h');
    }
    this.nav.style.transform = `translateX(-${this.offset}px)`;
  }

  manual(evt) {
    evt.target.classList.contains('slider-prev') && this.prev();
    evt.target.classList.contains('slider-next') && this.next();
  }

  touchStart(evt) {
    if (!this.touch) {
      this.touch = true;
      this.btnN.classList.remove('slider-nav-h');
      this.nav.style.overflowX = 'auto';
    }
  }

}

const nwtInput = document.querySelector('.non-work-time-curtain-input');

function nwtInputHandler(evt) {
  if (evt.target.value === '7675') {
    //DECORATION.bCont.classList.remove('blur-3');
    evt.target.dataset.code = 1;  
    document.querySelector('.non-work-time-curtain').classList.add('d-none');
  }
}

const NAVSLIDER = new NavSlider();
document.addEventListener("DOMContentLoaded", () => {
  NAVSLIDER.load.bind(NAVSLIDER)();
  NAVSLIDER.wrap.addEventListener('click', NAVSLIDER.manual.bind(NAVSLIDER));
  document.addEventListener('touchstart', NAVSLIDER.touchStart.bind(NAVSLIDER));
  document.querySelector('.preloader').classList.add('peloader_invisible');
  if (nwtInput) {
    //DECORATION.bCont.classList.add('blur-3');
    nwtInput.addEventListener('input', nwtInputHandler);
  }
});

//window.addEventListener('load', () => {
  //document.querySelector('.preloader').classList.add('peloader_invisible');
//});
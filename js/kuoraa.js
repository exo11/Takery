'use strict';

const e = (name, props, ...childs) => ({name, props, childs});
 
function createElement(node) {
  if (typeof node === 'string') {
    return document.createTextNode(node);
  } else {
    const element = document.createElement(node.name);
    if (typeof node.props === 'object' && node.props !== null) {
      Object.keys(node.props).forEach(i => {
        element.setAttribute(i, node.props[i]);
      });
    }
    if (node.childs instanceof Array) {
      node.childs.forEach(child => {
        element.appendChild(createElement(child));
      });
    } 
    return element;
  }
} 

function removeChilds(node) {
  while(node.firstChild) {
    node.removeChild(node.firstChild);
  }
}

function debounce(func, ms, now) {
  let onLast;
  return function() {
    const context = this;
    const args = arguments;
    const onFirst = now && !onLast;
    clearTimeout(onLast);
    onLast = setTimeout(() => {
      onLast = null;
      if (!now) func.apply(context, args);
    }, ms);
    if (onFirst) func.apply(context, args);
  }
}

function qsDataId(node, cl, id) {
  const bool = Array.isArray(cl);
  const sel = str => `.${str}[data-id="${id}"]`;
  return bool ? node.querySelectorAll(cl.map(c => sel(c)).join()) : node.querySelector(sel(cl));
}

function postQuery(route, body) {
  return fetch(`index.php?route=${route}`, {
    method: 'post',
    headers: {"Content-type": "application/x-www-form-urlencoded"},
    body: body
  });
}

function saveOfficeQuery(obj) {
  const {office_id, office, location_id} = obj;
  const body = `office_id=${office_id}&office=${office}&location_id=${location_id}`;
  return postQuery('product/office/saveoffice', body);
}

const detectMob = () => [
  /Android/i,
  /webOS/i,
  /iPhone/i,
  /iPad/i,
  /iPod/i,
  /BlackBerry/i,
  /Windows Phone/i
].some(m => navigator.userAgent.match(m));


const iOS = () =>  [
  'iPad Simulator',
  'iPhone Simulator',
  'iPod Simulator',
  'iPad',
  'iPhone',
  'iPod'
].includes(navigator.platform) || (navigator.userAgent.includes("Mac") && "ontouchend" in document);

const emailPattern = /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
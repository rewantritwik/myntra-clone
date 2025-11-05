function toggleMobileMenu() {
  const nav = document.querySelector('.nav_bar');
  nav.classList.toggle('mobile-open');
}

document.addEventListener('DOMContentLoaded', () => {
  const container = document.querySelector('.bag-items-container');
  const priceFooter = document.querySelector('.price-footer .price-item-value');
  const priceHeader = document.querySelector('.price-header');
  const totalMrpElem = document.querySelector('.price-item-value');
  const discountElem = document.querySelector('.priceDetail-base-discount');

  function loadCart(){
    let cart = [];
    try{ cart = JSON.parse(localStorage.getItem('myntra_cart') || '[]'); }catch(e){ cart = []; }
    return cart;
  }

  function normalizeImagePath(p){
    if (!p) return '../images/1.jpg';
    try{
      if (/^https?:\/\//.test(p) || p.startsWith('/') || p.startsWith('../')) return p;
    }catch(e){}
    return '../' + p.replace(/^\.\//, '');
  }

  function render(){
    const cart = loadCart();
    container.innerHTML = '';
    if (!cart.length){
      container.innerHTML = '<div style="padding:24px">Your bag is empty.</div>';
    }

    let totalMrp = 0;
    let totalDiscount = 0;

    cart.forEach((item, idx) => {
      const price = Number(item.current_price || item.current || 0);
      const orig = Number(item.original_price || item.original || price);
      totalMrp += orig;
      totalDiscount += (orig - price);

      const div = document.createElement('div');
      div.className = 'bag-item-container';
      const imgSrc = normalizeImagePath(item.image || item.src || 'images/1.jpg');
          div.innerHTML = `
        <div class="item-left-part">
          <img class="bag-item-img" src="${imgSrc}" />
        </div>
        <div class="item-right-part">
          <div class="company">${item.company_name || item.company || ''}</div>
          <div class="item-name">${item.name || ''}</div>
          <div class="price-container">
            <span class="current-price">Rs ${price}</span>
            <span class="original-price">Rs ${orig}</span>
            <span class="discount-percentage">(${item.discount || 0}% OFF)</span>
          </div>
          <div class="return-period">
            <span class="return-period-days">14 days</span> return available
          </div>
          <div class="delivery-details">
            Delivery by <span class="delivery-details-days">2 business days</span>
          </div>
        </div>
        <div class="remove-from-cart" data-idx="${idx}">X</div>
      `;
      container.appendChild(div);
    });
    const itemsCount = cart.length;
    if (priceHeader) priceHeader.textContent = `PRICE DETAILS (${itemsCount} Items)`;
    const priceItems = document.querySelectorAll('.price-item .price-item-value');
    if (priceItems && priceItems.length >= 1) priceItems[0].textContent = `Rs ${totalMrp}`;
    if (discountElem) discountElem.textContent = `-Rs ${Math.round(totalDiscount)}`;
    const totalFooter = document.querySelector('.price-footer .price-item-value');
    if (totalFooter) totalFooter.textContent = `Rs ${Math.round(totalMrp - totalDiscount)}`;
    container.querySelectorAll('.remove-from-cart').forEach(btn => {
      btn.addEventListener('click', (e)=>{
        const idx = Number(btn.getAttribute('data-idx'));
        removeFromCart(idx);
      });
    });
  }

  function removeFromCart(idx){
    try{
      const cart = JSON.parse(localStorage.getItem('myntra_cart') || '[]');
      cart.splice(idx,1);
      localStorage.setItem('myntra_cart', JSON.stringify(cart));
      render();
      try{ window.opener && window.opener.postMessage({ type: 'myntra_update_counts' }, '*'); }catch(e){}
    }catch(e){ console.error(e); }
  }

  render();
});

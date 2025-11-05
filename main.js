
let cart = [];
let wishlist = [];
try{
  const rawCart = localStorage.getItem('myntra_cart');
  const rawWish = localStorage.getItem('myntra_wishlist');
  if (rawCart) cart = JSON.parse(rawCart);
  if (rawWish) wishlist = JSON.parse(rawWish);
}catch(e){ console.warn('Failed to read storage', e); }

function updateCounts(){
  const bagBadge = document.getElementById('bag-count');
  const wishBadge = document.getElementById('wishlist-count');
  if (bagBadge) bagBadge.textContent = cart.length;
  if (wishBadge) wishBadge.textContent = wishlist.length;
}

function addToCart(item) {
  cart.push(item);
  // persist
  try{ localStorage.setItem('myntra_cart', JSON.stringify(cart)); }catch(e){console.warn(e)}
  updateCounts();
  const bagBadge = document.getElementById('bag-count');
  if (bagBadge) { bagBadge.classList.add('pop'); setTimeout(()=>bagBadge.classList.remove('pop'),260); }
  try{ const n = document.createElement('div'); n.className='toast'; n.textContent=`Added ${item.company_name} to cart`; document.body.appendChild(n); setTimeout(()=>n.remove(),1400);}catch(e){}
}

function addToWishlist(item) {
  if (!wishlist.find(i => i.id === item.id)) {
    wishlist.push(item);
    try{ localStorage.setItem('myntra_wishlist', JSON.stringify(wishlist)); }catch(e){console.warn(e)}
    updateCounts();
    const wishBadge = document.getElementById('wishlist-count');
    if (wishBadge) { wishBadge.classList.add('pop'); setTimeout(()=>wishBadge.classList.remove('pop'),260); }
    try{ const n = document.createElement('div'); n.className='toast'; n.textContent=`Added ${item.company_name} to wishlist`; document.body.appendChild(n); setTimeout(()=>n.remove(),1400);}catch(e){}
  } else {
    try{ const n = document.createElement('div'); n.className='toast'; n.textContent=`${item.company_name} already in wishlist`; document.body.appendChild(n); setTimeout(()=>n.remove(),1200);}catch(e){}
  }
}

function buyNow(item) {
  updateCounts();
  alert(`Proceeding to checkout for ${item.company_name}...`);
}

function viewDetails(item) {
  alert(`Viewing details for ${item.company_name}\nPrice: ₹${item.current_price || item.current}\nDiscount: ${item.discount}% off`);
}

const itemsContainerElement = document.querySelector('.items_container');

if (!itemsContainerElement) {
  console.error('No .items_container element found');
} else {
  const dataItems = (typeof items !== 'undefined' && Array.isArray(items) && items.length)
    ? items
    : Array.from({ length: 6 }, (_, i) => ({
        id: String(100 + i + 1),
        image: 'images/1.jpg',
        rating: { stars: 4.5, noOfReviews: 1400 },
        company_name: 'HRX by Hrithik Roshan',
        current_price: 999,
        original_price: 1999,
        discount: 50,
      }));

  const formatReviews = (n) => (n >= 1000 ? (n / 1000).toFixed(1) + 'k' : String(n));

  itemsContainerElement.innerHTML = dataItems
    .map((item) => {
      const imgSrc = item.image || item.src || 'images/1.jpg';
      const stars = item.rating && item.rating.stars ? item.rating.stars : '';
      const reviews = item.rating && item.rating.noOfReviews ? formatReviews(item.rating.noOfReviews) : '';
      const ratingText = stars ? `${stars} ★${reviews ? ' | ' + reviews : ''}` : '';
      const company = item.company_name || item.company || '';
      const current = item.current_price != null ? `₹${item.current_price}` : (item.current || '');
      const original = item.original_price != null ? `₹${item.original_price}` : (item.original || '');
      const discount = item.discount != null ? `${item.discount}${typeof item.discount === 'number' ? '%' : ''} off` : (item.discount || '');

      return `
      <div class="item_container">
        <img class="item-image" src="${imgSrc}" alt="${company}">
        <div class="rating">${ratingText}</div>
        <div class="company-name">${company}</div>
        <div class="item_price">
          <span class="current-price">${current}</span>
          <span class="original-price">${original}</span>
          <span class="discount">${discount}</span>
        </div>
        <div class="item_actions">
          <button class="buy-now-button" data-item='${JSON.stringify(item)}'>Buy Now</button>
          <button class="add-to-bag-button" data-item='${JSON.stringify(item)}'>Add to Bag</button>
          <button class="wishlist-button" data-item='${JSON.stringify(item)}'>♡ Wishlist</button>
          <button class="view-details-button" data-item='${JSON.stringify(item)}'>View Details</button>
        </div>
      </div>
    `;
    })
    .join('');
  updateCounts();
 
  itemsContainerElement.addEventListener('click', (e) => {
    const button = e.target.closest('button');
    if (!button) return;
    const itemData = button.getAttribute('data-item');
    let item = null;
    try{ item = JSON.parse(itemData); }catch(e){
      const itemContainer = button.closest('.item_container');
      const itemIndex = Array.from(itemsContainerElement.children).indexOf(itemContainer);
      item = dataItems[itemIndex];
    }

    if (button.classList.contains('buy-now-button')) buyNow(item);
    else if (button.classList.contains('add-to-bag-button')) addToCart(item);
    else if (button.classList.contains('wishlist-button')) addToWishlist(item);
    else if (button.classList.contains('view-details-button')) viewDetails(item);
  });
}
const openWish = document.getElementById('open-wishlist');
const openBag = document.getElementById('open-bag');
if (openWish) openWish.addEventListener('click', ()=> window.location.href = 'pages/wishlist.html');
if (openBag) openBag.addEventListener('click', ()=> window.location.href = 'pages/bag.html');


window.addEventListener('message', (e)=>{
  if (e.data && e.data.type === 'myntra_update_counts') updateCounts();
});

// Filter functionality
const filtersSection = document.querySelector('.filters-section');
const filterOptions = document.querySelectorAll('.filter-options input[type="checkbox"]');
const clearAllBtn = document.querySelector('.clear-all');

// For mobile filter toggle
if (filtersSection) {
  filtersSection.addEventListener('click', (e) => {
    if (e.target.closest('.filters-header')) {
      filtersSection.classList.toggle('open');
    }
  });

  // Close filters when clicking outside
  document.addEventListener('click', (e) => {
    if (!filtersSection.contains(e.target)) {
      filtersSection.classList.remove('open');
    }
  });
}

// Filter items function
function filterItems() {
  const selectedFilters = {
    gender: Array.from(document.querySelectorAll('.filter-options input[type="checkbox"][value^="men"]:checked, .filter-options input[type="checkbox"][value^="women"]:checked, .filter-options input[type="checkbox"][value^="kids"]:checked')).map(cb => cb.value),
    categories: Array.from(document.querySelectorAll('.filter-options input[type="checkbox"][value^="t"]:checked, .filter-options input[type="checkbox"][value^="shirt"]:checked, .filter-options input[type="checkbox"][value^="jeans"]:checked, .filter-options input[type="checkbox"][value^="kurta"]:checked, .filter-options input[type="checkbox"][value^="dress"]:checked')).map(cb => cb.value),
    priceRange: Array.from(document.querySelectorAll('.filter-options input[type="checkbox"][value*="-"]:checked, .filter-options input[type="checkbox"][value$="+"]:checked')).map(cb => cb.value),
    colors: Array.from(document.querySelectorAll('.filter-options.colors input[type="checkbox"]:checked')).map(cb => cb.value)
  };

  const filteredItems = dataItems.filter(item => {
    // If no filters are selected in a category, consider it a match
    const matchesGender = selectedFilters.gender.length === 0 || selectedFilters.gender.some(g => 
      item.company_name.toLowerCase().includes(g) || 
      (item.category && item.category.toLowerCase().includes(g)));
    
    const matchesCategory = selectedFilters.categories.length === 0 || selectedFilters.categories.some(c => 
      item.company_name.toLowerCase().includes(c) || 
      (item.category && item.category.toLowerCase().includes(c)));
    
    const matchesPrice = selectedFilters.priceRange.length === 0 || selectedFilters.priceRange.some(range => {
      const price = item.current_price || item.current;
      if (range === '2000+') return price >= 2000;
      const [min, max] = range.split('-').map(Number);
      return price >= min && price <= max;
    });
    
    const matchesColor = selectedFilters.colors.length === 0 || selectedFilters.colors.some(c => 
      item.company_name.toLowerCase().includes(c) || 
      (item.color && item.color.toLowerCase().includes(c)));
    
    return matchesGender && matchesCategory && matchesPrice && matchesColor;
  });

  renderItems(filteredItems);
}

// Render items function
function renderItems(items) {
  itemsContainerElement.innerHTML = items
    .map((item) => {
      const imgSrc = item.image || item.src || 'images/1.jpg';
      const stars = item.rating && item.rating.stars ? item.rating.stars : '';
      const reviews = item.rating && item.rating.noOfReviews ? formatReviews(item.rating.noOfReviews) : '';
      const ratingText = stars ? `${stars} ★${reviews ? ' | ' + reviews : ''}` : '';
      const company = item.company_name || item.company || '';
      const current = item.current_price != null ? `₹${item.current_price}` : (item.current || '');
      const original = item.original_price != null ? `₹${item.original_price}` : (item.original || '');
      const discount = item.discount != null ? `${item.discount}${typeof item.discount === 'number' ? '%' : ''} off` : (item.discount || '');

      return `
      <div class="item_container">
        <img class="item-image" src="${imgSrc}" alt="${company}">
        <div class="rating">${ratingText}</div>
        <div class="company-name">${company}</div>
        <div class="item_price">
          <span class="current-price">${current}</span>
          <span class="original-price">${original}</span>
          <span class="discount">${discount}</span>
        </div>
        <div class="item_actions">
          <button class="buy-now-button" data-item='${JSON.stringify(item)}'>Buy Now</button>
          <button class="add-to-bag-button" data-item='${JSON.stringify(item)}'>Add to Bag</button>
          <button class="wishlist-button" data-item='${JSON.stringify(item)}'>♡ Wishlist</button>
          <button class="view-details-button" data-item='${JSON.stringify(item)}'>View Details</button>
        </div>
      </div>
    `;
    })
    .join('');
}

// Add event listeners to filter checkboxes
if (filterOptions) {
  filterOptions.forEach(option => {
    option.addEventListener('change', filterItems);
  });
}

// Clear all filters
if (clearAllBtn) {
  clearAllBtn.addEventListener('click', () => {
    filterOptions.forEach(option => {
      option.checked = false;
    });
    filterItems();
  });
}

// Filter search functionality
const filterSearch = document.getElementById('filterSearch');
if (filterSearch) {
  filterSearch.addEventListener('input', (e) => {
    const searchTerm = e.target.value.toLowerCase();
    document.querySelectorAll('.filter-group').forEach(group => {
      if (!group.classList.contains('filter-search')) {
        const labels = group.querySelectorAll('label');
        let hasMatch = false;
        
        labels.forEach(label => {
          const text = label.textContent.toLowerCase();
          if (text.includes(searchTerm)) {
            label.style.display = 'flex';
            hasMatch = true;
          } else {
            label.style.display = 'none';
          }
        });
        
        // Show/hide the entire filter group
        group.style.display = hasMatch || searchTerm === '' ? 'block' : 'none';
      }
    });
  });
}

// Login Modal Functionality
const profileButton = document.getElementById('profile-button');
const loginModal = document.getElementById('login-modal');
const closeModal = document.querySelector('.close-modal');
const continueBtn = document.querySelector('.continue-btn');

if (profileButton && loginModal) {
  profileButton.addEventListener('click', () => {
    loginModal.classList.add('show');
  });
}

if (closeModal && loginModal) {
  closeModal.addEventListener('click', () => {
    loginModal.classList.remove('show');
  });
}

if (loginModal) {
  // Close modal when clicking outside
  loginModal.addEventListener('click', (e) => {
    if (e.target === loginModal) {
      loginModal.classList.remove('show');
    }
  });

  // Form validation and submission
  const mobileInput = document.getElementById('login-mobile');
  const emailInput = document.getElementById('login-email');

  if (continueBtn && mobileInput && emailInput) {
    continueBtn.addEventListener('click', () => {
      const mobile = mobileInput.value;
      const email = emailInput.value;
      let isValid = true;
      
      // Basic validation
      if (!/^\d{10}$/.test(mobile)) {
        mobileInput.style.borderColor = '#ff3f6c';
        isValid = false;
      } else {
        mobileInput.style.borderColor = '#d4d5d9';
      }
      
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        emailInput.style.borderColor = '#ff3f6c';
        isValid = false;
      } else {
        emailInput.style.borderColor = '#d4d5d9';
      }
      
      if (isValid) {
        // Here you would typically make an API call to handle login/signup
        alert('Login successful!');
        loginModal.classList.remove('show');
      }
    });
  }
}


const navToggle = document.getElementById('nav-toggle');
const navBar = document.querySelector('.nav_bar');
if (navToggle && navBar){
  navToggle.addEventListener('click', ()=>{
    const open = navBar.classList.toggle('mobile-open');
    navToggle.setAttribute('aria-expanded', String(open));
  });

  navBar.addEventListener('click', (e)=>{
    if (e.target.tagName === 'A'){
      navBar.classList.remove('mobile-open');
      navToggle.setAttribute('aria-expanded','false');
    }
  });

  document.addEventListener('click', (e)=>{
    if (!navBar.contains(e.target) && !navToggle.contains(e.target)){
      navBar.classList.remove('mobile-open');
      navToggle.setAttribute('aria-expanded','false');
    }
  });
}

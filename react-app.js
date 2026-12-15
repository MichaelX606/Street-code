const { useState, useEffect, useRef } = React;

function ImagePopup({ image, title, onClose }) {
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="rv-popup-overlay" onClick={onClose}>
      <div className="rv-popup-box" onClick={(e) => e.stopPropagation()}>
        <button className="rv-popup-close" onClick={onClose}>✕</button>
        <img src={image} alt={title || 'Blank Verse'} />
        {title && <p className="rv-popup-caption">{title}</p>}
      </div>
    </div>
  );
}

function CartDrawer({ open, items, onClose, onRemove }) {
  if (!open) return null;
  const total = items.reduce((sum, item) => sum + item.price, 0);

  return (
    <div className="rv-popup-overlay" onClick={onClose}>
      <div className="rv-cart-drawer" onClick={(e) => e.stopPropagation()}>
        <div className="rv-cart-header">
          <h3>Your Bag ({items.length})</h3>
          <button className="rv-popup-close" style={{ position: 'static' }} onClick={onClose}>✕</button>
        </div>
        {items.length === 0 ? (
          <p className="rv-cart-empty">Your bag is empty.</p>
        ) : (
          <div className="rv-cart-list">
            {items.map((item, idx) => (
              <div className="rv-cart-item" key={idx}>
                <img src={item.image} alt={item.name} />
                <div className="rv-cart-info">
                  <h4>{item.name}</h4>
                  <p>${item.price}</p>
                </div>
                <button className="rv-cart-remove" onClick={() => onRemove(idx)}>Remove</button>
              </div>
            ))}
          </div>
        )}
        {items.length > 0 && (
          <div className="rv-cart-footer">
            <div className="rv-cart-total">
              <span>Total</span>
              <strong>${total}</strong>
            </div>
            <button className="rv-checkout-btn" onClick={() => alert('Checkout coming soon!')}>Checkout</button>
          </div>
        )}
      </div>
    </div>
  );
}

function BlankVerseController() {
  const [popup, setPopup] = useState(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [cartItems, setCartItems] = useState([]);
  const [toastMsg, setToastMsg] = useState('');
  const toastTimer = useRef(null);

  useEffect(() => {
    const bindImages = () => {
      document.querySelectorAll('img').forEach((img) => {
        if (img.closest('.rv-popup-overlay') || img.dataset.rvBound) return;
        img.dataset.rvBound = '1';
        img.style.cursor = 'zoom-in';
        img.addEventListener('click', (e) => {
          e.stopPropagation();
          setPopup({ image: img.src, title: img.alt || 'Blank Verse' });
        });
      });
    };

    const bindButtons = () => {
      document.querySelectorAll('.add-to-cart, .btn-add-cart, .btn-dark, .btn-black, .btn-outline-white').forEach((btn) => {
        if (btn.dataset.rvBound) return;
        const text = btn.textContent.toLowerCase();
        const isCartAction = text.includes('cart') || text.includes('shop now') || text.includes('shop collection') || text.includes('view');
        if (!isCartAction) return;
        btn.dataset.rvBound = '1';
        btn.addEventListener('click', (e) => {
          const card = btn.closest('.deal-card, .featured-card, .related-card, .arrival-card, .product-info');
          const imgEl = card ? card.querySelector('img') : document.querySelector('.hero-image, .main-image-wrap img');
          const name = btn.dataset.name || (card && card.querySelector('h2, h3, h4')?.textContent) || 'Blank Verse Piece';
          const priceText = card && card.querySelector('.price')?.textContent;
          const price = priceText ? parseInt(priceText.replace(/[^0-9]/g, ''), 10) || 120 : 120;
          const image = imgEl ? imgEl.src : 'STREET .jpeg';
          setCartItems((prev) => [...prev, { name, image, price }]);
          setCartOpen(true);
        });
      });
    };

    bindImages();
    bindButtons();
    const obs = new MutationObserver(() => { bindImages(); bindButtons(); });
    obs.observe(document.body, { childList: true, subtree: true });
    return () => obs.disconnect();
  }, []);

  return (
    <>
      {popup && <ImagePopup image={popup.image} title={popup.title} onClose={() => setPopup(null)} />}
      <CartDrawer open={cartOpen} items={cartItems} onClose={() => setCartOpen(false)} onRemove={(idx) => setCartItems((prev) => prev.filter((_, i) => i !== idx))} />
      {toastMsg && <div className="rv-toast show">{toastMsg}</div>}
    </>
  );
}

const rootEl = document.getElementById('react-controller') || document.body.appendChild(Object.assign(document.createElement('div'), { id: 'react-controller' }));
ReactDOM.createRoot(rootEl).render(<BlankVerseController />);
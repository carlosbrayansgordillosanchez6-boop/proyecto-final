// 1. Base de datos con las rutas de tus imágenes (Mantiene el orden de tu carpeta)
const productos = [
    { id: 1, nombre: 'Zapato Confort Urbano', precio: 1100, j_min: 'imagenes/1.jpg', j_may: 'imagenes/1.JPG', png: 'imagenes/1.png' },
    { id: 2, nombre: 'Bota Clásica de Cuero', precio: 1890, j_min: 'imagenes/2.jpg', j_may: 'imagenes/2.JPG', png: 'imagenes/2.png' },
    { id: 3, nombre: 'Zapato Ejecutivo Oxford', precio: 1350, j_min: 'imagenes/3.jpg', j_may: 'imagenes/3.JPG', png: 'imagenes/3.png' },
    { id: 4, nombre: 'Mocasín Casual Premium', precio: 980, j_min: 'imagenes/4.jpg', j_may: 'imagenes/4.JPG', png: 'imagenes/4.png' },
    { id: 5, nombre: 'Calzado Casual Elegante', precio: 1200, j_min: 'imagenes/5.jpg', j_may: 'imagenes/5.JPG', png: 'imagenes/5.png' },
    { id: 6, nombre: 'Zapato Elegante de Gala', precio: 1500, j_min: 'imagenes/6.jpg', j_may: 'imagenes/6.JPG', png: 'imagenes/6.png' }
];

let carrito = [];
let currentStep = 1;

window.onload = function() {
    renderizarProductos();
    configurarEventosModales();
};

// 2. Renderizar el catálogo intentando todas las extensiones posibles automáticamente
function renderizarProductos() {
    const contenedor = document.getElementById('productos-container') || document.getElementById('products-container');
    if (!contenedor) return;
    
    contenedor.innerHTML = '';
    productos.forEach(prod => {
        const tarjeta = document.createElement('div');
        tarjeta.className = 'product-card';
        
        // Aquí metemos las 3 opciones en el fondo por si una falla, Chrome usa la otra automáticamente
        tarjeta.innerHTML = `
            <div class="product-image-placeholder" style="position: relative; overflow: hidden; border-radius: 8px; height: 220px; background-color: #2a2e3d;">
                <div class="product-image" style="background-image: url('${prod.j_min}'), url('${prod.j_may}'), url('${prod.png}'); width: 100%; height: 100%; background-size: cover; background-position: center;"></div>
            </div>
            <div class="product-info">
                <h3 class="product-title">${prod.nombre}</h3>
                <p class="product-price">$${prod.precio.toFixed(2)}</p>
                <button class="btn-primary" id="btn-prod-${prod.id}">Agregar al carrito</button>
            </div>
        `;
        contenedor.appendChild(tarjeta);

        tarjeta.querySelector('.btn-primary').addEventListener('click', () => {
            agregarAlCarrito(prod.id);
        });
    });
}

// 3. Control y Gestión del Carrito
function agregarAlCarrito(id) {
    const producto = productos.find(p => p.id === id);
    const existe = carrito.find(p => p.id === id);
    if (existe) { existe.cantidad++; } else { carrito.push({ ...producto, cantidad: 1 }); }
    actualizarContadorCarrito();
}

function eliminarDelCarrito(id) {
    carrito = carrito.filter(p => p.id !== id);
    actualizarContadorCarrito();
}

function calcularTotal() { return carrito.reduce((total, p) => total + (p.precio * p.cantidad), 0); }

function actualizarContadorCarrito() {
    const totalUnidades = carrito.reduce((sum, p) => sum + p.cantidad, 0);
    const cartCount = document.getElementById('cart-count');
    if (cartCount) cartCount.textContent = totalUnidades;

    const cartItemsContainer = document.getElementById('cart-items-container');
    if (cartItemsContainer) {
        cartItemsContainer.innerHTML = '';
        if (carrito.length === 0) {
            cartItemsContainer.innerHTML = '<p style="text-align:center; padding:15px; color:#aaa;">Tu carrito está vacío.</p>';
        } else {
            carrito.forEach(p => {
                const itemRow = document.createElement('div');
                itemRow.style.display = 'flex';
                itemRow.style.justifyContent = 'space-between';
                itemRow.style.alignItems = 'center';
                itemRow.style.marginBottom = '12px';
                itemRow.innerHTML = `
                    <div>
                        <span style="font-weight:bold; color:#fff;">${p.nombre} (x${p.cantidad})</span>
                        <div style="color: #cef511; font-size: 0.9rem;">$${(p.precio * p.cantidad).toFixed(2)}</div>
                    </div>
                    <button onclick="eliminarDelCarrito(${p.id})" style="background:#dc3545; color:white; border:none; padding:5px 10px; border-radius:4px; cursor:pointer;">Eliminar</button>
                `;
                cartItemsContainer.appendChild(itemRow);
            });
        }
    }

    const cartTotalPrice = document.getElementById('cart-total-price');
    if (cartTotalPrice) cartTotalPrice.textContent = `$${calcularTotal().toFixed(2)}`;

    const btnProceedCheckout = document.getElementById('btn-proceed-checkout');
    if (btnProceedCheckout) btnProceedCheckout.disabled = carrito.length === 0;
}

// 4. Configuración de Modales
function configurarEventosModales() {
    const cartIcon = document.getElementById('cart-icon');
    const cartModal = document.getElementById('cart-modal');
    const closeCart = document.getElementById('close-cart');
    const btnProceedCheckout = document.getElementById('btn-proceed-checkout');
    const checkoutModal = document.getElementById('checkout-modal');
    const closeCheckout = document.getElementById('close-checkout');

    if (cartIcon && cartModal) cartIcon.addEventListener('click', () => cartModal.style.display = 'flex');
    if (closeCart && cartModal) closeCart.addEventListener('click', () => closeCart.style.display = 'none');
    
    if (btnProceedCheckout && checkoutModal && cartModal) {
        btnProceedCheckout.addEventListener('click', () => {
            cartModal.style.display = 'none';
            checkoutModal.style.display = 'flex';
            currentStep = 1;
            mostrarPasoFormulario(currentStep);
            prepararResumenPedido();
        });
    }

    if (closeCheckout && checkoutModal) closeCheckout.addEventListener('click', () => checkoutModal.style.display = 'none');

    const radioTarjeta = document.getElementById('pay-card');
    const radioCheques = document.getElementById('pay-check');
    if (radioTarjeta) radioTarjeta.addEventListener('change', () => toggleCamposPago('tarjeta'));
    if (radioCheques) radioCheques.addEventListener('change', () => toggleCamposPago('cheque'));

    const btnConfirmOrder = document.getElementById('btn-confirm-order');
    if (btnConfirmOrder) btnConfirmOrder.addEventListener('click', finalizarCompra);
}

// 5. Flujo Multi-paso
function mostrarPasoFormulario(paso) {
    document.querySelectorAll('.checkout-step-panel').forEach(panel => panel.classList.remove('active'));
    const panelActual = document.getElementById(`step-panel-${paso}`);
    if (panelActual) panelActual.classList.add('active');

    document.querySelectorAll('.progress-step').forEach(step => {
        const numeroPaso = parseInt(step.getAttribute('data-step'));
        if (numeroPaso <= paso) { step.classList.add('active'); } else { step.classList.remove('active'); }
    });
}

function nextStep() {
    if (validarPasoActual(currentStep)) {
        if (currentStep < 4) {
            currentStep++;
            mostrarPasoFormulario(currentStep);
            if (currentStep === 4) prepararPantallaConfirmacion();
        }
    }
}

function prevStep() { if (currentStep > 1) { currentStep--; mostrarPasoFormulario(currentStep); } }

function prepararResumenPedido() {
    const list = document.getElementById('checkout-summary-list');
    if (!list) return;
    list.innerHTML = '';
    carrito.forEach(p => {
        list.innerHTML += `<div style="display:flex; justify-content:space-between; margin-bottom:8px; color:#eee;">
            <span>${p.nombre} x${p.cantidad}</span> <span>$${(p.precio * p.cantidad).toFixed(2)}</span>
        </div>`;
    });
    document.getElementById('checkout-total-val').textContent = `$${calcularTotal().toFixed(2)}`;
}

function prepararPantallaConfirmacion() {
    const finalProductsReview = document.getElementById('final-products-review');
    if (finalProductsReview) {
        finalProductsReview.innerHTML = '';
        carrito.forEach(p => { finalProductsReview.innerHTML += `<p style="margin:4px 0; color:#ccc;">• ${p.nombre} (x${p.cantidad})</p>`; });
    }
    document.getElementById('review-name').textContent = document.getElementById('client-name').value;
    document.getElementById('review-email').textContent = document.getElementById('client-email').value;
    document.getElementById('review-address').textContent = document.getElementById('client-address').value;
    const radioTarjeta = document.getElementById('pay-card');
    document.getElementById('review-method').textContent = (radioTarjeta && radioTarjeta.checked) ? 'Tarjeta de Crédito' : 'Cuenta de Cheques';
    document.getElementById('review-total').textContent = `$${calcularTotal().toFixed(2)}`;
}

// 6. Validaciones
function validarPasoActual(paso) {
    document.querySelectorAll('.error-msg').forEach(msg => msg.style.display = 'none');
    let valido = true;

    if (paso === 2) {
        const nombre = document.getElementById('client-name').value.trim();
        const email = document.getElementById('client-email').value.trim();
        const direccion = document.getElementById('client-address').value.trim();
        if (nombre.length < 3) { document.getElementById('err-name').style.display = 'block'; valido = false; }
        if (!email.includes('@') || !email.includes('.')) { document.getElementById('err-email').style.display = 'block'; valido = false; }
        if (direccion === '') { document.getElementById('err-address').style.display = 'block'; valido = false; }
    }
    if (paso === 3) {
        const radioTarjeta = document.getElementById('pay-card');
        if (radioTarjeta && radioTarjeta.checked) {
            const numeroTarjeta = document.getElementById('card-number').value.trim();
            if (numeroTarjeta.length !== 16 || isNaN(numeroTarjeta)) { document.getElementById('err-card').style.display = 'block'; valido = false; }
        }
    }
    return valido;
}

function toggleCamposPago(metodo) {
    const wrapper = document.getElementById('card-fields-wrapper');
    if (wrapper) wrapper.style.display = (metodo === 'tarjeta') ? 'block' : 'none';
}

function finalizarCompra() {
    alert('¡Transferencia Exitosa!');
    carrito = [];
    actualizarContadorCarrito();
    document.getElementById('checkout-form').reset();
    document.getElementById('checkout-modal').style.display = 'none';
}
import { Carrito } from './Carrito.js';

const API_URL = 'catalogo.json';
let carrito;

function formatearPrecio(importe, moneda) {
  const numero = Number(importe);

  if (numero === 0) {
    return '0' + moneda;
  }

  return numero.toFixed(2).replace('.', ',') + moneda;
}

function mostrarError() {
  document.querySelector('#lista-productos').innerHTML =
    '<p class="error" role="alert">No se pudieron cargar los productos. Comprueba que Live Server esté abierto en la carpeta del proyecto.</p>';
}

async function iniciar() {
  const respuesta = await fetch(API_URL);

  if (respuesta.ok) {
    const datos = await respuesta.json();

    if (Array.isArray(datos.products)) {
      carrito = new Carrito(datos.products, datos.currency);

      document.querySelector('#currency').textContent = datos.currency;
      renderizarProductos(datos.products);
      actualizarVista();
    } else {
      mostrarError();
    }
  } else {
    mostrarError();
  }
}

function cambiarCantidad(sku, nuevaCantidad) {
  carrito.actualizarUnidades(sku, nuevaCantidad);
  actualizarVista();
}

function renderizarProductos(productos) {
  const contenedor = document.querySelector('#lista-productos');
  const moneda = carrito.obtenerMoneda();

  productos.forEach(function (producto) {
    const articulo = document.createElement('article');
    articulo.className = 'producto';
    articulo.dataset.sku = producto.SKU;

    articulo.innerHTML = `
      <div class="producto__info">
        <h2 class="producto__titulo">${producto.title}</h2>
        <p class="producto__ref">Ref: ${producto.SKU}</p>
      </div>
      <div class="producto__cantidad">
        <button type="button" class="producto__menos" aria-label="Reducir unidades">-</button>
        <input
          type="number"
          min="0"
          value="0"
          class="producto__input"
          aria-label="Unidades de ${producto.title}"
        >
        <button type="button" class="producto__mas" aria-label="Aumentar unidades">+</button>
      </div>
      <p class="producto__unidad">${formatearPrecio(producto.price, moneda)}</p>
      <p class="producto__total-linea">${formatearPrecio(0, moneda)}</p>
    `;

    const input = articulo.querySelector('.producto__input');
    const botonMenos = articulo.querySelector('.producto__menos');
    const botonMas = articulo.querySelector('.producto__mas');

    botonMenos.addEventListener('click', function () {
      const cantidad = Math.max(0, Number(input.value) - 1);
      input.value = cantidad;
      cambiarCantidad(producto.SKU, cantidad);
    });

    botonMas.addEventListener('click', function () {
      const cantidad = Math.max(0, Number(input.value) + 1);
      input.value = cantidad;
      cambiarCantidad(producto.SKU, cantidad);
    });

    input.addEventListener('input', function () {
      cambiarCantidad(producto.SKU, input.value);
    });

    contenedor.appendChild(articulo);
  });
}

function actualizarVista() {
  const moneda = carrito.obtenerMoneda();
  const resultado = carrito.obtenerCarrito();
  const filas = document.querySelectorAll('.producto');

  filas.forEach(function (fila) {
    const sku = fila.dataset.sku;
    const info = carrito.obtenerInformacionProducto(sku);
    const input = fila.querySelector('.producto__input');
    const totalLinea = fila.querySelector('.producto__total-linea');
    const subtotal = Number(info.price) * info.quantity;

    input.value = info.quantity;
    totalLinea.textContent = formatearPrecio(subtotal, moneda);
  });

  const listaResumen = document.querySelector('#resumen-lineas');
  listaResumen.innerHTML = '';

  resultado.products.forEach(function (producto) {
    const linea = document.createElement('li');
    linea.className = 'resumen__linea';
    const subtotal = Number(producto.price) * producto.quantity;

    linea.innerHTML = `
      <span class="resumen__nombre">${producto.title}</span>
      <span class="resumen__precio">${formatearPrecio(subtotal, moneda)}</span>
    `;

    listaResumen.appendChild(linea);
  });

  document.querySelector('#total').textContent = formatearPrecio(
    resultado.total,
    ''
  );
}

iniciar();

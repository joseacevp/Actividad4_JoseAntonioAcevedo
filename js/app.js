// Punto de entrada de la aplicación.
// Petición HTTP, manipulación del DOM y eventos del usuario.
import { Carrito } from './Carrito.js';

// Ruta del JSON con el catálogo .
const API_URL = 'catalogo.json';
let carrito;

// Convierte un número a formato de precio europeo: 938.99 → "938,99€".
function formatearPrecio(importe, moneda) {
  const numero = Number(importe);

  if (numero === 0) {
    return '0' + moneda;
  }

  return numero.toFixed(2).replace('.', ',') + moneda;//Redondea el número a 2 decimales y lo devuelve como texto:
}

// Muestra un mensaje de error si no se puede cargar el catálogo.
function mostrarError() {
  document.querySelector('#lista-productos').innerHTML =
    '<p class="error" role="alert">No se pudieron cargar los productos.</p>';
}

// Carga los datos de la API y arranca la interfaz. funcion asincrónica que hace una petición HTTP
//  a la API_URL y obtiene los datos del catálogo. Si la respuesta es correcta, crea un nuevo carrito 
// con los productos y la moneda, actualiza el texto del elemento con el id currency y renderiza 
// los productos en el DOM. Si hay algún error, muestra un mensaje de error.
async function iniciar() {
  const respuesta = await fetch(API_URL);//fetch es una función del navegador para hacer peticiones HTTP.

  if (respuesta.ok) {//respuesta.ok es true
    const datos = await respuesta.json();//respuesta.json() convierte el cuerpo en objeto JavaScript

    if (Array.isArray(datos.products)) {//Array.isArray(datos.products) es true si datos.products es un array
      carrito = new Carrito(datos.products, datos.currency);// crea una nueva instancia de Carrito con los datos.products y datos.currency

      document.querySelector('#currency').textContent = datos.currency;// actualiza el texto del elemento con el id currency
      //  con el valor de datos.currency
      renderizarProductos(datos.products);
      actualizarVista();// actualiza la vista con los datos.products
    } else {
      mostrarError();
    }
  } else {
    mostrarError();
  }
}

// Actualiza el carrito y refresca todos los importes visibles en pantalla.
function cambiarCantidad(sku, nuevaCantidad) {
  carrito.actualizarUnidades(sku, nuevaCantidad);
  actualizarVista();
}

// Crea en el DOM una fila por cada producto del catálogo.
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

    // Botón menos: reduce una unidad sin bajar de 0.
    botonMenos.addEventListener('click', function () {
      const cantidad = Math.max(0, Number(input.value) - 1);
      input.value = cantidad;
      cambiarCantidad(producto.SKU, cantidad);
    });

    // Botón más: aumenta una unidad.
    botonMas.addEventListener('click', function () {
      const cantidad = Math.max(0, Number(input.value) + 1);
      input.value = cantidad;
      cambiarCantidad(producto.SKU, cantidad);
    });

    // Escucha cambios manuales en el input numérico.
    input.addEventListener('input', function () {
      cambiarCantidad(producto.SKU, input.value);
    });

    contenedor.appendChild(articulo);
  });
}

// Transformación del DOM: actualiza totales por fila, resumen lateral y total general.
function actualizarVista() {
  const moneda = carrito.obtenerMoneda();
  const resultado = carrito.obtenerCarrito();
  const filas = document.querySelectorAll('.producto');

  // Actualiza cantidad y total de cada fila de la tabla.
  filas.forEach(function (fila) {
    const sku = fila.dataset.sku;
    const info = carrito.obtenerInformacionProducto(sku);
    const input = fila.querySelector('.producto__input');
    const totalLinea = fila.querySelector('.producto__total-linea');
    const subtotal = Number(info.price) * info.quantity;

    input.value = info.quantity;
    totalLinea.textContent = formatearPrecio(subtotal, moneda);
  });

  // Reconstruye el listado del panel lateral solo con productos en el carrito.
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

  // Actualiza el importe total general del carrito.
  document.querySelector('#total').textContent = formatearPrecio(
    resultado.total,
    ''
  );
}

iniciar();

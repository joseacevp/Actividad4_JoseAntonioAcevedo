// Punto de entrada de la aplicación.
// Petición HTTP, manipulación del DOM y eventos del usuario.
import { Carrito } from './Carrito.js';

// Ruta del JSON con el catálogo .Uso un Json para evitar problemas con la API ya que esta caduca cada cierto tiempo
const API_URL = 'catalogo.json';
let carrito;//crea una variable para almacenar el carrito

// Convierte un número a formato de precio europeo: 938.99 → "938,99€".
function formatearPrecio(importe, moneda) {
  const numero = Number(importe);//convierte el importe a un numero

  if (numero === 0) {//si el numero es 0, devuelve 0 + moneda
    return '0' + moneda;
  }
  return numero.toFixed(2).replace('.', ',') + moneda;//Redondea el número a 2 decimales y lo devuelve como texto:
}//devuelve el importe formateado como texto: 938,99€ para que se muestre en el DOM

// Muestra un mensaje de error si no se puede cargar el catálogo.
function mostrarError() {
  document.querySelector('#lista-productos').innerHTML =
    '<p class="error" role="alert">No se pudieron cargar los productos.</p>';//muestra un mensaje de error en el DOM
}//muestra un mensaje de error en el DOM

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
  const contenedor = document.querySelector('#lista-productos');//obtiene el contenedor del DOM
  const moneda = carrito.obtenerMoneda();//obtiene el simbolo de la moneda

  productos.forEach(function (producto) {
    const articulo = document.createElement('article');//crea un nuevo elemento article
    articulo.className = 'producto';//agrega la clase producto al articulo
    articulo.dataset.sku = producto.SKU;//agrega el SKU del producto al dataset del articulo
//innerHTML es un metodo que inserta el HTML en el articulo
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

    const input = articulo.querySelector('.producto__input');//obtiene el input del articulo
    const botonMenos = articulo.querySelector('.producto__menos');//obtiene el boton menos del articulo
    const botonMas = articulo.querySelector('.producto__mas');//obtiene el boton mas del articulo

    // Botón menos: reduce una unidad sin bajar de 0.
    botonMenos.addEventListener('click', function () {
      const cantidad = Math.max(0, Number(input.value) - 1);//Math.max es una funcion que devuelve el mayor de dos numeros
      input.value = cantidad;//agrega la cantidad al input
      cambiarCantidad(producto.SKU, cantidad);//cambia la cantidad del producto
    });

    // Botón más: aumenta una unidad.
    botonMas.addEventListener('click', function () {
      const cantidad = Math.max(0, Number(input.value) + 1);//Math.max es una funcion que devuelve el mayor de dos numeros
      input.value = cantidad;//agrega la cantidad al input
      cambiarCantidad(producto.SKU, cantidad);//cambia la cantidad del producto
    });

    // Escucha cambios manuales en el input numérico.
    input.addEventListener('input', function () {
      cambiarCantidad(producto.SKU, input.value);//cambia la cantidad del producto
    });

    contenedor.appendChild(articulo);//agrega el articulo al contenedor
  });
}

// Transformación del DOM: actualiza totales por fila, resumen lateral y total general.
function actualizarVista() {
  const moneda = carrito.obtenerMoneda();//obtiene el simbolo de la moneda
  const resultado = carrito.obtenerCarrito();//obtiene el estado completo del carrito
  const filas = document.querySelectorAll('.producto');

  // Actualiza cantidad y total de cada fila de la tabla.
  filas.forEach(function (fila) {
    const sku = fila.dataset.sku;//obtiene el SKU del producto
    const info = carrito.obtenerInformacionProducto(sku);//obtiene la informacion del producto  
    const input = fila.querySelector('.producto__input');//obtiene el input del producto
    const totalLinea = fila.querySelector('.producto__total-linea');//obtiene el total linea del producto
    const subtotal = Number(info.price) * info.quantity;//calcula el subtotal del producto

    input.value = info.quantity;//agrega la cantidad al input
    totalLinea.textContent = formatearPrecio(subtotal, moneda);//agrega el subtotal al total linea
  });

  // Reconstruye el listado del panel lateral solo con productos en el carrito.
  const listaResumen = document.querySelector('#resumen-lineas');//obtiene el contenedor del resumen
  listaResumen.innerHTML = '';//limpia el contenedor del resumen

  resultado.products.forEach(function (producto) {
    const linea = document.createElement('li');//crea un nuevo elemento li
    linea.className = 'resumen__linea';//agrega la clase resumen__linea al elemento li
    const subtotal = Number(producto.price) * producto.quantity;//calcula el subtotal del producto

    linea.innerHTML = `
      <span class="resumen__nombre">${producto.title}</span>
      <span class="resumen__precio">${formatearPrecio(subtotal, moneda)}</span>
    `;

    listaResumen.appendChild(linea);//agrega el elemento li al contenedor del resumen
  });

  // Actualiza el importe total general del carrito.
  document.querySelector('#total').textContent = formatearPrecio(//actualiza el importe total general del carrito 
    resultado.total,
    ''
  );
}

iniciar();//inicia la aplicacion

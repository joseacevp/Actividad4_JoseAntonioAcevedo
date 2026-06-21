import { Currency } from './Currency.js';
import { Productos } from './Productos.js';

// Clase que une productos y moneda.
// Expone una interfaz sencilla para que app.js no acceda directamente a los Map internos.
export class Carrito {
  constructor(listaProductos, simboloMoneda) {
    this.productos = new Productos(listaProductos);
    this.currency = new Currency(simboloMoneda);
  }

  // Delega la actualización de unidades en la clase Productos.
  actualizarUnidades(sku, unidades) {
    this.productos.actualizarUnidades(sku, unidades);//actualiza las unidades del producto
  }

  obtenerMoneda() {
    return this.currency.obtenerSimbolo();//obtiene el simbolo de la moneda
  }

  // Permite consultar un producto concreto para actualizar su fila en el DOM.
  obtenerInformacionProducto(sku) {
    return this.productos.obtenerInformacionProducto(sku);//obtiene la informacion del producto
  }

  // Devuelve el estado completo del carrito: total, moneda y productos seleccionados.
  obtenerCarrito() {
    return {
      total: this.productos.calcularSubtotal().toFixed(2),//calcula el subtotal del carrito
      currency: this.obtenerMoneda(),//obtiene el simbolo de la moneda
      products: this.productos.obtenerProductosEnCarrito(),//obtiene los productos en el carrito  que tiene unidades mayores que 0
    };//devuelve el estado completo del carrito
  }
}

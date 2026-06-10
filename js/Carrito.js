import { Currency } from './Currency.js';
import { Productos } from './Productos.js';

export class Carrito {
  constructor(listaProductos, simboloMoneda) {
    this.productos = new Productos(listaProductos);
    this.currency = new Currency(simboloMoneda);
  }

  actualizarUnidades(sku, unidades) {
    this.productos.actualizarUnidades(sku, unidades);
  }

  obtenerMoneda() {
    return this.currency.obtenerSimbolo();
  }

  obtenerInformacionProducto(sku) {
    return this.productos.obtenerInformacionProducto(sku);
  }

  obtenerCarrito() {
    return {
      total: this.productos.calcularSubtotal().toFixed(2),
      currency: this.obtenerMoneda(),
      products: this.productos.obtenerProductosEnCarrito(),
    };
  }
}

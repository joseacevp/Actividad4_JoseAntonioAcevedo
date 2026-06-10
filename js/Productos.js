// Clase de lógica de negocio: catálogo y unidades del carrito.
// No conoce el HTML; solo guarda datos y calcula totales.
export class Productos {
  constructor(listaProductos) {
    // catalogo: datos de cada producto indexados por SKU.
    this.catalogo = new Map();
    // unidades: cuántas unidades quiere comprar el usuario (empiezan en 0).
    this.unidades = new Map();

    listaProductos.forEach(function (producto) {
      this.catalogo.set(producto.SKU, producto);
      this.unidades.set(producto.SKU, 0);
    }.bind(this));
  }

  // Actualiza las unidades de un producto si el SKU existe en el catálogo.
  actualizarUnidades(sku, unidades) {
    if (this.catalogo.has(sku)) {
      let cantidad = Number(unidades);

      // Si el valor no es un número válido, se guarda 0.
      if (Number.isNaN(cantidad)) {
        cantidad = 0;
      }

      // No se permiten cantidades negativas.
      if (cantidad < 0) {
        cantidad = 0;
      }

      this.unidades.set(sku, cantidad);
    }
  }

  // Devuelve título, precio y cantidad actual de un producto concreto.
  obtenerInformacionProducto(sku) {
    const producto = this.catalogo.get(sku);

    if (producto) {
      return {
        sku: producto.SKU,
        title: producto.title,
        price: producto.price,
        quantity: this.unidades.get(sku),
      };
    }

    return null;
  }

  // Devuelve solo los productos con unidades mayores que 0.
  obtenerProductosEnCarrito() {
    const products = [];

    this.unidades.forEach(function (quantity, sku) {
      if (quantity > 0) {
        products.push(this.obtenerInformacionProducto(sku));
      }
    }.bind(this));

    return products;
  }

  // Suma precio × cantidad de todos los productos del carrito.
  calcularSubtotal() {
    let total = 0;

    this.unidades.forEach(function (quantity, sku) {
      if (quantity > 0) {
        const producto = this.catalogo.get(sku);
        total += Number(producto.price) * quantity;
      }
    }.bind(this));

    return total;
  }
}

export class Productos {
  constructor(listaProductos) {
    this.catalogo = new Map();
    this.unidades = new Map();

    listaProductos.forEach(function (producto) {
      this.catalogo.set(producto.SKU, producto);
      this.unidades.set(producto.SKU, 0);
    }.bind(this));
  }

  actualizarUnidades(sku, unidades) {
    if (this.catalogo.has(sku)) {
      let cantidad = Number(unidades);

      if (Number.isNaN(cantidad)) {
        cantidad = 0;
      }

      if (cantidad < 0) {
        cantidad = 0;
      }

      this.unidades.set(sku, cantidad);
    }
  }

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

  obtenerProductosEnCarrito() {
    const products = [];

    this.unidades.forEach(function (quantity, sku) {
      if (quantity > 0) {
        products.push(this.obtenerInformacionProducto(sku));
      }
    }.bind(this));

    return products;
  }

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

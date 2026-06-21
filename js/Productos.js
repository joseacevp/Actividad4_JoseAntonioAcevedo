// Clase de lógica de negocio: catálogo y unidades del carrito.
// No conoce el HTML; solo guarda datos y calcula totales.
export class Productos {
  constructor(listaProductos) {
    // catalogo: datos de cada producto indexados por SKU.
    this.catalogo = new Map();
    // unidades: cuántas unidades quiere comprar el usuario (empiezan en 0).
    this.unidades = new Map();

    listaProductos.forEach(function (producto) {//recive la lista de productos y lo mete en el catalogo y las unidades
      this.catalogo.set(producto.SKU, producto);//set es un metodo de Map que agrega un nuevo producto al catalogo
      this.unidades.set(producto.SKU, 0);//set es un metodo de Map que agrega una nueva unidad al carrito
    }.bind(this));
  }

  // Actualiza las unidades de un producto si el SKU existe en el catálogo.
  actualizarUnidades(sku, unidades) {
    if (this.catalogo.has(sku)) {//has es un metodo de Map que verifica si un producto existe en el catalogo
      let cantidad = Number(unidades);//Number es una funcion que convierte el valor de unidades a un numero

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
    const producto = this.catalogo.get(sku);//get es un metodo de Map que obtiene el producto del catalogo

    if (producto) {//si el producto existe, devuelve el producto
      return {//devuelve el producto
        sku: producto.SKU,//SKU es el identificador del producto
        title: producto.title,//title es el titulo del producto
        price: producto.price,//price es el precio del producto
        quantity: this.unidades.get(sku),//quantity es la cantidad de unidades del producto
      };
    }
    return null;//si el producto no existe, devuelve null
  }

  // Devuelve solo los productos con unidades mayores que 0.
  obtenerProductosEnCarrito() {
    const products = [];//crea un array para almacenar los productos

    this.unidades.forEach((quantity, sku) => {
      if (quantity > 0) {//si la cantidad es mayor que 0, agrega el producto al array de productos
        products.push(this.obtenerInformacionProducto(sku));//agrega el producto al array de productos
      }
    });
    return products;//devuelve el array de productos
  }

  // Suma precio × cantidad de todos los productos del carrito.
  calcularSubtotal() {
    let total = 0;//inicializa el total en 0
    this.unidades.forEach((quantity, sku) => {
      if (quantity > 0) {//si la cantidad es mayor que 0, suma el precio del producto al total
        const producto = this.catalogo.get(sku);//get es un metodo de Map que obtiene el producto del catalogo
        total += Number(producto.price) * quantity;//suma el precio del producto al total
      }
    });
    return total;//devuelve el total
  }
}

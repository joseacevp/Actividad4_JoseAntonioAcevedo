// Clase que gestiona el símbolo de la moneda (por ejemplo €).
// No realiza cálculos: solo guarda y devuelve el valor recibido de la API.
export class Currency {
  constructor(simbolo) {
    this.simbolo = simbolo;
  }

  // Devuelve el símbolo para mostrarlo junto a los precios en pantalla.
  obtenerSimbolo() {
    return this.simbolo;
  }
}

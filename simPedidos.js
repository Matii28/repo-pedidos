const nombreCine = "Cine Córdoba Center";
const claveStorageCarrito = "carritoCandy";
const claveStorageDatos = "datosFuncionCandy";

let carrito = [];

class ProductoCandy {
  constructor(id, nombre, precio) {
    this.id = id;
    this.nombre = nombre;
    this.precio = precio;
  }
}


let productosCandy = [];

const listaProductos = document.querySelector("#listaProductos");
const listaCarrito = document.querySelector("#listaCarrito");
const totalSpan = document.querySelector("#total");
const inputProductoId = document.querySelector("#inputProductoId");

const inputNombre = document.querySelector("#nombreCliente");
const inputFila = document.querySelector("#filaButaca");
const inputAsiento = document.querySelector("#numeroButaca");

const mensajeFinal = document.querySelector("#mensajeFinal");

const btnAgregarProducto = document.querySelector("#btnAgregarProducto");
const btnFinalizarPedido = document.querySelector("#btnFinalizarPedido");

function mostrarMensajeFinal(texto) {
  mensajeFinal.textContent = texto;
}

function calcularTotal(lista) {
  let total = 0;

  lista.forEach(function (prod) {
    total = total + prod.precio;
  });

  return total;
}

function renderMenuProductos() {
  listaProductos.innerHTML = "";
  productosCandy.forEach(function (prod) {
    const li = document.createElement("li");
    li.textContent = prod.id + ". " + prod.nombre + " - $" + prod.precio;
    listaProductos.appendChild(li);
  });
}

function renderCarrito() {
  listaCarrito.innerHTML = "";

  if (carrito.length === 0) {
    const li = document.createElement("li");
    li.textContent = "El carrito está vacío.";
    listaCarrito.appendChild(li);
    totalSpan.textContent = "0";
    return;
  }

  carrito.forEach(function (prod, index) {
    const li = document.createElement("li");
    li.textContent = (index + 1) + ") " + prod.nombre + " - $" + prod.precio;
    listaCarrito.appendChild(li);
  });

  const total = calcularTotal(carrito);
  totalSpan.textContent = total;
}

function guardarCarritoEnStorage() {
  const carritoJSON = JSON.stringify(carrito);
  localStorage.setItem(claveStorageCarrito, carritoJSON);
}

function cargarCarritoDeStorage() {
  const data = localStorage.getItem(claveStorageCarrito);
  if (data) {
    carrito = JSON.parse(data);
  } else {
    carrito = [];
  }
}


function mostrarToast(texto) {
  Toastify({
    text: texto,
    duration: 2500,
    close: true,
    gravity: "top",
    position: "right",
    stopOnFocus: true
  }).showToast();
}


async function cargarProductosDesdeJSON() {
  try {
    const resp = await fetch("./productosCandy.json");
    const data = await resp.json();

    productosCandy = data.map(function (item) {
      return new ProductoCandy(item.id, item.nombre, item.precio);
    });
  } catch (error) {

    mostrarMensajeFinal("No se pudo cargar el menú (productosCandy.json).");
    productosCandy = [];
  }
}

function agregarProductoPorId(idString) {
  const idNumero = parseInt(idString, 10);

  if (isNaN(idNumero)) {
    mostrarMensajeFinal("Ingresá un número de producto válido.");
    return;
  }

  const productoEncontrado = productosCandy.find(function (prod) {
    return prod.id === idNumero;
  });

  if (!productoEncontrado) {
    mostrarMensajeFinal("No existe un producto con ese número.");
    return;
  }

  carrito.push(productoEncontrado);
  guardarCarritoEnStorage();
  renderCarrito();
  mostrarMensajeFinal("Agregaste: " + productoEncontrado.nombre);


  mostrarToast("Agregado: " + productoEncontrado.nombre);
}

function finalizarPedido() {
  if (carrito.length === 0) {
    mostrarMensajeFinal("El carrito está vacío. Agregá productos.");
    return;
  }

  let nombreCliente = inputNombre.value.trim();
  let fila = inputFila.value.trim();
  let asiento = inputAsiento.value.trim();

  if (nombreCliente === "") {
    nombreCliente = "Invitado";
  }
  if (fila === "") {
    fila = "Sin fila";
  }
  if (asiento === "") {
    asiento = "Sin asiento";
  }

  const totalFinal = calcularTotal(carrito);

  let textoResumen = "Pedido para " +  nombreCliente + ". Fila " + fila +  ", asiento " +  asiento +    ".\n\nProductos:\n";

  carrito.forEach(function (prod) {
    textoResumen += "- " + prod.nombre + " ($" + prod.precio + ")\n";
  });

  textoResumen += "\nTOTAL: $" + totalFinal;

  mostrarMensajeFinal(textoResumen);

  mostrarToast("Pedido finalizado ✅");

  carrito = [];
  guardarCarritoEnStorage();
  renderCarrito();
}

btnAgregarProducto.addEventListener("click", function () {
  const idIngresado = inputProductoId.value;
  agregarProductoPorId(idIngresado);
  inputProductoId.value = "";
  inputProductoId.focus();
});

btnFinalizarPedido.addEventListener("click", function () {
  finalizarPedido();
});


async function iniciarApp() {
  await cargarProductosDesdeJSON();
  cargarCarritoDeStorage();
  renderMenuProductos();
  renderCarrito();
  mostrarMensajeFinal("Cargá tu pedido de Candy Bar desde tu asiento.");
}

iniciarApp();


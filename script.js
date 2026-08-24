const clpInput = document.getElementById("clp-input");
const currencySelect = document.getElementById("currency-select");
const searchBtn = document.getElementById("search-btn");
const resultBox = document.getElementById("result-box");
const errorMessage = document.getElementById("error-message");
const chartCard = document.getElementById("chart-card");

const API_URL = "https://mindicador.cl/api";
let myChart = null;

// Evento principal al hacer click en el botón (Requerimiento 1 y 2)[cite: 2]
searchBtn.addEventListener("click", async () => {
  const amount = parseFloat(clpInput.value);
  const currency = currencySelect.value;

  // Limpiar mensajes previos
  errorMessage.textContent = "";
  
  if (isNaN(amount) || amount <= 0) {
    errorMessage.textContent = "Por favor, ingrese un monto válido en CLP.";
    return;
  }

  if (!currency) {
    errorMessage.textContent = "Por favor, seleccione una moneda.";
    return;
  }

  // Uso de try...catch para manejo de errores (Requerimiento 4)[cite: 2]
  try {
    const response = await fetch(`${API_URL}/${currency}`);
    
    if (!response.ok) {
      throw new Error("No se pudo conectar con el servicio de tipos de cambio.");
    }

    const data = await response.json();
    
    // Cálculo del cambio y despliegue en el DOM (Requerimiento 2)[cite: 2]
    const currentRate = data.serie[0].valor;
    const convertedAmount = (amount / currentRate).toFixed(2);
    
    resultBox.textContent = `Resultado: $${convertedAmount}`;

    // Renderizar gráfico con el historial (Requerimiento 5)[cite: 2]
    renderChart(data.serie.slice(0, 10), data.nombre);

  } catch (error) {
    resultBox.textContent = "...";
    errorMessage.textContent = `Error: ${error.message}`;
  }
});

// Función para construir el gráfico usando Chart.js (Requerimiento 5)[cite: 2]
function renderChart(seriesData, currencyName) {
  chartCard.style.display = "block";

  // Invertir para mostrar del día más antiguo al más reciente
  const last10Days = seriesData.reverse();
  
  const labels = last10Days.map(item => new Date(item.fecha).toLocaleDateString('es-CL'));
  const values = last10Days.map(item => item.valor);

  const ctx = document.getElementById("history-chart").getContext("2d");

  // Destruir el gráfico previo si existe para evitar duplicados
  if (myChart) {
    myChart.destroy();
  }

  myChart = new Chart(ctx, {
    type: "line",
    data: {
      labels: labels,
      datasets: [{
        label: `Historial últimos 10 días (${currencyName})`,
        data: values,
        borderColor: "#ff4d4d",
        backgroundColor: "rgba(255, 77, 77, 0.1)",
        borderWidth: 2,
        tension: 0.2
      }]
    },
    options: {
      responsive: true,
      scales: {
        y: {
          beginAtZero: false
        }
      }
    }
  });
}
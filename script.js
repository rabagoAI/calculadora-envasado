// Estado de la aplicación
let currentBatch = null;
let packagingRecords = [];

// Elementos del DOM
const productNameInput = document.getElementById('productName');
const batchNumberInput = document.getElementById('batchNumber');
const totalProductInput = document.getElementById('totalProduct');
const createBatchButton = document.getElementById('createBatch');
const batchDetails = document.getElementById('batchDetails');
const formatSelect = document.getElementById('format');
const customFormatDiv = document.getElementById('customFormat');
const customSizeInput = document.getElementById('customSize');
const quantityInput = document.getElementById('quantity');
const addPackagingButton = document.getElementById('addPackaging');
const packagingRecordsDiv = document.getElementById('packagingRecords');
const summaryContent = document.getElementById('summaryContent');
const exportExcelButton = document.getElementById('exportExcel');

// Event Listeners
createBatchButton.addEventListener('click', createBatch);
formatSelect.addEventListener('change', toggleCustomFormat);
addPackagingButton.addEventListener('click', addPackaging);
exportExcelButton.addEventListener('click', exportToExcel);

// Funciones
function createBatch() {
    const productName = productNameInput.value.trim();
    const batchNumber = batchNumberInput.value.trim();
    const totalProduct = parseInt(totalProductInput.value);
    
    if (!productName) {
        alert('Por favor ingresa el nombre del producto');
        return;
    }
    
    if (!batchNumber) {
        alert('Por favor ingresa el número de lote');
        return;
    }
    
    if (isNaN(totalProduct) || totalProduct <= 0) {
        alert('Por favor ingresa una cantidad válida de producto');
        return;
    }
    
    currentBatch = {
        productName: productName,
        batchNumber: batchNumber,
        totalProduct: totalProduct,
        remainingProduct: totalProduct,
        createdAt: new Date()
    };
    
    packagingRecords = [];
    
    updateBatchDetails();
    updatePackagingRecords();
    updateSummary();
    
    totalProductInput.value = '';
}

function toggleCustomFormat() {
    if (formatSelect.value === 'custom') {
        customFormatDiv.classList.remove('hidden');
    } else {
        customFormatDiv.classList.add('hidden');
    }
}

function addPackaging() {
    if (!currentBatch) {
        alert('Primero debes crear un lote');
        return;
    }
    
    let formatSize;
    if (formatSelect.value === 'custom') {
        formatSize = parseInt(customSizeInput.value);
        if (isNaN(formatSize) || formatSize <= 0) {
            alert('Por favor ingresa un tamaño válido');
            return;
        }
    } else {
        formatSize = parseFloat(formatSelect.value);
    }
    
    const quantity = parseInt(quantityInput.value);
    
    if (isNaN(quantity) || quantity <= 0) {
        alert('Por favor ingresa una cantidad válida');
        return;
    }
    
    const totalUsed = formatSize * quantity;
    
    if (totalUsed > currentBatch.remainingProduct) {
        alert('No hay suficiente producto disponible para este envasado');
        return;
    }
    
    const packagingRecord = {
        formatSize: formatSize,
        quantity: quantity,
        totalUsed: totalUsed,
        date: new Date()
    };
    
    packagingRecords.push(packagingRecord);
    currentBatch.remainingProduct -= totalUsed;
    
    updatePackagingRecords();
    updateSummary();
    
    // Limpiar campos
    quantityInput.value = '';
    customSizeInput.value = '';
    formatSelect.value = '1';
    customFormatDiv.classList.add('hidden');
}

function updateBatchDetails() {
    if (!currentBatch) {
        batchDetails.innerHTML = '<p>No hay lote creado</p>';
        return;
    }
    
    const date = currentBatch.createdAt.toLocaleDateString();
    
    batchDetails.innerHTML = `
        <div class="summary-item">
            <span class="summary-label">Producto:</span>
            <span class="summary-value">${currentBatch.productName}</span>
        </div>
        <div class="summary-item">
            <span class="summary-label">Lote:</span>
            <span class="summary-value">${currentBatch.batchNumber}</span>
        </div>
        <div class="summary-item">
            <span class="summary-label">Total del lote:</span>
            <span class="summary-value">${currentBatch.totalProduct} L</span>
        </div>
        <div class="summary-item">
            <span class="summary-label">Producto disponible:</span>
            <span class="summary-value remaining">${Math.floor(currentBatch.remainingProduct)} L</span>
        </div>
        <div class="summary-item">
            <span class="summary-label">Creado:</span>
            <span class="summary-value">${date}</span>
        </div>
    `;
}

function updatePackagingRecords() {
    if (packagingRecords.length === 0) {
        packagingRecordsDiv.innerHTML = '<p>No hay envases registrados</p>';
        return;
    }
    
    let html = '';
    packagingRecords.forEach((record, index) => {
        const date = record.date.toLocaleDateString();
        const formatText = record.formatSize >= 1 ? 
            `${record.formatSize} L` : 
            `${record.formatSize * 1000} ml`;
        
        html += `
            <div class="packaging-item">
                <div class="packaging-info">
                    ${record.quantity} x ${formatText} (${date})
                </div>
                <div class="packaging-amount">
                    -${Math.floor(record.totalUsed)} L
                </div>
            </div>
        `;
    });
    
    packagingRecordsDiv.innerHTML = html;
}

function updateSummary() {
    if (!currentBatch) {
        summaryContent.innerHTML = '<p>No hay información disponible</p>';
        return;
    }
    
    const totalUsed = currentBatch.totalProduct - currentBatch.remainingProduct;
    const percentageUsed = (totalUsed / currentBatch.totalProduct) * 100;
    
    summaryContent.innerHTML = `
        <div class="summary-item">
            <span class="summary-label">Producto:</span>
            <span class="summary-value">${currentBatch.productName}</span>
        </div>
        <div class="summary-item">
            <span class="summary-label">Lote:</span>
            <span class="summary-value">${currentBatch.batchNumber}</span>
        </div>
        <div class="summary-item">
            <span class="summary-label">Total del lote:</span>
            <span class="summary-value">${currentBatch.totalProduct} L</span>
        </div>
        <div class="summary-item">
            <span class="summary-label">Producto utilizado:</span>
            <span class="summary-value used">${Math.floor(totalUsed)} L (${percentageUsed.toFixed(1)}%)</span>
        </div>
        <div class="summary-item">
            <span class="summary-label">Producto disponible:</span>
            <span class="summary-value remaining">${Math.floor(currentBatch.remainingProduct)} L</span>
        </div>
        <div class="summary-item">
            <span class="summary-label">Envases registrados:</span>
            <span class="summary-value">${packagingRecords.length}</span>
        </div>
    `;
}

function exportToExcel() {
    if (!currentBatch || packagingRecords.length === 0) {
        alert('No hay datos para exportar');
        return;
    }
    
    try {
        // Crear hoja de cálculo con información del lote
        const batchData = [
            ['INFORMACIÓN DEL LOTE'],
            ['Producto:', currentBatch.productName],
            ['Número de Lote:', currentBatch.batchNumber],
            ['Total de Producto (L):', currentBatch.totalProduct],
            ['Producto Disponible (L):', Math.floor(currentBatch.remainingProduct)],
            ['Fecha de Creación:', currentBatch.createdAt.toLocaleDateString()],
            [],
            ['REGISTRO DE ENVASADO'],
            ['Fecha', 'Formato', 'Cantidad', 'Total Utilizado (L)']
        ];
        
        // Agregar registros de envasado
        packagingRecords.forEach(record => {
            const date = record.date.toLocaleDateString();
            const formatText = record.formatSize >= 1 ? 
                `${record.formatSize} L` : 
                `${record.formatSize * 1000} ml`;
            
            batchData.push([
                date,
                formatText,
                record.quantity,
                Math.floor(record.totalUsed)
            ]);
        });
        
        // Agregar línea de totales
        batchData.push([]);
        const totalUsed = currentBatch.totalProduct - currentBatch.remainingProduct;
        batchData.push(['TOTAL UTILIZADO:', '', '', Math.floor(totalUsed) + ' L']);
        batchData.push(['TOTAL DISPONIBLE:', '', '', Math.floor(currentBatch.remainingProduct) + ' L']);
        
        // Crear libro de trabajo
        const wb = XLSX.utils.book_new();
        const ws = XLSX.utils.aoa_to_sheet(batchData);
        
        // Ajustar anchos de columna
        const colWidths = [
            { wch: 12 }, // Fecha
            { wch: 15 }, // Formato
            { wch: 10 }, // Cantidad
            { wch: 18 }  // Total Utilizado
        ];
        ws['!cols'] = colWidths;
        
        // Agregar hoja al libro
        XLSX.utils.book_append_sheet(wb, ws, 'Registro de Envasado');
        
        // Generar nombre de archivo seguro
        const safeProductName = currentBatch.productName.replace(/[^\w\s]/gi, '');
        const safeBatchNumber = currentBatch.batchNumber.replace(/[^\w\s]/gi, '');
        const fileName = `Envasado_${safeProductName}_${safeBatchNumber}.xlsx`;
        
        // Descargar archivo
        XLSX.writeFile(wb, fileName);
        
    } catch (error) {
        console.error('Error al exportar a Excel:', error);
        alert('Error al exportar el archivo. Por favor, inténtalo de nuevo.');
    }
}

// Inicialización
updateBatchDetails();
updatePackagingRecords();
updateSummary();

// Modo Oscuro - Agregar estas funciones al final del archivo script.js

// Elementos del DOM para el modo oscuro
const themeToggle = document.createElement('button');
themeToggle.className = 'theme-toggle';
themeToggle.innerHTML = '🌙';
themeToggle.title = 'Cambiar modo oscuro/claro';

// Insertar el botón en el header
document.querySelector('header').appendChild(themeToggle);

// Función para cambiar el tema
function toggleTheme() {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    
    document.documentElement.setAttribute('data-theme', newTheme);
    themeToggle.innerHTML = newTheme === 'dark' ? '☀️' : '🌙';
    
    // Guardar preferencia en localStorage
    localStorage.setItem('theme', newTheme);
}

// Cargar tema guardado
function loadTheme() {
    const savedTheme = localStorage.getItem('theme') || 'light';
    document.documentElement.setAttribute('data-theme', savedTheme);
    themeToggle.innerHTML = savedTheme === 'dark' ? '☀️' : '🌙';
}

// Event listener para el botón de tema
themeToggle.addEventListener('click', toggleTheme);

// Cargar tema al iniciar
loadTheme();


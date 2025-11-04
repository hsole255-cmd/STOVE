// ቋሚ መረጃዎች ለትርጉም
const incomeHeaders_am = ['ቀን/ሰዓት', 'ስም', 'ዋጋ', 'ቃብድ', 'ቀሪ ሂሳብ', 'ሽያጭ ቀን (ኢ.ኬ)', 'ዋስትና ማብቂያ (ኢ.ኬ)', 'ስልክ', 'FT'];
const incomeHeaders_en = ['Date/Time', 'Name', 'Price', 'Deposit', 'Remaining Balance', 'Sale Date (E.C)', 'Warranty Expiry (E.C)', 'Phone', 'FT'];

const expenseHeaders_am = ['ቀን/ሰዓት', 'የእቃ ስም', 'የአንዱ ዋጋ', 'ብዛት', 'ድምር'];
const expenseHeaders_en = ['Date/Time', 'Item Name', 'Unit Price', 'Quantity', 'Total'];

// ለምርት ካታሎግ ርዕሶች
const productHeaders_am = ['ኮድ/ሞዴል', 'አይነት', 'የመነሻ ዋጋ', 'ዋስትና (ዓመት)'];
const productHeaders_en = ['Code/Model', 'Type', 'Base Price', 'Warranty (Years)'];

// ቋንቋውን የሚያስቀምጥ
let currentLang = localStorage.getItem('appLang') || 'am';


// 1. የወጪ ድምርን በራስ ሰር ማስላት (ለ index.html)
function calculateTotal() {
    const unitPrice = document.getElementById('item_unit_price');
    const quantity = document.getElementById('item_quantity');
    const totalExpense = document.getElementById('total_expense');

    if (unitPrice && quantity && totalExpense) {
        const price = parseFloat(unitPrice.value) || 0;
        const qty = parseFloat(quantity.value) || 0;
        totalExpense.value = (price * qty).toFixed(2);
    }
}

// የቃብድ ዋጋን ማጣራት
function validateDeposit() {
    const productPriceInput = document.getElementById('product_price');
    const depositInput = document.getElementById('deposit');

    if (productPriceInput && depositInput) {
        const price = parseFloat(productPriceInput.value) || 0;
        const deposit = parseFloat(depositInput.value) || 0;

        if (deposit > price) {
            const msg_am = `ቃብዱ (${deposit.toFixed(2)} ብር) ከምርቱ ዋጋ (${price.toFixed(2)} ብር) ሊበልጥ አይችልም። ሙሉ ዋጋውን ያስገቡ ወይም ቃብዱን ያስተካክሉ።`;
            const msg_en = `Deposit (${deposit.toFixed(2)} ETB) cannot exceed the Product Price (${price.toFixed(2)} ETB). Please enter the full price or adjust the deposit.`;
            
            alert(currentLang === 'am' ? msg_am : msg_en);
            depositInput.value = price.toFixed(2); 
            return false;
        }
    }
    return true;
}


// 2. የቋንቋ መቀየሪያ ተግባር (ለ Index እና Records)
function toggleLanguage() {
    // ቋንቋውን መቀየር የምንፈልገው በአዝራር ሲጫን ብቻ ነው። በ onload ጊዜ ከሆነ ቋሚውን እንጠቀማለን።
    if (event && event.type === 'click') {
        currentLang = currentLang === 'am' ? 'en' : 'am';
        localStorage.setItem('appLang', currentLang);
    }
    
    const elements = document.querySelectorAll('[data-am], [data-en]');

    elements.forEach(element => {
        const key = `data-${currentLang}`;
        if (element.hasAttribute(key)) {
            if (element.tagName.toLowerCase() === 'input' || element.id === 'lang-switch') return;
            
            if (element.parentNode && element.parentNode.id === 'import-type') {
                if (element.value === '') {
                    element.textContent = element.getAttribute(key);
                }
                return;
            }
            element.textContent = element.getAttribute(key);
        }
    });

    document.documentElement.lang = currentLang;
    
    // አስፈላጊ ገጾችን ማዘመን
    if (document.getElementById('income-table-container')) {
        displayRecords('income');
        displayRecords('expense');
    }
    if (document.getElementById('total-income')) {
        calculateSummary();
    }
    if (document.getElementById('product-table-container')) {
        displayProducts();
    }
    
    const searchInput = document.getElementById('record-search');
    if (searchInput) {
        const placeholderKey = `data-${currentLang}`;
        searchInput.placeholder = searchInput.getAttribute(placeholderKey);
    }
}


// 3. የፎርም ማስገቢያ ተግባር (ለ index.html)
function saveToLocalStorage(type, data) {
    const key = `${type}Records`; 
    const existingRecords = JSON.parse(localStorage.getItem(key) || '[]');
    data.timestamp = new Date().toLocaleString('am-ET'); 
    existingRecords.push(data);
    localStorage.setItem(key, JSON.stringify(existingRecords));
}

function handleFormSubmission(event, am_type, en_type) {
    event.preventDefault(); 
    
    const form = event.target;
    
    if (am_type === 'ገቢ') {
        if (!validateDeposit()) {
            return; 
        }
    }

    const formData = new FormData(form);
    const data = {};

    for (const [key, value] of formData.entries()) {
        data[key] = value;
    }
    
    const entryType = am_type === 'ገቢ' ? 'income' : 'expense';
    saveToLocalStorage(entryType, data);

    const type = currentLang === 'am' ? am_type : en_type;
    
    const message_am = `✅ ${type} መረጃ ተመዝግቧል!
    
    መረጃው በመሳሪያዎ ላይ ተቀምጧል። አሁን ወደ መዝገብ ገጽ እንሂድ።`;
    
    const message_en = `✅ ${type} Data Saved!
    
    It is now stored on your device. We will now redirect you to the records page.`;
    
    alert(currentLang === 'am' ? message_am : message_en);
    
    window.location.replace('records.html'); 
}


// 4. ለመዝገቦች ገጽ የሚሆኑ ተግባራት (ለ records.html)
function getRecords(type) {
    const key = `${type}Records`;
    return JSON.parse(localStorage.getItem(key) || '[]');
}

function createTable(type, data, headers_am, headers_en) {
    const headers = currentLang === 'am' ? headers_am : headers_en;
    const container = document.getElementById(`${type}-table-container`);
    
    const searchInput = document.getElementById('record-search');
    if (data.length === 0) {
        let message_am = "ምንም መዝገብ አልተመዘገበም።";
        let message_en = "No records registered yet.";
        
        if (searchInput && searchInput.value) {
             message_am = `ለ'${searchInput.value}' ምንም ${type === 'income' ? 'ገቢ' : 'ወጪ'} መዝገብ አልተገኘም።`;
             message_en = `No ${type} records found for '${searchInput.value}'.`;
        }

        container.innerHTML = `<p class="no-records">${currentLang === 'am' ? message_am : message_en}</p>`;
        return;
    }

    let tableHTML = '<table class="records-table"><thead><tr>';
    
    headers.forEach(header => {
        tableHTML += `<th>${header}</th>`;
    });
    tableHTML += '</tr></thead><tbody>';

    data.forEach(record => {
        tableHTML += '<tr>';
        
        if (type === 'income') {
            const price = parseFloat(record.product_price || 0);
            const deposit = parseFloat(record.deposit || 0);
            const remaining = (price - deposit).toFixed(2);
            
            tableHTML += `<td>${record.timestamp || ''}</td>`;
            tableHTML += `<td>${record.customer_name || ''}</td>`;
            tableHTML += `<td>${record.product_price || ''}</td>`;
            tableHTML += `<td>${record.deposit || ''}</td>`;
            tableHTML += `<td style="font-weight: bold; color: ${remaining > 0 ? '#E74C3C' : '#2ECC71'};">${remaining}</td>`;
            tableHTML += `<td>${record.sale_date || ''}</td>`;
            tableHTML += `<td>${record.warranty_expiry || ''}</td>`;
            tableHTML += `<td>${record.phone || ''}</td>`;
            tableHTML += `<td>${record.ft || ''}</td>`;
        } 
        else if (type === 'expense') {
            const total = (parseFloat(record.item_unit_price || 0) * parseFloat(record.item_quantity || 0)).toFixed(2);
            tableHTML += `<td>${record.timestamp || ''}</td>`;
            tableHTML += `<td>${record.item_name || ''}</td>`;
            tableHTML += `<td>${record.item_unit_price || ''}</td>`;
            tableHTML += `<td>${record.item_quantity || ''}</td>`;
            tableHTML += `<td>${total}</td>`;
        }
        tableHTML += '</tr>';
    });
    
    tableHTML += '</tbody></table>';
    container.innerHTML = tableHTML;
}

function displayRecords(type) {
    const allRecords = getRecords(type);
    const searchInput = document.getElementById('record-search');
    const searchTerm = searchInput ? searchInput.value.toLowerCase() : '';

    let filteredRecords = allRecords;

    if (searchTerm) {
        filteredRecords = allRecords.filter(record => {
            const recordValues = Object.values(record).join(' ').toLowerCase();
            return recordValues.includes(searchTerm);
        });
    }

    if (type === 'income') {
        createTable(type, filteredRecords, incomeHeaders_am, incomeHeaders_en);
    } else if (type === 'expense') {
        createTable(type, filteredRecords, expenseHeaders_am, expenseHeaders_en);
    }
}

function clearRecords(type) {
    const confirm_am = `ሁሉንም ${type === 'income' ? 'ገቢ' : 'ወጪ'} መዝገቦች በቋሚነት ማጥፋት ይፈልጋሉ?`;
    const confirm_en = `Are you sure you want to permanently delete ALL ${type} records?`;
    
    if (confirm(currentLang === 'am' ? confirm_am : confirm_en)) {
        const key = `${type}Records`;
        localStorage.removeItem(key);
        displayRecords(type); 
        
        const alert_am = `${type === 'income' ? 'ገቢ' : 'ወጪ'} መዝገቦች ተሰርዘዋል።`;
        const alert_en = `${type} records successfully deleted.`;
        alert(currentLang === 'am' ? alert_am : alert_en);
    }
}


// 5. የፋይናንስ ማጠቃለያን የማስላት ተግባር (ለ summary.html)
function calculateSummary() {
    const incomeRecords = getRecords('income');
    const expenseRecords = getRecords('expense');
    
    let totalIncome = 0;
    let totalExpense = 0;
    
    incomeRecords.forEach(record => {
        const price = parseFloat(record.product_price || 0);
        totalIncome += price; 
    });

    expenseRecords.forEach(record => {
        const unitPrice = parseFloat(record.item_unit_price || 0);
        const quantity = parseFloat(record.item_quantity || 0);
        totalExpense += (unitPrice * quantity);
    });

    const netProfit = totalIncome - totalExpense;
    
    const currency = currentLang === 'am' ? 'ብር' : 'ETB';
    
    if (document.getElementById('total-income')) {
        document.getElementById('total-income').textContent = `${totalIncome.toFixed(2)} ${currency}`;
    }
    if (document.getElementById('total-expense')) {
        document.getElementById('total-expense').textContent = `${totalExpense.toFixed(2)} ${currency}`;
    }
    
    const profitElement = document.getElementById('net-profit');
    if (profitElement) {
        profitElement.textContent = `${netProfit.toFixed(2)} ${currency}`;

        if (netProfit < 0) {
            profitElement.style.color = '#E74C3C'; 
        } else {
            profitElement.style.color = '#2ECC71'; 
        }
    }
}


// 6. መዝገቦችን ወደ CSV የሚያወርድ ተግባር (Export)
function exportRecords(type) {
    const records = getRecords(type);
    if (records.length === 0) {
        alert(currentLang === 'am' ? "ለማውረድ ምንም መዝገብ የለም።" : "No records to export.");
        return;
    }

    const headers_am = type === 'income' ? incomeHeaders_am : expenseHeaders_am;
    const headers_en = type === 'income' ? incomeHeaders_en : expenseHeaders_en;
    const headers = (currentLang === 'am' ? headers_am : headers_en).join(',');
    
    let csvContent = headers + '\n';
    
    records.forEach(record => {
        let row = [];
        if (type === 'income') {
            const price = parseFloat(record.product_price || 0);
            const deposit = parseFloat(record.deposit || 0);
            const remaining = (price - deposit).toFixed(2); 

            row.push(`"${record.timestamp || ''}"`);
            row.push(`"${record.customer_name || ''}"`);
            row.push(`"${record.product_price || '0'}"`);
            row.push(`"${record.deposit || '0'}"`);
            row.push(`"${remaining}"`); 
            row.push(`"${record.sale_date || ''}"`);
            row.push(`"${record.warranty_expiry || ''}"`);
            row.push(`"${record.phone || ''}"`);
            row.push(`"${record.ft || ''}"`);
        } else {
            const total = (parseFloat(record.item_unit_price || 0) * parseFloat(record.item_quantity || 0)).toFixed(2);
            row.push(`"${record.timestamp || ''}"`);
            row.push(`"${record.item_name || ''}"`);
            row.push(`"${record.item_unit_price || '0'}"`);
            row.push(`"${record.item_quantity || '0'}"`);
            row.push(`"${total}"`);
        }
        csvContent += row.join(',') + '\n';
    });

    const filename_am = `${type === 'income' ? 'የገቢ_መዝገብ' : 'የወጪ_መዝገብ'}_${new Date().toLocaleDateString('am-ET').replace(/\//g, '-')}.csv`;
    const filename_en = `${type}_records_${new Date().toISOString().slice(0, 10)}.csv`;
    const filename = currentLang === 'am' ? filename_am : filename_en;
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden'; 
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    alert(currentLang === 'am' ? "✅ መዝገቡ በCSV ፋይል ወርዷል።" : "✅ Records successfully exported to CSV file.");
}


// 7. መረጃን ከ CSV ወደ Local Storage የሚያስገባ ተግባር (Import)
function importRecords() {
    const fileInput = document.getElementById('import-file');
    const importType = document.getElementById('import-type').value;

    if (!fileInput.files.length) {
        alert(currentLang === 'am' ? "እባክዎ የCSV ፋይል ይምረጡ።" : "Please select a CSV file.");
        return;
    }
    if (!importType) {
        alert(currentLang === 'am' ? "እባክዎ ለማስገባት የሚፈልጉትን የመረጃ አይነት (ገቢ/ወጪ) ይምረጡ።" : "Please select the data type (Income/Expense) to import.");
        return;
    }

    const file = fileInput.files[0];
    const reader = new FileReader();

    reader.onload = function(e) {
        const csvContent = e.target.result;
        try {
            const newRecords = parseCSV(csvContent, importType);
            
            const key = `${importType}Records`;
            localStorage.setItem(key, JSON.stringify(newRecords));
            
            alert(currentLang === 'am' ? 
                `✅ ${newRecords.length} መዝገቦች ገብተዋል። ገጹን አድሰው።` :
                `✅ ${newRecords.length} records successfully imported. Please refresh the page.`);
            
            window.location.reload(); 

        } catch (error) {
            console.error("Import Error:", error);
            alert(currentLang === 'am' ? "⚠️ የፋይሉን መረጃ ማስገባት አልተቻለም። የፋይሉን ቅርጽ ያረጋግጡ።" : "⚠️ Failed to import file data. Please check the file format.");
        }
    };

    reader.readAsText(file);
}

// የ CSV ጽሁፍን ወደ JSON የሚቀይር አጋዥ ተግባር
function parseCSV(csvText, type) {
    const lines = csvText.trim().split('\n');
    if (lines.length < 2) return [];

    const dataLines = lines.slice(1);
    const records = [];
    
    const keys_with_balance = type === 'income' ? [
        'timestamp', 'customer_name', 'product_price', 'deposit', 
        'remaining_balance_placeholder', 
        'sale_date', 'warranty_expiry', 'phone', 'ft'
    ] : [
        'timestamp', 'item_name', 'item_unit_price', 'item_quantity'
    ];

    dataLines.forEach(line => {
        const values = line.match(/(?:"[^"]*"|[^,])+/g) || [];
        
        const cleanedValues = values.map(v => v.replace(/^"|"$/g, '').trim());

        if (cleanedValues.length >= keys_with_balance.length || (type === 'expense' && cleanedValues.length >= 5)) {
            let record = {};
            let valueIndex = 0; 
            
            for (let keyIndex = 0; keyIndex < keys_with_balance.length; keyIndex++) {
                const key = keys_with_balance[keyIndex];
                if (key !== 'remaining_balance_placeholder') {
                    record[key] = cleanedValues[valueIndex] || '';
                    valueIndex++;
                } else {
                    valueIndex++; 
                }
            }
            records.push(record);
        }
    });

    return records;
}


// *** 8. የምርት ካታሎግ አስተዳደር (ለ products.html) ***

function getProducts() {
    return JSON.parse(localStorage.getItem('productCatalog') || '[]');
}

function handleProductSubmission(event) {
    event.preventDefault(); 
    
    const form = event.target;
    const formData = new FormData(form);
    const data = {};

    for (const [key, value] of formData.entries()) {
        data[key] = value;
    }
    
    const existingProducts = getProducts();
    
    const isDuplicate = existingProducts.some(p => p.product_code === data.product_code);
    if (isDuplicate) {
        alert(currentLang === 'am' ? `⚠️ የሞዴል ኮድ (${data.product_code}) አስቀድሞ ተመዝግቧል።` : `⚠️ Product Code (${data.product_code}) already exists.`);
        return;
    }

    existingProducts.push(data);
    localStorage.setItem('productCatalog', JSON.stringify(existingProducts));

    alert(currentLang === 'am' ? "✅ ምርቱ በተሳካ ሁኔታ ወደ ካታሎግ ገብቷል።" : "✅ Product successfully added to the catalog.");
    
    form.reset(); 
    displayProducts(); 
}

function displayProducts() {
    const products = getProducts();
    const container = document.getElementById('product-table-container');
    const headers = currentLang === 'am' ? productHeaders_am : productHeaders_en;

    if (!container) return; 

    if (products.length === 0) {
        container.innerHTML = `<p class="no-records" data-am="ካታሎግ ባዶ ነው። አዲስ ምርት ያስመዝግቡ።" data-en="Catalog is empty. Register a new product.">
            ካታሎግ ባዶ ነው። አዲስ ምርት ያስመዝግቡ።
        </p>`;
        return;
    }

    let tableHTML = '<table class="records-table"><thead><tr>';
    
    headers.forEach(header => {
        tableHTML += `<th>${header}</th>`;
    });
    tableHTML += '</tr></thead><tbody>';

    products.forEach(product => {
        tableHTML += '<tr>';
        tableHTML += `<td>${product.product_code || ''}</td>`;
        tableHTML += `<td>${product.product_type || ''}</td>`;
        tableHTML += `<td>${(parseFloat(product.base_price) || 0).toFixed(2)}</td>`;
        tableHTML += `<td>${product.warranty_years || '0'}</td>`;
        tableHTML += '</tr>';
    });
    
    tableHTML += '</tbody></table>';
    container.innerHTML = tableHTML;
}

function clearProducts() {
    const confirm_am = "ሁሉንም የምርት ካታሎግ መዝገቦች በቋሚነት ማጥፋት ይፈልጋሉ?";
    const confirm_en = "Are you sure you want to permanently delete ALL product catalog records?";
    
    if (confirm(currentLang === 'am' ? confirm_am : confirm_en)) {
        localStorage.removeItem('productCatalog');
        displayProducts(); 
        
        const alert_am = "የምርት ካታሎግ ተሰርዟል።";
        const alert_en = "Product catalog successfully deleted.";
        alert(currentLang === 'am' ? alert_am : alert_en);
    }
}


// ገጹ ሲጫን (Initialization)
document.addEventListener('DOMContentLoaded', () => {
    // የወጪ ድምርን በራስ ሰር ማስላት (index.html)
    const unitPrice = document.getElementById('item_unit_price');
    const quantity = document.getElementById('item_quantity');
    
    if (unitPrice && quantity) {
        unitPrice.addEventListener('input', calculateTotal);
        quantity.addEventListener('input', calculateTotal);
    }

    // የቃብድ ማጣሪያን በዋጋ ላይ ማዘጋጀት (index.html)
    const productPrice = document.getElementById('product_price');
    const deposit = document.getElementById('deposit');
    
    if (productPrice && deposit) {
        productPrice.addEventListener('input', () => {
             if (parseFloat(deposit.value) > parseFloat(productPrice.value)) {
                 deposit.value = productPrice.value;
             }
        });
        
        deposit.addEventListener('input', validateDeposit);
    }
    
    // ለቋንቋ መቀየሪያ የተመረጠውን ዋጋ መተርጎም
    const importSelect = document.getElementById('import-type');
    if (importSelect) {
        importSelect.addEventListener('change', toggleLanguage);
    }
    
    // ገጹ ሲጫን መጀመሪያውኑ ቋንቋውን ማዘጋጀት
    toggleLanguage();
});

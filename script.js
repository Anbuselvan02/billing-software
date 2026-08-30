let state = {
  fromConsumer: null,
  toCustomer: null,
  lastGeneratedBill: null,
  billHistory: []
};

// TAB SWITCHING FUNCTIONALITY
function switchTab(tabName) {
  document.querySelectorAll('.tab-content').forEach(tab => tab.classList.remove('active'));
  document.querySelectorAll('.nav-btn').forEach(btn => btn.classList.remove('active'));

  if (tabName === 'new-bill') {
    document.getElementById('tab-new-bill').classList.add('active');
    document.getElementById('btn-nav-new').classList.add('active');
  } else if (tabName === 'bill-history') {
    document.getElementById('tab-bill-history').classList.add('active');
    document.getElementById('btn-nav-history').classList.add('active');
    renderHistoryTable();
  }
}

function searchEntity(type) {
  const input = document.getElementById(`${type}-search-input`).value.trim();
  if (!input) {
    alert(`Please enter a name for ${type === 'from' ? 'Consumer' : 'Customer'}.`);
    return;
  }
  const entityData = {
    id: `${type.toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`,
    name: input,
    phone: "N/A",
    address: "N/A"
  };
  setEntity(type, entityData);
}

function addNewEntity(type) {
  const entityType = type === 'from' ? 'Consumer' : 'Customer';
  const name = prompt(`Enter new ${entityType} Name:`);
  
  if (name && name.trim() !== '') {
    const phone = prompt(`Enter ${entityType} Phone Number:`) || "N/A";
    const address = prompt(`Enter ${entityType} Address:`) || "N/A";

    const entityData = {
      id: `${type.toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`,
      name: name.trim(),
      phone: phone.trim(),
      address: address.trim()
    };
    setEntity(type, entityData);
  }
}

function setEntity(type, entity) {
  if (type === 'from') {
    state.fromConsumer = entity;
    document.getElementById('from-name').textContent = `${entity.name} (${entity.id})`;
    document.getElementById('from-phone').textContent = entity.phone;
    document.getElementById('from-address').textContent = entity.address;
    document.getElementById('from-selected').style.display = 'block';
  } else {
    state.toCustomer = entity;
    document.getElementById('to-name').textContent = `${entity.name} (${entity.id})`;
    document.getElementById('to-phone').textContent = entity.phone;
    document.getElementById('to-address').textContent = entity.address;
    document.getElementById('to-selected').style.display = 'block';
  }
}

// CALCULATE SUBTOTAL & TOTAL WITH QUANTITY
function calculateTotal() {
  const quantity = parseInt(document.getElementById('quantity').value) || 1;
  const weight = parseFloat(document.getElementById('weight').value) || 0;
  const rate = parseFloat(document.getElementById('rate').value) || 0;
  const taxPercent = parseFloat(document.getElementById('tax-rate').value) || 0;

  const subtotal = quantity * weight * rate;
  const taxAmount = subtotal * (taxPercent / 100);
  const total = subtotal + taxAmount;

  document.getElementById('subtotal').value = subtotal.toFixed(2);
  document.getElementById('final-total').value = total.toFixed(2);
}

function handleFormSubmit(e) {
  e.preventDefault();

  if (!state.fromConsumer) {
    alert('Please search or add a "From" Consumer!');
    return;
  }
  if (!state.toCustomer) {
    alert('Please search or add a "To" Customer!');
    return;
  }

  const shopName = document.getElementById('shop-name-input').value.trim() || 'GOLD JEWELLERY SHOP';
  const shopSub = document.getElementById('shop-sub-input').value.trim() || '';

  const billObj = {
    billId: `BILL-${Math.floor(100000 + Math.random() * 900000)}`,
    timestamp: new Date().toLocaleString(),
    shopInfo: {
      name: shopName,
      tagline: shopSub
    },
    fromConsumer: state.fromConsumer,
    toCustomer: state.toCustomer,
    itemDetails: {
      description: document.getElementById('item-desc').value,
      quantity: parseInt(document.getElementById('quantity').value) || 1,
      weightGrams: parseFloat(document.getElementById('weight').value),
      ratePerGram: parseFloat(document.getElementById('rate').value)
    },
    financialSummary: {
      subtotal: parseFloat(document.getElementById('subtotal').value),
      taxRatePercentage: parseFloat(document.getElementById('tax-rate').value),
      totalAmount: parseFloat(document.getElementById('final-total').value)
    }
  };

  state.lastGeneratedBill = billObj;
  state.billHistory.unshift(billObj);

  document.getElementById('download-group').style.display = 'flex';
  alert(`Bill ${billObj.billId} generated and saved to History!`);
}

// RENDER HISTORY TABLE
function renderHistoryTable(filteredList = null) {
  const tbody = document.getElementById('history-table-body');
  const data = filteredList || state.billHistory;

  if (data.length === 0) {
    tbody.innerHTML = `<tr><td colspan="8" class="text-center">No bill history available.</td></tr>`;
    return;
  }

  tbody.innerHTML = data.map(b => `
    <tr>
      <td><strong>${b.billId}</strong></td>
      <td>${b.timestamp}</td>
      <td>${b.fromConsumer.name}</td>
      <td>${b.toCustomer.name}</td>
      <td>${b.itemDetails.description}</td>
      <td>${b.itemDetails.quantity}</td>
      <td>₹${b.financialSummary.totalAmount.toFixed(2)}</td>
      <td>
        <button class="btn btn-print btn-action" onclick="printSpecificBill('${b.billId}')">🖨️ Print</button>
        <button class="btn btn-download-pdf btn-action" onclick="downloadSpecificPDF('${b.billId}')">📥 PDF</button>
      </td>
    </tr>
  `).join('');
}

// FILTER HISTORY
function filterHistory() {
  const query = document.getElementById('history-search').value.toLowerCase();
  const filtered = state.billHistory.filter(b => 
    b.billId.toLowerCase().includes(query) ||
    b.fromConsumer.name.toLowerCase().includes(query) ||
    b.toCustomer.name.toLowerCase().includes(query) ||
    b.itemDetails.description.toLowerCase().includes(query)
  );
  renderHistoryTable(filtered);
}

// PRINTING FUNCTIONS
function printBill() {
  if (state.lastGeneratedBill) triggerPrint(state.lastGeneratedBill);
}

function printSpecificBill(billId) {
  const bill = state.billHistory.find(b => b.billId === billId);
  if (bill) triggerPrint(bill);
}

function triggerPrint(b) {
  document.getElementById('p-shop-name').textContent = b.shopInfo ? b.shopInfo.name : 'GOLD JEWELLERY SHOP';
  document.getElementById('p-shop-sub').textContent = b.shopInfo ? b.shopInfo.tagline : '';

  document.getElementById('p-bill-id').textContent = `Bill No: ${b.billId}`;
  document.getElementById('p-date').textContent = `Date: ${b.timestamp}`;
  
  document.getElementById('p-from').textContent = `${b.fromConsumer.name} (${b.fromConsumer.id})`;
  document.getElementById('p-from-phone').textContent = b.fromConsumer.phone;
  document.getElementById('p-from-address').textContent = b.fromConsumer.address;

  document.getElementById('p-to').textContent = `${b.toCustomer.name} (${b.toCustomer.id})`;
  document.getElementById('p-to-phone').textContent = b.toCustomer.phone;
  document.getElementById('p-to-address').textContent = b.toCustomer.address;

  document.getElementById('p-item').textContent = b.itemDetails.description;
  document.getElementById('p-qty').textContent = b.itemDetails.quantity;
  document.getElementById('p-weight').textContent = b.itemDetails.weightGrams.toFixed(2);
  document.getElementById('p-rate').textContent = `₹${b.itemDetails.ratePerGram.toFixed(2)}`;
  document.getElementById('p-subtotal').textContent = `₹${b.financialSummary.subtotal.toFixed(2)}`;

  document.getElementById('p-sub').textContent = `₹${b.financialSummary.subtotal.toFixed(2)}`;
  document.getElementById('p-tax').textContent = `${b.financialSummary.taxRatePercentage}%`;
  document.getElementById('p-total').textContent = `₹${b.financialSummary.totalAmount.toFixed(2)}`;

  window.print();
}

// PDF GENERATION
function downloadPDF() {
  if (state.lastGeneratedBill) generatePDF(state.lastGeneratedBill);
}

function downloadSpecificPDF(billId) {
  const bill = state.billHistory.find(b => b.billId === billId);
  if (bill) generatePDF(bill);
}

function generatePDF(b) {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();

  const shopName = b.shopInfo ? b.shopInfo.name : 'GOLD JEWELLERY SHOP';
  const shopTagline = b.shopInfo ? b.shopInfo.tagline : '';

  doc.setFillColor(30, 41, 59);
  doc.rect(0, 0, 210, 35, 'F');
  
  doc.setTextColor(245, 158, 11);
  doc.setFontSize(15);
  doc.setFont(undefined, 'bold');
  doc.text(shopName.toUpperCase(), 14, 15);

  doc.setTextColor(203, 213, 225);
  doc.setFontSize(9);
  doc.setFont(undefined, 'normal');
  doc.text(shopTagline, 14, 22);

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(11);
  doc.setFont(undefined, 'bold');
  doc.text("GOLD PURCHASE INVOICE", 14, 29);

  doc.setFontSize(9);
  doc.setFont(undefined, 'normal');
  doc.text(`Invoice #: ${b.billId}`, 150, 15);
  doc.text(`Date: ${b.timestamp}`, 150, 22);

  doc.setTextColor(15, 23, 42);
  doc.setFontSize(11);
  doc.setFont(undefined, 'bold');
  doc.text("FROM (Consumer):", 14, 45);
  doc.setFont(undefined, 'normal');
  doc.setFontSize(10);
  doc.text(`Name: ${b.fromConsumer.name}`, 14, 51);
  doc.text(`ID: ${b.fromConsumer.id}`, 14, 57);
  doc.text(`Phone: ${b.fromConsumer.phone}`, 14, 63);
  doc.text(`Address: ${b.fromConsumer.address}`, 14, 69);

  doc.setFont(undefined, 'bold');
  doc.setFontSize(11);
  doc.text("TO (Customer):", 120, 45);
  doc.setFont(undefined, 'normal');
  doc.setFontSize(10);
  doc.text(`Name: ${b.toCustomer.name}`, 120, 51);
  doc.text(`ID: ${b.toCustomer.id}`, 120, 57);
  doc.text(`Phone: ${b.toCustomer.phone}`, 120, 63);
  doc.text(`Address: ${b.toCustomer.address}`, 120, 69);

  doc.autoTable({
    startY: 78,
    head: [['Item Description', 'Qty', 'Weight (g)', 'Rate/g (Rs)', 'Subtotal (Rs)']],
    body: [[
      b.itemDetails.description,
      b.itemDetails.quantity,
      b.itemDetails.weightGrams.toFixed(2),
      `Rs. ${b.itemDetails.ratePerGram.toFixed(2)}`,
      `Rs. ${b.financialSummary.subtotal.toFixed(2)}`
    ]],
    headStyles: { fillColor: [51, 65, 85] }
  });

  const finalY = doc.lastAutoTable.finalY + 10;
  doc.setFontSize(10);
  doc.text(`Subtotal: Rs. ${b.financialSummary.subtotal.toFixed(2)}`, 140, finalY);
  doc.text(`Tax (${b.financialSummary.taxRatePercentage}%): Rs. ${(b.financialSummary.totalAmount - b.financialSummary.subtotal).toFixed(2)}`, 140, finalY + 6);
  
  doc.setFont(undefined, 'bold');
  doc.setFontSize(12);
  doc.setTextColor(217, 119, 6);
  doc.text(`Total Amount: Rs. ${b.financialSummary.totalAmount.toFixed(2)}`, 140, finalY + 14);

  doc.save(`${b.billId}.pdf`);
}
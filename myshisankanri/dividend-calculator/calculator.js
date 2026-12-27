const form = document.querySelector('#dividend-form');
const dividend = document.querySelector('#dividend');
const growth = document.querySelector('#growth');
const projection = document.querySelector('#projection');
const yen = new Intl.NumberFormat('ja-JP', { maximumFractionDigits: 0 });
const formatYen = (amount) => `${yen.format(amount)}円`;

function calculate() {
  const annual = dividend.valueAsNumber;
  const multiplier = 1 + growth.valueAsNumber / 100;
  const rows = [];

  for (let year = 0; year <= 5; year += 1) {
    const projectedAnnual = annual * multiplier ** year;
    const row = document.createElement('tr');
    const label = document.createElement('th');
    label.scope = 'row';
    label.textContent = year === 0 ? '現在' : `${year}年後`;
    row.append(label);
    row.insertCell().textContent = formatYen(projectedAnnual);
    row.insertCell().textContent = formatYen(projectedAnnual / 12);
    rows.push(row);
  }

  projection.replaceChildren(...rows);
  document.querySelector('#results').hidden = false;
  document.querySelector('#current-monthly').textContent = formatYen(annual / 12);
  document.querySelector('#future-annual').textContent = rows[5].cells[1].textContent;
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  calculate();
});

calculate();

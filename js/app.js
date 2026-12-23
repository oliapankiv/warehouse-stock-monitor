'use strict';

const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
const integer = new Intl.NumberFormat('en-US');

const elements = {
  status: document.getElementById('status'),
  content: document.getElementById('content'),
  body: document.getElementById('products-body'),
  totalCount: document.getElementById('total-count'),
  totalReorder: document.getElementById('total-reorder'),
  totalValue: document.getElementById('total-value'),
};

function createCell(text, className) {
  const cell = document.createElement('td');
  cell.textContent = text;

  if (className) cell.className = className;

  return cell;
}

function createRow(product) {
  const tr = document.createElement('tr');

  if (product.needsReorder()) tr.classList.add('row--reorder');
  if (product.discontinued) tr.classList.add('row--discontinued');

  const status = product.status;
  const badge = document.createElement('span');
  badge.className = `badge badge--${status.kind}`;
  badge.textContent = status.text;
  const statusCell = document.createElement('td');
  statusCell.append(badge);

  tr.append(
    createCell(product.name),
    createCell(product.categoryName),
    createCell(product.supplierName),
    createCell(currency.format(product.unitPrice), 'num'),
    createCell(integer.format(product.unitsInStock), 'num'),
    statusCell
  );

  return tr;
}

function renderTotals(visible) {
  const reorderCount = visible.filter(product => product.needsReorder()).length;
  const value = visible.reduce((sum, product) => sum + product.stockValue, 0);

  elements.totalCount.textContent = integer.format(visible.length);
  elements.totalReorder.textContent = integer.format(reorderCount);
  elements.totalValue.textContent = currency.format(Math.round(value * 100) / 100);
}

function renderProducts(visibleProducts) {
  if (visibleProducts.length === 0) {
    const tr = document.createElement('tr');
    const td = createCell('Немає товарів для відображення.', 'empty');

    td.colSpan = 6;
    tr.append(td);
    elements.body.replaceChildren(tr);
  } else {
    elements.body.replaceChildren(...visibleProducts.map(createRow));
  }

  renderTotals(visibleProducts);
}

function showLoading() {
  elements.content.hidden = true;
  elements.status.className = 'status status--loading';

  const spinner = document.createElement('span');
  spinner.className = 'spinner';
  spinner.setAttribute('aria-hidden', 'true');

  const text = document.createElement('span');
  text.textContent = 'Завантаження товарів…';
  elements.status.replaceChildren(spinner, text);
  elements.status.hidden = false;
}

function showError(error) {
  elements.content.hidden = true;
  elements.status.className = 'status status--error';
  elements.status.setAttribute('role', 'alert');

  const message = document.createElement('p');
  message.textContent = `Не вдалося завантажити товари: ${error.message}`;

  const retry = document.createElement('button');
  retry.type = 'button';
  retry.className = 'button';
  retry.textContent = 'Спробувати ще раз';
  retry.addEventListener('click', load);

  elements.status.replaceChildren(message, retry);
  elements.status.hidden = false;
  retry.focus();
}

function showContent() {
  elements.status.hidden = true;
  elements.status.setAttribute('role', 'status');
  elements.status.replaceChildren();
  elements.content.hidden = false;
}

async function load() {
  showLoading();

  try {
    const products = await loadProducts();
    renderProducts(products);
    showContent();
  } catch (error) {
    console.error(error);
    showError(error);
  }
}

load();

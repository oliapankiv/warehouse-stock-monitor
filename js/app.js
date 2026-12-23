'use strict';

const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
const integer = new Intl.NumberFormat('en-US');

const elements = {
  state: document.getElementById('state'),
  content: document.getElementById('content'),
  body: document.getElementById('products-body'),
  totalCount: document.getElementById('total-count'),
  totalReorder: document.getElementById('total-reorder'),
  totalValue: document.getElementById('total-value'),
  filters: document.getElementById('filters'),
  searchInput: document.getElementById('search'),
  categorySelect: document.getElementById('category'),
  sortSelect: document.getElementById('sort'),
};

let products = [];

/** Column headers, used as cell labels when the table turns into cards on small screens. */
const columnLabels = [...document.querySelectorAll('.products thead th')].map(th => th.textContent.trim());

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

  [...tr.cells].forEach((cell, index) => cell.dataset.label = columnLabels[index]);

  return tr;
}

function renderTotals(visible) {
  const reorderCount = visible.filter(product => product.needsReorder()).length;
  const value = visible.reduce((sum, product) => sum + product.stockValue, 0);

  elements.totalCount.textContent = integer.format(visible.length);
  elements.totalReorder.textContent = integer.format(reorderCount);
  elements.totalValue.textContent = currency.format(Math.round(value * 100) / 100);
}

function createEmptyRow() {
  const tr = document.createElement('tr');
  const td = createCell('Немає товарів для відображення.', 'empty');

  td.colSpan = 6;
  tr.append(td);

  return tr;
}

function renderProducts(visible) {
  const rows = visible.length > 0 ? visible.map(createRow) : [createEmptyRow()];

  elements.body.replaceChildren(...rows);
  renderTotals(visible);
}

/** Shows the loading or error panel in place of the table. */
function showState(kind, ...children) {
  elements.state.className = `state state--${kind}`;
  elements.state.setAttribute('role', kind === 'error' ? 'alert' : 'status');
  elements.state.replaceChildren(...children);
  elements.state.hidden = false;
  elements.content.hidden = true;
}

function showLoading() {
  const spinner = document.createElement('span');
  spinner.className = 'spinner';
  spinner.setAttribute('aria-hidden', 'true');

  const text = document.createElement('span');
  text.textContent = 'Завантаження товарів…';

  showState('loading', spinner, text);
}

function showError(error) {
  const message = document.createElement('p');
  message.textContent = `Не вдалося завантажити товари: ${error.message}`;

  const retry = document.createElement('button');
  retry.type = 'button';
  retry.className = 'button';
  retry.textContent = 'Спробувати ще раз';
  retry.addEventListener('click', load);

  showState('error', message, retry);
  retry.focus();
}

function showContent() {
  elements.state.hidden = true;
  elements.state.replaceChildren();
  elements.content.hidden = false;
}

/** Applies the search, category and sort controls to the loaded products. */
function getVisibleProducts() {
  const query = elements.searchInput.value.trim().toLocaleLowerCase();
  const categoryId = elements.categorySelect.value === '' ? null : Number(elements.categorySelect.value);
  const [sortKey, direction] = elements.sortSelect.value.split(':');

  const visible = products.filter(product =>
    (categoryId === null || product.categoryId === categoryId) &&
    (!query || product.name.toLocaleLowerCase().includes(query))
  );

  if (sortKey) {
    const sign = direction === 'desc' ? -1 : 1;

    visible.sort((a, b) => sign * (a[sortKey] - b[sortKey]) || a.name.localeCompare(b.name));
  }

  return visible;
}

function render() {
  renderProducts(getVisibleProducts());
}

function renderCategoryOptions() {
  const categories = new Map(products.map((product) => [product.categoryId, product.categoryName]));
  const options = [...categories]
    .sort(([, nameA], [, nameB]) => nameA.localeCompare(nameB))
    .map(([id, name]) => new Option(name, id));

  elements.categorySelect.replaceChildren(new Option('Усі категорії', ''), ...options);
}

// "input" fires both for typing and for select changes, and bubbles up to the form
elements.filters.addEventListener('input', render);
elements.filters.addEventListener('submit', event => event.preventDefault());

async function load() {
  showLoading();

  try {
    products = await loadProducts();
    renderCategoryOptions();
    render();
    showContent();
  } catch (error) {
    console.error(error);
    showError(error);
  }
}

load();

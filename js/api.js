'use strict';

const ROOT_URL = 'https://services.odata.org/V4/Northwind/Northwind.svc/';
/** Time limit for the whole load, all pages. */
const REQUEST_TIMEOUT_MS = 10000;

/** Products with the fields we need, plus the category and the supplier pulled in through $expand (one request instead of three) */
const PRODUCTS_QUERY =
  'Products?$select=ProductID,ProductName,SupplierID,CategoryID,UnitPrice,' +
  'UnitsInStock,UnitsOnOrder,ReorderLevel,Discontinued' +
  '&$expand=Category($select=CategoryName),Supplier($select=CompanyName,Country)';

async function fetchJson(url, signal) {
  try {
    let response;

    try {
      response = await fetch(url, { headers: { Accept: 'application/json' }, signal });
    } catch (error) {
      if (error instanceof TypeError) {
        throw new Error("Немає з'єднання з сервером");
      }

      throw error;
    }

    if (!response.ok) {
      throw new Error(`Сервер відповів зі статусом ${response.status} ${response.statusText}`);
    }

    try {
      return await response.json();
    } catch (error) {
      // the body is not JSON, e.g. an HTML page from a proxy or a Wi-Fi login page
      if (error instanceof SyntaxError) {
        throw new Error('Сервер повернув некоректні дані');
      }

      throw error;
    }
  } catch (error) {
    // AbortSignal.timeout() aborts with a "TimeoutError"
    if (error.name === 'TimeoutError') {
      throw new Error(`Сервер не відповів за ${REQUEST_TIMEOUT_MS / 1000} секунд`);
    }

    throw error;
  }
}

/** The service returns 20 entities per page and puts the link to the next page in "@odata.nextLink", so we follow it until it is gone. */
async function loadProducts() {
  const products = [];
  const signal = AbortSignal.timeout(REQUEST_TIMEOUT_MS);
  let url = new URL(PRODUCTS_QUERY, ROOT_URL).href;

  while (url) {
    const list = await fetchJson(url, signal);

    if (!Array.isArray(list?.value)) {
      throw new Error('Неочікуваний формат відповіді сервісу');
    }

    products.push(...list.value.map(Product.fromOData));

    const next = list['@odata.nextLink'];
    // nextLink is relative to the root url
    url = next ? new URL(next, ROOT_URL).href : null;
  }

  return products;
}

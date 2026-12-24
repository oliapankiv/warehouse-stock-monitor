### Асистент яким користувалась
Claude Code

### Ключові промпти:
`I'm building a plain HTML/CSS/JS app on the Northwind OData V4 service: https://services.odata.org/V4/Northwind/Northwind.svc/. I need Products with their category name and supplier name. Don't write any code yet. Show me how to query this service: which OData options I need, whether there is pagination.`

```
1. Add table to index.html with folowing columns: name, category, supplier, price, stock, status. Create js/app.js that renders the products. Highlight rows that need reordering (add needsReorder() method to Product class (it should be calculated as discontinued = false and unitsInStock ≤ reorderLevel)).
2. Add totals above the table for the currently visible rows: the product count, how many need reordering (use needsReorder()), and the stock value (add stockValue property to Product class (it should be calculated as UnitPrice × UnitsInStock, 2 decimals)).
3. Show a loading state while the data loads, and an error message with a retry button if it fails.
Build the DOM with textContent, not innerHTML. Styles go in css/styles.css.
```

`Make the page comfortable to read at 375 px wide. Turn the table into cards on small screens, and make sure nothing overflows horizontally.`

`Review my code and find room for improvements. Do NOT change or rewrite any files, only give me the list what, where and why i need to change. Check for: security, repeated logic, error handling, bugs and edge cases.`

### Що зробила та перевірила сама:

- Додала api (запит для завантаження всіх товарів з пагінацією `js/api.js`).
- Додала фільтр за категорією, пошук за назвою без урахування регістру, сортування за ціною та за залишком.
- Написала та перевірила sql запити.
- Перед кожним комітом перевіряла що саме я комічу (чи немає нічого зайвого, чи працює те що змінено/дописано та чи читабельний код).
- В кінці перевірила весь застосунок чи відповідає всім вимогам.
- Після кожної зміни від Claude Code переглядала diff рядок за рядком що саме він змінив та чи нічого не поламав.

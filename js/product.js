'use strict';

class Product {
  constructor({ id, name, categoryId, categoryName, supplierId, supplierName, supplierCountry, unitPrice, unitsInStock, unitsOnOrder, reorderLevel, discontinued }) {
    this.id = id;
    this.name = name;
    this.categoryId = categoryId;
    this.categoryName = categoryName;
    this.supplierId = supplierId;
    this.supplierName = supplierName;
    this.supplierCountry = supplierCountry;
    this.unitPrice = unitPrice;
    this.unitsInStock = unitsInStock;
    this.unitsOnOrder = unitsOnOrder;
    this.reorderLevel = reorderLevel;
    this.discontinued = discontinued;
  }

  get stockValue() {
    return Math.round(this.unitPrice * this.unitsInStock * 100) / 100;
  }

  get status() {
    if (this.discontinued) return { text: 'Знято з продажу', kind: 'discontinued' };
    if (this.needsReorder()) return { text: 'Дозамовити', kind: 'reorder' };
    return { text: 'В наявності', kind: 'ok' };
  }

  needsReorder() {
    return !this.discontinued && this.unitsInStock <= this.reorderLevel;
  }

  /** Maps a raw OData entity to a Product. */
  static fromOData(raw) {
    return new Product({
      id: raw.ProductID,
      name: raw.ProductName,
      categoryId: raw.CategoryID,
      categoryName: raw.Category ? raw.Category.CategoryName : '—',
      supplierId: raw.SupplierID,
      supplierName: raw.Supplier ? raw.Supplier.CompanyName : '—',
      supplierCountry: raw.Supplier ? raw.Supplier.Country : '',
      unitPrice: Number(raw.UnitPrice) || 0,
      unitsInStock: Number(raw.UnitsInStock) || 0,
      unitsOnOrder: Number(raw.UnitsOnOrder) || 0,
      reorderLevel: Number(raw.ReorderLevel) || 0,
      discontinued: Boolean(raw.Discontinued),
    });
  }
}

import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import type { Product, SaleWithProduct, TrafficSource, PaymentMethod, ShopName, OrderStatus } from '../lib/database.types';
import { formatIDR, formatShortDate } from '../lib/utils';
import { Plus, Edit2, Trash2, X, Download, Upload, Search, ArrowUpDown } from 'lucide-react';
import * as XLSX from 'xlsx';

const formatDateToInput = (isoDate: string): string => {
  const [year, month, day] = isoDate.split('-');
  return `${day}/${month}/${year}`;
};

const formatInputToISO = (inputDate: string): string => {
  const [day, month, year] = inputDate.split('/');
  return `${year}-${month}-${day}`;
};

export default function SalesManager() {
  const [sales, setSales] = useState<SaleWithProduct[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [trafficSources, setTrafficSources] = useState<TrafficSource[]>([]);
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);
  const [shopNames, setShopNames] = useState<ShopName[]>([]);
  const [orderStatuses, setOrderStatuses] = useState<OrderStatus[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSale, setEditingSale] = useState<SaleWithProduct | null>(null);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [importFile, setImportFile] = useState<File | null>(null);
  const [importStatus, setImportStatus] = useState<string>('');
  const [isImporting, setIsImporting] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'date' | 'product' | 'buyer' | 'quantity'>('date');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [formData, setFormData] = useState({
    product_id: '',
    quantity: '',
    sale_date: formatDateToInput(new Date().toISOString().split('T')[0]),
    traffic_source_id: '',
    buyer_name: '',
    no_resi: '',
    payment_method_id: '',
    shop_name_id: '',
    order_status_id: '',
  });

  useEffect(() => {
    fetchSales();
    fetchProducts();
    fetchTrafficSources();
    fetchPaymentMethods();
    fetchShopNames();
    fetchOrderStatuses();
  }, []);

  const fetchSales = async () => {
    const { data, error } = await supabase
      .from('sales')
      .select('*, products(*), traffic_sources(*), payment_methods(*), shop_names(*), order_statuses(*)')
      .order('sale_date', { ascending: false });

    if (error) {
      console.error('Error fetching sales:', error);
    } else {
      setSales(data || []);
    }
  };

  const fetchProducts = async () => {
    const { data, error } = await supabase.from('products').select('*').order('name');

    if (error) {
      console.error('Error fetching products:', error);
    } else {
      setProducts(data || []);
    }
  };

  const fetchTrafficSources = async () => {
    const { data, error } = await supabase.from('traffic_sources').select('*').order('name');

    if (error) {
      console.error('Error fetching traffic sources:', error);
    } else {
      setTrafficSources(data || []);
    }
  };

  const fetchPaymentMethods = async () => {
    const { data, error } = await supabase.from('payment_methods').select('*').order('name');

    if (error) {
      console.error('Error fetching payment methods:', error);
    } else {
      setPaymentMethods(data || []);
    }
  };

  const fetchShopNames = async () => {
    const { data, error } = await supabase.from('shop_names').select('*').order('name');

    if (error) {
      console.error('Error fetching shop names:', error);
    } else {
      setShopNames(data || []);
    }
  };

  const fetchOrderStatuses = async () => {
    const { data, error } = await supabase.from('order_statuses').select('*').order('name');

    if (error) {
      console.error('Error fetching order statuses:', error);
    } else {
      setOrderStatuses(data || []);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const saleData = {
      product_id: formData.product_id,
      quantity: parseInt(formData.quantity),
      sale_date: formatInputToISO(formData.sale_date),
      traffic_source_id: formData.traffic_source_id || null,
      buyer_name: formData.buyer_name || null,
      no_resi: formData.no_resi || null,
      payment_method_id: formData.payment_method_id || null,
      shop_name_id: formData.shop_name_id || null,
      order_status_id: formData.order_status_id || null,
    };

    if (editingSale) {
      const { error } = await supabase.from('sales').update(saleData).eq('id', editingSale.id);

      if (error) {
        console.error('Error updating sale:', error);
      }
    } else {
      const { error } = await supabase.from('sales').insert([saleData]);

      if (error) {
        console.error('Error adding sale:', error);
      }
    }

    setIsModalOpen(false);
    setEditingSale(null);
    setFormData({
      product_id: '',
      quantity: '',
      sale_date: formatDateToInput(new Date().toISOString().split('T')[0]),
      traffic_source_id: '',
      buyer_name: '',
      no_resi: '',
      payment_method_id: '',
      shop_name_id: '',
      order_status_id: '',
    });
    fetchSales();
  };

  const handleEdit = (sale: SaleWithProduct) => {
    setEditingSale(sale);
    setFormData({
      product_id: sale.product_id,
      quantity: sale.quantity.toString(),
      sale_date: formatDateToInput(sale.sale_date),
      traffic_source_id: sale.traffic_source_id || '',
      buyer_name: sale.buyer_name || '',
      no_resi: sale.no_resi || '',
      payment_method_id: sale.payment_method_id || '',
      shop_name_id: sale.shop_name_id || '',
      order_status_id: sale.order_status_id || '',
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this sale?')) {
      const { error } = await supabase.from('sales').delete().eq('id', id);

      if (error) {
        console.error('Error deleting sale:', error);
      } else {
        fetchSales();
      }
    }
  };

  const openAddModal = () => {
    setEditingSale(null);
    setFormData({
      product_id: '',
      quantity: '',
      sale_date: formatDateToInput(new Date().toISOString().split('T')[0]),
      traffic_source_id: '',
      buyer_name: '',
      no_resi: '',
      payment_method_id: '',
      shop_name_id: '',
      order_status_id: '',
    });
    setIsModalOpen(true);
  };

  const calculateSaleAmount = (sale: SaleWithProduct) => {
    return sale.quantity * sale.products.retail_price;
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setImportFile(e.target.files[0]);
      setImportStatus('');
    }
  };

  const handleImportExcel = async () => {
    if (!importFile) {
      setImportStatus('Please select a file');
      return;
    }

    setIsImporting(true);
    setImportStatus('Processing...');

    try {
      const reader = new FileReader();
      reader.onload = async (e) => {
        try {
          const data = e.target?.result;
          const workbook = XLSX.read(data, { type: 'binary' });
          const sheetName = workbook.SheetNames[0];
          const worksheet = workbook.Sheets[sheetName];
          const jsonData = XLSX.utils.sheet_to_json(worksheet) as any[];

          if (jsonData.length === 0) {
            setImportStatus('File is empty');
            setIsImporting(false);
            return;
          }

          const productMap = new Map(products.map(p => [p.name.toLowerCase(), p.id]));
          const shopMap = new Map(shopNames.map(s => [s.name.toLowerCase(), s.id]));
          const paymentMap = new Map(paymentMethods.map(pm => [pm.name.toLowerCase(), pm.id]));
          const statusMap = new Map(orderStatuses.map(os => [os.name.toLowerCase(), os.id]));
          const trafficMap = new Map(trafficSources.map(ts => [ts.name.toLowerCase(), ts.id]));

          const salesData = [];
          const errors = [];

          for (let i = 0; i < jsonData.length; i++) {
            const row = jsonData[i];
            const rowNum = i + 2;

            const productName = row['Product']?.toString().trim();
            const quantity = parseInt(row['Quantity']);
            const dateStr = row['Date']?.toString().trim();
            const buyerName = row['Buyer Name']?.toString().trim() || null;
            const noResi = row['No Resi']?.toString().trim() || null;
            const shopName = row['Shop']?.toString().trim();
            const paymentMethod = row['Payment Method']?.toString().trim();
            const orderStatus = row['Order Status']?.toString().trim();
            const trafficSource = row['Traffic Source']?.toString().trim();

            if (!productName || !quantity || !dateStr) {
              errors.push(`Row ${rowNum}: Missing required fields (Date, Product, Quantity)`);
              continue;
            }

            const productId = productMap.get(productName.toLowerCase());
            if (!productId) {
              errors.push(`Row ${rowNum}: Product "${productName}" not found`);
              continue;
            }

            let saleDate;
            try {
              const dateValue = typeof dateStr === 'string' && !isNaN(Number(dateStr)) ? Number(dateStr) : dateStr;

              if (typeof dateValue === 'number') {
                const excelDate = XLSX.SSF.parse_date_code(dateValue);
                saleDate = `${excelDate.y}-${String(excelDate.m).padStart(2, '0')}-${String(excelDate.d).padStart(2, '0')}`;
              } else if (typeof dateStr === 'string' && dateStr.includes('/')) {
                const parts = dateStr.split('/');
                if (parts.length === 3) {
                  const day = parts[0].padStart(2, '0');
                  const month = parts[1].padStart(2, '0');
                  const year = parts[2];
                  saleDate = `${year}-${month}-${day}`;

                  const testDate = new Date(saleDate);
                  if (isNaN(testDate.getTime())) {
                    errors.push(`Row ${rowNum}: Invalid date "${dateStr}"`);
                    continue;
                  }
                } else {
                  errors.push(`Row ${rowNum}: Invalid date format "${dateStr}". Expected DD/MM/YYYY`);
                  continue;
                }
              } else {
                const parsedDate = new Date(dateStr);
                if (isNaN(parsedDate.getTime())) {
                  errors.push(`Row ${rowNum}: Invalid date format "${dateStr}"`);
                  continue;
                }
                saleDate = parsedDate.toISOString().split('T')[0];
              }
            } catch (error) {
              errors.push(`Row ${rowNum}: Invalid date format "${dateStr}"`);
              continue;
            }

            const shopId = shopName ? shopMap.get(shopName.toLowerCase()) : null;
            const paymentId = paymentMethod ? paymentMap.get(paymentMethod.toLowerCase()) : null;
            const statusId = orderStatus ? statusMap.get(orderStatus.toLowerCase()) : null;
            const trafficId = trafficSource ? trafficMap.get(trafficSource.toLowerCase()) : null;

            if (shopName && !shopId) {
              errors.push(`Row ${rowNum}: Shop "${shopName}" not found`);
            }
            if (paymentMethod && !paymentId) {
              errors.push(`Row ${rowNum}: Payment Method "${paymentMethod}" not found`);
            }
            if (orderStatus && !statusId) {
              errors.push(`Row ${rowNum}: Order Status "${orderStatus}" not found`);
            }
            if (trafficSource && !trafficId) {
              errors.push(`Row ${rowNum}: Traffic Source "${trafficSource}" not found`);
            }

            salesData.push({
              product_id: productId,
              quantity: quantity,
              sale_date: saleDate,
              buyer_name: buyerName,
              no_resi: noResi,
              shop_name_id: shopId,
              payment_method_id: paymentId,
              order_status_id: statusId,
              traffic_source_id: trafficId,
            });
          }

          if (salesData.length > 0) {
            const { error } = await supabase.from('sales').insert(salesData);

            if (error) {
              setImportStatus(`Error importing data: ${error.message}`);
            } else {
              const successMsg = `Successfully imported ${salesData.length} sale(s)`;
              const errorMsg = errors.length > 0 ? `\n\nWarnings:\n${errors.join('\n')}` : '';
              setImportStatus(successMsg + errorMsg);
              fetchSales();

              if (errors.length === 0) {
                setTimeout(() => {
                  setIsImportModalOpen(false);
                  setImportFile(null);
                  setImportStatus('');
                }, 2000);
              }
            }
          } else {
            setImportStatus(`No valid data to import.\n\nErrors:\n${errors.join('\n')}`);
          }
        } catch (error) {
          setImportStatus(`Error processing file: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
        setIsImporting(false);
      };

      reader.onerror = () => {
        setImportStatus('Error reading file');
        setIsImporting(false);
      };

      reader.readAsBinaryString(importFile);
    } catch (error) {
      setImportStatus(`Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
      setIsImporting(false);
    }
  };

  const downloadTemplate = () => {
    const headers = [
      'Date',
      'Product',
      'Buyer Name',
      'No Resi',
      'Quantity',
      'Shop',
      'Payment Method',
      'Order Status',
      'Traffic Source',
    ];

    const exampleRow = [
      '12/12/2025',
      products[0]?.name || 'Product Name',
      'John Doe',
      'JNE123456789',
      '1',
      shopNames[0]?.name || 'Shop Name',
      paymentMethods[0]?.name || 'Payment Method',
      orderStatuses[0]?.name || 'Order Status',
      trafficSources[0]?.name || 'Traffic Source',
    ];

    const csvContent = [
      headers.join(','),
      exampleRow.map((cell) => {
        const cellStr = cell.toString();
        if (cellStr.includes(',') || cellStr.includes('"') || cellStr.includes('\n')) {
          return `"${cellStr.replace(/"/g, '""')}"`;
        }
        return cellStr;
      }).join(','),
    ].join('\n');

    const BOM = '\uFEFF';
    const blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);

    link.setAttribute('href', url);
    link.setAttribute('download', 'Sales_Import_Template.csv');
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const exportToExcel = () => {
    const headers = [
      'Date',
      'Product',
      'Buyer Name',
      'No Resi',
      'Quantity',
      'Shop',
      'Payment Method',
      'Order Status',
      'Traffic Source',
      'Amount (IDR)',
    ];

    const rows = sales.map((sale) => [
      sale.sale_date,
      sale.products.name,
      sale.buyer_name || '-',
      sale.no_resi || '-',
      sale.quantity.toString(),
      sale.shop_names?.name || '-',
      sale.payment_methods?.name || '-',
      sale.order_statuses?.name || '-',
      sale.traffic_sources?.name || '-',
      calculateSaleAmount(sale).toString(),
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map((row) =>
        row.map((cell) => {
          const cellStr = cell.toString();
          if (cellStr.includes(',') || cellStr.includes('"') || cellStr.includes('\n')) {
            return `"${cellStr.replace(/"/g, '""')}"`;
          }
          return cellStr;
        }).join(',')
      ),
    ].join('\n');

    const BOM = '\uFEFF';
    const blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);

    const today = new Date().toISOString().split('T')[0];
    link.setAttribute('href', url);
    link.setAttribute('download', `Sales_Report_${today}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const filteredAndSortedSales = sales
    .filter((sale) => {
      if (!searchQuery) return true;
      const query = searchQuery.toLowerCase();
      return (
        sale.products.name.toLowerCase().includes(query) ||
        sale.buyer_name?.toLowerCase().includes(query) ||
        sale.no_resi?.toLowerCase().includes(query) ||
        sale.shop_names?.name.toLowerCase().includes(query) ||
        sale.payment_methods?.name.toLowerCase().includes(query) ||
        sale.order_statuses?.name.toLowerCase().includes(query) ||
        sale.traffic_sources?.name.toLowerCase().includes(query)
      );
    })
    .sort((a, b) => {
      let comparison = 0;

      switch (sortBy) {
        case 'date':
          comparison = new Date(a.sale_date).getTime() - new Date(b.sale_date).getTime();
          break;
        case 'product':
          comparison = a.products.name.localeCompare(b.products.name);
          break;
        case 'buyer':
          comparison = (a.buyer_name || '').localeCompare(b.buyer_name || '');
          break;
        case 'quantity':
          comparison = a.quantity - b.quantity;
          break;
      }

      return sortOrder === 'asc' ? comparison : -comparison;
    });

  const toggleSort = (column: 'date' | 'product' | 'buyer' | 'quantity') => {
    if (sortBy === column) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(column);
      setSortOrder('desc');
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Sales</h2>
        <div className="flex gap-3">
          <button
            onClick={() => setIsImportModalOpen(true)}
            className="flex items-center gap-2 bg-orange-600 text-white px-4 py-2 rounded-lg hover:bg-orange-700 transition-colors"
          >
            <Upload size={20} />
            Import from Excel
          </button>
          <button
            onClick={exportToExcel}
            disabled={sales.length === 0}
            className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
          >
            <Download size={20} />
            Export to Excel
          </button>
          <button
            onClick={openAddModal}
            className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
          >
            <Plus size={20} />
            Add Sale
          </button>
        </div>
      </div>

      <div className="mb-4 flex gap-4 items-center">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
          <input
            type="text"
            placeholder="Search by product, buyer, resi, shop, payment, status..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
          />
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-600">Sort:</span>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'date' | 'product' | 'buyer' | 'quantity')}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
          >
            <option value="date">Date</option>
            <option value="product">Product</option>
            <option value="buyer">Buyer</option>
            <option value="quantity">Quantity</option>
          </select>
          <button
            onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
            className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            title={sortOrder === 'asc' ? 'Ascending' : 'Descending'}
          >
            <ArrowUpDown size={20} className={sortOrder === 'desc' ? 'rotate-180' : ''} />
          </button>
        </div>
      </div>

      <div className="border border-gray-200 rounded-lg overflow-hidden">
        <div className="overflow-x-auto overflow-y-auto max-h-[600px]">
          <table className="w-full">
            <thead className="bg-gray-50 sticky top-0 z-10">
              <tr className="border-b border-gray-200">
                <th className="text-left py-3 px-3 font-semibold text-gray-700 whitespace-nowrap">
                  <button onClick={() => toggleSort('date')} className="flex items-center gap-1 hover:text-green-600">
                    Date {sortBy === 'date' && <ArrowUpDown size={16} className={sortOrder === 'desc' ? 'rotate-180' : ''} />}
                  </button>
                </th>
                <th className="text-left py-3 px-3 font-semibold text-gray-700 whitespace-nowrap">
                  <button onClick={() => toggleSort('product')} className="flex items-center gap-1 hover:text-green-600">
                    Product {sortBy === 'product' && <ArrowUpDown size={16} className={sortOrder === 'desc' ? 'rotate-180' : ''} />}
                  </button>
                </th>
                <th className="text-left py-3 px-3 font-semibold text-gray-700 whitespace-nowrap">
                  <button onClick={() => toggleSort('buyer')} className="flex items-center gap-1 hover:text-green-600">
                    Buyer {sortBy === 'buyer' && <ArrowUpDown size={16} className={sortOrder === 'desc' ? 'rotate-180' : ''} />}
                  </button>
                </th>
                <th className="text-left py-3 px-3 font-semibold text-gray-700 whitespace-nowrap">No Resi</th>
                <th className="text-right py-3 px-3 font-semibold text-gray-700 whitespace-nowrap">
                  <button onClick={() => toggleSort('quantity')} className="flex items-center gap-1 hover:text-green-600 ml-auto">
                    Qty {sortBy === 'quantity' && <ArrowUpDown size={16} className={sortOrder === 'desc' ? 'rotate-180' : ''} />}
                  </button>
                </th>
                <th className="text-left py-3 px-3 font-semibold text-gray-700 whitespace-nowrap">Shop</th>
                <th className="text-left py-3 px-3 font-semibold text-gray-700 whitespace-nowrap">Payment</th>
                <th className="text-left py-3 px-3 font-semibold text-gray-700 whitespace-nowrap">Status</th>
                <th className="text-right py-3 px-3 font-semibold text-gray-700 whitespace-nowrap">Amount</th>
                <th className="text-center py-3 px-3 font-semibold text-gray-700 whitespace-nowrap sticky right-0 bg-gray-50">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredAndSortedSales.map((sale) => (
                <tr key={sale.id} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="py-2.5 px-3 text-sm whitespace-nowrap">{formatShortDate(sale.sale_date)}</td>
                  <td className="py-2.5 px-3 whitespace-nowrap">{sale.products.name}</td>
                  <td className="py-2.5 px-3 text-sm whitespace-nowrap">{sale.buyer_name || '-'}</td>
                  <td className="py-2.5 px-3 text-sm whitespace-nowrap">{sale.no_resi || '-'}</td>
                  <td className="py-2.5 px-3 text-right whitespace-nowrap">{sale.quantity}</td>
                  <td className="py-2.5 px-3 text-sm whitespace-nowrap">{sale.shop_names?.name || '-'}</td>
                  <td className="py-2.5 px-3 text-sm whitespace-nowrap">{sale.payment_methods?.name || '-'}</td>
                  <td className="py-2.5 px-3 whitespace-nowrap">
                    <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded">
                      {sale.order_statuses?.name || '-'}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-right font-semibold text-green-600 whitespace-nowrap">
                    {formatIDR(calculateSaleAmount(sale))}
                  </td>
                  <td className="py-2.5 px-3 sticky right-0 bg-white whitespace-nowrap">
                    <div className="flex justify-center gap-2">
                      <button
                        onClick={() => handleEdit(sale)}
                        className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                      >
                        <Edit2 size={16} />
                      </button>
                      <button
                        onClick={() => handleDelete(sale.id)}
                        className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filteredAndSortedSales.length === 0 && sales.length > 0 && (
            <div className="text-center py-8 text-gray-500">
              No sales found matching your search criteria.
            </div>
          )}
          {sales.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              No sales yet. Add your first sale to get started.
            </div>
          )}
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-md max-h-[90vh] flex flex-col">
            <div className="flex justify-between items-center p-6 pb-4 border-b border-gray-200">
              <h3 className="text-xl font-bold text-gray-800">
                {editingSale ? 'Edit Sale' : 'Add New Sale'}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                <X size={24} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col flex-1 overflow-hidden">
              <div className="space-y-4 p-6 overflow-y-auto flex-1">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Product</label>
                <select
                  required
                  value={formData.product_id}
                  onChange={(e) => setFormData({ ...formData, product_id: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                >
                  <option value="">Select a product</option>
                  {products.map((product) => (
                    <option key={product.id} value={product.id}>
                      {product.name} - {formatIDR(product.retail_price)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Quantity</label>
                <input
                  type="number"
                  required
                  min="1"
                  value={formData.quantity}
                  onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Sale Date</label>
                <input
                  type="text"
                  required
                  placeholder="DD/MM/YYYY"
                  value={formData.sale_date}
                  onChange={(e) => setFormData({ ...formData, sale_date: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
                <p className="text-xs text-gray-500 mt-1">Format: Tanggal/Bulan/Tahun (contoh: 12/12/2025)</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Buyer Name
                </label>
                <input
                  type="text"
                  placeholder="Customer name"
                  value={formData.buyer_name}
                  onChange={(e) => setFormData({ ...formData, buyer_name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  No Resi (Tracking Number)
                </label>
                <input
                  type="text"
                  placeholder="e.g., JNE123456789"
                  value={formData.no_resi}
                  onChange={(e) => setFormData({ ...formData, no_resi: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Traffic Source
                </label>
                <select
                  required
                  value={formData.traffic_source_id}
                  onChange={(e) => setFormData({ ...formData, traffic_source_id: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                >
                  <option value="">Select a traffic source</option>
                  {trafficSources.map((source) => (
                    <option key={source.id} value={source.id}>
                      {source.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Payment Method
                </label>
                <select
                  required
                  value={formData.payment_method_id}
                  onChange={(e) => setFormData({ ...formData, payment_method_id: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                >
                  <option value="">Select payment method</option>
                  {paymentMethods.map((method) => (
                    <option key={method.id} value={method.id}>
                      {method.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Shop Name
                </label>
                <select
                  required
                  value={formData.shop_name_id}
                  onChange={(e) => setFormData({ ...formData, shop_name_id: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                >
                  <option value="">Select shop</option>
                  {shopNames.map((shop) => (
                    <option key={shop.id} value={shop.id}>
                      {shop.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Order Status
                </label>
                <select
                  required
                  value={formData.order_status_id}
                  onChange={(e) => setFormData({ ...formData, order_status_id: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                >
                  <option value="">Select status</option>
                  {orderStatuses.map((status) => (
                    <option key={status.id} value={status.id}>
                      {status.name}
                    </option>
                  ))}
                </select>
              </div>
              </div>

              <div className="flex gap-3 p-6 pt-4 border-t border-gray-200 bg-gray-50 rounded-b-xl">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-white transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                >
                  {editingSale ? 'Update' : 'Add'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {isImportModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-lg max-h-[90vh] flex flex-col">
            <div className="flex justify-between items-center p-6 pb-4 border-b border-gray-200">
              <h3 className="text-xl font-bold text-gray-800">Import Sales from Excel</h3>
              <button
                onClick={() => {
                  setIsImportModalOpen(false);
                  setImportFile(null);
                  setImportStatus('');
                }}
                className="text-gray-500 hover:text-gray-700"
              >
                <X size={24} />
              </button>
            </div>

            <div className="space-y-4 p-6 overflow-y-auto flex-1">
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h4 className="font-semibold text-blue-900 mb-2">Instruksi:</h4>
                <ul className="text-sm text-blue-800 space-y-1">
                  <li>1. Download template di bawah untuk melihat format yang benar</li>
                  <li>2. Isi data sales Anda di file Excel atau CSV</li>
                  <li>3. Kolom wajib: Date, Product, Quantity</li>
                  <li>4. Kolom opsional: Buyer Name, No Resi, Shop, Payment Method, Order Status, Traffic Source</li>
                  <li>5. Format tanggal: ketik DD/MM/YYYY (contoh: 12/12/2025) - Excel akan otomatis mengkonversi</li>
                  <li>6. Nama Product, Shop, dll harus sama persis dengan data di sistem</li>
                  <li>7. Simpan sebagai .xlsx atau .csv dan upload</li>
                </ul>
              </div>

              <button
                onClick={downloadTemplate}
                className="w-full flex items-center justify-center gap-2 bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700 transition-colors"
              >
                <Download size={20} />
                Download Template
              </button>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Select Excel File (.xlsx, .xls, .csv)
                </label>
                <input
                  type="file"
                  accept=".xlsx,.xls,.csv"
                  onChange={handleFileChange}
                  disabled={isImporting}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed"
                />
              </div>

              {importFile && (
                <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                  <p className="text-sm text-green-800">
                    Selected: <span className="font-semibold">{importFile.name}</span>
                  </p>
                </div>
              )}

              {importStatus && (
                <div className={`rounded-lg p-3 max-h-64 overflow-y-auto ${
                  importStatus.includes('Success')
                    ? 'bg-green-50 border border-green-200'
                    : importStatus.includes('Error') || importStatus.includes('not found')
                    ? 'bg-red-50 border border-red-200'
                    : 'bg-yellow-50 border border-yellow-200'
                }`}>
                  <p className={`text-sm whitespace-pre-wrap ${
                    importStatus.includes('Success')
                      ? 'text-green-800'
                      : importStatus.includes('Error') || importStatus.includes('not found')
                      ? 'text-red-800'
                      : 'text-yellow-800'
                  }`}>
                    {importStatus}
                  </p>
                </div>
              )}
            </div>

            <div className="flex gap-3 p-6 pt-4 border-t border-gray-200 bg-gray-50 rounded-b-xl">
              <button
                type="button"
                onClick={() => {
                  setIsImportModalOpen(false);
                  setImportFile(null);
                  setImportStatus('');
                }}
                disabled={isImporting}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors disabled:bg-gray-100 disabled:cursor-not-allowed"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleImportExcel}
                disabled={!importFile || isImporting}
                className="flex-1 px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
              >
                {isImporting ? 'Importing...' : 'Import'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

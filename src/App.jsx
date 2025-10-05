import React, { useState, useEffect } from 'react';
import { Download, Plus, Trash2, TrendingUp, TrendingDown, Wallet, PieChart } from 'lucide-react';

const FinanceTracker = () => {
  const [activeUser, setActiveUser] = useState('A');
  const [activeTab, setActiveTab] = useState('dashboard');
  
  // Database Kategori
  const [categories] = useState({
    income: ['Gaji', 'Bonus', 'Usaha Sampingan', 'Investasi', 'Freelance'],
    expense: ['Makanan', 'Transportasi', 'Tagihan', 'Hiburan', 'Belanja', 'Kesehatan', 'Pendidikan']
  });

  // Initial data defaults
  const getInitialData = (user) => ({
    assets: [
      { name: 'Tabungan Bank', value: user === 'A' ? 0 : 0 },
      { name: user === 'A' ? 'Investasi Saham' : 'Emas', value: user === 'A' ? 0 : 0 },
      ...(user === 'A' ? [{ name: 'Properti', value: 0 }] : [])
    ],
    debts: [
      { name: user === 'A' ? 'Kartu Kredit' : 'Cicilan Motor', value: user === 'A' ? 0 : 0 },
      ...(user === 'A' ? [{ name: 'Pinjaman Bank', value: 0 }] : [])
    ],
    transactions: [
      { date: '2025-10-01', desc: user === 'A' ? 'Gaji Bulanan' : 'Gaji', type: 'Pemasukan', category: 'Gaji', amount: user === 'A' ? 0 : 0 },
      { date: '2025-10-02', desc: user === 'A' ? 'Belanja Groceries' : 'Makan Siang', type: 'Pengeluaran', category: 'Makanan', amount: user === 'A' ? 0 : 0 },
      ...(user === 'A' ? [{ date: '2025-10-03', desc: 'Transportasi Online', type: 'Pengeluaran', category: 'Transportasi', amount: 0 }] : [])
    ],
    dateFilter: { start: '2025-10-01', end: '2025-10-31' }
  });

  // Load data from localStorage
  const loadData = (user) => {
    try {
      const saved = localStorage.getItem(`financeData_${user}`);
      if (saved) {
        return JSON.parse(saved);
      }
      return getInitialData(user);
    } catch (error) {
      console.error('Error loading data:', error);
      return getInitialData(user);
    }
  };

  // Save data to localStorage
  const saveData = (user, data) => {
    try {
      localStorage.setItem(`financeData_${user}`, JSON.stringify(data));
    } catch (error) {
      console.error('Error saving data:', error);
    }
  };

  // Initialize with loaded data
  const [dataA, setDataAState] = useState(() => loadData('A'));
  const [dataB, setDataBState] = useState(() => loadData('B'));

  // Wrapper functions to save on every update
  const setDataA = (newData) => {
    const data = typeof newData === 'function' ? newData(dataA) : newData;
    setDataAState(data);
    saveData('A', data);
  };

  const setDataB = (newData) => {
    const data = typeof newData === 'function' ? newData(dataB) : newData;
    setDataBState(data);
    saveData('B', data);
  };

  // Save to localStorage whenever data changes
  useEffect(() => {
    saveData('A', dataA);
  }, [dataA]);

  useEffect(() => {
    saveData('B', dataB);
  }, [dataB]);

  const currentData = activeUser === 'A' ? dataA : dataB;
  const setCurrentData = activeUser === 'A' ? setDataA : setDataB;

  // Calculations
  const totalAssets = currentData.assets.reduce((sum, item) => sum + item.value, 0);
  const totalDebts = currentData.debts.reduce((sum, item) => sum + item.value, 0);
  const netWorth = totalAssets - totalDebts;

  const filteredTransactions = currentData.transactions.filter(t => 
    t.date >= currentData.dateFilter.start && t.date <= currentData.dateFilter.end
  );

  const totalIncome = filteredTransactions
    .filter(t => t.type === 'Pemasukan')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalExpense = filteredTransactions
    .filter(t => t.type === 'Pengeluaran')
    .reduce((sum, t) => sum + t.amount, 0);

  const cashFlow = totalIncome - totalExpense;

  // Expense by category
  const expenseByCategory = categories.expense.map(cat => ({
    category: cat,
    total: filteredTransactions
      .filter(t => t.type === 'Pengeluaran' && t.category === cat)
      .reduce((sum, t) => sum + t.amount, 0)
  })).filter(item => item.total > 0);

  const formatCurrency = (num) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(num);
  };

  const addTransaction = () => {
    const newTransaction = {
      date: new Date().toISOString().split('T')[0],
      desc: 'Transaksi Baru',
      type: 'Pemasukan',
      category: categories.income[0],
      amount: 0
    };
    setCurrentData({
      ...currentData,
      transactions: [...currentData.transactions, newTransaction]
    });
  };

  const downloadCSV = () => {
    const headers = ['Tanggal', 'Deskripsi', 'Tipe', 'Kategori', 'Jumlah'];
    const rows = currentData.transactions.map(t => [
      t.date, t.desc, t.type, t.category, t.amount
    ]);
    
    let csvContent = headers.join(',') + '\n';
    rows.forEach(row => {
      csvContent += row.join(',') + '\n';
    });
    
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `transaksi_user_${activeUser}.csv`;
    a.click();
  };

  const resetData = () => {
    if (window.confirm(`Apakah Anda yakin ingin mereset semua data Pengguna ${activeUser}? Tindakan ini tidak dapat dibatalkan.`)) {
      const initialData = getInitialData(activeUser);
      setCurrentData(initialData);
      alert('Data berhasil direset ke nilai awal!');
    }
  };

  const clearAllData = () => {
    if (window.confirm('Apakah Anda yakin ingin menghapus SEMUA data (Pengguna A & B)? Tindakan ini tidak dapat dibatalkan.')) {
      localStorage.removeItem('financeData_A');
      localStorage.removeItem('financeData_B');
      setDataAState(getInitialData('A'));
      setDataBState(getInitialData('B'));
      alert('Semua data berhasil dihapus!');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-800">💰 Pengelola Keuangan</h1>
              <p className="text-sm text-green-600 mt-1">✓ Data tersimpan di localStorage browser</p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setActiveUser('A')}
                className={`px-6 py-2 rounded-lg font-semibold transition ${
                  activeUser === 'A'
                    ? 'bg-blue-600 text-white shadow-md'
                    : 'bg-gray-200 text-gray-600 hover:bg-gray-300'
                }`}
              >
                Pengguna A
              </button>
              <button
                onClick={() => setActiveUser('B')}
                className={`px-6 py-2 rounded-lg font-semibold transition ${
                  activeUser === 'B'
                    ? 'bg-green-600 text-white shadow-md'
                    : 'bg-gray-200 text-gray-600 hover:bg-gray-300'
                }`}
              >
                Pengguna B
              </button>
            </div>
          </div>

          <div className="flex gap-4 items-center flex-wrap">
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`px-4 py-2 rounded-lg ${
                activeTab === 'dashboard'
                  ? 'bg-indigo-100 text-indigo-700 font-semibold'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              Dashboard
            </button>
            <button
              onClick={() => setActiveTab('input')}
              className={`px-4 py-2 rounded-lg ${
                activeTab === 'input'
                  ? 'bg-indigo-100 text-indigo-700 font-semibold'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              Input Data
            </button>
            <button
              onClick={resetData}
              className="ml-auto px-4 py-2 bg-orange-100 text-orange-700 rounded-lg hover:bg-orange-200 font-medium text-sm"
            >
              🔄 Reset User {activeUser}
            </button>
            <button
              onClick={clearAllData}
              className="px-4 py-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 font-medium text-sm"
            >
              🗑️ Hapus Semua Data
            </button>
          </div>
        </div>

        {/* Dashboard Tab */}
        {activeTab === 'dashboard' && (
          <div className="space-y-6">
            {/* Filter Tanggal */}
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h2 className="text-xl font-bold text-gray-800 mb-4">📅 Filter Tanggal</h2>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Tanggal Mulai</label>
                  <input
                    type="date"
                    value={currentData.dateFilter.start}
                    onChange={(e) => setCurrentData({
                      ...currentData,
                      dateFilter: { ...currentData.dateFilter, start: e.target.value }
                    })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Tanggal Akhir</label>
                  <input
                    type="date"
                    value={currentData.dateFilter.end}
                    onChange={(e) => setCurrentData({
                      ...currentData,
                      dateFilter: { ...currentData.dateFilter, end: e.target.value }
                    })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
            </div>

            {/* Ringkasan Kekayaan */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg shadow-lg p-6 text-white">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-lg font-semibold">Total Aset</h3>
                  <Wallet className="w-8 h-8 opacity-80" />
                </div>
                <p className="text-3xl font-bold">{formatCurrency(totalAssets)}</p>
              </div>

              <div className="bg-gradient-to-br from-red-500 to-red-600 rounded-lg shadow-lg p-6 text-white">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-lg font-semibold">Total Utang</h3>
                  <TrendingDown className="w-8 h-8 opacity-80" />
                </div>
                <p className="text-3xl font-bold">{formatCurrency(totalDebts)}</p>
              </div>

              <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-lg shadow-lg p-6 text-white">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-lg font-semibold">Kekayaan Bersih</h3>
                  <TrendingUp className="w-8 h-8 opacity-80" />
                </div>
                <p className="text-3xl font-bold">{formatCurrency(netWorth)}</p>
              </div>
            </div>

            {/* Arus Kas */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white rounded-lg shadow-lg p-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-2">💵 Total Pemasukan</h3>
                <p className="text-2xl font-bold text-green-600">{formatCurrency(totalIncome)}</p>
              </div>

              <div className="bg-white rounded-lg shadow-lg p-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-2">💸 Total Pengeluaran</h3>
                <p className="text-2xl font-bold text-red-600">{formatCurrency(totalExpense)}</p>
              </div>

              <div className="bg-white rounded-lg shadow-lg p-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-2">📊 Arus Kas Bersih</h3>
                <p className={`text-2xl font-bold ${cashFlow >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {formatCurrency(cashFlow)}
                </p>
              </div>
            </div>

            {/* Pengeluaran per Kategori */}
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                <PieChart className="w-6 h-6" />
                Pengeluaran per Kategori
              </h2>
              {expenseByCategory.length > 0 ? (
                <div className="space-y-3">
                  {expenseByCategory.map((item, idx) => (
                    <div key={idx} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <span className="font-medium text-gray-700">{item.category}</span>
                      <span className="text-lg font-bold text-indigo-600">{formatCurrency(item.total)}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 text-center py-8">Belum ada pengeluaran dalam periode ini</p>
              )}
            </div>

            {/* 10 Transaksi Terakhir */}
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h2 className="text-xl font-bold text-gray-800 mb-4">📋 10 Transaksi Terakhir</h2>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-100">
                    <tr>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Tanggal</th>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Deskripsi</th>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Tipe</th>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Kategori</th>
                      <th className="px-4 py-3 text-right text-sm font-semibold text-gray-700">Jumlah</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[...currentData.transactions].reverse().slice(0, 10).map((t, idx) => (
                      <tr key={idx} className="border-b hover:bg-gray-50">
                        <td className="px-4 py-3 text-sm text-gray-600">{t.date}</td>
                        <td className="px-4 py-3 text-sm text-gray-800">{t.desc}</td>
                        <td className="px-4 py-3">
                          <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                            t.type === 'Pemasukan' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                          }`}>
                            {t.type}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-600">{t.category}</td>
                        <td className={`px-4 py-3 text-sm font-semibold text-right ${
                          t.type === 'Pemasukan' ? 'text-green-600' : 'text-red-600'
                        }`}>
                          {formatCurrency(t.amount)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Input Data Tab */}
        {activeTab === 'input' && (
          <div className="space-y-6">
            {/* Aset dan Utang */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white rounded-lg shadow-lg p-6">
                <h2 className="text-xl font-bold text-gray-800 mb-4">💎 Aset</h2>
                <div className="space-y-3">
                  {currentData.assets.map((asset, idx) => (
                    <div key={idx} className="flex gap-2">
                      <input
                        type="text"
                        value={asset.name}
                        onChange={(e) => {
                          const newAssets = [...currentData.assets];
                          newAssets[idx].name = e.target.value;
                          setCurrentData({ ...currentData, assets: newAssets });
                        }}
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-lg"
                        placeholder="Nama Aset"
                      />
                      <input
                        type="number"
                        value={asset.value}
                        onChange={(e) => {
                          const newAssets = [...currentData.assets];
                          newAssets[idx].value = Number(e.target.value);
                          setCurrentData({ ...currentData, assets: newAssets });
                        }}
                        className="w-40 px-3 py-2 border border-gray-300 rounded-lg"
                        placeholder="Nilai"
                      />
                      <button
                        onClick={() => {
                          const newAssets = currentData.assets.filter((_, i) => i !== idx);
                          setCurrentData({ ...currentData, assets: newAssets });
                        }}
                        className="p-2 text-red-600 hover:bg-red-50 rounded"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                  <button
                    onClick={() => setCurrentData({
                      ...currentData,
                      assets: [...currentData.assets, { name: '', value: 0 }]
                    })}
                    className="w-full py-2 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 font-medium"
                  >
                    + Tambah Aset
                  </button>
                </div>
              </div>

              <div className="bg-white rounded-lg shadow-lg p-6">
                <h2 className="text-xl font-bold text-gray-800 mb-4">💳 Utang</h2>
                <div className="space-y-3">
                  {currentData.debts.map((debt, idx) => (
                    <div key={idx} className="flex gap-2">
                      <input
                        type="text"
                        value={debt.name}
                        onChange={(e) => {
                          const newDebts = [...currentData.debts];
                          newDebts[idx].name = e.target.value;
                          setCurrentData({ ...currentData, debts: newDebts });
                        }}
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-lg"
                        placeholder="Nama Utang"
                      />
                      <input
                        type="number"
                        value={debt.value}
                        onChange={(e) => {
                          const newDebts = [...currentData.debts];
                          newDebts[idx].value = Number(e.target.value);
                          setCurrentData({ ...currentData, debts: newDebts });
                        }}
                        className="w-40 px-3 py-2 border border-gray-300 rounded-lg"
                        placeholder="Nilai"
                      />
                      <button
                        onClick={() => {
                          const newDebts = currentData.debts.filter((_, i) => i !== idx);
                          setCurrentData({ ...currentData, debts: newDebts });
                        }}
                        className="p-2 text-red-600 hover:bg-red-50 rounded"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                  <button
                    onClick={() => setCurrentData({
                      ...currentData,
                      debts: [...currentData.debts, { name: '', value: 0 }]
                    })}
                    className="w-full py-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 font-medium"
                  >
                    + Tambah Utang
                  </button>
                </div>
              </div>
            </div>

            {/* Transaksi */}
            <div className="bg-white rounded-lg shadow-lg p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-gray-800">📝 Transaksi</h2>
                <div className="flex gap-2">
                  <button
                    onClick={downloadCSV}
                    className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center gap-2"
                  >
                    <Download className="w-4 h-4" />
                    Export CSV
                  </button>
                  <button
                    onClick={addTransaction}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2"
                  >
                    <Plus className="w-4 h-4" />
                    Tambah
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-100">
                    <tr>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Tanggal</th>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Deskripsi</th>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Tipe</th>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Kategori</th>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Jumlah</th>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {currentData.transactions.map((t, idx) => (
                      <tr key={idx} className="border-b hover:bg-gray-50">
                        <td className="px-4 py-3">
                          <input
                            type="date"
                            value={t.date}
                            onChange={(e) => {
                              const newTrans = [...currentData.transactions];
                              newTrans[idx].date = e.target.value;
                              setCurrentData({ ...currentData, transactions: newTrans });
                            }}
                            className="px-2 py-1 border border-gray-300 rounded"
                          />
                        </td>
                        <td className="px-4 py-3">
                          <input
                            type="text"
                            value={t.desc}
                            onChange={(e) => {
                              const newTrans = [...currentData.transactions];
                              newTrans[idx].desc = e.target.value;
                              setCurrentData({ ...currentData, transactions: newTrans });
                            }}
                            className="w-full px-2 py-1 border border-gray-300 rounded"
                          />
                        </td>
                        <td className="px-4 py-3">
                          <select
                            value={t.type}
                            onChange={(e) => {
                              const newTrans = [...currentData.transactions];
                              newTrans[idx].type = e.target.value;
                              newTrans[idx].category = e.target.value === 'Pemasukan' ? categories.income[0] : categories.expense[0];
                              setCurrentData({ ...currentData, transactions: newTrans });
                            }}
                            className="px-2 py-1 border border-gray-300 rounded"
                          >
                            <option>Pemasukan</option>
                            <option>Pengeluaran</option>
                          </select>
                        </td>
                        <td className="px-4 py-3">
                          <select
                            value={t.category}
                            onChange={(e) => {
                              const newTrans = [...currentData.transactions];
                              newTrans[idx].category = e.target.value;
                              setCurrentData({ ...currentData, transactions: newTrans });
                            }}
                            className="px-2 py-1 border border-gray-300 rounded"
                          >
                            {(t.type === 'Pemasukan' ? categories.income : categories.expense).map(cat => (
                              <option key={cat}>{cat}</option>
                            ))}
                          </select>
                        </td>
                        <td className="px-4 py-3">
                          <input
                            type="number"
                            value={t.amount}
                            onChange={(e) => {
                              const newTrans = [...currentData.transactions];
                              newTrans[idx].amount = Number(e.target.value);
                              setCurrentData({ ...currentData, transactions: newTrans });
                            }}
                            className="w-32 px-2 py-1 border border-gray-300 rounded"
                          />
                        </td>
                        <td className="px-4 py-3">
                          <button
                            onClick={() => {
                              const newTrans = currentData.transactions.filter((_, i) => i !== idx);
                              setCurrentData({ ...currentData, transactions: newTrans });
                            }}
                            className="p-2 text-red-600 hover:bg-red-50 rounded"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default FinanceTracker;
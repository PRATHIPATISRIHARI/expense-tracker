export function exportTransactionsToCsv(transactions, filename = 'spendwise_transactions.csv') {
  if (!transactions || !transactions.length) {
    return;
  }

  const headers = ['ID', 'Date', 'Title', 'Type', 'Category', 'Amount', 'Description'];
  const rows = transactions.map((t) => [
    t.id,
    t.date || '',
    `"${(t.title || '').replace(/"/g, '""')}"`,
    t.type || '',
    `"${(t.category || '').replace(/"/g, '""')}"`,
    t.amount != null ? Number(t.amount).toFixed(2) : '0.00',
    `"${(t.description || '').replace(/"/g, '""')}"`,
  ]);

  const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

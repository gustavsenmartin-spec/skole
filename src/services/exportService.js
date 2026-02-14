import jsPDF from 'jspdf';
import 'jspdf-autotable';

/**
 * Export data to CSV
 * @param {Array} data - Array of objects to export
 * @param {String} filename - Name of the file to download (without extension)
 * @param {Array} headers - Array of objects defining headers: { key: 'propertyKey', label: 'Column Label' }
 */
export const exportToCSV = (data, filename, headers) => {
    // strict csv escaping
    const escapeCsv = (str) => {
        if (str === null || str === undefined) return '';
        const stringValue = String(str);
        if (stringValue.includes(',') || stringValue.includes('"') || stringValue.includes('\n')) {
            return `"${stringValue.replace(/"/g, '""')}"`;
        }
        return stringValue;
    };

    const csvRows = [];

    // Header row
    const headerLabels = headers.map(h => escapeCsv(h.label));
    csvRows.push(headerLabels.join(','));

    // Data rows
    data.forEach(row => {
        const values = headers.map(header => {
            const val = row[header.key];
            return escapeCsv(val);
        });
        csvRows.push(values.join(','));
    });

    const csvContent = csvRows.join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `${filename}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
};

/**
 * Export data to PDF using jspdf-autotable
 * @param {Array} data - Array of objects to export
 * @param {String} filename - Name of the file to download (without extension)
 * @param {String} title - Title to appear at the top of the PDF
 * @param {Array} columns - Array of objects defining columns: { header: 'Label', dataKey: 'propertyKey' }
 */
export const exportToPDF = (data, filename, title, columns) => {
    const doc = new jsPDF();

    // Add Title
    doc.setFontSize(18);
    doc.text(title, 14, 22);

    // Add Date
    doc.setFontSize(11);
    doc.setTextColor(100);
    const dateStr = new Date().toLocaleDateString('no-NO', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' });
    doc.text(`Generert: ${dateStr}`, 14, 28);

    // Add Table
    doc.autoTable({
        startY: 35,
        head: [columns.map(col => col.header)],
        body: data.map(row => columns.map(col => row[col.dataKey])),
        styles: { fontSize: 8, cellPadding: 2 },
        headStyles: { fillColor: [30, 58, 138], textColor: 255, fontStyle: 'bold' }, // Navy blue header
        alternateRowStyles: { fillColor: [248, 250, 252] }, // Slate-50 alternating
    });

    doc.save(`${filename}.pdf`);
};

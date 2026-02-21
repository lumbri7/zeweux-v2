'use client';

import * as XLSX from 'xlsx';

type DataItem = {
  [key: string]: any;
};

export const exportToXLSX = (data: DataItem[], fileName: string, sheetName: string = 'Sheet1') => {
  if (typeof window === 'undefined') {
    console.error('exportToXLSX can only be run on the client.');
    return;
  }
  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);
  XLSX.writeFile(workbook, `${fileName}.xlsx`);
};

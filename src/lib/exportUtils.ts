/**
 * Export Utilities for PDF and Excel
 */

import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import type { Supplier, Asset, Manufacturer, AlternativeSupplierLink, AssetRiskProfile } from '../types';

interface PDFExportOptions {
  title: string;
  subtitle?: string;
  orientation?: 'portrait' | 'landscape';
}

export function exportSuppliersToPDF(
  suppliers: Supplier[],
  options: PDFExportOptions = { title: 'Suppliers Report' }
): void {
  const doc = new jsPDF({ orientation: options.orientation || 'landscape' });
  doc.setFontSize(18);
  doc.text(options.title, 14, 22);
  if (options.subtitle) {
    doc.setFontSize(11);
    doc.setTextColor(100);
    doc.text(options.subtitle, 14, 30);
  }
  doc.setFontSize(10);
  doc.setTextColor(100);
  doc.text(`Generated: ${new Date().toLocaleString()}`, 14, options.subtitle ? 38 : 30);

  const tableData = suppliers.map((s) => [
    s.name,
    s.category,
    s.province || '-',
    s.city || '-',
    s.products.slice(0, 3).join(', ') || '-',
    s.is_verified ? 'Yes' : 'No',
  ]);

  autoTable(doc, {
    head: [['Name', 'Category', 'Province', 'City', 'Products', 'Verified']],
    body: tableData,
    startY: options.subtitle ? 45 : 37,
    styles: { fontSize: 8 },
    headStyles: { fillColor: [41, 128, 185] },
  });

  doc.save(`suppliers-${new Date().toISOString().split('T')[0]}.pdf`);
}

export function exportAssetsToPDF(
  assets: Asset[],
  options: PDFExportOptions = { title: 'Assets Report' }
): void {
  const doc = new jsPDF({ orientation: options.orientation || 'landscape' });
  doc.setFontSize(18);
  doc.text(options.title, 14, 22);
  doc.setFontSize(10);
  doc.setTextColor(100);
  doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 30);

  const tableData = assets.map((a) => [
    a.tag_id,
    a.name,
    a.category,
    a.specs?.model || '-',
    a.quantity.toString(),
    a.location || '-',
  ]);

  autoTable(doc, {
    head: [['Tag ID', 'Name', 'Category', 'Model', 'Qty', 'Location']],
    body: tableData,
    startY: 37,
    styles: { fontSize: 9 },
    headStyles: { fillColor: [41, 128, 185] },
  });

  doc.save(`assets-${new Date().toISOString().split('T')[0]}.pdf`);
}

export function exportRiskAssessmentToPDF(
  assets: Asset[],
  riskProfiles: AssetRiskProfile[],
  options: PDFExportOptions = { title: 'Risk Assessment Report' }
): void {
  const doc = new jsPDF({ orientation: 'landscape' });
  doc.setFontSize(18);
  doc.text(options.title, 14, 22);
  doc.setFontSize(10);
  doc.setTextColor(100);
  doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 30);

  const riskMap = new Map(riskProfiles.map((rp) => [rp.asset_id, rp]));
  const tableData = assets.map((a) => {
    const rp = riskMap.get(a.id);
    return [
      a.tag_id,
      a.name,
      rp?.criticality_level || '-',
      rp?.risk_score?.toString() || '-',
      rp?.lead_time_weeks?.toString() || '-',
      rp?.has_validated_alternative ? 'Yes' : 'No',
    ];
  });

  autoTable(doc, {
    head: [['Tag ID', 'Asset', 'Criticality', 'Risk Score', 'Lead Time', 'Alt. Validated']],
    body: tableData,
    startY: 37,
    styles: { fontSize: 9 },
    headStyles: { fillColor: [192, 57, 43] },
  });

  doc.save(`risk-assessment-${new Date().toISOString().split('T')[0]}.pdf`);
}

export function exportAlternativesToPDF(
  links: AlternativeSupplierLink[],
  suppliers: Supplier[],
  assets: Asset[],
  options: PDFExportOptions = { title: 'Alternative Suppliers Matrix' }
): void {
  const doc = new jsPDF({ orientation: 'landscape' });
  doc.setFontSize(18);
  doc.text(options.title, 14, 22);
  doc.setFontSize(10);
  doc.setTextColor(100);
  doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 30);

  const supplierMap = new Map(suppliers.map((s) => [s.id, s]));
  const assetMap = new Map(assets.map((a) => [a.id, a]));

  const tableData = links.map((link) => {
    const asset = assetMap.get(link.asset_id);
    const supplier = supplierMap.get(link.supplier_id);
    return [
      asset?.tag_id || '-',
      asset?.name || '-',
      supplier?.name || '-',
      link.product_model || '-',
      link.validation_status,
      link.price_estimate_usd ? `$${link.price_estimate_usd.toLocaleString()}` : '-',
    ];
  });

  autoTable(doc, {
    head: [['Tag ID', 'Asset', 'Supplier', 'Model', 'Status', 'Price Est.']],
    body: tableData,
    startY: 37,
    styles: { fontSize: 8 },
    headStyles: { fillColor: [39, 174, 96] },
  });

  doc.save(`alternatives-matrix-${new Date().toISOString().split('T')[0]}.pdf`);
}

export function exportSuppliersToExcel(suppliers: Supplier[]): void {
  const data = suppliers.map((s) => ({
    ID: s.id,
    Name: s.name,
    'Chinese Name': s.name_zh || '',
    Category: s.category,
    Province: s.province || '',
    City: s.city || '',
    Products: s.products.join('; '),
    Website: s.website || '',
    Email: s.email || '',
    Verified: s.is_verified ? 'Yes' : 'No',
  }));

  const ws = XLSX.utils.json_to_sheet(data);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Suppliers');
  const excelBuffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
  const blob = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  saveAs(blob, `suppliers-${new Date().toISOString().split('T')[0]}.xlsx`);
}

export function exportAssetsToExcel(assets: Asset[]): void {
  const data = assets.map((a) => ({
    'Tag ID': a.tag_id,
    Name: a.name,
    Category: a.category,
    Model: a.specs?.model || '',
    Quantity: a.quantity,
    Location: a.location || '',
  }));

  const ws = XLSX.utils.json_to_sheet(data);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Assets');
  const excelBuffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
  const blob = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  saveAs(blob, `assets-${new Date().toISOString().split('T')[0]}.xlsx`);
}

export function exportRiskProfilesToExcel(assets: Asset[], riskProfiles: AssetRiskProfile[]): void {
  const riskMap = new Map(riskProfiles.map((rp) => [rp.asset_id, rp]));
  const data = assets.map((a) => {
    const rp = riskMap.get(a.id);
    return {
      'Tag ID': a.tag_id,
      Asset: a.name,
      'Criticality Level': rp?.criticality_level || '',
      'Risk Score': rp?.risk_score || '',
      'Lead Time (weeks)': rp?.lead_time_weeks || '',
      'Has Alternative': rp?.has_validated_alternative ? 'Yes' : 'No',
    };
  });

  const ws = XLSX.utils.json_to_sheet(data);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Risk Assessment');
  const excelBuffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
  const blob = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  saveAs(blob, `risk-assessment-${new Date().toISOString().split('T')[0]}.xlsx`);
}

export function exportAlternativesToExcel(
  links: AlternativeSupplierLink[],
  suppliers: Supplier[],
  assets: Asset[]
): void {
  const supplierMap = new Map(suppliers.map((s) => [s.id, s]));
  const assetMap = new Map(assets.map((a) => [a.id, a]));

  const data = links.map((link) => {
    const asset = assetMap.get(link.asset_id);
    const supplier = supplierMap.get(link.supplier_id);
    return {
      'Asset Tag ID': asset?.tag_id || '',
      'Asset Name': asset?.name || '',
      'Supplier': supplier?.name || '',
      'Product Model': link.product_model || '',
      'Status': link.validation_status,
      'Price (USD)': link.price_estimate_usd || '',
    };
  });

  const ws = XLSX.utils.json_to_sheet(data);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Alternatives Matrix');
  const excelBuffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
  const blob = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  saveAs(blob, `alternatives-matrix-${new Date().toISOString().split('T')[0]}.xlsx`);
}

export function exportAllDataToExcel(
  suppliers: Supplier[],
  assets: Asset[],
  manufacturers: Manufacturer[],
  riskProfiles: AssetRiskProfile[],
  alternatives: AlternativeSupplierLink[]
): void {
  const wb = XLSX.utils.book_new();

  // Suppliers sheet
  const suppliersData = suppliers.map((s) => ({
    ID: s.id,
    Name: s.name,
    Category: s.category,
    Province: s.province || '',
    Products: s.products.join('; '),
    Verified: s.is_verified ? 'Yes' : 'No',
  }));
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(suppliersData), 'Suppliers');

  // Assets sheet
  const assetsData = assets.map((a) => ({
    'Tag ID': a.tag_id,
    Name: a.name,
    Category: a.category,
    Model: a.specs?.model || '',
    Quantity: a.quantity,
  }));
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(assetsData), 'Assets');

  // Manufacturers sheet
  const manufacturersData = manufacturers.map((m) => ({
    ID: m.id,
    Name: m.name,
    Country: m.country || '',
    Category: m.category,
  }));
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(manufacturersData), 'Manufacturers');

  const excelBuffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
  const blob = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  saveAs(blob, `vivantwater-complete-export-${new Date().toISOString().split('T')[0]}.xlsx`);
}

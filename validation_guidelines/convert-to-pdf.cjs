const fs = require('fs');
const path = require('path');
const { marked } = require('marked');

// Configuration
const inputDir = __dirname;
const outputDir = path.join(__dirname, 'pdf_output');

// Ensure output directory exists
if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir, { recursive: true });
}

// Professional HTML template
const htmlTemplate = (title, content) => `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title}</title>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Roboto+Mono:wght@400;500&display=swap" rel="stylesheet">
  <style>
    * {
      box-sizing: border-box;
    }

    body {
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      font-size: 11px;
      line-height: 1.6;
      color: #1a1a1a;
      max-width: 100%;
      margin: 0;
      padding: 40px 50px;
      background: white;
    }

    /* Header Banner */
    .header-banner {
      background: linear-gradient(135deg, #0d47a1 0%, #1565c0 100%);
      color: white;
      padding: 20px 30px;
      margin: -40px -50px 30px -50px;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .header-banner h1 {
      margin: 0;
      font-size: 14px;
      font-weight: 600;
      border: none;
      color: white;
      padding: 0;
    }

    .header-banner .company {
      font-size: 12px;
      opacity: 0.9;
    }

    /* Headings */
    h1 {
      font-size: 22px;
      font-weight: 700;
      color: #0d47a1;
      border-bottom: 3px solid #0d47a1;
      padding-bottom: 10px;
      margin-top: 0;
      margin-bottom: 20px;
      page-break-after: avoid;
    }

    h2 {
      font-size: 16px;
      font-weight: 600;
      color: #1565c0;
      border-bottom: 2px solid #e3f2fd;
      padding-bottom: 6px;
      margin-top: 30px;
      margin-bottom: 15px;
      page-break-after: avoid;
    }

    h3 {
      font-size: 13px;
      font-weight: 600;
      color: #1976d2;
      margin-top: 20px;
      margin-bottom: 10px;
      page-break-after: avoid;
    }

    h4 {
      font-size: 12px;
      font-weight: 600;
      color: #2196f3;
      margin-top: 15px;
      margin-bottom: 8px;
      page-break-after: avoid;
    }

    /* Critical Notice */
    h2 + p strong:first-child,
    p:first-of-type strong {
      display: block;
    }

    /* Tables */
    table {
      width: 100%;
      border-collapse: collapse;
      margin: 15px 0;
      font-size: 10px;
      page-break-inside: avoid;
    }

    thead {
      background: linear-gradient(135deg, #1565c0 0%, #0d47a1 100%);
      color: white;
    }

    th {
      padding: 10px 8px;
      text-align: left;
      font-weight: 600;
      font-size: 9px;
      text-transform: uppercase;
      letter-spacing: 0.3px;
    }

    td {
      padding: 8px;
      border-bottom: 1px solid #e0e0e0;
      vertical-align: top;
    }

    tr:nth-child(even) {
      background-color: #f8f9fa;
    }

    /* Code */
    code {
      font-family: 'Roboto Mono', 'Consolas', monospace;
      font-size: 9px;
      background-color: #f5f5f5;
      padding: 2px 5px;
      border-radius: 3px;
      color: #d32f2f;
    }

    pre {
      font-family: 'Roboto Mono', 'Consolas', monospace;
      font-size: 9px;
      background-color: #263238;
      color: #eceff1;
      padding: 15px;
      border-radius: 6px;
      overflow-x: auto;
      line-height: 1.5;
      margin: 15px 0;
      page-break-inside: avoid;
    }

    pre code {
      background: none;
      color: inherit;
      padding: 0;
    }

    /* Lists */
    ul, ol {
      margin: 10px 0;
      padding-left: 25px;
    }

    li {
      margin-bottom: 4px;
    }

    /* Blockquotes */
    blockquote {
      background: #e8f5e9;
      border-left: 4px solid #4caf50;
      padding: 12px 15px;
      margin: 15px 0;
      border-radius: 0 6px 6px 0;
      font-style: normal;
    }

    /* HR */
    hr {
      border: none;
      border-top: 2px solid #e0e0e0;
      margin: 25px 0;
    }

    /* Strong text highlighting */
    strong {
      color: #1565c0;
    }

    /* Warning text */
    em {
      font-style: italic;
      color: #e65100;
    }

    /* Page breaks */
    h1 {
      page-break-before: always;
    }

    h1:first-of-type {
      page-break-before: avoid;
    }

    /* Footer */
    .footer {
      position: fixed;
      bottom: 0;
      left: 0;
      right: 0;
      padding: 10px 50px;
      font-size: 8px;
      color: #888;
      border-top: 1px solid #e0e0e0;
      display: flex;
      justify-content: space-between;
      background: white;
    }

    @media print {
      body {
        -webkit-print-color-adjust: exact;
        print-color-adjust: exact;
      }

      .footer {
        position: fixed;
        bottom: 0;
      }
    }
  </style>
</head>
<body>
  <div class="header-banner">
    <div>
      <h1>CHEMICAL SUPPLIER VALIDATION GUIDELINES</h1>
      <div class="company">RO Desalination Plant - Potable Water Production</div>
    </div>
    <div style="text-align: right;">
      <div style="font-weight: 600;">VIVANT CORPORATION</div>
      <div style="font-size: 10px; opacity: 0.8;">Quality Assurance Document</div>
    </div>
  </div>

  ${content}

  <div class="footer">
    <span>CONFIDENTIAL - Internal Use Only</span>
    <span>Document Date: December 2025</span>
  </div>
</body>
</html>
`;

// Get all markdown files
const mdFiles = fs.readdirSync(inputDir)
  .filter(f => f.endsWith('.md') && f !== 'README.md')
  .sort();

// Add README first
const allFiles = ['README.md', ...mdFiles];

// File naming map
const fileNames = {
  'README.md': '00_Master_Validation_Framework',
  'validation_guide_anti-scalant.md': '01_Anti-Scalant_Validation_Guide',
  'validation_guide_sodium-hypochlorite.md': '02_Sodium_Hypochlorite_NaOCl_Guide',
  'validation_guide_sodium-hydroxide.md': '03_Sodium_Hydroxide_NaOH_Guide',
  'validation_guide_sodium-bisulfite.md': '04_Sodium_Bisulfite_SBS_Guide',
  'validation_guide_sulfuric-acid.md': '05_Sulfuric_Acid_H2SO4_Guide',
  'validation_guide_calcium-chloride.md': '06_Calcium_Chloride_CaCl2_Guide',
  'validation_guide_sodium-metabisulfite.md': '07_Sodium_Metabisulfite_SMBS_Guide',
  'validation_guide_calcium-carbonate.md': '08_Calcium_Carbonate_CaCO3_Guide',
  'validation_guide_hydrochloric-acid.md': '09_Hydrochloric_Acid_HCl_Guide'
};

console.log('Converting markdown files to HTML...\n');

allFiles.forEach(file => {
  const inputPath = path.join(inputDir, file);
  const outputName = fileNames[file] || file.replace('.md', '');
  const outputPath = path.join(outputDir, outputName + '.html');

  try {
    const markdown = fs.readFileSync(inputPath, 'utf8');
    const htmlContent = marked.parse(markdown);
    const fullHtml = htmlTemplate(outputName.replace(/_/g, ' '), htmlContent);

    fs.writeFileSync(outputPath, fullHtml);
    console.log(`✓ Created: ${outputName}.html`);
  } catch (err) {
    console.error(`✗ Error processing ${file}: ${err.message}`);
  }
});

console.log('\nHTML files created in pdf_output folder.');
console.log('Use a browser to open and print to PDF, or use Playwright.');

import OpenAI from "openai";
import puppeteer from "puppeteer-core";
import { Lease, Property, Unit, LeaseAgreement } from "@shared/schema";

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

interface LeaseData {
  lease: Lease;
  property: Property;
  unit: Unit;
}

const PROVINCE_TEMPLATES: Record<string, string> = {
  "Ontario": "Ontario Standard Residential Tenancy Agreement",
  "British Columbia": "BC Residential Tenancy Agreement",
  "Alberta": "Alberta Standard Lease Agreement",
  "Quebec": "Quebec Bail de logement",
  "Manitoba": "Manitoba Residential Tenancy Agreement",
  "Saskatchewan": "Saskatchewan Standard Residential Lease",
  "Nova Scotia": "Nova Scotia Standard Form Lease",
  "New Brunswick": "New Brunswick Standard Lease",
  "default": "Standard Residential Lease Agreement"
};

function getTemplateForProvince(province: string | null): string {
  if (!province) return PROVINCE_TEMPLATES["default"];
  return PROVINCE_TEMPLATES[province] || PROVINCE_TEMPLATES["default"];
}

function formatDate(dateStr: string | null): string {
  if (!dateStr) return "N/A";
  return new Date(dateStr).toLocaleDateString("en-CA", {
    year: "numeric",
    month: "long",
    day: "numeric"
  });
}

function formatCurrency(amount: number | null): string {
  if (amount === null || amount === undefined) return "$0.00";
  return new Intl.NumberFormat("en-CA", {
    style: "currency",
    currency: "CAD"
  }).format(amount);
}

export async function generateLeaseAgreement(data: LeaseData): Promise<{
  htmlContent: string;
  province: string;
  aiModel: string;
}> {
  const { lease, property, unit } = data;
  const province = property.state || "default";
  const templateName = getTemplateForProvince(province);

  const prompt = `Generate a professional residential lease agreement in HTML format based on the ${templateName} template.

PROPERTY INFORMATION:
- Property Name: ${property.name}
- Address: ${property.address}, ${property.city}, ${property.state} ${property.zip}, ${property.country}
- Unit Number: ${unit.number}
- Unit Type: ${unit.type || "Standard"}
- Square Footage: ${unit.sqft || "N/A"} sq ft

LANDLORD/PROPERTY MANAGER:
- Property Manager: ${property.manager || "Management Office"}

TENANT INFORMATION:
- Tenant Name: ${lease.tenantName}
- Tenant Email: ${lease.tenantEmail}
- Tenant Phone: ${lease.tenantPhone || "Not provided"}

LEASE TERMS:
- Lease Type: ${lease.leaseType}
- Start Date: ${formatDate(lease.startDate)}
- End Date: ${formatDate(lease.endDate)}
- Monthly Rent: ${formatCurrency(lease.monthlyRent)}
- Security Deposit: ${formatCurrency(lease.securityDeposit)}
- Rent Due Day: ${lease.rentDueDay}th of each month
- Late Fee: ${formatCurrency(lease.lateFee)} (after ${lease.lateFeeGracePeriod} days grace period)
- Preferred Payment Method: ${lease.preferredPaymentMethod || "Any accepted method"}
- Auto-Renewal: ${lease.autoRenew ? `Yes (${lease.renewalTermMonths} months)` : "No"}

ADDITIONAL NOTES:
${lease.notes || "None"}

Requirements:
1. Generate a complete, legally-styled lease agreement in HTML format
2. Include all standard clauses for a ${templateName}
3. Use professional formatting with proper headings and sections
4. Include signature lines for both landlord and tenant at the end
5. Add a digital signature section with date and checkbox for electronic consent
6. Make the document responsive and printable
7. Use clean, modern styling with proper spacing
8. Include standard terms: occupancy limits, utilities, maintenance responsibilities, rules and regulations, termination clauses, etc.

Return ONLY the HTML content, starting with <div class="lease-agreement"> and ending with </div>. Do not include any markdown formatting or code blocks.`;

  const response = await openai.chat.completions.create({
    model: "gpt-4o",
    messages: [
      {
        role: "system",
        content: "You are a legal document generator specializing in residential lease agreements. Generate professional, legally-styled HTML documents."
      },
      {
        role: "user",
        content: prompt
      }
    ],
    temperature: 0.3,
    max_tokens: 8000
  });

  const htmlContent = response.choices[0]?.message?.content || "";
  const cleanedHtml = htmlContent
    .replace(/```html\n?/g, "")
    .replace(/```\n?/g, "")
    .trim();

  return {
    htmlContent: cleanedHtml,
    province,
    aiModel: "gpt-4o"
  };
}

export function getLeaseAgreementStyles(): string {
  return `
    <style>
      .lease-agreement {
        font-family: 'Georgia', serif;
        max-width: 800px;
        margin: 0 auto;
        padding: 40px;
        background: white;
        color: #1a1a1a;
        line-height: 1.6;
      }
      .lease-agreement h1 {
        text-align: center;
        font-size: 24px;
        margin-bottom: 30px;
        border-bottom: 2px solid #333;
        padding-bottom: 15px;
      }
      .lease-agreement h2 {
        font-size: 18px;
        margin-top: 25px;
        margin-bottom: 15px;
        color: #333;
      }
      .lease-agreement h3 {
        font-size: 16px;
        margin-top: 20px;
        margin-bottom: 10px;
      }
      .lease-agreement p {
        margin-bottom: 12px;
        text-align: justify;
      }
      .lease-agreement .section {
        margin-bottom: 25px;
      }
      .lease-agreement .party-info {
        background: #f8f9fa;
        padding: 15px;
        border-radius: 4px;
        margin-bottom: 20px;
      }
      .lease-agreement .signature-section {
        margin-top: 50px;
        page-break-inside: avoid;
      }
      .lease-agreement .signature-line {
        display: flex;
        justify-content: space-between;
        margin-top: 40px;
        gap: 40px;
      }
      .lease-agreement .signature-box {
        flex: 1;
        text-align: center;
      }
      .lease-agreement .signature-box .line {
        border-top: 1px solid #333;
        padding-top: 5px;
        margin-top: 50px;
      }
      .lease-agreement .digital-signature {
        background: #f0f7ff;
        border: 1px solid #cce5ff;
        padding: 20px;
        border-radius: 8px;
        margin-top: 30px;
      }
      .lease-agreement .checkbox-label {
        display: flex;
        align-items: flex-start;
        gap: 10px;
        margin-top: 15px;
      }
      .lease-agreement .checkbox-label input {
        margin-top: 4px;
      }
      @media print {
        .lease-agreement {
          padding: 20px;
        }
        .digital-signature {
          display: none;
        }
      }
    </style>
  `;
}

export async function generatePdfFromHtml(htmlContent: string): Promise<Buffer> {
  const fullHtml = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1">
      ${getLeaseAgreementStyles()}
    </head>
    <body style="margin: 0; padding: 0; background: white;">
      ${htmlContent}
    </body>
    </html>
  `;

  let browser = null;
  try {
    browser = await puppeteer.launch({
      executablePath: process.env.PUPPETEER_EXECUTABLE_PATH || '/nix/store/zi4f80l169xlmivz8vja8wlphq74qqk0-chromium-125.0.6422.141/bin/chromium',
      headless: true,
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-gpu'
      ]
    });

    const page = await browser.newPage();
    await page.setContent(fullHtml, { waitUntil: 'networkidle0' });
    
    const pdfBuffer = await page.pdf({
      format: 'Letter',
      printBackground: true,
      margin: {
        top: '0.5in',
        right: '0.5in',
        bottom: '0.5in',
        left: '0.5in'
      }
    });

    return Buffer.from(pdfBuffer);
  } finally {
    if (browser) {
      await browser.close();
    }
  }
}

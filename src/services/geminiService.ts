import { GoogleGenAI, Type } from "@google/genai";

declare global {
  interface Window {
    process: {
      env: {
        GEMINI_API_KEY: string;
      }
    }
  }
}

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export interface Transaction {
  date: string;
  description: string;
  debit: number;
  credit: number;
  balance: number;
  refNo: string;
  category?: string;
  voucherType?: string;
  confidence: number;
}

export const extractTransactionsFromPDF = async (base64Pdf: string): Promise<Transaction[]> => {
  const model = "gemini-3-flash-preview";
  
  const systemInstruction = `
    You are an expert financial data engineer. 
    Extract bank statement transactions from the provided PDF.
    
    Rules:
    1. Parse every row of the statement accurately.
    2. Normalize dates to YYYY-MM-DD.
    3. Ensure Debit and Credit are positive numbers (0 if not present).
    4. Capture Reference No or Cheque No if available.
    5. Balance should be the running balance after the transaction.
    6. Categorize the transaction briefly (e.g., Salary, Rent, Utility, Transfer, Sales, Purchase).
    7. Assign a confidence score from 0.0 to 1.0 for each row.
    8. Handle multi-page tables seamlessly.
    9. In India, Tally standard voucher types are 'Receipt', 'Payment', 'Contra' (bank transfers), and 'Journal'. Infer these.
    
    Output must be a JSON array of Transaction objects.
  `;

  const response = await ai.models.generateContent({
    model,
    contents: [
      {
        parts: [
          { text: "Analyze this bank statement and extract all transactions into a structured JSON format." },
          { inlineData: { mimeType: "application/pdf", data: base64Pdf } }
        ]
      }
    ],
    config: {
      systemInstruction,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            date: { type: Type.STRING },
            description: { type: Type.STRING },
            debit: { type: Type.NUMBER },
            credit: { type: Type.NUMBER },
            balance: { type: Type.NUMBER },
            refNo: { type: Type.STRING },
            category: { type: Type.STRING },
            voucherType: { type: Type.STRING },
            confidence: { type: Type.NUMBER }
          },
          required: ["date", "description", "debit", "credit", "balance", "confidence"]
        }
      }
    }
  });

  try {
    const text = response.text;
    return JSON.parse(text);
  } catch (error) {
    console.error("Failed to parse Gemini response", error);
    throw new Error("Failed to extract data from statement.");
  }
};

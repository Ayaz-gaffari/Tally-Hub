# Gaffari Tally Automator - System Design

## 1. System Architecture
The Gaffari Tally Automator is designed as a secure, high-precision automated accounting pipeline.
- **Frontend**: React-based SPA (Single Page Application) for direct user interaction and secure processing.
- **AI Core**: Gemini 1.5 Flash/Pro utilizing native PDF modality for structured data extraction.
- **Export Engine**: Custom XML transformation layer compliant with TallyPrime 4.x specifications.
- **Security**: Stateless processing with JWT-based local authentication.

## 2. PDF Data Extraction Engine
- **Strategy**: Utilizes Gemini's large context window and document understanding to bypass traditional OCR limitations.
- **Layout Handling**: Gemini is prompted to recognise complex multi-line transactions and spanning tables that typical regex parsers fail on.
- **Error Mitigation**: Confidence scoring per transaction allows the system to flag low-confidence extractions for manual review.

## 3. Data Normalization Layer
Extracts data into a unified schema:
- `Date`: ISO 8601 (YYYY-MM-DD)
- `Particulars`: Sanitised description for ledger mapping.
- `Debit/Credit`: Floating point numeric values.
- `Balance`: Calculated running total for verification against statement totals.

## 4. Intelligent Transaction Classification
Hybrid Approach:
- **Heuristics**: Keywords like "Salary", "Rent", "GST" map to standard Ledger types.
- **AI Inference**: Learns from transaction context to suggest Contra (Bank-to-Bank), Receipt, or Payment vouchers.

## 5. Validation & Accuracy engine
- **Reconciliation**: System verifies that `Opening Balance + Total Credits - Total Debits = Closing Balance`.
- **Confidence Gates**: Highlights rows where extracted values have high variance or OCR ambiguity.

## 6. Tally Export Generation
- **XML Schema**: Adheres to `<ENVELOPE>` structure required by Tally.
- **Ledger Mapping**: Dynamically maps descriptions to Tally ledgers or 'Suspense Account' if unknown.

## 7. Security & Compliance
- **Data Protection**: No permanent storage of financial statements.
- **Encryption**: TLS 1.3 in transit, processing occurs within the user's secure browser session.

## 8. Sample Output (JSON)
```json
{
  "date": "2024-05-15",
  "description": "CHQ DEP - HDFC BANK 1234",
  "debit": 0,
  "credit": 50000,
  "balance": 125000,
  "voucherType": "Receipt",
  "confidence": 0.98
}
```

---
*Company Mr Gaffari - Professional Accounting Automation*

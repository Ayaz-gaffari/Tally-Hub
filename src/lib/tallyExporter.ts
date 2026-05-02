import { Transaction } from "../services/geminiService";

export const generateTallyXML = (transactions: Transaction[], companyName: string) => {
  const dateToTally = (dateStr: string) => dateStr.replace(/-/g, '');

  const vouchers = transactions.map(t => {
    const isReceipt = t.credit > 0;
    const amount = isReceipt ? t.credit : -t.debit;
    const voucherType = t.voucherType || (isReceipt ? 'Receipt' : 'Payment');
    
    // Tally XML structure for a simple voucher
    return `
    <VOUCHER REMOTEID="" VCHTYPE="${voucherType}" ACTION="Create" OBJVIEW="AccountingVoucherView">
      <DATE>${dateToTally(t.date)}</DATE>
      <VOUCHERTYPENAME>${voucherType}</VOUCHERTYPENAME>
      <PARTYLEDGERNAME>Bank Account</PARTYLEDGERNAME>
      <PERSISTEDVIEW>AccountingVoucherView</PERSISTEDVIEW>
      <EFFECTIVEDATE>${dateToTally(t.date)}</EFFECTIVEDATE>
      <ALLLEDGERENTRIES.LIST>
        <LEDGERNAME>Bank Account</LEDGERNAME>
        <ISDEEMEDPOSITIVE>${isReceipt ? 'Yes' : 'No'}</ISDEEMEDPOSITIVE>
        <AMOUNT>${-amount}</AMOUNT>
      </ALLLEDGERENTRIES.LIST>
      <ALLLEDGERENTRIES.LIST>
        <LEDGERNAME>${t.category || 'Suspense Account'}</LEDGERNAME>
        <ISDEEMEDPOSITIVE>${isReceipt ? 'No' : 'Yes'}</ISDEEMEDPOSITIVE>
        <AMOUNT>${amount}</AMOUNT>
      </ALLLEDGERENTRIES.LIST>
      <NARRATION>Ref: ${t.refNo || 'N/A'} - ${t.description}</NARRATION>
    </VOUCHER>`;
  }).join('');

  return `
<ENVELOPE>
  <HEADER>
    <TALLYREQUEST>Import Data</TALLYREQUEST>
  </HEADER>
  <BODY>
    <IMPORTDATA>
      <REQUESTDESC>
        <REPORTNAME>Vouchers</REPORTNAME>
        <STATICVARIABLES>
          <SVCURRENTCOMPANY>${companyName}</SVCURRENTCOMPANY>
        </STATICVARIABLES>
      </REQUESTDESC>
      <REQUESTDATA>
        <TALLYMESSAGE xmlns:UDF="TallyUDF">
          ${vouchers}
        </TALLYMESSAGE>
      </REQUESTDATA>
    </IMPORTDATA>
  </BODY>
</ENVELOPE>`.trim();
};

export const downloadXML = (xmlContent: string, fileName: string) => {
  const blob = new Blob([xmlContent], { type: 'text/xml' });
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  window.URL.revokeObjectURL(url);
  document.body.removeChild(a);
};

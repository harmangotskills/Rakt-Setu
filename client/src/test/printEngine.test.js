import { describe, it, expect, vi, beforeEach } from 'vitest';
import PrintEngine, { escapeHtml, generateBarcodeHtml } from '../utils/printEngine';

describe('PrintEngine Isolated Printing & All 7 Templates', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
    vi.restoreAllMocks();
  });

  it('escapes untrusted HTML characters safely', () => {
    expect(escapeHtml('<script>alert("xss")</script>')).toBe(
      '&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt;'
    );
    expect(generateBarcodeHtml('RS-APT-1001')).toContain('RS-APT-1001');
  });

  it('generates all 6 structured medical document HTML templates cleanly', () => {
    const req = PrintEngine.buildRequisitionSlipHtml(
      { id: 'REQ-101', bloodGroup: 'O-', unitsRequired: 2, urgency: 'STAT' },
      { name: 'Rajindra Hospital' }
    );
    expect(req.html).toContain('Blood Requisition Slip');
    expect(req.html).toContain('O-');

    const apt = PrintEngine.buildAppointmentSlipHtml(
      { donorSlipCode: 'RS-APT-9821', facilityName: 'Patiala Central Blood Centre' },
      { name: 'Aarav Sharma', bloodGroup: 'O+' }
    );
    expect(apt.html).toContain('Official Donor Appointment Pass');
    expect(apt.html).toContain('RS-APT-9821');

    const cert = PrintEngine.buildDonationCertificateHtml(
      { certificateId: 'CERT-2026-88', facility: 'Rajindra Hospital' },
      { name: 'Aarav Sharma', bloodGroup: 'O+' }
    );
    expect(cert.html).toContain('Certificate of Appreciation');
    expect(cert.html).toContain('Aarav Sharma');

    const trf = PrintEngine.buildTransferReceiptHtml(
      { id: 'TRF-201', partnerHospital: 'Amar Hospital', direction: 'OUTBOUND', bloodGroup: 'B+' },
      { name: 'Rajindra Hospital' }
    );
    expect(trf.html).toContain('Inter-Hospital Transfer Manifest');
    expect(trf.html).toContain('Amar Hospital');

    const gate = PrintEngine.buildDispatchGatePassHtml(
      { id: 'DISP-301', hospitalName: 'Rajindra Hospital', bloodGroup: 'O-' },
      { name: 'Patiala Central Blood Centre' }
    );
    expect(gate.html).toContain('Blood Issue &amp; Dispatch Gate Pass');
    expect(gate.html).toContain('DISP-301');

    const inv = PrintEngine.buildInventoryReportHtml(
      { name: 'Patiala Central Blood Centre' },
      { 'O+': { wholeBlood: 10, prbc: 5, platelets: 2, plasma: 3 } }
    );
    expect(inv.html).toContain('Blood Inventory &amp; Component Audit Report');
    expect(inv.html).toContain('TOTAL UNITS: 20');

    const fullHtml = PrintEngine.buildFullPageHtml('<p>Generic HTML Summary</p>', 'Generic <Tag>');
    expect(fullHtml).toContain('Generic HTML Summary');
    expect(fullHtml).toContain('Generic &lt;Tag&gt;');
  });

  it('escapes user-provided XSS payloads across all structured print templates', () => {
    const payload = '<img src=x onerror=alert(1)><script>evil()</script>';
    const outputs = [
      PrintEngine.buildRequisitionSlipHtml({ id: payload, department: payload }, { name: payload }),
      PrintEngine.buildAppointmentSlipHtml({ donorSlipCode: payload, facilityName: payload }, { name: payload }),
      PrintEngine.buildDonationCertificateHtml({ certificateId: payload, facility: payload }, { name: payload }),
      PrintEngine.buildTransferReceiptHtml({ id: payload, partnerHospital: payload }, { name: payload }),
      PrintEngine.buildDispatchGatePassHtml({ id: payload, hospitalName: payload }, { name: payload }),
      PrintEngine.buildInventoryReportHtml({ name: payload }, { 'O+': 1 }),
    ];

    outputs.forEach((doc) => {
      expect(doc.html).not.toContain('<script>');
      expect(doc.html).not.toContain('<img src=x');
      expect(doc.html).toContain('&lt;script&gt;evil()&lt;/script&gt;');
    });
  });

  it('mounts isolated hidden iframe for printHtml without host DOM contamination', () => {
    const spy = vi.spyOn(PrintEngine, 'printHtml');
    PrintEngine.printRequisitionSlip({ id: 'REQ-999' }, { name: 'Test Hospital' });
    expect(spy).toHaveBeenCalledTimes(1);

    const frame = document.getElementById('raktsetu-isolated-print-frame');
    expect(frame).toBeInTheDocument();
    expect(frame.style.visibility).toBe('hidden');
  });
});

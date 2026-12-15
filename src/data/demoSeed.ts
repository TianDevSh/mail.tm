import type {
  MailTmAccount,
  MailTmDomain,
  MailTmMessageDetail,
  MailTmMessageSummary,
  MailTmSource,
} from '../types/mailtm';

export const DEMO_DOMAINS: MailTmDomain[] = [
  { id: 'dom-1', domain: 'kertas.example', isActive: true, isPrivate: false },
  { id: 'dom-2', domain: 'kilat.example', isActive: true, isPrivate: false },
];

export const DEMO_ACCOUNT: MailTmAccount = {
  id: 'acc-demo-01',
  address: 'sinta.senja@kertas.example',
  quota: 40_000_000,
  used: 184_320,
  isDisabled: false,
  isDeleted: false,
  createdAt: new Date(Date.now() - 1000 * 60 * 42).toISOString(),
};

export const DEMO_MESSAGES: MailTmMessageDetail[] = [
  {
    id: 'msg-demo-01',
    accountId: 'acc-demo-01',
    msgid: '<otp-849201@auth.nusapay.example>',
    from: { name: 'NusaPay Security', address: 'no-reply@auth.nusapay.example' },
    to: [{ name: '', address: 'sinta.senja@kertas.example' }],
    subject: 'Kode Verifikasi Masuk Anda: 492-810',
    intro: 'Gunakan kode verifikasi 492-810 dalam 10 menit untuk menyelesaikan proses masuk Anda.',
    seen: false,
    hasAttachments: false,
    size: 4820,
    createdAt: new Date(Date.now() - 1000 * 60 * 3).toISOString(),
    text: 'Halo,\n\nGunakan kode verifikasi berikut: 492-810\nKode ini berlaku selama 10 menit.\n\nTautan bantuan: https://nusapay.example/bantuan-keamanan',
    html: [
      `<div style="font-family:sans-serif;padding:8px 0;">
        <h2 style="margin:0 0 12px 0;color:#ffffff;">Kode Verifikasi Masuk</h2>
        <p style="color:#d4d4d8;">Gunakan kode enam digit di bawah ini untuk melanjutkan sesi Anda:</p>
        <div style="margin:16px 0;padding:16px;background:#1f1f24;border-radius:12px;text-align:center;font-size:28px;font-weight:700;letter-spacing:6px;color:#ffffff;">492-810</div>
        <p style="color:#a1a1aa;font-size:13px;">Jika Anda tidak meminta kode ini, abaikan pesan ini atau kunjungi <a href="https://nusapay.example/bantuan-keamanan">Pusat Keamanan</a>.</p>
        <img src="https://tracker.nusapay.example/pixel.png" alt="Logo NusaPay" />
        <script>window.__xssTest = true;</script>
      </div>`,
    ],
    attachments: [],
    retention: true,
    retentionDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 7).toISOString(),
  },
  {
    id: 'msg-demo-02',
    accountId: 'acc-demo-01',
    msgid: '<inv-2026-88@studio.karya.example>',
    from: { name: 'Studio Karya Digital', address: 'billing@studio.karya.example' },
    to: [{ name: '', address: 'sinta.senja@kertas.example' }],
    cc: ['finance@studio.karya.example'],
    subject: 'Ringkasan Pesanan & Bukti Pembayaran #SK-2026-88',
    intro: 'Terima kasih! Terlampir ringkasan transaksi dan dokumen PDF untuk pesanan Anda.',
    seen: false,
    hasAttachments: true,
    size: 142_600,
    createdAt: new Date(Date.now() - 1000 * 60 * 18).toISOString(),
    text: 'Terima kasih telah melakukan transaksi #SK-2026-88.\nSilakan unduh lampiran ringkasan pesanan di bawah ini.\nDetail portal: https://studio.karya.example/orders/SK-2026-88',
    html: [
      `<div>
        <p>Halo,</p>
        <p>Terima kasih telah menyelesaikan transaksi <strong>#SK-2026-88</strong>. Dokumen ringkasan terlampir bersama email ini.</p>
        <p>Anda dapat memeriksa status melalui <a href="https://studio.karya.example/orders/SK-2026-88">portal transaksi</a>.</p>
      </div>`,
    ],
    attachments: [
      {
        id: 'att-pdf-01',
        filename: 'Ringkasan-SK-2026-88.txt',
        contentType: 'text/plain',
        disposition: 'attachment',
        size: 1240,
      },
    ],
  },
  {
    id: 'msg-demo-03',
    accountId: 'acc-demo-01',
    msgid: '<digest-01@komunitas.dev.example>',
    from: { name: 'Buletin Komunitas Web', address: 'redaksi@komunitas.dev.example' },
    to: [{ name: '', address: 'sinta.senja@kertas.example' }],
    subject: 'Catatan Rilis Mingguan: Keamanan Browser & Sandboxing',
    intro: 'Pelajari praktik isolasi konten HTML tidak tepercaya di aplikasi web modern.',
    seen: true,
    hasAttachments: false,
    size: 36_900,
    createdAt: new Date(Date.now() - 1000 * 60 * 95).toISOString(),
    text: 'Selamat membaca edisi minggu ini mengenai Content Security Policy dan iframe sandbox.',
    html: [
      `<div>
        <h3 style="margin-top:0;color:#fff;">Catatan Rilis Mingguan</h3>
        <p>Menampilkan HTML email dari pihak eksternal membutuhkan isolasi ketat agar skrip dan pelacak tidak berjalan.</p>
      </div>`,
    ],
    attachments: [],
  },
];

export function getDemoSummaries(messages: MailTmMessageDetail[]): MailTmMessageSummary[] {
  return messages.map((m) => ({
    id: m.id,
    accountId: m.accountId,
    msgid: m.msgid,
    from: m.from,
    to: m.to,
    subject: m.subject,
    intro: m.intro,
    seen: m.seen,
    hasAttachments: m.hasAttachments,
    size: m.size,
    createdAt: m.createdAt,
  }));
}

export function getDemoSource(message: MailTmMessageDetail): MailTmSource {
  return {
    id: message.id,
    data: [
      `Return-Path: <${message.from.address}>`,
      `From: ${message.from.name ? `"${message.from.name}" ` : ''}<${message.from.address}>`,
      `To: <${message.to[0]?.address ?? DEMO_ACCOUNT.address}>`,
      `Subject: ${message.subject ?? '(tanpa subjek)'}`,
      `Message-ID: ${message.msgid ?? `<${message.id}@mail.tm>`}`,
      `Date: ${message.createdAt ?? new Date().toISOString()}`,
      `MIME-Version: 1.0`,
      `Content-Type: text/plain; charset=UTF-8`,
      '',
      message.text ?? '',
    ].join('\n'),
  };
}

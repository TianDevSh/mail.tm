import type { AppErrorCode, Language } from '../types/mailtm';

export type TranslationKeys = {
  appName: string;
  temporaryInbox: string;
  heroEmptySubtitle: string;
  navHome: string;
  navInbox: string;
  navSettings: string;
  createEmailNew: string;
  loginExisting: string;
  copyAddress: string;
  addressCopied: string;
  refreshInbox: string;
  refreshing: string;
  noMailboxTitle: string;
  noMailboxDesc: string;
  inboxEmptyTitle: string;
  inboxEmptyDesc: string;
  statIncoming: string;
  statUnread: string;
  statQuotaUsed: string;
  statQuotaOf: string;
  cardQuotaTitle: string;
  cardQuotaSubtitle: string;
  cardSessionVolumeTitle: string;
  cardSessionVolumeSub: string;
  cardInboxBreakdownTitle: string;
  cardInboxBreakdownSub: string;
  labelRead: string;
  labelUnread: string;
  barReadShort: string;
  barUnreadShort: string;
  barFileShort: string;
  labelAttachment: string;
  labelAttachments: string;
  statusSseConnected: string;
  statusSseConnecting: string;
  statusSseReconnecting: string;
  statusPollingFallback: string;
  statusDisconnected: string;
  searchPlaceholder: string;
  searchScopeNote: string;
  pageLabel: string;
  prevPage: string;
  nextPage: string;
  noSearchResults: string;
  detailKicker: string;
  fromLabel: string;
  toLabel: string;
  ccLabel: string;
  dateLabel: string;
  retentionLabel: string;
  tabHtml: string;
  tabText: string;
  tabSource: string;
  remoteImagesBlocked: string;
  loadRemoteImages: string;
  hideRemoteImages: string;
  linksFoundTitle: string;
  linkWarningTitle: string;
  linkWarningBody: string;
  openExternalLink: string;
  cancel: string;
  close: string;
  downloadMessage: string;
  viewRawSource: string;
  copyRawSource: string;
  copied: string;
  deleteMessage: string;
  markReadFailed: string;
  retry: string;
  noBodyText: string;
  createModalTitle: string;
  createModalSubtitle: string;
  modeCreate: string;
  modeLogin: string;
  usernameLabel: string;
  usernamePlaceholder: string;
  generateRandom: string;
  domainLabel: string;
  refreshDomains: string;
  passwordLabel: string;
  passwordHint: string;
  showPassword: string;
  hidePassword: string;
  createAndOpen: string;
  creatingMailbox: string;
  loginAndOpen: string;
  loggingIn: string;
  tokenRetryNotice: string;
  retryTokenLogin: string;
  mailboxCreatedCredsTitle: string;
  mailboxCreatedCredsDesc: string;
  copyCredentials: string;
  settingsTitle: string;
  settingsSubtitle: string;
  sessionSectionTitle: string;
  activeAddressLabel: string;
  clearLocalSession: string;
  clearLocalSessionDesc: string;
  deleteAccountBtn: string;
  deleteAccountDesc: string;
  deleteAccountConfirmTitle: string;
  deleteAccountConfirmBody: string;
  deleteAccountConfirmAction: string;
  preferencesSectionTitle: string;
  languageLabel: string;
  remoteImagesSettingLabel: string;
  remoteImagesSettingDesc: string;
  notificationsSettingLabel: string;
  notificationsSettingDesc: string;
  aboutSectionTitle: string;
  limitationsTitle: string;
  limitationsBody: string;
  attributionLabel: string;
  docsLinkLabel: string;
  termsLinkLabel: string;
  demoModeLabel: string;
  errorGeneric: string;
  errors: Record<AppErrorCode, string>;
  attachmentDownloadFailed: string;
  messageNotFound: string;
  accountDeletedNotice: string;
  domainUnavailable: string;
};

export const translations: Record<Language, TranslationKeys> = {
  id: {
    appName: 'KilatPos',
    temporaryInbox: 'Kotak Masuk Sementara',
    heroEmptySubtitle: 'Buat alamat email sementara instan',
    navHome: 'Beranda',
    navInbox: 'Kotak Masuk',
    navSettings: 'Pengaturan',
    createEmailNew: 'Buat Email Baru',
    loginExisting: 'Masuk Mailbox',
    copyAddress: 'Salin Alamat',
    addressCopied: 'Alamat Tersalin',
    refreshInbox: 'Perbarui Inbox',
    refreshing: 'Memperbarui…',
    noMailboxTitle: 'Belum ada alamat email aktif',
    noMailboxDesc: 'Belum ada alamat email. Buat mailbox sementara untuk mulai menerima pesan.',
    inboxEmptyTitle: 'Kotak masuk masih kosong',
    inboxEmptyDesc: 'Belum ada pesan masuk. Inbox akan diperbarui otomatis.',
    statIncoming: 'Pesan Masuk',
    statUnread: 'Belum Dibaca',
    statQuotaUsed: 'Kuota Terpakai',
    statQuotaOf: 'dari',
    cardQuotaTitle: 'Kapasitas & Koneksi Sesi',
    cardQuotaSubtitle: 'Data akun aktif saat ini',
    cardSessionVolumeTitle: 'Ukuran Pesan Halaman Ini',
    cardSessionVolumeSub: 'Statistik lokal halaman aktif',
    cardInboxBreakdownTitle: 'Ringkasan Status Pesan',
    cardInboxBreakdownSub: 'Dari pesan yang dimuat',
    labelRead: 'Dibaca',
    labelUnread: 'Belum dibaca',
    barReadShort: 'Baca',
    barUnreadShort: 'Baru',
    barFileShort: 'File',
    labelAttachment: 'Lampiran',
    labelAttachments: 'Lampiran',
    statusSseConnected: 'Realtime terhubung',
    statusSseConnecting: 'Menyambungkan realtime…',
    statusSseReconnecting: 'Koneksi realtime terputus. Sedang mencoba menyambungkan kembali…',
    statusPollingFallback: 'Mode sinkronisasi berkala aktif',
    statusDisconnected: 'Belum terhubung',
    searchPlaceholder: 'Cari pengirim atau subjek pada halaman ini…',
    searchScopeNote: 'Pencarian hanya memfilter pesan yang sudah dimuat pada halaman aktif.',
    pageLabel: 'Halaman',
    prevPage: 'Sebelumnya',
    nextPage: 'Berikutnya',
    noSearchResults: 'Tidak ada pesan yang cocok dengan kata kunci di halaman ini.',
    detailKicker: 'Detail Pesan',
    fromLabel: 'Dari',
    toLabel: 'Kepada',
    ccLabel: 'CC',
    dateLabel: 'Tanggal',
    retentionLabel: 'Retensi',
    tabHtml: 'Tampilan HTML',
    tabText: 'Teks Biasa',
    tabSource: 'Sumber Asli',
    remoteImagesBlocked: 'Gambar eksternal diblokir demi privasi.',
    loadRemoteImages: 'Muat gambar eksternal',
    hideRemoteImages: 'Sembunyikan gambar eksternal',
    linksFoundTitle: 'Tautan dalam pesan',
    linkWarningTitle: 'Periksa tautan sebelum membuka',
    linkWarningBody: 'Email dari pengirim tak dikenal dapat mengarah ke situs berbahaya. Pastikan Anda mengenali alamat tujuan berikut:',
    openExternalLink: 'Buka Tautan',
    cancel: 'Batal',
    close: 'Tutup',
    downloadMessage: 'Unduh Pesan',
    viewRawSource: 'Sumber Asli',
    copyRawSource: 'Salin Sumber',
    copied: 'Tersalin',
    deleteMessage: 'Hapus Pesan',
    markReadFailed: 'Gagal memperbarui status dibaca ke server.',
    retry: 'Coba Lagi',
    noBodyText: 'Pesan ini tidak memiliki isi teks.',
    createModalTitle: 'Siapkan Mailbox Sementara',
    createModalSubtitle: 'Pilih nama pengguna dan domain aktif dari Mail.tm.',
    modeCreate: 'Buat Baru',
    modeLogin: 'Masuk Akun',
    usernameLabel: 'Nama Pengguna',
    usernamePlaceholder: 'contoh: sinta.kilat',
    generateRandom: 'Acak Nama',
    domainLabel: 'Domain Aktif',
    refreshDomains: 'Muat Ulang Domain',
    passwordLabel: 'Kata Sandi Mailbox',
    passwordHint: 'Disimpan hanya di sesi browser ini. Catat jika ingin masuk lagi nanti.',
    showPassword: 'Tampilkan',
    hidePassword: 'Sembunyikan',
    createAndOpen: 'Buat & Buka Inbox',
    creatingMailbox: 'Membuat Mailbox…',
    loginAndOpen: 'Masuk ke Inbox',
    loggingIn: 'Memverifikasi…',
    tokenRetryNotice: 'Akun berhasil dibuat, namun gagal mengambil token sesi. Coba masuk ulang dengan kredensial yang sama tanpa membuat akun baru.',
    retryTokenLogin: 'Ambil Token Ulang',
    mailboxCreatedCredsTitle: 'Mailbox Siap Digunakan',
    mailboxCreatedCredsDesc: 'Sesi hanya aktif sementara. Salin kredensial jika perlu membuka mailbox ini lagi di tab lain.',
    copyCredentials: 'Salin Kredensial',
    settingsTitle: 'Pengaturan & Informasi',
    settingsSubtitle: 'Kelola sesi lokal, privasi tampilan email, dan informasi layanan.',
    sessionSectionTitle: 'Sesi & Keamanan Mailbox',
    activeAddressLabel: 'Alamat Aktif',
    clearLocalSession: 'Hapus Sesi dari Perangkat Ini',
    clearLocalSessionDesc: 'Menghapus token sesi dari browser ini saja. Akun di Mail.tm tidak dihapus.',
    deleteAccountBtn: 'Hapus Akun Mailbox Permanen',
    deleteAccountDesc: 'Menghapus akun langsung di server Mail.tm. Tindakan ini tidak dapat dibatalkan.',
    deleteAccountConfirmTitle: 'Hapus Mailbox Secara Permanen?',
    deleteAccountConfirmBody: 'Mailbox dan seluruh pesan di dalamnya akan dihapus permanen dari server Mail.tm dan tidak dapat dipulihkan kembali.',
    deleteAccountConfirmAction: 'Ya, Hapus Permanen',
    preferencesSectionTitle: 'Preferensi Aplikasi',
    languageLabel: 'Bahasa Antarmuka',
    remoteImagesSettingLabel: 'Muat gambar eksternal secara bawaan',
    remoteImagesSettingDesc: 'Nonaktif secara bawaan untuk mencegah pelacakan piksel dari pengirim.',
    notificationsSettingLabel: 'Notifikasi browser saat pesan baru masuk',
    notificationsSettingDesc: 'Memerlukan izin notifikasi dari browser Anda.',
    aboutSectionTitle: 'Tentang & Kepatuhan',
    limitationsTitle: 'Batasan Layanan Temporary Email',
    limitationsBody: 'Layanan ini hanya untuk menerima email sementara (tidak mendukung pengiriman email). Jangan gunakan untuk akun penting, perbankan, atau data sensitif. Keberhasilan penerimaan bergantung pada pengirim dan kebijakan upstream.',
    attributionLabel: 'Powered by Mail.tm',
    docsLinkLabel: 'Dokumentasi API Mail.tm',
    termsLinkLabel: 'Ketentuan Layanan Mail.tm',
    demoModeLabel: 'Simulasi Lokal Aktif',
    errorGeneric: 'Terjadi gangguan saat memproses permintaan.',
    errors: {
      BAD_REQUEST: 'Permintaan tidak lengkap atau format data tidak sesuai.',
      UNAUTHORIZED: 'Sesi mailbox tidak valid atau telah berakhir. Masuk kembali dengan kredensial mailbox.',
      NOT_FOUND: 'Data atau pesan tidak ditemukan. Daftar akan diperbarui.',
      METHOD_NOT_ALLOWED: 'Operasi tidak didukung oleh endpoint terkait.',
      TEAPOT: 'Layanan upstream mengembalikan respons tak terduga (418). Coba lagi nanti.',
      UNPROCESSABLE: 'Nama pengguna sudah terpakai, terlalu pendek, atau domain tidak valid.',
      RATE_LIMITED: 'Terlalu banyak permintaan. Kami akan mencoba lagi setelah jeda.',
      NETWORK_ERROR: 'Layanan upstream sedang tidak dapat dijangkau. Coba beberapa saat lagi.',
      UNKNOWN: 'Terjadi kesalahan yang tidak diketahui. Coba beberapa saat lagi.',
    },
    attachmentDownloadFailed: 'Lampiran gagal diunduh. Coba lagi.',
    messageNotFound: 'Pesan tidak ditemukan. Inbox akan diperbarui.',
    accountDeletedNotice: 'Mailbox ini sudah dihapus dan tidak dapat dipulihkan.',
    domainUnavailable: 'Domain ini tidak tersedia. Pilih domain lain yang aktif.',
  },
  en: {
    appName: 'KilatPos',
    temporaryInbox: 'Temporary Inbox',
    heroEmptySubtitle: 'Instant disposable inbox powered by Mail.tm',
    navHome: 'Home',
    navInbox: 'Inbox',
    navSettings: 'Settings',
    createEmailNew: 'Create New Email',
    loginExisting: 'Sign In',
    copyAddress: 'Copy Address',
    addressCopied: 'Address Copied',
    refreshInbox: 'Refresh Inbox',
    refreshing: 'Refreshing…',
    noMailboxTitle: 'No active email address yet',
    noMailboxDesc: 'No email address yet. Create a temporary mailbox to start receiving messages.',
    inboxEmptyTitle: 'Your inbox is empty',
    inboxEmptyDesc: 'No incoming messages yet. Inbox will update automatically.',
    statIncoming: 'Messages',
    statUnread: 'Unread',
    statQuotaUsed: 'Quota Used',
    statQuotaOf: 'of',
    cardQuotaTitle: 'Quota & Session Connection',
    cardQuotaSubtitle: 'Live active account metrics',
    cardSessionVolumeTitle: 'Page Message Sizes',
    cardSessionVolumeSub: 'Active page local stats',
    cardInboxBreakdownTitle: 'Message Status Breakdown',
    cardInboxBreakdownSub: 'From loaded messages',
    labelRead: 'Read',
    labelUnread: 'Unread',
    barReadShort: 'Read',
    barUnreadShort: 'New',
    barFileShort: 'Files',
    labelAttachment: 'Attachment',
    labelAttachments: 'Attachments',
    statusSseConnected: 'Realtime connected',
    statusSseConnecting: 'Connecting realtime…',
    statusSseReconnecting: 'Realtime disconnected. Attempting to reconnect…',
    statusPollingFallback: 'Periodic polling active',
    statusDisconnected: 'Disconnected',
    searchPlaceholder: 'Filter sender or subject on this page…',
    searchScopeNote: 'Search filters loaded messages on the active page only.',
    pageLabel: 'Page',
    prevPage: 'Previous',
    nextPage: 'Next',
    noSearchResults: 'No messages match your filter on this page.',
    detailKicker: 'Message Detail',
    fromLabel: 'From',
    toLabel: 'To',
    ccLabel: 'CC',
    dateLabel: 'Date',
    retentionLabel: 'Retention',
    tabHtml: 'HTML View',
    tabText: 'Plain Text',
    tabSource: 'Raw Source',
    remoteImagesBlocked: 'Remote images are blocked for privacy.',
    loadRemoteImages: 'Load remote images',
    hideRemoteImages: 'Hide remote images',
    linksFoundTitle: 'Links in message',
    linkWarningTitle: 'Review link before opening',
    linkWarningBody: 'Emails from unknown senders may point to unsafe destinations. Verify the URL below before continuing:',
    openExternalLink: 'Open Link',
    cancel: 'Cancel',
    close: 'Close',
    downloadMessage: 'Download Message',
    viewRawSource: 'Raw Source',
    copyRawSource: 'Copy Source',
    copied: 'Copied',
    deleteMessage: 'Delete Message',
    markReadFailed: 'Failed to sync read status with server.',
    retry: 'Retry',
    noBodyText: 'This message has no text content.',
    createModalTitle: 'Set Up Temporary Mailbox',
    createModalSubtitle: 'Pick a username and an active domain from Mail.tm.',
    modeCreate: 'Create New',
    modeLogin: 'Sign In',
    usernameLabel: 'Username',
    usernamePlaceholder: 'e.g. alex.kilat',
    generateRandom: 'Randomize',
    domainLabel: 'Active Domain',
    refreshDomains: 'Refresh Domains',
    passwordLabel: 'Mailbox Password',
    passwordHint: 'Stored for this browser session only. Save it if you want to sign in again later.',
    showPassword: 'Show',
    hidePassword: 'Hide',
    createAndOpen: 'Create & Open Inbox',
    creatingMailbox: 'Creating Mailbox…',
    loginAndOpen: 'Open Inbox',
    loggingIn: 'Verifying…',
    tokenRetryNotice: 'Account was created, but fetching session token failed. Retry signing in with the same credentials without creating a new account.',
    retryTokenLogin: 'Retry Token Login',
    mailboxCreatedCredsTitle: 'Mailbox Ready',
    mailboxCreatedCredsDesc: 'Sessions are temporary. Copy credentials if you need to re-open this mailbox later.',
    copyCredentials: 'Copy Credentials',
    settingsTitle: 'Settings & About',
    settingsSubtitle: 'Manage local session, email privacy controls, and upstream attribution.',
    sessionSectionTitle: 'Session & Mailbox Controls',
    activeAddressLabel: 'Active Address',
    clearLocalSession: 'Clear Local Session',
    clearLocalSessionDesc: 'Removes session token from this browser only. Does not delete the Mail.tm account.',
    deleteAccountBtn: 'Delete Mailbox Permanently',
    deleteAccountDesc: 'Deletes the account permanently on Mail.tm servers. This cannot be undone.',
    deleteAccountConfirmTitle: 'Permanently Delete Mailbox?',
    deleteAccountConfirmBody: 'This mailbox and all its messages will be permanently deleted from Mail.tm and cannot be recovered.',
    deleteAccountConfirmAction: 'Yes, Delete Permanently',
    preferencesSectionTitle: 'Preferences',
    languageLabel: 'Interface Language',
    remoteImagesSettingLabel: 'Load remote images by default',
    remoteImagesSettingDesc: 'Off by default to prevent tracking pixels.',
    notificationsSettingLabel: 'Browser notifications for new messages',
    notificationsSettingDesc: 'Requires notification permission in your browser.',
    aboutSectionTitle: 'About & Compliance',
    limitationsTitle: 'Temporary Email Limitations',
    limitationsBody: 'Receive-only temporary inbox (sending email is not supported). Do not use for banking, primary recovery, or sensitive data. Delivery depends on senders and upstream availability.',
    attributionLabel: 'Powered by Mail.tm',
    docsLinkLabel: 'Mail.tm API Documentation',
    termsLinkLabel: 'Mail.tm Terms of Use',
    demoModeLabel: 'Local Simulation Active',
    errorGeneric: 'An error occurred while processing the request.',
    errors: {
      BAD_REQUEST: 'Bad request or missing required fields.',
      UNAUTHORIZED: 'Mailbox session is invalid or expired. Sign in again with your mailbox credentials.',
      NOT_FOUND: 'Resource or message not found. Refreshing list.',
      METHOD_NOT_ALLOWED: 'Operation not supported by upstream endpoint.',
      TEAPOT: 'Upstream returned an unexpected response (418). Please try again later.',
      UNPROCESSABLE: 'Username is unavailable, too short, or domain is invalid.',
      RATE_LIMITED: 'Too many requests. Retrying automatically after a short pause.',
      NETWORK_ERROR: 'Upstream service is currently unreachable. Please try again shortly.',
      UNKNOWN: 'An unknown error occurred. Please try again shortly.',
    },
    attachmentDownloadFailed: 'Attachment failed to download. Please retry.',
    messageNotFound: 'Message not found. Inbox will refresh.',
    accountDeletedNotice: 'This mailbox has been deleted and cannot be recovered.',
    domainUnavailable: 'This domain is unavailable. Choose another active domain.',
  },
};

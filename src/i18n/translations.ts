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
  viewLandingPage: string;
  landing: {
    navHow: string;
    navSecurity: string;
    navLimits: string;
    navStart: string;
    kicker: string;
    headline: string;
    subheadline: string;
    ctaPrimary: string;
    ctaDemo: string;
    ctaOpenApp: string;
    ctaShort: string;
    scrollHint: string;
    previewLabel: string;
    storyKicker: string;
    storyHeading: string;
    storySubheading: string;
    steps: Array<{
      index: string;
      title: string;
      body: string;
      detail: string;
    }>;
    sceneCreateShuffle: string;
    sceneCreateDomain: string;
    sceneCreateReady: string;
    sceneReceiveChannel: string;
    sceneReceiveIncoming: string;
    sceneReceiveFallback: string;
    sceneReceiveCountLabel: string;
    sceneShieldHeading: string;
    sceneShieldScript: string;
    sceneShieldPixelBlocked: string;
    sceneShieldPixelAllowed: string;
    sceneShieldLink: string;
    sceneShieldToggle: string;
    sceneCleanHeading: string;
    sceneCleanLocal: string;
    sceneCleanPermanent: string;
    sceneCleanQuota: string;
    bentoKicker: string;
    bentoHeading: string;
    bentoSandboxTitle: string;
    bentoSandboxBody: string;
    bentoSandboxItems: string[];
    bentoRateValue: string;
    bentoRateTitle: string;
    bentoRateBody: string;
    bentoSyncTitle: string;
    bentoSyncBody: string;
    bentoReaderTitle: string;
    bentoReaderBody: string;
    limitsKicker: string;
    limitsHeading: string;
    limitsDoTitle: string;
    limitsDoItems: string[];
    limitsDontTitle: string;
    limitsDontItems: string[];
    finalHeading: string;
    finalSubheading: string;
  };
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
    viewLandingPage: 'Halaman Pengenalan',
    landing: {
      navHow: 'Cara Kerja',
      navSecurity: 'Keamanan',
      navLimits: 'Batasan',
      navStart: 'Mulai',
      kicker: 'Kotak masuk sementara · Didukung Mail.tm',
      headline: 'Alamat email sementara yang siap dalam hitungan detik.',
      subheadline:
        'Terima email tanpa mengekspos alamat utama Anda. Terhubung ke domain aktif Mail.tm dengan pembaruan realtime dan pembaca HTML terisolasi.',
      ctaPrimary: 'Buat Email Baru',
      ctaDemo: 'Lihat Demo Inbox',
      ctaOpenApp: 'Buka Aplikasi',
      ctaShort: 'Buat Email',
      scrollHint: 'Gulir untuk mengikuti alurnya',
      previewLabel: 'Pratinjau antarmuka KilatPos',
      storyKicker: 'Alur Penggunaan',
      storyHeading: 'Dari buat hingga bersih kembali, dalam empat langkah.',
      storySubheading:
        'Setiap bagian dirancang untuk menerima pesan dengan cepat lalu menutup sesi tanpa meninggalkan jejak lokal.',
      steps: [
        {
          index: '01',
          title: 'Buat alamat dari domain aktif',
          body: 'Pilih nama pengguna sendiri atau acak otomatis. KilatPos memuat daftar domain publik yang sedang aktif langsung dari Mail.tm tanpa formulir panjang.',
          detail: 'Kata sandi acak dibuat lokal di browser Anda.',
        },
        {
          index: '02',
          title: 'Terima pesan secara realtime',
          body: 'Begitu email tiba, jalur Mercure SSE mendorong pembaruan otomatis ke kotak masuk Anda. Jika koneksi sempat terputus, sinkronisasi berkala mengambil alih.',
          detail: 'Dilengkapi antrean permintaan yang mematuhi batas 8 QPS.',
        },
        {
          index: '03',
          title: 'Baca dengan lapisan isolasi',
          body: 'Isi HTML dimuat di dalam iframe sandbox ketat. Skrip dan formulir dihapus, gambar eksternal diblokir bawaan, dan setiap tautan diperiksa sebelum dibuka.',
          detail: 'Anda tetap bisa memilih memuat gambar saat memercayai pengirim.',
        },
        {
          index: '04',
          title: 'Unduh lalu tutup sesi',
          body: 'Simpan pesan dalam format .eml, unduh lampiran, atau salin sumber mentahnya. Setelah selesai, bersihkan sesi lokal atau hapus akun permanen di server Mail.tm.',
          detail: 'Kendali penuh atas apa yang tetap ada di browser Anda.',
        },
      ],
      sceneCreateShuffle: 'Acak contoh',
      sceneCreateDomain: 'Domain aktif Mail.tm',
      sceneCreateReady: 'Siap dipakai menerima pesan',
      sceneReceiveChannel: 'Jalur SSE Mercure aktif',
      sceneReceiveIncoming: 'Pesan baru diterima',
      sceneReceiveFallback: 'Cadangan: sinkronisasi berkala otomatis',
      sceneReceiveCountLabel: 'pesan di kotak masuk',
      sceneShieldHeading: 'Pemeriksaan isi sebelum ditampilkan',
      sceneShieldScript: 'Skrip & handler inline dihapus dari HTML',
      sceneShieldPixelBlocked: 'Piksel pelacak eksternal diblokir',
      sceneShieldPixelAllowed: 'Gambar eksternal ditampilkan atas izin Anda',
      sceneShieldLink: 'Tautan diekstrak ke dialog konfirmasi',
      sceneShieldToggle: 'Ubah pratinjau gambar eksternal',
      sceneCleanHeading: 'Akhiri sesi sesuai kebutuhan',
      sceneCleanLocal: 'Hapus token dari browser ini saja',
      sceneCleanPermanent: 'Hapus akun permanen di server Mail.tm',
      sceneCleanQuota: 'Ruang akun kembali kosong setelah dihapus',
      bentoKicker: 'Keamanan & Kinerja',
      bentoHeading: 'Dibangun agar tenang dan jujur pada cara kerjanya.',
      bentoSandboxTitle: 'Isolasi HTML ketat tanpa kompromi',
      bentoSandboxBody:
        'Setiap email dari pengirim tak dikenal diperlakukan sebagai konten tidak tepercaya sebelum tampil di layar Anda.',
      bentoSandboxItems: [
        'Iframe sandbox="" memblokir JavaScript dan pengiriman formulir',
        'Gambar jarak jauh nonaktif bawaan untuk meredam piksel pelacak',
        'Dialog peringatan menampilkan URL penuh sebelum membuka tab baru',
      ],
      bentoRateValue: '8 QPS',
      bentoRateTitle: 'Kepatuhan batas permintaan',
      bentoRateBody:
        'Pembatas antrean dan deduplikasi permintaan GET menjaga penggunaan tetap patuh pada batas API Mail.tm per alamat IP.',
      bentoSyncTitle: 'Dua jalur sinkronisasi',
      bentoSyncBody:
        'Mercure SSE mendorong pesan masuk secara langsung, sementara polling berkala dengan backoff aktif otomatis saat koneksi tidak stabil.',
      bentoReaderTitle: 'Tiga mode pembacaan & unduhan penuh',
      bentoReaderBody:
        'Beralih cepat antara tampilan HTML terisolasi, teks biasa, dan sumber mentah, serta unduh file .eml atau lampiran secara langsung.',
      limitsKicker: 'Transparansi',
      limitsHeading: 'Jelas tentang apa yang didukung dan batasannya.',
      limitsDoTitle: 'Didukung penuh',
      limitsDoItems: [
        'Membuat mailbox sementara dari domain aktif Mail.tm',
        'Menerima email dengan pembaruan realtime dan pencarian lokal',
        'Mengunduh lampiran, file .eml, dan melihat sumber asli',
        'Menghapus pesan, sesi lokal, atau akun permanen',
      ],
      limitsDontTitle: 'Bukan tujuan layanan',
      limitsDontItems: [
        'Tidak mendukung pengiriman email keluar (hanya terima)',
        'Bukan penyimpanan permanen atau arsip jangka panjang',
        'Jangan dipakai untuk perbankan atau pemulihan akun penting',
        'Tidak menjamin anonimitas mutlak atau penerimaan dari semua pengirim',
      ],
      finalHeading: 'Siap memakai kotak masuk sementara?',
      finalSubheading:
        'Buat alamat baru dari domain aktif Mail.tm sekarang, atau coba tampilan lengkapnya lebih dulu melalui simulasi lokal.',
    },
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
    viewLandingPage: 'Overview Page',
    landing: {
      navHow: 'How It Works',
      navSecurity: 'Security',
      navLimits: 'Limits',
      navStart: 'Start',
      kicker: 'Temporary inbox · Powered by Mail.tm',
      headline: 'A disposable email address ready in seconds.',
      subheadline:
        'Receive messages without exposing your primary inbox. Connected directly to active Mail.tm domains with realtime updates and an isolated HTML reader.',
      ctaPrimary: 'Create New Email',
      ctaDemo: 'Try Demo Inbox',
      ctaOpenApp: 'Open App',
      ctaShort: 'New Email',
      scrollHint: 'Scroll to follow the flow',
      previewLabel: 'KilatPos interface preview',
      storyKicker: 'How It Works',
      storyHeading: 'From creation to clean slate, in four steps.',
      storySubheading:
        'Every stage is built to receive mail quickly and close the session without leaving local clutter behind.',
      steps: [
        {
          index: '01',
          title: 'Generate from active domains',
          body: 'Pick your own username or randomize one instantly. KilatPos loads active public domains directly from Mail.tm with no lengthy sign-up.',
          detail: 'Strong random passwords are generated locally in your browser.',
        },
        {
          index: '02',
          title: 'Receive messages in realtime',
          body: 'As soon as a sender delivers mail, Mercure SSE pushes updates straight to your inbox. If the stream drops, periodic polling takes over.',
          detail: 'Backed by a request queue honoring the 8 QPS upstream limit.',
        },
        {
          index: '03',
          title: 'Read inside strict isolation',
          body: 'HTML bodies render inside a locked sandbox iframe. Scripts and forms are stripped, remote images stay blocked by default, and every link is reviewed before opening.',
          detail: 'You can always load remote images when you trust the sender.',
        },
        {
          index: '04',
          title: 'Download and wipe clean',
          body: 'Save messages as .eml files, download attachments, or copy raw source. When finished, clear the local browser session or delete the account on Mail.tm.',
          detail: 'Full control over what remains in your browser.',
        },
      ],
      sceneCreateShuffle: 'Shuffle sample',
      sceneCreateDomain: 'Active Mail.tm domain',
      sceneCreateReady: 'Ready to receive messages',
      sceneReceiveChannel: 'Mercure SSE stream active',
      sceneReceiveIncoming: 'New message received',
      sceneReceiveFallback: 'Fallback: automatic periodic sync',
      sceneReceiveCountLabel: 'messages in inbox',
      sceneShieldHeading: 'Content inspection before render',
      sceneShieldScript: 'Scripts & inline handlers stripped from HTML',
      sceneShieldPixelBlocked: 'Remote tracking pixel blocked',
      sceneShieldPixelAllowed: 'Remote images shown by your choice',
      sceneShieldLink: 'Links extracted to confirmation dialog',
      sceneShieldToggle: 'Toggle remote image preview',
      sceneCleanHeading: 'End the session your way',
      sceneCleanLocal: 'Remove session token from this browser only',
      sceneCleanPermanent: 'Delete account permanently on Mail.tm',
      sceneCleanQuota: 'Mailbox storage resets once removed',
      bentoKicker: 'Security & Reliability',
      bentoHeading: 'Built to be calm and honest about how it works.',
      bentoSandboxTitle: 'Strict HTML isolation by default',
      bentoSandboxBody:
        'Every email from an unfamiliar sender is treated as untrusted content before a single pixel renders.',
      bentoSandboxItems: [
        'sandbox="" iframe blocks JavaScript and form submissions',
        'Remote images start disabled to reduce tracking pixels',
        'Confirmation dialog reveals full URLs before opening a tab',
      ],
      bentoRateValue: '8 QPS',
      bentoRateTitle: 'Upstream rate-limit discipline',
      bentoRateBody:
        'Built-in request pacing and concurrent GET deduplication keep traffic within the Mail.tm per-IP limit.',
      bentoSyncTitle: 'Dual synchronization path',
      bentoSyncBody:
        'Mercure SSE delivers incoming messages live, while periodic polling with backoff activates automatically on disconnect.',
      bentoReaderTitle: 'Three reader modes & full downloads',
      bentoReaderBody:
        'Switch between isolated HTML, plain text, and raw source, and export .eml files or individual attachments directly.',
      limitsKicker: 'Transparency',
      limitsHeading: 'Clear about what is supported and what is not.',
      limitsDoTitle: 'Supported',
      limitsDoItems: [
        'Create temporary mailboxes from active Mail.tm domains',
        'Receive messages with realtime updates and local search',
        'Download attachments, .eml files, and inspect raw source',
        'Delete individual messages, local sessions, or accounts',
      ],
      limitsDontTitle: 'Out of scope',
      limitsDontItems: [
        'Receive-only inbox (sending outbound email is unsupported)',
        'Not a permanent mailbox or long-term archive',
        'Not for banking, recovery, or sensitive primary accounts',
        'No guarantee of absolute anonymity or universal delivery',
      ],
      finalHeading: 'Ready to spin up a temporary inbox?',
      finalSubheading:
        'Create a fresh address from active Mail.tm domains now, or explore the full workspace through the local demo.',
    },
  },
};

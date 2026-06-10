// ============================================================================
// Enterprise Information Governance — Simulated Dataset
// data.js — All data exported on window.AppData
// ============================================================================

window.AppData = {};

// ─────────────────────────────────────────────────────────────────────────────
// 1. DEPARTMENTS
// ─────────────────────────────────────────────────────────────────────────────
window.AppData.departments = [
  { id: 'IT',    name: 'Information Technology', head: 'Ahmet Yılmaz',   employeeCount: 45, riskLevel: 'Medium'   },
  { id: 'HR',    name: 'Human Resources',        head: 'Ayşe Demir',     employeeCount: 32, riskLevel: 'High'     },
  { id: 'FIN',   name: 'Finance',                head: 'Mehmet Kaya',    employeeCount: 28, riskLevel: 'High'     },
  { id: 'LEGAL', name: 'Legal',                  head: 'Fatma Çelik',    employeeCount: 15, riskLevel: 'Critical' },
  { id: 'MKT',   name: 'Marketing',              head: 'Can Öztürk',     employeeCount: 38, riskLevel: 'Low'      },
  { id: 'ENG',   name: 'Engineering',            head: 'Emre Arslan',    employeeCount: 52, riskLevel: 'Medium'   },
  { id: 'SALES', name: 'Sales',                  head: 'Zeynep Koç',     employeeCount: 41, riskLevel: 'Medium'   },
  { id: 'EXEC',  name: 'Executive',              head: 'Ali Şahin',      employeeCount: 8,  riskLevel: 'Critical' }
];

// ─────────────────────────────────────────────────────────────────────────────
// 2. EMPLOYEES  (24)
// ─────────────────────────────────────────────────────────────────────────────
window.AppData.employees = [
  // IT
  { id: 'E001', name: 'Ahmet Yılmaz',     email: 'ahmet.yilmaz@kurumsal.com.tr',     department: 'IT',    role: 'Manager',    accessLevel: 'Confidential', joinDate: '2018-03-15' },
  { id: 'E002', name: 'Burak Demirtaş',   email: 'burak.demirtas@kurumsal.com.tr',   department: 'IT',    role: 'IT_Admin',   accessLevel: 'Restricted',   joinDate: '2019-07-01' },
  { id: 'E003', name: 'Selin Aydın',      email: 'selin.aydin@kurumsal.com.tr',      department: 'IT',    role: 'Specialist', accessLevel: 'Confidential', joinDate: '2021-01-10' },
  // HR
  { id: 'E004', name: 'Ayşe Demir',       email: 'ayse.demir@kurumsal.com.tr',       department: 'HR',    role: 'Manager',    accessLevel: 'Restricted',   joinDate: '2016-09-20' },
  { id: 'E005', name: 'Elif Yıldırım',    email: 'elif.yildirim@kurumsal.com.tr',    department: 'HR',    role: 'Analyst',    accessLevel: 'Confidential', joinDate: '2020-04-05' },
  { id: 'E006', name: 'Gökhan Erdoğan',   email: 'gokhan.erdogan@kurumsal.com.tr',   department: 'HR',    role: 'Intern',     accessLevel: 'Internal',     joinDate: '2025-06-01' },
  // FIN
  { id: 'E007', name: 'Mehmet Kaya',      email: 'mehmet.kaya@kurumsal.com.tr',      department: 'FIN',   role: 'Manager',    accessLevel: 'Restricted',   joinDate: '2015-11-12' },
  { id: 'E008', name: 'Derya Aktaş',      email: 'derya.aktas@kurumsal.com.tr',      department: 'FIN',   role: 'Analyst',    accessLevel: 'Confidential', joinDate: '2019-03-18' },
  { id: 'E009', name: 'Oğuzhan Bal',      email: 'oguzhan.bal@kurumsal.com.tr',      department: 'FIN',   role: 'Specialist', accessLevel: 'Confidential', joinDate: '2022-08-22' },
  // LEGAL
  { id: 'E010', name: 'Fatma Çelik',      email: 'fatma.celik@kurumsal.com.tr',      department: 'LEGAL', role: 'Manager',    accessLevel: 'Restricted',   joinDate: '2014-05-03' },
  { id: 'E011', name: 'Kerem Özkan',      email: 'kerem.ozkan@kurumsal.com.tr',      department: 'LEGAL', role: 'Specialist', accessLevel: 'Restricted',   joinDate: '2020-11-15' },
  { id: 'E012', name: 'İpek Tuncer',      email: 'ipek.tuncer@kurumsal.com.tr',      department: 'LEGAL', role: 'Auditor',    accessLevel: 'Restricted',   joinDate: '2021-09-01' },
  // MKT
  { id: 'E013', name: 'Can Öztürk',       email: 'can.ozturk@kurumsal.com.tr',       department: 'MKT',   role: 'Manager',    accessLevel: 'Confidential', joinDate: '2017-02-28' },
  { id: 'E014', name: 'Merve Güneş',      email: 'merve.gunes@kurumsal.com.tr',      department: 'MKT',   role: 'Specialist', accessLevel: 'Internal',     joinDate: '2022-05-14' },
  { id: 'E015', name: 'Tolga Şen',        email: 'tolga.sen@kurumsal.com.tr',        department: 'MKT',   role: 'Intern',     accessLevel: 'Public',       joinDate: '2025-09-01' },
  // ENG
  { id: 'E016', name: 'Emre Arslan',      email: 'emre.arslan@kurumsal.com.tr',      department: 'ENG',   role: 'Manager',    accessLevel: 'Confidential', joinDate: '2016-06-10' },
  { id: 'E017', name: 'Deniz Polat',      email: 'deniz.polat@kurumsal.com.tr',      department: 'ENG',   role: 'Specialist', accessLevel: 'Confidential', joinDate: '2020-01-20' },
  { id: 'E018', name: 'Yasemin Korkmaz',  email: 'yasemin.korkmaz@kurumsal.com.tr',  department: 'ENG',   role: 'Analyst',    accessLevel: 'Internal',     joinDate: '2023-03-07' },
  // SALES
  { id: 'E019', name: 'Zeynep Koç',       email: 'zeynep.koc@kurumsal.com.tr',       department: 'SALES', role: 'Manager',    accessLevel: 'Confidential', joinDate: '2017-08-25' },
  { id: 'E020', name: 'Hakan Yavuz',      email: 'hakan.yavuz@kurumsal.com.tr',      department: 'SALES', role: 'Specialist', accessLevel: 'Internal',     joinDate: '2021-04-12' },
  { id: 'E021', name: 'Sibel Taş',        email: 'sibel.tas@kurumsal.com.tr',        department: 'SALES', role: 'Analyst',    accessLevel: 'Internal',     joinDate: '2022-10-30' },
  // EXEC
  { id: 'E022', name: 'Ali Şahin',        email: 'ali.sahin@kurumsal.com.tr',        department: 'EXEC',  role: 'Executive',  accessLevel: 'Restricted',   joinDate: '2012-01-15' },
  { id: 'E023', name: 'Neslihan Erdem',   email: 'neslihan.erdem@kurumsal.com.tr',   department: 'EXEC',  role: 'Executive',  accessLevel: 'Restricted',   joinDate: '2013-04-01' },
  { id: 'E024', name: 'Barış Çetin',      email: 'baris.cetin@kurumsal.com.tr',      department: 'EXEC',  role: 'Executive',  accessLevel: 'Restricted',   joinDate: '2014-07-20' }
];

// ─────────────────────────────────────────────────────────────────────────────
// 3. DOCUMENTS  (55)
// ─────────────────────────────────────────────────────────────────────────────
window.AppData.documents = [
  // ── HR ──
  { id: 'DOC001', name: 'Çalışan İş Sözleşmesi Şablonu',            type: 'PDF',          classification: 'Confidential', department: 'HR',    owner: 'E004', createdDate: '2025-01-10', lastAccessed: '2026-06-08', size: 245,  tags: ['sözleşme','HR','şablon'],           piiDetected: true,  description: 'Standart iş sözleşmesi şablonu — TCKN ve IBAN bilgileri içerir' },
  { id: 'DOC002', name: '2026 Q1 Bordro Özet Raporu',                type: 'Spreadsheet',  classification: 'Restricted',   department: 'HR',    owner: 'E005', createdDate: '2026-04-02', lastAccessed: '2026-06-05', size: 1820, tags: ['maaş','bordro','finansal'],          piiDetected: true,  description: 'Tüm çalışanların Q1 brüt/net maaş ve prim detayları' },
  { id: 'DOC003', name: 'İşe Alım Mülakat Değerlendirme Formu',     type: 'PDF',          classification: 'Internal',     department: 'HR',    owner: 'E005', createdDate: '2026-03-15', lastAccessed: '2026-05-20', size: 78,   tags: ['mülakat','işe alım','form'],        piiDetected: false, description: 'Mülakat puanlama ve adaylara ilişkin notlar formu' },
  { id: 'DOC004', name: 'Çalışan Disiplin Soruşturma Dosyası',      type: 'PDF',          classification: 'Restricted',   department: 'HR',    owner: 'E004', createdDate: '2026-02-28', lastAccessed: '2026-06-01', size: 512,  tags: ['disiplin','soruşturma','gizli'],     piiDetected: true,  description: 'Çalışan disiplin süreç belgeleri — TCKN ve kişisel bilgiler' },
  { id: 'DOC005', name: 'Yıllık İzin Takip Tablosu 2026',           type: 'Spreadsheet',  classification: 'Internal',     department: 'HR',    owner: 'E005', createdDate: '2026-01-05', lastAccessed: '2026-06-09', size: 340,  tags: ['izin','takip','HR'],                 piiDetected: false, description: 'Tüm departman çalışanlarının yıllık izin bakiyeleri' },
  { id: 'DOC006', name: 'KVKK Çalışan Açık Rıza Metni',            type: 'PDF',          classification: 'Confidential', department: 'HR',    owner: 'E004', createdDate: '2025-06-15', lastAccessed: '2026-04-10', size: 95,   tags: ['KVKK','rıza','kişisel veri'],        piiDetected: true,  description: 'KVKK kapsamında çalışanlardan alınan açık rıza beyanı' },

  // ── FIN ──
  { id: 'DOC007', name: '2026 Yıllık Bütçe Planı',                  type: 'Spreadsheet',  classification: 'Restricted',   department: 'FIN',   owner: 'E007', createdDate: '2025-12-01', lastAccessed: '2026-06-07', size: 2450, tags: ['bütçe','finansal','plan'],           piiDetected: false, description: 'Şirket geneli departman bazlı yıllık bütçe projeksiyonları' },
  { id: 'DOC008', name: 'Aylık Nakit Akış Raporu — Mayıs 2026',     type: 'Spreadsheet',  classification: 'Confidential', department: 'FIN',   owner: 'E008', createdDate: '2026-06-01', lastAccessed: '2026-06-09', size: 890,  tags: ['nakit akış','aylık','rapor'],        piiDetected: false, description: 'Mayıs ayına ait nakit giriş-çıkış detayları' },
  { id: 'DOC009', name: 'Denetim Raporu 2025 — Bağımsız Denetçi',   type: 'PDF',          classification: 'Confidential', department: 'FIN',   owner: 'E007', createdDate: '2026-03-20', lastAccessed: '2026-05-15', size: 3100, tags: ['denetim','bağımsız','yıllık'],       piiDetected: false, description: 'PwC tarafından hazırlanan 2025 yılı bağımsız denetim raporu' },
  { id: 'DOC010', name: 'Tedarikçi Fatura Takip Sistemi',           type: 'Spreadsheet',  classification: 'Internal',     department: 'FIN',   owner: 'E009', createdDate: '2026-02-10', lastAccessed: '2026-06-08', size: 1250, tags: ['fatura','tedarikçi','takip'],        piiDetected: false, description: 'Aylık tedarikçi bazlı fatura onay ve ödeme durumu' },
  { id: 'DOC011', name: 'Kredi Kartı Harcama Politikası',           type: 'PDF',          classification: 'Internal',     department: 'FIN',   owner: 'E007', createdDate: '2025-08-20', lastAccessed: '2026-01-15', size: 125,  tags: ['kredi kartı','politika','harcama'],  piiDetected: false, description: 'Kurumsal kredi kartı kullanım kuralları ve limitleri' },
  { id: 'DOC012', name: 'Müşteri IBAN Listesi — Gizli',             type: 'Spreadsheet',  classification: 'Restricted',   department: 'FIN',   owner: 'E008', createdDate: '2026-01-20', lastAccessed: '2026-06-04', size: 420,  tags: ['IBAN','müşteri','gizli'],            piiDetected: true,  description: 'Tüm kurumsal müşterilere ait IBAN ve banka hesap bilgileri' },

  // ── LEGAL ──
  { id: 'DOC013', name: 'Gizlilik Sözleşmesi (NDA) — TechPartner',  type: 'PDF',          classification: 'Restricted',   department: 'LEGAL', owner: 'E010', createdDate: '2025-11-05', lastAccessed: '2026-05-28', size: 310,  tags: ['NDA','sözleşme','gizlilik'],         piiDetected: false, description: 'TechPartner A.Ş. ile imzalanan karşılıklı gizlilik sözleşmesi' },
  { id: 'DOC014', name: 'KVKK Uyum Denetim Raporu 2025',            type: 'PDF',          classification: 'Confidential', department: 'LEGAL', owner: 'E010', createdDate: '2026-01-30', lastAccessed: '2026-06-02', size: 1750, tags: ['KVKK','uyum','denetim'],             piiDetected: false, description: 'KVKK 6698 kapsamında yapılan iç denetim bulguları ve aksiyon planı' },
  { id: 'DOC015', name: 'Veri İşleme Envanteri (VERBİS)',           type: 'Spreadsheet',  classification: 'Restricted',   department: 'LEGAL', owner: 'E011', createdDate: '2025-09-10', lastAccessed: '2026-05-30', size: 2800, tags: ['VERBİS','envanter','KVKK'],          piiDetected: true,  description: 'VERBİS kaydı için hazırlanan veri işleme envanter belgesi' },
  { id: 'DOC016', name: 'Veri İhlali Müdahale Planı',               type: 'PDF',          classification: 'Confidential', department: 'LEGAL', owner: 'E010', createdDate: '2025-07-22', lastAccessed: '2026-04-18', size: 420,  tags: ['ihlal','müdahale','plan'],           piiDetected: false, description: 'Kişisel veri ihlali durumunda izlenecek adımlar ve sorumluluklar' },
  { id: 'DOC017', name: 'Üçüncü Taraf Veri Aktarım Sözleşmesi',    type: 'PDF',          classification: 'Restricted',   department: 'LEGAL', owner: 'E011', createdDate: '2026-03-05', lastAccessed: '2026-06-06', size: 275,  tags: ['veri aktarım','sözleşme','üçüncü taraf'], piiDetected: false, description: 'Yurt dışı veri aktarımına ilişkin standart sözleşme maddeleri' },
  { id: 'DOC018', name: 'Aydınlatma Metni — Web Sitesi',            type: 'PDF',          classification: 'Public',       department: 'LEGAL', owner: 'E010', createdDate: '2025-05-10', lastAccessed: '2026-02-14', size: 65,   tags: ['aydınlatma','KVKK','web'],           piiDetected: false, description: 'Web sitesi ziyaretçileri için KVKK Madde 10 aydınlatma metni' },

  // ── MKT ──
  { id: 'DOC019', name: '2026 Dijital Pazarlama Stratejisi',        type: 'Presentation', classification: 'Internal',     department: 'MKT',   owner: 'E013', createdDate: '2026-01-15', lastAccessed: '2026-06-03', size: 5400, tags: ['pazarlama','strateji','dijital'],     piiDetected: false, description: 'Yıllık dijital kanal stratejisi ve KPI hedefleri' },
  { id: 'DOC020', name: 'Basın Bülteni — Yeni Ürün Lansmanı',       type: 'PDF',          classification: 'Public',       department: 'MKT',   owner: 'E014', createdDate: '2026-05-20', lastAccessed: '2026-06-08', size: 180,  tags: ['basın','duyuru','lansman'],          piiDetected: false, description: 'Q3 ürün lansmanı için hazırlanan basın bülteni taslağı' },
  { id: 'DOC021', name: 'Sosyal Medya Analitik Raporu — Mayıs',     type: 'Spreadsheet',  classification: 'Internal',     department: 'MKT',   owner: 'E014', createdDate: '2026-06-02', lastAccessed: '2026-06-09', size: 720,  tags: ['sosyal medya','analitik','aylık'],   piiDetected: false, description: 'Instagram, LinkedIn, X platformları aylık performans metrikleri' },
  { id: 'DOC022', name: 'Müşteri Segmentasyon Çalışması',           type: 'Presentation', classification: 'Confidential', department: 'MKT',   owner: 'E013', createdDate: '2026-04-10', lastAccessed: '2026-05-25', size: 3200, tags: ['müşteri','segmentasyon','analiz'],   piiDetected: true,  description: 'Müşteri demografik ve davranış verilerine dayalı segment analizi' },
  { id: 'DOC023', name: 'Kurumsal Blog Yazısı — Sürdürülebilirlik', type: 'PDF',          classification: 'Public',       department: 'MKT',   owner: 'E014', createdDate: '2026-05-28', lastAccessed: '2026-06-07', size: 45,   tags: ['blog','sürdürülebilirlik','tanıtım'],piiDetected: false, description: 'Kurumsal sosyal sorumluluk temalı blog içeriği' },

  // ── ENG ──
  { id: 'DOC024', name: 'Sistem Mimarisi Dökümanı v3.2',            type: 'PDF',          classification: 'Confidential', department: 'ENG',   owner: 'E016', createdDate: '2026-02-15', lastAccessed: '2026-06-09', size: 4200, tags: ['mimari','sistem','teknik'],          piiDetected: false, description: 'Mikro servis mimarisi, API gateway ve veritabanı topolojisi' },
  { id: 'DOC025', name: 'API Entegrasyon Kılavuzu',                 type: 'PDF',          classification: 'Internal',     department: 'ENG',   owner: 'E017', createdDate: '2026-03-01', lastAccessed: '2026-06-05', size: 890,  tags: ['API','entegrasyon','kılavuz'],       piiDetected: false, description: 'Üçüncü taraf API entegrasyon standartları ve örnekleri' },
  { id: 'DOC026', name: 'Kaynak Kod Güvenlik Tarama Raporu',        type: 'PDF',          classification: 'Confidential', department: 'ENG',   owner: 'E016', createdDate: '2026-05-10', lastAccessed: '2026-06-08', size: 1560, tags: ['güvenlik','kod tarama','SAST'],      piiDetected: false, description: 'SonarQube ve Checkmarx SAST tarama sonuçları ve bulguları' },
  { id: 'DOC027', name: 'Veritabanı Şema Dökümanı — PostgreSQL',    type: 'PDF',          classification: 'Confidential', department: 'ENG',   owner: 'E017', createdDate: '2026-01-20', lastAccessed: '2026-05-30', size: 670,  tags: ['veritabanı','şema','PostgreSQL'],    piiDetected: false, description: 'Üretim veritabanı tablo yapıları, ilişkiler ve indeks stratejileri' },
  { id: 'DOC028', name: 'Sprint Retrospektif Notları — Sprint 24',  type: 'PDF',          classification: 'Internal',     department: 'ENG',   owner: 'E018', createdDate: '2026-06-06', lastAccessed: '2026-06-09', size: 35,   tags: ['sprint','retrospektif','agile'],     piiDetected: false, description: 'Sprint 24 dönemi iyi giden/geliştirilecek konular notları' },
  { id: 'DOC029', name: 'Üretim Ortamı Erişim Şifreleri',           type: 'Spreadsheet',  classification: 'Restricted',   department: 'ENG',   owner: 'E016', createdDate: '2025-10-10', lastAccessed: '2026-06-09', size: 28,   tags: ['şifre','erişim','üretim','password'],piiDetected: true,  description: 'Üretim sunucu ve veritabanı root/admin şifreleri — SON DERECE GİZLİ' },

  // ── SALES ──
  { id: 'DOC030', name: 'Müşteri İletişim ve CRM Verileri',         type: 'Spreadsheet',  classification: 'Confidential', department: 'SALES', owner: 'E019', createdDate: '2026-01-05', lastAccessed: '2026-06-09', size: 3800, tags: ['müşteri','CRM','iletişim'],          piiDetected: true,  description: 'Aktif müşteri iletişim bilgileri, satış geçmişi ve notlar' },
  { id: 'DOC031', name: 'Q2 Satış Performans Raporu',               type: 'Presentation', classification: 'Internal',     department: 'SALES', owner: 'E019', createdDate: '2026-06-05', lastAccessed: '2026-06-09', size: 2100, tags: ['satış','performans','Q2'],           piiDetected: false, description: 'İkinci çeyrek satış hedef gerçekleşme ve pipeline analizi' },
  { id: 'DOC032', name: 'Fiyatlandırma Matrisi 2026',               type: 'Spreadsheet',  classification: 'Restricted',   department: 'SALES', owner: 'E019', createdDate: '2025-12-15', lastAccessed: '2026-06-07', size: 450,  tags: ['fiyat','matris','gizli'],            piiDetected: false, description: 'Ürün ve hizmet bazlı fiyat listeleri, indirim oranları — trade secret' },
  { id: 'DOC033', name: 'Distribütör Sözleşme Taslağı',             type: 'PDF',          classification: 'Confidential', department: 'SALES', owner: 'E020', createdDate: '2026-04-20', lastAccessed: '2026-05-18', size: 290,  tags: ['sözleşme','distribütör','taslak'],   piiDetected: false, description: 'Yeni distribütör kanalı için hazırlanan çerçeve sözleşme' },
  { id: 'DOC034', name: 'Potansiyel Müşteri Listesi — İstanbul',    type: 'Spreadsheet',  classification: 'Confidential', department: 'SALES', owner: 'E021', createdDate: '2026-05-15', lastAccessed: '2026-06-08', size: 680,  tags: ['müşteri','potansiyel','İstanbul'],   piiDetected: true,  description: 'İstanbul bölgesi potansiyel kurumsal müşteri iletişim bilgileri' },

  // ── IT ──
  { id: 'DOC035', name: 'Güvenlik Duvarı Konfigürasyon Belgesi',    type: 'PDF',          classification: 'Restricted',   department: 'IT',    owner: 'E002', createdDate: '2025-11-20', lastAccessed: '2026-06-09', size: 185,  tags: ['firewall','güvenlik','konfigürasyon'], piiDetected: false, description: 'Palo Alto firewall kural seti ve ağ segmentasyon politikaları' },
  { id: 'DOC036', name: 'Active Directory Kullanıcı Raporu',        type: 'Spreadsheet',  classification: 'Confidential', department: 'IT',    owner: 'E002', createdDate: '2026-06-01', lastAccessed: '2026-06-09', size: 1100, tags: ['AD','kullanıcı','erişim'],           piiDetected: true,  description: 'Tüm AD kullanıcı hesapları, son giriş tarihleri ve grup üyelikleri' },
  { id: 'DOC037', name: 'BT Varlık Envanteri',                      type: 'Spreadsheet',  classification: 'Internal',     department: 'IT',    owner: 'E003', createdDate: '2026-02-01', lastAccessed: '2026-06-07', size: 2300, tags: ['envanter','varlık','BT'],            piiDetected: false, description: 'Şirket geneli donanım ve yazılım varlık envanteri' },
  { id: 'DOC038', name: 'Yedekleme ve Felaket Kurtarma Planı',      type: 'PDF',          classification: 'Confidential', department: 'IT',    owner: 'E001', createdDate: '2025-08-15', lastAccessed: '2026-03-20', size: 520,  tags: ['yedekleme','DR','felaket kurtarma'], piiDetected: false, description: 'RPO/RTO hedefleri, yedekleme takvimi ve kurtarma prosedürleri' },
  { id: 'DOC039', name: 'VPN Erişim Politikası',                    type: 'PDF',          classification: 'Internal',     department: 'IT',    owner: 'E002', createdDate: '2025-10-05', lastAccessed: '2026-05-12', size: 88,   tags: ['VPN','erişim','politika'],           piiDetected: false, description: 'Uzaktan çalışma VPN bağlantı kuralları ve güvenlik gereksinimleri' },

  // ── EXEC ──
  { id: 'DOC040', name: 'Yönetim Kurulu Toplantı Tutanakları — Mayıs 2026', type: 'PDF',  classification: 'Restricted',   department: 'EXEC',  owner: 'E022', createdDate: '2026-05-30', lastAccessed: '2026-06-08', size: 410,  tags: ['yönetim kurulu','toplantı','tutanak'], piiDetected: false, description: 'Mayıs ayı YK toplantı kararları — stratejik yatırım ve birleşme görüşmeleri' },
  { id: 'DOC041', name: '5 Yıllık Stratejik Plan 2026-2030',        type: 'Presentation', classification: 'Restricted',   department: 'EXEC',  owner: 'E022', createdDate: '2026-01-10', lastAccessed: '2026-06-05', size: 6800, tags: ['strateji','plan','uzun vadeli'],     piiDetected: false, description: 'Şirket vizyonu, büyüme hedefleri ve yatırım yol haritası' },
  { id: 'DOC042', name: 'CEO Haftalık Brifing Notu',                type: 'Email',        classification: 'Restricted',   department: 'EXEC',  owner: 'E022', createdDate: '2026-06-07', lastAccessed: '2026-06-09', size: 32,   tags: ['brifing','CEO','haftalık'],          piiDetected: false, description: 'Genel Müdüre sunulan haftalık operasyonel özet ve riskler' },
  { id: 'DOC043', name: 'Birleşme & Satın Alma Ön Değerlendirme',   type: 'PDF',          classification: 'Restricted',   department: 'EXEC',  owner: 'E023', createdDate: '2026-04-18', lastAccessed: '2026-06-02', size: 1900, tags: ['M&A','birleşme','gizli','sır'],      piiDetected: false, description: 'Potansiyel satın alma hedefi şirket değerleme ve due diligence notları' },

  // ── Cross-department / additional ──
  { id: 'DOC044', name: 'Şirket İçi Mesajlaşma — Proje Alpha Kanalı', type: 'Chat',       classification: 'Internal',     department: 'ENG',   owner: 'E017', createdDate: '2026-06-09', lastAccessed: '2026-06-09', size: 15,   tags: ['mesajlaşma','proje','internal'],     piiDetected: false, description: 'Proje Alpha ekip sohbet geçmişi — teknik tartışmalar' },
  { id: 'DOC045', name: 'Ürün Tanıtım Videosu — 4K',               type: 'Video',        classification: 'Public',       department: 'MKT',   owner: 'E014', createdDate: '2026-05-10', lastAccessed: '2026-06-06', size: 245000, tags: ['video','tanıtım','ürün'],          piiDetected: false, description: 'Yeni ürün serisi için hazırlanan tanıtım videosu' },
  { id: 'DOC046', name: 'Ofis Güvenlik Kamerası Görüntüleri',       type: 'Video',        classification: 'Restricted',   department: 'IT',    owner: 'E002', createdDate: '2026-06-08', lastAccessed: '2026-06-09', size: 890000, tags: ['güvenlik','kamera','video'],        piiDetected: true,  description: 'Ana giriş ve sunucu odası güvenlik kamerası kayıtları' },
  { id: 'DOC047', name: 'Çalışan Kimlik Kartı Fotoğrafları',        type: 'Image',        classification: 'Restricted',   department: 'HR',    owner: 'E004', createdDate: '2026-01-15', lastAccessed: '2026-06-01', size: 34000, tags: ['kimlik','fotoğraf','HR'],           piiDetected: true,  description: 'Çalışan kimlik kartı için çekilmiş vesikalık fotoğraflar' },
  { id: 'DOC048', name: 'İç Denetim Raporu — IT Erişim Kontrolleri', type: 'PDF',         classification: 'Confidential', department: 'IT',    owner: 'E012', createdDate: '2026-05-20', lastAccessed: '2026-06-07', size: 950,  tags: ['denetim','IT','erişim kontrolü'],    piiDetected: false, description: 'IT sistemleri erişim yetki denetimi bulguları ve önerileri' },
  { id: 'DOC049', name: 'GDPR Veri Koruma Etki Değerlendirmesi',    type: 'PDF',          classification: 'Confidential', department: 'LEGAL', owner: 'E011', createdDate: '2026-04-05', lastAccessed: '2026-06-03', size: 1280, tags: ['GDPR','DPIA','etki değerlendirme'],  piiDetected: false, description: 'Yeni CRM sistemi için GDPR Madde 35 kapsamında DPIA raporu' },
  { id: 'DOC050', name: 'Tedarikçi Risk Değerlendirme Anketi',      type: 'Spreadsheet',  classification: 'Internal',     department: 'FIN',   owner: 'E009', createdDate: '2026-03-25', lastAccessed: '2026-05-20', size: 340,  tags: ['tedarikçi','risk','anket'],          piiDetected: false, description: 'Kritik tedarikçiler için bilgi güvenliği risk değerlendirme soruları' },
  { id: 'DOC051', name: 'Satış Ekibi Eğitim Sunumu — KVKK',        type: 'Presentation', classification: 'Internal',     department: 'SALES', owner: 'E019', createdDate: '2026-05-05', lastAccessed: '2026-06-04', size: 1800, tags: ['eğitim','KVKK','satış'],            piiDetected: false, description: 'Satış ekibine yönelik KVKK farkındalık eğitim materyali' },
  { id: 'DOC052', name: 'Penetrasyon Testi Raporu — 2026 Q1',       type: 'PDF',          classification: 'Restricted',   department: 'IT',    owner: 'E002', createdDate: '2026-04-15', lastAccessed: '2026-06-06', size: 2200, tags: ['pentest','güvenlik','rapor'],        piiDetected: false, description: 'Dış firma tarafından gerçekleştirilen sızma testi bulguları' },
  { id: 'DOC053', name: 'Çalışan Memnuniyet Anketi Sonuçları',      type: 'Spreadsheet',  classification: 'Confidential', department: 'HR',    owner: 'E005', createdDate: '2026-05-25', lastAccessed: '2026-06-08', size: 560,  tags: ['anket','memnuniyet','HR'],           piiDetected: false, description: '2026 çalışan memnuniyet anketi departman bazlı sonuçları' },
  { id: 'DOC054', name: 'Patent Başvuru Taslağı — IoT Sensör',      type: 'PDF',          classification: 'Restricted',   department: 'ENG',   owner: 'E016', createdDate: '2026-03-12', lastAccessed: '2026-05-28', size: 1450, tags: ['patent','IoT','trade secret','sır'], piiDetected: false, description: 'Yeni IoT sensör teknolojisi patent başvurusu — ticari sır' },
  { id: 'DOC055', name: 'Yönetici Harcama Raporu — CEO',            type: 'Spreadsheet',  classification: 'Restricted',   department: 'EXEC',  owner: 'E023', createdDate: '2026-06-03', lastAccessed: '2026-06-08', size: 210,  tags: ['harcama','CEO','gizli','kredi kartı'], piiDetected: true, description: 'CEO kurumsal kredi kartı harcama detayları — kişisel bilgiler içerir' }
];

// ─────────────────────────────────────────────────────────────────────────────
// 4. DLP POLICIES  (18)
// ─────────────────────────────────────────────────────────────────────────────
window.AppData.dlpPolicies = [
  { id: 'DLP001', name: 'USB Depolama Engeli',                    description: 'Yetkisiz USB cihazlarına veri kopyalanmasını engeller',                      type: 'Endpoint', trigger: 'USB cihaz bağlantısı algılandığında',                  conditions: ['Sınıflandırma: Confidential veya üzeri','Onaysız USB cihazı'],                       action: 'Block',      scope: 'All',   enabled: true,  violations30d: 12, falsePositiveRate: 0.05 },
  { id: 'DLP002', name: 'E-posta Ek Dosya Tarama',                description: 'Giden e-posta eklerinde hassas veri taraması yapar',                        type: 'Network',  trigger: 'SMTP giden trafiğinde ek dosya algılandığında',          conditions: ['PII içeriği tespit edilirse','Kısıtlı sınıflandırma etiketi'],                       action: 'Encrypt',    scope: 'All',   enabled: true,  violations30d: 28, falsePositiveRate: 0.12 },
  { id: 'DLP003', name: 'Bulut Yükleme İzleme',                   description: 'Onaysız bulut depolama hizmetlerine yüklemeyi izler',                       type: 'Cloud',    trigger: 'Dropbox, Google Drive, OneDrive dışı bulut yüklemesi',   conditions: ['Şirket ağından erişim','Dosya boyutu > 5MB'],                                        action: 'Block',      scope: 'All',   enabled: true,  violations30d: 8,  falsePositiveRate: 0.03 },
  { id: 'DLP004', name: 'TCKN/Kimlik Numarası Tespiti',           description: 'Belgelerde T.C. Kimlik Numarası kalıplarını tespit eder',                   type: 'Endpoint', trigger: 'Dosya oluşturma/düzenleme sırasında',                    conditions: ['11 haneli TCKN kalıbı','Doğrulama algoritması eşleşmesi'],                           action: 'Alert',      scope: 'All',   enabled: true,  violations30d: 45, falsePositiveRate: 0.18 },
  { id: 'DLP005', name: 'Sınıflandırma Tabanlı Erişim Kontrolü',  description: 'Belge sınıflandırmasına göre erişim kısıtlaması uygular',                   type: 'Endpoint', trigger: 'Dosya açma/indirme talebi',                              conditions: ['Kullanıcı erişim seviyesi < Belge sınıflandırması'],                                 action: 'Block',      scope: 'All',   enabled: true,  violations30d: 18, falsePositiveRate: 0.08 },
  { id: 'DLP006', name: 'Yazdırma Kontrolü — Kısıtlı Belgeler',   description: 'Kısıtlı sınıflı belgelerin yazdırılmasını engeller',                        type: 'Endpoint', trigger: 'Yazdırma komutu gönderildiğinde',                        conditions: ['Belge sınıflandırması: Restricted','Onaysız yazıcı'],                                action: 'Block',      scope: 'All',   enabled: true,  violations30d: 5,  falsePositiveRate: 0.02 },
  { id: 'DLP007', name: 'Ekran Görüntüsü Engeli',                 description: 'Hassas uygulama ekranlarının görüntülenmesini engeller',                    type: 'Endpoint', trigger: 'PrintScreen veya Snipping Tool algılandığında',           conditions: ['Aktif pencere: ERP, CRM veya HR sistemi','Kısıtlı içerik görüntüleniyor'],           action: 'Block',      scope: 'All',   enabled: true,  violations30d: 14, falsePositiveRate: 0.15 },
  { id: 'DLP008', name: 'Toplu İndirme Uyarısı',                  description: 'Kısa sürede çok sayıda dosya indirilmesini izler',                         type: 'Network',  trigger: '15 dakikada 50+ dosya indirme',                          conditions: ['Aynı kullanıcı oturumu','Mesai saatleri dışı aktivite tercihen'],                    action: 'Alert',      scope: 'All',   enabled: true,  violations30d: 3,  falsePositiveRate: 0.20 },
  { id: 'DLP009', name: 'Kredi Kartı Bilgisi Tespiti',            description: 'İletişim ve belgelerde kredi kartı numarası kalıbı arar',                   type: 'Network',  trigger: 'E-posta veya dosya transferinde',                        conditions: ['16 haneli kart numarası kalıbı','Luhn algoritması doğrulaması'],                     action: 'Quarantine', scope: 'All',   enabled: true,  violations30d: 7,  falsePositiveRate: 0.10 },
  { id: 'DLP010', name: 'IBAN Tespiti ve Maskeleme',               description: 'IBAN numaralarını tespit eder ve dış iletişimde maskeler',                  type: 'Network',  trigger: 'Giden iletişimde IBAN kalıbı algılandığında',            conditions: ['TR ile başlayan 26 karakter IBAN','Dış alıcıya gönderim'],                           action: 'Encrypt',    scope: 'FIN',   enabled: true,  violations30d: 16, falsePositiveRate: 0.07 },
  { id: 'DLP011', name: 'Sözleşme Dosyası Dış Paylaşım Kontrolü', description: 'Sözleşme etiketli dosyaların dış paylaşımını kontrol eder',                 type: 'Cloud',    trigger: 'Dış bağlantı/paylaşım oluşturulduğunda',                 conditions: ['Dosya etiketi: sözleşme, NDA, contract','Alıcı: dış domain'],                       action: 'Alert',      scope: 'LEGAL', enabled: true,  violations30d: 4,  falsePositiveRate: 0.05 },
  { id: 'DLP012', name: 'Şifre / Kimlik Bilgisi Sızıntı Tespiti', description: 'Düz metin şifre ve API anahtarı paylaşımını algılar',                       type: 'Cloud',    trigger: 'Git commit, chat veya e-posta gönderiminde',             conditions: ['password=, secret=, api_key= kalıpları','Base64 kodlu credential'],                  action: 'Block',      scope: 'ENG',   enabled: true,  violations30d: 9,  falsePositiveRate: 0.22 },
  { id: 'DLP013', name: 'Bordro Verisi Erişim Kısıtlaması',       description: 'Bordro dosyalarına yalnızca yetkili HR personeli erişebilir',               type: 'Endpoint', trigger: 'Bordro klasörüne erişim talebi',                         conditions: ['Kullanıcı departmanı ≠ HR','Rol: Manager veya üzeri değilse'],                       action: 'Block',      scope: 'HR',    enabled: true,  violations30d: 6,  falsePositiveRate: 0.04 },
  { id: 'DLP014', name: 'Mesai Dışı Veri Transferi İzleme',       description: 'Mesai saatleri dışında gerçekleşen veri transferlerini loglar',              type: 'Network',  trigger: '19:00-07:00 arası veri transferi',                       conditions: ['Transfer boyutu > 10MB','Hedef: dış ağ'],                                           action: 'Log',        scope: 'All',   enabled: true,  violations30d: 22, falsePositiveRate: 0.30 },
  { id: 'DLP015', name: 'Fotoğraf/Tarama ile Veri Çıkarma Tespiti',description: 'Ekran fotoğrafı veya belge taraması ile veri sızdırmayı algılar',          type: 'Endpoint', trigger: 'Kamera veya tarayıcı aktivitesi algılandığında',          conditions: ['Hassas belge açık durumda','Aynı anda kamera/tarayıcı kullanımı'],                   action: 'Alert',      scope: 'All',   enabled: false, violations30d: 1,  falsePositiveRate: 0.45 },
  { id: 'DLP016', name: 'Kişisel E-posta Yönlendirme Engeli',     description: 'Kurumsal e-postaların kişisel hesaplara yönlendirilmesini engeller',        type: 'Network',  trigger: 'E-posta yönlendirme kuralı oluşturulduğunda',            conditions: ['Hedef: gmail, hotmail, yahoo vb.','Otomatik yönlendirme kuralı'],                    action: 'Block',      scope: 'All',   enabled: true,  violations30d: 11, falsePositiveRate: 0.06 },
  { id: 'DLP017', name: 'Büyük Dosya Transfer Politikası',        description: '100MB üzeri dosya transferlerinde onay mekanizması gerektirir',             type: 'Network',  trigger: 'Dosya boyutu > 100MB transfer başlatıldığında',           conditions: ['Herhangi bir kanal (e-posta, bulut, FTP)','Onay alınmamış transfer'],                action: 'Quarantine', scope: 'All',   enabled: true,  violations30d: 4,  falsePositiveRate: 0.08 },
  { id: 'DLP018', name: 'KVKK Eğitim Uyarısı',                   description: 'KVKK ihlali yapan kullanıcılara zorunlu eğitim atar',                       type: 'Endpoint', trigger: 'Herhangi bir KVKK ilişkili DLP ihlali sonrası',          conditions: ['PII tespiti + dış paylaşım girişimi','İlk veya tekrarlayan ihlal'],                  action: 'Educate',    scope: 'All',   enabled: true,  violations30d: 19, falsePositiveRate: 0.01 }
];

// ─────────────────────────────────────────────────────────────────────────────
// 5. RISK REGISTER  (32)
// ─────────────────────────────────────────────────────────────────────────────
window.AppData.riskRegister = [
  { id: 'RSK001', title: 'Yetkisiz Kişisel Veri Erişimi',                   description: 'Çalışanların yetki seviyelerinin üzerinde kişisel verilere erişmesi',                        category: 'Data_Exposure',   strideThreat: 'Information_Disclosure', likelihood: 4, impact: 5, inherentScore: 20, controls: 'RBAC, erişim logları, periyodik yetki gözden geçirme',       residualLikelihood: 2, residualImpact: 4, residualScore: 8,  department: 'HR',    status: 'Mitigated' },
  { id: 'RSK002', title: 'USB ile Veri Sızdırma',                           description: 'Hassas verilerin USB bellek aracılığıyla şirket dışına çıkarılması',                        category: 'Data_Leakage',    strideThreat: 'Information_Disclosure', likelihood: 3, impact: 4, inherentScore: 12, controls: 'DLP endpoint ajanı, USB kısıtlama politikası',               residualLikelihood: 1, residualImpact: 4, residualScore: 4,  department: 'IT',    status: 'Mitigated' },
  { id: 'RSK003', title: 'KVKK Madde 12 Uyumsuzluk',                       description: 'Veri güvenliği tedbirlerinin KVKK Madde 12 gereksinimlerini karşılamaması',                   category: 'Compliance',      strideThreat: 'Tampering',              likelihood: 3, impact: 5, inherentScore: 15, controls: 'Şifreleme, erişim kontrolü, güvenlik denetimleri',           residualLikelihood: 2, residualImpact: 4, residualScore: 8,  department: 'LEGAL', status: 'Open'      },
  { id: 'RSK004', title: 'Eski ve Kullanılmayan Veri Birikimi (ROT)',       description: 'Gereksiz, eski ve önemsiz verilerin temizlenmeden birikmesi',                               category: 'ROT_Data',        strideThreat: 'Information_Disclosure', likelihood: 5, impact: 2, inherentScore: 10, controls: 'Veri saklama politikası, periyodik temizlik',                residualLikelihood: 3, residualImpact: 2, residualScore: 6,  department: 'IT',    status: 'Open'      },
  { id: 'RSK005', title: 'Sınıflandırılmamış Karanlık Veri',                description: 'Sınıflandırılmamış ve sahipsiz verilerin risk oluşturması',                                 category: 'Dark_Data',       strideThreat: 'Information_Disclosure', likelihood: 4, impact: 3, inherentScore: 12, controls: 'Otomatik sınıflandırma tarama, veri keşif araçları',        residualLikelihood: 3, residualImpact: 2, residualScore: 6,  department: 'IT',    status: 'Open'      },
  { id: 'RSK006', title: 'Fidye Yazılımı Saldırısı',                        description: 'Fidye yazılımı ile kritik iş verilerinin şifrelenmesi ve erişilemez hale gelmesi',           category: 'Data_Loss',       strideThreat: 'Denial_of_Service',      likelihood: 3, impact: 5, inherentScore: 15, controls: 'EDR, yedekleme, ağ segmentasyonu, kullanıcı eğitimi',       residualLikelihood: 2, residualImpact: 4, residualScore: 8,  department: 'IT',    status: 'Mitigated' },
  { id: 'RSK007', title: 'E-posta ile Kişisel Veri Sızıntısı',             description: 'Yanlış alıcıya hassas bilgi içeren e-posta gönderilmesi',                                   category: 'Data_Leakage',    strideThreat: 'Information_Disclosure', likelihood: 4, impact: 4, inherentScore: 16, controls: 'DLP e-posta tarama, gönderim onayı, şifreleme',             residualLikelihood: 2, residualImpact: 3, residualScore: 6,  department: 'HR',    status: 'Mitigated' },
  { id: 'RSK008', title: 'Bulut Hizmeti Veri İhlali',                       description: 'Bulut sağlayıcısındaki güvenlik açığından kaynaklanan veri ihlali',                          category: 'Data_Exposure',   strideThreat: 'Tampering',              likelihood: 2, impact: 5, inherentScore: 10, controls: 'CASB, şifreleme, SLA gözden geçirme',                       residualLikelihood: 1, residualImpact: 5, residualScore: 5,  department: 'IT',    status: 'Mitigated' },
  { id: 'RSK009', title: 'İçeriden Tehdit — Memnuniyetsiz Çalışan',         description: 'Memnuniyetsiz çalışanın kasıtlı olarak veri sızdırması veya sabotaj yapması',                category: 'Insider_Threat',  strideThreat: 'Elevation_of_Privilege', likelihood: 3, impact: 5, inherentScore: 15, controls: 'UEBA, ayrıcalıklı erişim yönetimi, çıkış prosedürleri',    residualLikelihood: 2, residualImpact: 4, residualScore: 8,  department: 'HR',    status: 'Open'      },
  { id: 'RSK010', title: 'Üçüncü Taraf Veri İşleyici Riski',               description: 'Alt yüklenici veya iş ortağının veri koruma yükümlülüklerini ihlal etmesi',                 category: 'Third_Party',     strideThreat: 'Repudiation',            likelihood: 3, impact: 4, inherentScore: 12, controls: 'Veri işleme sözleşmesi, periyodik denetim, SLA takibi',     residualLikelihood: 2, residualImpact: 3, residualScore: 6,  department: 'LEGAL', status: 'Open'      },
  { id: 'RSK011', title: 'GDPR Yurt Dışı Veri Aktarım İhlali',             description: 'Yeterlilik kararı veya uygun güvence olmadan AB dışına veri aktarımı',                      category: 'Compliance',      strideThreat: 'Repudiation',            likelihood: 3, impact: 5, inherentScore: 15, controls: 'Standart sözleşme maddeleri, veri aktarım etki değerlendirmesi', residualLikelihood: 2, residualImpact: 4, residualScore: 8, department: 'LEGAL', status: 'Open'   },
  { id: 'RSK012', title: 'Veri Tabanı SQL Injection Zafiyeti',              description: 'Web uygulamalarında SQL injection saldırısı ile veritabanı erişimi',                         category: 'Data_Exposure',   strideThreat: 'Tampering',              likelihood: 2, impact: 5, inherentScore: 10, controls: 'WAF, parametreli sorgular, SAST/DAST tarama',               residualLikelihood: 1, residualImpact: 4, residualScore: 4,  department: 'ENG',   status: 'Mitigated' },
  { id: 'RSK013', title: 'Bordro Verisi Yetkisiz Erişim',                   description: 'Çalışan maaş ve prim bilgilerine yetkisiz erişim riski',                                   category: 'Data_Exposure',   strideThreat: 'Information_Disclosure', likelihood: 3, impact: 4, inherentScore: 12, controls: 'Departman bazlı erişim kontrolü, log izleme',               residualLikelihood: 1, residualImpact: 4, residualScore: 4,  department: 'HR',    status: 'Mitigated' },
  { id: 'RSK014', title: 'Yazdırma ile Veri Sızıntısı',                     description: 'Kısıtlı belgelerin yazıcıdan çıktı alınarak dışarı çıkarılması',                           category: 'Data_Leakage',    strideThreat: 'Information_Disclosure', likelihood: 3, impact: 3, inherentScore: 9,  controls: 'Yazdırma DLP, filigran, secure print',                     residualLikelihood: 2, residualImpact: 2, residualScore: 4,  department: 'IT',    status: 'Mitigated' },
  { id: 'RSK015', title: 'Kimlik Avı (Phishing) Saldırısı',                 description: 'Oltalama e-postaları ile çalışan kimlik bilgilerinin ele geçirilmesi',                      category: 'Data_Exposure',   strideThreat: 'Spoofing',               likelihood: 4, impact: 4, inherentScore: 16, controls: 'E-posta güvenlik gateway, phishing simülasyonu, MFA',       residualLikelihood: 2, residualImpact: 3, residualScore: 6,  department: 'IT',    status: 'Mitigated' },
  { id: 'RSK016', title: 'Müşteri Veri Tabanı Sızıntısı',                   description: 'CRM sistemindeki müşteri kişisel bilgilerinin sızması',                                    category: 'Data_Leakage',    strideThreat: 'Information_Disclosure', likelihood: 3, impact: 5, inherentScore: 15, controls: 'Veri maskeleme, erişim kontrolü, DLP',                      residualLikelihood: 2, residualImpact: 4, residualScore: 8,  department: 'SALES', status: 'Open'      },
  { id: 'RSK017', title: 'VERBİS Kayıt Eksikliği',                         description: 'VERBİS sistemine kayıt yükümlülüğünün tam olarak yerine getirilmemesi',                    category: 'Compliance',      strideThreat: 'Repudiation',            likelihood: 2, impact: 4, inherentScore: 8,  controls: 'VERBİS kaydı tamamlama, düzenli güncelleme',               residualLikelihood: 1, residualImpact: 3, residualScore: 3,  department: 'LEGAL', status: 'Mitigated' },
  { id: 'RSK018', title: 'Yedekleme Başarısızlığı',                         description: 'Yedekleme süreçlerinin başarısız olması ve veri kaybı riski',                               category: 'Data_Loss',       strideThreat: 'Denial_of_Service',      likelihood: 2, impact: 5, inherentScore: 10, controls: '3-2-1 yedekleme, otomatik izleme, test geri yükleme',      residualLikelihood: 1, residualImpact: 4, residualScore: 4,  department: 'IT',    status: 'Mitigated' },
  { id: 'RSK019', title: 'Sosyal Mühendislik — Telefon',                    description: 'Telefon ile sosyal mühendislik saldırısı ile bilgi sızdırma',                               category: 'Data_Exposure',   strideThreat: 'Spoofing',               likelihood: 3, impact: 3, inherentScore: 9,  controls: 'Çalışan farkındalık eğitimi, doğrulama prosedürleri',      residualLikelihood: 2, residualImpact: 2, residualScore: 4,  department: 'SALES', status: 'Accepted'  },
  { id: 'RSK020', title: 'Ayrıcalıklı Hesap Kötüye Kullanımı',             description: 'Admin hesaplarının yetkisiz veya kötü amaçlı kullanımı',                                   category: 'Insider_Threat',  strideThreat: 'Elevation_of_Privilege', likelihood: 2, impact: 5, inherentScore: 10, controls: 'PAM çözümü, çift onay, oturum kaydı',                      residualLikelihood: 1, residualImpact: 4, residualScore: 4,  department: 'IT',    status: 'Mitigated' },
  { id: 'RSK021', title: 'Mobil Cihaz Kayıp/Çalınma',                       description: 'Şirket verisi içeren mobil cihazın kaybolması veya çalınması',                              category: 'Data_Loss',       strideThreat: 'Information_Disclosure', likelihood: 3, impact: 3, inherentScore: 9,  controls: 'MDM, uzaktan silme, cihaz şifreleme',                      residualLikelihood: 2, residualImpact: 2, residualScore: 4,  department: 'IT',    status: 'Mitigated' },
  { id: 'RSK022', title: 'GDPR İlgili Kişi Hakları İhlali',                 description: 'Veri sahibi erişim/silme taleplerinin zamanında karşılanamaması',                           category: 'Compliance',      strideThreat: 'Repudiation',            likelihood: 3, impact: 4, inherentScore: 12, controls: 'Talep yönetim sistemi, SLA takibi, eğitim',                residualLikelihood: 2, residualImpact: 3, residualScore: 6,  department: 'LEGAL', status: 'Open'      },
  { id: 'RSK023', title: 'Finansal Raporlama Manipülasyonu',                description: 'Finansal verilerin yetkisiz değiştirilmesi veya manipüle edilmesi',                         category: 'Data_Exposure',   strideThreat: 'Tampering',              likelihood: 2, impact: 5, inherentScore: 10, controls: 'Dört göz prensibi, audit trail, erişim kontrolü',          residualLikelihood: 1, residualImpact: 4, residualScore: 4,  department: 'FIN',   status: 'Mitigated' },
  { id: 'RSK024', title: 'API Güvenlik Açığı',                              description: 'Açık API uç noktalarından yetkisiz veri erişimi',                                          category: 'Data_Exposure',   strideThreat: 'Spoofing',               likelihood: 3, impact: 4, inherentScore: 12, controls: 'API gateway, OAuth 2.0, rate limiting, OWASP tarama',       residualLikelihood: 2, residualImpact: 3, residualScore: 6,  department: 'ENG',   status: 'Open'      },
  { id: 'RSK025', title: 'Veri Saklama Süresinin Aşılması',                 description: 'Yasal saklama süresinin üzerinde kişisel veri tutulması',                                   category: 'Compliance',      strideThreat: 'Repudiation',            likelihood: 4, impact: 3, inherentScore: 12, controls: 'Saklama politikası, otomatik silme mekanizması',            residualLikelihood: 3, residualImpact: 2, residualScore: 6,  department: 'LEGAL', status: 'Open'      },
  { id: 'RSK026', title: 'Shadow IT Kullanımı',                             description: 'Onaysız bulut ve SaaS hizmetlerinin çalışanlar tarafından kullanılması',                    category: 'Dark_Data',       strideThreat: 'Information_Disclosure', likelihood: 4, impact: 3, inherentScore: 12, controls: 'CASB, ağ izleme, onaylı uygulama listesi',                 residualLikelihood: 3, residualImpact: 2, residualScore: 6,  department: 'IT',    status: 'Open'      },
  { id: 'RSK027', title: 'İş Ortağı Kimlik Bilgisi Çalınması',             description: 'Tedarikçi/iş ortağı hesaplarının ele geçirilmesi ile erişim',                               category: 'Third_Party',     strideThreat: 'Spoofing',               likelihood: 3, impact: 4, inherentScore: 12, controls: 'MFA zorunluluğu, ayrı ağ segmenti, düzenli denetim',       residualLikelihood: 2, residualImpact: 3, residualScore: 6,  department: 'IT',    status: 'Open'      },
  { id: 'RSK028', title: 'Toplantı Kaydı Sızıntısı',                       description: 'Gizli toplantı kayıtlarının yetkisiz paylaşımı',                                           category: 'Data_Leakage',    strideThreat: 'Information_Disclosure', likelihood: 3, impact: 4, inherentScore: 12, controls: 'Kayıt şifreleme, erişim kontrolü, filigran',               residualLikelihood: 2, residualImpact: 3, residualScore: 6,  department: 'EXEC',  status: 'Open'      },
  { id: 'RSK029', title: 'Ticari Sır Sızıntısı — Patent',                   description: 'Patent başvuru öncesi ticari sır bilgilerinin rakiplere ulaşması',                          category: 'Data_Leakage',    strideThreat: 'Information_Disclosure', likelihood: 2, impact: 5, inherentScore: 10, controls: 'NDA, erişim kısıtlaması, DLP izleme',                      residualLikelihood: 1, residualImpact: 5, residualScore: 5,  department: 'ENG',   status: 'Accepted'  },
  { id: 'RSK030', title: 'Log Yönetim Eksikliği',                           description: 'Yeterli log tutulmaması nedeniyle olay analizinin yapılamaması',                            category: 'Compliance',      strideThreat: 'Repudiation',            likelihood: 3, impact: 3, inherentScore: 9,  controls: 'SIEM entegrasyonu, log saklama politikası',                residualLikelihood: 2, residualImpact: 2, residualScore: 4,  department: 'IT',    status: 'Mitigated' },
  { id: 'RSK031', title: 'Fiyat Listesi Rekabet İhlali',                    description: 'Fiyat listesi ve indirim oranlarının rakip firmalara sızması',                              category: 'Data_Leakage',    strideThreat: 'Information_Disclosure', likelihood: 3, impact: 4, inherentScore: 12, controls: 'Erişim kısıtlama, filigran, DLP politikaları',             residualLikelihood: 2, residualImpact: 3, residualScore: 6,  department: 'SALES', status: 'Open'      },
  { id: 'RSK032', title: 'Veri İhlali Bildirim Gecikmesi',                  description: 'Kişisel veri ihlalinin KVKK Kuruluna ve ilgili kişilere zamanında bildirilmemesi',           category: 'Compliance',      strideThreat: 'Repudiation',            likelihood: 2, impact: 5, inherentScore: 10, controls: 'İhlal müdahale planı, olay yönetim süreci',                residualLikelihood: 1, residualImpact: 4, residualScore: 4,  department: 'LEGAL', status: 'Mitigated' }
];

// ─────────────────────────────────────────────────────────────────────────────
// 6. KVKK COMPLIANCE ITEMS  (22)
// ─────────────────────────────────────────────────────────────────────────────
window.AppData.kvkkCompliance = [
  { id: 'KVKK01', article: 'Madde 4',  title: 'General Principles of Data Processing',          titleTr: 'Genel İlkeler',                              description: 'Personal data must be processed lawfully, fairly, accurately, for specified purposes, and limited to what is necessary.',                          descriptionTr: 'Kişisel veriler hukuka uygun, dürüst, doğru, belirli amaçlarla ve ölçülü şekilde işlenmelidir.',                                        category: 'Principles',          status: 'Compliant',     progress: 95,  priority: 'Critical', dueDate: '2026-03-01', owner: 'E010', evidence: 'Veri işleme politikası v2.4, iç denetim raporu' },
  { id: 'KVKK02', article: 'Madde 5',  title: 'Conditions for Processing Personal Data',        titleTr: 'Kişisel Verilerin İşlenme Şartları',          description: 'Personal data can only be processed with explicit consent or under legally defined exceptions (contract, legal obligation, vital interest, etc.).', descriptionTr: 'Kişisel veriler açık rıza veya kanunda belirtilen istisnalar kapsamında işlenebilir.',                                                     category: 'Lawful Basis',        status: 'Compliant',     progress: 90,  priority: 'Critical', dueDate: '2026-03-01', owner: 'E010', evidence: 'Açık rıza formları, hukuki gerekçe envanteri' },
  { id: 'KVKK03', article: 'Madde 6',  title: 'Processing of Special Categories',               titleTr: 'Özel Nitelikli Kişisel Verilerin İşlenmesi',  description: 'Special categories (health, biometric, religion, etc.) require explicit consent and enhanced security measures.',                                  descriptionTr: 'Sağlık, biyometrik, din gibi özel nitelikli veriler açık rıza ve güçlendirilmiş güvenlik önlemleri gerektirir.',                          category: 'Special Categories',  status: 'Partial',       progress: 70,  priority: 'Critical', dueDate: '2026-06-30', owner: 'E010', evidence: 'Özel nitelikli veri envanteri, güvenlik önlemleri dokümanı' },
  { id: 'KVKK04', article: 'Madde 7',  title: 'Erasure, Destruction, Anonymization',            titleTr: 'Kişisel Verilerin Silinmesi ve Yok Edilmesi', description: 'When processing conditions cease, data must be deleted, destroyed, or anonymized upon request or ex officio.',                                     descriptionTr: 'İşleme şartları ortadan kalktığında veriler talep üzerine veya resen silinmeli, yok edilmeli veya anonim hale getirilmelidir.',           category: 'Deletion',            status: 'Partial',       progress: 65,  priority: 'High',     dueDate: '2026-09-30', owner: 'E011', evidence: 'Veri imha politikası taslağı, imha süreç dokümanı' },
  { id: 'KVKK05', article: 'Madde 10', title: 'Obligation to Inform (Aydınlatma)',              titleTr: 'Aydınlatma Yükümlülüğü',                      description: 'Data controller must inform data subjects about identity, purpose, recipients, rights, and legal basis at the time of collection.',                descriptionTr: 'Veri sorumlusu, verilerin toplanması sırasında kimlik, amaç, alıcılar, haklar ve hukuki dayanak hakkında ilgili kişileri bilgilendirmelidir.',category: 'Transparency',     status: 'Compliant',     progress: 92,  priority: 'Critical', dueDate: '2026-03-01', owner: 'E010', evidence: 'Web, mobil, HR, müşteri aydınlatma metinleri' },
  { id: 'KVKK06', article: 'Madde 11', title: 'Rights of the Data Subject',                     titleTr: 'İlgili Kişinin Hakları',                      description: 'Right to learn, request correction, deletion, object to processing, seek compensation for damages.',                                              descriptionTr: 'Öğrenme, düzeltme isteme, silme, işlemeye itiraz etme ve zararın giderilmesini talep etme hakları.',                                     category: 'Data Subject Rights', status: 'Partial',       progress: 78,  priority: 'High',     dueDate: '2026-06-30', owner: 'E011', evidence: 'Başvuru formu, süreç akış şeması, SLA raporları' },
  { id: 'KVKK07', article: 'Madde 12', title: 'Data Security Obligations',                      titleTr: 'Veri Güvenliğine İlişkin Yükümlülükler',      description: 'Controller must take all necessary technical and administrative measures to ensure appropriate security level.',                                    descriptionTr: 'Veri sorumlusu uygun güvenlik seviyesini sağlamak için gerekli teknik ve idari tedbirleri almalıdır.',                                    category: 'Security',            status: 'Partial',       progress: 72,  priority: 'Critical', dueDate: '2026-06-30', owner: 'E001', evidence: 'Güvenlik politikaları, penetrasyon testi, DLP raporları' },
  { id: 'KVKK08', article: 'Madde 13', title: 'Application to Data Controller',                 titleTr: 'Veri Sorumlusuna Başvuru',                     description: 'Data subjects submit requests in writing; controller must respond within 30 days free of charge.',                                                 descriptionTr: 'İlgili kişiler yazılı başvuru yapar; veri sorumlusu 30 gün içinde ücretsiz yanıtlamalıdır.',                                              category: 'Data Subject Rights', status: 'Compliant',     progress: 88,  priority: 'High',     dueDate: '2026-03-01', owner: 'E010', evidence: 'Başvuru prosedürü, yanıt şablonları, log kayıtları' },
  { id: 'KVKK09', article: 'Madde 15', title: 'Board Examination and Decision Procedures',      titleTr: 'Kurul İnceleme ve Karar Usulü',               description: 'KVKK Board may examine complaints and render binding decisions; controller must comply within 30 days.',                                          descriptionTr: 'KVKK Kurulu şikayetleri inceleyip bağlayıcı kararlar verebilir; veri sorumlusu 30 gün içinde uymalıdır.',                                 category: 'Regulatory',          status: 'Compliant',     progress: 85,  priority: 'Medium',   dueDate: '2026-03-01', owner: 'E010', evidence: 'Kurul kararları takip listesi, uyum raporları' },
  { id: 'KVKK10', article: 'VERBİS',   title: 'Data Controllers Registry (VERBİS)',             titleTr: 'Veri Sorumluları Sicil Bilgi Sistemi (VERBİS)',description: 'Mandatory registration with VERBİS including data categories, purposes, retention periods, recipients.',                                          descriptionTr: 'Veri kategorileri, amaçlar, saklama süreleri, alıcılar dahil VERBİS kaydı zorunludur.',                                                  category: 'Registration',        status: 'Compliant',     progress: 100, priority: 'Critical', dueDate: '2025-12-31', owner: 'E010', evidence: 'VERBİS kayıt belgesi, envanter güncellemeleri' },
  { id: 'KVKK11', article: 'Madde 12/5',title: 'Data Breach Notification',                      titleTr: 'Veri İhlali Bildirimi',                        description: 'In case of a breach, controller must notify the KVKK Board as soon as possible (max 72 hours) and data subjects if necessary.',                    descriptionTr: 'İhlal durumunda en kısa sürede (maks 72 saat) Kurul ve gerekirse ilgili kişiler bilgilendirilmelidir.',                                  category: 'Breach',              status: 'Partial',       progress: 75,  priority: 'Critical', dueDate: '2026-06-30', owner: 'E010', evidence: 'İhlal müdahale planı, iletişim şablonları' },
  { id: 'KVKK12', article: 'Madde 9',  title: 'Cross-Border Data Transfers',                    titleTr: 'Yurt Dışına Veri Aktarımı',                    description: 'Transfer to foreign countries requires explicit consent or adequate protection (Board-approved country list, binding corporate rules, etc.).',      descriptionTr: 'Yurt dışına aktarım açık rıza veya yeterli koruma (Kurul onaylı ülke listesi, bağlayıcı şirket kuralları vb.) gerektirir.',              category: 'Transfer',            status: 'Partial',       progress: 60,  priority: 'High',     dueDate: '2026-09-30', owner: 'E011', evidence: 'Veri aktarım envanteri, taahhütnameler' },
  { id: 'KVKK13', article: 'Düzenleme',title: 'DPO / Data Protection Officer Appointment',      titleTr: 'Kişisel Veri Koruma Görevlisi Atanması',       description: 'Although not strictly mandatory in KVKK, recommended practice to appoint a responsible person for data protection.',                                descriptionTr: 'KVKK\'da zorunlu olmasa da veri koruma sorumlusu atanması önerilen bir uygulamadır.',                                                      category: 'Governance',          status: 'Compliant',     progress: 100, priority: 'Medium',   dueDate: '2025-06-30', owner: 'E022', evidence: 'Atama kararı, görev tanımı' },
  { id: 'KVKK14', article: 'Düzenleme',title: 'Data Retention and Disposal Policy',             titleTr: 'Veri Saklama ve İmha Politikası',              description: 'Mandatory policy defining retention periods for all personal data categories and disposal procedures.',                                             descriptionTr: 'Tüm kişisel veri kategorileri için saklama süreleri ve imha prosedürlerini belirleyen zorunlu politika.',                                  category: 'Deletion',            status: 'Partial',       progress: 68,  priority: 'High',     dueDate: '2026-06-30', owner: 'E011', evidence: 'Saklama ve imha politikası v1.2 (güncelleme gerekli)' },
  { id: 'KVKK15', article: 'Düzenleme',title: 'Employee KVKK Training',                         titleTr: 'Çalışan KVKK Eğitimi',                        description: 'Regular training for all employees on KVKK obligations, data handling procedures, and breach reporting.',                                          descriptionTr: 'Tüm çalışanlara KVKK yükümlülükleri, veri işleme prosedürleri ve ihlal bildirimi konularında düzenli eğitim.',                            category: 'Training',            status: 'Partial',       progress: 55,  priority: 'High',     dueDate: '2026-06-30', owner: 'E004', evidence: 'Eğitim planı, katılım listesi (Q1 tamamlandı)' },
  { id: 'KVKK16', article: 'Madde 5/2',title: 'Consent Management',                             titleTr: 'Açık Rıza Yönetimi',                          description: 'Mechanisms to collect, store, withdraw, and audit explicit consent from data subjects.',                                                           descriptionTr: 'İlgili kişilerden açık rıza toplama, saklama, geri çekme ve denetleme mekanizmaları.',                                                   category: 'Consent',             status: 'Partial',       progress: 72,  priority: 'High',     dueDate: '2026-06-30', owner: 'E010', evidence: 'Rıza yönetim platformu, dijital rıza kayıtları' },
  { id: 'KVKK17', article: 'Madde 10', title: 'Privacy Notice for Customers',                   titleTr: 'Müşteri Aydınlatma Metni',                     description: 'Customer-facing privacy notice covering all required KVKK Article 10 elements.',                                                                  descriptionTr: 'KVKK Madde 10 gereksinimlerini karşılayan müşteriye yönelik aydınlatma metni.',                                                          category: 'Transparency',        status: 'Compliant',     progress: 90,  priority: 'High',     dueDate: '2026-03-01', owner: 'E019', evidence: 'Müşteri aydınlatma metni, web sitesi yayını' },
  { id: 'KVKK18', article: 'Madde 12', title: 'Technical Security Measures — Encryption',       titleTr: 'Teknik Güvenlik Önlemleri — Şifreleme',       description: 'Implementation of encryption for data at rest and in transit as per KVKK security obligations.',                                                   descriptionTr: 'KVKK güvenlik yükümlülükleri kapsamında durağan ve transit verilerde şifreleme uygulanması.',                                             category: 'Security',            status: 'Partial',       progress: 80,  priority: 'Critical', dueDate: '2026-06-30', owner: 'E002', evidence: 'TLS 1.3, AES-256 disk şifreleme, sertifika envanteri' },
  { id: 'KVKK19', article: 'Madde 12', title: 'Administrative Security Measures',               titleTr: 'İdari Güvenlik Önlemleri',                     description: 'Administrative controls including access management, personnel training, internal audits, and confidentiality agreements.',                        descriptionTr: 'Erişim yönetimi, personel eğitimi, iç denetim ve gizlilik taahhütnameleri dahil idari kontroller.',                                       category: 'Security',            status: 'Partial',       progress: 73,  priority: 'High',     dueDate: '2026-06-30', owner: 'E001', evidence: 'Gizlilik taahhütnameleri, eğitim sertifikaları' },
  { id: 'KVKK20', article: 'Düzenleme',title: 'Data Processing Inventory',                      titleTr: 'Kişisel Veri İşleme Envanteri',                description: 'Comprehensive inventory of all personal data processing activities including purposes, legal basis, and recipients.',                               descriptionTr: 'Amaçlar, hukuki dayanaklar ve alıcılar dahil tüm kişisel veri işleme faaliyetlerinin kapsamlı envanteri.',                                category: 'Documentation',       status: 'Partial',       progress: 82,  priority: 'High',     dueDate: '2026-06-30', owner: 'E011', evidence: 'Veri işleme envanteri v3.1' },
  { id: 'KVKK21', article: 'Madde 6',  title: 'Biometric Data Processing Controls',            titleTr: 'Biyometrik Veri İşleme Kontrolleri',          description: 'Enhanced controls for biometric data (fingerprint for building access, facial recognition for attendance).',                                        descriptionTr: 'Biyometrik veriler (bina girişi parmak izi, yoklama yüz tanıma) için güçlendirilmiş kontroller.',                                         category: 'Special Categories',  status: 'Non_Compliant', progress: 35,  priority: 'Critical', dueDate: '2026-06-30', owner: 'E001', evidence: 'Biyometrik veri değerlendirmesi başlatıldı' },
  { id: 'KVKK22', article: 'Düzenleme',title: 'Data Processing Agreements with Processors',     titleTr: 'Veri İşleyen Sözleşmeleri',                    description: 'Written agreements with all data processors defining instructions, security, sub-processing, and liability.',                                      descriptionTr: 'Tüm veri işleyenlerle talimatlar, güvenlik, alt işleme ve sorumluluk tanımlayan yazılı sözleşmeler.',                                     category: 'Third Party',         status: 'Partial',       progress: 65,  priority: 'High',     dueDate: '2026-09-30', owner: 'E011', evidence: '12/18 sözleşme tamamlandı' }
];

// ─────────────────────────────────────────────────────────────────────────────
// 7. GDPR COMPLIANCE ITEMS  (27)
// ─────────────────────────────────────────────────────────────────────────────
window.AppData.gdprCompliance = [
  { id: 'GDPR01', article: 'Article 5',    title: 'Principles Relating to Processing',            titleTr: 'İşlemeye İlişkin İlkeler',                    description: 'Lawfulness, fairness, transparency, purpose limitation, data minimisation, accuracy, storage limitation, integrity and confidentiality.',          descriptionTr: 'Hukuka uygunluk, dürüstlük, şeffaflık, amaç sınırlaması, veri minimizasyonu, doğruluk, saklama sınırlaması, bütünlük ve gizlilik.',       category: 'Principles',          status: 'Compliant',     progress: 88,  priority: 'Critical', dueDate: '2026-03-01', owner: 'E010', evidence: 'Veri işleme politikası GDPR uyumlu versiyon' },
  { id: 'GDPR02', article: 'Article 6',    title: 'Lawfulness of Processing',                     titleTr: 'İşlemenin Hukuka Uygunluğu',                  description: 'Processing is lawful only if at least one of six legal bases applies (consent, contract, legal obligation, vital interests, public task, legitimate interests).', descriptionTr: 'İşleme ancak altı hukuki temelden en az birinin uygulanması halinde hukuka uygundur.',                                  category: 'Lawful Basis',        status: 'Compliant',     progress: 85,  priority: 'Critical', dueDate: '2026-03-01', owner: 'E010', evidence: 'Hukuki temel eşleştirme tablosu, LIA belgeleri' },
  { id: 'GDPR03', article: 'Article 7',    title: 'Conditions for Consent',                       titleTr: 'Rıza Şartları',                               description: 'Consent must be freely given, specific, informed, and unambiguous. Must be as easy to withdraw as to give.',                                        descriptionTr: 'Rıza serbestçe, belirli, bilgilendirilmiş ve açık olmalıdır. Geri çekmek, vermek kadar kolay olmalıdır.',                                 category: 'Consent',             status: 'Partial',       progress: 75,  priority: 'High',     dueDate: '2026-06-30', owner: 'E010', evidence: 'Rıza yönetim mekanizması, çerez onay aracı' },
  { id: 'GDPR04', article: 'Article 9',    title: 'Processing of Special Categories',             titleTr: 'Özel Kategori Verilerin İşlenmesi',           description: 'Processing of racial, political, health, biometric, genetic data is prohibited unless specific exceptions apply.',                                  descriptionTr: 'Irk, siyasi görüş, sağlık, biyometrik, genetik veri işleme belirli istisnalar dışında yasaktır.',                                        category: 'Special Categories',  status: 'Partial',       progress: 70,  priority: 'Critical', dueDate: '2026-06-30', owner: 'E010', evidence: 'Özel kategori veri envanteri' },
  { id: 'GDPR05', article: 'Article 12',   title: 'Transparent Information and Communication',    titleTr: 'Şeffaf Bilgilendirme ve İletişim',            description: 'Information must be provided in a concise, transparent, intelligible, and easily accessible form using clear and plain language.',                  descriptionTr: 'Bilgi kısa, şeffaf, anlaşılır ve kolay erişilebilir biçimde açık ve sade dille sağlanmalıdır.',                                          category: 'Transparency',        status: 'Compliant',     progress: 90,  priority: 'High',     dueDate: '2026-03-01', owner: 'E010', evidence: 'Gizlilik bildirimleri, çok dilli destek' },
  { id: 'GDPR06', article: 'Article 13',   title: 'Information at Collection (Direct)',           titleTr: 'Doğrudan Toplama Bilgilendirmesi',            description: 'When data is collected directly from the data subject, specific information must be provided at collection time.',                                  descriptionTr: 'Veri doğrudan ilgili kişiden toplandığında, toplama sırasında belirli bilgiler sağlanmalıdır.',                                           category: 'Transparency',        status: 'Compliant',     progress: 88,  priority: 'High',     dueDate: '2026-03-01', owner: 'E010', evidence: 'Veri toplama formları, çevrimiçi aydınlatma' },
  { id: 'GDPR07', article: 'Article 14',   title: 'Information When Not Obtained from Subject',   titleTr: 'Dolaylı Toplama Bilgilendirmesi',             description: 'When data is obtained from other sources, data subject must be informed within one month.',                                                        descriptionTr: 'Veri başka kaynaklardan elde edildiğinde, ilgili kişi bir ay içinde bilgilendirilmelidir.',                                               category: 'Transparency',        status: 'Partial',       progress: 60,  priority: 'Medium',   dueDate: '2026-09-30', owner: 'E011', evidence: 'Dolaylı veri kaynakları listesi, bildirim şablonları' },
  { id: 'GDPR08', article: 'Article 15',   title: 'Right of Access',                              titleTr: 'Erişim Hakkı',                                description: 'Data subjects have the right to obtain confirmation and a copy of their personal data being processed.',                                           descriptionTr: 'İlgili kişiler işlenen kişisel verilerine ilişkin onay ve kopya alma hakkına sahiptir.',                                                  category: 'Data Subject Rights', status: 'Compliant',     progress: 85,  priority: 'High',     dueDate: '2026-03-01', owner: 'E011', evidence: 'SAR portalı, otomatik veri dışa aktarma' },
  { id: 'GDPR09', article: 'Article 16',   title: 'Right to Rectification',                       titleTr: 'Düzeltme Hakkı',                              description: 'Data subjects can request correction of inaccurate personal data without undue delay.',                                                            descriptionTr: 'İlgili kişiler yanlış kişisel verilerin gecikmeksizin düzeltilmesini talep edebilir.',                                                   category: 'Data Subject Rights', status: 'Compliant',     progress: 90,  priority: 'Medium',   dueDate: '2026-03-01', owner: 'E011', evidence: 'Self-servis portal, düzeltme kayıtları' },
  { id: 'GDPR10', article: 'Article 17',   title: 'Right to Erasure (Right to be Forgotten)',     titleTr: 'Silme Hakkı (Unutulma Hakkı)',                description: 'Data subjects can request deletion when data is no longer necessary, consent is withdrawn, or processing is unlawful.',                             descriptionTr: 'Veri artık gerekli olmadığında, rıza geri çekildiğinde veya işleme hukuka aykırı olduğunda silme talep edilebilir.',                      category: 'Data Subject Rights', status: 'Partial',       progress: 70,  priority: 'High',     dueDate: '2026-06-30', owner: 'E011', evidence: 'Silme prosedürü, yedeklerde silme mekanizması planlama' },
  { id: 'GDPR11', article: 'Article 18',   title: 'Right to Restriction of Processing',          titleTr: 'İşlemenin Kısıtlanması Hakkı',                description: 'Data subjects can request restriction of processing in certain circumstances (accuracy contested, unlawful processing, etc.).',                    descriptionTr: 'İlgili kişiler belirli durumlarda (doğruluk itirazı, hukuka aykırı işleme vb.) işlemenin kısıtlanmasını talep edebilir.',                 category: 'Data Subject Rights', status: 'Partial',       progress: 65,  priority: 'Medium',   dueDate: '2026-09-30', owner: 'E011', evidence: 'Kısıtlama prosedürü taslağı' },
  { id: 'GDPR12', article: 'Article 20',   title: 'Right to Data Portability',                    titleTr: 'Veri Taşınabilirliği Hakkı',                  description: 'Data subjects can receive their data in a structured, machine-readable format and transmit it to another controller.',                              descriptionTr: 'İlgili kişiler verilerini yapılandırılmış, makine tarafından okunabilir formatta alıp başka bir veri sorumlusuna aktarabilir.',             category: 'Data Subject Rights', status: 'Partial',       progress: 55,  priority: 'Medium',   dueDate: '2026-09-30', owner: 'E017', evidence: 'JSON/CSV dışa aktarma özelliği geliştirmede' },
  { id: 'GDPR13', article: 'Article 21',   title: 'Right to Object',                              titleTr: 'İtiraz Hakkı',                                description: 'Data subjects can object to processing based on legitimate interests, direct marketing, or research/statistics.',                                   descriptionTr: 'İlgili kişiler meşru menfaat, doğrudan pazarlama veya araştırma/istatistik temelli işlemeye itiraz edebilir.',                             category: 'Data Subject Rights', status: 'Compliant',     progress: 82,  priority: 'High',     dueDate: '2026-03-01', owner: 'E010', evidence: 'Pazarlama opt-out mekanizması, itiraz formu' },
  { id: 'GDPR14', article: 'Article 22',   title: 'Automated Decision-Making and Profiling',      titleTr: 'Otomatik Karar Alma ve Profilleme',           description: 'Right not to be subject to solely automated decisions with legal or significant effects, with safeguards.',                                        descriptionTr: 'Hukuki veya önemli etkileri olan tamamen otomatik kararlara tabi olmama hakkı ve güvenceler.',                                             category: 'Data Subject Rights', status: 'Not_Started',   progress: 10,  priority: 'Medium',   dueDate: '2026-12-31', owner: 'E016', evidence: 'Otomasyon envanteri başlatılacak' },
  { id: 'GDPR15', article: 'Article 25',   title: 'Data Protection by Design and Default',        titleTr: 'Tasarım ve Varsayılan Gereği Veri Koruma',    description: 'Implement appropriate technical and organisational measures for data protection principles from the design stage.',                                 descriptionTr: 'Tasarım aşamasından itibaren veri koruma ilkeleri için uygun teknik ve organizasyonel önlemler uygulanmalıdır.',                            category: 'Design',              status: 'Partial',       progress: 60,  priority: 'High',     dueDate: '2026-06-30', owner: 'E016', evidence: 'Privacy-by-design kontrol listesi, SDLC entegrasyonu' },
  { id: 'GDPR16', article: 'Article 28',   title: 'Processor Agreements',                         titleTr: 'Veri İşleyen Sözleşmeleri',                    description: 'Written agreements with all processors covering subject-matter, duration, nature, purpose, data types, and controller obligations.',                descriptionTr: 'Tüm veri işleyenlerle konu, süre, doğa, amaç, veri türleri ve sorumlulukları kapsayan yazılı sözleşmeler.',                               category: 'Third Party',         status: 'Partial',       progress: 70,  priority: 'High',     dueDate: '2026-06-30', owner: 'E011', evidence: 'GDPR uyumlu DPA şablonu, 14/20 sözleşme tamamlandı' },
  { id: 'GDPR17', article: 'Article 30',   title: 'Records of Processing Activities (ROPA)',      titleTr: 'İşleme Faaliyetleri Kaydı (ROPA)',            description: 'Maintain written records of all processing activities including purposes, categories, recipients, transfers, and retention.',                       descriptionTr: 'Amaçlar, kategoriler, alıcılar, aktarımlar ve saklama dahil tüm işleme faaliyetlerinin yazılı kaydı tutulmalıdır.',                       category: 'Documentation',       status: 'Partial',       progress: 75,  priority: 'High',     dueDate: '2026-06-30', owner: 'E011', evidence: 'ROPA şablonu dolduruldu, 8 departman tamamlandı' },
  { id: 'GDPR18', article: 'Article 32',   title: 'Security of Processing',                       titleTr: 'İşleme Güvenliği',                            description: 'Implement appropriate security measures including pseudonymisation, encryption, CIA, resilience, and regular testing.',                              descriptionTr: 'Takma ad kullanımı, şifreleme, CIA, dayanıklılık ve düzenli test dahil uygun güvenlik önlemleri uygulanmalıdır.',                          category: 'Security',            status: 'Partial',       progress: 78,  priority: 'Critical', dueDate: '2026-06-30', owner: 'E002', evidence: 'Şifreleme standardları, pentest sonuçları' },
  { id: 'GDPR19', article: 'Article 33',   title: 'Notification of Breach to Authority',          titleTr: 'İhlal Bildiriminin Otoriteye Yapılması',      description: 'Notify supervisory authority within 72 hours of becoming aware of a personal data breach.',                                                        descriptionTr: 'Kişisel veri ihlalinden haberdar olduktan sonra 72 saat içinde denetim otoritesine bildirim.',                                            category: 'Breach',              status: 'Partial',       progress: 72,  priority: 'Critical', dueDate: '2026-06-30', owner: 'E010', evidence: 'İhlal bildirim şablonu, 72 saat SOP' },
  { id: 'GDPR20', article: 'Article 34',   title: 'Communication of Breach to Data Subject',      titleTr: 'İhlal Bildiriminin İlgili Kişiye Yapılması',  description: 'When breach is likely to result in high risk, communicate to data subjects without undue delay.',                                                  descriptionTr: 'İhlal yüksek risk oluşturabilecekse, ilgili kişilere gecikmeksizin bildirim yapılmalıdır.',                                               category: 'Breach',              status: 'Partial',       progress: 65,  priority: 'High',     dueDate: '2026-06-30', owner: 'E010', evidence: 'İletişim şablonları, karar ağacı dokümanı' },
  { id: 'GDPR21', article: 'Article 35',   title: 'Data Protection Impact Assessment (DPIA)',      titleTr: 'Veri Koruma Etki Değerlendirmesi (DPIA)',     description: 'Carry out DPIA for high-risk processing, including systematic and extensive profiling, large scale special categories, or public monitoring.',      descriptionTr: 'Yüksek riskli işleme için sistematik profilleme, büyük ölçekli özel kategoriler veya kamusal izleme dahil DPIA yapılmalıdır.',             category: 'Assessment',          status: 'Partial',       progress: 58,  priority: 'High',     dueDate: '2026-06-30', owner: 'E011', evidence: 'CRM sistemi DPIA tamamlandı, 3 ek DPIA planlanıyor' },
  { id: 'GDPR22', article: 'Article 37',   title: 'Designation of Data Protection Officer',       titleTr: 'Veri Koruma Görevlisi Atanması',              description: 'Appoint a DPO when core activities consist of large-scale processing, special categories, or systematic monitoring.',                               descriptionTr: 'Temel faaliyetler büyük ölçekli işleme, özel kategoriler veya sistematik izleme içeriyorsa DPO atanmalıdır.',                              category: 'DPO',                 status: 'Compliant',     progress: 100, priority: 'Critical', dueDate: '2025-06-30', owner: 'E022', evidence: 'DPO atama belgesi, otoriteye bildirim' },
  { id: 'GDPR23', article: 'Article 38',   title: 'Position of the DPO',                          titleTr: 'DPO\'nun Konumu',                              description: 'DPO must be involved in all data protection matters, report to highest management, and not be dismissed for performing duties.',                   descriptionTr: 'DPO tüm veri koruma konularına dahil olmalı, en üst yönetime rapor vermeli ve görevini yerine getirdiği için görevden alınmamalıdır.',     category: 'DPO',                 status: 'Compliant',     progress: 92,  priority: 'High',     dueDate: '2026-03-01', owner: 'E022', evidence: 'DPO görev tanımı, bağımsızlık politikası' },
  { id: 'GDPR24', article: 'Article 39',   title: 'Tasks of the DPO',                             titleTr: 'DPO\'nun Görevleri',                           description: 'DPO tasks: inform and advise, monitor compliance, advise on DPIA, cooperate with authority, be contact point.',                                    descriptionTr: 'DPO görevleri: bilgilendirme, uyum izleme, DPIA danışmanlığı, otorite ile işbirliği, irtibat noktası olma.',                              category: 'DPO',                 status: 'Compliant',     progress: 88,  priority: 'High',     dueDate: '2026-03-01', owner: 'E010', evidence: 'DPO yıllık faaliyet raporu 2025' },
  { id: 'GDPR25', article: 'Article 44',   title: 'General Transfer Principles',                  titleTr: 'Genel Aktarım İlkeleri',                      description: 'International transfers only with adequate safeguards — adequacy decision, SCCs, BCRs, or derogations.',                                           descriptionTr: 'Uluslararası aktarımlar yalnızca yeterli güvencelerle — yeterlilik kararı, SCC, BCR veya istisnalar.',                                    category: 'Transfer',            status: 'Partial',       progress: 62,  priority: 'High',     dueDate: '2026-09-30', owner: 'E011', evidence: 'Transfer etki değerlendirmesi, SCC\'ler imzalandı' },
  { id: 'GDPR26', article: 'Article 46',   title: 'Transfers Subject to Appropriate Safeguards',  titleTr: 'Uygun Güvencelere Tabi Aktarımlar',           description: 'In absence of adequacy decision, use SCCs, BCRs, codes of conduct, or certification mechanisms.',                                                  descriptionTr: 'Yeterlilik kararı yokluğunda SCC, BCR, davranış kuralları veya sertifika mekanizmaları kullanılmalıdır.',                                  category: 'Transfer',            status: 'Partial',       progress: 58,  priority: 'High',     dueDate: '2026-09-30', owner: 'E011', evidence: 'SCC şablonları güncellendi, BCR değerlendirmesi devam ediyor' },
  { id: 'GDPR27', article: 'Article 49',   title: 'Derogations for Specific Situations',          titleTr: 'Belirli Durumlar İçin İstisnalar',            description: 'Derogations for specific situations: explicit consent, contract necessity, public interest, legal claims, vital interests.',                        descriptionTr: 'Belirli durumlar için istisnalar: açık rıza, sözleşme gerekliliği, kamu yararı, hukuki talepler, hayati çıkarlar.',                       category: 'Transfer',            status: 'Compliant',     progress: 80,  priority: 'Medium',   dueDate: '2026-03-01', owner: 'E010', evidence: 'İstisna değerlendirme kayıtları, hukuki danışma notları' }
];

// ─────────────────────────────────────────────────────────────────────────────
// 8. ACCESS CONTROL MATRIX
// ─────────────────────────────────────────────────────────────────────────────
window.AppData.accessMatrix = {
  roles: ['Executive', 'Manager', 'Analyst', 'Specialist', 'Intern', 'Auditor', 'IT_Admin'],
  classifications: ['Public', 'Internal', 'Confidential', 'Restricted'],
  permissions: {
    Executive: {
      Public:       { read: true,  write: true,  delete: true,  share: true  },
      Internal:     { read: true,  write: true,  delete: true,  share: true  },
      Confidential: { read: true,  write: true,  delete: true,  share: true  },
      Restricted:   { read: true,  write: true,  delete: false, share: false }
    },
    Manager: {
      Public:       { read: true,  write: true,  delete: true,  share: true  },
      Internal:     { read: true,  write: true,  delete: true,  share: true  },
      Confidential: { read: true,  write: true,  delete: false, share: true  },
      Restricted:   { read: true,  write: false, delete: false, share: false }
    },
    Analyst: {
      Public:       { read: true,  write: true,  delete: false, share: true  },
      Internal:     { read: true,  write: true,  delete: false, share: true  },
      Confidential: { read: true,  write: false, delete: false, share: false },
      Restricted:   { read: false, write: false, delete: false, share: false }
    },
    Specialist: {
      Public:       { read: true,  write: true,  delete: false, share: true  },
      Internal:     { read: true,  write: true,  delete: false, share: true  },
      Confidential: { read: true,  write: false, delete: false, share: false },
      Restricted:   { read: false, write: false, delete: false, share: false }
    },
    Intern: {
      Public:       { read: true,  write: false, delete: false, share: false },
      Internal:     { read: true,  write: false, delete: false, share: false },
      Confidential: { read: false, write: false, delete: false, share: false },
      Restricted:   { read: false, write: false, delete: false, share: false }
    },
    Auditor: {
      Public:       { read: true,  write: false, delete: false, share: false },
      Internal:     { read: true,  write: false, delete: false, share: false },
      Confidential: { read: true,  write: false, delete: false, share: false },
      Restricted:   { read: true,  write: false, delete: false, share: false }
    },
    IT_Admin: {
      Public:       { read: true,  write: true,  delete: true,  share: true  },
      Internal:     { read: true,  write: true,  delete: true,  share: true  },
      Confidential: { read: true,  write: true,  delete: true,  share: true  },
      Restricted:   { read: true,  write: true,  delete: true,  share: true  }
    }
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// 9. ACTIVITY LOG  (120 entries)
// ─────────────────────────────────────────────────────────────────────────────
(function () {
  const types = ['Classification','DLP_Violation','Access_Review','Policy_Change','Compliance_Update','Risk_Assessment','Data_Discovery','Breach_Attempt'];
  const severities = ['Info','Warning','Critical'];
  const deptIds = ['IT','HR','FIN','LEGAL','MKT','ENG','SALES','EXEC'];

  const templates = [
    // Classification
    { type: 'Classification', severity: 'Info',     desc: '{user} tarafından {dept} departmanında {n} belge otomatik sınıflandırıldı',            details: 'Sınıflandırma motoru taraması tamamlandı' },
    { type: 'Classification', severity: 'Warning',  desc: '{user} tarafından sınıflandırma seviyesi Restricted\'dan Internal\'a düşürüldü',       details: 'DOC{docId} belgesi — gerekçe kontrolü gerekli' },
    { type: 'Classification', severity: 'Info',     desc: 'Yeni belge sınıflandırması: {dept} — Confidential olarak etiketlendi',                details: 'PII içerik tespit edildi, otomatik etiketleme uygulandı' },

    // DLP Violation
    { type: 'DLP_Violation',  severity: 'Critical', desc: '{user} USB cihazına Restricted belge kopyalama girişiminde bulundu',                   details: 'DLP001 politikası ihlali — engellendi' },
    { type: 'DLP_Violation',  severity: 'Warning',  desc: '{user} dış e-posta adresine TCKN içeren dosya ekledi',                                details: 'DLP002 politikası — e-posta şifrelendi' },
    { type: 'DLP_Violation',  severity: 'Critical', desc: '{user} onaysız bulut hizmetine dosya yükleme girişiminde bulundu',                     details: 'DLP003 politikası ihlali — yükleme engellendi' },
    { type: 'DLP_Violation',  severity: 'Warning',  desc: '{user} 15 dakikada 67 dosya indirdi — toplu indirme uyarısı',                         details: 'DLP008 politikası — yönetici bilgilendirildi' },
    { type: 'DLP_Violation',  severity: 'Critical', desc: '{user} mesai dışında büyük veri transferi gerçekleştirdi',                             details: 'DLP014 politikası — 23:45 saatinde 450MB transfer' },

    // Access Review
    { type: 'Access_Review',  severity: 'Info',     desc: '{dept} departmanı çeyreklik erişim gözden geçirmesi tamamlandı',                      details: '{n} kullanıcı hesabı incelendi, 3 hesap deaktive edildi' },
    { type: 'Access_Review',  severity: 'Warning',  desc: '{user} için aşırı yetkilendirme tespit edildi',                                       details: 'Intern rolü ile Confidential verilere erişim yetkisi mevcut' },
    { type: 'Access_Review',  severity: 'Info',     desc: 'Ayrıcalıklı hesap denetimi tamamlandı — {n} admin hesabı gözden geçirildi',           details: 'PAM çözümü üzerinden oturum kayıtları kontrol edildi' },

    // Policy Change
    { type: 'Policy_Change',  severity: 'Info',     desc: 'DLP politikası güncellendi: {policy}',                                                details: 'Kural koşulları ve kapsam değiştirildi' },
    { type: 'Policy_Change',  severity: 'Warning',  desc: 'Erişim kontrolü politikası değiştirildi — Intern rolü kısıtlandı',                    details: 'Internal sınıf belgelerine yazma yetkisi kaldırıldı' },
    { type: 'Policy_Change',  severity: 'Info',     desc: 'Veri saklama politikası güncellendi — saklama süreleri revize edildi',                 details: 'HR verileri 10 yıldan 7 yıla düşürüldü' },

    // Compliance Update
    { type: 'Compliance_Update', severity: 'Info',     desc: 'KVKK uyum ilerlemesi güncellendi — genel skor: %{n}',                              details: 'Madde {article} uyum durumu güncellendi' },
    { type: 'Compliance_Update', severity: 'Warning',  desc: 'GDPR Article {article} uyum son tarihi yaklaşıyor',                                details: 'Kalan süre: 30 gün — aksiyonlar hızlandırılmalı' },
    { type: 'Compliance_Update', severity: 'Info',     desc: 'VERBİS kaydı başarıyla güncellendi',                                               details: 'Yeni veri kategorisi ve işleme amacı eklendi' },

    // Risk Assessment
    { type: 'Risk_Assessment', severity: 'Info',     desc: '{dept} departmanı risk değerlendirmesi tamamlandı',                                   details: 'Toplam {n} risk değerlendirildi, 2 yeni risk tanımlandı' },
    { type: 'Risk_Assessment', severity: 'Warning',  desc: 'RSK{riskId} risk skoru artışı tespit edildi — yeni skor: {score}',                   details: 'Kontrol etkinliği düştü, residüel risk yükseldi' },
    { type: 'Risk_Assessment', severity: 'Critical', desc: 'Kritik risk tanımlandı: {riskTitle}',                                                details: 'Doğal risk skoru 20 — acil aksiyon gerekli' },

    // Data Discovery
    { type: 'Data_Discovery', severity: 'Info',     desc: 'Veri keşif taraması tamamlandı — {n} yeni varlık tespit edildi',                       details: 'Dosya sunucusu ve SharePoint taraması' },
    { type: 'Data_Discovery', severity: 'Warning',  desc: '{n} sınıflandırılmamış belge tespit edildi — Dark Data uyarısı',                      details: 'IT departmanı dosya paylaşımında sahipsiz dosyalar' },
    { type: 'Data_Discovery', severity: 'Info',     desc: 'PII taraması: {dept} departmanında {n} belgede kişisel veri tespit edildi',            details: 'TCKN, IBAN ve e-posta adresi kalıpları bulundu' },

    // Breach Attempt
    { type: 'Breach_Attempt', severity: 'Critical', desc: 'Şüpheli giriş denemesi: {user} hesabına 5 başarısız giriş',                          details: 'Farklı IP adreslerinden brute-force girişimi — hesap kilitlendi' },
    { type: 'Breach_Attempt', severity: 'Critical', desc: 'Oltalama e-postası tespit edildi — {n} çalışana gönderildi',                          details: 'CEO kimliğine bürünme girişimi — e-posta gateway tarafından engellendi' },
    { type: 'Breach_Attempt', severity: 'Warning',  desc: 'Anormal veri erişim kalıbı tespit edildi — {user}',                                   details: 'UEBA skoru eşik değerini aştı — inceleme başlatıldı' }
  ];

  const employees = window.AppData.employees;
  const policies = ['USB Depolama Engeli','E-posta Ek Dosya Tarama','Bulut Yükleme İzleme','TCKN Tespiti','Sınıflandırma Tabanlı Erişim','Ekran Görüntüsü Engeli'];
  const articles = ['4','5','6','7','10','11','12','13','15'];
  const riskTitles = ['Yetkisiz Kişisel Veri Erişimi','Fidye Yazılımı Saldırısı','Kimlik Avı Saldırısı','Müşteri Veri Tabanı Sızıntısı'];

  const log = [];
  const now = new Date('2026-06-10T13:00:00+03:00');

  for (let i = 0; i < 120; i++) {
    const t = templates[i % templates.length];
    const emp = employees[i % employees.length];
    const dept = deptIds[i % deptIds.length];
    const offsetMs = Math.floor(Math.random() * 30 * 24 * 60 * 60 * 1000);
    const ts = new Date(now.getTime() - offsetMs);

    let desc = t.desc
      .replace('{user}', emp.name)
      .replace('{dept}', dept)
      .replace('{n}', String(Math.floor(Math.random() * 80) + 5))
      .replace('{docId}', String(Math.floor(Math.random() * 55) + 1).padStart(3, '0'))
      .replace('{policy}', policies[i % policies.length])
      .replace('{article}', articles[i % articles.length])
      .replace('{riskId}', String(Math.floor(Math.random() * 32) + 1).padStart(3, '0'))
      .replace('{score}', String(Math.floor(Math.random() * 15) + 6))
      .replace('{riskTitle}', riskTitles[i % riskTitles.length]);

    let details = t.details
      .replace('{n}', String(Math.floor(Math.random() * 50) + 3))
      .replace('{article}', articles[i % articles.length]);

    log.push({
      id: 'LOG' + String(i + 1).padStart(3, '0'),
      timestamp: ts.toISOString(),
      type: t.type,
      severity: t.severity,
      user: emp.name,
      department: dept,
      description: desc,
      details: details
    });
  }

  log.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  window.AppData.activityLog = log;
})();

// ─────────────────────────────────────────────────────────────────────────────
// 10. MONTHLY TRENDS  (12 months: Jul 2025 → Jun 2026)
// ─────────────────────────────────────────────────────────────────────────────
window.AppData.monthlyTrends = {
  labels: ['Tem','Ağu','Eyl','Eki','Kas','Ara','Oca','Şub','Mar','Nis','May','Haz'],
  violations:        [23, 31, 27, 35, 29, 42, 38, 33, 26, 22, 19, 15],
  remediations:      [18, 25, 22, 28, 24, 35, 32, 30, 24, 21, 18, 14],
  classifiedAssets:  [8200, 8500, 8900, 9200, 9600, 9800, 10100, 10400, 10800, 11100, 11500, 11850],
  riskScore:         [3.8, 3.6, 3.5, 3.7, 3.4, 3.6, 3.3, 3.1, 3.0, 2.9, 2.7, 2.5],
  complianceScore:   [65, 68, 70, 72, 74, 73, 76, 78, 80, 82, 84, 86]
};

// ─────────────────────────────────────────────────────────────────────────────
// 11. LIFECYCLE STAGES  (7)
// ─────────────────────────────────────────────────────────────────────────────
window.AppData.lifecycleStages = [
  {
    id: 1, name: 'Create', nameTr: 'Oluşturma', icon: '1',
    description: 'Data is generated, collected, or imported into the organization. Classification and ownership are assigned at creation.',
    descriptionTr: 'Veri oluşturulur, toplanır veya organizasyona aktarılır. Oluşturma aşamasında sınıflandırma ve sahiplik atanır.',
    policies: ['Otomatik sınıflandırma', 'Veri sahipliği atama', 'Aydınlatma metni sunumu'],
    metrics: { dailyCreated: 145, classifiedAtCreation: 0.72, avgClassificationTime: '2.3 saat' }
  },
  {
    id: 2, name: 'Store', nameTr: 'Saklama', icon: '2',
    description: 'Data is stored securely with appropriate encryption, access controls, and backup mechanisms.',
    descriptionTr: 'Veri uygun şifreleme, erişim kontrolü ve yedekleme mekanizmalarıyla güvenli şekilde saklanır.',
    policies: ['Şifreleme politikası', 'Yedekleme takvimi', 'Erişim kontrolü'],
    metrics: { totalStoredTB: 24.7, encryptedPercent: 0.85, backupSuccess: 0.997 }
  },
  {
    id: 3, name: 'Use', nameTr: 'Kullanım', icon: '3',
    description: 'Data is accessed, processed, and utilized for business operations with proper authorization.',
    descriptionTr: 'Veri uygun yetkilendirme ile iş operasyonları için erişilir, işlenir ve kullanılır.',
    policies: ['Erişim yetkilendirme', 'Kullanım loglama', 'DLP izleme'],
    metrics: { dailyAccesses: 3420, authorizedPercent: 0.98, avgResponseMs: 145 }
  },
  {
    id: 4, name: 'Share', nameTr: 'Paylaşım', icon: '4',
    description: 'Data is shared internally or externally with appropriate controls, encryption, and audit trails.',
    descriptionTr: 'Veri uygun kontroller, şifreleme ve denetim izleriyle dahili veya harici olarak paylaşılır.',
    policies: ['Dış paylaşım onayı', 'Veri aktarım şifreleme', 'NDA gerekliliği'],
    metrics: { dailyShares: 280, externalShares: 45, encryptedShares: 0.92 }
  },
  {
    id: 5, name: 'Archive', nameTr: 'Arşivleme', icon: '5',
    description: 'Inactive data is moved to long-term storage with maintained integrity and retrievability.',
    descriptionTr: 'Aktif olmayan veriler bütünlük ve erişilebilirlik korunarak uzun vadeli depolamaya taşınır.',
    policies: ['Arşivleme kriterleri', 'Bütünlük doğrulama', 'Erişim kısıtlama'],
    metrics: { archivedTB: 18.3, retrievalTimeSec: 45, integrityChecks: 'Aylık' }
  },
  {
    id: 6, name: 'Retain', nameTr: 'Saklama Süresi', icon: '6',
    description: 'Data is kept for the legally required or business-necessary retention period with monitoring.',
    descriptionTr: 'Veri yasal veya iş gereksinimi doğrultusundaki saklama süresi boyunca izleme ile tutulur.',
    policies: ['Saklama süreleri tablosu', 'Yasal zorunluluk takibi', 'Süre aşımı uyarısı'],
    metrics: { avgRetentionYears: 5.2, overdueItems: 342, complianceRate: 0.88 }
  },
  {
    id: 7, name: 'Dispose', nameTr: 'İmha', icon: '7',
    description: 'Data is securely destroyed or anonymized when retention period expires or upon legitimate request.',
    descriptionTr: 'Saklama süresi dolduğunda veya meşru talep üzerine veri güvenli şekilde yok edilir veya anonimleştirilir.',
    policies: ['Güvenli imha prosedürü', 'İmha sertifikası', 'Yedeklerden silme'],
    metrics: { monthlyDisposed: 890, certifiedDisposal: 0.95, avgDisposalDays: 3.2 }
  }
];

// ─────────────────────────────────────────────────────────────────────────────
// 12. CLASSIFICATION KEYWORDS
// ─────────────────────────────────────────────────────────────────────────────
window.AppData.classificationKeywords = {
  restricted: [
    'TCKN', 'T.C. Kimlik', 'kimlik numarası', 'IBAN', 'kredi kartı', 'credit card',
    'SSN', 'password', 'şifre', 'gizli', 'sır', 'trade secret', 'top secret',
    'restricted', 'son derece gizli', 'nüfus cüzdanı', 'pasaport numarası',
    'biyometrik', 'biometric', 'sağlık raporu', 'health record'
  ],
  confidential: [
    'müşteri', 'customer', 'maaş', 'salary', 'bütçe', 'budget', 'finansal', 'financial',
    'sözleşme', 'contract', 'NDA', 'internal only', 'confidential', 'gizlilik',
    'bordro', 'payroll', 'denetim', 'audit', 'patent', 'strateji', 'strategy',
    'fiyat', 'price', 'M&A', 'birleşme', 'satın alma'
  ],
  internal: [
    'toplantı', 'meeting', 'proje', 'project', 'plan', 'taslak', 'draft', 'internal',
    'rapor', 'report', 'not', 'note', 'eğitim', 'training', 'sprint', 'envanter',
    'inventory', 'politika', 'policy', 'prosedür', 'procedure'
  ],
  public: [
    'basın', 'press', 'duyuru', 'announcement', 'tanıtım', 'marketing', 'blog',
    'haber', 'news', 'açık kaynak', 'open source', 'public', 'kamuoyu',
    'sosyal medya', 'social media', 'reklam', 'advertisement'
  ]
};

console.log('[AppData] Enterprise governance dataset loaded — ' +
  window.AppData.documents.length + ' documents, ' +
  window.AppData.employees.length + ' employees, ' +
  window.AppData.riskRegister.length + ' risks, ' +
  window.AppData.activityLog.length + ' log entries');

/* ═══════════════════════════════════════════════════════════════════════════════
 *  Enterprise Information Governance — KVKK / GDPR Compliance Engine
 *  compliance.js  |  v1.0.0
 *  Attach to window.Compliance
 * ═══════════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  const STORAGE_KEY = 'eig_compliance_state';
  const AUDIT_KEY   = 'eig_audit_log';

  /* ─── Priority Weights ───────────────────────────────────────────────────── */
  const PRIORITY_WEIGHT = { Critical: 3, High: 2, Medium: 1.5, Low: 1 };
  const STATUS_SCORE    = { Compliant: 1, Partial: 0.5, Non_Compliant: 0, Not_Started: 0 };

  /* ─── Default KVKK Items ─────────────────────────────────────────────────── */
  const DEFAULT_KVKK = [
    {
      id: 'KVKK-01', article: 'Art. 4',
      title: 'Veri Sorumlusu Kaydı / Data Controller Registration',
      titleTR: 'VERBİS Kaydı',
      description: 'Register with the Data Controllers Registry (VERBİS) as required by KVKK.',
      descriptionTR: 'KVKK kapsamında Veri Sorumluları Siciline (VERBİS) kayıt yükümlülüğü.',
      priority: 'Critical',
      status: 'Not_Started',
      category: 'Registration',
      gdprMapping: 'GDPR-04',
      remediation: {
        en: 'Complete VERBİS registration at verbis.kvkk.gov.tr. Assign a Data Controller representative. Ensure all data processing activities are documented in the registry.',
        tr: 'verbis.kvkk.gov.tr adresinden VERBİS kaydını tamamlayın. Veri Sorumlusu temsilcisi atayın. Tüm veri işleme faaliyetlerinin sicilde belgelenmesini sağlayın.',
      },
      penaltyTRY: { min: 40000, max: 1000000 },
    },
    {
      id: 'KVKK-02', article: 'Art. 5',
      title: 'Lawful Basis for Processing',
      titleTR: 'Kişisel Verilerin İşlenme Şartları',
      description: 'Establish and document lawful basis for each data processing activity under KVKK Article 5.',
      descriptionTR: 'KVKK Madde 5 kapsamında her veri işleme faaliyeti için hukuki dayanak belirlenmesi ve belgelenmesi.',
      priority: 'Critical',
      status: 'Not_Started',
      category: 'Legal Basis',
      gdprMapping: 'GDPR-01',
      remediation: {
        en: 'Map each processing activity to a lawful basis (explicit consent, legal obligation, legitimate interest, etc.). Document in a processing activities register. Review annually.',
        tr: 'Her işleme faaliyetini bir hukuki dayanakla eşleştirin (açık rıza, yasal zorunluluk, meşru menfaat vb.). İşleme faaliyetleri kaydında belgelendirin. Yıllık olarak gözden geçirin.',
      },
      penaltyTRY: { min: 50000, max: 1500000 },
    },
    {
      id: 'KVKK-03', article: 'Art. 6',
      title: 'Special Categories of Personal Data',
      titleTR: 'Özel Nitelikli Kişisel Verilerin İşlenmesi',
      description: 'Implement additional safeguards for processing sensitive data (health, biometric, religious, etc.).',
      descriptionTR: 'Hassas verilerin (sağlık, biyometrik, din vb.) işlenmesi için ek güvenceler uygulanması.',
      priority: 'Critical',
      status: 'Not_Started',
      category: 'Sensitive Data',
      gdprMapping: 'GDPR-02',
      remediation: {
        en: 'Identify all special category data. Obtain explicit consent where required. Implement enhanced encryption and access controls. Maintain separate processing records.',
        tr: 'Tüm özel nitelikli verileri belirleyin. Gerektiğinde açık rıza alın. Gelişmiş şifreleme ve erişim kontrolleri uygulayın. Ayrı işleme kayıtları tutun.',
      },
      penaltyTRY: { min: 75000, max: 1500000 },
    },
    {
      id: 'KVKK-04', article: 'Art. 10',
      title: 'Aydınlatma Yükümlülüğü / Duty to Inform',
      titleTR: 'Aydınlatma Yükümlülüğü',
      description: 'Provide clear privacy notices to data subjects at the point of data collection.',
      descriptionTR: 'Veri toplama noktasında ilgili kişilere açık ve anlaşılır aydınlatma metni sunulması.',
      priority: 'Critical',
      status: 'Not_Started',
      category: 'Transparency',
      gdprMapping: 'GDPR-05',
      remediation: {
        en: 'Draft and deploy privacy notices compliant with Art.10 requirements. Include data controller identity, processing purposes, data recipients, retention periods, and data subject rights. Provide in both Turkish and English.',
        tr: 'Madde 10 gerekliliklerine uygun aydınlatma metinleri hazırlayın ve yayınlayın. Veri sorumlusu kimliği, işleme amaçları, veri alıcıları, saklama süreleri ve ilgili kişi haklarını ekleyin. Türkçe ve İngilizce olarak sunun.',
      },
      penaltyTRY: { min: 25000, max: 500000 },
    },
    {
      id: 'KVKK-05', article: 'Art. 11',
      title: 'Data Subject Rights',
      titleTR: 'İlgili Kişinin Hakları',
      description: 'Implement mechanisms to handle data subject access, rectification, erasure, and objection requests.',
      descriptionTR: 'İlgili kişilerin erişim, düzeltme, silme ve itiraz taleplerini karşılayacak mekanizmaların oluşturulması.',
      priority: 'High',
      status: 'Not_Started',
      category: 'Rights Management',
      gdprMapping: 'GDPR-06',
      remediation: {
        en: 'Establish a formal DSR (Data Subject Request) handling process. Create intake forms, assign response team, implement 30-day SLA tracking. Document all requests and responses.',
        tr: 'Resmi bir İlgili Kişi Başvuru süreci oluşturun. Başvuru formları hazırlayın, yanıt ekibi atayın, 30 günlük SLA takibi uygulayın. Tüm talepleri ve yanıtları belgelendirin.',
      },
      penaltyTRY: { min: 25000, max: 1000000 },
    },
    {
      id: 'KVKK-06', article: 'Art. 12',
      title: 'Data Security Measures',
      titleTR: 'Veri Güvenliği Tedbirleri',
      description: 'Implement appropriate technical and organizational measures to protect personal data.',
      descriptionTR: 'Kişisel verilerin korunması için uygun teknik ve idari tedbirlerin alınması.',
      priority: 'Critical',
      status: 'Not_Started',
      category: 'Security',
      gdprMapping: 'GDPR-07',
      remediation: {
        en: 'Conduct security risk assessment. Implement encryption (at-rest & in-transit), access controls, logging, vulnerability scanning. Establish an information security policy. Train all staff.',
        tr: 'Güvenlik risk değerlendirmesi yapın. Şifreleme (durağan ve aktarım), erişim kontrolleri, günlükleme, zafiyet taraması uygulayın. Bilgi güvenliği politikası oluşturun. Tüm personeli eğitin.',
      },
      penaltyTRY: { min: 50000, max: 1500000 },
    },
    {
      id: 'KVKK-07', article: 'Art. 7',
      title: 'Data Retention & Deletion Policy',
      titleTR: 'Veri Saklama ve İmha Politikası',
      description: 'Define retention periods and implement systematic data deletion/anonymization procedures.',
      descriptionTR: 'Saklama sürelerinin belirlenmesi ve sistematik veri silme/anonimleştirme prosedürlerinin uygulanması.',
      priority: 'High',
      status: 'Not_Started',
      category: 'Data Lifecycle',
      gdprMapping: 'GDPR-08',
      remediation: {
        en: 'Create a data retention schedule mapping each data category to its retention period. Implement automated deletion workflows. Document the Destruction, Deletion, and Anonymization Policy per KVKK regulations.',
        tr: 'Her veri kategorisini saklama süresiyle eşleştiren bir veri saklama çizelgesi oluşturun. Otomatik silme iş akışları uygulayın. KVKK düzenlemeleri kapsamında Yok Etme, Silme ve Anonimleştirme Politikasını belgelendirin.',
      },
      penaltyTRY: { min: 25000, max: 1000000 },
    },
    {
      id: 'KVKK-08', article: 'Art. 9',
      title: 'Cross-Border Data Transfer',
      titleTR: 'Kişisel Verilerin Yurt Dışına Aktarılması',
      description: 'Ensure lawful transfer of personal data outside of Turkey with appropriate safeguards.',
      descriptionTR: 'Kişisel verilerin uygun güvencelerle Türkiye dışına yasal olarak aktarılmasının sağlanması.',
      priority: 'High',
      status: 'Not_Started',
      category: 'Data Transfer',
      gdprMapping: 'GDPR-09',
      remediation: {
        en: 'Identify all cross-border data flows. Obtain explicit consent or ensure adequate protection in the receiving country. Execute binding undertakings approved by the KVKK Board. Review cloud service provider locations.',
        tr: 'Tüm sınır ötesi veri akışlarını belirleyin. Açık rıza alın veya alıcı ülkede yeterli korumanın sağlandığından emin olun. KVKK Kurulu tarafından onaylanmış bağlayıcı taahhütnameleri yürütün. Bulut hizmet sağlayıcı konumlarını gözden geçirin.',
      },
      penaltyTRY: { min: 50000, max: 1500000 },
    },
    {
      id: 'KVKK-09', article: 'Art. 12',
      title: 'Data Breach Notification',
      titleTR: 'Veri İhlali Bildirimi',
      description: 'Establish a data breach notification process (72 hours to KVKK Board, without delay to data subjects).',
      descriptionTR: 'Veri ihlali bildirim sürecinin oluşturulması (KVKK Kuruluna 72 saat, ilgili kişilere gecikmeksizin).',
      priority: 'Critical',
      status: 'Not_Started',
      category: 'Incident Response',
      gdprMapping: 'GDPR-10',
      remediation: {
        en: 'Create a data breach response plan. Define escalation matrix, notification templates, and communication channels. Conduct tabletop exercises quarterly. Ensure 72-hour notification capability.',
        tr: 'Veri ihlali müdahale planı oluşturun. Eskalasyon matrisi, bildirim şablonları ve iletişim kanallarını tanımlayın. Üç ayda bir masa başı tatbikatlar yapın. 72 saatlik bildirim kapasitesini sağlayın.',
      },
      penaltyTRY: { min: 50000, max: 1500000 },
    },
    {
      id: 'KVKK-10', article: 'Art. 5-6',
      title: 'Consent Management',
      titleTR: 'Açık Rıza Yönetimi',
      description: 'Implement proper consent collection, recording, and withdrawal mechanisms.',
      descriptionTR: 'Uygun rıza toplama, kaydetme ve geri çekme mekanizmalarının uygulanması.',
      priority: 'High',
      status: 'Not_Started',
      category: 'Consent',
      gdprMapping: 'GDPR-03',
      remediation: {
        en: 'Deploy a Consent Management Platform. Ensure consent is freely given, specific, informed, and explicit. Implement easy withdrawal mechanisms. Version-control consent texts and maintain audit trails.',
        tr: 'Rıza Yönetim Platformu kurun. Rızanın özgür irade, belirli, bilgilendirilmiş ve açık olmasını sağlayın. Kolay geri çekme mekanizmaları uygulayın. Rıza metinlerini versiyonlayın ve denetim izleri tutun.',
      },
      penaltyTRY: { min: 25000, max: 1000000 },
    },
    {
      id: 'KVKK-11', article: 'Art. 12',
      title: 'Data Processing Inventory',
      titleTR: 'Kişisel Veri İşleme Envanteri',
      description: 'Maintain a comprehensive inventory of all personal data processing activities.',
      descriptionTR: 'Tüm kişisel veri işleme faaliyetlerinin kapsamlı bir envanterinin tutulması.',
      priority: 'High',
      status: 'Not_Started',
      category: 'Documentation',
      gdprMapping: 'GDPR-04',
      remediation: {
        en: 'Create a detailed processing activities inventory covering: data categories, purposes, legal bases, recipients, retention periods, and security measures for each processing activity.',
        tr: 'Her işleme faaliyeti için veri kategorileri, amaçlar, hukuki dayanaklar, alıcılar, saklama süreleri ve güvenlik tedbirlerini kapsayan detaylı bir işleme faaliyetleri envanteri oluşturun.',
      },
      penaltyTRY: { min: 25000, max: 500000 },
    },
    {
      id: 'KVKK-12', article: 'General',
      title: 'Staff Training & Awareness',
      titleTR: 'Personel Eğitimi ve Farkındalık',
      description: 'Conduct regular data protection training for all employees.',
      descriptionTR: 'Tüm çalışanlar için düzenli veri koruma eğitimi düzenlenmesi.',
      priority: 'Medium',
      status: 'Not_Started',
      category: 'Training',
      gdprMapping: 'GDPR-11',
      remediation: {
        en: 'Develop a data protection training program. Conduct annual mandatory training sessions. Test comprehension and maintain training records. Include specific KVKK obligations.',
        tr: 'Veri koruma eğitim programı geliştirin. Yıllık zorunlu eğitim oturumları düzenleyin. Anlama düzeyini test edin ve eğitim kayıtlarını tutun. Spesifik KVKK yükümlülüklerini dahil edin.',
      },
      penaltyTRY: { min: 10000, max: 250000 },
    },
    {
      id: 'KVKK-13', article: 'Art. 10',
      title: 'Data Processor Agreements',
      titleTR: 'Veri İşleyen Sözleşmeleri',
      description: 'Ensure written agreements with all data processors defining responsibilities and obligations.',
      descriptionTR: 'Tüm veri işleyenlerle sorumlulukları ve yükümlülükleri belirleyen yazılı sözleşmelerin sağlanması.',
      priority: 'High',
      status: 'Not_Started',
      category: 'Contracts',
      gdprMapping: 'GDPR-12',
      remediation: {
        en: 'Identify all data processors. Draft Data Processing Agreements (DPAs) covering: scope, duration, data categories, security measures, sub-processor rules, breach notification, and audit rights.',
        tr: 'Tüm veri işleyenleri belirleyin. Kapsam, süre, veri kategorileri, güvenlik tedbirleri, alt işleyen kuralları, ihlal bildirimi ve denetim haklarını içeren Veri İşleme Sözleşmeleri (DPA) hazırlayın.',
      },
      penaltyTRY: { min: 25000, max: 500000 },
    },
    {
      id: 'KVKK-14', article: 'Art. 12',
      title: 'Data Protection Impact Assessment',
      titleTR: 'Veri Koruma Etki Değerlendirmesi',
      description: 'Conduct DPIAs for high-risk data processing activities.',
      descriptionTR: 'Yüksek riskli veri işleme faaliyetleri için Veri Koruma Etki Değerlendirmesi yapılması.',
      priority: 'Medium',
      status: 'Not_Started',
      category: 'Risk Assessment',
      gdprMapping: 'GDPR-13',
      remediation: {
        en: 'Develop a DPIA methodology. Identify processing activities requiring DPIA (automated profiling, large-scale sensitive data, systematic monitoring). Conduct and document assessments. Implement mitigating controls.',
        tr: 'DPIA metodolojisi geliştirin. DPIA gerektiren işleme faaliyetlerini belirleyin (otomatik profilleme, büyük ölçekli hassas veri, sistematik izleme). Değerlendirmeleri yapın ve belgelendirin. Azaltıcı kontroller uygulayın.',
      },
      penaltyTRY: { min: 10000, max: 500000 },
    },
    {
      id: 'KVKK-15', article: 'General',
      title: 'Data Protection Officer Appointment',
      titleTR: 'İrtibat Kişisi Atanması',
      description: 'Appoint a qualified contact person / DPO for data protection matters.',
      descriptionTR: 'Veri koruma konularında nitelikli irtibat kişisi / DPO atanması.',
      priority: 'Medium',
      status: 'Not_Started',
      category: 'Governance',
      gdprMapping: 'GDPR-14',
      remediation: {
        en: 'Designate a KVKK Contact Person (İrtibat Kişisi) and register with VERBİS. Define DPO responsibilities, ensure independence, and provide adequate resources. Consider DPO certification.',
        tr: 'KVKK İrtibat Kişisi belirleyin ve VERBİS\'e kaydedin. DPO sorumluluklarını tanımlayın, bağımsızlığı sağlayın ve yeterli kaynakları temin edin. DPO sertifikasyonunu değerlendirin.',
      },
      penaltyTRY: { min: 25000, max: 500000 },
    },
  ];

  /* ─── Default GDPR Items ─────────────────────────────────────────────────── */
  const DEFAULT_GDPR = [
    {
      id: 'GDPR-01', article: 'Art. 6',
      title: 'Lawfulness of Processing',
      description: 'Identify and document a lawful basis for each processing activity (consent, contract, legal obligation, vital interests, public task, legitimate interest).',
      priority: 'Critical', status: 'Not_Started', category: 'Legal Basis', kvkkMapping: 'KVKK-02',
      remediation: {
        en: 'Conduct a lawful basis assessment for each processing activity. Document in Records of Processing Activities (ROPA). Implement a Legitimate Interest Assessment (LIA) where applicable.',
        tr: 'Her işleme faaliyeti için hukuki dayanak değerlendirmesi yapın. İşleme Faaliyetleri Kaydına (ROPA) belgeleyin. Uygun olan durumlarda Meşru Menfaat Değerlendirmesi (LIA) uygulayın.',
      },
      penaltyEUR: { max: 20000000, percentRevenue: 4 },
    },
    {
      id: 'GDPR-02', article: 'Art. 9',
      title: 'Special Category Data Processing',
      description: 'Implement strict controls and explicit consent for processing of special categories of personal data.',
      priority: 'Critical', status: 'Not_Started', category: 'Sensitive Data', kvkkMapping: 'KVKK-03',
      remediation: {
        en: 'Identify all Art.9 data. Implement explicit consent mechanisms or identify an alternative derogation. Apply data minimization, pseudonymization, and enhanced encryption.',
        tr: 'Tüm Madde 9 verilerini belirleyin. Açık rıza mekanizmaları uygulayın veya alternatif istisna belirleyin. Veri minimizasyonu, takma adlandırma ve gelişmiş şifreleme uygulayın.',
      },
      penaltyEUR: { max: 20000000, percentRevenue: 4 },
    },
    {
      id: 'GDPR-03', article: 'Art. 7',
      title: 'Conditions for Consent',
      description: 'Ensure consent is freely given, specific, informed, and unambiguous. Implement granular consent with easy withdrawal.',
      priority: 'High', status: 'Not_Started', category: 'Consent', kvkkMapping: 'KVKK-10',
      remediation: {
        en: 'Implement a Consent Management Platform (CMP). Provide granular consent options. Ensure clear withdrawal mechanisms. Maintain consent receipts and version history.',
        tr: 'Rıza Yönetim Platformu (CMP) uygulayın. Ayrıntılı rıza seçenekleri sunun. Açık geri çekme mekanizmaları sağlayın. Rıza belgelerini ve versiyon geçmişini tutun.',
      },
      penaltyEUR: { max: 20000000, percentRevenue: 4 },
    },
    {
      id: 'GDPR-04', article: 'Art. 30',
      title: 'Records of Processing Activities',
      description: 'Maintain comprehensive records of all processing activities (ROPA).',
      priority: 'High', status: 'Not_Started', category: 'Documentation', kvkkMapping: 'KVKK-11',
      remediation: {
        en: 'Create a ROPA template per Art.30. Document: purposes, data categories, recipients, transfers, retention, and security measures. Assign ownership and review quarterly.',
        tr: 'Madde 30\'a uygun ROPA şablonu oluşturun. Belgelendirin: amaçlar, veri kategorileri, alıcılar, aktarımlar, saklama süreleri ve güvenlik tedbirleri. Sahiplik atayın ve üç ayda bir gözden geçirin.',
      },
      penaltyEUR: { max: 10000000, percentRevenue: 2 },
    },
    {
      id: 'GDPR-05', article: 'Art. 13-14',
      title: 'Right to Information / Privacy Notices',
      description: 'Provide transparent privacy notices meeting Art.13/14 requirements.',
      priority: 'Critical', status: 'Not_Started', category: 'Transparency', kvkkMapping: 'KVKK-04',
      remediation: {
        en: 'Audit all data collection points. Draft layered privacy notices (concise, transparent, accessible). Include: controller identity, DPO contact, purposes, legal basis, recipients, transfers, retention, and rights.',
        tr: 'Tüm veri toplama noktalarını denetleyin. Katmanlı gizlilik bildirimleri hazırlayın. Dahil edin: veri sorumlusu kimliği, DPO iletişim, amaçlar, hukuki dayanak, alıcılar, aktarımlar, saklama ve haklar.',
      },
      penaltyEUR: { max: 20000000, percentRevenue: 4 },
    },
    {
      id: 'GDPR-06', article: 'Art. 15-22',
      title: 'Data Subject Rights',
      description: 'Implement processes for all data subject rights: access, rectification, erasure, restriction, portability, objection, automated decision-making.',
      priority: 'High', status: 'Not_Started', category: 'Rights Management', kvkkMapping: 'KVKK-05',
      remediation: {
        en: 'Implement a DSR management portal. Establish identity verification procedures. Create response templates for each right. Track 30-day response deadline. Implement data portability in machine-readable formats.',
        tr: 'DSR yönetim portalı uygulayın. Kimlik doğrulama prosedürleri oluşturun. Her hak için yanıt şablonları oluşturun. 30 günlük yanıt süresini takip edin. Makine tarafından okunabilir formatlarda veri taşınabilirliği uygulayın.',
      },
      penaltyEUR: { max: 20000000, percentRevenue: 4 },
    },
    {
      id: 'GDPR-07', article: 'Art. 32',
      title: 'Security of Processing',
      description: 'Implement appropriate technical and organizational security measures including encryption, pseudonymization, and regular testing.',
      priority: 'Critical', status: 'Not_Started', category: 'Security', kvkkMapping: 'KVKK-06',
      remediation: {
        en: 'Implement AES-256 encryption (at rest and in transit). Deploy role-based access controls. Conduct annual penetration testing. Establish security incident management procedures. Implement data pseudonymization where feasible.',
        tr: 'AES-256 şifreleme (durağan ve aktarım) uygulayın. Rol tabanlı erişim kontrolleri dağıtın. Yıllık penetrasyon testi yapın. Güvenlik olayı yönetim prosedürleri oluşturun. Mümkün olan yerlerde veri takma adlandırma uygulayın.',
      },
      penaltyEUR: { max: 10000000, percentRevenue: 2 },
    },
    {
      id: 'GDPR-08', article: 'Art. 5(1)(e)',
      title: 'Storage Limitation / Data Retention',
      description: 'Define and enforce retention periods. Implement automated deletion and anonymization.',
      priority: 'High', status: 'Not_Started', category: 'Data Lifecycle', kvkkMapping: 'KVKK-07',
      remediation: {
        en: 'Develop a data retention policy with schedules per data category. Implement automated retention management. Conduct quarterly reviews and purge expired data. Document retention exceptions.',
        tr: 'Veri kategorisi başına çizelgeler içeren veri saklama politikası geliştirin. Otomatik saklama yönetimi uygulayın. Üç aylık incelemeler yapın ve süresi dolmuş verileri temizleyin. Saklama istisnalarını belgelendirin.',
      },
      penaltyEUR: { max: 20000000, percentRevenue: 4 },
    },
    {
      id: 'GDPR-09', article: 'Art. 44-49',
      title: 'International Data Transfers',
      description: 'Ensure lawful cross-border data transfers using SCCs, BCRs, adequacy decisions, or derogations.',
      priority: 'High', status: 'Not_Started', category: 'Data Transfer', kvkkMapping: 'KVKK-08',
      remediation: {
        en: 'Map all international data flows. Implement Standard Contractual Clauses (SCCs) or Binding Corporate Rules (BCRs). Conduct Transfer Impact Assessments (TIAs). Monitor adequacy decisions.',
        tr: 'Tüm uluslararası veri akışlarını haritalayın. Standart Sözleşme Maddeleri (SCC) veya Bağlayıcı Kurumsal Kurallar (BCR) uygulayın. Transfer Etki Değerlendirmeleri (TIA) yapın. Yeterlilik kararlarını izleyin.',
      },
      penaltyEUR: { max: 20000000, percentRevenue: 4 },
    },
    {
      id: 'GDPR-10', article: 'Art. 33-34',
      title: 'Data Breach Notification',
      description: 'Notify supervisory authority within 72 hours and affected data subjects without undue delay for high-risk breaches.',
      priority: 'Critical', status: 'Not_Started', category: 'Incident Response', kvkkMapping: 'KVKK-09',
      remediation: {
        en: 'Develop a breach detection and response plan. Define severity classification matrix. Prepare notification templates for DPA and data subjects. Conduct bi-annual incident simulations. Maintain breach register per Art.33(5).',
        tr: 'İhlal tespit ve müdahale planı geliştirin. Ciddiyet sınıflandırma matrisi tanımlayın. DPA ve ilgili kişiler için bildirim şablonları hazırlayın. Altı aylık olay simülasyonları yapın. Madde 33(5) uyarınca ihlal kaydı tutun.',
      },
      penaltyEUR: { max: 10000000, percentRevenue: 2 },
    },
    {
      id: 'GDPR-11', article: 'Art. 39(1)(b)',
      title: 'Staff Training & Awareness',
      description: 'Ensure all staff involved in data processing receive appropriate training.',
      priority: 'Medium', status: 'Not_Started', category: 'Training', kvkkMapping: 'KVKK-12',
      remediation: {
        en: 'Design role-based training program. Conduct annual mandatory training and new-hire onboarding. Test comprehension with assessments. Maintain training logs for accountability.',
        tr: 'Rol bazlı eğitim programı tasarlayın. Yıllık zorunlu eğitim ve yeni işe alımlarda oryantasyon düzenleyin. Değerlendirmelerle anlama düzeyini test edin. Hesap verebilirlik için eğitim kayıtlarını tutun.',
      },
      penaltyEUR: { max: 10000000, percentRevenue: 2 },
    },
    {
      id: 'GDPR-12', article: 'Art. 28',
      title: 'Data Processor Agreements',
      description: 'Ensure binding agreements with all processors covering Art.28 requirements.',
      priority: 'High', status: 'Not_Started', category: 'Contracts', kvkkMapping: 'KVKK-13',
      remediation: {
        en: 'Audit all processor relationships. Draft Art.28-compliant DPAs. Include: subject matter, duration, nature, purpose, data types, controller obligations, processor obligations, sub-processing controls, audit rights.',
        tr: 'Tüm işleyici ilişkilerini denetleyin. Madde 28 uyumlu DPA\'lar hazırlayın. Dahil edin: konu, süre, nitelik, amaç, veri türleri, veri sorumlusu yükümlülükleri, işleyici yükümlülükleri, alt işleme kontrolleri, denetim hakları.',
      },
      penaltyEUR: { max: 10000000, percentRevenue: 2 },
    },
    {
      id: 'GDPR-13', article: 'Art. 35',
      title: 'Data Protection Impact Assessment (DPIA)',
      description: 'Conduct DPIAs for processing likely to result in high risk to individuals.',
      priority: 'Medium', status: 'Not_Started', category: 'Risk Assessment', kvkkMapping: 'KVKK-14',
      remediation: {
        en: 'Develop DPIA process and templates. Screen all new processing for DPIA triggers. Conduct full DPIAs for high-risk processing. Consult DPO and supervisory authority when required.',
        tr: 'DPIA süreç ve şablonlarını geliştirin. Tüm yeni işlemeleri DPIA tetikleyicileri için tarayın. Yüksek riskli işlemeler için tam DPIA yapın. Gerektiğinde DPO ve denetim otoritesine danışın.',
      },
      penaltyEUR: { max: 10000000, percentRevenue: 2 },
    },
    {
      id: 'GDPR-14', article: 'Art. 37-39',
      title: 'Data Protection Officer',
      description: 'Appoint a DPO where required. Ensure independence, resources, and direct reporting to senior management.',
      priority: 'Medium', status: 'Not_Started', category: 'Governance', kvkkMapping: 'KVKK-15',
      remediation: {
        en: 'Assess whether DPO appointment is mandatory. Appoint qualified DPO with expert knowledge of data protection. Ensure DPO independence, confidentiality, and adequate resources. Publish DPO contact details.',
        tr: 'DPO atamasının zorunlu olup olmadığını değerlendirin. Veri koruma uzmanlık bilgisine sahip nitelikli DPO atayın. DPO bağımsızlığı, gizliliği ve yeterli kaynakları sağlayın. DPO iletişim bilgilerini yayınlayın.',
      },
      penaltyEUR: { max: 10000000, percentRevenue: 2 },
    },
    {
      id: 'GDPR-15', article: 'Art. 25',
      title: 'Data Protection by Design & Default',
      description: 'Integrate data protection principles into system design and ensure privacy-friendly default settings.',
      priority: 'High', status: 'Not_Started', category: 'Architecture',
      remediation: {
        en: 'Incorporate Privacy by Design into SDLC. Implement data minimization by default. Conduct Privacy Engineering Reviews for new systems. Apply pseudonymization and aggregation where possible.',
        tr: 'SDLC\'ye Tasarımla Gizlilik ilkesini dahil edin. Varsayılan olarak veri minimizasyonu uygulayın. Yeni sistemler için Gizlilik Mühendisliği İncelemeleri yapın. Mümkün olan yerlerde takma adlandırma ve toplama uygulayın.',
      },
      penaltyEUR: { max: 10000000, percentRevenue: 2 },
    },
  ];

  /* ─── State ──────────────────────────────────────────────────────────────── */
  let state = {
    kvkk: [],
    gdpr: [],
    remediations: {},  // id → { status, owner, dueDate, notes, startedAt, updatedAt }
    companyRevenue: 50000000,  // default €50M for penalty calculation
    initialized: false,
  };

  let auditLog = [];

  /* ─── Helper: Deep clone ─────────────────────────────────────────────────── */
  function clone(obj) { return JSON.parse(JSON.stringify(obj)); }

  /* ─── Helper: Timestamp ──────────────────────────────────────────────────── */
  function now() { return new Date().toISOString(); }

  /* ═══════════════════════════════════════════════════════════════════════════
   *  Core Functions
   * ═══════════════════════════════════════════════════════════════════════════ */

  function init() {
    /* Try loading from localStorage */
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        /* Merge: use saved statuses but keep default metadata up to date */
        state.kvkk = clone(DEFAULT_KVKK).map(item => {
          const saved_item = parsed.kvkk && parsed.kvkk.find(s => s.id === item.id);
          if (saved_item) item.status = saved_item.status;
          return item;
        });
        state.gdpr = clone(DEFAULT_GDPR).map(item => {
          const saved_item = parsed.gdpr && parsed.gdpr.find(s => s.id === item.id);
          if (saved_item) item.status = saved_item.status;
          return item;
        });
        state.remediations = parsed.remediations || {};
        if (parsed.companyRevenue) state.companyRevenue = parsed.companyRevenue;
      } else {
        state.kvkk = clone(DEFAULT_KVKK);
        state.gdpr = clone(DEFAULT_GDPR);
      }
    } catch (e) {
      console.warn('Compliance: could not load saved state, using defaults.', e);
      state.kvkk = clone(DEFAULT_KVKK);
      state.gdpr = clone(DEFAULT_GDPR);
    }

    /* Load audit log */
    try {
      const savedLog = localStorage.getItem(AUDIT_KEY);
      if (savedLog) auditLog = JSON.parse(savedLog);
    } catch (e) {
      auditLog = [];
    }

    /* Fallback: if AppData provides items, merge them */
    if (typeof window !== 'undefined' && window.AppData) {
      if (window.AppData.kvkkItems) {
        window.AppData.kvkkItems.forEach(ext => {
          if (!state.kvkk.find(k => k.id === ext.id)) {
            state.kvkk.push(Object.assign({}, ext, { status: ext.status || 'Not_Started' }));
          }
        });
      }
      if (window.AppData.gdprItems) {
        window.AppData.gdprItems.forEach(ext => {
          if (!state.gdpr.find(g => g.id === ext.id)) {
            state.gdpr.push(Object.assign({}, ext, { status: ext.status || 'Not_Started' }));
          }
        });
      }
      if (window.AppData.companyRevenue) {
        state.companyRevenue = window.AppData.companyRevenue;
      }
    }

    state.initialized = true;
    logEvent('SYSTEM_INIT', { message: 'Compliance engine initialized', kvkkCount: state.kvkk.length, gdprCount: state.gdpr.length });
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        kvkk: state.kvkk.map(i => ({ id: i.id, status: i.status })),
        gdpr: state.gdpr.map(i => ({ id: i.id, status: i.status })),
        remediations: state.remediations,
        companyRevenue: state.companyRevenue,
      }));
      localStorage.setItem(AUDIT_KEY, JSON.stringify(auditLog));
    } catch (e) {
      console.warn('Compliance: could not save state.', e);
    }
  }

  /* ═══════════════════════════════════════════════════════════════════════════
   *  Toggle Item Status
   * ═══════════════════════════════════════════════════════════════════════════ */
  function toggleItem(framework, itemId, newStatus) {
    if (!state.initialized) init();
    const validStatuses = ['Compliant', 'Partial', 'Non_Compliant', 'Not_Started'];
    if (!validStatuses.includes(newStatus)) {
      console.error(`Invalid status: ${newStatus}. Must be one of: ${validStatuses.join(', ')}`);
      return false;
    }

    const list = framework === 'kvkk' ? state.kvkk : state.gdpr;
    const item = list.find(i => i.id === itemId);
    if (!item) {
      console.error(`Item ${itemId} not found in ${framework}.`);
      return false;
    }

    const oldStatus = item.status;
    item.status = newStatus;

    /* Update remediation tracking */
    if (newStatus === 'Non_Compliant' || newStatus === 'Partial') {
      if (!state.remediations[itemId]) {
        state.remediations[itemId] = {
          status: 'Open',
          owner: null,
          dueDate: null,
          notes: '',
          startedAt: now(),
          updatedAt: now(),
        };
      }
    } else if (newStatus === 'Compliant') {
      if (state.remediations[itemId]) {
        state.remediations[itemId].status = 'Resolved';
        state.remediations[itemId].updatedAt = now();
      }
    }

    logEvent('STATUS_CHANGE', {
      framework,
      itemId,
      title: item.title,
      oldStatus,
      newStatus,
      priority: item.priority,
    });

    saveState();
    return true;
  }

  /* ═══════════════════════════════════════════════════════════════════════════
   *  Score Calculations
   * ═══════════════════════════════════════════════════════════════════════════ */
  function calculateScore(items) {
    let weightedScore = 0;
    let weightedTotal = 0;
    const breakdown = { compliant: 0, partial: 0, nonCompliant: 0, notStarted: 0 };

    items.forEach(item => {
      const weight = PRIORITY_WEIGHT[item.priority] || 1;
      const score  = STATUS_SCORE[item.status] != null ? STATUS_SCORE[item.status] : 0;
      weightedScore += score * weight;
      weightedTotal += weight;

      switch (item.status) {
        case 'Compliant':     breakdown.compliant++; break;
        case 'Partial':       breakdown.partial++; break;
        case 'Non_Compliant': breakdown.nonCompliant++; break;
        default:              breakdown.notStarted++; break;
      }
    });

    return {
      score: Math.round(weightedScore * 100) / 100,
      total: Math.round(weightedTotal * 100) / 100,
      percentage: weightedTotal > 0 ? Math.round((weightedScore / weightedTotal) * 10000) / 100 : 0,
      breakdown,
      itemCount: items.length,
    };
  }

  function getKVKKScore() {
    if (!state.initialized) init();
    return calculateScore(state.kvkk);
  }

  function getGDPRScore() {
    if (!state.initialized) init();
    return calculateScore(state.gdpr);
  }

  function getOverallScore() {
    if (!state.initialized) init();
    const kvkk = getKVKKScore();
    const gdpr = getGDPRScore();
    /* Weighted combination — both frameworks equally important */
    const totalScore = kvkk.score + gdpr.score;
    const totalWeight = kvkk.total + gdpr.total;
    return {
      percentage: totalWeight > 0 ? Math.round((totalScore / totalWeight) * 10000) / 100 : 0,
      kvkk,
      gdpr,
      totalItems: kvkk.itemCount + gdpr.itemCount,
      overallBreakdown: {
        compliant:    kvkk.breakdown.compliant    + gdpr.breakdown.compliant,
        partial:      kvkk.breakdown.partial       + gdpr.breakdown.partial,
        nonCompliant: kvkk.breakdown.nonCompliant + gdpr.breakdown.nonCompliant,
        notStarted:   kvkk.breakdown.notStarted   + gdpr.breakdown.notStarted,
      },
    };
  }

  /* ═══════════════════════════════════════════════════════════════════════════
   *  Gap Analysis
   * ═══════════════════════════════════════════════════════════════════════════ */
  function getGapAnalysis() {
    if (!state.initialized) init();
    const priorityOrder = { Critical: 0, High: 1, Medium: 2, Low: 3 };

    const allItems = [
      ...state.kvkk.map(i => ({ ...i, framework: 'KVKK' })),
      ...state.gdpr.map(i => ({ ...i, framework: 'GDPR' })),
    ];

    const groupByStatus = {
      Non_Compliant: [],
      Partial: [],
      Not_Started: [],
      Compliant: [],
    };

    allItems.forEach(item => {
      const group = groupByStatus[item.status] || groupByStatus['Not_Started'];
      group.push({
        id: item.id,
        framework: item.framework,
        title: item.title,
        titleTR: item.titleTR || item.title,
        article: item.article,
        priority: item.priority,
        status: item.status,
        category: item.category,
        description: item.description,
        descriptionTR: item.descriptionTR || item.description,
        gapDescription: item.status !== 'Compliant'
          ? `[${item.framework}] ${item.title} is currently ${item.status.replace('_', ' ')}. This item is ${item.priority} priority and relates to ${item.category}.`
          : null,
        gapDescriptionTR: item.status !== 'Compliant' && item.titleTR
          ? `[${item.framework}] ${item.titleTR} şu anda ${statusTR(item.status)} durumunda. Bu madde ${priorityTR(item.priority)} önceliklidir ve ${item.category} ile ilgilidir.`
          : null,
        remediation: item.remediation || null,
      });
    });

    /* Sort each group by priority */
    Object.values(groupByStatus).forEach(group => {
      group.sort((a, b) => (priorityOrder[a.priority] || 99) - (priorityOrder[b.priority] || 99));
    });

    return {
      nonCompliant: groupByStatus.Non_Compliant,
      partial: groupByStatus.Partial,
      notStarted: groupByStatus.Not_Started,
      compliant: groupByStatus.Compliant,
      totalGaps: groupByStatus.Non_Compliant.length + groupByStatus.Partial.length + groupByStatus.Not_Started.length,
      criticalGaps: [...groupByStatus.Non_Compliant, ...groupByStatus.Partial, ...groupByStatus.Not_Started]
        .filter(i => i.priority === 'Critical').length,
    };
  }

  function statusTR(s) {
    const map = { Compliant: 'Uyumlu', Partial: 'Kısmi Uyumlu', Non_Compliant: 'Uyumsuz', Not_Started: 'Başlanmadı' };
    return map[s] || s;
  }
  function priorityTR(p) {
    const map = { Critical: 'Kritik', High: 'Yüksek', Medium: 'Orta', Low: 'Düşük' };
    return map[p] || p;
  }

  /* ═══════════════════════════════════════════════════════════════════════════
   *  KVKK vs GDPR Comparison
   * ═══════════════════════════════════════════════════════════════════════════ */
  function getKVKKvsGDPR() {
    if (!state.initialized) init();

    const mappings = [];
    const kvkkOnly = [];
    const gdprOnly = [];

    /* Build mapped pairs */
    const mappedGDPR = new Set();
    state.kvkk.forEach(k => {
      if (k.gdprMapping) {
        const gdprItem = state.gdpr.find(g => g.id === k.gdprMapping);
        if (gdprItem) {
          mappedGDPR.add(gdprItem.id);
          mappings.push({
            kvkk: {
              id: k.id, article: k.article, title: k.title, titleTR: k.titleTR,
              status: k.status, priority: k.priority, category: k.category,
            },
            gdpr: {
              id: gdprItem.id, article: gdprItem.article, title: gdprItem.title,
              status: gdprItem.status, priority: gdprItem.priority, category: gdprItem.category,
            },
            alignment: k.status === gdprItem.status ? 'Aligned' : 'Divergent',
          });
        } else {
          kvkkOnly.push({
            id: k.id, article: k.article, title: k.title, titleTR: k.titleTR,
            status: k.status, priority: k.priority, category: k.category,
          });
        }
      } else {
        kvkkOnly.push({
          id: k.id, article: k.article, title: k.title, titleTR: k.titleTR,
          status: k.status, priority: k.priority, category: k.category,
        });
      }
    });

    state.gdpr.forEach(g => {
      if (!mappedGDPR.has(g.id)) {
        gdprOnly.push({
          id: g.id, article: g.article, title: g.title,
          status: g.status, priority: g.priority, category: g.category,
        });
      }
    });

    return {
      overlapping: mappings,
      kvkkOnly,
      gdprOnly,
      totalOverlap: mappings.length,
      alignmentRate: mappings.length > 0
        ? Math.round((mappings.filter(m => m.alignment === 'Aligned').length / mappings.length) * 100)
        : 0,
    };
  }

  /* ═══════════════════════════════════════════════════════════════════════════
   *  Audit Trail
   * ═══════════════════════════════════════════════════════════════════════════ */
  function logEvent(action, details) {
    const entry = {
      id: 'AUD-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      timestamp: now(),
      action,
      details: details || {},
      user: (typeof window !== 'undefined' && window.AppData && window.AppData.currentUser) || 'system',
    };
    auditLog.push(entry);
    /* Cap at 1000 entries */
    if (auditLog.length > 1000) auditLog = auditLog.slice(-1000);
    try { localStorage.setItem(AUDIT_KEY, JSON.stringify(auditLog)); } catch (e) { /* noop */ }
    return entry;
  }

  function getAuditLog(filters = {}) {
    let results = [...auditLog];

    if (filters.action) {
      results = results.filter(e => e.action === filters.action);
    }
    if (filters.framework) {
      results = results.filter(e => e.details && e.details.framework === filters.framework);
    }
    if (filters.itemId) {
      results = results.filter(e => e.details && e.details.itemId === filters.itemId);
    }
    if (filters.from) {
      const fromDate = new Date(filters.from);
      results = results.filter(e => new Date(e.timestamp) >= fromDate);
    }
    if (filters.to) {
      const toDate = new Date(filters.to);
      results = results.filter(e => new Date(e.timestamp) <= toDate);
    }
    if (filters.limit) {
      results = results.slice(-filters.limit);
    }

    return results.reverse(); // newest first
  }

  /* ═══════════════════════════════════════════════════════════════════════════
   *  Remediation Tracking
   * ═══════════════════════════════════════════════════════════════════════════ */
  function getRemediationItems() {
    if (!state.initialized) init();
    const priorityOrder = { Critical: 0, High: 1, Medium: 2, Low: 3 };
    const allItems = [
      ...state.kvkk.map(i => ({ ...i, framework: 'KVKK' })),
      ...state.gdpr.map(i => ({ ...i, framework: 'GDPR' })),
    ];

    const actionItems = allItems
      .filter(i => i.status === 'Non_Compliant' || i.status === 'Partial')
      .map(item => {
        const rem = state.remediations[item.id] || {};
        return {
          id: item.id,
          framework: item.framework,
          title: item.title,
          titleTR: item.titleTR || item.title,
          priority: item.priority,
          status: item.status,
          category: item.category,
          article: item.article,
          remediation: item.remediation || null,
          tracking: {
            status: rem.status || 'Open',
            owner: rem.owner || null,
            dueDate: rem.dueDate || null,
            notes: rem.notes || '',
            startedAt: rem.startedAt || null,
            updatedAt: rem.updatedAt || null,
          },
          /* Urgency score: lower = more urgent */
          urgencyScore: (priorityOrder[item.priority] || 3) * 10
            + (item.status === 'Non_Compliant' ? 0 : 5)
            + (rem.dueDate && new Date(rem.dueDate) < new Date() ? -20 : 0),
        };
      })
      .sort((a, b) => a.urgencyScore - b.urgencyScore);

    return actionItems;
  }

  function updateRemediation(itemId, updates) {
    if (!state.initialized) init();
    if (!state.remediations[itemId]) {
      state.remediations[itemId] = {
        status: 'Open', owner: null, dueDate: null, notes: '', startedAt: now(), updatedAt: now(),
      };
    }
    const rem = state.remediations[itemId];
    const old = { ...rem };

    if (updates.status !== undefined)  rem.status  = updates.status;
    if (updates.owner !== undefined)   rem.owner   = updates.owner;
    if (updates.dueDate !== undefined) rem.dueDate = updates.dueDate;
    if (updates.notes !== undefined)   rem.notes   = updates.notes;
    rem.updatedAt = now();

    logEvent('REMEDIATION_UPDATE', { itemId, changes: updates, previous: old });
    saveState();
    return rem;
  }

  /* ═══════════════════════════════════════════════════════════════════════════
   *  Penalty Exposure
   * ═══════════════════════════════════════════════════════════════════════════ */
  function calculatePenaltyExposure() {
    if (!state.initialized) init();

    /* KVKK penalties — based on Art.18 penalty ranges in TRY */
    let kvkkMinExposure = 0;
    let kvkkMaxExposure = 0;
    const kvkkBreaches = [];

    state.kvkk.forEach(item => {
      if (item.status === 'Non_Compliant' || item.status === 'Not_Started') {
        const pen = item.penaltyTRY || { min: 10000, max: 500000 };
        kvkkMinExposure += pen.min;
        kvkkMaxExposure += pen.max;
        kvkkBreaches.push({
          id: item.id, title: item.title, titleTR: item.titleTR,
          priority: item.priority, penaltyRange: pen,
        });
      } else if (item.status === 'Partial') {
        const pen = item.penaltyTRY || { min: 10000, max: 500000 };
        kvkkMinExposure += Math.round(pen.min * 0.3);
        kvkkMaxExposure += Math.round(pen.max * 0.5);
        kvkkBreaches.push({
          id: item.id, title: item.title, titleTR: item.titleTR,
          priority: item.priority, penaltyRange: { min: Math.round(pen.min * 0.3), max: Math.round(pen.max * 0.5) },
          note: 'Reduced estimate for partial compliance',
        });
      }
    });

    /* GDPR penalties — up to €20M or 4% of annual global turnover */
    let gdprMaxExposure = 0;
    const gdprBreaches = [];
    const revenueBasedMax = state.companyRevenue * 0.04;

    state.gdpr.forEach(item => {
      if (item.status === 'Non_Compliant' || item.status === 'Not_Started') {
        const pen = item.penaltyEUR || { max: 10000000, percentRevenue: 2 };
        const statutory = pen.max;
        const revBased  = state.companyRevenue * (pen.percentRevenue / 100);
        const exposure  = Math.max(statutory, revBased);
        gdprMaxExposure += exposure;
        gdprBreaches.push({
          id: item.id, title: item.title, priority: item.priority,
          statutoryMax: statutory, revenueBasedMax: revBased,
          effectiveExposure: exposure,
        });
      } else if (item.status === 'Partial') {
        const pen = item.penaltyEUR || { max: 10000000, percentRevenue: 2 };
        const exposure = Math.max(pen.max, state.companyRevenue * (pen.percentRevenue / 100)) * 0.3;
        gdprMaxExposure += exposure;
        gdprBreaches.push({
          id: item.id, title: item.title, priority: item.priority,
          effectiveExposure: Math.round(exposure),
          note: 'Reduced estimate for partial compliance',
        });
      }
    });

    /* Cap GDPR total at the maximum per-infraction fine structure */
    const gdprCapped = Math.min(gdprMaxExposure, Math.max(20000000, revenueBasedMax));

    return {
      kvkk: {
        currency: 'TRY',
        minExposure: kvkkMinExposure,
        maxExposure: kvkkMaxExposure,
        breaches: kvkkBreaches,
        riskLevel: kvkkMaxExposure > 5000000 ? 'Critical'
                 : kvkkMaxExposure > 2000000 ? 'High'
                 : kvkkMaxExposure > 500000  ? 'Medium' : 'Low',
      },
      gdpr: {
        currency: 'EUR',
        maxExposure: Math.round(gdprCapped),
        breaches: gdprBreaches,
        companyRevenue: state.companyRevenue,
        revenueThreshold: Math.round(revenueBasedMax),
        riskLevel: gdprCapped > 10000000 ? 'Critical'
                 : gdprCapped > 5000000  ? 'High'
                 : gdprCapped > 1000000  ? 'Medium' : 'Low',
      },
      combinedRiskLevel: (kvkkMaxExposure > 5000000 || gdprCapped > 10000000) ? 'Critical'
                       : (kvkkMaxExposure > 2000000 || gdprCapped > 5000000)  ? 'High'
                       : 'Medium',
    };
  }

  /* ═══════════════════════════════════════════════════════════════════════════
   *  Generate Full Report
   * ═══════════════════════════════════════════════════════════════════════════ */
  function generateComplianceReport() {
    if (!state.initialized) init();

    const overallScore = getOverallScore();
    const gapAnalysis  = getGapAnalysis();
    const comparison   = getKVKKvsGDPR();
    const penalties    = calculatePenaltyExposure();
    const remItems     = getRemediationItems();
    const recentAudit  = getAuditLog({ limit: 20 });

    /* Summary recommendation */
    let summaryEN, summaryTR;
    if (overallScore.percentage >= 80) {
      summaryEN = 'Your compliance posture is strong. Focus on addressing remaining partial compliance items and maintaining continuous monitoring.';
      summaryTR = 'Uyumluluk durumunuz güçlüdür. Kalan kısmi uyumluluk maddelerine odaklanın ve sürekli izlemeyi sürdürün.';
    } else if (overallScore.percentage >= 50) {
      summaryEN = 'Your compliance posture needs improvement. Prioritize Critical and High-priority non-compliant items. Significant penalty exposure exists.';
      summaryTR = 'Uyumluluk durumunuzun iyileştirilmesi gerekmektedir. Kritik ve Yüksek öncelikli uyumsuz maddelere öncelik verin. Önemli ceza riski mevcuttur.';
    } else {
      summaryEN = 'URGENT: Your compliance posture is critically low. Immediate action required on multiple Critical items. Maximum penalty exposure is in effect. Engage legal counsel and data protection experts immediately.';
      summaryTR = 'ACİL: Uyumluluk durumunuz kritik düzeyde düşüktür. Birden fazla Kritik maddede acil eylem gereklidir. Maksimum ceza riski yürürlüktedir. Derhal hukuk danışmanı ve veri koruma uzmanlarıyla iletişime geçin.';
    }

    return {
      generatedAt: now(),
      summary: { en: summaryEN, tr: summaryTR },
      scores: overallScore,
      gapAnalysis,
      kvkkVsGdpr: comparison,
      penaltyExposure: penalties,
      remediationItems: remItems,
      recentAuditLog: recentAudit,
      metadata: {
        kvkkItemCount: state.kvkk.length,
        gdprItemCount: state.gdpr.length,
        companyRevenue: state.companyRevenue,
        engineVersion: '1.0.0',
      },
    };
  }

  /* ═══════════════════════════════════════════════════════════════════════════
   *  Utility getters for the UI layer
   * ═══════════════════════════════════════════════════════════════════════════ */
  function getKVKKItems() { if (!state.initialized) init(); return clone(state.kvkk); }
  function getGDPRItems() { if (!state.initialized) init(); return clone(state.gdpr); }

  function getItemById(id) {
    if (!state.initialized) init();
    return clone(state.kvkk.find(i => i.id === id) || state.gdpr.find(i => i.id === id) || null);
  }

  function setCompanyRevenue(revenue) {
    state.companyRevenue = revenue;
    logEvent('CONFIG_UPDATE', { field: 'companyRevenue', value: revenue });
    saveState();
  }

  function resetState() {
    state.kvkk = clone(DEFAULT_KVKK);
    state.gdpr = clone(DEFAULT_GDPR);
    state.remediations = {};
    auditLog = [];
    logEvent('SYSTEM_RESET', { message: 'All compliance state reset to defaults' });
    saveState();
  }

  /* ═══════════════════════════════════════════════════════════════════════════
   *  Public API
   * ═══════════════════════════════════════════════════════════════════════════ */
  window.Compliance = {
    /* Lifecycle */
    init,
    saveState,
    resetState,

    /* Item management */
    toggleItem,
    getItemById,
    getKVKKItems,
    getGDPRItems,

    /* Scores */
    getKVKKScore,
    getGDPRScore,
    getOverallScore,

    /* Gap analysis */
    getGapAnalysis,
    getKVKKvsGDPR,

    /* Audit trail */
    auditLog,
    logEvent,
    getAuditLog,

    /* Remediation */
    getRemediationItems,
    updateRemediation,

    /* Penalties */
    calculatePenaltyExposure,

    /* Reports */
    generateComplianceReport,

    /* Config */
    setCompanyRevenue,

    /* Constants exposed for UI */
    PRIORITY_WEIGHT,
    STATUS_SCORE,
    DEFAULT_KVKK,
    DEFAULT_GDPR,
  };

})();

// Synthetic demonstration dataset adhering to PRD CS-AI-07 requirements

export const DEMO_RAW_REPORTS = [
  {
    report_id: "R-101",
    reported_at: "2026-10-14T08:15:00Z",
    source_ref: "CYBER-CRIME-TEL-2026-1049",
    summary: "Victim received SMS claiming HDFC KYC suspended. Prompted to verify PAN on external portal and pay verification fee.",
    indicators: [
      { type: "phone", value: "+91 90000 11111" },
      { type: "domain", value: "secure-hdfc-kyc.com" },
      { type: "url", value: "https://secure-hdfc-kyc.com/update-pan" },
      { type: "payment", value: "hdfc.support@okhdfc" },
      { type: "domain", value: "gmail.com" } // Common indicator
    ]
  },
  {
    report_id: "R-102",
    reported_at: "2026-10-14T11:42:00Z",
    source_ref: "POLICE-PORTAL-FIR-88402",
    summary: "Executive impersonator called victim demanding immediate document verification to unfreeze debit card.",
    indicators: [
      { type: "phone", value: "+919000011111" }, // Duplicate with format variation
      { type: "url", value: "https://secure-hdfc-kyc.com/update-pan/" }
    ]
  },
  {
    report_id: "R-103",
    reported_at: "2026-10-14T17:20:00Z",
    source_ref: "BANK-FRAUD-REPORT-3301",
    summary: "WhatsApp message with APK link claiming netbanking update. Collected UPI payment for reactivation.",
    indicators: [
      { type: "phone", value: "090000 11111" }, // Another format variation
      { type: "domain", value: "secure-hdfc-kyc.com" },
      { type: "url", value: "https://secure-hdfc-kyc.com/download.apk" },
      { type: "payment", value: "hdfc.support@okhdfc" }
    ]
  },
  {
    report_id: "R-104",
    reported_at: "2026-10-15T02:05:00Z",
    source_ref: "CITIZEN-HELPLINE-4919",
    summary: "Automated robocall directing victim to transfer 50 INR security deposit to verify beneficiary UPI.",
    indicators: [
      { type: "phone", value: "+91 90000 22222" },
      { type: "payment", value: "hdfc.support@okhdfc" }
    ]
  },
  {
    report_id: "R-201",
    reported_at: "2026-10-14T09:00:00Z",
    source_ref: "DISCOM-ALERT-5510",
    summary: "SMS warning: Electricity supply will be disconnected tonight at 9:30 PM due to pending bill payment. Contact officer immediately.",
    indicators: [
      { type: "phone", value: "+91 80000 33333" },
      { type: "domain", value: "ebill-quickpay.net" },
      { type: "payment", value: "powerbill.pay@paytm" }
    ]
  },
  {
    report_id: "R-202",
    reported_at: "2026-10-14T14:30:00Z",
    source_ref: "STATE-CONSUMER-TICKET-901",
    summary: "Victim received automated IVR call instructing to visit quick-bill portal to avoid blacklisting meter.",
    indicators: [
      { type: "phone", value: "+91 80000 33333" },
      { type: "url", value: "http://ebill-quickpay.net/portal/pay" }
    ]
  },
  {
    report_id: "R-203",
    reported_at: "2026-10-14T19:15:00Z",
    source_ref: "CYBER-COMPLAINT-6102",
    summary: "Telegram bot claiming to be electricity department billing desk. Requested immediate token deposit.",
    indicators: [
      { type: "phone", value: "+91 80000 44444" },
      { type: "domain", value: "ebill-quickpay.net" },
      { type: "payment", value: "powerbill.pay@paytm" }
    ]
  },
  {
    report_id: "R-301",
    reported_at: "2026-10-13T10:00:00Z",
    source_ref: "HR-FRAUD-REPORT-112",
    summary: "Unsolicited work-from-home job offer offering daily payouts for liking YouTube videos. Requested registration fee.",
    indicators: [
      { type: "phone", value: "+91 70000 55555" },
      { type: "domain", value: "remote-careers-global.org" }
    ]
  },
  {
    report_id: "R-302",
    reported_at: "2026-10-15T06:10:00Z",
    source_ref: "CUSTOMS-SCAM-TICKET-774",
    summary: "Courier parcel customs duty clearance fee demand via fake tracking landing page.",
    indicators: [
      { type: "phone", value: "+91 70000 66666" },
      { type: "url", value: "https://customs-clearance-track.info/fee" }
    ]
  }
];

export const DEMO_NORMALIZED_DATA = {
  summary: {
    dataset_name: "cyber_shield_benchmark_synthetic_v1.json",
    imported_at: "2026-10-15T10:15:00Z",
    reports_imported: 9,
    indicators_normalized: 14,
    duplicates_merged: 5,
    common_indicators_excluded: 1,
    clusters_discovered: 2,
    findings_needing_review: 2
  },
  clusters: [
    {
      cluster_id: "cluster-001",
      label: "Cluster 001 — Banking KYC Smishing Campaign (HDFC Spoof)",
      report_count: 4,
      indicator_count: 5,
      priority_score: 88,
      priority_tier: "high",
      review_status: "needs_review",
      score_factors: [
        "4 distinct reports linked within 18-hour window",
        "3 distinct indicator categories (phone, domain, payment)",
        "Direct payment handle reuse (hdfc.support@okhdfc shared across 3 reports)",
        "High infrastructure reuse density (2.5 reports per indicator)",
        "1 common indicator (gmail.com) excluded from graph connectivity to prevent false links"
      ],
      report_ids: ["R-101", "R-102", "R-103", "R-104"],
      indicator_ids: [
        "indicator:phone:+919000011111",
        "indicator:domain:secure-hdfc-kyc.com",
        "indicator:url:https://secure-hdfc-kyc.com/update-pan",
        "indicator:url:https://secure-hdfc-kyc.com/download.apk",
        "indicator:payment:hdfc.support@okhdfc",
        "indicator:phone:+919000022222"
      ],
      reviews_history: [
        {
          status: "needs_review",
          note: "Initial automated cluster detection based on normalized phone + UPI overlap.",
          reviewed_at: "2026-10-15T09:00:00Z"
        }
      ]
    },
    {
      cluster_id: "cluster-002",
      label: "Cluster 002 — Discom Power Bill Disconnection Scheme",
      report_count: 3,
      indicator_count: 4,
      priority_score: 68,
      priority_tier: "medium",
      review_status: "needs_review",
      score_factors: [
        "3 distinct reports connected within 24 hours",
        "Multi-modal campaign (SMS, IVR calls, and Telegram bot)",
        "Shared root domain (ebill-quickpay.net) and payment target (powerbill.pay@paytm)",
        "No common indicators detected; all links supported by explicit evidence"
      ],
      report_ids: ["R-201", "R-202", "R-203"],
      indicator_ids: [
        "indicator:phone:+918000033333",
        "indicator:domain:ebill-quickpay.net",
        "indicator:url:http://ebill-quickpay.net/portal/pay",
        "indicator:payment:powerbill.pay@paytm",
        "indicator:phone:+918000044444"
      ],
      reviews_history: [
        {
          status: "needs_review",
          note: "Awaiting analyst verification of payment gateway handle.",
          reviewed_at: "2026-10-15T09:10:00Z"
        }
      ]
    }
  ],
  graph: {
    nodes: [
      // Reports
      {
        id: "report:R-101",
        type: "report",
        label: "R-101",
        report_id: "R-101",
        summary: "Victim received SMS claiming HDFC KYC suspended.",
        reported_at: "2026-10-14T08:15:00Z",
        source_ref: "CYBER-CRIME-TEL-2026-1049",
        indicator_count: 4,
        cluster_id: "cluster-001"
      },
      {
        id: "report:R-102",
        type: "report",
        label: "R-102",
        report_id: "R-102",
        summary: "Executive impersonator called victim demanding document verification.",
        reported_at: "2026-10-14T11:42:00Z",
        source_ref: "POLICE-PORTAL-FIR-88402",
        indicator_count: 2,
        cluster_id: "cluster-001"
      },
      {
        id: "report:R-103",
        type: "report",
        label: "R-103",
        report_id: "R-103",
        summary: "WhatsApp message with APK link claiming netbanking update.",
        reported_at: "2026-10-14T17:20:00Z",
        source_ref: "BANK-FRAUD-REPORT-3301",
        indicator_count: 4,
        cluster_id: "cluster-001"
      },
      {
        id: "report:R-104",
        type: "report",
        label: "R-104",
        report_id: "R-104",
        summary: "Automated robocall directing victim to transfer 50 INR fee.",
        reported_at: "2026-10-15T02:05:00Z",
        source_ref: "CITIZEN-HELPLINE-4919",
        indicator_count: 2,
        cluster_id: "cluster-001"
      },
      {
        id: "report:R-201",
        type: "report",
        label: "R-201",
        report_id: "R-201",
        summary: "SMS warning electricity disconnection tonight at 9:30 PM.",
        reported_at: "2026-10-14T09:00:00Z",
        source_ref: "DISCOM-ALERT-5510",
        indicator_count: 3,
        cluster_id: "cluster-002"
      },
      {
        id: "report:R-202",
        type: "report",
        label: "R-202",
        report_id: "R-202",
        summary: "Automated IVR call instructing to visit quick-bill portal.",
        reported_at: "2026-10-14T14:30:00Z",
        source_ref: "STATE-CONSUMER-TICKET-901",
        indicator_count: 2,
        cluster_id: "cluster-002"
      },
      {
        id: "report:R-203",
        type: "report",
        label: "R-203",
        report_id: "R-203",
        summary: "Telegram bot requesting immediate token payment.",
        reported_at: "2026-10-14T19:15:00Z",
        source_ref: "CYBER-COMPLAINT-6102",
        indicator_count: 3,
        cluster_id: "cluster-002"
      },
      {
        id: "report:R-301",
        type: "report",
        label: "R-301",
        report_id: "R-301",
        summary: "Unsolicited work-from-home job offer offering daily payouts.",
        reported_at: "2026-10-13T10:00:00Z",
        source_ref: "HR-FRAUD-REPORT-112",
        indicator_count: 2,
        cluster_id: null
      },
      {
        id: "report:R-302",
        type: "report",
        label: "R-302",
        report_id: "R-302",
        summary: "Courier parcel customs duty clearance fee demand.",
        reported_at: "2026-10-15T06:10:00Z",
        source_ref: "CUSTOMS-SCAM-TICKET-774",
        indicator_count: 2,
        cluster_id: null
      },

      // Indicators Cluster 1
      {
        id: "indicator:phone:+919000011111",
        type: "indicator",
        indicator_type: "phone",
        label: "+919000011111",
        normalized_value: "+919000011111",
        original_values: ["+91 90000 11111", "+919000011111", "090000 11111"],
        source_report_ids: ["R-101", "R-102", "R-103"],
        is_common: false,
        cluster_id: "cluster-001"
      },
      {
        id: "indicator:domain:secure-hdfc-kyc.com",
        type: "indicator",
        indicator_type: "domain",
        label: "secure-hdfc-kyc.com",
        normalized_value: "secure-hdfc-kyc.com",
        original_values: ["secure-hdfc-kyc.com"],
        source_report_ids: ["R-101", "R-103"],
        is_common: false,
        cluster_id: "cluster-001"
      },
      {
        id: "indicator:url:https://secure-hdfc-kyc.com/update-pan",
        type: "indicator",
        indicator_type: "url",
        label: "https://secure-hdfc-kyc.com/update-pan",
        normalized_value: "https://secure-hdfc-kyc.com/update-pan",
        original_values: ["https://secure-hdfc-kyc.com/update-pan", "https://secure-hdfc-kyc.com/update-pan/"],
        source_report_ids: ["R-101", "R-102"],
        is_common: false,
        cluster_id: "cluster-001"
      },
      {
        id: "indicator:url:https://secure-hdfc-kyc.com/download.apk",
        type: "indicator",
        indicator_type: "url",
        label: "https://secure-hdfc-kyc.com/download.apk",
        normalized_value: "https://secure-hdfc-kyc.com/download.apk",
        original_values: ["https://secure-hdfc-kyc.com/download.apk"],
        source_report_ids: ["R-103"],
        is_common: false,
        cluster_id: "cluster-001"
      },
      {
        id: "indicator:payment:hdfc.support@okhdfc",
        type: "indicator",
        indicator_type: "payment",
        label: "hdfc.support@okhdfc",
        normalized_value: "hdfc.support@okhdfc",
        original_values: ["hdfc.support@okhdfc"],
        source_report_ids: ["R-101", "R-103", "R-104"],
        is_common: false,
        cluster_id: "cluster-001"
      },
      {
        id: "indicator:phone:+919000022222",
        type: "indicator",
        indicator_type: "phone",
        label: "+919000022222",
        normalized_value: "+919000022222",
        original_values: ["+91 90000 22222"],
        source_report_ids: ["R-104"],
        is_common: false,
        cluster_id: "cluster-001"
      },

      // Common Indicator (Excluded from cluster connectivity)
      {
        id: "indicator:domain:gmail.com",
        type: "indicator",
        indicator_type: "domain",
        label: "gmail.com",
        normalized_value: "gmail.com",
        original_values: ["gmail.com"],
        source_report_ids: ["R-101"],
        is_common: true,
        common_reason: "High-frequency generic public email service domain excluded from cluster graph propagation.",
        cluster_id: null
      },

      // Indicators Cluster 2
      {
        id: "indicator:phone:+918000033333",
        type: "indicator",
        indicator_type: "phone",
        label: "+918000033333",
        normalized_value: "+918000033333",
        original_values: ["+91 80000 33333"],
        source_report_ids: ["R-201", "R-202"],
        is_common: false,
        cluster_id: "cluster-002"
      },
      {
        id: "indicator:domain:ebill-quickpay.net",
        type: "indicator",
        indicator_type: "domain",
        label: "ebill-quickpay.net",
        normalized_value: "ebill-quickpay.net",
        original_values: ["ebill-quickpay.net"],
        source_report_ids: ["R-201", "R-203"],
        is_common: false,
        cluster_id: "cluster-002"
      },
      {
        id: "indicator:url:http://ebill-quickpay.net/portal/pay",
        type: "indicator",
        indicator_type: "url",
        label: "http://ebill-quickpay.net/portal/pay",
        normalized_value: "http://ebill-quickpay.net/portal/pay",
        original_values: ["http://ebill-quickpay.net/portal/pay"],
        source_report_ids: ["R-202"],
        is_common: false,
        cluster_id: "cluster-002"
      },
      {
        id: "indicator:payment:powerbill.pay@paytm",
        type: "indicator",
        indicator_type: "payment",
        label: "powerbill.pay@paytm",
        normalized_value: "powerbill.pay@paytm",
        original_values: ["powerbill.pay@paytm"],
        source_report_ids: ["R-201", "R-203"],
        is_common: false,
        cluster_id: "cluster-002"
      },
      {
        id: "indicator:phone:+918000044444",
        type: "indicator",
        indicator_type: "phone",
        label: "+918000044444",
        normalized_value: "+918000044444",
        original_values: ["+91 80000 44444"],
        source_report_ids: ["R-203"],
        is_common: false,
        cluster_id: "cluster-002"
      },

      // Indicators Isolated
      {
        id: "indicator:phone:+917000055555",
        type: "indicator",
        indicator_type: "phone",
        label: "+917000055555",
        normalized_value: "+917000055555",
        original_values: ["+91 70000 55555"],
        source_report_ids: ["R-301"],
        is_common: false,
        cluster_id: null
      },
      {
        id: "indicator:domain:remote-careers-global.org",
        type: "indicator",
        indicator_type: "domain",
        label: "remote-careers-global.org",
        normalized_value: "remote-careers-global.org",
        original_values: ["remote-careers-global.org"],
        source_report_ids: ["R-301"],
        is_common: false,
        cluster_id: null
      },
      {
        id: "indicator:phone:+917000066666",
        type: "indicator",
        indicator_type: "phone",
        label: "+917000066666",
        normalized_value: "+917000066666",
        original_values: ["+91 70000 66666"],
        source_report_ids: ["R-302"],
        is_common: false,
        cluster_id: null
      },
      {
        id: "indicator:url:https://customs-clearance-track.info/fee",
        type: "indicator",
        indicator_type: "url",
        label: "https://customs-clearance-track.info/fee",
        normalized_value: "https://customs-clearance-track.info/fee",
        original_values: ["https://customs-clearance-track.info/fee"],
        source_report_ids: ["R-302"],
        is_common: false,
        cluster_id: null
      }
    ],
    edges: [
      // Edges for R-101
      {
        id: "edge:R-101:phone:+919000011111",
        source: "report:R-101",
        target: "indicator:phone:+919000011111",
        relationship_type: "contains_indicator",
        reason: "Report R-101 observed sending SMS from normalized phone +919000011111.",
        evidence_refs: ["CYBER-CRIME-TEL-2026-1049"],
        source_report_ids: ["R-101", "R-102", "R-103"]
      },
      {
        id: "edge:R-101:domain:secure-hdfc-kyc.com",
        source: "report:R-101",
        target: "indicator:domain:secure-hdfc-kyc.com",
        relationship_type: "contains_indicator",
        reason: "Report R-101 contained hyperlink to root domain secure-hdfc-kyc.com.",
        evidence_refs: ["CYBER-CRIME-TEL-2026-1049"],
        source_report_ids: ["R-101", "R-103"]
      },
      {
        id: "edge:R-101:url:update-pan",
        source: "report:R-101",
        target: "indicator:url:https://secure-hdfc-kyc.com/update-pan",
        relationship_type: "contains_indicator",
        reason: "Report R-101 contained normalized phishing destination URL.",
        evidence_refs: ["CYBER-CRIME-TEL-2026-1049"],
        source_report_ids: ["R-101", "R-102"]
      },
      {
        id: "edge:R-101:payment:hdfc.support",
        source: "report:R-101",
        target: "indicator:payment:hdfc.support@okhdfc",
        relationship_type: "contains_indicator",
        reason: "Report R-101 requested payment via UPI VPA handle hdfc.support@okhdfc.",
        evidence_refs: ["CYBER-CRIME-TEL-2026-1049"],
        source_report_ids: ["R-101", "R-103", "R-104"]
      },
      {
        id: "edge:R-101:domain:gmail",
        source: "report:R-101",
        target: "indicator:domain:gmail.com",
        relationship_type: "contains_indicator",
        reason: "Report R-101 referenced support email hosted on gmail.com (Common indicator excluded from cluster logic).",
        evidence_refs: ["CYBER-CRIME-TEL-2026-1049"],
        source_report_ids: ["R-101"],
        is_common: true
      },

      // Edges for R-102
      {
        id: "edge:R-102:phone:+919000011111",
        source: "report:R-102",
        target: "indicator:phone:+919000011111",
        relationship_type: "contains_indicator",
        reason: "Report R-102 received voice call from +919000011111 (normalized from raw input).",
        evidence_refs: ["POLICE-PORTAL-FIR-88402"],
        source_report_ids: ["R-101", "R-102", "R-103"]
      },
      {
        id: "edge:R-102:url:update-pan",
        source: "report:R-102",
        target: "indicator:url:https://secure-hdfc-kyc.com/update-pan",
        relationship_type: "contains_indicator",
        reason: "Report R-102 directed victim to landing URL with trailing slash normalized.",
        evidence_refs: ["POLICE-PORTAL-FIR-88402"],
        source_report_ids: ["R-101", "R-102"]
      },

      // Edges for R-103
      {
        id: "edge:R-103:phone:+919000011111",
        source: "report:R-103",
        target: "indicator:phone:+919000011111",
        relationship_type: "contains_indicator",
        reason: "Report R-103 observed WhatsApp message from +919000011111 (normalized from 090000 11111).",
        evidence_refs: ["BANK-FRAUD-REPORT-3301"],
        source_report_ids: ["R-101", "R-102", "R-103"]
      },
      {
        id: "edge:R-103:domain:secure-hdfc-kyc.com",
        source: "report:R-103",
        target: "indicator:domain:secure-hdfc-kyc.com",
        relationship_type: "contains_indicator",
        reason: "Report R-103 APK payload was hosted on secure-hdfc-kyc.com.",
        evidence_refs: ["BANK-FRAUD-REPORT-3301"],
        source_report_ids: ["R-101", "R-103"]
      },
      {
        id: "edge:R-103:url:download-apk",
        source: "report:R-103",
        target: "indicator:url:https://secure-hdfc-kyc.com/download.apk",
        relationship_type: "contains_indicator",
        reason: "Report R-103 APK direct download URL.",
        evidence_refs: ["BANK-FRAUD-REPORT-3301"],
        source_report_ids: ["R-103"]
      },
      {
        id: "edge:R-103:payment:hdfc.support",
        source: "report:R-103",
        target: "indicator:payment:hdfc.support@okhdfc",
        relationship_type: "contains_indicator",
        reason: "Report R-103 requested reactivation payment via hdfc.support@okhdfc.",
        evidence_refs: ["BANK-FRAUD-REPORT-3301"],
        source_report_ids: ["R-101", "R-103", "R-104"]
      },

      // Edges for R-104
      {
        id: "edge:R-104:phone:+919000022222",
        source: "report:R-104",
        target: "indicator:phone:+919000022222",
        relationship_type: "contains_indicator",
        reason: "Report R-104 robocall outbound caller ID.",
        evidence_refs: ["CITIZEN-HELPLINE-4919"],
        source_report_ids: ["R-104"]
      },
      {
        id: "edge:R-104:payment:hdfc.support",
        source: "report:R-104",
        target: "indicator:payment:hdfc.support@okhdfc",
        relationship_type: "contains_indicator",
        reason: "Report R-104 instructed beneficiary payment to hdfc.support@okhdfc.",
        evidence_refs: ["CITIZEN-HELPLINE-4919"],
        source_report_ids: ["R-101", "R-103", "R-104"]
      },

      // Edges for R-201
      {
        id: "edge:R-201:phone:+918000033333",
        source: "report:R-201",
        target: "indicator:phone:+918000033333",
        relationship_type: "contains_indicator",
        reason: "Report R-201 SMS originator phone number.",
        evidence_refs: ["DISCOM-ALERT-5510"],
        source_report_ids: ["R-201", "R-202"]
      },
      {
        id: "edge:R-201:domain:ebill-quickpay.net",
        source: "report:R-201",
        target: "indicator:domain:ebill-quickpay.net",
        relationship_type: "contains_indicator",
        reason: "Report R-201 malicious link root domain.",
        evidence_refs: ["DISCOM-ALERT-5510"],
        source_report_ids: ["R-201", "R-203"]
      },
      {
        id: "edge:R-201:payment:powerbill",
        source: "report:R-201",
        target: "indicator:payment:powerbill.pay@paytm",
        relationship_type: "contains_indicator",
        reason: "Report R-201 UPI target for fake power bill payment.",
        evidence_refs: ["DISCOM-ALERT-5510"],
        source_report_ids: ["R-201", "R-203"]
      },

      // Edges for R-202
      {
        id: "edge:R-202:phone:+918000033333",
        source: "report:R-202",
        target: "indicator:phone:+918000033333",
        relationship_type: "contains_indicator",
        reason: "Report R-202 IVR hotline phone number.",
        evidence_refs: ["STATE-CONSUMER-TICKET-901"],
        source_report_ids: ["R-201", "R-202"]
      },
      {
        id: "edge:R-202:url:portal-pay",
        source: "report:R-202",
        target: "indicator:url:http://ebill-quickpay.net/portal/pay",
        relationship_type: "contains_indicator",
        reason: "Report R-202 directed consumer to bill payment portal URL.",
        evidence_refs: ["STATE-CONSUMER-TICKET-901"],
        source_report_ids: ["R-202"]
      },

      // Edges for R-203
      {
        id: "edge:R-203:phone:+918000044444",
        source: "report:R-203",
        target: "indicator:phone:+918000044444",
        relationship_type: "contains_indicator",
        reason: "Report R-203 Telegram support bot contact number.",
        evidence_refs: ["CYBER-COMPLAINT-6102"],
        source_report_ids: ["R-203"]
      },
      {
        id: "edge:R-203:domain:ebill-quickpay.net",
        source: "report:R-203",
        target: "indicator:domain:ebill-quickpay.net",
        relationship_type: "contains_indicator",
        reason: "Report R-203 Telegram bot link domain.",
        evidence_refs: ["CYBER-COMPLAINT-6102"],
        source_report_ids: ["R-201", "R-203"]
      },
      {
        id: "edge:R-203:payment:powerbill",
        source: "report:R-203",
        target: "indicator:payment:powerbill.pay@paytm",
        relationship_type: "contains_indicator",
        reason: "Report R-203 bill deposit request UPI target.",
        evidence_refs: ["CYBER-COMPLAINT-6102"],
        source_report_ids: ["R-201", "R-203"]
      },

      // Edges for R-301 (Isolated)
      {
        id: "edge:R-301:phone:+917000055555",
        source: "report:R-301",
        target: "indicator:phone:+917000055555",
        relationship_type: "contains_indicator",
        reason: "Report R-301 recruiter Telegram contact.",
        evidence_refs: ["HR-FRAUD-REPORT-112"],
        source_report_ids: ["R-301"]
      },
      {
        id: "edge:R-301:domain:remote-careers",
        source: "report:R-301",
        target: "indicator:domain:remote-careers-global.org",
        relationship_type: "contains_indicator",
        reason: "Report R-301 registration portal domain.",
        evidence_refs: ["HR-FRAUD-REPORT-112"],
        source_report_ids: ["R-301"]
      },

      // Edges for R-302 (Isolated)
      {
        id: "edge:R-302:phone:+917000066666",
        source: "report:R-302",
        target: "indicator:phone:+917000066666",
        relationship_type: "contains_indicator",
        reason: "Report R-302 courier dispatch contact.",
        evidence_refs: ["CUSTOMS-SCAM-TICKET-774"],
        source_report_ids: ["R-302"]
      },
      {
        id: "edge:R-302:url:customs-fee",
        source: "report:R-302",
        target: "indicator:url:https://customs-clearance-track.info/fee",
        relationship_type: "contains_indicator",
        reason: "Report R-302 customs payment URL.",
        evidence_refs: ["CUSTOMS-SCAM-TICKET-774"],
        source_report_ids: ["R-302"]
      }
    ]
  }
};

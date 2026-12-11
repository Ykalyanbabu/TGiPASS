/**
 * TGiPASS portal module & page registry (matches top navigation structure).
 */
(function (global) {
  'use strict';

  var PROJECT_MODULES = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      pages: [
        { file: 'index.html', label: 'Dashboard' }
      ]
    },
    {
      id: 'policy-application',
      label: 'Policy Application',
      pages: []
    },
    {
      id: 'plot-allotment',
      label: 'Plot Allotment',
      pages: [
        { file: 'plotallotment.html', label: 'New Apply' },
        { file: 'Userdashboard.html', label: 'Check Dashboard' },
        { file: 'frmTSIICPaymentPrint.html', label: 'Payment Print Ack' }
      ]
    },
    {
      id: 'pre-establishment-cfe',
      label: 'Pre-Establishment (CFE)',
      pages: [
        { file: 'PreEstablishmentDashboard.html', label: 'Dashboard' },
        { file: 'Questionnaire.html', label: 'Questionnaire' },
        { file: 'CfeQueryRespondDetails.html', label: 'Respond To Query' },
        { file: 'DepartmentApprovalDetails.html', label: 'Payment / CAF' },
        { file: 'ApplicationTrakerDetailed.html', label: 'Track Application' },
        { file: 'CommonApplicationForm.html', label: 'Common Application Form' },
        { file: 'CAFEntrepreneurDetails.html', label: 'CAF Entrepreneur Details' },
        { file: 'CAFFactoryDetails.html', label: 'CAF Factory Details' },
        { file: 'CAFlineofManufacture.html', label: 'CAF Line of Manufacture' },
        { file: 'lineofactivity.html', label: 'Line of Activity' },
        { file: 'EntrepreneurDetails.html', label: 'Entrepreneur Details' },
        { file: 'EnterpriseLocationDetails.html', label: 'Enterprise Location' },
        { file: 'PowerDetails.html', label: 'Power Details' },
        { file: 'LabourDetails.html', label: 'Labour Details' },
        { file: 'TradeLicenseDetails.html', label: 'Trade License Details' },
        { file: 'uploadattachments.html', label: 'Upload Attachments' },
        { file: 'ViewAttachmentDetails.html', label: 'View Attachments' },
        { file: 'CFEPrint.html', label: 'Print CFE' },
        { file: 'CFEPrintDemo.html', label: 'Print CFE Demo' },
        { file: 'AcknowledgmentEntrPrint.html', label: 'Print Acknowledgment' },
        { file: 'ApplicantPaymentDtls.html', label: 'Payment History' },
        { file: 'SearchDuplicateReceipt.html', label: 'Duplicate Receipt' },
        { file: 'CentralApprovals.html', label: 'Central Approvals' },
        { file: 'ComplianceDashBoard.html', label: 'Compliance Dashboard' }
      ]
    },
    {
      id: 'pre-operational-cfo',
      label: 'Pre-Operational (CFO)',
      pages: [
        { file: 'PreOperational(CFO).html', label: 'Dashboard' },
        { file: 'QuestionnaireCFO.html', label: 'Questionnaire' },
        { file: 'DepartmentApprovalDetailsCFO.html', label: 'CAF / Payment' },
        { file: 'CFEDepartmentsViewApplStatusCFO.html', label: 'Respond To Query' },
        { file: 'CFOQuesbyattachmentDetails.html', label: 'CFO Questionnaire Attachments' },
        { file: 'CFOPrint.html', label: 'Print CFO' }
      ]
    },
    {
      id: 'renewals',
      label: 'Renewals',
      pages: [
        { file: 'RenewalDashboard.html', label: 'Dashboard' },
        { file: 'RenewalDashboardList.html', label: 'Dashboard List' },
        { file: 'RenewalApplicationslist.html', label: 'Applications List' },
        { file: 'RenewalsRegistration.html', label: 'Renewals Registration' },
        { file: 'RenewalDetails.html', label: 'Renewal Details' }
      ]
    },
    {
      id: 'bmw',
      label: 'BMW / Healthcare',
      pages: [
        { file: 'BWMDashboardList.html', label: 'BMW Dashboard' },
        { file: 'BMWApplicationslist.html', label: 'BMW Applications' },
        { file: 'DepartmentApprovalDetailsBMW.html', label: 'BMW Department Approval' },
        { file: 'Healthcareestablishment.html', label: 'Healthcare Establishment' }
      ]
    },
    {
      id: 'battery-legal',
      label: 'Battery & Legal Verification',
      pages: [
        { file: 'BatterydashboardList.html', label: 'Battery Dashboard' },
        { file: 'Batterydealerdetails.html', label: 'Battery Dealer Details' },
        { file: 'LegalVerificationDashboardList.html', label: 'Legal Verification Dashboard' },
        { file: 'legalmetrologyverification.html', label: 'Legal Metrology Verification' }
      ]
    },
    {
      id: 'tourism-excise',
      label: 'Tourism & Excise',
      pages: [
        { file: 'TourisamQuestionnaire.html', label: 'Tourism Questionnaire' },
        { file: 'PaymentTourismEvent.html', label: 'Tourism Payment' },
        { file: 'Excisedepartmentapplication.html', label: 'Excise Department Application' }
      ]
    },
    {
      id: 'help-registration',
      label: 'Help Desk & Registration',
      pages: [
        { file: 'Registration.html', label: 'Registration' },
        { file: 'GrievanceDetails.html', label: 'Grievance' },
        { file: 'Feedback.html', label: 'Feedback' },
        { file: 'GeneralQuery.html', label: 'General Query' }
      ]
    },
    {
      id: 'others',
      label: "Other's",
      pages: [
        { file: 'Loan.html', label: 'Loan Application' }
      ]
    },
    {
      id: 'system',
      label: 'System / Admin',
      pages: [
        { file: 'dynamicui.html', label: 'Dynamic UI' },
        { file: 'dynamic-page-builder.html', label: 'Page Builder' },
        { file: 'Demo.html', label: 'Demo' },
        { file: 'indexbackup.html', label: 'Dashboard Backup' }
      ]
    }
  ];

  var pageModuleMap = {};
  var allPages = [];

  function rebuildPageMaps() {
    pageModuleMap = {};
    allPages = [];
    PROJECT_MODULES.forEach(function (mod) {
      mod.pages.forEach(function (page) {
        var fileKey = page.dynamic && page.slug
          ? 'dynamic-page.html?slug=' + page.slug
          : page.file;
        pageModuleMap[fileKey] = mod.id;
        if (page.file) pageModuleMap[page.file] = mod.id;
        allPages.push({
          file: page.file || fileKey,
          label: page.label,
          moduleId: mod.id,
          moduleLabel: mod.label,
          dynamic: !!page.dynamic,
          slug: page.slug || null,
          category: page.category || ''
        });
      });
    });
  }

  function stripDynamicPages() {
    PROJECT_MODULES.forEach(function (mod) {
      mod.pages = mod.pages.filter(function (p) { return !p.dynamic; });
    });
  }

  function syncBuiltPages() {
    if (!global.TGiPassBuiltPagesStore) {
      rebuildPageMaps();
      return;
    }
    stripDynamicPages();
    TGiPassBuiltPagesStore.listPublished().forEach(function (page) {
      var mod = getModuleById(page.moduleId);
      if (!mod) return;
      mod.pages.push({
        file: 'dynamic-page.html?slug=' + page.slug,
        label: page.title,
        dynamic: true,
        slug: page.slug,
        category: page.category || '',
        pageName: page.pageName || page.slug
      });
    });
    rebuildPageMaps();
  }

  rebuildPageMaps();

  function getModuleById(id) {
    for (var i = 0; i < PROJECT_MODULES.length; i++) {
      if (PROJECT_MODULES[i].id === id) return PROJECT_MODULES[i];
    }
    return null;
  }

  function getModuleForPage(file) {
    return pageModuleMap[file] || null;
  }

  global.TGiPassModules = {
    PROJECT_MODULES: PROJECT_MODULES,
    allPages: allPages,
    pageModuleMap: pageModuleMap,
    getModuleById: getModuleById,
    getModuleForPage: getModuleForPage,
    syncBuiltPages: syncBuiltPages,
    rebuildPageMaps: rebuildPageMaps
  };

  if (global.TGiPassBuiltPagesStore) {
    syncBuiltPages();
  }
})(window);

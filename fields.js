// Five-section proxy statement attribute definitions.
// type: 'yesno' | 'text' | 'number' | 'dollar' | 'percent'
// section type: 'single' (one row) | 'multi' (one row per person)

const SECTIONS = [
  {
    id: 'event',
    label: 'Event attributes',
    type: 'single',
    rowTitle: 'Microsoft Corporation',
    rowSubtitle: 'Dec 5, 2025 annual meeting',
    fields: [
      { id: 'mstar_3yr_tr',        label: 'Mstar 3YR TR 25% < industry',       type: 'yesno'   },
      { id: 'texas_based',         label: 'Texas based?',                        type: 'yesno'   },
      { id: 'ind_chair',           label: 'Ind Chair',                           type: 'yesno'   },
      { id: 'auditor',             label: 'Auditor',                             type: 'text'    },
      { id: 'auditor_tenure',      label: 'Auditor Tenure',                      type: 'number'  },
      { id: 'auditor_not_discl',   label: 'Auditor tenure not disclosed?',       type: 'yesno'   },
      { id: 'pcaob',               label: 'PCAOB',                               type: 'yesno'   },
      { id: 'non_audit_fee',       label: 'Non Audit Fee',                       type: 'dollar'  },
      { id: 'audit_fees',          label: 'Audit Fees',                          type: 'dollar'  },
      { id: 'total_fees',          label: 'Total Fees',                          type: 'dollar'  },
      { id: 'non_audit_fee_ratio', label: 'Non Audit Fee Ratio',                 type: 'number'  },
      { id: 'audit_fee_ratio',     label: 'Audit Fee Ratio',                     type: 'number'  },
      { id: 'no_comm',             label: 'No comp, nom, or audit comm?',        type: 'yesno'   },
      { id: 'non_indep_nom',       label: 'Non indep nom?',                      type: 'yesno'   },
      { id: 'non_indep_comp',      label: 'Non indep comp?',                     type: 'yesno'   },
      { id: 'non_indep_audit',     label: 'Non indep audit?',                    type: 'yesno'   },
      { id: 'classified_board',    label: 'Classified board?',                   type: 'yesno'   },
      { id: 'sig_shareholder',     label: 'Significant Shareholder',             type: 'percent' },
      { id: 'fail_impl_prop',      label: 'Fail to Impl Prop',                   type: 'yesno'   },
      { id: 'unequal_voting',      label: 'Unequal Voting Rights (Comm Stock)',  type: 'yesno'   },
      { id: 'supermajority',       label: 'Supermajority amend the bylaws',      type: 'yesno'   },
      { id: 'poison_pill',         label: 'Poison Pill w/ deadhand/slowhand',    type: 'yesno'   },
    ],
  },

  {
    id: 'director',
    label: 'Director attributes',
    type: 'multi',
    maxRows: 12,
    rowPlaceholder: 'Director name',
    rowNames: [
      'Reid G. Hoffman',
      'Hugh F. Johnston',
      'Teri L. List',
      'Catherine MacGregor',
      'Mark A. L. Mason',
      'Satya Nadella',
      'Sandra E. Peterson',
      'Penny S. Pritzker',
      'John David Rainey',
      'Charles W. Scharf',
      'John W. Stanton',
      'Emma N. Walmsley',
    ],
    fields: [
      { id: 'fail_to_act',    label: 'Fail to Act',        type: 'yesno'  },
      { id: 'chair',          label: 'Chair',              type: 'yesno'  },
      { id: 'lead_ind_dir',   label: 'Lead Ind Dir',       type: 'yesno'  },
      { id: 'attendance',     label: 'Attendance < 75%',   type: 'yesno'  },
      { id: 'neo',            label: 'NEO',                type: 'yesno'  },
      { id: 'ceo_pres',       label: 'CEO/Pres (director)', type: 'yesno' },
      { id: 'independent',    label: 'Independent',        type: 'yesno'  },
      { id: 'diverse',        label: 'Diverse?',           type: 'yesno'  },
      { id: 'tenure',         label: 'Tenure',             type: 'number' },
      { id: 'num_boards',     label: '# of Boards',        type: 'number' },
      { id: 'nom_comm',       label: 'Nom Comm',           type: 'yesno'  },
      { id: 'comp_comm',      label: 'Comp Comm',          type: 'yesno'  },
      { id: 'audit_comm',     label: 'Audit Comm',         type: 'yesno'  },
      { id: 'nom_comm_chair', label: 'Nom Comm Chair',     type: 'yesno'  },
      { id: 'comp_comm_chair',label: 'Comp Comm Chair',    type: 'yesno'  },
    ],
  },

  {
    id: 'diversity',
    label: 'Diversity attributes',
    type: 'single',
    rowTitle: 'Microsoft Corporation',
    rowSubtitle: 'Dec 5, 2025 annual meeting',
    fields: [
      { id: 'eeo1_not_discl',   label: 'Failed to disclose EEO-1',        type: 'yesno'   },
      { id: 'div_not_reported', label: 'Failed to report diversity data',  type: 'yesno'   },
      { id: 'ethnic_diversity', label: 'Ethnic Diversity',                 type: 'percent' },
      { id: 'gender_diversity', label: 'Gender Diversity',                 type: 'percent' },
      { id: 'total_diversity',  label: 'Total Diversity',                  type: 'percent' },
      { id: 'all_white',        label: 'All White?',                       type: 'yesno'   },
    ],
  },

  {
    id: 'exec',
    label: 'Exec comp attributes',
    type: 'multi',
    maxRows: 8,
    rowPlaceholder: 'Executive name',
    fields: [
      { id: 'exec_comp_comm',   label: 'Exec on Comp Com',  type: 'yesno'   },
      { id: 'total_annual',     label: 'Total Annual Comp', type: 'dollar'  },
      { id: 'disc_bonus',       label: 'Disc Bonus',        type: 'dollar'  },
      { id: 'bonus_ratio',      label: 'Bonus Ratio',       type: 'percent' },
      { id: 'auto_renewed',     label: 'Auto renewed',      type: 'yesno'   },
      { id: 'term_comp',        label: 'Term Comp',         type: 'dollar'  },
      { id: 'term_comp_ratio',  label: 'Term Comp Ratio',   type: 'percent' },
      { id: 'incr_last_3',      label: 'Incr Last 3 Yrs',  type: 'yesno'   },
    ],
  },

  {
    id: 'comp',
    label: 'Compensation attributes',
    type: 'single',
    rowTitle: 'Microsoft Corporation',
    rowSubtitle: 'Dec 5, 2025 annual meeting',
    fields: [
      { id: 'max_incentives',  label: 'Max Amt Paid: Incentives', type: 'dollar'  },
      { id: 'max_perquisites', label: 'Max Amt Paid: Perquisites',type: 'dollar'  },
      { id: 'comp_environ',    label: 'Comp tied to environ',     type: 'yesno'   },
      { id: 'comp_esg',        label: 'Comp tied to ESG',         type: 'yesno'   },
      { id: 'lt3_report',      label: '< 3 yrs report for all',   type: 'yesno'   },
      { id: 'median_emp_comp', label: 'Median Employee Comp',     type: 'dollar'  },
      { id: 'ceo_pay_ratio',   label: 'CEO Pay Ratio',            type: 'number'  },
      { id: 'pay_ratio_discl', label: 'Pay Ratio Not Discl?',     type: 'yesno'   },
      { id: 'say_on_pay',      label: 'Say on Pay Not Incl',      type: 'yesno'   },
      { id: 'exec_comp_yr',    label: 'Exec comp yr',             type: 'number'  },
      { id: 'recent_ipo',      label: 'Recent IPO Year',          type: 'yesno'   },
      { id: 'lti_50',          label: 'LTI >50% FTE',             type: 'yesno'   },
    ],
  },
];

// Build a set of all valid field IDs for input validation.
// Single: {section}_{field}   e.g. event_auditor
// Multi:  {section}_{row}_{field}  e.g. director_1_chair, director_1_name
function buildValidFieldIds() {
  const ids = new Set();
  for (const section of SECTIONS) {
    if (section.type === 'single') {
      for (const f of section.fields) ids.add(`${section.id}_${f.id}`);
    } else {
      for (let r = 1; r <= section.maxRows; r++) {
        ids.add(`${section.id}_${r}_name`); // row label (name)
        for (const f of section.fields) ids.add(`${section.id}_${r}_${f.id}`);
      }
    }
  }
  return ids;
}

// Build a lookup map: fieldId → { label, sectionLabel }
function buildFieldLookup() {
  const map = {};
  for (const section of SECTIONS) {
    if (section.type === 'single') {
      for (const f of section.fields) {
        map[`${section.id}_${f.id}`] = { label: f.label, sectionLabel: section.label };
      }
    } else {
      for (let r = 1; r <= section.maxRows; r++) {
        map[`${section.id}_${r}_name`] = { label: 'Name', sectionLabel: section.label };
        for (const f of section.fields) {
          map[`${section.id}_${r}_${f.id}`] = { label: `Row ${r}: ${f.label}`, sectionLabel: section.label };
        }
      }
    }
  }
  return map;
}

const VALID_FIELD_IDS = buildValidFieldIds();
const FIELD_LOOKUP    = buildFieldLookup();

module.exports = { SECTIONS, VALID_FIELD_IDS, FIELD_LOOKUP };

/**
 * RAKT-SETU BLOOD COMPATIBILITY RULES
 * Exact preservation of clinical compatibility rules from public/js/landing-3d.js.
 */

export const BLOOD_GROUP_CARDS = [
  { group: 'O-', rarity: 'Universal Donor', accentCrimson: true },
  { group: 'O+', rarity: 'High Demand', accentCrimson: false },
  { group: 'A-', rarity: 'Rh-Negative', accentCrimson: false },
  { group: 'A+', rarity: 'Common', accentCrimson: false },
  { group: 'B-', rarity: 'Rare', accentCrimson: false },
  { group: 'B+', rarity: 'High Demand', accentCrimson: false },
  { group: 'AB-', rarity: 'Very Rare', accentCrimson: false },
  { group: 'AB+', rarity: 'Universal Recipient', accentCrimson: false }
];

export const LANDING_COMPATIBILITY_RULES = {
  'O-': {
    canGiveTo: ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'],
    canReceiveFrom: ['O-'],
    note: 'Universal Red Cell Donor: O- red blood cells can be transfused to patients of all blood groups in emergency trauma situations.'
  },
  'O+': {
    canGiveTo: ['O+', 'A+', 'B+', 'AB+'],
    canReceiveFrom: ['O-', 'O+'],
    note: 'Most Requested Blood Type: O+ is the most prevalent blood type in Punjab. Can give to any Rh-positive recipient.'
  },
  'A-': {
    canGiveTo: ['A-', 'A+', 'AB-', 'AB+'],
    canReceiveFrom: ['O-', 'A-'],
    note: 'Critical Negative Blood: A- donors can safely support all A and AB patients across both negative and positive Rh types.'
  },
  'A+': {
    canGiveTo: ['A+', 'AB+'],
    canReceiveFrom: ['O-', 'O+', 'A-', 'A+'],
    note: 'High Hospital Utility: A+ red cells are widely used in scheduled cardiac surgeries and ongoing hematology therapies.'
  },
  'B-': {
    canGiveTo: ['B-', 'B+', 'AB-', 'AB+'],
    canReceiveFrom: ['O-', 'B-'],
    note: 'Rare Rh-Negative Type: High regional demand for pediatric surgery units and thalassemia patients requiring regular transfusions.'
  },
  'B+': {
    canGiveTo: ['B+', 'AB+'],
    canReceiveFrom: ['O-', 'O+', 'B-', 'B+'],
    note: 'Major Regional Reserve: Highly needed across emergency trauma departments in Patiala and Punjab healthcare facilities.'
  },
  'AB-': {
    canGiveTo: ['AB-', 'AB+'],
    canReceiveFrom: ['O-', 'A-', 'B-', 'AB-'],
    note: 'Rarest Blood Group: Less than 1% of the population. Universal recipient for all Rh-negative donor red cells.'
  },
  'AB+': {
    canGiveTo: ['AB+'],
    canReceiveFrom: ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'],
    note: 'Universal Red Cell Recipient: Can receive red blood cells from any blood type. Also serves as the Universal Plasma Donor.'
  }
};

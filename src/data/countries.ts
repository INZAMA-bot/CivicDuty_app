import { CountryCode, CountryInfo, Department, TerritoryNode } from '../types';
import { UG_ADDITIONAL_TERRITORY_NODES } from './ugandaDistrictsAndCities';
export { getDept, allDepts } from '../utils/helpers';

export const COUNTRIES: Record<string, CountryInfo> = {
  // Africa Primary
  UG: { name: 'Uganda', node: 'UG_NODE_01', id_label: 'National ID No.', id_ph: 'CM9000XXXXXXXXXXX', flag: 'UG', currency: 'UGX' },
  KE: { name: 'Kenya', node: 'KE_NODE_02', id_label: 'National ID Number', id_ph: '12345678', flag: 'KE', currency: 'KES' },
  NG: { name: 'Nigeria', node: 'NG_NODE_05', id_label: 'NIN (11 digits)', id_ph: '12345678901', flag: 'NG', currency: 'NGN' },
  GH: { name: 'Ghana', node: 'GH_NODE_03', id_label: 'Ghana Card No.', id_ph: 'GHA-XXXXXXXXX-X', flag: 'GH', currency: 'GHS' },
  RW: { name: 'Rwanda', node: 'RW_NODE_04', id_label: 'National ID No.', id_ph: '1 XXXX X XXXXXXX X XX', flag: 'RW', currency: 'RWF' },
  TZ: { name: 'Tanzania', node: 'TZ_NODE_06', id_label: 'NIDA Card No.', id_ph: '19900101-12345-00001-12', flag: 'TZ', currency: 'TZS' },
  ZA: { name: 'South Africa', node: 'ZA_NODE_07', id_label: 'SA ID Number', id_ph: '9001010000080', flag: 'ZA', currency: 'ZAR' },
  ET: { name: 'Ethiopia', node: 'ET_NODE_08', id_label: 'Fayda ID Number', id_ph: 'ET-9000-123456', flag: 'ET', currency: 'ETB' },
  EG: { name: 'Egypt', node: 'EG_NODE_09', id_label: 'National ID (14 digits)', id_ph: '29801011234567', flag: 'EG', currency: 'EGP' },
  SN: { name: 'Senegal', node: 'SN_NODE_10', id_label: 'Carte CEDEAO / NINEA', id_ph: '1 750 1990 12345', flag: 'SN', currency: 'XOF' },
  ZM: { name: 'Zambia', node: 'ZM_NODE_11', id_label: 'NRC Number', id_ph: '123456/11/1', flag: 'ZM', currency: 'ZMW' },
  ZW: { name: 'Zimbabwe', node: 'ZW_NODE_12', id_label: 'National ID No.', id_ph: '63-123456 A 63', flag: 'ZW', currency: 'ZWG' },
  AO: { name: 'Angola', node: 'AO_NODE_16', id_label: 'BI / NIF Number', id_ph: '000123456LA012', flag: 'AO', currency: 'AOA' },
  BJ: { name: 'Benin', node: 'BJ_NODE_17', id_label: 'Numéro NPI / CIP', id_ph: '1234567890', flag: 'BJ', currency: 'XOF' },
  BW: { name: 'Botswana', node: 'BW_NODE_18', id_label: 'Omang ID Card', id_ph: '123412345', flag: 'BW', currency: 'BWP' },
  BF: { name: 'Burkina Faso', node: 'BF_NODE_19', id_label: 'CNIB Card No.', id_ph: 'B1234567', flag: 'BF', currency: 'XOF' },
  BI: { name: 'Burundi', node: 'BI_NODE_20', id_label: 'Carte Nationale d\'Identité', id_ph: '123456/90', flag: 'BI', currency: 'BIF' },
  CM: { name: 'Cameroon', node: 'CM_NODE_21', id_label: 'CNI Number', id_ph: '112233445', flag: 'CM', currency: 'XAF' },
  CV: { name: 'Cape Verde', node: 'CV_NODE_22', id_label: 'CNI / Passaporte', id_ph: '1234567', flag: 'CV', currency: 'CVE' },
  CF: { name: 'Central African Republic', node: 'CF_NODE_23', id_label: 'Carte d\'Identité', id_ph: '12345678', flag: 'CF', currency: 'XAF' },
  TD: { name: 'Chad', node: 'TD_NODE_24', id_label: 'Carte d\'Identité Nationale', id_ph: '123456789', flag: 'TD', currency: 'XAF' },
  KM: { name: 'Comoros', node: 'KM_NODE_25', id_label: 'CNI Comores', id_ph: '1234567', flag: 'KM', currency: 'KMF' },
  CG: { name: 'Congo (Brazzaville)', node: 'CG_NODE_26', id_label: 'CNI Congo', id_ph: '123456789', flag: 'CG', currency: 'XAF' },
  CD: { name: 'Congo (DRC)', node: 'CD_NODE_27', id_label: 'Carte d\'Electeur / CNI', id_ph: '12345678901', flag: 'CD', currency: 'CDF' },
  CI: { name: 'Côte d\'Ivoire', node: 'CI_NODE_28', id_label: 'NNI / Carte CNI', id_ph: 'C0012345678', flag: 'CI', currency: 'XOF' },
  DJ: { name: 'Djibouti', node: 'DJ_NODE_29', id_label: 'CNI Djibouti', id_ph: '1234567', flag: 'DJ', currency: 'DJF' },
  GQ: { name: 'Equatorial Guinea', node: 'GQ_NODE_30', id_label: 'DNI Guinea Ecuatorial', id_ph: '12345678', flag: 'GQ', currency: 'XAF' },
  ER: { name: 'Eritrea', node: 'ER_NODE_31', id_label: 'National ID Card', id_ph: '12345678', flag: 'ER', currency: 'ERN' },
  SZ: { name: 'Eswatini', node: 'SZ_NODE_32', id_label: 'National ID Number', id_ph: '900101000', flag: 'SZ', currency: 'SZL' },
  GA: { name: 'Gabon', node: 'GA_NODE_33', id_label: 'CNI Gabon', id_ph: '123456789', flag: 'GA', currency: 'XAF' },
  GM: { name: 'Gambia', node: 'GM_NODE_34', id_label: 'Gambia National ID', id_ph: '12345678', flag: 'GM', currency: 'GMD' },
  GN: { name: 'Guinea', node: 'GN_NODE_35', id_label: 'CNI Guinée', id_ph: '123456789', flag: 'GN', currency: 'GNF' },
  GW: { name: 'Guinea-Bissau', node: 'GW_NODE_36', id_label: 'Bilhete de Identidade', id_ph: '1234567', flag: 'GW', currency: 'XOF' },
  LS: { name: 'Lesotho', node: 'LS_NODE_37', id_label: 'National ID Number', id_ph: '123456789', flag: 'LS', currency: 'LSL' },
  LR: { name: 'Liberia', node: 'LR_NODE_38', id_label: 'NIR National ID', id_ph: '12345678', flag: 'LR', currency: 'LRD' },
  LY: { name: 'Libya', node: 'LY_NODE_39', id_label: 'National ID (NID)', id_ph: '119900123456', flag: 'LY', currency: 'LYD' },
  MG: { name: 'Madagascar', node: 'MG_NODE_40', id_label: 'CIN Madagascar', id_ph: '101 234 567 890', flag: 'MG', currency: 'MGA' },
  MW: { name: 'Malawi', node: 'MW_NODE_41', id_label: 'National ID Number', id_ph: 'A1B2C3D4', flag: 'MW', currency: 'MWK' },
  ML: { name: 'Mali', node: 'ML_NODE_42', id_label: 'NINA Card Number', id_ph: '12345678901234', flag: 'ML', currency: 'XOF' },
  MR: { name: 'Mauritania', node: 'MR_NODE_43', id_label: 'NNI Mauritanie', id_ph: '1234567890', flag: 'MR', currency: 'MRU' },
  MU: { name: 'Mauritius', node: 'MU_NODE_44', id_label: 'National Identity Card', id_ph: 'A123456789012B', flag: 'MU', currency: 'MUR' },
  MA: { name: 'Morocco', node: 'MA_NODE_45', id_label: 'CNIE Maroc', id_ph: 'AB123456', flag: 'MA', currency: 'MAD' },
  MZ: { name: 'Mozambique', node: 'MZ_NODE_46', id_label: 'BI Moçambique', id_ph: '123456789012A', flag: 'MZ', currency: 'MZN' },
  NA: { name: 'Namibia', node: 'NA_NODE_47', id_label: 'Namibian ID Card', id_ph: '90010100123', flag: 'NA', currency: 'NAD' },
  NE: { name: 'Niger', node: 'NE_NODE_48', id_label: 'CNI Niger', id_ph: '123456789', flag: 'NE', currency: 'XOF' },
  ST: { name: 'São Tomé and Príncipe', node: 'ST_NODE_49', id_label: 'Cartão de Cidadão', id_ph: '1234567', flag: 'ST', currency: 'STN' },
  SC: { name: 'Seychelles', node: 'SC_NODE_50', id_label: 'NIN Seychelles', id_ph: '900-1234-1-1-00', flag: 'SC', currency: 'SCR' },
  SL: { name: 'Sierra Leone', node: 'SL_NODE_51', id_label: 'NCRA National ID', id_ph: '1234567890', flag: 'SL', currency: 'SLE' },
  SO: { name: 'Somalia', node: 'SO_NODE_52', id_label: 'National ID Card', id_ph: '1234567890', flag: 'SO', currency: 'SOS' },
  SS: { name: 'South Sudan', node: 'SS_NODE_53', id_label: 'National ID Number', id_ph: '123456789', flag: 'SS', currency: 'SSP' },
  SD: { name: 'Sudan', node: 'SD_NODE_54', id_label: 'National Number', id_ph: '12345678901', flag: 'SD', currency: 'SDG' },
  TG: { name: 'Togo', node: 'TG_NODE_55', id_label: 'Carte Nationale d\'Identité', id_ph: '123456789', flag: 'TG', currency: 'XOF' },
  TN: { name: 'Tunisia', node: 'TN_NODE_56', id_label: 'CIN Tunisie', id_ph: '01234567', flag: 'TN', currency: 'TND' },

  // Americas & Caribbean
  US: { name: 'United States', node: 'US_NODE_13', id_label: "Driver's License / SSN", id_ph: 'A1234567', flag: 'US', currency: 'USD' },
  CA: { name: 'Canada', node: 'CA_NODE_57', id_label: 'SIN / Driver License', id_ph: '123-456-789', flag: 'CA', currency: 'CAD' },
  MX: { name: 'Mexico', node: 'MX_NODE_58', id_label: 'CURP / INE Clave', id_ph: 'ABCD900101HDFXXX00', flag: 'MX', currency: 'MXN' },
  BR: { name: 'Brazil', node: 'BR_NODE_59', id_label: 'CPF / RG Number', id_ph: '123.456.789-00', flag: 'BR', currency: 'BRL' },
  AR: { name: 'Argentina', node: 'AR_NODE_60', id_label: 'DNI Argentina', id_ph: '12.345.678', flag: 'AR', currency: 'ARS' },
  CL: { name: 'Chile', node: 'CL_NODE_61', id_label: 'RUT / RUN Number', id_ph: '12.345.678-K', flag: 'CL', currency: 'CLP' },
  CO: { name: 'Colombia', node: 'CO_NODE_62', id_label: 'Cédula de Ciudadanía', id_ph: '1.234.567.890', flag: 'CO', currency: 'COP' },
  PE: { name: 'Peru', node: 'PE_NODE_63', id_label: 'DNI Peru', id_ph: '12345678', flag: 'PE', currency: 'PEN' },
  VE: { name: 'Venezuela', node: 'VE_NODE_64', id_label: 'Cédula de Identidad', id_ph: 'V-12.345.678', flag: 'VE', currency: 'VES' },
  EC: { name: 'Ecuador', node: 'EC_NODE_65', id_label: 'Cédula de Identidad', id_ph: '1712345678', flag: 'EC', currency: 'USD' },
  JM: { name: 'Jamaica', node: 'JM_NODE_66', id_label: 'TRN Number', id_ph: '123-456-789', flag: 'JM', currency: 'JMD' },
  HT: { name: 'Haiti', node: 'HT_NODE_67', id_label: 'NIF / CIN Haiti', id_ph: '000-000-000-0', flag: 'HT', currency: 'HTG' },
  TT: { name: 'Trinidad and Tobago', node: 'TT_NODE_68', id_label: 'National ID Card', id_ph: '19900101012', flag: 'TT', currency: 'TTD' },

  // Europe & Central Asia
  GB: { name: 'United Kingdom', node: 'GB_NODE_14', id_label: 'National Insurance No.', id_ph: 'QQ 12 34 56 A', flag: 'GB', currency: 'GBP' },
  DE: { name: 'Germany', node: 'DE_NODE_69', id_label: 'Personalausweis ID', id_ph: 'T22000129', flag: 'DE', currency: 'EUR' },
  FR: { name: 'France', node: 'FR_NODE_70', id_label: 'Numéro Sécurité Sociale / CNI', id_ph: '1 90 01 75 123 456 78', flag: 'FR', currency: 'EUR' },
  IT: { name: 'Italy', node: 'IT_NODE_71', id_label: 'Codice Fiscale', id_ph: 'RSSMRA80A01H501U', flag: 'IT', currency: 'EUR' },
  ES: { name: 'Spain', node: 'ES_NODE_72', id_label: 'DNI / NIE Number', id_ph: '12345678Z', flag: 'ES', currency: 'EUR' },
  NL: { name: 'Netherlands', node: 'NL_NODE_73', id_label: 'BSN (Burgerservicenummer)', id_ph: '123456789', flag: 'NL', currency: 'EUR' },
  SE: { name: 'Sweden', node: 'SE_NODE_74', id_label: 'Personnummer', id_ph: '19900101-1234', flag: 'SE', currency: 'SEK' },
  NO: { name: 'Norway', node: 'NO_NODE_75', id_label: 'Fødselsnummer', id_ph: '01019012345', flag: 'NO', currency: 'NOK' },
  FI: { name: 'Finland', node: 'FI_NODE_76', id_label: 'Henkilötunnus (HETU)', id_ph: '010190-123A', flag: 'FI', currency: 'EUR' },
  DK: { name: 'Denmark', node: 'DK_NODE_77', id_label: 'CPR-nummer', id_ph: '010190-1234', flag: 'DK', currency: 'DKK' },
  PL: { name: 'Poland', node: 'PL_NODE_78', id_label: 'PESEL Number', id_ph: '90010112345', flag: 'PL', currency: 'PLN' },
  UA: { name: 'Ukraine', node: 'UA_NODE_79', id_label: 'Tax ID / Passport No.', id_ph: '1234567890', flag: 'UA', currency: 'UAH' },
  IE: { name: 'Ireland', node: 'IE_NODE_80', id_label: 'PPS Number', id_ph: '1234567T', flag: 'IE', currency: 'EUR' },
  CH: { name: 'Switzerland', node: 'CH_NODE_81', id_label: 'AHV / NAVS13 Number', id_ph: '756.1234.5678.90', flag: 'CH', currency: 'CHF' },
  AT: { name: 'Austria', node: 'AT_NODE_82', id_label: 'Sozialversicherungsnummer', id_ph: '1234 010190', flag: 'AT', currency: 'EUR' },
  BE: { name: 'Belgium', node: 'BE_NODE_83', id_label: 'Rijksregisternummer', id_ph: '90.01.01-123.45', flag: 'BE', currency: 'EUR' },
  PT: { name: 'Portugal', node: 'PT_NODE_84', id_label: 'NIF / Cartão de Cidadão', id_ph: '12345678 9 ZZ1', flag: 'PT', currency: 'EUR' },
  GR: { name: 'Greece', node: 'GR_NODE_85', id_label: 'AMKA / AMDA', id_ph: '01019012345', flag: 'GR', currency: 'EUR' },
  TR: { name: 'Türkiye', node: 'TR_NODE_86', id_label: 'T.C. Kimlik No', id_ph: '12345678901', flag: 'TR', currency: 'TRY' },
  RU: { name: 'Russia', node: 'RU_NODE_198', id_label: 'SNILS / Passport ID', id_ph: '123-456-789 00', flag: 'RU', currency: 'RUB' },

  // Middle East & Asia Pacific
  IN: { name: 'India', node: 'IN_NODE_15', id_label: 'Aadhaar Number (12 digits)', id_ph: '1234 5678 9012', flag: 'IN', currency: 'INR' },
  PK: { name: 'Pakistan', node: 'PK_NODE_87', id_label: 'CNIC Number', id_ph: '61101-1234567-1', flag: 'PK', currency: 'PKR' },
  BD: { name: 'Bangladesh', node: 'BD_NODE_88', id_label: 'Smart NID Card', id_ph: '1234567890', flag: 'BD', currency: 'BDT' },
  CN: { name: 'China', node: 'CN_NODE_89', id_label: 'Resident ID Card', id_ph: '110101199001011234', flag: 'CN', currency: 'CNY' },
  JP: { name: 'Japan', node: 'JP_NODE_90', id_label: 'My Number Card', id_ph: '1234 5678 9012', flag: 'JP', currency: 'JPY' },
  KR: { name: 'South Korea', node: 'KR_NODE_91', id_label: 'RRN (Resident Reg. No.)', id_ph: '900101-1234567', flag: 'KR', currency: 'KRW' },
  ID: { name: 'Indonesia', node: 'ID_NODE_92', id_label: 'NIK / KTP Number', id_ph: '3171010101900001', flag: 'ID', currency: 'IDR' },
  PH: { name: 'Philippines', node: 'PH_NODE_93', id_label: 'PhilSys National ID', id_ph: '1234-5678-9012', flag: 'PH', currency: 'PHP' },
  VN: { name: 'Vietnam', node: 'VN_NODE_94', id_label: 'CCCD / Citizen ID', id_ph: '001090123456', flag: 'VN', currency: 'VND' },
  TH: { name: 'Thailand', node: 'TH_NODE_95', id_label: 'Thai National ID Card', id_ph: '1 2345 67890 12 3', flag: 'TH', currency: 'THB' },
  MY: { name: 'Malaysia', node: 'MY_NODE_96', id_label: 'MyKad Number', id_ph: '900101-14-1234', flag: 'MY', currency: 'MYR' },
  SG: { name: 'Singapore', node: 'SG_NODE_97', id_label: 'NRIC / FIN Number', id_ph: 'S1234567A', flag: 'SG', currency: 'SGD' },
  AE: { name: 'United Arab Emirates', node: 'AE_NODE_98', id_label: 'Emirates ID Card', id_ph: '784-1990-1234567-1', flag: 'AE', currency: 'AED' },
  SA: { name: 'Saudi Arabia', node: 'SA_NODE_99', id_label: 'Iqama / National ID', id_ph: '1012345678', flag: 'SA', currency: 'SAR' },
  QA: { name: 'Qatar', node: 'QA_NODE_100', id_label: 'QID Qatar ID', id_ph: '29012345678', flag: 'QA', currency: 'QAR' },
  AU: { name: 'Australia', node: 'AU_NODE_101', id_label: 'Driver License / Medicare', id_ph: '12345678', flag: 'AU', currency: 'AUD' },
  NZ: { name: 'New Zealand', node: 'NZ_NODE_102', id_label: 'NHI / Driver Licence', id_ph: 'ABC1234', flag: 'NZ', currency: 'NZD' },

  // Additional Africa
  DZ: { name: 'Algeria', node: 'DZ_NODE_103', id_label: 'NIN Algérie', id_ph: '199012345678', flag: 'DZ', currency: 'DZD' },

  // Additional Americas & Caribbean
  BO: { name: 'Bolivia', node: 'BO_NODE_104', id_label: 'Cédula de Identidad', id_ph: '1234567 LP', flag: 'BO', currency: 'BOB' },
  PY: { name: 'Paraguay', node: 'PY_NODE_105', id_label: 'Cédula de Identidad Civil', id_ph: '1.234.567', flag: 'PY', currency: 'PYG' },
  UY: { name: 'Uruguay', node: 'UY_NODE_106', id_label: 'Cédula de Identidad', id_ph: '1.234.567-8', flag: 'UY', currency: 'UYU' },
  GY: { name: 'Guyana', node: 'GY_NODE_107', id_label: 'National ID Card', id_ph: '123456789', flag: 'GY', currency: 'GYD' },
  SR: { name: 'Suriname', node: 'SR_NODE_108', id_label: 'ID-kaart', id_ph: 'FA123456', flag: 'SR', currency: 'SRD' },
  BZ: { name: 'Belize', node: 'BZ_NODE_109', id_label: 'Social Security Card', id_ph: '123-456-789', flag: 'BZ', currency: 'BZD' },
  CR: { name: 'Costa Rica', node: 'CR_NODE_110', id_label: 'Cédula de Identidad', id_ph: '1-1234-0567', flag: 'CR', currency: 'CRC' },
  SV: { name: 'El Salvador', node: 'SV_NODE_111', id_label: 'DUI (Documento Único)', id_ph: '01234567-8', flag: 'SV', currency: 'USD' },
  GT: { name: 'Guatemala', node: 'GT_NODE_112', id_label: 'DPI (Documento Personal)', id_ph: '1234 56789 0101', flag: 'GT', currency: 'GTQ' },
  HN: { name: 'Honduras', node: 'HN_NODE_113', id_label: 'DNI Honduras', id_ph: '0801-1990-12345', flag: 'HN', currency: 'HNL' },
  NI: { name: 'Nicaragua', node: 'NI_NODE_114', id_label: 'Cédula de Identidad', id_ph: '001-010190-0001A', flag: 'NI', currency: 'NIO' },
  PA: { name: 'Panama', node: 'PA_NODE_115', id_label: 'Cédula de Identidad', id_ph: '8-123-4567', flag: 'PA', currency: 'PAB' },
  CU: { name: 'Cuba', node: 'CU_NODE_116', id_label: 'Carné de Identidad', id_ph: '90010112345', flag: 'CU', currency: 'CUP' },
  DO: { name: 'Dominican Republic', node: 'DO_NODE_117', id_label: 'Cédula de Identidad', id_ph: '001-1234567-8', flag: 'DO', currency: 'DOP' },
  BS: { name: 'Bahamas', node: 'BS_NODE_118', id_label: 'National Insurance Card', id_ph: '12345678', flag: 'BS', currency: 'BSD' },
  BB: { name: 'Barbados', node: 'BB_NODE_119', id_label: 'National ID Number', id_ph: '900101-0123', flag: 'BB', currency: 'BBD' },
  AG: { name: 'Antigua and Barbuda', node: 'AG_NODE_120', id_label: 'National ID / Passport', id_ph: 'AB123456', flag: 'AG', currency: 'XCD' },
  DM: { name: 'Dominica', node: 'DM_NODE_121', id_label: 'National ID', id_ph: 'DM123456', flag: 'DM', currency: 'XCD' },
  GD: { name: 'Grenada', node: 'GD_NODE_122', id_label: 'National Insurance Card', id_ph: '123456', flag: 'GD', currency: 'XCD' },
  KN: { name: 'Saint Kitts and Nevis', node: 'KN_NODE_123', id_label: 'Social Security Number', id_ph: '123456', flag: 'KN', currency: 'XCD' },
  LC: { name: 'Saint Lucia', node: 'LC_NODE_124', id_label: 'National ID Card', id_ph: '123456789', flag: 'LC', currency: 'XCD' },
  VC: { name: 'Saint Vincent & Grenadines', node: 'VC_NODE_125', id_label: 'National ID', id_ph: '123456', flag: 'VC', currency: 'XCD' },

  // Additional Europe
  AL: { name: 'Albania', node: 'AL_NODE_126', id_label: 'Letërnjoftim ID', id_ph: 'A01234567B', flag: 'AL', currency: 'ALL' },
  AD: { name: 'Andorra', node: 'AD_NODE_127', id_label: 'DNI Andorrà', id_ph: '123456A', flag: 'AD', currency: 'EUR' },
  AM: { name: 'Armenia', node: 'AM_NODE_128', id_label: 'National ID Card', id_ph: '123456789', flag: 'AM', currency: 'AMD' },
  AZ: { name: 'Azerbaijan', node: 'AZ_NODE_129', id_label: 'Şəxsiyyət Vəsiqəsi', id_ph: 'AZE12345678', flag: 'AZ', currency: 'AZN' },
  BY: { name: 'Belarus', node: 'BY_NODE_130', id_label: 'Passport ID No.', id_ph: 'AB1234567', flag: 'BY', currency: 'BYN' },
  BA: { name: 'Bosnia and Herzegovina', node: 'BA_NODE_131', id_label: 'JMBG', id_ph: '0101990123456', flag: 'BA', currency: 'BAM' },
  BG: { name: 'Bulgaria', node: 'BG_NODE_132', id_label: 'EGN (ЕГН)', id_ph: '9001011234', flag: 'BG', currency: 'BGN' },
  HR: { name: 'Croatia', node: 'HR_NODE_133', id_label: 'OIB Number', id_ph: '12345678901', flag: 'HR', currency: 'EUR' },
  CY: { name: 'Cyprus', node: 'CY_NODE_134', id_label: 'Identity Card No.', id_ph: '123456', flag: 'CY', currency: 'EUR' },
  CZ: { name: 'Czech Republic', node: 'CZ_NODE_135', id_label: 'Rodné číslo / Občanský průkaz', id_ph: '900101/1234', flag: 'CZ', currency: 'CZK' },
  EE: { name: 'Estonia', node: 'EE_NODE_136', id_label: 'Isikukood', id_ph: '39001011234', flag: 'EE', currency: 'EUR' },
  GE: { name: 'Georgia', node: 'GE_NODE_137', id_label: 'Personal Number', id_ph: '01019012345', flag: 'GE', currency: 'GEL' },
  HU: { name: 'Hungary', node: 'HU_NODE_138', id_label: 'Személyi igazolvány', id_ph: '123456AB', flag: 'HU', currency: 'HUF' },
  IS: { name: 'Iceland', node: 'IS_NODE_139', id_label: 'Kennitala', id_ph: '010190-1239', flag: 'IS', currency: 'ISK' },
  XK: { name: 'Kosovo', node: 'XK_NODE_140', id_label: 'Letërnjoftim Kosovë', id_ph: '1001234567', flag: 'XK', currency: 'EUR' },
  LV: { name: 'Latvia', node: 'LV_NODE_141', id_label: 'Personas kods', id_ph: '010190-12345', flag: 'LV', currency: 'EUR' },
  LI: { name: 'Liechtenstein', node: 'LI_NODE_142', id_label: 'Identitätskarte', id_ph: '123456', flag: 'LI', currency: 'CHF' },
  LT: { name: 'Lithuania', node: 'LT_NODE_143', id_label: 'Asmens kodas', id_ph: '39001011234', flag: 'LT', currency: 'EUR' },
  LU: { name: 'Luxembourg', node: 'LU_NODE_144', id_label: 'Numéro matricule', id_ph: '1990 0101 123 45', flag: 'LU', currency: 'EUR' },
  MT: { name: 'Malta', node: 'MT_NODE_145', id_label: 'Identity Card Number', id_ph: '123456M', flag: 'MT', currency: 'EUR' },
  MD: { name: 'Moldova', node: 'MD_NODE_146', id_label: 'IDNP', id_ph: '2001234567890', flag: 'MD', currency: 'MDL' },
  MC: { name: 'Monaco', node: 'MC_NODE_147', id_label: 'Carte d\'Identité', id_ph: '123456', flag: 'MC', currency: 'EUR' },
  ME: { name: 'Montenegro', node: 'ME_NODE_148', id_label: 'JMBG', id_ph: '0101990123456', flag: 'ME', currency: 'EUR' },
  MK: { name: 'North Macedonia', node: 'MK_NODE_149', id_label: 'EMBG', id_ph: '0101990123456', flag: 'MK', currency: 'MKD' },
  RO: { name: 'Romania', node: 'RO_NODE_150', id_label: 'CNP (Cod Numeric Personal)', id_ph: '1900101123456', flag: 'RO', currency: 'RON' },
  SM: { name: 'San Marino', node: 'SM_NODE_151', id_label: 'Carta d\'Identità', id_ph: '12345', flag: 'SM', currency: 'EUR' },
  RS: { name: 'Serbia', node: 'RS_NODE_152', id_label: 'JMBG', id_ph: '0101990123456', flag: 'RS', currency: 'RSD' },
  SK: { name: 'Slovakia', node: 'SK_NODE_153', id_label: 'Rodné číslo', id_ph: '900101/1234', flag: 'SK', currency: 'EUR' },
  SI: { name: 'Slovenia', node: 'SI_NODE_154', id_label: 'EMŠO', id_ph: '0101990500123', flag: 'SI', currency: 'EUR' },
  VA: { name: 'Vatican City', node: 'VA_NODE_155', id_label: 'Cittadinanza Vaticana', id_ph: 'VA-1234', flag: 'VA', currency: 'EUR' },

  // Middle East
  BH: { name: 'Bahrain', node: 'BH_NODE_156', id_label: 'CPR Number', id_ph: '900112345', flag: 'BH', currency: 'BHD' },
  IQ: { name: 'Iraq', node: 'IQ_NODE_157', id_label: 'National Card ID', id_ph: '199012345678', flag: 'IQ', currency: 'IQD' },
  IL: { name: 'Israel', node: 'IL_NODE_158', id_label: 'Teudat Zehut', id_ph: '012345678', flag: 'IL', currency: 'ILS' },
  JO: { name: 'Jordan', node: 'JO_NODE_159', id_label: 'National ID Number', id_ph: '9901012345', flag: 'JO', currency: 'JOD' },
  KW: { name: 'Kuwait', node: 'KW_NODE_160', id_label: 'Civil ID Number', id_ph: '290010112345', flag: 'KW', currency: 'KWD' },
  LB: { name: 'Lebanon', node: 'LB_NODE_161', id_label: 'Carte d\'Identité', id_ph: '12345678', flag: 'LB', currency: 'LBP' },
  OM: { name: 'Oman', node: 'OM_NODE_162', id_label: 'Civil Number', id_ph: '12345678', flag: 'OM', currency: 'OMR' },
  PS: { name: 'Palestine', node: 'PS_NODE_163', id_label: 'Hawiyya ID', id_ph: '912345678', flag: 'PS', currency: 'ILS' },
  SY: { name: 'Syria', node: 'SY_NODE_164', id_label: 'National Number', id_ph: '01010012345', flag: 'SY', currency: 'SYP' },
  YE: { name: 'Yemen', node: 'YE_NODE_165', id_label: 'National Number', id_ph: '01010123456', flag: 'YE', currency: 'YER' },
  IR: { name: 'Iran', node: 'IR_NODE_166', id_label: 'National ID Card', id_ph: '0012345678', flag: 'IR', currency: 'IRR' },

  // Asia
  AF: { name: 'Afghanistan', node: 'AF_NODE_167', id_label: 'Tazkira National ID', id_ph: '1234-5678-9012', flag: 'AF', currency: 'AFN' },
  BT: { name: 'Bhutan', node: 'BT_NODE_168', id_label: 'Citizenship ID Card', id_ph: '11201001234', flag: 'BT', currency: 'BTN' },
  BN: { name: 'Brunei', node: 'BN_NODE_169', id_label: 'Smart Identity Card', id_ph: '00-123456', flag: 'BN', currency: 'BND' },
  KH: { name: 'Cambodia', node: 'KH_NODE_170', id_label: 'Khmer Identity Card', id_ph: '012345678', flag: 'KH', currency: 'KHR' },
  KZ: { name: 'Kazakhstan', node: 'KZ_NODE_171', id_label: 'IIN (ИИН)', id_ph: '900101300123', flag: 'KZ', currency: 'KZT' },
  KG: { name: 'Kyrgyzstan', node: 'KG_NODE_172', id_label: 'PIN (ПИН)', id_ph: '10101199000123', flag: 'KG', currency: 'KGS' },
  LA: { name: 'Laos', node: 'LA_NODE_173', id_label: 'National ID Card', id_ph: '123456789', flag: 'LA', currency: 'LAK' },
  MV: { name: 'Maldives', node: 'MV_NODE_174', id_label: 'National Identity Card', id_ph: 'A123456', flag: 'MV', currency: 'MVR' },
  MN: { name: 'Mongolia', node: 'MN_NODE_175', id_label: 'Citizen ID (Регистр)', id_ph: 'УБ90010112', flag: 'MN', currency: 'MNT' },
  MM: { name: 'Myanmar', node: 'MM_NODE_176', id_label: 'NRC Number', id_ph: '12/DAGAMA(N)123456', flag: 'MM', currency: 'MMK' },
  NP: { name: 'Nepal', node: 'NP_NODE_177', id_label: 'Citizenship Number', id_ph: '12-01-75-12345', flag: 'NP', currency: 'NPR' },
  KP: { name: 'North Korea', node: 'KP_NODE_178', id_label: 'Citizen Certificate', id_ph: 'KP-12345678', flag: 'KP', currency: 'KPW' },
  LK: { name: 'Sri Lanka', node: 'LK_NODE_179', id_label: 'NIC Number', id_ph: '199001234567', flag: 'LK', currency: 'LKR' },
  TJ: { name: 'Tajikistan', node: 'TJ_NODE_180', id_label: 'Passport ID', id_ph: 'A1234567', flag: 'TJ', currency: 'TJS' },
  TL: { name: 'Timor-Leste', node: 'TL_NODE_181', id_label: 'Bilhete de Identidade', id_ph: '1234567', flag: 'TL', currency: 'USD' },
  TM: { name: 'Turkmenistan', node: 'TM_NODE_182', id_label: 'Passport Number', id_ph: 'I-AS 123456', flag: 'TM', currency: 'TMT' },
  UZ: { name: 'Uzbekistan', node: 'UZ_NODE_183', id_label: 'PINFL', id_ph: '30101901234567', flag: 'UZ', currency: 'UZS' },
  TW: { name: 'Taiwan', node: 'TW_NODE_184', id_label: 'National ID Card', id_ph: 'A123456789', flag: 'TW', currency: 'TWD' },
  HK: { name: 'Hong Kong', node: 'HK_NODE_185', id_label: 'HKID Card', id_ph: 'A123456(7)', flag: 'HK', currency: 'HKD' },

  // Oceania
  FJ: { name: 'Fiji', node: 'FJ_NODE_186', id_label: 'Joint FNPF/FRCS ID', id_ph: '123456789', flag: 'FJ', currency: 'FJD' },
  KI: { name: 'Kiribati', node: 'KI_NODE_187', id_label: 'National ID', id_ph: 'KI-123456', flag: 'KI', currency: 'AUD' },
  MH: { name: 'Marshall Islands', node: 'MH_NODE_188', id_label: 'Social Security Card', id_ph: '123-45-6789', flag: 'MH', currency: 'USD' },
  FM: { name: 'Micronesia', node: 'FM_NODE_189', id_label: 'Social Security Number', id_ph: '123-45-6789', flag: 'FM', currency: 'USD' },
  NR: { name: 'Nauru', node: 'NR_NODE_190', id_label: 'National ID', id_ph: 'NR-1234', flag: 'NR', currency: 'AUD' },
  PW: { name: 'Palau', node: 'PW_NODE_191', id_label: 'Social Security Number', id_ph: '12-34-5678', flag: 'PW', currency: 'USD' },
  PG: { name: 'Papua New Guinea', node: 'PG_NODE_192', id_label: 'NID Card', id_ph: '1001234567', flag: 'PG', currency: 'PGK' },
  WS: { name: 'Samoa', node: 'WS_NODE_193', id_label: 'National ID', id_ph: 'WS-123456', flag: 'WS', currency: 'WST' },
  SB: { name: 'Solomon Islands', node: 'SB_NODE_194', id_label: 'National ID', id_ph: 'SB-123456', flag: 'SB', currency: 'SBD' },
  TO: { name: 'Tonga', node: 'TO_NODE_195', id_label: 'National ID Card', id_ph: 'TO-123456', flag: 'TO', currency: 'TOP' },
  TV: { name: 'Tuvalu', node: 'TV_NODE_196', id_label: 'National ID', id_ph: 'TV-1234', flag: 'TV', currency: 'AUD' },
  VU: { name: 'Vanuatu', node: 'VU_NODE_197', id_label: 'National ID Card', id_ph: 'VU-123456', flag: 'VU', currency: 'VUV' },
};

export const TERRITORY: Record<CountryCode, TerritoryNode[]> = {
  UG: [
    {
      id: 'kla',
      name: 'Kampala District',
      region: 'CENTRAL',
      children: [
        {
          id: 'nakawa',
          name: 'Nakawa Division',
          children: [
            { id: 'bukoto', name: 'Bukoto' },
            { id: 'naguru', name: 'Naguru' },
            { id: 'ntinda', name: 'Ntinda' },
            { id: 'mbuya_1', name: 'Mbuya I' },
            { id: 'mbuya_2', name: 'Mbuya II' },
            { id: 'mutungo', name: 'Mutungo' },
            { id: 'luzira', name: 'Luzira' },
            { id: 'nakawa_p', name: 'Nakawa' },
            { id: 'banda', name: 'Banda' },
            { id: 'kinawataka', name: 'Kinawataka' },
            { id: 'kulambiro', name: 'Kulambiro' },
            { id: 'kireka', name: 'Kireka' },
            { id: 'kyambogo', name: 'Kyambogo' },
            { id: 'butabika', name: 'Butabika' },
            { id: 'namuwongo', name: 'Namuwongo' },
            { id: 'kiswa', name: 'Kiswa' },
            { id: 'wantoni', name: 'Wantoni' },
            { id: 'kalinabiri', name: 'Kalinabiri' },
            { id: 'komamboga', name: 'Komamboga' },
            { id: 'kitintale', name: 'Kitintale' },
            { id: 'portbell', name: 'Port Bell' },
          ],
        },
        {
          id: 'kawempe',
          name: 'Kawempe Division',
          children: [
            { id: 'bwaise_1', name: 'Bwaise I' },
            { id: 'bwaise_2', name: 'Bwaise II' },
            { id: 'bwaise_3', name: 'Bwaise III' },
            { id: 'kazo', name: 'Kazo' },
            { id: 'mpererwe', name: 'Mpererwe' },
            { id: 'kikaya', name: 'Kikaya' },
            { id: 'kyebando', name: 'Kyebando' },
            { id: 'kawempe_p', name: 'Kawempe' },
            { id: 'tula', name: 'Tula' },
            { id: 'makerere', name: 'Makerere' },
            { id: 'makerere_uni', name: 'Makerere University' },
            { id: 'mulago_1', name: 'Mulago I' },
            { id: 'mulago_2', name: 'Mulago II' },
            { id: 'mulago_3', name: 'Mulago III' },
            { id: 'katanga', name: 'Katanga' },
            { id: 'wandegeya', name: 'Wandegeya' },
            { id: 'kasubi', name: 'Kasubi' },
            { id: 'ttula', name: 'Ttula' },
            { id: 'lufula', name: 'Lufula' },
          ],
        },
        {
          id: 'makindye',
          name: 'Makindye Division',
          children: [
            { id: 'salama', name: 'Salama Road' },
            { id: 'kibuye_p', name: 'Kibuye' },
            { id: 'nsambya_1', name: 'Nsambya I' },
            { id: 'nsambya_2', name: 'Nsambya II' },
            { id: 'gogonya', name: 'Gogonya' },
            { id: 'makindye_p', name: 'Makindye' },
            { id: 'kabalagala', name: 'Kabalagala' },
            { id: 'luwafu', name: 'Luwafu' },
            { id: 'lukuli', name: 'Lukuli' },
            { id: 'kizungu', name: 'Kizungu' },
            { id: 'katwe_1', name: 'Katwe I' },
            { id: 'katwe_2', name: 'Katwe II' },
            { id: 'kigo', name: 'Kigo' },
            { id: 'ggaba', name: 'Ggaba' },
            { id: 'buziga', name: 'Buziga' },
            { id: 'munyonyo', name: 'Munyonyo' },
            { id: 'kibuli', name: 'Kibuli' },
            { id: 'muyenga', name: 'Muyenga' },
            { id: 'tank_hill', name: 'Tank Hill' },
          ],
        },
        {
          id: 'rubaga',
          name: 'Rubaga Division',
          children: [
            { id: 'namirembe', name: 'Namirembe' },
            { id: 'nateete', name: 'Nateete' },
            { id: 'lubaga_p', name: 'Lubaga' },
            { id: 'lungujja', name: 'Lungujja' },
            { id: 'busega', name: 'Busega' },
            { id: 'mutundwe', name: 'Mutundwe' },
            { id: 'salaama', name: 'Salaama' },
            { id: 'kagugube', name: 'Kagugube' },
            { id: 'mengo', name: 'Mengo' },
            { id: 'katwe_r', name: 'Katwe Parish (Rubaga)' },
            { id: 'kisenyi_r', name: 'Kisenyi Parish (Rubaga)' },
            { id: 'kasubi_r', name: 'Kasubi Parish (Rubaga)' },
            { id: 'nabulagala', name: 'Nabulagala' },
            { id: 'nakulabye', name: 'Nakulabye' },
            { id: 'maganjo', name: 'Maganjo' },
            { id: 'bweya', name: 'Bweya' },
            { id: 'kitebi', name: 'Kitebi' },
            { id: 'bunamwaya', name: 'Bunamwaya' },
            { id: 'konge', name: 'Konge' },
          ],
        },
        {
          id: 'cbd',
          name: 'Central Division',
          children: [
            { id: 'nakasero_1', name: 'Nakasero I' },
            { id: 'nakasero_2', name: 'Nakasero II' },
            { id: 'nakasero_3', name: 'Nakasero III' },
            { id: 'kisenyi_1', name: 'Kisenyi I' },
            { id: 'kisenyi_2', name: 'Kisenyi II' },
            { id: 'kisenyi_3', name: 'Kisenyi III' },
            { id: 'mulago_cbd', name: 'Mulago Parish (Central)' },
            { id: 'kamwokya_1', name: 'Kamwokya I' },
            { id: 'kamwokya_2', name: 'Kamwokya II' },
            { id: 'kitante', name: 'Kitante' },
            { id: 'kololo', name: 'Kololo' },
            { id: 'city_east', name: 'City East' },
            { id: 'city_north', name: 'City North' },
            { id: 'old_kampala', name: 'Old Kampala' },
            { id: 'laroo_c', name: 'Laroo Parish (Central)' },
            { id: 'kasubi_c', name: 'Kasubi Parish (Central)' },
            { id: 'kabowa', name: 'Kabowa' },
            { id: 'namirembe_c', name: 'Namirembe Parish (Central)' },
            { id: 'nakivubo', name: 'Nakivubo' },
            { id: 'katwe_c', name: 'Katwe Parish (Central)' },
            { id: 'kawala', name: 'Kawala' },
            { id: 'lubiri', name: 'Lubiri' },
          ],
        },
      ],
    },
    {
      id: 'wjk',
      name: 'Wakiso District',
      region: 'CENTRAL',
      children: [
        {
          id: 'kira_tc',
          name: 'Kira Town Council',
          children: [
            { id: 'kiwatule', name: 'Kiwatule Parish' },
            { id: 'mende', name: 'Mende Parish' },
            { id: 'kyaliwajjala', name: 'Kyaliwajjala Parish' },
            { id: 'kasokoso', name: 'Kasokoso Parish' },
          ],
        },
        {
          id: 'nansana_tc',
          name: 'Nansana Town Council',
          children: [
            { id: 'nansana_c', name: 'Nansana Central' },
            { id: 'nabweru', name: 'Nabweru Parish' },
            { id: 'busukuma', name: 'Busukuma Parish' },
            { id: 'ganda', name: 'Ganda Parish' },
          ],
        },
        {
          id: 'makindye_ss',
          name: 'Makindye Ssabagabo',
          children: [
            { id: 'bunga', name: 'Bunga Parish' },
            { id: 'zzana', name: 'Zzana Parish' },
            { id: 'ndejje', name: 'Ndejje Parish' },
          ],
        },
        {
          id: 'entebbe_mc',
          name: 'Entebbe Municipality',
          children: [
            { id: 'kitooro', name: 'Kitooro Parish' },
            { id: 'katabi', name: 'Katabi Parish' },
            { id: 'bugonga', name: 'Bugonga Parish' },
            { id: 'entebbe_airport', name: 'Airport Parish' },
          ],
        },
      ],
    },
    {
      id: 'mbarara_c',
      name: 'Mbarara City',
      variant: 'city',
      region: 'WESTERN',
      children: [
        {
          id: 'kakoba',
          name: 'Kakoba Division',
          children: [
            { id: 'katete', name: 'Katete' },
            { id: 'nyamityobora', name: 'Nyamityobora' },
          ],
        },
        {
          id: 'kamukuzi',
          name: 'Kamukuzi Division',
          children: [
            { id: 'boma', name: 'Boma' },
            { id: 'ruti', name: 'Ruti' },
          ],
        },
        {
          id: 'nyamitanga',
          name: 'Nyamitanga Division',
          children: [
            { id: 'katukuru', name: 'Katukuru' },
            { id: 'rwebikoona', name: 'Rwebikoona' },
          ],
        },
      ],
    },
    {
      id: 'gulu_d',
      name: 'Gulu District',
      region: 'NORTHERN',
      children: [
        {
          id: 'unyama_s',
          name: 'Unyama SubCounty',
          children: [
            { id: 'unyama_p', name: 'Unyama Parish' },
            { id: 'paicho_p', name: 'Paicho Parish' },
          ],
        },
        {
          id: 'awach_s',
          name: 'Awach SubCounty',
          children: [
            { id: 'awach_p', name: 'Awach Parish' },
            { id: 'pukony_p', name: 'Pukony Parish' },
          ],
        },
        {
          id: 'patiko_s',
          name: 'Patiko SubCounty',
          children: [
            { id: 'pugwenyi_p', name: 'Pugwenyi Parish' },
            { id: 'pawel_p', name: 'Pawel Parish' },
          ],
        },
      ],
    },
    {
      id: 'gulu_c',
      name: 'Gulu City',
      variant: 'city',
      region: 'NORTHERN',
      children: [
        {
          id: 'bardege',
          name: 'Bardege-Layibi Division',
          children: [
            { id: 'bardege_w', name: 'Bardege' },
            { id: 'layibi', name: 'Layibi' },
          ],
        },
        {
          id: 'pece',
          name: 'Pece-Laroo Division',
          children: [
            { id: 'pece_w', name: 'Pece' },
            { id: 'laroo', name: 'Laroo' },
          ],
        },
      ],
    },
    {
      id: 'kayunga',
      name: 'Kayunga District',
      region: 'CENTRAL',
      children: [
        {
          id: 'ntenjeru_s',
          name: 'Ntenjeru SubCounty',
          children: [
            { id: 'kitimbwa', name: 'Kitimbwa Parish' },
            { id: 'nazigo', name: 'Nazigo Parish' },
          ],
        },
        {
          id: 'kayunga_tc',
          name: 'Kayunga Town Council',
          variant: 'municipal',
          children: [
            { id: 'kayunga_central', name: 'Kayunga Central' },
            { id: 'kayunga_east', name: 'Kayunga East' },
          ],
        },
      ],
    },
    ...UG_ADDITIONAL_TERRITORY_NODES,
  ],
  KE: [
    {
      id: 'nbo',
      name: 'Nairobi County',
      children: [
        {
          id: 'wstl',
          name: 'Westlands SubCounty',
          children: [
            { id: 'kiti', name: 'Kitisuru Ward' },
            { id: 'spring', name: 'Spring Valley Ward' },
            { id: 'parklands', name: 'Parklands Ward' },
          ],
        },
        {
          id: 'lang',
          name: 'Langata SubCounty',
          children: [
            { id: 'karen', name: 'Karen Ward' },
            { id: 'nairobi_west', name: 'Nairobi West Ward' },
          ],
        },
      ],
    },
  ],
  NG: [
    {
      id: 'lag',
      name: 'Lagos State',
      children: [
        {
          id: 'ikeja',
          name: 'Ikeja LGA',
          children: [
            { id: 'opebi', name: 'Opebi Ward' },
            { id: 'oregun', name: 'Oregun Ward' },
          ],
        },
        {
          id: 'surulere',
          name: 'Surulere LGA',
          children: [
            { id: 'surulere_w', name: 'Surulere Ward' },
            { id: 'itire_ikate', name: 'Itire-Ikate Ward' },
          ],
        },
      ],
    },
  ],
  GH: [
    {
      id: 'greater_accra',
      name: 'Greater Accra Region',
      children: [
        {
          id: 'accra_metro',
          name: 'Accra Metropolitan',
          children: [
            { id: 'osu_klottey', name: 'Osu Klottey' },
            { id: 'ayawaso_c', name: 'Ayawaso Central' },
            { id: 'okaikoi_s', name: 'Okaikoi South' },
          ],
        },
        {
          id: 'tema_metro',
          name: 'Tema Metropolitan',
          children: [
            { id: 'tema_c', name: 'Tema Central' },
            { id: 'tema_e', name: 'Tema East' },
          ],
        },
      ],
    },
    {
      id: 'ashanti',
      name: 'Ashanti Region',
      children: [
        {
          id: 'kumasi_metro',
          name: 'Kumasi Metropolitan',
          children: [
            { id: 'bantama', name: 'Bantama' },
            { id: 'subin', name: 'Subin' },
          ],
        },
      ],
    },
  ],
  RW: [
    {
      id: 'kigali',
      name: 'Kigali City',
      children: [
        {
          id: 'gasabo',
          name: 'Gasabo District',
          children: [
            {
              id: 'remera',
              name: 'Remera Sector',
              children: [
                { id: 'rukiri_i', name: 'Rukiri I Cell' },
                { id: 'rukiri_ii', name: 'Rukiri II Cell' },
                { id: 'nyabisindu', name: 'Nyabisindu Cell' },
              ],
            },
            {
              id: 'kimironko',
              name: 'Kimironko Sector',
              children: [
                { id: 'bibare', name: 'Bibare Cell' },
                { id: 'kibagabaga', name: 'Kibagabaga Cell' },
              ],
            },
            {
              id: 'kacyiru',
              name: 'Kacyiru Sector',
              children: [
                { id: 'kamatamu', name: 'Kamatamu Cell' },
                { id: 'kamutwa', name: 'Kamutwa Cell' },
              ],
            },
          ],
        },
        {
          id: 'nyarugenge',
          name: 'Nyarugenge District',
          children: [
            {
              id: 'nyamirambo',
              name: 'Nyamirambo Sector',
              children: [
                { id: 'cyivugiza', name: 'Cyivugiza Cell' },
                { id: 'mumena', name: 'Mumena Cell' },
              ],
            },
          ],
        },
      ],
    },
  ],
  TZ: [
    {
      id: 'dar',
      name: 'Dar es Salaam Region',
      children: [
        {
          id: 'ilala',
          name: 'Ilala District / MC',
          children: [
            { id: 'kivukoni', name: 'Kivukoni Ward' },
            { id: 'kariakoo', name: 'Kariakoo Ward' },
            { id: 'upanga', name: 'Upanga East Ward' },
          ],
        },
        {
          id: 'kinondoni',
          name: 'Kinondoni MC',
          children: [
            { id: 'mikocheni', name: 'Mikocheni Ward' },
            { id: 'msasani', name: 'Msasani Ward' },
          ],
        },
      ],
    },
  ],
  ZA: [
    {
      id: 'gauteng',
      name: 'Gauteng Province',
      children: [
        {
          id: 'joburg',
          name: 'City of Johannesburg Metro',
          children: [
            { id: 'region_a', name: 'Region A (Midrand)' },
            { id: 'region_e', name: 'Region E (Sandton/Alexandra)' },
            { id: 'region_f', name: 'Region F (Inner City)' },
          ],
        },
      ],
    },
  ],
  ET: [
    {
      id: 'addis',
      name: 'Addis Ababa City Admin',
      children: [
        {
          id: 'bole',
          name: 'Bole Sub-City',
          children: [
            { id: 'woreda_01', name: 'Woreda 01' },
            { id: 'woreda_03', name: 'Woreda 03' },
          ],
        },
      ],
    },
  ],
  EG: [
    {
      id: 'cairo',
      name: 'Cairo Governorate',
      children: [
        {
          id: 'eastern_zone',
          name: 'Eastern District',
          children: [
            { id: 'nasr_city', name: 'Nasr City Ward' },
            { id: 'heliopolis', name: 'Heliopolis Ward' },
          ],
        },
      ],
    },
  ],
  SN: [
    {
      id: 'dakar',
      name: 'Région de Dakar',
      children: [
        {
          id: 'dakar_dept',
          name: 'Département de Dakar',
          children: [
            { id: 'plateau', name: 'Dakar Plateau' },
            { id: 'medina', name: 'La Médina' },
          ],
        },
      ],
    },
  ],
  ZM: [
    {
      id: 'lusaka_prov',
      name: 'Lusaka Province',
      children: [
        {
          id: 'lusaka_city',
          name: 'Lusaka City Council',
          children: [
            { id: 'kabwata', name: 'Kabwata Ward' },
            { id: 'munali', name: 'Munali Ward' },
          ],
        },
      ],
    },
  ],
  ZW: [
    {
      id: 'harare_prov',
      name: 'Harare Metropolitan',
      children: [
        {
          id: 'harare_city',
          name: 'Harare City Council',
          children: [
            { id: 'ward_1', name: 'Ward 1 (CBD)' },
            { id: 'ward_7', name: 'Ward 7 (Avondale)' },
          ],
        },
      ],
    },
  ],
  US: [
    {
      id: 'ny_state',
      name: 'New York State',
      children: [
        {
          id: 'nyc',
          name: 'New York City',
          children: [
            { id: 'manhattan', name: 'Manhattan Community Board 1' },
            { id: 'brooklyn', name: 'Brooklyn Community Board 2' },
          ],
        },
      ],
    },
  ],
  GB: [
    {
      id: 'greater_london',
      name: 'Greater London Authority',
      children: [
        {
          id: 'camden',
          name: 'London Borough of Camden',
          children: [
            { id: 'holborn', name: 'Holborn Ward' },
            { id: 'kentish_town', name: 'Kentish Town Ward' },
          ],
        },
      ],
    },
  ],
  IN: [
    {
      id: 'delhi_ut',
      name: 'National Capital Territory of Delhi',
      children: [
        {
          id: 'new_delhi',
          name: 'New Delhi District',
          children: [
            { id: 'connaught_place', name: 'Connaught Place Ward' },
            { id: 'chanakyapuri', name: 'Chanakyapuri Ward' },
          ],
        },
      ],
    },
  ],
};

// Auto-populate additional sub-national territories for Kenya (47 Counties), Rwanda (30 Districts), Nigeria, Ghana, Tanzania, South Africa, US, GB, IN
const KE_EXTRA_COUNTIES: { id: string; name: string; region: string; subs: string[] }[] = [
  { id: 'mombasa', name: 'Mombasa County', region: 'COAST', subs: ['Mvita Sub-County', 'Nyali Sub-County', 'Kisauni Sub-County', 'Likoni Sub-County', 'Changamwe Sub-County', 'Jomvu Sub-County'] },
  { id: 'kisumu', name: 'Kisumu County', region: 'NYANZA', subs: ['Kisumu Central', 'Kisumu East', 'Kisumu West', 'Seme Sub-County', 'Nyando Sub-County', 'Muhoroni Sub-County'] },
  { id: 'nakuru', name: 'Nakuru County', region: 'RIFT VALLEY', subs: ['Nakuru Town East', 'Nakuru Town West', 'Naivasha Sub-County', 'Molo Sub-County', 'Gilgil Sub-County'] },
  { id: 'uasin_gishu', name: 'Uasin Gishu County (Eldoret)', region: 'RIFT VALLEY', subs: ['Ainabkoi Sub-County', 'Kapseret Sub-County', 'Kesses Sub-County', 'Moiben Sub-County', 'Soy Sub-County', 'Turbo Sub-County'] },
  { id: 'kiambu', name: 'Kiambu County', region: 'CENTRAL', subs: ['Thika Town', 'Ruiru', 'Juja', 'Kikuyu', 'Kiambu Town', 'Limuru'] },
  { id: 'machakos', name: 'Machakos County', region: 'EASTERN', subs: ['Machakos Town', 'Mavoko', 'Kangundo', 'Kathiani', 'Mwala'] },
  { id: 'kajiado', name: 'Kajiado County', region: 'RIFT VALLEY', subs: ['Kajiado North', 'Kajiado Central', 'Kajiado East', 'Kajiado West'] },
  { id: 'kilifi', name: 'Kilifi County', region: 'COAST', subs: ['Kilifi North', 'Kilifi South', 'Malindi', 'Magarini', 'Kaloleni'] },
  { id: 'kwale', name: 'Kwale County', region: 'COAST', subs: ['Msambweni', 'Matuga', 'Kinango', 'Lunga Lunga'] },
  { id: 'nyeri', name: 'Nyeri County', region: 'CENTRAL', subs: ['Nyeri Town', 'Mathira', 'Tetu', 'Othaya', 'Kieni'] },
  { id: 'muranga', name: "Murang'a County", region: 'CENTRAL', subs: ['Kiharu', 'Kandara', 'Gatanga', 'Maragwa', 'Kangema'] },
  { id: 'kirinyaga', name: 'Kirinyaga County', region: 'CENTRAL', subs: ['Kirinyaga Central', 'Mwea', 'Gichugu', 'Ndia'] },
  { id: 'nyandarua', name: 'Nyandarua County', region: 'CENTRAL', subs: ['Ol Kalou', 'Kinangop', 'Kipipiri', 'Ndaragwa'] },
  { id: 'meru', name: 'Meru County', region: 'EASTERN', subs: ['Imenti North', 'Imenti South', 'Tigania West', 'Igembe South'] },
  { id: 'embu', name: 'Embu County', region: 'EASTERN', subs: ['Manyatta', 'Runyenjes', 'Mbeere North', 'Mbeere South'] },
  { id: 'kitui', name: 'Kitui County', region: 'EASTERN', subs: ['Kitui Central', 'Mwingi Central', 'Kitui South', 'Kitui West'] },
  { id: 'makueni', name: 'Makueni County', region: 'EASTERN', subs: ['Makueni', 'Kibwezi West', 'Kibwezi East', 'Kaiti', 'Kilome'] },
  { id: 'kakamega', name: 'Kakamega County', region: 'WESTERN', subs: ['Lurambi', 'Shinyalu', 'Mumias West', 'Lugari', 'Butere'] },
  { id: 'bungoma', name: 'Bungoma County', region: 'WESTERN', subs: ['Kanduyi', 'Webuye East', 'Kimilili', 'Bumula', 'Sirisia'] },
  { id: 'vihiga', name: 'Vihiga County', region: 'WESTERN', subs: ['Sabatia', 'Vihiga', 'Hamisi', 'Luanda', 'Emuhaya'] },
  { id: 'busia_ke', name: 'Busia County', region: 'WESTERN', subs: ['Matayos', 'Teso North', 'Teso South', 'Butula', 'Funyula'] },
  { id: 'kisii', name: 'Kisii County', region: 'NYANZA', subs: ['Kitutu Chache South', 'Nyaribari Chache', 'Bobasi', 'Bomachoge'] },
  { id: 'nyamira', name: 'Nyamira County', region: 'NYANZA', subs: ['West Mugirango', 'North Mugirango', 'Borabu', 'Kitutu Masaba'] },
  { id: 'siaya', name: 'Siaya County', region: 'NYANZA', subs: ['Alego Usonga', 'Bondo', 'Gem', 'Ugenya', 'Rarieda'] },
  { id: 'homa_bay', name: 'Homa Bay County', region: 'NYANZA', subs: ['Homa Bay Town', 'Ndhiwa', 'Mbita', 'Rachuonyo North'] },
  { id: 'migori', name: 'Migori County', region: 'NYANZA', subs: ['Suna East', 'Rongo', 'Awendo', 'Kuria West', 'Uriri'] },
  { id: 'kericho', name: 'Kericho County', region: 'RIFT VALLEY', subs: ['Ainamoi', 'Bureti', 'Belgut', 'Kipkelion East'] },
  { id: 'bomet', name: 'Bomet County', region: 'RIFT VALLEY', subs: ['Bomet Central', 'Sotik', 'Chepalungu', 'Konoin'] },
  { id: 'narok', name: 'Narok County', region: 'RIFT VALLEY', subs: ['Narok North', 'Narok South', 'Narok West', 'Transmara'] },
  { id: 'nandi', name: 'Nandi County', region: 'RIFT VALLEY', subs: ['Emgwen', 'Chesumei', 'Mosop', 'Aldai', 'Tinderet'] },
  { id: 'trans_nzoia', name: 'Trans Nzoia County', region: 'RIFT VALLEY', subs: ['Kiminini', 'Saboti', 'Cherangany', 'Endebess', 'Kwanza'] },
  { id: 'elgeyo_marakwet', name: 'Elgeyo-Marakwet County', region: 'RIFT VALLEY', subs: ['Keiyo North', 'Keiyo South', 'Marakwet East', 'Marakwet West'] },
  { id: 'baringo', name: 'Baringo County', region: 'RIFT VALLEY', subs: ['Baringo Central', 'Eldama Ravine', 'Mogotio', 'Baringo North'] },
  { id: 'laikipia', name: 'Laikipia County', region: 'RIFT VALLEY', subs: ['Laikipia East', 'Laikipia West', 'Laikipia North'] },
  { id: 'turkana', name: 'Turkana County', region: 'RIFT VALLEY', subs: ['Turkana Central', 'Loima', 'Turkana West', 'Turkana South'] },
  { id: 'west_pokot', name: 'West Pokot County', region: 'RIFT VALLEY', subs: ['Kapenguria', 'Sigor', 'Kacheliba', 'Pokot South'] },
  { id: 'samburu', name: 'Samburu County', region: 'RIFT VALLEY', subs: ['Samburu West', 'Samburu North', 'Samburu East'] },
  { id: 'garissa', name: 'Garissa County', region: 'NORTH EASTERN', subs: ['Garissa Township', 'Dadaab', 'Balambala', 'Lagdera'] },
  { id: 'wajir', name: 'Wajir County', region: 'NORTH EASTERN', subs: ['Wajir East', 'Wajir West', 'Wajir North', 'Wajir South'] },
  { id: 'mandera', name: 'Mandera County', region: 'NORTH EASTERN', subs: ['Mandera East', 'Mandera North', 'Mandera South', 'Banissa'] },
  { id: 'marsabit', name: 'Marsabit County', region: 'EASTERN', subs: ['Saku', 'Moyale', 'North Horr', 'Laisamis'] },
  { id: 'isiolo', name: 'Isiolo County', region: 'EASTERN', subs: ['Isiolo North', 'Isiolo South', 'Garbatulla'] },
  { id: 'tharaka_nithi', name: 'Tharaka-Nithi County', region: 'EASTERN', subs: ['Chuka', 'Maara', 'Tharaka'] },
  { id: 'taita_taveta', name: 'Taita-Taveta County', region: 'COAST', subs: ['Voi', 'Wundanyi', 'Mwatate', 'Taveta'] },
  { id: 'tana_river', name: 'Tana River County', region: 'COAST', subs: ['Galole', 'Garsen', 'Bura'] },
  { id: 'lamu', name: 'Lamu County', region: 'COAST', subs: ['Lamu East', 'Lamu West'] },
];

KE_EXTRA_COUNTIES.forEach((c) => {
  TERRITORY.KE.push({
    id: `ke_${c.id}`,
    name: c.name,
    region: c.region,
    children: c.subs.map((sName, idx) => ({
      id: `ke_${c.id}_s${idx + 1}`,
      name: sName,
      children: [
        { id: `ke_${c.id}_s${idx + 1}_w1`, name: `${sName} Central Ward` },
        { id: `ke_${c.id}_s${idx + 1}_w2`, name: `${sName} Township Ward` },
      ],
    })),
  });
});

const RW_EXTRA_DISTRICTS: { id: string; name: string; region: string; subs: string[] }[] = [
  { id: 'gasabo_d', name: 'Gasabo District', region: 'KIGALI', subs: ['Remera Sector', 'Kimironko Sector', 'Kacyiru Sector', 'Gisozi Sector', 'Kinyinya Sector'] },
  { id: 'kicukiro_d', name: 'Kicukiro District', region: 'KIGALI', subs: ['Niboye Sector', 'Kanombe Sector', 'Nyarugunga Sector', 'Gikondo Sector'] },
  { id: 'nyarugenge_d', name: 'Nyarugenge District', region: 'KIGALI', subs: ['Nyarugenge Sector', 'Muhima Sector', 'Nyamirambo Sector', 'Kimisagara Sector'] },
  { id: 'musanze_d', name: 'Musanze District', region: 'NORTHERN', subs: ['Muhoza Sector', 'Cyuve Sector', 'Kinigi Sector'] },
  { id: 'burera_d', name: 'Burera District', region: 'NORTHERN', subs: ['Cyanika Sector', 'Butaro Sector', 'Cyeru Sector'] },
  { id: 'gakenke_d', name: 'Gakenke District', region: 'NORTHERN', subs: ['Gakenke Sector', 'Nemba Sector', 'Ruli Sector'] },
  { id: 'gicumbi_d', name: 'Gicumbi District', region: 'NORTHERN', subs: ['Byumba Sector', 'Kageyo Sector', 'Rukomo Sector'] },
  { id: 'rulindo_d', name: 'Rulindo District', region: 'NORTHERN', subs: ['Base Sector', 'Bushoki Sector', 'Shyorongi Sector'] },
  { id: 'huye_d', name: 'Huye District', region: 'SOUTHERN', subs: ['Ngoma Sector', 'Tumba Sector', 'Mbazi Sector'] },
  { id: 'muhanga_d', name: 'Muhanga District', region: 'SOUTHERN', subs: ['Nyamabuye Sector', 'Cyeza Sector', 'Shyogwe Sector'] },
  { id: 'nyanza_d', name: 'Nyanza District', region: 'SOUTHERN', subs: ['Busasamana Sector', 'Rwabicuma Sector', 'Kigoma Sector'] },
  { id: 'gisagara_d', name: 'Gisagara District', region: 'SOUTHERN', subs: ['Ndora Sector', 'Save Sector', 'Kigembe Sector'] },
  { id: 'kamonyi_d', name: 'Kamonyi District', region: 'SOUTHERN', subs: ['Runda Sector', 'Gacurabwenge Sector', 'Musambira Sector'] },
  { id: 'nyamagabe_d', name: 'Nyamagabe District', region: 'SOUTHERN', subs: ['Gasaka Sector', 'Kaduha Sector', 'Kitabi Sector'] },
  { id: 'nyaruguru_d', name: 'Nyaruguru District', region: 'SOUTHERN', subs: ['Kibeho Sector', 'Munini Sector', 'Ngoma Sector'] },
  { id: 'ruhango_d', name: 'Ruhango District', region: 'SOUTHERN', subs: ['Ruhango Sector', 'Byimana Sector', 'Kinazi Sector'] },
  { id: 'rwamagana_d', name: 'Rwamagana District', region: 'EASTERN', subs: ['Kigabiro Sector', 'Muhazi Sector', 'Mwulire Sector'] },
  { id: 'bugesera_d', name: 'Bugesera District', region: 'EASTERN', subs: ['Nyamata Sector', 'Ntarama Sector', 'Mayange Sector'] },
  { id: 'gatsibo_d', name: 'Gatsibo District', region: 'EASTERN', subs: ['Kabarore Sector', 'Kiramuruzi Sector', 'Muhura Sector'] },
  { id: 'kayonza_d', name: 'Kayonza District', region: 'EASTERN', subs: ['Mukarange Sector', 'Gahini Sector', 'Kabarondo Sector'] },
  { id: 'kirehe_d', name: 'Kirehe District', region: 'EASTERN', subs: ['Kigarama Sector', 'Nyamugari Sector', 'Mahama Sector'] },
  { id: 'ngoma_d', name: 'Ngoma District', region: 'EASTERN', subs: ['Kibungo Sector', 'Mugesera Sector', 'Sake Sector'] },
  { id: 'nyagatare_d', name: 'Nyagatare District', region: 'EASTERN', subs: ['Nyagatare Sector', 'Karangazi Sector', 'Mimuri Sector'] },
  { id: 'rubavu_d', name: 'Rubavu District', region: 'WESTERN', subs: ['Gisenyi Sector', 'Rubavu Sector', 'Nyundo Sector'] },
  { id: 'rusizi_d', name: 'Rusizi District', region: 'WESTERN', subs: ['Kamembe Sector', 'Gihundwe Sector', 'Bugarama Sector'] },
  { id: 'karongi_d', name: 'Karongi District', region: 'WESTERN', subs: ['Bwishyura Sector', 'Rubengera Sector', 'Mubuga Sector'] },
  { id: 'ngororero_d', name: 'Ngororero District', region: 'WESTERN', subs: ['Ngororero Sector', 'Kabaya Sector', 'Muhanda Sector'] },
  { id: 'nyabihu_d', name: 'Nyabihu District', region: 'WESTERN', subs: ['Mukamira Sector', 'Jenda Sector', 'Bigogwe Sector'] },
  { id: 'nyamasheke_d', name: 'Nyamasheke District', region: 'WESTERN', subs: ['Kagano Sector', 'Kanjongo Sector', 'Shangi Sector'] },
  { id: 'rutsiro_d', name: 'Rutsiro District', region: 'WESTERN', subs: ['Gihango Sector', 'Kivumu Sector', 'Boneza Sector'] },
];

RW_EXTRA_DISTRICTS.forEach((d) => {
  TERRITORY.RW.push({
    id: `rw_${d.id}`,
    name: d.name,
    region: d.region,
    children: d.subs.map((sec, idx) => ({
      id: `rw_${d.id}_s${idx + 1}`,
      name: sec,
      children: [
        { id: `rw_${d.id}_s${idx + 1}_c1`, name: `${sec.replace(/\s*Sector$/i, '').trim()} Central Cell` },
        { id: `rw_${d.id}_s${idx + 1}_c2`, name: `${sec.replace(/\s*Sector$/i, '').trim()} Market Cell` },
      ],
    })),
  });
});

// Enrich additional major launch countries with key regions/states/cities
[
  { code: 'NG', id: 'ng_fct', name: 'Abuja (FCT)', region: 'NORTH CENTRAL', sub: 'Abuja Municipal Area Council (AMAC)', wards: ['Wuse Ward', 'Garki Ward', 'Maitama Ward'] },
  { code: 'NG', id: 'ng_rivers', name: 'Rivers State', region: 'SOUTH SOUTH', sub: 'Port Harcourt LGA', wards: ['Old GRA Ward', 'Diobu Ward'] },
  { code: 'NG', id: 'ng_kano', name: 'Kano State', region: 'NORTH WEST', sub: 'Kano Municipal LGA', wards: ['Kano Central Ward', 'Sabon Gari Ward'] },
  { code: 'NG', id: 'ng_oyo', name: 'Oyo State', region: 'SOUTH WEST', sub: 'Ibadan North LGA', wards: ['Bodija Ward', 'Agodi Ward'] },
  { code: 'TZ', id: 'tz_arusha', name: 'Arusha Region', region: 'NORTHERN', sub: 'Arusha City Council', wards: ['Sekei Ward', 'Kaloleni Ward'] },
  { code: 'TZ', id: 'tz_mwanza', name: 'Mwanza Region', region: 'LAKE', sub: 'Nyamagana MC', wards: ['Pamba Ward', 'Nyamagana Ward'] },
  { code: 'TZ', id: 'tz_dodoma', name: 'Dodoma Region', region: 'CENTRAL', sub: 'Dodoma City Council', wards: ['Majengo Ward', 'Makole Ward'] },
  { code: 'TZ', id: 'tz_mbeya', name: 'Mbeya Region', region: 'SOUTHERN HIGHLANDS', sub: 'Mbeya City Council', wards: ['Iyunga Ward', 'Sisimba Ward'] },
  { code: 'GH', id: 'gh_western', name: 'Western Region', region: 'WESTERN', sub: 'Sekondi-Takoradi Metro', wards: ['Takoradi Central', 'Sekondi Ward'] },
  { code: 'GH', id: 'gh_northern', name: 'Northern Region', region: 'NORTHERN', sub: 'Tamale Metropolitan', wards: ['Tamale Central', 'Sagnarigu'] },
  { code: 'ZA', id: 'za_wc', name: 'Western Cape', region: 'WESTERN CAPE', sub: 'City of Cape Town Metro', wards: ['CBD Ward 115', 'Khayelitsha Ward 90'] },
  { code: 'ZA', id: 'za_kzn', name: 'KwaZulu-Natal', region: 'KZN', sub: 'eThekwini Metro (Durban)', wards: ['Durban Central Ward 26', 'Umhlanga Ward 35'] },
  { code: 'US', id: 'us_ca', name: 'California', region: 'WEST', sub: 'Los Angeles County', wards: ['Downtown LA District', 'Hollywood / Central'] },
  { code: 'US', id: 'us_tx', name: 'Texas', region: 'SOUTH', sub: 'Travis County (Austin)', wards: ['Austin District 9', 'Austin District 1'] },
  { code: 'US', id: 'us_dc', name: 'District of Columbia', region: 'CAPITAL', sub: 'Washington D.C.', wards: ['Ward 1 (Columbia Heights)', 'Ward 2 (Downtown)'] },
  { code: 'GB', id: 'gb_manchester', name: 'Greater Manchester', region: 'NORTH WEST', sub: 'Manchester City Council', wards: ['Deansgate Ward', 'Ancoats & Beswick'] },
  { code: 'GB', id: 'gb_birmingham', name: 'West Midlands', region: 'MIDLANDS', sub: 'Birmingham City Council', wards: ['Ladywood Ward', 'Edgbaston Ward'] },
  { code: 'IN', id: 'in_maharashtra', name: 'Maharashtra', region: 'WEST', sub: 'Mumbai City District', wards: ['Colaba Ward A', 'Bandra West Ward H'] },
  { code: 'IN', id: 'in_karnataka', name: 'Karnataka', region: 'SOUTH', sub: 'Bengaluru Urban District', wards: ['Shivajinagar Ward', 'Koramangala Ward'] },
].forEach((item) => {
  if (!TERRITORY[item.code as CountryCode]) TERRITORY[item.code as CountryCode] = [];
  TERRITORY[item.code as CountryCode].push({
    id: item.id,
    name: item.name,
    region: item.region,
    children: [
      {
        id: `${item.id}_sub`,
        name: item.sub,
        children: item.wards.map((w, idx) => ({ id: `${item.id}_w${idx + 1}`, name: w })),
      },
    ],
  });
});

// Auto-populate a 3-tier territorial tree for every global country in COUNTRIES not explicitly defined above
Object.entries(COUNTRIES).forEach(([code, info]) => {
  if (!TERRITORY[code as CountryCode] || TERRITORY[code as CountryCode].length === 0) {
    const lc = code.toLowerCase();
    TERRITORY[code as CountryCode] = [
      {
        id: `${lc}_capital_reg`,
        name: `${info.name} Capital Metropolitan Region`,
        children: [
          {
            id: `${lc}_central_mun`,
            name: 'Central Metropolitan Municipality',
            children: [
              { id: `${lc}_ward_1`, name: 'Ward 1 · Civic & Administrative Center' },
              { id: `${lc}_ward_2`, name: 'Ward 2 · Commercial & Transit Hub' },
              { id: `${lc}_ward_3`, name: 'Ward 3 · Residential North' },
            ],
          },
          {
            id: `${lc}_east_mun`,
            name: 'Eastern Urban Borough',
            children: [
              { id: `${lc}_ward_4`, name: 'Ward 4 · Industrial & Market Zone' },
              { id: `${lc}_ward_5`, name: 'Ward 5 · University & Innovation Precinct' },
            ],
          },
        ],
      },
      {
        id: `${lc}_north_reg`,
        name: `${info.name} Northern Provincial District`,
        children: [
          {
            id: `${lc}_north_county`,
            name: 'Northern Regional Council',
            children: [
              { id: `${lc}_ward_6`, name: 'Ward 6 · Regional Town Center' },
              { id: `${lc}_ward_7`, name: 'Ward 7 · Agricultural & Rural Parish' },
            ],
          },
        ],
      },
      {
        id: `${lc}_south_reg`,
        name: `${info.name} Southern Provincial District`,
        children: [
          {
            id: `${lc}_south_county`,
            name: 'Southern Regional Council',
            children: [
              { id: `${lc}_ward_8`, name: 'Ward 8 · Port & Logistics Corridor' },
              { id: `${lc}_ward_9`, name: 'Ward 9 · Southern Community Parish' },
            ],
          },
        ],
      },
    ];
  }
});

export const DEPARTMENTS: Record<string, { civic: Department[]; consumer: Department[] }> = {
  UG: {
    civic: [
      { id: 'opm', name: 'OPM (Prime Minister)', full: 'Office of the Prime Minister (National M&E & Baraza Coordination)', icon: 'shield-check', ministry: 'Office of the Prime Minister', sla: 24, category: 'government', sector: 'National M&E & Inter-MDA Coordination', trustScore: 95, verified: true, qualityAudit: 'Article 108A National Superadmin' },
      { id: 'mofped', name: 'Finance (MoFPED)', full: 'Ministry of Finance, Planning & Economic Dev (Treasury)', icon: 'landmark', ministry: 'Ministry of Finance', sla: 48, category: 'government', sector: 'Public Treasury & PDM Grants', trustScore: 89, verified: true, qualityAudit: 'Auditor General Approved' },
      { id: 'molg', name: 'Local Gov (MoLG)', full: 'Ministry of Local Government (146 Districts & Urban Councils)', icon: 'landmark', ministry: 'Ministry of Local Government', sla: 48, category: 'government', sector: 'Local Government & Parishes', trustScore: 92, verified: true, qualityAudit: 'Cap 243 Local Gov Domain' },
      { id: 'kcca', name: 'KCCA', full: 'Kampala Capital City Authority', icon: 'landmark', ministry: 'Office of the President', sla: 48, category: 'government', sector: 'Metropolitan Infrastructure & Waste', trustScore: 84, verified: true, qualityAudit: 'KCCA Act 2010 Authority' },
      { id: 'unra', name: 'UNRA', full: 'Uganda National Roads Authority', icon: 'bus', ministry: 'Ministry of Works & Transport', sla: 48, category: 'government', sector: 'Highways & Pothole Repair', trustScore: 81, verified: true, qualityAudit: 'MoWT Highway Standard' },
      { id: 'nwsc', name: 'NWSC', full: 'National Water & Sewerage Corp', icon: 'droplets', ministry: 'Ministry of Water & Environment', sla: 48, category: 'utility', sector: 'Piped Water Supply & Sanitation', trustScore: 94, verified: true, qualityAudit: 'ISO 9001:2015 Certified' },
      { id: 'moh_ug', name: 'Min. Health', full: 'Ministry of Health Uganda', icon: 'heart-pulse', ministry: 'Ministry of Health', sla: 48, category: 'government', sector: 'Public Healthcare & Drug Stocks', trustScore: 88, verified: true, qualityAudit: 'National Health Policy' },
      { id: 'upf', name: 'Uganda Police', full: 'Uganda Police Force', icon: 'scale', ministry: 'Ministry of Internal Affairs', sla: 24, category: 'government', sector: 'Law Enforcement & Community Security', trustScore: 78, verified: true, qualityAudit: 'UPF Professional Standards' },
      { id: 'ura', name: 'URA', full: 'Uganda Revenue Authority', icon: 'landmark', ministry: 'Ministry of Finance', sla: 72, category: 'government', sector: 'Tax Assessment & Customs Integrity', trustScore: 91, verified: true, qualityAudit: 'URA Taxpayer Charter' },
      { id: 'moes', name: 'Min. Education', full: 'Ministry of Education & Sports', icon: 'graduation-cap', ministry: 'Ministry of Education', sla: 72, category: 'government', sector: 'Curriculum, UNEB & School Grants', trustScore: 86, verified: true, qualityAudit: 'Directorate of Education Standards' },
      { id: 'nema', name: 'NEMA', full: 'National Environment Mgmt Auth.', icon: 'shield-check', ministry: 'Ministry of Water & Environment', sla: 48, category: 'government', sector: 'Wetland Protection & Noise Control', trustScore: 83, verified: true, qualityAudit: 'Environmental Compliance Audited' },
      { id: 'igg', name: 'IGG / AG', full: 'Inspectorate of Government', icon: 'scale', ministry: 'Office of the President', sla: 72, category: 'government', sector: 'Anti-Corruption & Whistleblower Desk', trustScore: 96, verified: true, qualityAudit: 'Whistleblowers Act Statutory Desk' },
      { id: 'unbs_gov', name: 'UNBS Standards', full: 'Uganda National Bureau of Standards', icon: 'shield-check', ministry: 'Ministry of Trade & Industry', sla: 48, category: 'government', sector: 'Product Quality & Food Safety Enforcement', trustScore: 93, verified: true, qualityAudit: 'UNBS Standard Q-Mark' },
    ],
    consumer: [
      // Education & Schools
      { id: 'mak_univ', name: 'Makerere University', full: 'Makerere University (Colleges, Halls & Tuition)', sla: 48, icon: 'graduation-cap', category: 'education', sector: 'Higher Education', trustScore: 91, verified: true, qualityAudit: 'NCHE Accredited', location: 'Makerere Hill, Kampala' },
      { id: 'kyambogo_u', name: 'Kyambogo Univ.', full: 'Kyambogo University (Academic Registrar & Hostels)', sla: 48, icon: 'graduation-cap', category: 'education', sector: 'Higher Education', trustScore: 87, verified: true, qualityAudit: 'NCHE Accredited', location: 'Banda, Kyambogo' },
      { id: 'mubs_kla', name: 'MUBS Nakawa', full: 'Makerere University Business School', sla: 48, icon: 'graduation-cap', category: 'education', sector: 'Business Education', trustScore: 89, verified: true, qualityAudit: 'NCHE Accredited', location: 'Nakawa Division' },
      { id: 'kings_budo', name: 'Kings College Budo', full: 'King\'s College Budo (Secondary & Boarding)', sla: 48, icon: 'graduation-cap', category: 'education', sector: 'Secondary Education', trustScore: 96, verified: true, qualityAudit: 'MoES Registered P.128', location: 'Wakiso District' },
      { id: 'namagunga', name: 'Mt. St. Mary\'s Namagunga', full: 'Mount Saint Mary\'s College Namagunga', sla: 48, icon: 'graduation-cap', category: 'education', sector: 'Secondary Education', trustScore: 97, verified: true, qualityAudit: 'MoES Registered P.045', location: 'Mukono District' },
      { id: 'gayaza_hs', name: 'Gayaza High School', full: 'Gayaza High School (Academics & Student Welfare)', sla: 48, icon: 'graduation-cap', category: 'education', sector: 'Secondary Education', trustScore: 95, verified: true, qualityAudit: 'MoES Registered P.012', location: 'Gayaza, Wakiso' },
      { id: 'kampala_parents', name: 'Kampala Parents School', full: 'Kampala Parents School (Primary & Kindergarten)', sla: 36, icon: 'graduation-cap', category: 'education', sector: 'Primary Education', trustScore: 92, verified: true, qualityAudit: 'MoES Registered', location: 'Naguru, Kampala' },
      
      // Healthcare & Hospitals
      { id: 'mulago_hosp', name: 'Mulago Referral Hospital', full: 'Mulago National Referral & Teaching Hospital', sla: 24, icon: 'heart-pulse', category: 'health', sector: 'Public Referral Hospital', trustScore: 86, verified: true, qualityAudit: 'MoH Tertiary Hospital Level', location: 'Mulago Hill' },
      { id: 'nakasero_hosp', name: 'Nakasero Hospital', full: 'Nakasero Hospital (Private Emergency & ICU)', sla: 24, icon: 'heart-pulse', category: 'health', sector: 'Private Multi-Specialty Hospital', trustScore: 95, verified: true, qualityAudit: 'Uganda Medical Council Certified', location: 'Akii Bua Rd, Nakasero' },
      { id: 'international_hosp', name: 'IHK (C-Care Uganda)', full: 'International Hospital Kampala (C-Care)', sla: 24, icon: 'heart-pulse', category: 'health', sector: 'Private Hospital & Wellness', trustScore: 93, verified: true, qualityAudit: 'ISO 9001 Certified Clinic', location: 'Kisugu-Namuwongo' },
      { id: 'case_hospital', name: 'Case Medical Hospital', full: 'Case Hospital (Emergency Care & Ward Services)', sla: 24, icon: 'heart-pulse', category: 'health', sector: 'Emergency & Surgical Center', trustScore: 91, verified: true, qualityAudit: 'MoH Registered HC-IV', location: 'Buganda Road, Kampala' },
      { id: 'kiruddu_hosp', name: 'Kiruddu National Hospital', full: 'Kiruddu National Referral Hospital (Burns & Internal)', sla: 24, icon: 'heart-pulse', category: 'health', sector: 'National Referral Hospital', trustScore: 84, verified: true, qualityAudit: 'MoH Public Referral', location: 'Makindye-Buziga' },
      { id: 'ecopharm_ug', name: 'Ecopharm Pharmacies', full: 'Ecopharm Ltd (Pharmacy Chain & Prescription Drugs)', sla: 24, icon: 'heart-pulse', category: 'health', sector: 'Retail Pharmacy & Diagnostics', trustScore: 94, verified: true, qualityAudit: 'National Drug Authority (NDA) Licensed', location: 'Citywide Branches' },

      // Hospitality, Dining & Food Safety
      { id: 'cafe_javas', name: 'Café Javas (CJ\'s)', full: 'Café Javas Restaurants & Bakeries (Mandela Group)', sla: 24, icon: 'utensils', category: 'hospitality', sector: 'Restaurant & Dining', trustScore: 98, verified: true, qualityAudit: 'UNBS Food Hygiene Grade A', location: 'Kampala & Entebbe Branches' },
      { id: 'kfc_ug', name: 'KFC Uganda', full: 'KFC Uganda (Fast Food & Drive-Thru Chain)', sla: 24, icon: 'utensils', category: 'hospitality', sector: 'Quick Service Restaurant', trustScore: 90, verified: true, qualityAudit: 'UNBS Food Safety Certified', location: 'Oasis Mall / Acacia / Lugogo' },
      { id: 'java_house_ug', name: 'Java House Kampala', full: 'Java House Africa (Coffee & Casual Dining)', sla: 24, icon: 'utensils', category: 'hospitality', sector: 'Casual Dining & Coffee', trustScore: 91, verified: true, qualityAudit: 'UNBS Hygiene Standards Audited', location: 'Acacia Mall / Village Mall' },
      { id: '2k_restaurant', name: '2K Restaurant', full: '2K Restaurant (Authentic Traditional Dishes & Catering)', sla: 24, icon: 'utensils', category: 'hospitality', sector: 'Local Cuisine & Catering', trustScore: 89, verified: true, qualityAudit: 'KCCA Public Health Certified', location: 'Bakuli / Hoima Road' },
      { id: 'serena_hotel_kla', name: 'Kampala Serena Hotel', full: 'Kampala Serena Hotel (Hospitality, Events & Rooms)', sla: 24, icon: 'utensils', category: 'hospitality', sector: '5-Star Luxury Hospitality', trustScore: 97, verified: true, qualityAudit: 'Uganda Tourism Board 5-Star', location: 'Kintu Road, Kampala' },

      // Banking, SACCOs & Fintech
      { id: 'stanbic', name: 'Stanbic Bank', full: 'Stanbic Bank Uganda Ltd (Branches, ATMs & Mobile)', sla: 48, icon: 'credit-card', category: 'finance', sector: 'Commercial Banking', trustScore: 93, verified: true, qualityAudit: 'Bank of Uganda Licensed Bank 001', location: 'Crested Towers & National' },
      { id: 'centenary_bank', name: 'Centenary Bank', full: 'Centenary Rural Development Bank (Microfinance & Agri)', sla: 48, icon: 'credit-card', category: 'finance', sector: 'Commercial & Microfinance', trustScore: 94, verified: true, qualityAudit: 'Bank of Uganda Licensed Bank 004', location: 'Mapeera House & National' },
      { id: 'equity_ug', name: 'Equity Bank UG', full: 'Equity Bank Uganda (SME, Forex & Agency Banking)', sla: 48, icon: 'credit-card', category: 'finance', sector: 'Commercial Banking', trustScore: 90, verified: true, qualityAudit: 'Bank of Uganda Licensed', location: 'Church House, Kampala' },
      { id: 'pdm_sacco_nakawa', name: 'Parish PDM SACCO Desk', full: 'Parish Development Model Financial SACCO Federation', sla: 48, icon: 'credit-card', category: 'finance', sector: 'Parish SACCO & Micro-Grants', trustScore: 88, verified: true, qualityAudit: 'UMRA Registered Tier-4 Microfinance', location: 'All 10,595 Parishes' },

      // Transport, Logistics & Transit
      { id: 'link_bus', name: 'Link Bus Services', full: 'Link Bus Services Ltd (Western & Northern Routes)', sla: 24, icon: 'bus', category: 'transport', sector: 'Inter-District Coach Transit', trustScore: 91, verified: true, qualityAudit: 'MoWT Route Licensed & Inspected', location: 'Kisenyi Bus Terminal' },
      { id: 'yy_coaches', name: 'YY Coaches & Couriers', full: 'YY Coaches Ltd (Eastern Uganda Express)', sla: 24, icon: 'bus', category: 'transport', sector: 'Inter-District Coach Transit', trustScore: 92, verified: true, qualityAudit: 'MoWT Route Licensed', location: 'Namayiba Bus Terminal' },
      { id: 'kotsa_taxi', name: 'KOTSA Taxi SACCO', full: 'Kampala Operational Taxi Stages Association', sla: 24, icon: 'bus', category: 'transport', sector: 'Urban Commuter Matatus', trustScore: 84, verified: true, qualityAudit: 'KCCA Gazetted Stage Operator', location: 'Old / New Taxi Parks' },
      { id: 'safeboda_ug', name: 'SafeBoda Rides & Pay', full: 'SafeBoda Uganda (Boda Boda Transport & Safety)', sla: 24, icon: 'bus', category: 'transport', sector: 'E-Hailing & Motorbike Safety', trustScore: 95, verified: true, qualityAudit: 'Certified Driver Safety Academy', location: 'Kampala Metropolitan' },
      { id: 'boda_union_ug', name: 'National Boda Union', full: 'National Boda Boda Transporters Union', sla: 24, icon: 'bus', category: 'transport', sector: 'Motorcycle Transit SACCO', trustScore: 82, verified: true, qualityAudit: 'Ministry of Works Registered', location: 'Countrywide Stages' },

      // Real Estate, Plazas & Public Markets
      { id: 'garden_city_mall', name: 'Garden City Complex', full: 'Garden City Shopping Mall & Commercial Center', sla: 48, icon: 'building-2', category: 'housing', sector: 'Commercial Plaza & Retail', trustScore: 93, verified: true, qualityAudit: 'KCCA Building Safety Passed', location: 'Yusuf Lule Road' },
      { id: 'acacia_mall', name: 'The Acacia Mall', full: 'The Acacia Mall Kisementi (Property & Tenancy)', sla: 48, icon: 'building-2', category: 'housing', sector: 'Commercial Retail & Dining', trustScore: 96, verified: true, qualityAudit: 'Building Structural Safety Certified', location: 'Kisementi, Kololo' },
      { id: 'owino_market', name: 'St. Balikuddembe (Owino)', full: 'St. Balikuddembe Market Traders & Vendor Desks', sla: 48, icon: 'store', category: 'housing', sector: 'Public Municipal Market', trustScore: 81, verified: true, qualityAudit: 'KCCA Market Administration', location: 'Downtown Kampala' },
      { id: 'nakasero_market', name: 'Nakasero Fresh Market', full: 'Nakasero Fresh Food Market Vendors Association', sla: 48, icon: 'store', category: 'housing', sector: 'Municipal Produce Market', trustScore: 87, verified: true, qualityAudit: 'KCCA Food Sanitation Inspected', location: 'Market Street, Nakasero' },

      // Utilities & Connectivity
      { id: 'umeme', name: 'Umeme', full: 'Umeme Ltd (Power Grid Distribution & Metering)', sla: 24, icon: 'zap', category: 'utility', sector: 'Electricity Distribution', trustScore: 83, verified: true, qualityAudit: 'ERA Regulated Utility #01', location: 'National Grid' },
      { id: 'mtn_ug', name: 'MTN Uganda', full: 'MTN Uganda Limited (Telecom, MoMo & 5G Data)', sla: 48, icon: 'radio', category: 'telecom', sector: 'Telecommunications & Internet', trustScore: 91, verified: true, qualityAudit: 'UCC Licensed National Operator', location: 'National Coverage' },
      { id: 'airtel_ug', name: 'Airtel Uganda', full: 'Airtel Uganda Limited (Telecom & Fiber Network)', sla: 48, icon: 'radio', category: 'telecom', sector: 'Telecommunications & Broadband', trustScore: 90, verified: true, qualityAudit: 'UCC Licensed National Operator', location: 'National Coverage' },
      { id: 'solarnow_ug', name: 'SolarNow OffGrid', full: 'SolarNow Uganda (Clean Power Mini-Grids)', sla: 48, icon: 'zap', category: 'utility', sector: 'Renewable Solar Energy', trustScore: 93, verified: true, qualityAudit: 'UNBS Quality Solar Standards', location: 'Rural & Peri-Urban' },

      // Civil Engineering & Contractors
      { id: 'roko_ctr', name: 'Roko Construction', full: 'Roko Construction Ltd (Civil Engineering Contractor)', sla: 48, icon: 'hard-hat', category: 'contractor', sector: 'Commercial Infrastructure', trustScore: 88, verified: true, qualityAudit: 'UNABCEC Class A1 Contractor' },
      { id: 'dott_ctr', name: 'Dott Services', full: 'Dott Services Ltd (Highways Contractor)', sla: 48, icon: 'hard-hat', category: 'contractor', sector: 'Highway Infrastructure', trustScore: 82, verified: true, qualityAudit: 'UNRA Pre-Qualified Civil Contractor' },
      { id: 'sterling_ctr', name: 'Sterling Civil Works', full: 'Sterling Civil Works Ltd (Infrastructure Contractor)', sla: 48, icon: 'hard-hat', category: 'contractor', sector: 'Bridges & Culverts', trustScore: 86, verified: true, qualityAudit: 'MoWT Registered Contractor' },

      // Civil Society & Consumer Watchdogs
      { id: 'ti_ug', name: 'Transparency Int.', full: 'Transparency International Uganda (CSO / NGO)', sla: 48, icon: 'shield-check', category: 'cso', sector: 'Anti-Corruption Advocacy', trustScore: 97, verified: true, qualityAudit: 'NGO Bureau Registered #554' },
      { id: 'redcross_ug', name: 'Red Cross UG', full: 'Uganda Red Cross Society (Humanitarian & First Aid)', sla: 24, icon: 'heart-pulse', category: 'cso', sector: 'Emergency Medical & Disaster', trustScore: 98, verified: true, qualityAudit: 'Statutory Humanitarian Society' },
      { id: 'actionaid_ug', name: 'ActionAid UG', full: 'ActionAid Uganda (Civic Rights & Social Accountability)', sla: 48, icon: 'shield-check', category: 'cso', sector: 'Human Rights & Social Justice', trustScore: 95, verified: true, qualityAudit: 'National NGO Permit Verified' },
      { id: 'kacita_ug', name: 'KACITA Traders', full: 'Kampala City Traders Association (Business Hub)', sla: 48, icon: 'store', category: 'cso', sector: 'Trader Advocacy & Fair Prices', trustScore: 91, verified: true, qualityAudit: 'Registered Business Association' },
    ],
  },
  KE: {
    civic: [
      { id: 'kra', name: 'KRA', full: 'Kenya Revenue Authority', icon: 'landmark', ministry: 'National Treasury', sla: 72, category: 'government', sector: 'Tax & Customs', trustScore: 88, verified: true },
      { id: 'kplc', name: 'Kenya Power', full: 'Kenya Power & Lighting Co', icon: 'zap', ministry: 'Ministry of Energy', sla: 48, category: 'utility', sector: 'Electricity Grid', trustScore: 82, verified: true },
      { id: 'nwco_ke', name: 'Nairobi Water', full: 'Nairobi City Water & Sewerage', icon: 'droplets', ministry: 'Nairobi City County', sla: 48, category: 'utility', sector: 'Water Supply', trustScore: 85, verified: true },
      { id: 'nps_ke', name: 'Kenya Police', full: 'National Police Service', icon: 'scale', ministry: 'Ministry of Interior', sla: 24, category: 'government', sector: 'Security & Order', trustScore: 76, verified: true },
      { id: 'ncc', name: 'Nairobi County', full: "Nairobi City County Gov't", icon: 'landmark', ministry: 'County Government', sla: 48, category: 'government', sector: 'County Services', trustScore: 81, verified: true },
    ],
    consumer: [
      { id: 'uon_ke', name: 'Univ. of Nairobi', full: 'University of Nairobi (Colleges & Student Welfare)', sla: 48, icon: 'graduation-cap', category: 'education', sector: 'Higher Education', trustScore: 93, verified: true },
      { id: 'aga_khan_hosp', name: 'Aga Khan Hospital', full: 'Aga Khan University Hospital Nairobi (Emergency & Clinics)', sla: 24, icon: 'heart-pulse', category: 'health', sector: 'Private Multi-Specialty Hospital', trustScore: 97, verified: true },
      { id: 'nairobi_hosp', name: 'The Nairobi Hospital', full: 'The Nairobi Hospital (Trauma & Critical Care)', sla: 24, icon: 'heart-pulse', category: 'health', sector: 'Private Hospital', trustScore: 95, verified: true },
      { id: 'java_house_nbo', name: 'Java House Kenya', full: 'Java House Restaurants & Roasteries', sla: 24, icon: 'utensils', category: 'hospitality', sector: 'Casual Dining & Coffee', trustScore: 96, verified: true },
      { id: 'safaricom', name: 'Safaricom', full: 'Safaricom PLC (Telecom & M-Pesa)', sla: 48, icon: 'radio', category: 'telecom', sector: 'Telecom & M-Pesa', trustScore: 95, verified: true },
      { id: 'kcb_csr', name: 'KCB Bank', full: 'KCB Bank Kenya Ltd (Retail Banking & Loans)', sla: 48, icon: 'credit-card', category: 'finance', sector: 'Commercial Banking', trustScore: 92, verified: true },
      { id: 'matatu_moa', name: 'Matatu Owners', full: 'Matatu Owners Association (Public Transit SACCO)', sla: 24, icon: 'bus', category: 'transport', sector: 'Public Transit SACCO', trustScore: 81, verified: true },
      { id: 'ti_ke', name: 'Transparency KE', full: 'Transparency International Kenya (CSO)', sla: 48, icon: 'shield-check', category: 'cso', sector: 'Anti-Corruption Advocacy', trustScore: 96, verified: true },
      { id: 'redcross_ke', name: 'Kenya Red Cross', full: 'Kenya Red Cross Society (Humanitarian NGO)', sla: 24, icon: 'heart-pulse', category: 'cso', sector: 'Humanitarian & Emergency', trustScore: 98, verified: true },
    ],
  },
  NG: {
    civic: [
      { id: 'lawma', name: 'LAWMA', full: 'Lagos Waste Mgmt Authority', icon: 'trash-2', ministry: 'Lagos State', sla: 48, category: 'government', sector: 'Waste Management', trustScore: 84, verified: true },
      { id: 'npf', name: 'Nigeria Police', full: 'Nigeria Police Force', icon: 'scale', ministry: 'Min. Police Affairs', sla: 24, category: 'government', sector: 'Law Enforcement', trustScore: 72, verified: true },
      { id: 'lasg', name: 'Lagos State', full: 'Lagos State Government', icon: 'landmark', ministry: 'State Government', sla: 48, category: 'government', sector: 'State Administration', trustScore: 82, verified: true },
    ],
    consumer: [
      { id: 'unilag_ng', name: 'UNILAG Lagos', full: 'University of Lagos (Faculties & Hostels)', sla: 48, icon: 'graduation-cap', category: 'education', sector: 'Higher Education', trustScore: 91, verified: true },
      { id: 'luth_hosp', name: 'LUTH Hospital', full: 'Lagos University Teaching Hospital (Emergency & Care)', sla: 24, icon: 'heart-pulse', category: 'health', sector: 'Teaching Hospital', trustScore: 87, verified: true },
      { id: 'tastee_fried', name: 'Tastee Fried Chicken', full: 'Tastee Fried Chicken (TFC Quick Food Chain)', sla: 24, icon: 'utensils', category: 'hospitality', sector: 'Food & Quick Dining', trustScore: 90, verified: true },
      { id: 'mtn_ng', name: 'MTN Nigeria', full: 'MTN Nigeria Communications (Telecom & MoMo)', sla: 48, icon: 'radio', category: 'telecom', sector: 'Telecom & Fiber', trustScore: 90, verified: true },
      { id: 'gtbank_ng', name: 'Guaranty Trust Bank', full: 'GTBank (Retail Banking, Cards & Transfers)', sla: 48, icon: 'credit-card', category: 'finance', sector: 'Commercial Banking', trustScore: 93, verified: true },
      { id: 'nurtw_ng', name: 'NURTW Transit', full: 'National Union of Road Transport Workers (Cooperative)', sla: 24, icon: 'bus', category: 'transport', sector: 'Public Transit Cooperative', trustScore: 78, verified: true },
      { id: 'serap_ng', name: 'SERAP Nigeria', full: 'Socio-Economic Rights & Accountability Project (NGO)', sla: 48, icon: 'scale', category: 'cso', sector: 'Rights Watchdog', trustScore: 96, verified: true },
    ],
  },
  GH: {
    civic: [
      { id: 'ecg', name: 'ECG', full: 'Electricity Co of Ghana', icon: 'zap', ministry: 'Ministry of Energy', sla: 48, category: 'utility', sector: 'Power Distribution', trustScore: 81, verified: true },
      { id: 'gwcl', name: 'GWCL', full: 'Ghana Water Co Ltd', icon: 'droplets', ministry: 'Ministry of Works', sla: 48, category: 'utility', sector: 'Water Supply', trustScore: 84, verified: true },
      { id: 'gps', name: 'Ghana Police', full: 'Ghana Police Service', icon: 'scale', ministry: 'Ministry of Interior', sla: 24, category: 'government', sector: 'Police & Security', trustScore: 79, verified: true },
      { id: 'amc', name: 'Accra Metro', full: 'Accra Metropolitan Assembly', icon: 'landmark', ministry: 'Local Government', sla: 48, category: 'government', sector: 'Metropolitan Services', trustScore: 83, verified: true },
    ],
    consumer: [
      { id: 'ug_legon', name: 'Univ. of Ghana Legon', full: 'University of Ghana (Legon Campus & Halls)', sla: 48, icon: 'graduation-cap', category: 'education', sector: 'Higher Education', trustScore: 94, verified: true },
      { id: 'korle_bu', name: 'Korle Bu Hospital', full: 'Korle Bu Teaching Hospital (Emergency & Surgical)', sla: 24, icon: 'heart-pulse', category: 'health', sector: 'National Teaching Hospital', trustScore: 88, verified: true },
      { id: 'papaye_gh', name: 'Papaye Fast Foods', full: 'Papaye Fast Foods (Dining & Takeaway Chain)', sla: 24, icon: 'utensils', category: 'hospitality', sector: 'Restaurants & Dining', trustScore: 93, verified: true },
      { id: 'mtn_gh', name: 'MTN Ghana', full: 'MTN Ghana Limited (Telecom & MoMo)', sla: 48, icon: 'radio', category: 'telecom', sector: 'Telecom & Mobile Money', trustScore: 92, verified: true },
      { id: 'ecobank_gh', name: 'Ecobank Ghana', full: 'Ecobank Ghana PLC (Commercial & SME Banking)', sla: 48, icon: 'credit-card', category: 'finance', sector: 'Commercial Banking', trustScore: 94, verified: true },
      { id: 'gprtu_gh', name: 'GPRTU Transit', full: 'Ghana Private Road Transport Union (Cooperative)', sla: 24, icon: 'bus', category: 'transport', sector: 'Public Trotro & Transit Union', trustScore: 82, verified: true },
      { id: 'cdd_ghana', name: 'CDD-Ghana', full: 'Center for Democratic Development (CSO / NGO)', sla: 48, icon: 'shield-check', category: 'cso', sector: 'Democratic Governance', trustScore: 96, verified: true },
    ],
  },
  RW: {
    civic: [
      { id: 'minaloc_rw', name: 'MINALOC', full: 'Ministry of Local Government (MINALOC)', icon: 'landmark', ministry: 'Ministry of Local Government', sla: 48, category: 'government', sector: 'Territorial Administration & Local Governance', trustScore: 97, verified: true },
      { id: 'cob_rw', name: 'City of Kigali', full: 'City of Kigali Administration (Umujyi wa Kigali)', icon: 'landmark', ministry: 'Kigali City', sla: 48, category: 'government', sector: 'Metropolitan Infrastructure & Sanitation', trustScore: 96, verified: true },
      { id: 'reg', name: 'REG', full: 'Rwanda Energy Group (REG / EUCL)', icon: 'zap', ministry: 'Ministry of Infrastructure', sla: 48, category: 'utility', sector: 'National Power Grid & Metering', trustScore: 94, verified: true },
      { id: 'wasac', name: 'WASAC', full: 'Water & Sanitation Corp Rwanda', icon: 'droplets', ministry: 'Ministry of Infrastructure', sla: 48, category: 'utility', sector: 'Potable Water Network', trustScore: 92, verified: true },
      { id: 'rtda_rw', name: 'RTDA', full: 'Rwanda Transport Development Agency', icon: 'bus', ministry: 'Ministry of Infrastructure', sla: 48, category: 'government', sector: 'National Arterials & Pothole Sealing', trustScore: 93, verified: true },
      { id: 'rnp', name: 'Rwanda Police', full: 'Rwanda National Police (Traffic & Safety)', icon: 'scale', ministry: 'Min. Internal Security', sla: 24, category: 'government', sector: 'National Police & Road Safety', trustScore: 97, verified: true },
      { id: 'rura_rw', name: 'RURA', full: 'Rwanda Utilities Regulatory Authority', icon: 'shield-check', ministry: 'Office of the Prime Minister', sla: 48, category: 'government', sector: 'Telecom, Energy & Transport Regulation', trustScore: 95, verified: true },
      { id: 'rgb_rw', name: 'RGB', full: 'Rwanda Governance Board (Citizen Report Card)', icon: 'shield-check', ministry: 'Office of the President', sla: 48, category: 'government', sector: 'Public Service Accountability & Governance Audit', trustScore: 98, verified: true },
      { id: 'rra_rw', name: 'RRA', full: 'Rwanda Revenue Authority', icon: 'landmark', ministry: 'Ministry of Finance & Econ. Planning', sla: 72, category: 'government', sector: 'Tax Administration & E-Tax Integrity', trustScore: 96, verified: true },
    ],
    consumer: [
      { id: 'ur_rwanda', name: 'Univ. of Rwanda', full: 'University of Rwanda (Campuses & Research)', sla: 48, icon: 'graduation-cap', category: 'education', sector: 'Higher Education', trustScore: 92, verified: true },
      { id: 'chuk_hosp', name: 'CHUK Referral Hosp.', full: 'University Teaching Hospital of Kigali (CHUK)', sla: 24, icon: 'heart-pulse', category: 'health', sector: 'Teaching & Referral Hospital', trustScore: 91, verified: true },
      { id: 'bourbon_coffee', name: 'Bourbon Coffee Kigali', full: 'Bourbon Coffee (Dining & Specialty Coffee)', sla: 24, icon: 'utensils', category: 'hospitality', sector: 'Dining & Specialty Coffee', trustScore: 95, verified: true },
      { id: 'mtn_rw', name: 'MTN Rwanda', full: 'MTN Rwanda Limited (Telecom & MoMo)', sla: 48, icon: 'radio', category: 'telecom', sector: 'Telecommunications', trustScore: 93, verified: true },
      { id: 'bk_rwanda', name: 'Bank of Kigali', full: 'Bank of Kigali PLC (Retail, SME & Digital)', sla: 48, icon: 'credit-card', category: 'finance', sector: 'Commercial Banking', trustScore: 96, verified: true },
      { id: 'atp_rw', name: 'ATPR Transit', full: 'Rwanda Transport Persons Association (Cooperative)', sla: 24, icon: 'bus', category: 'transport', sector: 'Kigali Bus & Transit Union', trustScore: 89, verified: true },
      { id: 'ti_rw', name: 'Transparency RW', full: 'Transparency International Rwanda (CSO)', sla: 48, icon: 'shield-check', category: 'cso', sector: 'Civic Watchdog', trustScore: 97, verified: true },
    ],
  },
  TZ: {
    civic: [
      { id: 'tanesco', name: 'TANESCO', full: 'Tanzania Electric Supply Co', icon: 'zap', ministry: 'Ministry of Energy', sla: 48, category: 'utility', sector: 'Electric Grid', trustScore: 84, verified: true },
      { id: 'dawasa', name: 'DAWASA', full: 'Dar es Salaam Water & Sewerage', icon: 'droplets', ministry: 'Ministry of Water', sla: 48, category: 'utility', sector: 'Piped Water Supply', trustScore: 86, verified: true },
      { id: 'tanroads', name: 'TANROADS', full: 'Tanzania National Roads Agency', icon: 'bus', ministry: 'Ministry of Works', sla: 48, category: 'government', sector: 'National Highways', trustScore: 85, verified: true },
      { id: 'tpb', name: 'Tanzania Police', full: 'Tanzania Police Force', icon: 'scale', ministry: 'Ministry of Home Affairs', sla: 24, category: 'government', sector: 'Law & Order', trustScore: 78, verified: true },
    ],
    consumer: [
      { id: 'udsm_tz', name: 'Univ. of Dar es Salaam', full: 'University of Dar es Salaam (Mlimani Campus)', sla: 48, icon: 'graduation-cap', category: 'education', sector: 'Higher Education', trustScore: 94, verified: true },
      { id: 'muhimbili_hosp', name: 'Muhimbili National Hosp.', full: 'Muhimbili National Hospital (MNH)', sla: 24, icon: 'heart-pulse', category: 'health', sector: 'National Referral Hospital', trustScore: 90, verified: true },
      { id: 'akemi_dar', name: 'Akemi Dining & Lounge', full: 'Akemi Revolving Restaurant (Hospitality & Dining)', sla: 24, icon: 'utensils', category: 'hospitality', sector: 'Fine Dining & Hospitality', trustScore: 93, verified: true },
      { id: 'vodacom_tz', name: 'Vodacom TZ', full: 'Vodacom Tanzania PLC (Telecom & M-Pesa)', sla: 48, icon: 'radio', category: 'telecom', sector: 'Telecom & M-Pesa', trustScore: 92, verified: true },
      { id: 'crdb_csr', name: 'CRDB Bank', full: 'CRDB Bank PLC (Commercial & Micro-Agri Banking)', sla: 48, icon: 'credit-card', category: 'finance', sector: 'Commercial Banking', trustScore: 95, verified: true },
      { id: 'udart_tz', name: 'DART Bus Rapid Transit', full: 'Dar es Salaam Rapid Transit (Bus Service)', sla: 24, icon: 'bus', category: 'transport', sector: 'Metropolitan Bus Transit', trustScore: 87, verified: true },
      { id: 'lhrc_tz', name: 'LHRC Tanzania', full: 'Legal and Human Rights Centre (CSO / NGO)', sla: 48, icon: 'scale', category: 'cso', sector: 'Human Rights Watchdog', trustScore: 96, verified: true },
    ],
  },
  ZA: {
    civic: [
      { id: 'eskom', name: 'Eskom', full: 'Eskom Holdings SOC Ltd', icon: 'zap', ministry: 'Public Enterprises', sla: 48, category: 'utility', sector: 'National Electricity Grid', trustScore: 71, verified: true },
      { id: 'joburg_water', name: 'Joburg Water', full: 'City of Johannesburg Water', icon: 'droplets', ministry: 'CoJ Municipality', sla: 48, category: 'utility', sector: 'Municipal Water & Sewerage', trustScore: 80, verified: true },
      { id: 'saps', name: 'SAPS', full: 'South African Police Service', icon: 'scale', ministry: 'Police Ministry', sla: 24, category: 'government', sector: 'National Police', trustScore: 74, verified: true },
      { id: 'sanral', name: 'SANRAL', full: 'SA National Roads Agency', icon: 'bus', ministry: 'Transport Dept', sla: 48, category: 'government', sector: 'National Freeways & Tolls', trustScore: 83, verified: true },
    ],
    consumer: [
      { id: 'wits_univ', name: 'Wits University', full: 'University of the Witwatersrand Johannesburg', sla: 48, icon: 'graduation-cap', category: 'education', sector: 'Higher Education', trustScore: 95, verified: true },
      { id: 'bara_hosp', name: 'Chris Hani Baragwanath', full: 'Chris Hani Baragwanath Academic Hospital', sla: 24, icon: 'heart-pulse', category: 'health', sector: 'Academic Hospital', trustScore: 82, verified: true },
      { id: 'nandos_sa', name: 'Nando\'s South Africa', full: 'Nando\'s Restaurants (Flame-Grilled & Takeaway)', sla: 24, icon: 'utensils', category: 'hospitality', sector: 'Restaurant & Hospitality', trustScore: 94, verified: true },
      { id: 'vodacom_za', name: 'Vodacom SA', full: 'Vodacom Group Ltd (Telecom & 5G Broadband)', sla: 48, icon: 'radio', category: 'telecom', sector: 'Telecommunications', trustScore: 91, verified: true },
      { id: 'standardbank_za', name: 'Standard Bank SA', full: 'Standard Bank South Africa (Retail & Corporate)', sla: 48, icon: 'credit-card', category: 'finance', sector: 'Commercial Banking', trustScore: 92, verified: true },
      { id: 'santaco_za', name: 'SANTACO Taxi', full: 'SA National Taxi Council (Transit SACCO)', sla: 24, icon: 'bus', category: 'transport', sector: 'National Minibus Taxi Transit', trustScore: 79, verified: true },
      { id: 'outa_za', name: 'OUTA Civil Action', full: 'Organisation Undoing Tax Abuse (CSO / Watchdog)', sla: 48, icon: 'shield-check', category: 'cso', sector: 'Citizen Tax & Governance Watchdog', trustScore: 96, verified: true },
    ],
  },
  ET: {
    civic: [
      { id: 'eeu', name: 'EEU', full: 'Ethiopian Electric Utility', icon: 'zap', ministry: 'Ministry of Water & Energy', sla: 48 },
      { id: 'aawsa', name: 'AAWSA', full: 'Addis Ababa Water Authority', icon: 'droplets', ministry: 'City Admin', sla: 48 },
      { id: 'era', name: 'ERA', full: 'Ethiopian Roads Authority', icon: 'bus', ministry: 'Ministry of Transport', sla: 48 },
    ],
    consumer: [
      { id: 'ethio_telecom', name: 'Ethio Telecom', full: 'Ethio Telecom & Telebirr Digital Services', sla: 48, icon: 'radio', category: 'telecom', sector: 'Telecom & Mobile Money', trustScore: 89, verified: true, location: 'Addis Ababa & Nationwide' },
      { id: 'safaricom_et', name: 'Safaricom Ethiopia', full: 'Safaricom Telecommunications Ethiopia (M-PESA)', sla: 24, icon: 'radio', category: 'telecom', sector: 'Telecom & Digital Payments', trustScore: 92, verified: true, location: 'Bole, Addis Ababa' },
      { id: 'cbe_et', name: 'Commercial Bank ET', full: 'Commercial Bank of Ethiopia (Branches & CBE Birr)', sla: 48, icon: 'credit-card', category: 'finance', sector: 'Commercial Banking', trustScore: 91, verified: true, location: 'Ras Desta Damtew St, Addis Ababa' },
      { id: 'st_pauls_et', name: 'St. Paul\'s Hospital', full: 'St. Paul\'s Hospital Millennium Medical College', sla: 24, icon: 'heart-pulse', category: 'health', sector: 'Referral Hospital & Clinics', trustScore: 90, verified: true, location: 'Gulele, Addis Ababa' },
      { id: 'tomoca_et', name: 'Tomoca Coffee', full: 'Tomoca Coffee Roasters & Espresso Cafés', sla: 24, icon: 'utensils', category: 'hospitality', sector: 'Dining & Specialty Coffee', trustScore: 96, verified: true, location: 'Piazza & Bole, Addis Ababa' },
      { id: 'aau_et', name: 'Addis Ababa Univ.', full: 'Addis Ababa University (Campuses & Student Services)', sla: 48, icon: 'graduation-cap', category: 'education', sector: 'Higher Education', trustScore: 93, verified: true, location: 'Sidist Kilo, Addis Ababa' },
      { id: 'ethiopian_air_shuttle', name: 'Addis SkyLink Transit', full: 'Addis Urban Shuttle & Intercity Coach Union', sla: 24, icon: 'bus', category: 'transport', sector: 'Urban & Intercity Transit', trustScore: 88, verified: true, location: 'Meskel Square Terminal' },
    ],
  },
  EG: {
    civic: [
      { id: 'eehc', name: 'EEHC', full: 'Egyptian Electricity Holding Co', icon: 'zap', ministry: 'Ministry of Electricity', sla: 48 },
      { id: 'hcww', name: 'HCWW', full: 'Holding Co for Water & Wastewater', icon: 'droplets', ministry: 'Ministry of Housing', sla: 48 },
      { id: 'egypt_police', name: 'Egypt Police', full: 'Egyptian National Police', icon: 'scale', ministry: 'Ministry of Interior', sla: 24 },
    ],
    consumer: [
      { id: 'vodafone_eg', name: 'Vodafone Egypt', full: 'Vodafone Egypt Telecommunications & Cash', sla: 48, icon: 'radio', category: 'telecom', sector: 'Telecom & Mobile Wallet', trustScore: 91, verified: true, location: 'Smart Village, Cairo' },
      { id: 'cib_eg', name: 'CIB Egypt', full: 'Commercial International Bank (Retail & SME)', sla: 24, icon: 'credit-card', category: 'finance', sector: 'Commercial Banking', trustScore: 94, verified: true, location: 'Nile City Towers, Cairo' },
      { id: 'dar_alfouad_eg', name: 'Dar Al Fouad Hospital', full: 'Dar Al Fouad Medical Center (Private Tertiary Care)', sla: 24, icon: 'heart-pulse', category: 'health', sector: 'Private Multi-Specialty Hospital', trustScore: 95, verified: true, location: '6th of October / Nasr City' },
      { id: 'auc_cairo', name: 'Cairo University', full: 'Cairo University & Student Affairs Desk', sla: 48, icon: 'graduation-cap', category: 'education', sector: 'Higher Education', trustScore: 92, verified: true, location: 'Giza, Greater Cairo' },
      { id: 'zooba_eg', name: 'Zooba Dining Group', full: 'Zooba Cairo Restaurants & Bakery Chain', sla: 24, icon: 'utensils', category: 'hospitality', sector: 'Restaurants & Food Safety', trustScore: 93, verified: true, location: 'Zamalek & Maadi, Cairo' },
      { id: 'swvl_eg', name: 'Mwasalat Misr', full: 'Mwasalat Misr Smart Urban Bus Network', sla: 24, icon: 'bus', category: 'transport', sector: 'Urban Commuter Transit', trustScore: 87, verified: true, location: 'Greater Cairo Corridors' },
      { id: 'cairo_festival_eg', name: 'Cairo Festival Mall', full: 'Cairo Festival City Mall & Retail Tenant Desk', sla: 48, icon: 'store', category: 'housing', sector: 'Commercial Plaza & Retail', trustScore: 93, verified: true, location: 'New Cairo' },
    ],
  },
  SN: {
    civic: [
      { id: 'senelec', name: 'SENELEC', full: 'Société Nationale d’Electricité', icon: 'zap', ministry: 'Ministère du Pétrole', sla: 48 },
      { id: 'sen_eau', name: 'SEN’EAU', full: 'Sénégalaise des Eaux', icon: 'droplets', ministry: 'Ministère de l’Eau', sla: 48 },
      { id: 'police_sn', name: 'Police Nationale', full: 'Police Nationale du Sénégal', icon: 'scale', ministry: 'Ministère de l’Intérieur', sla: 24 },
    ],
    consumer: [
      { id: 'orange_sn', name: 'Orange Sénégal', full: 'Sonatel / Orange Sénégal (Telecom & Orange Money)', sla: 48, icon: 'radio', category: 'telecom', sector: 'Telecom & Mobile Money', trustScore: 92, verified: true, location: 'Dakar Plateau & Nationwide' },
      { id: 'wave_sn', name: 'Wave Digital Finance', full: 'Wave Mobile Money Sénégal (Transfers & Agents)', sla: 24, icon: 'credit-card', category: 'finance', sector: 'Mobile Money & Payments', trustScore: 96, verified: true, location: 'Almadies, Dakar' },
      { id: 'pasteur_sn', name: 'Clinique de la Madeleine', full: 'Clinique de la Madeleine (Private Medical & ER)', sla: 24, icon: 'heart-pulse', category: 'health', sector: 'Private Healthcare', trustScore: 91, verified: true, location: 'Dakar Plateau' },
      { id: 'ucad_sn', name: 'Univ. Cheikh Anta Diop', full: 'UCAD Dakar (Faculties & Campus Welfare)', sla: 48, icon: 'graduation-cap', category: 'education', sector: 'Higher Education', trustScore: 90, verified: true, location: 'Fann, Dakar' },
      { id: 'brioche_doree_sn', name: 'Brioche Dorée Dakar', full: 'Brioche Dorée Sénégal (Dining & Bakery)', sla: 24, icon: 'utensils', category: 'hospitality', sector: 'Hospitality & Bakery', trustScore: 93, verified: true, location: 'Plateau & Sacré-Cœur, Dakar' },
      { id: 'dakar_dem_dikk', name: 'Dakar Dem Dikk', full: 'Dakar Dem Dikk Urban & Intercity Bus Service', sla: 24, icon: 'bus', category: 'transport', sector: 'Commuter Bus Transit', trustScore: 84, verified: true, location: 'Place Petersen, Dakar' },
      { id: 'sea_plaza_sn', name: 'Sea Plaza Dakar', full: 'Sea Plaza Commercial Mall & Retail Management', sla: 48, icon: 'store', category: 'housing', sector: 'Commercial Plaza & Retail', trustScore: 92, verified: true, location: 'Corniche Ouest, Dakar' },
    ],
  },
  ZM: {
    civic: [
      { id: 'zesco', name: 'ZESCO', full: 'Zambia Electricity Supply Corp', icon: 'zap', ministry: 'Ministry of Energy', sla: 48 },
      { id: 'lwsc', name: 'Lusaka Water', full: 'Lusaka Water Supply & Sanitation', icon: 'droplets', ministry: 'Ministry of Water', sla: 48 },
      { id: 'zps', name: 'Zambia Police', full: 'Zambia Police Service', icon: 'scale', ministry: 'Ministry of Home Affairs', sla: 24 },
    ],
    consumer: [
      { id: 'airtel_zm', name: 'Airtel Zambia', full: 'Airtel Networks Zambia (Telecom & Airtel Money)', sla: 48, icon: 'radio', category: 'telecom', sector: 'Telecom & Mobile Money', trustScore: 91, verified: true, location: 'Lusaka & Copperbelt' },
      { id: 'zanaco_zm', name: 'Zanaco Bank', full: 'Zambia National Commercial Bank (Xapit & Retail)', sla: 48, icon: 'credit-card', category: 'finance', sector: 'Commercial Banking', trustScore: 92, verified: true, location: 'Cairo Road, Lusaka' },
      { id: 'cfb_hosp_zm', name: 'CFB Medical Centre', full: 'CFB Medical Centre & Emergency Care Lusaka', sla: 24, icon: 'heart-pulse', category: 'health', sector: 'Private Hospital', trustScore: 94, verified: true, location: 'Addis Ababa Dr, Lusaka' },
      { id: 'unza_zm', name: 'Univ. of Zambia', full: 'University of Zambia (Great East Road Campus)', sla: 48, icon: 'graduation-cap', category: 'education', sector: 'Higher Education', trustScore: 91, verified: true, location: 'Great East Rd, Lusaka' },
      { id: 'hungry_lion_zm', name: 'Hungry Lion Zambia', full: 'Hungry Lion Restaurants (Quick Dining Chain)', sla: 24, icon: 'utensils', category: 'hospitality', sector: 'Quick Service Restaurants', trustScore: 90, verified: true, location: 'Manda Hill & East Park' },
      { id: 'ubz_transit_zm', name: 'Mazhandu Family Bus', full: 'Intercity Coach & Lusaka Commuter Operators', sla: 24, icon: 'bus', category: 'transport', sector: 'Intercity Coach Transit', trustScore: 86, verified: true, location: 'Intercity Bus Terminus, Lusaka' },
      { id: 'eastpark_mall_zm', name: 'EastPark Mall', full: 'EastPark Shopping Mall & Merchant Association', sla: 48, icon: 'store', category: 'housing', sector: 'Commercial Mall & Retail', trustScore: 94, verified: true, location: 'Great East Rd, Lusaka' },
    ],
  },
  ZW: {
    civic: [
      { id: 'zetdc', name: 'ZETDC', full: 'Zimbabwe Electricity Trans & Distrib', icon: 'zap', ministry: 'Ministry of Energy', sla: 48 },
      { id: 'harare_water', name: 'Harare Water', full: 'City of Harare Water Department', icon: 'droplets', ministry: 'City Council', sla: 48 },
      { id: 'zrp', name: 'ZRP', full: 'Zimbabwe Republic Police', icon: 'scale', ministry: 'Ministry of Home Affairs', sla: 24 },
    ],
    consumer: [
      { id: 'econet', name: 'Econet Wireless', full: 'Econet Wireless Zimbabwe & EcoCash Services', sla: 48, icon: 'radio', category: 'telecom', sector: 'Telecom & Mobile Money', trustScore: 92, verified: true, location: 'Msasa, Harare & Nationwide' },
      { id: 'cbz_zw', name: 'CBZ Bank', full: 'CBZ Holdings (Retail, Agro & Digital Banking)', sla: 48, icon: 'credit-card', category: 'finance', sector: 'Commercial Banking', trustScore: 90, verified: true, location: 'Union Ave, Harare' },
      { id: 'avenues_clinic_zw', name: 'The Avenues Clinic', full: 'The Avenues Clinic (Private Hospital & Maternity)', sla: 24, icon: 'heart-pulse', category: 'health', sector: 'Private Hospital', trustScore: 93, verified: true, location: 'Baines Ave, Harare' },
      { id: 'uz_harare_zw', name: 'Univ. of Zimbabwe', full: 'University of Zimbabwe (Mt Pleasant Campus)', sla: 48, icon: 'graduation-cap', category: 'education', sector: 'Higher Education', trustScore: 91, verified: true, location: 'Mt Pleasant, Harare' },
      { id: 'chicken_inn_zw', name: 'Chicken Inn Zimbabwe', full: 'Simbisa Chicken Inn & Baker\'s Inn Counters', sla: 24, icon: 'utensils', category: 'hospitality', sector: 'Quick Service Restaurants', trustScore: 92, verified: true, location: 'Harare & Bulawayo' },
      { id: 'zupco_zw', name: 'ZUPCO / Urban Transit', full: 'Urban Commuter Bus & Intercity Operators', sla: 24, icon: 'bus', category: 'transport', sector: 'Public Commuter Transit', trustScore: 83, verified: true, location: 'Copacabana Terminus, Harare' },
      { id: 'sam_levys_zw', name: 'Sam Levy\'s Village', full: 'Borrowdale Retail Complex & Merchant Desk', sla: 48, icon: 'store', category: 'housing', sector: 'Retail & Commercial Plaza', trustScore: 95, verified: true, location: 'Borrowdale, Harare' },
    ],
  },
  US: {
    civic: [
      { id: 'dot_us', name: 'DOT / Highways', full: 'Department of Transportation', icon: 'bus', ministry: 'US DOT / State DOT', sla: 48 },
      { id: 'dep_nyc', name: 'Water & Sewage', full: 'Department of Environmental Protection', icon: 'droplets', ministry: 'City Govt', sla: 48 },
      { id: 'nypd', name: 'Police Dept', full: 'Metropolitan Police Department', icon: 'scale', ministry: 'Public Safety', sla: 24 },
    ],
    consumer: [
      { id: 'coned', name: 'ConEdison', full: 'Consolidated Edison Power & Electric Grid', sla: 24, icon: 'zap', category: 'utility', sector: 'Electric & Gas Utility', trustScore: 89, verified: true, location: 'Irving Place, New York' },
      { id: 'verizon_us', name: 'Verizon Fiber & Wireless', full: 'Verizon Consumer Broadband & 5G Support', sla: 24, icon: 'radio', category: 'telecom', sector: 'Telecom & Fiber', trustScore: 88, verified: true, location: 'Nationwide Network' },
      { id: 'chase_us', name: 'Chase Consumer Bank', full: 'JPMorgan Chase Retail Banking & Card Care', sla: 48, icon: 'credit-card', category: 'finance', sector: 'Retail & SME Banking', trustScore: 92, verified: true, location: 'Manhattan & Nationwide' },
      { id: 'mount_sinai_us', name: 'Mount Sinai Health', full: 'Mount Sinai Urgent Care & Outpatient Clinics', sla: 24, icon: 'heart-pulse', category: 'health', sector: 'Hospital & Clinics', trustScore: 94, verified: true, location: 'New York Metro' },
      { id: 'cuny_us', name: 'CUNY Campus Desk', full: 'City University Student & Facilities Support', sla: 48, icon: 'graduation-cap', category: 'education', sector: 'Higher Education', trustScore: 91, verified: true, location: 'New York City' },
      { id: 'sweetgreen_us', name: 'Sweetgreen Kitchens', full: 'Sweetgreen Dining & Neighborhood Salads', sla: 24, icon: 'utensils', category: 'hospitality', sector: 'Casual Dining', trustScore: 93, verified: true, location: 'Brooklyn & Manhattan' },
      { id: 'bbb_us', name: 'Consumer Watchdog US', full: 'Independent Consumer Rights & Marketplace Trust', sla: 48, icon: 'shield-check', category: 'cso', sector: 'Consumer Advocacy', trustScore: 96, verified: true, location: 'United States' },
    ],
  },
  GB: {
    civic: [
      { id: 'council_uk', name: 'Borough Council', full: 'Local Highway & Public Services Authority', icon: 'landmark', ministry: 'DLUHC', sla: 48 },
      { id: 'met_police', name: 'Met Police', full: 'Metropolitan Police Service', icon: 'scale', ministry: 'Home Office', sla: 24 },
      { id: 'nhs_trust', name: 'NHS Trust', full: 'National Health Service Trust', icon: 'heart-pulse', ministry: 'Dept of Health', sla: 48 },
    ],
    consumer: [
      { id: 'thames_water', name: 'Thames Water', full: 'Thames Water Utilities Ltd (Customer Care)', sla: 48, icon: 'droplets', category: 'utility', sector: 'Water & Sewerage Utility', trustScore: 84, verified: true, location: 'London & Thames Valley' },
      { id: 'bt_openreach_gb', name: 'BT Broadband & Mobile', full: 'BT Consumer Broadband, EE & Fiber Desk', sla: 24, icon: 'radio', category: 'telecom', sector: 'Broadband & Mobile', trustScore: 89, verified: true, location: 'United Kingdom' },
      { id: 'monzo_gb', name: 'Monzo Bank UK', full: 'Monzo Bank Ltd (Digital Banking & Fraud Desk)', sla: 24, icon: 'credit-card', category: 'finance', sector: 'Digital & Retail Banking', trustScore: 95, verified: true, location: 'Finsbury Square, London' },
      { id: 'bupa_gb', name: 'Bupa Health Clinics', full: 'Bupa UK Private Dental & GP Clinics', sla: 24, icon: 'heart-pulse', category: 'health', sector: 'Private Healthcare', trustScore: 94, verified: true, location: 'Central London & UK' },
      { id: 'ucl_gb', name: 'UCL Student Welfare', full: 'University College London Campus Services', sla: 48, icon: 'graduation-cap', category: 'education', sector: 'Higher Education', trustScore: 93, verified: true, location: 'Bloomsbury, London' },
      { id: 'pret_gb', name: 'Pret A Manger UK', full: 'Pret A Manger Cafés & Fresh Food Counters', sla: 24, icon: 'utensils', category: 'hospitality', sector: 'Coffee & Quick Dining', trustScore: 92, verified: true, location: 'London High Streets' },
      { id: 'which_gb', name: 'Which? Consumer Desk', full: 'Which? UK Independent Consumer Protection', sla: 48, icon: 'shield-check', category: 'cso', sector: 'Consumer Watchdog', trustScore: 97, verified: true, location: 'Marylebone, London' },
    ],
  },
  IN: {
    civic: [
      { id: 'pwd_in', name: 'PWD Infrastructure', full: 'Public Works Department', icon: 'bus', ministry: 'State PWD', sla: 48 },
      { id: 'djb', name: 'Jal Board / Water', full: 'Delhi Jal Board & Sanitation', icon: 'droplets', ministry: 'Ministry of Jal Shakti', sla: 48 },
      { id: 'delhi_police', name: 'Delhi Police', full: 'Delhi Police Command', icon: 'scale', ministry: 'Ministry of Home Affairs', sla: 24 },
    ],
    consumer: [
      { id: 'bses', name: 'BSES Power', full: 'BSES Yamuna Power Limited', sla: 24, icon: 'zap', category: 'utility', sector: 'Electric Power Distribution', trustScore: 90, verified: true, location: 'New Delhi' },
      { id: 'jio_in', name: 'Jio Fiber & Telecom', full: 'Reliance Jio Infocomm (5G & Fiber Support)', sla: 24, icon: 'radio', category: 'telecom', sector: 'Telecom & Fiber', trustScore: 91, verified: true, location: 'Pan-India Coverage' },
      { id: 'hdfc_in', name: 'HDFC Bank', full: 'HDFC Bank Ltd (Retail Banking, UPI & Cards)', sla: 48, icon: 'credit-card', category: 'finance', sector: 'Commercial Banking', trustScore: 93, verified: true, location: 'Mumbai & New Delhi' },
      { id: 'apollo_in', name: 'Apollo Hospitals', full: 'Apollo Hospitals Enterprise (Emergency & Care)', sla: 24, icon: 'heart-pulse', category: 'health', sector: 'Private Multi-Specialty Hospital', trustScore: 95, verified: true, location: 'Sarita Vihar, New Delhi' },
      { id: 'du_in', name: 'Delhi University Desk', full: 'University of Delhi Colleges & Student Care', sla: 48, icon: 'graduation-cap', category: 'education', sector: 'Higher Education', trustScore: 92, verified: true, location: 'North Campus, Delhi' },
      { id: 'haldiram_in', name: 'Haldiram\'s Dining', full: 'Haldiram\'s Restaurants & Packaged Sweets', sla: 24, icon: 'utensils', category: 'hospitality', sector: 'Dining & Food Safety', trustScore: 94, verified: true, location: 'Connaught Place & NCR' },
      { id: 'consumer_voice_in', name: 'Consumer VOICE India', full: 'Voluntary Organisation in Interest of Consumer Education', sla: 48, icon: 'shield-check', category: 'cso', sector: 'Consumer Rights Advocacy', trustScore: 96, verified: true, location: 'New Delhi' },
    ],
  },
  DE: {
    civic: [
      { id: 'bmi_de', name: 'BMI / Bundesinnenministerium', full: 'Bundesministerium des Innern und für Heimat', icon: 'landmark', ministry: 'BMI', sla: 48 },
      { id: 'stadtwerke_de', name: 'Stadtwerke / Netze', full: 'Kommunale Stadtwerke & Netze', icon: 'zap', ministry: 'Kommunale Verwaltung', sla: 24 },
      { id: 'bwb_de', name: 'Wasserbetriebe', full: 'Städtische Wasserbetriebe & Kanalisation', icon: 'droplets', ministry: 'Umwelt & Wasser', sla: 48 },
      { id: 'polizei_de', name: 'Polizei & Ordnungsamt', full: 'Landespolizei & Kommunales Ordnungsamt', icon: 'scale', ministry: 'Innenministerium', sla: 24 },
      { id: 'strassen_de', name: 'Tiefbauamt & Strassen', full: 'Kommunales Tiefbauamt & Landesbetrieb Mobilität', icon: 'bus', ministry: 'Verkehrsministerium', sla: 48 },
    ],
    consumer: [
      { id: 'telekom_de', name: 'Deutsche Telekom', full: 'Deutsche Telekom AG (Mobilfunk & Glasfaser)', sla: 48, icon: 'radio', category: 'telecom', sector: 'Telekom & Glasfaser', trustScore: 90, verified: true, location: 'Bonn & Bundesweit' },
      { id: 'dkb_de', name: 'DKB / Sparkasse Direkt', full: 'Privatkunden-Banking & Kartenservice', sla: 48, icon: 'credit-card', category: 'finance', sector: 'Retail Banking', trustScore: 93, verified: true, location: 'Berlin & Bundesweit' },
      { id: 'charite_de', name: 'Charité Ambulanz', full: 'Charité Universitätsmedizin & Notaufnahme', sla: 24, icon: 'heart-pulse', category: 'health', sector: 'Universitätsklinikum', trustScore: 95, verified: true, location: 'Mitte, Berlin' },
      { id: 'tu_berlin_de', name: 'TU Berlin Campus', full: 'Technische Universität Berlin (Studierendenservice)', sla: 48, icon: 'graduation-cap', category: 'education', sector: 'Hochschule & Forschung', trustScore: 92, verified: true, location: 'Charlottenburg, Berlin' },
      { id: 'hans_im_glueck_de', name: 'Hans im Glück', full: 'Hans im Glück Burgergrill & Gastronomie', sla: 24, icon: 'utensils', category: 'hospitality', sector: 'Gastronomie & Service', trustScore: 91, verified: true, location: 'Berlin & München' },
      { id: 'flix_de', name: 'FlixBus & Fernverkehr', full: 'FlixMobility Kundenservice & Fernbus-Linien', sla: 24, icon: 'bus', category: 'transport', sector: 'Fernbus & Mobilität', trustScore: 88, verified: true, location: 'ZOB Berlin & Bundesweit' },
      { id: 'vzbv_de', name: 'Verbraucherzentrale', full: 'Verbraucherzentrale Bundesverband (vzbv)', sla: 48, icon: 'shield-check', category: 'cso', sector: 'Verbraucherschutz', trustScore: 97, verified: true, location: 'Markgrafenstr., Berlin' },
    ],
  },
};

import { languageInfo, type Lang } from "./i18n/languages";
import {
  maskCEP,
  maskPhoneBR,
  maskPhoneNANP,
  makePhoneMask,
  validaCEP,
  validaTelefoneGenerico,
  validaTelefonePais,
  type DateFormat,
} from "./validators";

/** The name in every language, and the ISO 3166-1 alpha-2 code in uppercase. */
export type Country = { code: string } & Record<Lang, string>;

// A broad list for the country selector (search + flag). It is not a complete
// ISO 3166 register, but it covers the recognized sovereign states plus the
// territories commonly used in international forms. Extend it as new markets
// are served.
export const COUNTRIES: Country[] = [
  { code: "AF", en: "Afghanistan", pt: "Afeganistão" },
  { code: "AL", en: "Albania", pt: "Albânia" },
  { code: "DZ", en: "Algeria", pt: "Argélia" },
  { code: "AD", en: "Andorra", pt: "Andorra" },
  { code: "AO", en: "Angola", pt: "Angola" },
  { code: "AG", en: "Antigua and Barbuda", pt: "Antígua e Barbuda" },
  { code: "AR", en: "Argentina", pt: "Argentina" },
  { code: "AM", en: "Armenia", pt: "Armênia" },
  { code: "AU", en: "Australia", pt: "Austrália" },
  { code: "AT", en: "Austria", pt: "Áustria" },
  { code: "AZ", en: "Azerbaijan", pt: "Azerbaijão" },
  { code: "BS", en: "Bahamas", pt: "Bahamas" },
  { code: "BH", en: "Bahrain", pt: "Bahrein" },
  { code: "BD", en: "Bangladesh", pt: "Bangladesh" },
  { code: "BB", en: "Barbados", pt: "Barbados" },
  { code: "BY", en: "Belarus", pt: "Belarus" },
  { code: "BE", en: "Belgium", pt: "Bélgica" },
  { code: "BZ", en: "Belize", pt: "Belize" },
  { code: "BJ", en: "Benin", pt: "Benin" },
  { code: "BT", en: "Bhutan", pt: "Butão" },
  { code: "BO", en: "Bolivia", pt: "Bolívia" },
  { code: "BA", en: "Bosnia and Herzegovina", pt: "Bósnia e Herzegovina" },
  { code: "BW", en: "Botswana", pt: "Botsuana" },
  { code: "BR", en: "Brazil", pt: "Brasil" },
  { code: "BN", en: "Brunei", pt: "Brunei" },
  { code: "BG", en: "Bulgaria", pt: "Bulgária" },
  { code: "BF", en: "Burkina Faso", pt: "Burkina Faso" },
  { code: "BI", en: "Burundi", pt: "Burundi" },
  { code: "CV", en: "Cabo Verde", pt: "Cabo Verde" },
  { code: "KH", en: "Cambodia", pt: "Camboja" },
  { code: "CM", en: "Cameroon", pt: "Camarões" },
  { code: "CA", en: "Canada", pt: "Canadá" },
  { code: "CF", en: "Central African Republic", pt: "República Centro-Africana" },
  { code: "TD", en: "Chad", pt: "Chade" },
  { code: "CL", en: "Chile", pt: "Chile" },
  { code: "CN", en: "China", pt: "China" },
  { code: "CO", en: "Colombia", pt: "Colômbia" },
  { code: "KM", en: "Comoros", pt: "Comores" },
  { code: "CG", en: "Congo", pt: "Congo" },
  { code: "CD", en: "Congo (DRC)", pt: "Congo (RDC)" },
  { code: "CR", en: "Costa Rica", pt: "Costa Rica" },
  { code: "CI", en: "Côte d'Ivoire", pt: "Costa do Marfim" },
  { code: "HR", en: "Croatia", pt: "Croácia" },
  { code: "CU", en: "Cuba", pt: "Cuba" },
  { code: "CY", en: "Cyprus", pt: "Chipre" },
  { code: "CZ", en: "Czechia", pt: "Tchéquia" },
  { code: "DK", en: "Denmark", pt: "Dinamarca" },
  { code: "DJ", en: "Djibouti", pt: "Djibuti" },
  { code: "DM", en: "Dominica", pt: "Dominica" },
  { code: "DO", en: "Dominican Republic", pt: "República Dominicana" },
  { code: "EC", en: "Ecuador", pt: "Equador" },
  { code: "EG", en: "Egypt", pt: "Egito" },
  { code: "SV", en: "El Salvador", pt: "El Salvador" },
  { code: "GQ", en: "Equatorial Guinea", pt: "Guiné Equatorial" },
  { code: "ER", en: "Eritrea", pt: "Eritreia" },
  { code: "EE", en: "Estonia", pt: "Estônia" },
  { code: "SZ", en: "Eswatini", pt: "Essuatíni" },
  { code: "ET", en: "Ethiopia", pt: "Etiópia" },
  { code: "FJ", en: "Fiji", pt: "Fiji" },
  { code: "FI", en: "Finland", pt: "Finlândia" },
  { code: "FR", en: "France", pt: "França" },
  { code: "GA", en: "Gabon", pt: "Gabão" },
  { code: "GM", en: "Gambia", pt: "Gâmbia" },
  { code: "GE", en: "Georgia", pt: "Geórgia" },
  { code: "DE", en: "Germany", pt: "Alemanha" },
  { code: "GH", en: "Ghana", pt: "Gana" },
  { code: "GR", en: "Greece", pt: "Grécia" },
  { code: "GD", en: "Grenada", pt: "Granada" },
  { code: "GT", en: "Guatemala", pt: "Guatemala" },
  { code: "GN", en: "Guinea", pt: "Guiné" },
  { code: "GW", en: "Guinea-Bissau", pt: "Guiné-Bissau" },
  { code: "GY", en: "Guyana", pt: "Guiana" },
  { code: "HT", en: "Haiti", pt: "Haiti" },
  { code: "HN", en: "Honduras", pt: "Honduras" },
  { code: "HK", en: "Hong Kong", pt: "Hong Kong" },
  { code: "HU", en: "Hungary", pt: "Hungria" },
  { code: "IS", en: "Iceland", pt: "Islândia" },
  { code: "IN", en: "India", pt: "Índia" },
  { code: "ID", en: "Indonesia", pt: "Indonésia" },
  { code: "IR", en: "Iran", pt: "Irã" },
  { code: "IQ", en: "Iraq", pt: "Iraque" },
  { code: "IE", en: "Ireland", pt: "Irlanda" },
  { code: "IL", en: "Israel", pt: "Israel" },
  { code: "IT", en: "Italy", pt: "Itália" },
  { code: "JM", en: "Jamaica", pt: "Jamaica" },
  { code: "JP", en: "Japan", pt: "Japão" },
  { code: "JO", en: "Jordan", pt: "Jordânia" },
  { code: "KZ", en: "Kazakhstan", pt: "Cazaquistão" },
  { code: "KE", en: "Kenya", pt: "Quênia" },
  { code: "KI", en: "Kiribati", pt: "Kiribati" },
  { code: "KW", en: "Kuwait", pt: "Kuwait" },
  { code: "KG", en: "Kyrgyzstan", pt: "Quirguistão" },
  { code: "LA", en: "Laos", pt: "Laos" },
  { code: "LV", en: "Latvia", pt: "Letônia" },
  { code: "LB", en: "Lebanon", pt: "Líbano" },
  { code: "LS", en: "Lesotho", pt: "Lesoto" },
  { code: "LR", en: "Liberia", pt: "Libéria" },
  { code: "LY", en: "Libya", pt: "Líbia" },
  { code: "LI", en: "Liechtenstein", pt: "Liechtenstein" },
  { code: "LT", en: "Lithuania", pt: "Lituânia" },
  { code: "LU", en: "Luxembourg", pt: "Luxemburgo" },
  { code: "MO", en: "Macao", pt: "Macau" },
  { code: "MG", en: "Madagascar", pt: "Madagascar" },
  { code: "MW", en: "Malawi", pt: "Malaui" },
  { code: "MY", en: "Malaysia", pt: "Malásia" },
  { code: "MV", en: "Maldives", pt: "Maldivas" },
  { code: "ML", en: "Mali", pt: "Mali" },
  { code: "MT", en: "Malta", pt: "Malta" },
  { code: "MH", en: "Marshall Islands", pt: "Ilhas Marshall" },
  { code: "MR", en: "Mauritania", pt: "Mauritânia" },
  { code: "MU", en: "Mauritius", pt: "Maurício" },
  { code: "MX", en: "Mexico", pt: "México" },
  { code: "FM", en: "Micronesia", pt: "Micronésia" },
  { code: "MD", en: "Moldova", pt: "Moldávia" },
  { code: "MC", en: "Monaco", pt: "Mônaco" },
  { code: "MN", en: "Mongolia", pt: "Mongólia" },
  { code: "ME", en: "Montenegro", pt: "Montenegro" },
  { code: "MA", en: "Morocco", pt: "Marrocos" },
  { code: "MZ", en: "Mozambique", pt: "Moçambique" },
  { code: "MM", en: "Myanmar", pt: "Mianmar" },
  { code: "NA", en: "Namibia", pt: "Namíbia" },
  { code: "NR", en: "Nauru", pt: "Nauru" },
  { code: "NP", en: "Nepal", pt: "Nepal" },
  { code: "NL", en: "Netherlands", pt: "Países Baixos" },
  { code: "NZ", en: "New Zealand", pt: "Nova Zelândia" },
  { code: "NI", en: "Nicaragua", pt: "Nicarágua" },
  { code: "NE", en: "Niger", pt: "Níger" },
  { code: "NG", en: "Nigeria", pt: "Nigéria" },
  { code: "KP", en: "North Korea", pt: "Coreia do Norte" },
  { code: "MK", en: "North Macedonia", pt: "Macedônia do Norte" },
  { code: "NO", en: "Norway", pt: "Noruega" },
  { code: "OM", en: "Oman", pt: "Omã" },
  { code: "PK", en: "Pakistan", pt: "Paquistão" },
  { code: "PW", en: "Palau", pt: "Palau" },
  { code: "PS", en: "Palestine", pt: "Palestina" },
  { code: "PA", en: "Panama", pt: "Panamá" },
  { code: "PG", en: "Papua New Guinea", pt: "Papua-Nova Guiné" },
  { code: "PY", en: "Paraguay", pt: "Paraguai" },
  { code: "PE", en: "Peru", pt: "Peru" },
  { code: "PH", en: "Philippines", pt: "Filipinas" },
  { code: "PL", en: "Poland", pt: "Polônia" },
  { code: "PT", en: "Portugal", pt: "Portugal" },
  { code: "QA", en: "Qatar", pt: "Catar" },
  { code: "RO", en: "Romania", pt: "Romênia" },
  { code: "RU", en: "Russia", pt: "Rússia" },
  { code: "RW", en: "Rwanda", pt: "Ruanda" },
  { code: "KN", en: "Saint Kitts and Nevis", pt: "São Cristóvão e Névis" },
  { code: "LC", en: "Saint Lucia", pt: "Santa Lúcia" },
  { code: "VC", en: "Saint Vincent and the Grenadines", pt: "São Vicente e Granadinas" },
  { code: "WS", en: "Samoa", pt: "Samoa" },
  { code: "SM", en: "San Marino", pt: "San Marino" },
  { code: "ST", en: "Sao Tome and Principe", pt: "São Tomé e Príncipe" },
  { code: "SA", en: "Saudi Arabia", pt: "Arábia Saudita" },
  { code: "SN", en: "Senegal", pt: "Senegal" },
  { code: "RS", en: "Serbia", pt: "Sérvia" },
  { code: "SC", en: "Seychelles", pt: "Seicheles" },
  { code: "SL", en: "Sierra Leone", pt: "Serra Leoa" },
  { code: "SG", en: "Singapore", pt: "Singapura" },
  { code: "SK", en: "Slovakia", pt: "Eslováquia" },
  { code: "SI", en: "Slovenia", pt: "Eslovênia" },
  { code: "SB", en: "Solomon Islands", pt: "Ilhas Salomão" },
  { code: "SO", en: "Somalia", pt: "Somália" },
  { code: "ZA", en: "South Africa", pt: "África do Sul" },
  { code: "KR", en: "South Korea", pt: "Coreia do Sul" },
  { code: "SS", en: "South Sudan", pt: "Sudão do Sul" },
  { code: "ES", en: "Spain", pt: "Espanha" },
  { code: "LK", en: "Sri Lanka", pt: "Sri Lanka" },
  { code: "SD", en: "Sudan", pt: "Sudão" },
  { code: "SR", en: "Suriname", pt: "Suriname" },
  { code: "SE", en: "Sweden", pt: "Suécia" },
  { code: "CH", en: "Switzerland", pt: "Suíça" },
  { code: "SY", en: "Syria", pt: "Síria" },
  { code: "TW", en: "Taiwan", pt: "Taiwan" },
  { code: "TJ", en: "Tajikistan", pt: "Tajiquistão" },
  { code: "TZ", en: "Tanzania", pt: "Tanzânia" },
  { code: "TH", en: "Thailand", pt: "Tailândia" },
  { code: "TL", en: "Timor-Leste", pt: "Timor-Leste" },
  { code: "TG", en: "Togo", pt: "Togo" },
  { code: "TO", en: "Tonga", pt: "Tonga" },
  { code: "TT", en: "Trinidad and Tobago", pt: "Trinidad e Tobago" },
  { code: "TN", en: "Tunisia", pt: "Tunísia" },
  { code: "TR", en: "Turkey", pt: "Turquia" },
  { code: "TM", en: "Turkmenistan", pt: "Turcomenistão" },
  { code: "TV", en: "Tuvalu", pt: "Tuvalu" },
  { code: "UG", en: "Uganda", pt: "Uganda" },
  { code: "UA", en: "Ukraine", pt: "Ucrânia" },
  { code: "AE", en: "United Arab Emirates", pt: "Emirados Árabes Unidos" },
  { code: "GB", en: "United Kingdom", pt: "Reino Unido" },
  { code: "US", en: "United States", pt: "Estados Unidos" },
  { code: "UY", en: "Uruguay", pt: "Uruguai" },
  { code: "UZ", en: "Uzbekistan", pt: "Uzbequistão" },
  { code: "VU", en: "Vanuatu", pt: "Vanuatu" },
  { code: "VA", en: "Vatican City", pt: "Vaticano" },
  { code: "VE", en: "Venezuela", pt: "Venezuela" },
  { code: "VN", en: "Vietnam", pt: "Vietnã" },
  { code: "YE", en: "Yemen", pt: "Iêmen" },
  { code: "ZM", en: "Zambia", pt: "Zâmbia" },
  { code: "ZW", en: "Zimbabwe", pt: "Zimbábue" },
];

export type CountryConfig = {
  dateFormat: DateFormat;
  phone: {
    dialCode: string;
    mask: (value: string) => string;
    valida: (value: string) => boolean;
  };
  postalMask?: (value: string) => string;
  postalValida?: (value: string) => boolean;
  /** only for countries with a closed list of states (for now, only BR) */
  states?: string[];
};

const BR_STATES = [
  "AC", "AL", "AP", "AM", "BA", "CE", "DF", "ES", "GO", "MA", "MT", "MS",
  "MG", "PA", "PB", "PR", "PE", "PI", "RJ", "RN", "RS", "RO", "RR", "SC",
  "SP", "SE", "TO",
];

// Detailed config of the countries with their own document, phone, date or
// postal code rules. For the others, GENERIC_COUNTRY_CONFIG applies (generic
// document, ISO date, free phone, free postal code). Extend it as new markets
// are served.
export const COUNTRY_CONFIGS: Record<string, CountryConfig> = {
  BR: {
    dateFormat: "DMY",
    phone: { dialCode: "+55", mask: maskPhoneBR, valida: (v) => validaTelefonePais(v, 11) },
    postalMask: maskCEP,
    postalValida: validaCEP,
    states: BR_STATES,
  },
  US: {
    dateFormat: "MDY",
    phone: { dialCode: "+1", mask: maskPhoneNANP("+1"), valida: (v) => validaTelefonePais(v, 10) },
    postalValida: (v) => /^\d{5}(-\d{4})?$/.test(v.trim()),
  },
  GB: {
    dateFormat: "DMY",
    phone: {
      dialCode: "+44",
      mask: makePhoneMask("+44", [4, 6], 10),
      valida: (v) => validaTelefonePais(v, 10),
    },
  },
  PT: {
    dateFormat: "DMY",
    phone: {
      dialCode: "+351",
      mask: makePhoneMask("+351", [3, 3, 3], 9),
      valida: (v) => validaTelefonePais(v, 9),
    },
    postalValida: (v) => /^\d{4}-\d{3}$/.test(v.trim()),
  },
  DE: {
    dateFormat: "DMY",
    phone: {
      dialCode: "+49",
      mask: makePhoneMask("+49", [3, 4, 4], 11),
      valida: (v) => validaTelefonePais(v, 11),
    },
    postalValida: (v) => /^\d{5}$/.test(v.trim()),
  },
  FR: {
    dateFormat: "DMY",
    phone: {
      dialCode: "+33",
      mask: makePhoneMask("+33", [1, 2, 2, 2, 2], 9),
      valida: (v) => validaTelefonePais(v, 9),
    },
    postalValida: (v) => /^\d{5}$/.test(v.trim()),
  },
  ES: {
    dateFormat: "DMY",
    phone: {
      dialCode: "+34",
      mask: makePhoneMask("+34", [3, 3, 3], 9),
      valida: (v) => validaTelefonePais(v, 9),
    },
    postalValida: (v) => /^\d{5}$/.test(v.trim()),
  },
  IT: {
    dateFormat: "DMY",
    phone: {
      dialCode: "+39",
      mask: makePhoneMask("+39", [3, 3, 4], 10),
      valida: (v) => validaTelefonePais(v, 10),
    },
    postalValida: (v) => /^\d{5}$/.test(v.trim()),
  },
  CA: {
    dateFormat: "MDY",
    phone: { dialCode: "+1", mask: maskPhoneNANP("+1"), valida: (v) => validaTelefonePais(v, 10) },
    postalValida: (v) => /^[A-Za-z]\d[A-Za-z][ -]?\d[A-Za-z]\d$/.test(v.trim()),
  },
  AU: {
    dateFormat: "DMY",
    phone: {
      dialCode: "+61",
      mask: makePhoneMask("+61", [3, 3, 3], 9),
      valida: (v) => validaTelefonePais(v, 9),
    },
    postalValida: (v) => /^\d{4}$/.test(v.trim()),
  },
  MX: {
    dateFormat: "DMY",
    phone: {
      dialCode: "+52",
      mask: makePhoneMask("+52", [2, 4, 4], 10),
      valida: (v) => validaTelefonePais(v, 10),
    },
    postalValida: (v) => /^\d{5}$/.test(v.trim()),
  },
  AR: {
    dateFormat: "DMY",
    phone: {
      dialCode: "+54",
      mask: makePhoneMask("+54", [2, 4, 4], 10),
      valida: (v) => validaTelefonePais(v, 10),
    },
  },
  CL: {
    dateFormat: "DMY",
    phone: {
      dialCode: "+56",
      mask: makePhoneMask("+56", [1, 4, 4], 9),
      valida: (v) => validaTelefonePais(v, 9),
    },
    postalValida: (v) => /^\d{7}$/.test(v.replace(/\D/g, "")),
  },
  JP: {
    dateFormat: "YMD",
    phone: {
      dialCode: "+81",
      mask: makePhoneMask("+81", [2, 4, 4], 10),
      valida: (v) => validaTelefonePais(v, 10),
    },
    postalValida: (v) => /^\d{3}-?\d{4}$/.test(v.trim()),
  },
  SG: {
    dateFormat: "DMY",
    phone: {
      dialCode: "+65",
      mask: makePhoneMask("+65", [4, 4], 8),
      valida: (v) => validaTelefonePais(v, 8),
    },
    postalValida: (v) => /^\d{6}$/.test(v.trim()),
  },
  AE: {
    dateFormat: "DMY",
    phone: {
      dialCode: "+971",
      mask: makePhoneMask("+971", [2, 3, 4], 9),
      valida: (v) => validaTelefonePais(v, 9),
    },
  },
  CH: {
    dateFormat: "DMY",
    phone: {
      dialCode: "+41",
      mask: makePhoneMask("+41", [2, 3, 2, 2], 9),
      valida: (v) => validaTelefonePais(v, 9),
    },
    postalValida: (v) => /^\d{4}$/.test(v.trim()),
  },
  NL: {
    dateFormat: "DMY",
    phone: {
      dialCode: "+31",
      mask: makePhoneMask("+31", [1, 8], 9),
      valida: (v) => validaTelefonePais(v, 9),
    },
    postalValida: (v) => /^\d{4}\s?[A-Za-z]{2}$/.test(v.trim()),
  },
};

export const GENERIC_COUNTRY_CONFIG: CountryConfig = {
  dateFormat: "YMD",
  phone: {
    dialCode: "",
    mask: (value) => value.replace(/[^\d+()\- ]/g, ""),
    valida: validaTelefoneGenerico,
  },
};

export function getCountryConfig(code: string): CountryConfig {
  return COUNTRY_CONFIGS[code] ?? GENERIC_COUNTRY_CONFIG;
}

export function getCountryName(code: string, lang: Lang): string {
  return COUNTRIES.find((country) => country.code === code)?.[lang] ?? code;
}

const withoutAccents = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

/** The countries a search finds, in the alphabetical order of the language. Accents do not matter. */
export function searchCountries(query: string, lang: Lang): Country[] {
  const q = withoutAccents(query.trim());
  return COUNTRIES.filter((country) => withoutAccents(country[lang]).includes(q) || country.code.toLowerCase() === q).sort((a, b) =>
    a[lang].localeCompare(b[lang], languageInfo(lang).locale),
  );
}

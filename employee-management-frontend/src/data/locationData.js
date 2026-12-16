export const COUNTRIES = [
  'United States', 'United Kingdom', 'Canada', 'Australia',
  'India', 'Germany', 'France', 'Singapore', 'UAE',
];

export const STATES_BY_COUNTRY = {
  'United States': [
    'Alabama','Alaska','Arizona','Arkansas','California','Colorado','Connecticut',
    'Delaware','Florida','Georgia','Hawaii','Idaho','Illinois','Indiana','Iowa',
    'Kansas','Kentucky','Louisiana','Maine','Maryland','Massachusetts','Michigan',
    'Minnesota','Mississippi','Missouri','Montana','Nebraska','Nevada',
    'New Hampshire','New Jersey','New Mexico','New York','North Carolina',
    'North Dakota','Ohio','Oklahoma','Oregon','Pennsylvania','Rhode Island',
    'South Carolina','South Dakota','Tennessee','Texas','Utah','Vermont',
    'Virginia','Washington','West Virginia','Wisconsin','Wyoming',
  ],
  'United Kingdom': ['England','Scotland','Wales','Northern Ireland'],
  'Canada': [
    'Alberta','British Columbia','Manitoba','New Brunswick',
    'Newfoundland and Labrador','Nova Scotia','Ontario',
    'Prince Edward Island','Quebec','Saskatchewan',
  ],
  'Australia': [
    'Australian Capital Territory','New South Wales','Northern Territory',
    'Queensland','South Australia','Tasmania','Victoria','Western Australia',
  ],
  'India': [
    'Andhra Pradesh','Arunachal Pradesh','Assam','Bihar','Chhattisgarh','Goa',
    'Gujarat','Haryana','Himachal Pradesh','Jharkhand','Karnataka','Kerala',
    'Madhya Pradesh','Maharashtra','Manipur','Meghalaya','Mizoram','Nagaland',
    'Odisha','Punjab','Rajasthan','Sikkim','Tamil Nadu','Telangana','Tripura',
    'Uttar Pradesh','Uttarakhand','West Bengal','Delhi',
  ],
  'Germany': [
    'Baden-Württemberg','Bavaria','Berlin','Brandenburg','Bremen','Hamburg',
    'Hesse','Lower Saxony','Mecklenburg-Vorpommern','North Rhine-Westphalia',
    'Rhineland-Palatinate','Saarland','Saxony','Saxony-Anhalt',
    'Schleswig-Holstein','Thuringia',
  ],
  'France': [
    'Auvergne-Rhône-Alpes','Bourgogne-Franche-Comté','Brittany',
    'Centre-Val de Loire','Corsica','Grand Est','Hauts-de-France',
    'Île-de-France','Normandy','Nouvelle-Aquitaine','Occitanie',
    'Pays de la Loire','Provence-Alpes-Côte d\'Azur',
  ],
  'Singapore': [
    'Central Region','East Region','North Region','North-East Region','West Region',
  ],
  'UAE': [
    'Abu Dhabi','Ajman','Dubai','Fujairah','Ras Al Khaimah','Sharjah',
    'Umm Al Quwain',
  ],
};

// ─── Phone dial codes + expected digit length ─────────────────────────────────
// digits: exact number of digits expected (after the dial code)
export const PHONE_COUNTRIES = [
  { code: 'IN',  dialCode: '+91',  name: 'India',          digits: 10 },
  { code: 'US',  dialCode: '+1',   name: 'United States',  digits: 10 },
  { code: 'GB',  dialCode: '+44',  name: 'United Kingdom', digits: 10 },
  { code: 'CA',  dialCode: '+1',   name: 'Canada',         digits: 10 },
  { code: 'AU',  dialCode: '+61',  name: 'Australia',      digits: 9  },
  { code: 'DE',  dialCode: '+49',  name: 'Germany',        digits: 11 },
  { code: 'FR',  dialCode: '+33',  name: 'France',         digits: 9  },
  { code: 'SG',  dialCode: '+65',  name: 'Singapore',      digits: 8  },
  { code: 'AE',  dialCode: '+971', name: 'UAE',            digits: 9  },
];

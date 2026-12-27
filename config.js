// HallDesk / OfficeDesk: the halls and each hall's server.
//
// Halls can be added in the app: OfficeDesk > Change hall > "Administrator: add a hall". The added halls are kept
// by the hall list server ("Hall list server.gs"); its web app link goes between the quotes on the next line.
// Empty = no adding in the app; only the halls written in this file are used.
window.HALLDESK_LIST_API = 'https://script.google.com/macros/s/AKfycbxmEDaepMX3PgF39HiBdBb1vLBvmOPcHsIhadftsVVv9w5k-69SVqjEVfE95v1UgbLf/exec';

// The halls written in this file always work, even when the hall list server does not answer, and a link written
// here cannot be changed from the app. Adding a hall by hand in this file still works too:
//
// A hall in the list below: when its office sends its web app link (from its Google Sheet: Deploy > Web app,
//   ends in /exec), paste the link between the quotes after api: and upload this file to GitHub.
// Any other hall: copy the line of a hall, put it just above the closing ]; and change the code, name and link.
//   (The hall's Sheet shows its ready-made line: menu HallDesk > How to connect the apps.)
//
// code = 2 to 6 capital letters, different for every hall, the same as in the hall's Sheet (the prefix of its
//   Requisition IDs). Do not change it once the hall is in use.
// A hall with an empty api shows as "not set up yet" in the apps. Keep the comma at the end of each line.
window.HALLDESK_HALLS = [
  { code: 'MARH', name: 'Dr. M. A. Rashid Hall',   api: '' },
  { code: 'SBH',  name: 'Sher-e-Bangla Hall',      api: '' },
  { code: 'TMH',  name: 'Titumir Hall',            api: '' },
  { code: 'AUH',  name: 'Ahsan Ullah Hall',        api: '' },
  { code: 'KNIH', name: 'Kazi Nazrul Islam Hall',  api: '' },
  { code: 'SWH',  name: 'Suhrawardy Hall',         api: 'https://script.google.com/macros/s/AKfycbxzML9Vgkl9uwH7bVSvr5cnnvYedEzcwSTC8BZqmWM9n2L0k-QMTQYSZCeLK0hHqbQWEg/exec' },   // the real SWH server (same data as swh.dsw.buet.ac.bd)
  { code: 'SNSH', name: 'Sabekun Nahar Sony Hall', api: '' },
  { code: 'SDH',  name: 'Swadhinata Hall',         api: '' },
  { code: 'SSH',  name: 'Shahid Smrity Hall',      api: '' },
];

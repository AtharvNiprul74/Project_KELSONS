// Export regions as listed on kelsonsgroup.com/locations-we-serve.html
const regions = [
  {
    name: 'Africa',
    countries: ['Algeria', 'Angola', 'Benin', 'Botswana', 'Burkina Faso', 'Burundi', 'Cameroon', 'Cape Verde', 'Chad', 'Comoros', 'Congo', 'Djibouti', 'Egypt', 'Equatorial Guinea', 'Eritrea', 'Ethiopia', 'Gabon', 'Gambia', 'Ghana', 'Guinea', 'Guinea-Bissau', 'Ivory Coast', 'Kenya', 'Lesotho', 'Liberia', 'Libya', 'Madagascar', 'Malawi', 'Mali', 'Mauritania', 'Mauritius', 'Mayotte', 'Morocco', 'Mozambique', 'Namibia', 'Nigeria', 'Rwanda', 'Ascension Island', 'Saint Helena', 'Tristan da Cunha', 'Sao Tome and Principe', 'Senegal', 'Seychelles', 'Sierra Leone', 'Somalia', 'South Africa', 'South Sudan', 'Sudan', 'Eswatini (Swaziland)', 'Tanzania', 'Togo', 'Tunisia', 'Uganda', 'Western Sahara', 'Zambia', 'Zimbabwe'],
  },
  {
    name: 'Middle East',
    countries: ['Egypt', 'Iran', 'Turkey', 'Iraq', 'Saudi Arabia', 'Yemen', 'Syria', 'UAE', 'Israel', 'Jordan', 'Palestine', 'Lebanon', 'Oman', 'Kuwait', 'Qatar'],
  },
  { name: 'Southeast Asia', countries: ['Vietnam'] },
  { name: 'Asia', countries: ['Bangladesh'] },
]

// Photo for each region card on the home page. Illustrations are in Frontend/public/regions/ (replace them with photos if you prefer, keeping the same names).
// If a file is missing, the card shows a plain navy panel instead.
export const regionImages = {
  'Africa': '/regions/africa.svg',
  'Middle East': '/regions/middle-east.svg',
  'Southeast Asia': '/regions/southeast-asia.svg',
  'Asia': '/regions/asia.svg',
}

export const baseLocation = 'Head office and works: Shiroli MIDC, Kolhapur, Maharashtra, India'
export const agentNote = 'Foreign sales agent: Globen Engineering Services and Supplies (Pty) Ltd, South Africa.'

export default regions

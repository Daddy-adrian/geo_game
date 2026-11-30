import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const atlas = require('world-atlas/countries-110m.json');
const validNumericIds = new Set(
  atlas.objects.countries.geometries.map((g) => String(g.id))
);

// Tuple: [numericId, id, name, continent, cluster, capital, languages, lat, lng]
const RAW = [
  // ===================== EUROPE =====================
  // Iberian & Western Med (6)
  ['620', 'PRT', 'Portugal', 'Europe', 'Iberian & Western Med', 'Lisbon', ['Portuguese'], 39.5, -8.0],
  ['724', 'ESP', 'Spain', 'Europe', 'Iberian & Western Med', 'Madrid', ['Spanish'], 40.4, -3.7],
  ['250', 'FRA', 'France', 'Europe', 'Iberian & Western Med', 'Paris', ['French'], 46.6, 2.2],
  ['380', 'ITA', 'Italy', 'Europe', 'Iberian & Western Med', 'Rome', ['Italian'], 42.8, 12.6],
  ['756', 'CHE', 'Switzerland', 'Europe', 'Iberian & Western Med', 'Bern', ['German', 'French', 'Italian'], 46.8, 8.2],
  ['040', 'AUT', 'Austria', 'Europe', 'Iberian & Western Med', 'Vienna', ['German'], 47.5, 14.5],

  // North Sea & British Isles (6)
  ['826', 'GBR', 'United Kingdom', 'Europe', 'North Sea & British Isles', 'London', ['English'], 54.4, -2.5],
  ['372', 'IRL', 'Ireland', 'Europe', 'North Sea & British Isles', 'Dublin', ['English', 'Irish'], 53.4, -8.2],
  ['352', 'ISL', 'Iceland', 'Europe', 'North Sea & British Isles', 'Reykjavik', ['Icelandic'], 64.9, -19.0],
  ['528', 'NLD', 'Netherlands', 'Europe', 'North Sea & British Isles', 'Amsterdam', ['Dutch'], 52.1, 5.3],
  ['056', 'BEL', 'Belgium', 'Europe', 'North Sea & British Isles', 'Brussels', ['Dutch', 'French', 'German'], 50.5, 4.5],
  ['442', 'LUX', 'Luxembourg', 'Europe', 'North Sea & British Isles', 'Luxembourg City', ['Luxembourgish', 'French', 'German'], 49.8, 6.1],

  // Baltic & Nordic (7)
  ['578', 'NOR', 'Norway', 'Europe', 'Baltic & Nordic', 'Oslo', ['Norwegian'], 61.5, 8.5],
  ['752', 'SWE', 'Sweden', 'Europe', 'Baltic & Nordic', 'Stockholm', ['Swedish'], 62.0, 15.0],
  ['246', 'FIN', 'Finland', 'Europe', 'Baltic & Nordic', 'Helsinki', ['Finnish', 'Swedish'], 64.0, 26.0],
  ['208', 'DNK', 'Denmark', 'Europe', 'Baltic & Nordic', 'Copenhagen', ['Danish'], 56.2, 9.5],
  ['233', 'EST', 'Estonia', 'Europe', 'Baltic & Nordic', 'Tallinn', ['Estonian'], 58.6, 25.0],
  ['428', 'LVA', 'Latvia', 'Europe', 'Baltic & Nordic', 'Riga', ['Latvian'], 56.9, 24.6],
  ['440', 'LTU', 'Lithuania', 'Europe', 'Baltic & Nordic', 'Vilnius', ['Lithuanian'], 55.2, 23.9],

  // Central Europe (6)
  ['276', 'DEU', 'Germany', 'Europe', 'Central Europe', 'Berlin', ['German'], 51.2, 10.4],
  ['616', 'POL', 'Poland', 'Europe', 'Central Europe', 'Warsaw', ['Polish'], 51.9, 19.1],
  ['203', 'CZE', 'Czechia', 'Europe', 'Central Europe', 'Prague', ['Czech'], 49.8, 15.5],
  ['703', 'SVK', 'Slovakia', 'Europe', 'Central Europe', 'Bratislava', ['Slovak'], 48.7, 19.7],
  ['348', 'HUN', 'Hungary', 'Europe', 'Central Europe', 'Budapest', ['Hungarian'], 47.2, 19.5],
  ['705', 'SVN', 'Slovenia', 'Europe', 'Central Europe', 'Ljubljana', ['Slovene'], 46.1, 14.9],

  // Balkans & Adriatic (7)
  ['191', 'HRV', 'Croatia', 'Europe', 'Balkans & Adriatic', 'Zagreb', ['Croatian'], 45.1, 15.2],
  ['070', 'BIH', 'Bosnia and Herzegovina', 'Europe', 'Balkans & Adriatic', 'Sarajevo', ['Bosnian', 'Croatian', 'Serbian'], 43.9, 17.7],
  ['688', 'SRB', 'Serbia', 'Europe', 'Balkans & Adriatic', 'Belgrade', ['Serbian'], 44.0, 21.0],
  ['499', 'MNE', 'Montenegro', 'Europe', 'Balkans & Adriatic', 'Podgorica', ['Montenegrin'], 42.7, 19.3],
  ['008', 'ALB', 'Albania', 'Europe', 'Balkans & Adriatic', 'Tirana', ['Albanian'], 41.2, 20.1],
  ['807', 'MKD', 'North Macedonia', 'Europe', 'Balkans & Adriatic', 'Skopje', ['Macedonian'], 41.6, 21.7],
  ['300', 'GRC', 'Greece', 'Europe', 'Balkans & Adriatic', 'Athens', ['Greek'], 39.1, 21.8],

  // Eastern Europe & Black Sea (6)
  ['100', 'BGR', 'Bulgaria', 'Europe', 'Eastern Europe & Black Sea', 'Sofia', ['Bulgarian'], 42.7, 25.5],
  ['642', 'ROU', 'Romania', 'Europe', 'Eastern Europe & Black Sea', 'Bucharest', ['Romanian'], 45.9, 25.0],
  ['498', 'MDA', 'Moldova', 'Europe', 'Eastern Europe & Black Sea', 'Chisinau', ['Romanian'], 47.4, 28.4],
  ['804', 'UKR', 'Ukraine', 'Europe', 'Eastern Europe & Black Sea', 'Kyiv', ['Ukrainian'], 48.4, 31.2],
  ['112', 'BLR', 'Belarus', 'Europe', 'Eastern Europe & Black Sea', 'Minsk', ['Belarusian', 'Russian'], 53.7, 27.9],
  ['643', 'RUS', 'Russia', 'Europe', 'Eastern Europe & Black Sea', 'Moscow', ['Russian'], 61.5, 95.0],

  // ===================== ASIA =====================
  // Caucasus & Black Sea (5)
  ['268', 'GEO', 'Georgia', 'Asia', 'Caucasus & Black Sea', 'Tbilisi', ['Georgian'], 42.3, 43.4],
  ['051', 'ARM', 'Armenia', 'Asia', 'Caucasus & Black Sea', 'Yerevan', ['Armenian'], 40.1, 45.0],
  ['031', 'AZE', 'Azerbaijan', 'Asia', 'Caucasus & Black Sea', 'Baku', ['Azerbaijani'], 40.1, 47.6],
  ['792', 'TUR', 'Turkey', 'Asia', 'Caucasus & Black Sea', 'Ankara', ['Turkish'], 39.0, 35.2],
  ['196', 'CYP', 'Cyprus', 'Asia', 'Caucasus & Black Sea', 'Nicosia', ['Greek', 'Turkish'], 35.1, 33.4],

  // Levant & Mesopotamia (6)
  ['760', 'SYR', 'Syria', 'Asia', 'Levant & Mesopotamia', 'Damascus', ['Arabic'], 34.8, 39.0],
  ['422', 'LBN', 'Lebanon', 'Asia', 'Levant & Mesopotamia', 'Beirut', ['Arabic'], 33.9, 35.9],
  ['376', 'ISR', 'Israel', 'Asia', 'Levant & Mesopotamia', 'Jerusalem', ['Hebrew'], 31.5, 34.9],
  ['275', 'PSE', 'Palestine', 'Asia', 'Levant & Mesopotamia', 'Ramallah', ['Arabic'], 31.9, 35.2],
  ['400', 'JOR', 'Jordan', 'Asia', 'Levant & Mesopotamia', 'Amman', ['Arabic'], 31.2, 36.5],
  ['368', 'IRQ', 'Iraq', 'Asia', 'Levant & Mesopotamia', 'Baghdad', ['Arabic', 'Kurdish'], 33.2, 43.7],

  // Arabian Peninsula (6)
  ['682', 'SAU', 'Saudi Arabia', 'Asia', 'Arabian Peninsula', 'Riyadh', ['Arabic'], 23.9, 45.1],
  ['887', 'YEM', 'Yemen', 'Asia', 'Arabian Peninsula', 'Sanaa', ['Arabic'], 15.6, 48.5],
  ['512', 'OMN', 'Oman', 'Asia', 'Arabian Peninsula', 'Muscat', ['Arabic'], 21.5, 55.9],
  ['784', 'ARE', 'United Arab Emirates', 'Asia', 'Arabian Peninsula', 'Abu Dhabi', ['Arabic'], 23.4, 53.8],
  ['634', 'QAT', 'Qatar', 'Asia', 'Arabian Peninsula', 'Doha', ['Arabic'], 25.4, 51.2],
  ['414', 'KWT', 'Kuwait', 'Asia', 'Arabian Peninsula', 'Kuwait City', ['Arabic'], 29.3, 47.5],

  // Central Asia & Persia (7)
  ['364', 'IRN', 'Iran', 'Asia', 'Central Asia & Persia', 'Tehran', ['Persian'], 32.4, 53.7],
  ['004', 'AFG', 'Afghanistan', 'Asia', 'Central Asia & Persia', 'Kabul', ['Pashto', 'Dari'], 33.9, 67.7],
  ['795', 'TKM', 'Turkmenistan', 'Asia', 'Central Asia & Persia', 'Ashgabat', ['Turkmen'], 39.0, 59.6],
  ['860', 'UZB', 'Uzbekistan', 'Asia', 'Central Asia & Persia', 'Tashkent', ['Uzbek'], 41.4, 64.6],
  ['398', 'KAZ', 'Kazakhstan', 'Asia', 'Central Asia & Persia', 'Astana', ['Kazakh', 'Russian'], 48.0, 66.9],
  ['417', 'KGZ', 'Kyrgyzstan', 'Asia', 'Central Asia & Persia', 'Bishkek', ['Kyrgyz', 'Russian'], 41.2, 74.8],
  ['762', 'TJK', 'Tajikistan', 'Asia', 'Central Asia & Persia', 'Dushanbe', ['Tajik'], 38.9, 71.3],

  // South Asia (6)
  ['586', 'PAK', 'Pakistan', 'Asia', 'South Asia', 'Islamabad', ['Urdu', 'English'], 30.4, 69.3],
  ['356', 'IND', 'India', 'Asia', 'South Asia', 'New Delhi', ['Hindi', 'English'], 20.6, 79.0],
  ['524', 'NPL', 'Nepal', 'Asia', 'South Asia', 'Kathmandu', ['Nepali'], 28.4, 84.1],
  ['064', 'BTN', 'Bhutan', 'Asia', 'South Asia', 'Thimphu', ['Dzongkha'], 27.5, 90.4],
  ['050', 'BGD', 'Bangladesh', 'Asia', 'South Asia', 'Dhaka', ['Bengali'], 23.7, 90.4],
  ['144', 'LKA', 'Sri Lanka', 'Asia', 'South Asia', 'Sri Jayawardenepura Kotte', ['Sinhala', 'Tamil'], 7.9, 80.8],

  // Mainland Southeast Asia (5)
  ['104', 'MMR', 'Myanmar', 'Asia', 'Mainland Southeast Asia', 'Naypyidaw', ['Burmese'], 21.9, 95.9],
  ['764', 'THA', 'Thailand', 'Asia', 'Mainland Southeast Asia', 'Bangkok', ['Thai'], 15.9, 100.9],
  ['418', 'LAO', 'Laos', 'Asia', 'Mainland Southeast Asia', 'Vientiane', ['Lao'], 19.9, 102.5],
  ['704', 'VNM', 'Vietnam', 'Asia', 'Mainland Southeast Asia', 'Hanoi', ['Vietnamese'], 14.1, 108.3],
  ['116', 'KHM', 'Cambodia', 'Asia', 'Mainland Southeast Asia', 'Phnom Penh', ['Khmer'], 12.6, 105.0],

  // Maritime Southeast Asia (5)
  ['458', 'MYS', 'Malaysia', 'Asia', 'Maritime Southeast Asia', 'Kuala Lumpur', ['Malay'], 4.2, 101.9],
  ['360', 'IDN', 'Indonesia', 'Asia', 'Maritime Southeast Asia', 'Jakarta', ['Indonesian'], -2.5, 118.0],
  ['096', 'BRN', 'Brunei', 'Asia', 'Maritime Southeast Asia', 'Bandar Seri Begawan', ['Malay'], 4.5, 114.7],
  ['608', 'PHL', 'Philippines', 'Asia', 'Maritime Southeast Asia', 'Manila', ['Filipino', 'English'], 12.9, 121.8],
  ['626', 'TLS', 'Timor-Leste', 'Asia', 'Maritime Southeast Asia', 'Dili', ['Tetum', 'Portuguese'], -8.9, 125.7],

  // East Asia (6)
  ['156', 'CHN', 'China', 'Asia', 'East Asia', 'Beijing', ['Mandarin Chinese'], 35.9, 104.2],
  ['496', 'MNG', 'Mongolia', 'Asia', 'East Asia', 'Ulaanbaatar', ['Mongolian'], 46.9, 103.8],
  ['408', 'PRK', 'North Korea', 'Asia', 'East Asia', 'Pyongyang', ['Korean'], 40.3, 127.5],
  ['410', 'KOR', 'South Korea', 'Asia', 'East Asia', 'Seoul', ['Korean'], 35.9, 127.8],
  ['392', 'JPN', 'Japan', 'Asia', 'East Asia', 'Tokyo', ['Japanese'], 36.2, 138.3],
  ['158', 'TWN', 'Taiwan', 'Asia', 'East Asia', 'Taipei', ['Mandarin Chinese'], 23.7, 121.0],

  // ===================== AFRICA =====================
  // Maghreb & Sahara (5)
  ['504', 'MAR', 'Morocco', 'Africa', 'Maghreb & Sahara', 'Rabat', ['Arabic', 'Berber'], 31.8, -7.1],
  ['012', 'DZA', 'Algeria', 'Africa', 'Maghreb & Sahara', 'Algiers', ['Arabic', 'Berber'], 28.0, 1.7],
  ['788', 'TUN', 'Tunisia', 'Africa', 'Maghreb & Sahara', 'Tunis', ['Arabic'], 33.9, 9.5],
  ['434', 'LBY', 'Libya', 'Africa', 'Maghreb & Sahara', 'Tripoli', ['Arabic'], 26.3, 17.2],
  ['478', 'MRT', 'Mauritania', 'Africa', 'Maghreb & Sahara', 'Nouakchott', ['Arabic'], 21.0, -10.9],

  // Nile & Horn of Africa (7)
  ['818', 'EGY', 'Egypt', 'Africa', 'Nile & Horn of Africa', 'Cairo', ['Arabic'], 26.8, 30.8],
  ['729', 'SDN', 'Sudan', 'Africa', 'Nile & Horn of Africa', 'Khartoum', ['Arabic', 'English'], 15.5, 30.2],
  ['728', 'SSD', 'South Sudan', 'Africa', 'Nile & Horn of Africa', 'Juba', ['English'], 6.9, 31.3],
  ['232', 'ERI', 'Eritrea', 'Africa', 'Nile & Horn of Africa', 'Asmara', ['Tigrinya', 'Arabic'], 15.2, 39.8],
  ['231', 'ETH', 'Ethiopia', 'Africa', 'Nile & Horn of Africa', 'Addis Ababa', ['Amharic'], 9.1, 40.5],
  ['262', 'DJI', 'Djibouti', 'Africa', 'Nile & Horn of Africa', 'Djibouti', ['French', 'Arabic'], 11.8, 42.6],
  ['706', 'SOM', 'Somalia', 'Africa', 'Nile & Horn of Africa', 'Mogadishu', ['Somali', 'Arabic'], 5.2, 46.2],

  // West African Coast (7)
  ['686', 'SEN', 'Senegal', 'Africa', 'West African Coast', 'Dakar', ['French'], 14.5, -14.5],
  ['270', 'GMB', 'Gambia', 'Africa', 'West African Coast', 'Banjul', ['English'], 13.4, -15.3],
  ['624', 'GNB', 'Guinea-Bissau', 'Africa', 'West African Coast', 'Bissau', ['Portuguese'], 11.8, -15.2],
  ['324', 'GIN', 'Guinea', 'Africa', 'West African Coast', 'Conakry', ['French'], 9.9, -9.7],
  ['694', 'SLE', 'Sierra Leone', 'Africa', 'West African Coast', 'Freetown', ['English'], 8.5, -11.8],
  ['430', 'LBR', 'Liberia', 'Africa', 'West African Coast', 'Monrovia', ['English'], 6.4, -9.4],
  ['384', 'CIV', "Côte d'Ivoire", 'Africa', 'West African Coast', 'Yamoussoukro', ['French'], 7.5, -5.5],

  // Gulf of Guinea & Sahel (7)
  ['466', 'MLI', 'Mali', 'Africa', 'Gulf of Guinea & Sahel', 'Bamako', ['Bambara', 'French'], 17.6, -4.0],
  ['854', 'BFA', 'Burkina Faso', 'Africa', 'Gulf of Guinea & Sahel', 'Ouagadougou', ['French'], 12.2, -1.6],
  ['562', 'NER', 'Niger', 'Africa', 'Gulf of Guinea & Sahel', 'Niamey', ['Hausa', 'French'], 17.6, 8.1],
  ['288', 'GHA', 'Ghana', 'Africa', 'Gulf of Guinea & Sahel', 'Accra', ['English'], 7.9, -1.0],
  ['768', 'TGO', 'Togo', 'Africa', 'Gulf of Guinea & Sahel', 'Lomé', ['French'], 8.6, 0.8],
  ['204', 'BEN', 'Benin', 'Africa', 'Gulf of Guinea & Sahel', 'Porto-Novo', ['French'], 9.3, 2.3],
  ['566', 'NGA', 'Nigeria', 'Africa', 'Gulf of Guinea & Sahel', 'Abuja', ['English'], 9.1, 8.7],

  // Central Africa & Congo Basin (7)
  ['148', 'TCD', 'Chad', 'Africa', 'Central Africa & Congo Basin', "N'Djamena", ['French', 'Arabic'], 15.5, 18.7],
  ['120', 'CMR', 'Cameroon', 'Africa', 'Central Africa & Congo Basin', 'Yaoundé', ['French', 'English'], 7.4, 12.4],
  ['140', 'CAF', 'Central African Republic', 'Africa', 'Central Africa & Congo Basin', 'Bangui', ['French', 'Sango'], 6.6, 20.9],
  ['226', 'GNQ', 'Equatorial Guinea', 'Africa', 'Central Africa & Congo Basin', 'Malabo', ['Spanish', 'French'], 1.7, 10.3],
  ['266', 'GAB', 'Gabon', 'Africa', 'Central Africa & Congo Basin', 'Libreville', ['French'], -0.8, 11.6],
  ['178', 'COG', 'Republic of the Congo', 'Africa', 'Central Africa & Congo Basin', 'Brazzaville', ['French'], -0.2, 15.8],
  ['180', 'COD', 'DR Congo', 'Africa', 'Central Africa & Congo Basin', 'Kinshasa', ['French'], -4.0, 21.8],

  // East African Great Lakes (6)
  ['800', 'UGA', 'Uganda', 'Africa', 'East African Great Lakes', 'Kampala', ['English', 'Swahili'], 1.4, 32.3],
  ['404', 'KEN', 'Kenya', 'Africa', 'East African Great Lakes', 'Nairobi', ['Swahili', 'English'], -0.0, 37.9],
  ['646', 'RWA', 'Rwanda', 'Africa', 'East African Great Lakes', 'Kigali', ['Kinyarwanda', 'English', 'French'], -1.9, 29.9],
  ['108', 'BDI', 'Burundi', 'Africa', 'East African Great Lakes', 'Gitega', ['Kirundi', 'French'], -3.4, 29.9],
  ['834', 'TZA', 'Tanzania', 'Africa', 'East African Great Lakes', 'Dodoma', ['Swahili', 'English'], -6.4, 34.9],
  ['454', 'MWI', 'Malawi', 'Africa', 'East African Great Lakes', 'Lilongwe', ['English', 'Chichewa'], -13.3, 34.3],

  // Southern Africa Interior (5)
  ['024', 'AGO', 'Angola', 'Africa', 'Southern Africa Interior', 'Luanda', ['Portuguese'], -11.2, 17.9],
  ['894', 'ZMB', 'Zambia', 'Africa', 'Southern Africa Interior', 'Lusaka', ['English'], -13.1, 27.8],
  ['716', 'ZWE', 'Zimbabwe', 'Africa', 'Southern Africa Interior', 'Harare', ['English', 'Shona'], -19.0, 29.2],
  ['072', 'BWA', 'Botswana', 'Africa', 'Southern Africa Interior', 'Gaborone', ['English', 'Tswana'], -22.3, 24.7],
  ['516', 'NAM', 'Namibia', 'Africa', 'Southern Africa Interior', 'Windhoek', ['English'], -22.9, 18.5],

  // Southern Tip & Indian Ocean (5)
  ['710', 'ZAF', 'South Africa', 'Africa', 'Southern Tip & Indian Ocean', 'Pretoria', ['English', 'Zulu', 'Afrikaans'], -30.6, 22.9],
  ['426', 'LSO', 'Lesotho', 'Africa', 'Southern Tip & Indian Ocean', 'Maseru', ['Sesotho', 'English'], -29.6, 28.2],
  ['748', 'SWZ', 'Eswatini', 'Africa', 'Southern Tip & Indian Ocean', 'Mbabane', ['Swazi', 'English'], -26.5, 31.5],
  ['508', 'MOZ', 'Mozambique', 'Africa', 'Southern Tip & Indian Ocean', 'Maputo', ['Portuguese'], -18.7, 35.5],
  ['450', 'MDG', 'Madagascar', 'Africa', 'Southern Tip & Indian Ocean', 'Antananarivo', ['Malagasy', 'French'], -18.8, 46.9],

  // ===================== NORTH AMERICA =====================
  // North America & Atlantic (5)
  ['124', 'CAN', 'Canada', 'North America', 'North America & Atlantic', 'Ottawa', ['English', 'French'], 56.1, -106.3],
  ['840', 'USA', 'United States', 'North America', 'North America & Atlantic', 'Washington, D.C.', ['English'], 39.8, -98.6],
  ['484', 'MEX', 'Mexico', 'North America', 'North America & Atlantic', 'Mexico City', ['Spanish'], 23.6, -102.6],
  ['304', 'GRL', 'Greenland', 'North America', 'North America & Atlantic', 'Nuuk', ['Greenlandic'], 71.7, -42.6],
  ['044', 'BHS', 'Bahamas', 'North America', 'North America & Atlantic', 'Nassau', ['English'], 25.0, -77.4],

  // Central America (7)
  ['084', 'BLZ', 'Belize', 'North America', 'Central America', 'Belmopan', ['English'], 17.2, -88.5],
  ['320', 'GTM', 'Guatemala', 'North America', 'Central America', 'Guatemala City', ['Spanish'], 15.8, -90.2],
  ['340', 'HND', 'Honduras', 'North America', 'Central America', 'Tegucigalpa', ['Spanish'], 15.2, -86.2],
  ['222', 'SLV', 'El Salvador', 'North America', 'Central America', 'San Salvador', ['Spanish'], 13.8, -88.9],
  ['558', 'NIC', 'Nicaragua', 'North America', 'Central America', 'Managua', ['Spanish'], 12.9, -85.2],
  ['188', 'CRI', 'Costa Rica', 'North America', 'Central America', 'San José', ['Spanish'], 9.7, -83.8],
  ['591', 'PAN', 'Panama', 'North America', 'Central America', 'Panama City', ['Spanish'], 8.5, -80.8],

  // Caribbean Islands (6)
  ['192', 'CUB', 'Cuba', 'North America', 'Caribbean Islands', 'Havana', ['Spanish'], 21.5, -77.8],
  ['388', 'JAM', 'Jamaica', 'North America', 'Caribbean Islands', 'Kingston', ['English'], 18.1, -77.3],
  ['332', 'HTI', 'Haiti', 'North America', 'Caribbean Islands', 'Port-au-Prince', ['French', 'Haitian Creole'], 19.0, -72.3],
  ['214', 'DOM', 'Dominican Republic', 'North America', 'Caribbean Islands', 'Santo Domingo', ['Spanish'], 18.7, -70.2],
  ['630', 'PRI', 'Puerto Rico', 'North America', 'Caribbean Islands', 'San Juan', ['Spanish', 'English'], 18.2, -66.6],
  ['780', 'TTO', 'Trinidad and Tobago', 'North America', 'Caribbean Islands', 'Port of Spain', ['English'], 10.7, -61.2],

  // ===================== SOUTH AMERICA =====================
  // Andean & Northern Rim (6)
  ['170', 'COL', 'Colombia', 'South America', 'Andean & Northern Rim', 'Bogotá', ['Spanish'], 4.6, -74.3],
  ['862', 'VEN', 'Venezuela', 'South America', 'Andean & Northern Rim', 'Caracas', ['Spanish'], 6.4, -66.6],
  ['328', 'GUY', 'Guyana', 'South America', 'Andean & Northern Rim', 'Georgetown', ['English'], 4.9, -58.9],
  ['740', 'SUR', 'Suriname', 'South America', 'Andean & Northern Rim', 'Paramaribo', ['Dutch'], 3.9, -56.0],
  ['218', 'ECU', 'Ecuador', 'South America', 'Andean & Northern Rim', 'Quito', ['Spanish'], -1.8, -78.2],
  ['604', 'PER', 'Peru', 'South America', 'Andean & Northern Rim', 'Lima', ['Spanish'], -9.2, -75.0],

  // Southern Cone & Brazil (6)
  ['076', 'BRA', 'Brazil', 'South America', 'Southern Cone & Brazil', 'Brasília', ['Portuguese'], -14.2, -51.9],
  ['068', 'BOL', 'Bolivia', 'South America', 'Southern Cone & Brazil', 'Sucre', ['Spanish', 'Quechua'], -16.3, -63.6],
  ['600', 'PRY', 'Paraguay', 'South America', 'Southern Cone & Brazil', 'Asunción', ['Spanish', 'Guarani'], -23.4, -58.4],
  ['858', 'URY', 'Uruguay', 'South America', 'Southern Cone & Brazil', 'Montevideo', ['Spanish'], -32.5, -55.8],
  ['032', 'ARG', 'Argentina', 'South America', 'Southern Cone & Brazil', 'Buenos Aires', ['Spanish'], -38.4, -63.6],
  ['152', 'CHL', 'Chile', 'South America', 'Southern Cone & Brazil', 'Santiago', ['Spanish'], -35.7, -71.5],

  // ===================== OCEANIA =====================
  // Australasia & Melanesia (7)
  ['036', 'AUS', 'Australia', 'Oceania', 'Australasia & Melanesia', 'Canberra', ['English'], -25.3, 133.8],
  ['554', 'NZL', 'New Zealand', 'Oceania', 'Australasia & Melanesia', 'Wellington', ['English', 'Māori'], -40.9, 174.9],
  ['598', 'PNG', 'Papua New Guinea', 'Oceania', 'Australasia & Melanesia', 'Port Moresby', ['English', 'Tok Pisin'], -6.3, 143.9],
  ['090', 'SLB', 'Solomon Islands', 'Oceania', 'Australasia & Melanesia', 'Honiara', ['English'], -9.6, 160.2],
  ['548', 'VUT', 'Vanuatu', 'Oceania', 'Australasia & Melanesia', 'Port Vila', ['Bislama', 'English', 'French'], -15.4, 166.9],
  ['242', 'FJI', 'Fiji', 'Oceania', 'Australasia & Melanesia', 'Suva', ['English', 'Fijian'], -17.7, 178.1],
  ['540', 'NCL', 'New Caledonia', 'Oceania', 'Australasia & Melanesia', 'Nouméa', ['French'], -21.1, 165.6],
];

// Validate everything
const clusterCounts = new Map();
const seenIds = new Set();
const numericToIso = {};
const countries = [];

for (const [numId, id, name, continent, cluster, capital, languages, lat, lng] of RAW) {
  if (!validNumericIds.has(numId)) {
    throw new Error(`Invalid world-atlas numeric ID ${numId} for ${name}`);
  }
  if (seenIds.has(id)) {
    throw new Error(`Duplicate ISO A3 ID: ${id}`);
  }
  seenIds.add(id);
  numericToIso[numId] = id;

  const key = `${continent} :: ${cluster}`;
  clusterCounts.set(key, (clusterCounts.get(key) ?? 0) + 1);

  countries.push({
    id,
    name,
    continent,
    cluster,
    capital,
    languages,
    lat,
    lng,
    mnemonic: '',
  });
}

for (const [key, count] of clusterCounts.entries()) {
  if (count < 5 || count > 7) {
    throw new Error(`Cluster "${key}" has ${count} countries (must be 5-7)`);
  }
}

const jsonStr = JSON.stringify(countries, null, 2) + '\n';
fs.mkdirSync(path.resolve('src/data'), { recursive: true });
fs.mkdirSync(path.resolve('public'), { recursive: true });
fs.writeFileSync(path.resolve('src/data/countries.json'), jsonStr, 'utf8');
fs.writeFileSync(path.resolve('public/countries_data.json'), jsonStr, 'utf8');

const isoMapTs = `// Auto-generated mapping from world-atlas ISO 3166-1 numeric IDs to ISO 3166-1 alpha-3 codes
export const NUMERIC_TO_ISO_A3: Record<string, string> = ${JSON.stringify(numericToIso, null, 2)};
`;
fs.writeFileSync(path.resolve('src/data/isoMap.ts'), isoMapTs, 'utf8');

console.log(`Generated ${countries.length} countries across ${clusterCounts.size} clusters (all 5-7 countries).`);

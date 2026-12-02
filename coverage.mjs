import { readFileSync } from 'node:fs';
import { emirateMap } from './emirate-map.mjs';
const communityGroups = JSON.parse(readFileSync(new URL('./dubai-community-names.json', import.meta.url), 'utf8'));
const esc = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const dubaiAreas = [
  'Dubai Marina','Downtown Dubai','Deira','Bur Dubai','Business Bay','Palm Jumeirah',
  'Jumeirah Lakes Towers (JLT)','Al Barsha','Al Quoz','Jebel Ali','Discovery Gardens',
  'Al Furjan','Production City (IMPZ)','Motor City','Arjan','Mudon','Arabian Ranches',
  'Dubai Hills Estate','Emirates Hills',"Za'abeel",'Nad Al Sheba','The Villa',
  'Dubai Silicon Oasis (DSO)','City of Arabia','Remraam','Al Wasl','Dubai Internet City',
  'The Greens','Jumeirah Heights','Al Warqa','Mirdif','Al Qusais','Muhaisnah'
];
const pickupGuides = [
  ['car-recovery-dubai-marina-jlt-jbr-palm', 'Dubai Marina, JLT, JBR and Palm Jumeirah'],
  ['car-recovery-downtown-business-bay-difc', 'Downtown Dubai, Business Bay and DIFC'],
  ['car-recovery-deira-bur-dubai-karama', 'Deira, Bur Dubai, Karama and Oud Metha'],
  ['car-recovery-al-barsha-al-quoz-jumeirah', 'Al Barsha, Al Quoz, Jumeirah and Dubai Hills'],
  ['car-recovery-jebel-ali-dubai-south-dip', 'Jebel Ali, Dubai South and DIP'],
  ['car-recovery-jvc-jvt-furjan-greens', 'JVC, JVT, Al Furjan and The Greens'],
  ['car-recovery-mirdif-qusais-nahda-rashidiya', 'Mirdif, Al Qusais, Al Nahda and Al Rashidiya'],
  ['car-recovery-silicon-oasis-dubailand-ranches', 'Dubai Silicon Oasis, Dubailand and Arabian Ranches']
];
export function coverageSections(business) {
  return `<section class="section wrap coverage-section" id="dubai-service-areas" aria-labelledby="dubai-coverage-title"><h2 id="dubai-coverage-title">Car recovery across Dubai city, desert and outer areas</h2><p>Dubai Car Recovery Near Me provides car towing and recovery across Dubai city, desert and rural communities, outer industrial areas and locations inside Dubai near its boundaries. Send your exact map pin, vehicle condition and access details so we can confirm suitable equipment and the collection plan.</p><p>Our stated Dubai response target is 15 minutes. Confirm the current arrival estimate for your exact pickup. Traffic, parking access and equipment availability can affect arrival.</p><p>Desert and outer-area coverage includes Al Qudra, Al Marmoom, Saih Al Salam, Saih Al Dahal, Lehbab, Al Awir, Al Wohoosh, Nazwah, Margham, Al Lisaili, Al Faqa, Al Yufrah, Madinat Hind, Al Rowaiyah, Saih Shuaib and Hessyan. Send a precise map pin for unmarked tracks, remote plots and boundary-area pickups. Access permissions, terrain and suitable equipment are confirmed before attendance.</p>${emirateMap()}<h3>Popular Dubai pickup areas</h3><ul class="coverage-areas">${dubaiAreas.map(area=>`<li>${esc(area)}</li>`).join('')}</ul><h3>Plan access for your part of Dubai</h3><p>Choose a local pickup guide for information about tower entrances, parking access, workshop collections and the location details to share before dispatch.</p><ul class="coverage-pickup-guides">${pickupGuides.map(([slug,label])=>`<li><a href="/blogs/${slug}/">${esc(label)} pickup guide</a></li>`).join('')}</ul><details class="coverage-directory"><summary>View all 223 communities in the reference directory</summary><p>Community names and numbers follow the Dubai Municipality community-layer reference copy retrieved on 25 August 2026. The full guide contains source and licence details. New development names and individual roads may differ from administrative names.</p><div class="coverage-directory-grid">${communityGroups.map(g=>`<div><h3>${esc(g.heading)}</h3><ul>${g.items.map(item=>`<li>${esc(item)}</li>`).join('')}</ul></div>`).join('')}</div></details><p>For tower and mall parking, share the entrance, level and height limit. For a villa, include the gate and available loading space. Our <a href="/blogs/dubai-car-recovery-location-service-guide/">Dubai recovery guide</a> explains what to send for different pickup locations. For the wider list, see our <a href="/blogs/whole-dubai-car-recovery-community-directory/">223-community Dubai towing and recovery directory</a>.</p><p><a href="/book/">Arrange a Dubai pickup</a> · <a href="tel:${esc(business.phone)}">Call ${esc(business.phone)}</a></p></section>`;
}
export function coveragePage(business) {
  return `<section class="section wrap narrow"><h1>Car recovery coverage across Dubai</h1><p>Our Dubai towing and recovery services cover the communities listed below, across Dubai's urban areas, rural communities and desert zones inside the emirate boundary. We only work within Dubai.</p></section>${coverageSections(business)}`;
}

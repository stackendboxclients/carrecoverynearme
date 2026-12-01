// Original service guidance. Dates change only with a substantive editorial update.
export const serviceSearchContent = {
  'car-towing': {
    updatedAt: '2026-12-02',
    title: 'Car Towing Dubai & Flatbed Pickup',
    description: 'Car towing in Dubai for breakdowns and planned vehicle moves. Call or WhatsApp +971 50 414 1048 to confirm a tow truck, pickup ETA and quote.',
    heading: 'Arrange the right tow truck for your Dubai pickup',
    paragraphs: [
      'Car towing in Dubai starts with the vehicle location, its condition and the destination. A roadside breakdown, a workshop transfer and a car inside residential parking can need different loading arrangements. Send the vehicle map pin, make and model, and whether it can roll, steer and select neutral so the team can assess a suitable tow truck.',
      'For a low-clearance car, automatic transmission, all-wheel drive or an electric vehicle, mention the vehicle-specific transport requirements before dispatch. Ask whether flatbed car towing is suitable for the job and confirm any manufacturer instructions. For a tower or basement, give the entrance, parking level and height restriction rather than only the surrounding district name.'
    ],
    faq: [
      ['How do I request car towing near me in Dubai?', 'Call or WhatsApp the recovery team with the car location, condition and drop-off address. Include road direction or the building entrance, and ask the team to confirm current availability, a suitable truck, the arrival estimate and the quote.'],
      ['Should I request a flatbed or another tow truck?', 'The choice depends on the vehicle, its drivetrain, ground clearance, mobility and pickup access. Explain those details and any manufacturer instructions before agreeing to transport. A flatbed carries the vehicle on its platform, but loading access must still be checked.'],
      ['Can the car be delivered from Dubai to another UAE emirate?', 'Transport from a Dubai pickup to another UAE emirate can be arranged with an agreed receiving address. Confirm the complete route quote, the receiving contact and unloading access before dispatch. The pickup ETA and delivery time are separate estimates.']
    ],
    guides: [['/blogs/dubai-breakdown-recovery-checklist/','Breakdown pickup checklist'],['/car-recovery-price-dubai/','Towing quote information']]
  },
  'roadside-assistance': {
    updatedAt: '2026-12-02',
    title: 'Roadside Assistance Dubai',
    description: 'Roadside assistance in Dubai when your car cannot continue. Share your location and symptoms to confirm suitable help, recovery availability and a quote.',
    heading: 'Roadside help shaped around the actual breakdown',
    paragraphs: [
      'When searching for roadside assistance in Dubai, explain what the car is doing before choosing a particular solution. Tell the team whether it stopped while driving, will not start, shows a warning message or cannot move safely. These observations help distinguish an enquiry for roadside help from a vehicle that needs car breakdown recovery to a workshop.',
      'Share the vehicle map pin and a reachable contact, together with the road direction, nearest exit or parking entrance. Keep yourself somewhere safe while discussing the next step. If there is immediate danger, follow the relevant authorities first. The team confirms what support is available for your location and whether a suitable recovery vehicle is needed.'
    ],
    faq: [
      ['Does roadside assistance always mean the car can be repaired where it stopped?', 'No. The team first needs the symptoms, vehicle details and access information. If roadside help is unsuitable or the car cannot continue safely, discuss recovery to your chosen workshop. Availability and the proposed scope must be confirmed for the particular enquiry.'],
      ['What should I send when requesting emergency roadside assistance?', 'Provide the vehicle location, make and model, a short description of what happened and a contact number. Mention warning messages, mobility restrictions and any basement or controlled-site access. Agree on the next step, arrival estimate and quote before dispatch.'],
      ['Can I arrange assistance from a car park or residential community?', 'Share the gate or service entrance and any access contact. For underground parking, include the parking level, ramp information and height limit so the team can assess basement recovery requirements. Reaching the district does not establish that a standard truck can enter the parking area.']
    ],
    guides: [['/blogs/dubai-breakdown-recovery-checklist/','What to prepare after a breakdown'],['/services/emergency-recovery/','Car breakdown recovery in Dubai']]
  },
  'motorcycle-towing': {
    updatedAt: '2026-12-02',
    title: 'Motorcycle Transport & Towing Dubai',
    description: 'Motorcycle transport in Dubai for planned moves and breakdown collection. Share bike condition, pickup access and destination to confirm equipment and a quote.',
    heading: 'Prepare a clear motorbike collection request',
    paragraphs: [
      'Motorcycle transport in Dubai needs a plan for the bike rather than simply treating it as a smaller car. Share the make and model, whether it rolls and steers, and any damaged or modified parts that affect loading. Tell the team whether the request is a planned workshop transfer or collection after a breakdown, then confirm suitable equipment before booking.',
      'Explain the approach to the motorcycle, including a parking level, narrow gate, steep ramp or restricted service entrance. Mention accessories and any manufacturer guidance that affects restraint or loading. Agree on the receiving contact and unloading space at the destination, with attention to stable loading, appropriate contact points and a clear handover.'
    ],
    faq: [
      ['What information is needed for motorcycle towing in Dubai?', 'Send the pickup pin, make and model, observed fault and destination. Explain whether the bike rolls and steers, whether it is stable, and any access restrictions. The team uses these details to assess loading and confirm available transport, timing and a quote.'],
      ['Can a non-running or damaged motorbike be collected?', 'Describe its condition, damage and movement restrictions before requesting dispatch. The recovery team must assess whether suitable equipment and access are available. Do not assume that equipment intended for a freely rolling bike will suit a motorcycle with locked or damaged wheels.'],
      ['Can I book a motorcycle transfer from Dubai to another emirate?', 'Discuss the Dubai collection point and the complete UAE destination with the team. Confirm the transport arrangement, receiving contact, loading and unloading access, and the full journey quote. Ask for separate pickup and delivery estimates.']
    ],
    guides: [['/book/?service=motorcycle-towing','Prepare a motorcycle pickup request'],['/blogs/dubai-to-other-emirates-car-transport/','Planning transport from Dubai to another emirate']]
  }
};

export function pageLastModified(path, articles) {
  const service = serviceSearchContent[path.split('/')[2]];
  if (path.startsWith('/services/') && service) return service.updatedAt;
  const article = articles.find(a => path === `/blogs/${a.slug}/`);
  if (article) return article.updatedAt || '2026-11-30';
  if (path === '/blogs/') return articles.map(a => a.updatedAt || '2026-11-30').sort().at(-1);
  if (path === '/' || path === '/areas/') return '2026-12-01';
  return null;
}

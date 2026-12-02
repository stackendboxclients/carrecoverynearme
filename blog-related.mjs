// Curated next reading for the current Dubai recovery guides.
const relatedGuideSlugs = {
  'car-recovery-dubai-after-water-exposure': [
    'non-rolling-car-recovery-dubai',
    'electric-hybrid-car-transport-dubai',
    'dubai-car-recovery-insurance-garage'
  ],
  'accident-car-recovery-dubai-handover': [
    'dubai-car-recovery-insurance-garage',
    'non-rolling-car-recovery-dubai',
    'protect-car-during-towing-dubai'
  ],
  'automatic-awd-car-towing-dubai': [
    'flatbed-luxury-vehicle-transport-dubai',
    'electric-hybrid-car-transport-dubai',
    'non-rolling-car-recovery-dubai'
  ],
  'basement-car-recovery-dubai-access-guide': [
    'non-rolling-car-recovery-dubai',
    'dubai-mall-car-park-recovery',
    'car-recovery-dubai-without-owner-present'
  ],
  'car-recovery-al-barsha-al-quoz-jumeirah': [
    'scheduled-garage-car-transport-dubai',
    'basement-car-recovery-dubai-access-guide',
    'flatbed-luxury-vehicle-transport-dubai'
  ],
  'car-recovery-deira-bur-dubai-karama': [
    'motorcycle-offroad-recovery-dubai',
    'dubai-breakdown-recovery-checklist',
    'car-recovery-dubai-without-owner-present'
  ],
  'car-recovery-downtown-business-bay-difc': [
    'basement-car-recovery-dubai-access-guide',
    'enclosed-box-car-transport-dubai',
    'car-recovery-dubai-arrival-time-guide'
  ],
  'car-recovery-dubai-arrival-time-guide': [
    'car-recovery-dubai-highway-location',
    'night-time-car-recovery-dubai',
    'scheduled-garage-car-transport-dubai'
  ],
  'car-recovery-dubai-highway-location': [
    'dubai-breakdown-recovery-checklist',
    'car-recovery-dubai-arrival-time-guide',
    'accident-car-recovery-dubai-handover'
  ],
  'car-recovery-dubai-marina-jlt-jbr-palm': [
    'basement-car-recovery-dubai-access-guide',
    'flatbed-luxury-vehicle-transport-dubai',
    'car-recovery-dubai-without-owner-present'
  ],
  'car-recovery-dubai-price-quote-guide': [
    'non-rolling-car-recovery-dubai',
    'enclosed-box-car-transport-dubai',
    'dubai-to-other-emirates-car-transport'
  ],
  'car-recovery-dubai-without-owner-present': [
    'protect-car-during-towing-dubai',
    'scheduled-garage-car-transport-dubai',
    'dubai-workshop-recovery-dispatch-checklist'
  ],
  'car-recovery-jebel-ali-dubai-south-dip': [
    'dubai-workshop-recovery-dispatch-checklist',
    'scheduled-garage-car-transport-dubai',
    'car-recovery-dubai-price-quote-guide'
  ],
  'car-recovery-jvc-jvt-furjan-greens': [
    'basement-car-recovery-dubai-access-guide',
    'long-parked-car-transport-dubai',
    'flatbed-luxury-vehicle-transport-dubai'
  ],
  'car-recovery-mirdif-qusais-nahda-rashidiya': [
    'roadside-assistance-dubai-assessment',
    'family-car-suv-recovery-dubai',
    'basement-car-recovery-dubai-access-guide'
  ],
  'car-recovery-silicon-oasis-dubailand-ranches': [
    'family-car-suv-recovery-dubai',
    'car-recovery-dubai-arrival-time-guide',
    'scheduled-garage-car-transport-dubai'
  ],
  'choosing-car-recovery-service-dubai': [
    'roadside-assistance-dubai-assessment',
    'flatbed-luxury-vehicle-transport-dubai',
    'car-recovery-dubai-price-quote-guide'
  ],
  'desert-sand-recovery-dubai-planning': [
    'whole-dubai-car-recovery-community-directory',
    'family-car-suv-recovery-dubai',
    'car-recovery-dubai-price-quote-guide'
  ],
  'dubai-breakdown-recovery-checklist': [
    'roadside-assistance-dubai-assessment',
    'non-rolling-car-recovery-dubai',
    'car-recovery-dubai-highway-location'
  ],
  'dubai-car-recovery-insurance-garage': [
    'accident-car-recovery-dubai-handover',
    'scheduled-garage-car-transport-dubai',
    'protect-car-during-towing-dubai'
  ],
  'dubai-car-recovery-location-service-guide': [
    'whole-dubai-car-recovery-community-directory',
    'car-recovery-dubai-highway-location',
    'basement-car-recovery-dubai-access-guide'
  ],
  'dubai-mall-car-park-recovery': [
    'basement-car-recovery-dubai-access-guide',
    'non-rolling-car-recovery-dubai',
    'car-recovery-dubai-without-owner-present'
  ],
  'dubai-to-other-emirates-car-transport': [
    'car-recovery-dubai-price-quote-guide',
    'enclosed-box-car-transport-dubai',
    'protect-car-during-towing-dubai'
  ],
  'dubai-workshop-recovery-dispatch-checklist': [
    'scheduled-garage-car-transport-dubai',
    'car-recovery-dubai-without-owner-present',
    'protect-car-during-towing-dubai'
  ],
  'electric-hybrid-car-transport-dubai': [
    'automatic-awd-car-towing-dubai',
    'non-rolling-car-recovery-dubai',
    'electric-car-out-of-range-dubai-towing'
  ],
  'electric-car-out-of-range-dubai-towing': [
    'electric-hybrid-car-transport-dubai',
    'automatic-awd-car-towing-dubai',
    'car-recovery-dubai-arrival-time-guide'
  ],
  'enclosed-box-car-transport-dubai': [
    'flatbed-luxury-vehicle-transport-dubai',
    'protect-car-during-towing-dubai',
    'pre-owned-car-collection-dubai-towing'
  ],
  'family-car-suv-recovery-dubai': [
    'automatic-awd-car-towing-dubai',
    'dubai-breakdown-recovery-checklist',
    'scheduled-garage-car-transport-dubai'
  ],
  'flatbed-luxury-vehicle-transport-dubai': [
    'enclosed-box-car-transport-dubai',
    'automatic-awd-car-towing-dubai',
    'protect-car-during-towing-dubai'
  ],
  'long-parked-car-transport-dubai': [
    'non-rolling-car-recovery-dubai',
    'car-recovery-dubai-without-owner-present',
    'scheduled-garage-car-transport-dubai'
  ],
  'motorcycle-offroad-recovery-dubai': [
    'scheduled-garage-car-transport-dubai',
    'car-recovery-dubai-without-owner-present',
    'protect-car-during-towing-dubai'
  ],
  'night-time-car-recovery-dubai': [
    'car-recovery-dubai-arrival-time-guide',
    'car-recovery-dubai-highway-location',
    'car-recovery-dubai-without-owner-present'
  ],
  'non-rolling-car-recovery-dubai': [
    'basement-car-recovery-dubai-access-guide',
    'automatic-awd-car-towing-dubai',
    'electric-hybrid-car-transport-dubai'
  ],
  'overheating-car-recovery-dubai': [
    'dubai-breakdown-recovery-checklist',
    'roadside-assistance-dubai-assessment',
    'scheduled-garage-car-transport-dubai'
  ],
  'pre-owned-car-collection-dubai-towing': [
    'protect-car-during-towing-dubai',
    'car-recovery-dubai-without-owner-present',
    'enclosed-box-car-transport-dubai'
  ],
  'protect-car-during-towing-dubai': [
    'flatbed-luxury-vehicle-transport-dubai',
    'car-recovery-dubai-without-owner-present',
    'scheduled-garage-car-transport-dubai'
  ],
  'roadside-assistance-dubai-assessment': [
    'dubai-breakdown-recovery-checklist',
    'overheating-car-recovery-dubai',
    'non-rolling-car-recovery-dubai'
  ],
  'scheduled-garage-car-transport-dubai': [
    'dubai-workshop-recovery-dispatch-checklist',
    'car-recovery-dubai-without-owner-present',
    'protect-car-during-towing-dubai'
  ],
  'whole-dubai-car-recovery-community-directory': [
    'dubai-car-recovery-location-service-guide',
    'desert-sand-recovery-dubai-planning',
    'car-recovery-dubai-highway-location'
  ]
};
const retiredGuideSlugs = new Set(['hotel-visitor-car-recovery-dubai']);

export function relatedGuidesFor(slug, articles) {
  const bySlug = new Map(articles.map(article => [article.slug, article]));
  const curated = Object.hasOwn(relatedGuideSlugs, slug) ? relatedGuideSlugs[slug] : undefined;
  if (curated) {
    if (curated.length !== 3 || new Set(curated).size !== 3) {
      throw new Error(`Expected three distinct related guides for ${slug}`);
    }
    return curated.map(target => {
      if (target === slug || retiredGuideSlugs.has(target) || !bySlug.has(target)) {
        throw new Error(`Invalid related guide ${target} for ${slug}`);
      }
      return bySlug.get(target);
    });
  }

  // Future guides get a stable fallback based on subject overlap and category.
  const current = bySlug.get(slug);
  const services = new Set(current?.services || []);
  return [...bySlug.values()]
    .filter(article => article.slug !== slug && !retiredGuideSlugs.has(article.slug))
    .map(article => {
      const candidateServices = new Set(article.services || []);
      const shared = [...services].filter(service => candidateServices.has(service)).length;
      const union = services.size + candidateServices.size - shared;
      const overlap = union ? shared / union : 0;
      const sameCategory = current?.category && current.category === article.category;
      return { article, score: overlap * 100 + (sameCategory ? 20 : 0) };
    })
    .sort((a, b) => b.score - a.score || (a.article.slug < b.article.slug ? -1 : a.article.slug > b.article.slug ? 1 : 0))
    .slice(0, 3)
    .map(({ article }) => article);
}

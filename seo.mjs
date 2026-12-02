import { coverageSections, coveragePage } from './coverage.mjs';
import { serviceSearchContent, pageLastModified } from './service-search-content.mjs';
import { serviceEnquiries } from './service-enquiries.mjs';
// Search metadata and original editorial content. Business facts come from business.json.
export const escapeHtml = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const section = (title, paragraphs) => `<h2>${escapeHtml(title)}</h2>${paragraphs.map(p => `<p>${p}</p>`).join('')}`;
function serviceEnquiry(service, business) {
  const [slug, title] = service;
  const enquiry = serviceEnquiries[slug];
  if (!enquiry) throw new Error(`Missing service enquiry guidance: ${slug}`);
  const message = [
    `Hello, I need ${title.toLowerCase()} for a vehicle pickup in Dubai.`,
    'Pickup location:',
    'Vehicle make and model:',
    'Vehicle condition and access:',
    'Destination:',
    'Please confirm availability, suitable equipment, the pickup estimate and quote.'
  ].join('\n');
  const whatsappUrl = `https://wa.me/${business.whatsapp}?text=${encodeURIComponent(message)}`;
  return `<aside class="service-enquiry" aria-labelledby="service-enquiry-title"><h2 id="service-enquiry-title">Discuss your Dubai pickup</h2><p>${escapeHtml(enquiry.prompt)}</p><div class="service-enquiry-actions"><a class="button outline" href="tel:${escapeHtml(business.phone)}">Call ${escapeHtml(business.phone)}</a><a class="button outline" href="${escapeHtml(whatsappUrl)}">WhatsApp +${escapeHtml(business.whatsapp)}</a></div><p><a href="/book/?service=${escapeHtml(slug)}">${escapeHtml(enquiry.label)}</a></p><p class="service-enquiry-note">An enquiry starts a conversation. Confirm the equipment, pickup estimate, destination and quote with the team before collection is arranged.</p></aside>`;
}

const serviceChoice = `<section class="service-choice" aria-labelledby="service-choice-title"><h2 id="service-choice-title">Which recovery service fits your Dubai pickup?</h2><p>Start with the vehicle's situation, then explain any access or transport requirement. A broken-down sports car in a basement may need several of the options below. You can describe the situation without choosing the equipment yourself.</p><ul><li><strong>The car needs moving:</strong> discuss <a href="/services/car-towing/">car towing</a> for a planned move, <a href="/services/emergency-recovery/">breakdown recovery</a> when the journey cannot continue, or <a href="/services/emergency-car-recovery-towing/">urgent recovery and towing</a> when you need a current dispatch assessment.</li><li><strong>The condition needs explaining:</strong> describe the symptoms for <a href="/services/roadside-assistance/">roadside assistance</a>, or discuss <a href="/services/accident-recovery/">accident recovery</a> after the required vehicle release.</li><li><strong>Access or vehicle type changes the job:</strong> share underground restrictions for <a href="/services/basement-car-recovery/">basement recovery</a>, the vehicle pin and terrain for <a href="/services/desert-recovery/">desert recovery</a>, or bike details for <a href="/services/motorcycle-towing/">motorcycle transport</a>.</li><li><strong>The transport setup matters:</strong> discuss <a href="/services/flatbed-towing/">flatbed transport</a>, <a href="/services/luxury-car-transport/">luxury and sports car recovery</a>, or your loading and enclosure requirements for <a href="/services/full-down-box-recovery/">full down and box recovery</a>. Confirm the actual setup for your vehicle before dispatch.</li></ul></section>`;
export function enrichPages(pages, business, services) {
  for (const page of pages) {
    const [path] = page;
    if (path === '/') {
      page[1] = 'Car Recovery Dubai | 24/7 Towing & Roadside Assistance';
      page[2] = 'Need car recovery in Dubai? Call or WhatsApp +971 50 414 1048 for towing, flatbed transport and roadside assistance. Confirm your pickup ETA and quote.';
      page[3] = page[3].replace('<!-- recovery-map -->', `<!-- recovery-map --><section class="section wrap narrow recovery-nearby"><h2>Car recovery near you in Dubai</h2><p>Share your pickup location, vehicle condition and destination by phone or WhatsApp. The team checks access and available recovery equipment, then confirms the arrival estimate and quote. For a basement pickup, include the parking level and height limit.</p><p><a href="/services/">Compare recovery services</a> · <a href="/car-recovery-price-dubai/">Understand recovery pricing</a> · <a href="/areas/">Dubai pickup information</a> · <a href="/blogs/dubai-breakdown-recovery-checklist/">Prepare for a breakdown pickup</a></p></section>`);
    }
    if (path.startsWith('/services/') && path !== '/services/') {
      const slug = path.split('/')[2];
      const service = services.find(s => s[0] === slug);
      page[1] = service[1] + ' in Dubai';
      page[2] = `${service[1]} in Dubai. ${service[2]} Share pickup access and vehicle details to confirm equipment, timing and a quote.`;
      page[3] = page[3].replace(`<h1>${service[1]}</h1>`, `<h1>${service[1]} in Dubai</h1>`);
      page[3] = page[3].replace(`<p>${service[2]}</p>`, `<p>${service[2]}</p>${serviceEnquiry(service, business)}`);
      page[3] = page[3].replace('<h2>Respectful support, clear communication</h2>', `<h2>Plan your ${escapeHtml(service[1].toLowerCase())} pickup</h2>`);
      page[3] = page[3].replace('</section>', `${section('What affects the recovery quote?', ['Pickup and drop-off distance, vehicle condition and loading access affect the job. Mention locked wheels, restricted height or off-road access before requesting a price. <a href="/car-recovery-price-dubai/">See the recovery quote checklist</a> and confirm the scope directly with the team.'])}</section>`);
      const searchContent = serviceSearchContent[slug];
      if (searchContent) {
        page[1] = searchContent.title;
        page[2] = searchContent.description;
        const guidance = `<section class="service-search-details"><h2>${escapeHtml(searchContent.heading)}</h2>${searchContent.paragraphs.map(p => `<p>${escapeHtml(p)}</p>`).join('')}<h2>Questions before booking</h2>${searchContent.faq.map(([q,a]) => `<h3>${escapeHtml(q)}</h3><p>${escapeHtml(a)}</p>`).join('')}<p>${searchContent.guides.map(([href,label]) => `<a href="${escapeHtml(href)}">${escapeHtml(label)}</a>`).join(' · ')}</p></section>`;
        page[3] = page[3].replace('</section>', guidance + '</section>');
      }
    }
    if (path === '/') page[3] += coverageSections(business);
    if (path === '/services/') page[3] = page[3].replace('<div class="service-grid">', serviceChoice + '<div class="service-grid">');
    if (path === '/services/') page[3] = page[3].replace('</section>', `${section('Dubai-only coverage', ['Every service on this page is for vehicle pickups inside the Dubai emirate, across its urban areas, rural communities and desert zones. We do not work outside Dubai. See the <a href="/areas/">Dubai coverage and pickup access</a> page for the communities we cover.'])}</section>`);
    if (path === '/about/') {
      page[1] = 'About Dubai Car Recovery Near Me';
      page[2] = 'Dubai vehicle recovery enquiries for towing, specialist transport and difficult-access pickups. Find the service area, contact details and collection process.';
      page[3] = `<section class="section wrap narrow"><h1>About Dubai Car Recovery Near Me</h1><p>Dubai Car Recovery Near Me provides information and contact options for car towing, breakdown recovery and specialist vehicle transport with pickup in Dubai. Tell the team where the vehicle is, what happened and where it needs to go so the collection requirements can be assessed.</p>${section('Plan the vehicle, access and receiving arrangements', ['The <a href="/services/">service guide</a> covers flatbed transport, luxury and sports cars, motorcycles, accident recovery, basement access and desert recovery, alongside general towing and roadside enquiries. A request can involve more than one requirement. Confirm suitable equipment and current availability for the actual vehicle and pickup point.', 'Pickup and delivery both stay inside the Dubai emirate, across its urban, rural and desert areas. Share receiving permission, the destination contact and unloading access before confirming the journey.'])}${section('How a collection is confirmed', ['Call or send a WhatsApp enquiry with the location, vehicle condition and destination. The form prepares a message for you to review and send. Confirm the equipment, pickup estimate, receiving arrangement and quote with the team before treating collection as arranged. A stated arrival target is separate from the estimate confirmed for your job.'])}${section('What to have ready before you call', ['Your exact Dubai location (a shared map pin works best), the car make and model, whether the wheels turn and the steering works, and where the car needs to go inside Dubai. For a basement or underground car park, add the parking level and the height limit. For sand or off-road, describe the surface and the nearest paved road.', 'Having these details ready lets the team confirm the right equipment, the pickup estimate and the quote in one conversation.'])}${section('Stay safe while you wait', ['If the car has stopped on a road, switch on the hazard lights and move everyone to a safe place away from traffic if you can do so safely. In an emergency or if anyone is hurt, call 999. Recovery is for vehicle transport; it does not replace emergency services.'])}<h2>Contact and service area</h2><dl class="business-facts"><dt>Website name</dt><dd>${escapeHtml(business.name)}</dd><dt>Pickup area</dt><dd>Dubai, United Arab Emirates</dd><dt>Call</dt><dd><a href="tel:${escapeHtml(business.phone)}">${escapeHtml(business.phone)}</a></dd><dt>WhatsApp</dt><dd><a href="https://wa.me/${escapeHtml(business.whatsapp)}">+${escapeHtml(business.whatsapp)}</a></dd><dt>Email</dt><dd><a href="mailto:${escapeHtml(business.email)}">${escapeHtml(business.email)}</a></dd></dl><p><a href="/areas/">Dubai pickup access and coverage</a> · <a href="/car-recovery-price-dubai/">What to confirm in a recovery quote</a> · <a href="/contact/">Contact the recovery team</a></p></section>`;
    }
    if (path === '/contact/') {
      page[1] = 'Contact Car Recovery in Dubai';
      page[2] = 'Call or WhatsApp +971 50 414 1048 for Dubai vehicle recovery enquiries. Share your location, vehicle condition and drop-off to confirm a quote.';
      page[3] = page[3].replace('</section>', `<h2>Send the details that help us plan your pickup</h2><p>Call <a href="tel:${business.phone}">${business.phone}</a> or email <a href="mailto:${business.email}">${business.email}</a>. We arrange vehicle pickups within Dubai. Share a Dubai map pin, car make and model, whether it can roll and steer, and where you want it delivered.</p><p>For a basement, include the height limit and parking level. For an off-road request, describe the terrain. Ask the team to confirm availability, an arrival estimate and a quote before booking.</p><p><a href="/book/">Prepare your WhatsApp enquiry</a> · <a href="/services/">Browse recovery services</a></p></section>`);
      page[3] = page[3].replace('</section>', `${section('Does sending an enquiry confirm a collection?', ['The form prepares a WhatsApp message for you to review and send. Ask the recovery team to confirm suitable equipment, the pickup estimate, agreed destination and quote before you treat collection as arranged. If the pickup or receiving instructions change, update the team directly.'])}</section>`);
    }
  }
  pages.push(['/car-recovery-price-dubai/', 'Car Recovery Dubai Price: Request a Towing Quote', 'Find out what affects car recovery prices in Dubai. Share distance, vehicle condition and loading access to request a quote before confirming pickup.', `<section class="section wrap narrow"><h1>Car recovery prices in Dubai</h1><p>The quote depends on the journey and the equipment needed to recover your vehicle. Ask for a price for your actual pickup and destination before agreeing to dispatch.</p>${section('What information is needed for a quote?', ['Send the pickup map pin, drop-off address, make and model, and a short description of the fault. Explain whether the wheels turn, the steering works and the vehicle can shift into neutral. Include any low clearance or modifications.', 'For a basement pickup, provide height limits and ramp access. For a sand recovery, describe the surface and route from the nearest road. These details help the team assess equipment and loading time.'])}${section('Why two towing jobs can cost different amounts', ['Distance is only part of the job. A car ready to roll onto a truck at street level requires a different plan from one with locked wheels inside underground parking. Specialist transport, difficult access or a changed destination can affect the quote.', 'Ask which parts of the job are included and whether waiting, access or additional transport could change the total. Keep the agreed scope and price in writing where possible. No fixed tariff is published on this page because the team needs your job details to quote.'])}${section('Roadside help or vehicle transport?', ['Describe the symptoms so the team can assess whether <a href="/services/roadside-assistance/">roadside assistance</a> is suitable. If the car needs moving, discuss <a href="/services/car-towing/">car towing</a> or <a href="/services/flatbed-towing/">flatbed transport</a>. Do not book a particular repair solely on a guess about the fault.'])}<h2>Request your quote</h2><p><a href="tel:${business.phone}">Call ${business.phone}</a> or <a href="/book/">prepare a WhatsApp enquiry</a>. Confirm timing, equipment and the final quote directly with the recovery team.</p></section>`]);
  pages.push(['/areas/', 'Dubai Car Recovery Service Area & Pickup Access', 'Arrange a vehicle pickup in Dubai. Share road direction, building access, basement height limits and destination so the team can confirm recovery availability.', `<section class="section wrap narrow"><h1>Car recovery pickup in Dubai</h1><p>Our website accepts recovery enquiries for vehicle pickups in Dubai, with delivery to a destination inside Dubai. Confirm availability and the arrival estimate for your exact pickup point.</p>${section('Roadside and highway pickup details', ['Send your live location or map link and the direction of travel. Include the nearest exit or clear landmark. A road name alone may not identify the correct carriageway or access route.'])}${section('Tower and basement parking', ['Include the building entrance, parking level, ceiling height and any barrier or contractor access rules. The team needs to check whether suitable recovery equipment can reach the vehicle. See <a href="/services/basement-car-recovery/">basement car recovery</a> for the details to prepare.'])}${section('Desert and off-road locations', ['A map pin, terrain description and nearest road access help the team assess an off-road job. Confirm specialist equipment and availability before assuming a standard tow truck can reach the vehicle. See <a href="/services/desert-recovery/">desert recovery enquiries</a>.'])}${section('Delivery to a garage or workshop in Dubai', ['Share the exact destination, receiving contact and opening hours. If the vehicle cannot be handed over when the truck arrives, agree on the next step before booking. The team will confirm the transport scope and quote.'])}<p><a href="/book/">Request a pickup</a> · <a href="/car-recovery-price-dubai/">Recovery quote information</a> · <a href="/services/">All services</a></p></section>`]);
  pages.find(p => p[0] === "/areas/")[3] = coveragePage(business);
  const pricePage = pages.find(p => p[0] === '/car-recovery-price-dubai/');
  pricePage[3] = pricePage[3].replace('<h2>Request your quote</h2>', `${section('Is the quote for the complete job or a per-kilometre rate?', ['Ask what the figure covers for your Dubai pickup and agreed destination. If a per-kilometre rate is mentioned, confirm any minimum and how the total is calculated. Check whether loading, restricted access, waiting or a changed destination would affect the amount before agreeing to dispatch.', 'Use the <a href="/blogs/car-recovery-dubai-price-quote-guide/">detailed recovery quote guide</a> to prepare the job details. A low headline figure is only comparable when the transport scope and receiving arrangements are the same.'])}<h2>Request your quote</h2>`);
  pricePage[3] = pricePage[3].replace('</section>', `<p><a href="https://wa.me/${escapeHtml(business.whatsapp)}">WhatsApp +${escapeHtml(business.whatsapp)}</a> to discuss your Dubai pickup and quote.</p></section>`);
  return pages;
}

export function seoHead(path, title, description, business, services, articleData) {
  const verification = path === '/' && business.googleSiteVerification
    ? `<meta name="google-site-verification" content="${escapeHtml(business.googleSiteVerification)}">`
    : '';
  const url = business.domain + path;
  const orgId = business.domain + '/#organization';
  const nodes = [
    {'@type':'Organization','@id':orgId,name:business.name,url:business.domain+'/',telephone:business.phone,email:business.email,logo:business.domain+'/assets/dcr-brand-480.webp',areaServed:{'@type':'City',name:'Dubai',sameAs:'https://en.wikipedia.org/wiki/Dubai'}},
    {'@type':'WebSite','@id':business.domain+'/#website',url:business.domain+'/',name:business.name,publisher:{'@id':orgId},inLanguage:'en'},
    {'@type':path.startsWith('/blogs/') && path !== '/blogs/' ? 'Article' : 'WebPage','@id':url+'#page',url,name:title,headline:title,description,inLanguage:'en',isPartOf:{'@id':business.domain+'/#website'},publisher:{'@id':orgId}},
  ];
  Object.assign(nodes[0], {
    '@type': ['Organization', 'AutomotiveBusiness'],
    description: 'Car towing, breakdown recovery, flatbed transport and roadside assistance enquiries for vehicle pickups in Dubai, United Arab Emirates.',
    image: business.domain + '/assets/hero-orange-recovery-1280.webp',
    openingHoursSpecification: {'@type':'OpeningHoursSpecification',dayOfWeek:['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'],opens:'00:00',closes:'23:59'},
    hasOfferCatalog: {'@type':'OfferCatalog',name:'Car recovery services in Dubai',itemListElement:services.map(([slug,name]) => ({'@type':'Offer',itemOffered:{'@type':'Service',name:name+' in Dubai',url:business.domain+`/services/${slug}/`,areaServed:{'@type':'City',name:'Dubai'}}}))}
  });
  nodes[0].contactPoint = [
    {'@type':'ContactPoint',contactType:'customer service',telephone:business.phone,email:business.email,url:business.domain+'/contact/',areaServed:{'@type':'City',name:'Dubai'}},
    {'@type':'ContactPoint',contactType:'WhatsApp enquiries',telephone:business.phone,url:'https://wa.me/'+business.whatsapp,areaServed:{'@type':'City',name:'Dubai'}}
  ];
  if (path !== '/') {
    const crumbs = [{name:'Home',item:business.domain+'/'}];
    if (path.startsWith('/services/') && path !== '/services/') crumbs.push({name:'Services',item:business.domain+'/services/'});
    if (path.startsWith('/blogs/') && path !== '/blogs/') crumbs.push({name:'Recovery guides',item:business.domain+'/blogs/'});
    crumbs.push({name:title,item:url});
    nodes.push({'@type':'BreadcrumbList',itemListElement:crumbs.map((c,i)=>({'@type':'ListItem',position:i+1,...c}))});
  }
  const service = services.find(s => path === `/services/${s[0]}/`);
  if (path === '/about/') Object.assign(nodes[2], {'@type':'AboutPage',mainEntity:{'@id':orgId}});
  if (path === '/contact/') Object.assign(nodes[2], {'@type':'ContactPage',mainEntity:{'@id':orgId}});
  if (path === '/services/') {
    nodes[2]['@type'] = 'CollectionPage';
    nodes[2].mainEntity = {'@id':url+'#service-list'};
    nodes.push({'@type':'ItemList','@id':url+'#service-list',name:'Car recovery services in Dubai',numberOfItems:services.length,itemListElement:services.map(([slug,name],i)=>({'@type':'ListItem',position:i+1,name:name+' in Dubai',url:business.domain+`/services/${slug}/`}))});
  }
  if (service) nodes.push({'@type':'Service','@id':url+'#service',name:service[1]+' in Dubai',serviceType:service[1],url,description,provider:{'@id':orgId},areaServed:{'@type':'City',name:'Dubai'}});
  if (service) nodes[2].mainEntity = {'@id':url+'#service'};
  const faqs = service ? serviceSearchContent[service[0]]?.faq : null;
  if (faqs?.length) nodes.push({'@type':'FAQPage','@id':url+'#faq',url,inLanguage:'en',mainEntity:faqs.map(([q,a]) => ({'@type':'Question',name:q,acceptedAnswer:{'@type':'Answer',text:a}}))});
  const modified = pageLastModified(path, articleData ? [articleData] : []);
  if (modified) nodes[2].dateModified = modified;
  if (articleData) Object.assign(nodes[2], {
    inLanguage: 'en', author: {'@id': orgId},
    dateModified: articleData.updatedAt || '2026-11-30',
    about: articleData.services.map(slug => ({'@id': business.domain + `/services/${slug}/#service`})),
    ...(articleData.sources?.length ? {citation: articleData.sources.map(([, sourceUrl]) => sourceUrl)} : {}),
    ...(articleData.image ? {image: business.domain + '/assets/blog/' + articleData.image + '.webp'} : {})
  });
  const graph = JSON.stringify({'@context':'https://schema.org','@graph':nodes}).replace(/</g,'\\u003c');
  return `${verification}<meta property="og:type" content="${path.startsWith('/blogs/') && path !== '/blogs/' ? 'article' : 'website'}"><meta property="og:title" content="${escapeHtml(title)}"><meta property="og:description" content="${escapeHtml(description)}"><meta property="og:url" content="${escapeHtml(url)}"><meta property="og:site_name" content="${escapeHtml(business.name)}"><meta property="og:image" content="${business.domain}/assets/${articleData?.image ? "blog/" + articleData.image + ".webp" : "hero-orange-recovery-1280.webp"}"><meta name="twitter:card" content="summary_large_image"><script type="application/ld+json">${graph}</script>`;
}

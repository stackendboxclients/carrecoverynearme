import { coverageSections, coveragePage } from './coverage.mjs';
import { serviceSearchContent } from './service-search-content.mjs';
// Search metadata and original editorial content. Business facts come from business.json.
export const escapeHtml = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const section = (title, paragraphs) => `<h2>${escapeHtml(title)}</h2>${paragraphs.map(p => `<p>${p}</p>`).join('')}`;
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
    if (path === '/contact/') {
      page[1] = 'Contact Car Recovery in Dubai';
      page[2] = 'Call or WhatsApp +971 50 414 1048 for Dubai vehicle recovery enquiries. Share your location, vehicle condition and drop-off to confirm a quote.';
      page[3] = page[3].replace('</section>', `<h2>Send the details that help us plan your pickup</h2><p>Call <a href="tel:${business.phone}">${business.phone}</a> or email <a href="mailto:${business.email}">${business.email}</a>. We arrange vehicle pickups within Dubai. Share a Dubai map pin, car make and model, whether it can roll and steer, and where you want it delivered.</p><p>For a basement, include the height limit and parking level. For an off-road request, describe the terrain. Ask the team to confirm availability, an arrival estimate and a quote before booking.</p><p><a href="/book/">Prepare your WhatsApp enquiry</a> · <a href="/services/">Browse recovery services</a></p></section>`);
    }
  }
  pages.push(['/car-recovery-price-dubai/', 'Car Recovery Dubai Price: Request a Towing Quote', 'Find out what affects car recovery prices in Dubai. Share distance, vehicle condition and loading access to request a quote before confirming pickup.', `<section class="section wrap narrow"><h1>Car recovery prices in Dubai</h1><p>The quote depends on the journey and the equipment needed to recover your vehicle. Ask for a price for your actual pickup and destination before agreeing to dispatch.</p>${section('What information is needed for a quote?', ['Send the pickup map pin, drop-off address, make and model, and a short description of the fault. Explain whether the wheels turn, the steering works and the vehicle can shift into neutral. Include any low clearance or modifications.', 'For a basement pickup, provide height limits and ramp access. For a sand recovery, describe the surface and route from the nearest road. These details help the team assess equipment and loading time.'])}${section('Why two towing jobs can cost different amounts', ['Distance is only part of the job. A car ready to roll onto a truck at street level requires a different plan from one with locked wheels inside underground parking. Specialist transport, difficult access or a changed destination can affect the quote.', 'Ask which parts of the job are included and whether waiting, access or additional transport could change the total. Keep the agreed scope and price in writing where possible. No fixed tariff is published on this page because the team needs your job details to quote.'])}${section('Roadside help or vehicle transport?', ['Describe the symptoms so the team can assess whether <a href="/services/roadside-assistance/">roadside assistance</a> is suitable. If the car needs moving, discuss <a href="/services/car-towing/">car towing</a> or <a href="/services/flatbed-towing/">flatbed transport</a>. Do not book a particular repair solely on a guess about the fault.'])}<h2>Request your quote</h2><p><a href="tel:${business.phone}">Call ${business.phone}</a> or <a href="/book/">prepare a WhatsApp enquiry</a>. Confirm timing, equipment and the final quote directly with the recovery team.</p></section>`]);
  pages.push(['/areas/', 'Dubai Car Recovery Service Area & Pickup Access', 'Arrange a vehicle pickup in Dubai. Share road direction, building access, basement height limits and destination so the team can confirm recovery availability.', `<section class="section wrap narrow"><h1>Car recovery pickup in Dubai</h1><p>Our website accepts recovery enquiries for vehicle pickups in Dubai, with delivery within Dubai or to an agreed destination elsewhere in the UAE. Confirm availability and the arrival estimate for your exact pickup point.</p>${section('Roadside and highway pickup details', ['Send your live location or map link and the direction of travel. Include the nearest exit or clear landmark. A road name alone may not identify the correct carriageway or access route.'])}${section('Tower and basement parking', ['Include the building entrance, parking level, ceiling height and any barrier or contractor access rules. The team needs to check whether suitable recovery equipment can reach the vehicle. See <a href="/services/basement-car-recovery/">basement car recovery</a> for the details to prepare.'])}${section('Desert and off-road locations', ['A map pin, terrain description and nearest road access help the team assess an off-road job. Confirm specialist equipment and availability before assuming a standard tow truck can reach the vehicle. See <a href="/services/desert-recovery/">desert recovery enquiries</a>.'])}${section('Delivery to a garage or another emirate', ['Share the exact destination, receiving contact and opening hours. If the vehicle cannot be handed over when the truck arrives, agree on the next step before booking. The team will confirm the transport scope and quote.'])}<p><a href="/book/">Request a pickup</a> · <a href="/car-recovery-price-dubai/">Recovery quote information</a> · <a href="/services/">All services</a></p></section>`]);
  pages.find(p => p[0] === "/areas/")[3] = coveragePage(business);
  return pages;
}

export function seoHead(path, title, description, business, services, articleData) {
  const verification = path === '/' && business.googleSiteVerification
    ? `<meta name="google-site-verification" content="${escapeHtml(business.googleSiteVerification)}">`
    : '';
  const url = business.domain + path;
  const orgId = business.domain + '/#organization';
  const nodes = [
    {'@type':'Organization','@id':orgId,name:business.name,url:business.domain+'/',telephone:business.phone,email:business.email,logo:business.domain+'/assets/dcr-brand-480.webp',areaServed:{'@type':'City',name:'Dubai'}},
    {'@type':'WebSite','@id':business.domain+'/#website',url:business.domain+'/',name:business.name,publisher:{'@id':orgId},inLanguage:'en'},
    {'@type':path.startsWith('/blogs/') && path !== '/blogs/' ? 'Article' : 'WebPage','@id':url+'#page',url,name:title,headline:title,description,inLanguage:'en',isPartOf:{'@id':business.domain+'/#website'},publisher:{'@id':orgId}},
  ];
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
  if (service) nodes.push({'@type':'Service','@id':url+'#service',name:service[1]+' in Dubai',serviceType:service[1],url,description,provider:{'@id':orgId},areaServed:{'@type':'City',name:'Dubai'}});
  if (service && serviceSearchContent[service[0]]) nodes[2].dateModified = serviceSearchContent[service[0]].updatedAt;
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

import { readFile, writeFile, cp, mkdir } from 'node:fs/promises';
export const coveragePoints = [
  {name:'Downtown Dubai, near Burj Khalifa',lat:25.1972,lng:55.2744},
  {name:'Deira',lat:25.2697,lng:55.325},
  {name:'Dubai Marina',lat:25.077,lng:55.145},
  {name:'Jebel Ali',lat:24.985,lng:55.061},
  {name:'Al Qudra',lat:24.8365,lng:55.3625},
  {name:'Al Khawaneej',lat:25.2407,lng:55.48349},
  {name:'Lehbab',lat:25.04866,lng:55.60076},
  {name:'Al Faqa',lat:24.77135,lng:55.58654},
  {name:'Hessyan',lat:24.96927,lng:55.02473},
  {name:'Al Rowaiyah',lat:25.12828,lng:55.42244}
];
export async function buildCoverageMap() {
  const boundary = JSON.parse(await readFile('dubai-boundary.geojson','utf8'));
  if (boundary.type !== 'FeatureCollection' || boundary.features.length !== 1 || boundary.features[0].geometry.type !== 'MultiPolygon') throw new Error('Invalid Dubai boundary');
  await mkdir('dist/assets/coverage-map',{recursive:true});
  await cp('node_modules/leaflet/dist/images','dist/assets/coverage-map/images',{recursive:true});
  for (const file of ['leaflet.js','leaflet.css','leaflet.js.map','LICENSE']) {
    const source=file==='LICENSE'?'node_modules/leaflet/LICENSE':`node_modules/leaflet/dist/${file}`;
    await cp(source,`dist/assets/coverage-map/${file}`);
  }
  const area = ring => Math.abs(ring.reduce((sum,p,i)=>{const q=ring[(i+1)%ring.length];return sum+p[0]*q[1]-q[0]*p[1];},0));
  const mainPolygon = [...boundary.features[0].geometry.coordinates].sort((a,b)=>area(b[0])-area(a[0]))[0];
  const displayBoundary = {type:'FeatureCollection',features:[{...boundary.features[0],geometry:{type:'MultiPolygon',coordinates:[mainPolygon]}}]};
  const data=JSON.stringify({boundary:displayBoundary,points:coveragePoints}).replace(/</g,'\\u003c');
  await writeFile('dist/assets/coverage-map/data.json',data);
  await cp('coverage-map-client.js','dist/assets/coverage-map/map.js');
  await writeFile('dist/assets/coverage-map/index.html',`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,follow"><title>Dubai boundary and coverage reference points</title><link rel="stylesheet" href="leaflet.css"><style>html,body{margin:0;height:100%;font:14px Arial,sans-serif}#map{height:100%;background:#e6edf0}.coverage-pin{background:transparent;border:0}.coverage-pin span{display:block;width:22px;height:22px;border:2px solid #fff;border-radius:50% 50% 50% 0;background:#e53935;transform:rotate(-45deg);box-shadow:0 1px 5px #3339}.coverage-pin span:after{content:'';position:absolute;width:8px;height:8px;left:7px;top:7px;border-radius:50%;background:#a91414}.map-note{position:absolute;top:10px;left:52px;z-index:800;background:#fff;color:#18242b;padding:7px 10px;border-radius:4px;max-width:calc(100% - 90px);box-shadow:0 1px 5px #0003;font-size:12px}#status{position:absolute;bottom:30px;left:10px;z-index:800;background:#fff;padding:8px;max-width:85%}.leaflet-popup-content{line-height:1.5}.leaflet-control-attribution{font-size:10px!important}</style><script src="leaflet.js" defer></script><script src="map.js" defer></script></head><body><div id="map" role="region" aria-label="Dubai emirate boundary with ten coverage reference pins"></div><div class="map-note">Red pins: area references, not live trucks<br>Outline: GISGP / Natural Earth, generalised</div><div id="status" role="status">Loading map…</div><noscript>Enable JavaScript to view the map. Coverage references: Downtown Dubai near Burj Khalifa, Deira, Dubai Marina, Jebel Ali and Al Qudra.</noscript></body></html>`);
}

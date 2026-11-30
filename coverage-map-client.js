(async () => {
  const status = document.querySelector('#status');
  try {
    if (!window.L) throw new Error('Map library unavailable');
    const response = await fetch('data.json');
    if (!response.ok) throw new Error('Map data unavailable');
    const data = await response.json();
    if (!Array.isArray(data.points) || data.points.length !== 10 || data.boundary?.type !== 'FeatureCollection') throw new Error('Invalid map data');
    const map = L.map('map',{scrollWheelZoom:false});
    const tiles = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{
      maxZoom:19,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors'
    }).addTo(map);
    tiles.on('tileload',()=>{status.hidden=true;});
    tiles.on('tileerror',()=>{status.hidden=false;status.textContent='Some map tiles could not load. The outline and area pins remain available.';});
    const outline = L.geoJSON(data.boundary,{style:{color:'#b72524',weight:3,fillColor:'#ee8e42',fillOpacity:0.09}}).addTo(map);
    const icon=L.divIcon({className:'coverage-pin',html:'<span></span>',iconSize:[26,32],iconAnchor:[13,30],popupAnchor:[0,-28]});
    for (const point of data.points) {
      if (!Number.isFinite(point.lat) || !Number.isFinite(point.lng) || typeof point.name !== 'string') throw new Error('Invalid reference point');
      const content=document.createElement('div');
      const name=document.createElement('strong');name.textContent=point.name;content.append(name,document.createElement('br'),'Approximate coverage reference. Confirm pickup access and ETA. This is not a depot or live truck position.');
      L.marker([point.lat,point.lng],{icon,title:point.name,alt:point.name+' coverage reference',keyboard:true}).addTo(map).bindPopup(content);
    }
    const fit=()=>map.fitBounds(outline.getBounds(),{padding:[30,35],animate:false});fit();
    const observer=new ResizeObserver(()=>{map.invalidateSize();fit();});observer.observe(document.querySelector('#map'));
    document.querySelector('#map').dataset.ready='true';
  } catch (error) {
    status.hidden=false;status.textContent='The interactive map could not load. Use the community directory or the external map link below.';
  }
})();

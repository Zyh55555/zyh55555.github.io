// Enhance the existing counter in place. No visitor log, API key or second tracking call.
(() => {
  const box = document.querySelector('#reader-map');
  const source = box?.querySelector('.mapmyvisitors-map');
  if (!source || !window.L || box.querySelector('.atlas')) return;

  // Convert the published world_mill SVG overlay to geographic coordinates.
  // Insets: jVectorMap world_mill (900 x 440.7063), Miller projection, meridian 11.5°.
  function locations() {
    const svg = source.querySelector('svg');
    const transform = svg?.querySelector('g[transform]')?.transform.baseVal;
    if (!transform || transform.numberOfItems !== 2) return null;
    const inverse = transform.getItem(0).matrix.multiply(transform.getItem(1).matrix).inverse();
    const cities = new Map();
    for (const dot of svg.querySelectorAll('circle.jvectormap-marker')) {
      const point = new DOMPoint(dot.cx.baseVal.value, dot.cy.baseVal.value).matrixTransform(inverse);
      const x = point.x / 900 * 40030869.54627522 - 20004297.151525836;
      const y = 12671671.123330014 - point.y / 440.7063107441331 * 19602063.148465137;
      const lat = Math.atan(Math.sinh(0.8 * y / 6381372)) * 225 / Math.PI;
      const lng = (x / 6381372 * 180 / Math.PI + 551.5) % 360 - 180;
      // The counter places unknown locations in the Atlantic.
      if (!Number.isFinite(lat+lng) || Math.abs(lat)>85 ||
          (Math.abs(lat-28)<0.0001 && Math.abs(lng+68)<0.0001)) continue;
      const key = lat.toFixed(4)+','+lng.toFixed(4);
      const recent = dot.getAttribute('fill')?.toLowerCase()==='#e99a21';
      const city = cities.get(key) || {pos:[lat,lng],recent:false};
      city.recent ||= recent;
      if (!city.dot || !recent) city.dot=dot;
      cities.set(key,city);
    }
    return [...cities.values()];
  }

  // Reuse only the widget's public location label. Never inject third-party HTML.
  function label(city) {
    const fire = type => city.dot.dispatchEvent(new MouseEvent(type,{bubbles:true,view:window}));
    fire('mouseover');
    fire('mousemove');
    const tip = document.querySelector('.jvectormap-tip')?.textContent.trim();
    fire('mouseout');
    if (!tip || /unknown location/i.test(tip)) return 'Approximate location';
    const match = tip.match(/^([\d,]+ (?:recent )?visits?) from (.+)$/i);
    return match ? match[2]+' · '+match[1] : tip;
  }

  const host = document.createElement('div');
  host.className='atlas';
  host.setAttribute('role','region');
  host.setAttribute('aria-label','Approximate visitor locations. Use plus or minus to zoom.');
  box.prepend(host);
  const L=window.L;
  const world=()=>Math.log2(host.clientWidth/256);
  const home=[29,0];
  const map=L.map(host,{zoomSnap:0,scrollWheelZoom:false,zoomAnimation:false,
    minZoom:world(),maxZoom:10,maxBounds:[[-85,-180],[85,180]],maxBoundsViscosity:1,
    attributionControl:false}).setView(home,world());
  L.control.attribution({prefix:false}).addTo(map);
  const detail=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{
    noWrap:true, minZoom:4,keepBuffer:1,
    attribution:'<a href="https://www.openstreetmap.org/copyright">© OpenStreetMap contributors</a>'
  });
  function showDetail(){
    if(map.getZoom()>=detail.options.minZoom) detail.addTo(map);
    else detail.remove();
  }
  map.on('zoomend',showDetail);
  const reset=L.DomUtil.create('button','atlas-reset',host);
  reset.type='button';
  reset.textContent='World';
  reset.title='Reset world view';
  L.DomEvent.disableClickPropagation(reset);
  reset.onclick=()=>map.setView(home,world(),{animate:false});
  const info=document.createElement('button');
  info.type='button';
  info.className='atlas-info';
  info.hidden=true;
  info.title='Close location details';
  info.onclick=()=>{info.hidden=true};
  host.after(info);
  map.on('click zoomstart',()=>{info.hidden=true});
  const pins=L.layerGroup().addTo(map);
  let points=[], active=false;
  function draw(){
    pins.clearLayers();
    reset.hidden=map.getZoom()<=world()+0.01;
    const groups=[];
    for(const city of points){
      const xy=map.latLngToLayerPoint(city.pos);
      let group=groups.find(g=>g.xy.distanceTo(xy)<22);
      if (!group) groups.push(group={xy,items:[]});
      group.items.push(city);
    }
    for(const {items} of groups){
      const cluster=items.length>1;
      const center=cluster?L.latLngBounds(items.map(i=>i.pos)).getCenter():items[0].pos;
      const icon=L.divIcon({className:'atlas-dot'+(items.some(i=>i.recent)?' hot':'')+(cluster?' group':''),
        html:cluster?String(items.length):'',iconSize:[24,24]});
      const pin=L.marker(center,{icon,autoPanOnFocus:false,alt:'Visitor location',riseOnHover:true}).addTo(pins);
      const caption=()=>{const span=document.createElement('span');
        span.textContent=cluster&&map.getZoom()<10?items.length+' locations · Zoom in':items.map(label).join('\n');
        return span;};
      pin.getElement().setAttribute('aria-label',cluster?items.length+' locations':'Show approximate visitor location');
      const marker=pin.getElement();
      let hint;
      function clearHint(){hint?.remove();hint=null}
      marker.addEventListener('pointerenter',e=>{
        if(e.pointerType==='touch'||hint) return;
        hint=L.tooltip({direction:'auto',opacity:1}).setLatLng(center).setContent(caption()).addTo(map);
      });
      marker.addEventListener('pointerleave',clearHint);
      pin.on('remove',clearHint);
      const select=()=>{
        clearHint();
        if(cluster&&map.getZoom()<10) map.fitBounds(items.map(i=>i.pos),{padding:[42,42],maxZoom:10});
        else {
          info.textContent=caption().textContent+'  ×';
          info.hidden=false;
        }
      };
      marker.addEventListener('pointerdown',e=>{
        if(e.button!==0) return;
        e.preventDefault();
        e.stopPropagation();
        select();
      });
      marker.addEventListener('mousedown',e=>{e.preventDefault();e.stopPropagation()});
      marker.addEventListener('click',e=>{e.stopPropagation();if(!e.detail) select()});
      marker.addEventListener('keydown',event=>{
        if(event.key==='Enter'||event.key===' '){event.preventDefault();select()}
        if(event.key==='Escape') info.hidden=true;
      });
    }
  }
  function sync(){
    const list=locations();
    if(!list) return;
    points=list;
    draw();
    if(active) box.classList.add('atlas-ready');
  }
  let timer;
  const observer=new MutationObserver(()=>{clearTimeout(timer);timer=setTimeout(sync,120)});
  observer.observe(source,{childList:true,subtree:true,attributes:true,attributeFilter:['cx','cy','transform']});
  map.on('zoomend',draw);
  let oldWidth=host.clientWidth;
  new ResizeObserver(()=>{
    if(!host.clientWidth || oldWidth===host.clientWidth) return;
    const overview=map.getZoom()<=Math.log2(oldWidth/256)+0.01;
    oldWidth=host.clientWidth;
    map.invalidateSize({pan:false});
    map.setMinZoom(world());
    map.setView(overview?home:map.getCenter(),overview?world():map.getZoom(),{animate:false});
    draw();
  }).observe(host);
  // Keep the original counter and map visible until geography is available.
  fetch('https://cdn.jsdelivr.net/npm/world-atlas@2.0.2/countries-50m.json')
    .then(r=>r.json()).then(data=>{
      const countries=window.topojson.feature(data,data.objects.countries);
      // Unwrap rings at the date line and render both edges of split countries.
      const polygons=[];
      for(const f of countries.features){
        if(f.properties.name==='Antarctica')continue;
        const shapes=f.geometry.type==='Polygon'?[f.geometry.coordinates]:f.geometry.coordinates;
        for(const shape of shapes){
          const rings=shape.map(ring=>{
            let last=ring[0][0];
            return ring.map(([lon,lat])=>{
              last=lon+360*Math.round((last-lon)/360);
              return [last,lat];
            });
          });
          polygons.push(rings);
          for(const sign of [-1,1]) if(rings[0].some(([lon])=>lon*sign>180))
            polygons.push(rings.map(ring=>ring.map(([lon,lat])=>[lon-sign*360,lat])));
        }
      }
      const land=L.geoJSON({type:'MultiPolygon',coordinates:polygons},{interactive:false,renderer:L.canvas({padding:0.25}),
        style:{fillColor:'#decdb5',fillOpacity:1,color:'#fbf7ef',opacity:0.9,weight:0.55,smoothFactor:0.35},
        attribution:'<a href="https://www.naturalearthdata.com/">Natural Earth</a>'});
      land.addTo(map);
      const toggle=()=>{
        if(map.getZoom()>=4) land.remove();
        else land.addTo(map);
      };
      map.on('zoomend',toggle);
      toggle();
      active=true;
      sync();
    }).catch(()=>{detail.options.minZoom=0;detail.once('tileload',()=>{active=true;sync()});detail.addTo(map)});
})();

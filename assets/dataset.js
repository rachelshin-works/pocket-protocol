/* D3 views of mapping.ipynb; regenerate data with scripts/build_dataset.py. */
(async function () {
  const root = document.querySelector('#dataset-content');
  const colors = { Amnesty: '#ffffff', OSM: '#00bff3', LinkNYC: '#f000ef', DOT: '#ff3030' };
  const sources = Object.keys(colors), active = new Set(sources), fmt = n => d3.format(',')(n);
  try {
    if (!window.d3) throw new Error('D3 could not load. Check your connection and reload.');
    const data = await d3.json('data/dataset.json');
    root.innerHTML = `
      <h2>Seeing the city</h2>
      <p>Four datasets trace NYC’s surveillance infrastructure. Explore recorded locations, their distribution, and the spaces between them.</p>
      <div class="dataset-controls" id="dataset-sources" role="group" aria-label="Filter sources"></div>
      <div class="dataset-stats" aria-live="polite"><div><strong id="dataset-count"></strong><span>observed points</span></div><div><strong id="dataset-devices"></strong><span>reported devices</span></div></div>
      <section><h3>01 / Sources & technologies</h3><p>Number of observed locations, by source and type.</p><svg id="dataset-types" role="img" aria-label="Surveillance points by source and technology"></svg></section>
      <section><h3>02 / Across the five boroughs</h3><p>Stacked by source. Hover or focus a segment for its count.</p><svg id="dataset-boroughs" role="img" aria-label="Surveillance points by borough and source"></svg></section>
      <section><h3>03 / The spaces between</h3><p>Lower Manhattan · a 200 m threshold defines a canopy: land at least 200 m from the nearest mapped camera, sensor, or kiosk.</p>
      <label for="dataset-mode">Distance field </label><select id="dataset-mode"><option value="canopy">From nearest canopy</option><option value="nearest">To nearest mapped device</option></select>
      <svg id="dataset-map" role="img" aria-label="Lower Manhattan distance field and surveillance locations"></svg>
      <div class="dataset-scale"></div><div class="dataset-scale-labels"><span>0 m</span><span>100 m</span><span>200 m+</span></div>
      <p class="dataset-method">The field uses all four sources; source filters change the point overlay and charts only. Water is transparent. Distances are straight-line estimates in UTM 18N, sampled on a 300 × 300 grid; colors saturate at 200 m.</p></section>
      <section class="dataset-method"><h3>Reading the data</h3><p>Amnesty points are intersections with street-attached cameras; one point can represent several devices. DOT includes online cameras; LinkNYC includes live kiosks. OSM points are restricted to NYC, deduplicated within 10 m grid cells by type, and excluded within 20 m of a DOT camera. Sources are not fully deduplicated against one another.</p><p>A gap in these datasets does not establish privacy or absence of surveillance. ALPR = automatic license plate recognition. Source and type labels are preserved from the notebook.</p><a href="mapping.ipynb" style="color:white">View mapping.ipynb ↗</a></section>
      <div class="dataset-tooltip" id="dataset-detail" role="status" aria-live="polite">Hover or focus a chart mark to inspect it.</div>`;
    // Keep details beside the active chart rather than below the entire scrolling panel.
    const detail = d3.select('#dataset-detail');
    function inspect(sel, describe) {
      sel.attr('tabindex', 0).attr('aria-label', describe)
        .on('mouseenter focus', function (event, d) {
          const section = this.closest('section');
          section.appendChild(detail.node());
          detail.text(describe(d));
          d3.select(this).attr('opacity', .7);
        }).on('mouseleave blur', function () { d3.select(this).attr('opacity', 1); });
      sel.selectAll('title').data(d => [d]).join('title').text(describe);
    }
    d3.select('#dataset-sources').selectAll('button').data(sources).join('button')
      .attr('type','button').attr('aria-pressed','true').style('--source',s=>colors[s])
      .text(s => s)
      .on('click', function (event, s) {
        active.has(s) ? active.delete(s) : active.add(s);
        this.setAttribute('aria-pressed', active.has(s)); renderCharts(); renderPoints();
      });
    function renderCharts() {
      const pts = data.points.filter(p => active.has(p.source));
      d3.select('#dataset-count').text(fmt(pts.length));
      d3.select('#dataset-devices').text(fmt(d3.sum(pts,p=>p.n)));
      const rows = data.totals.filter(t=>active.has(t.tech.split('_')[0]));
      const svg = d3.select('#dataset-types'); svg.selectAll('*').remove();
      const label = t => t.replace('Amnesty_', 'Amnesty · ').replace('LinkNYC_', 'LinkNYC · ').replace('DOT_', 'DOT · ').replace('OSM_', 'OSM · ').replace('ALPR;speed_camera;red_light_camera','ALPR + speed + red_light').replace('ALPR;speed_camera;redlight_camera','ALPR + speed + redlight');
      const rowLines = r => {
        const text=label(r.tech), split=text.length>39 ? text.lastIndexOf(' ',39) : -1;
        return split>0?[text.slice(0,split),text.slice(split+1)]:[text];
      };
      const positions=new Map();
      let offset=0;
      rows.forEach(r=>{positions.set(r.tech,offset);offset+=54+(rowLines(r).length-1)*22;});
      const height=Math.max(85,offset+28), left=0;
      svg.attr('viewBox',`0 0 495 ${height}`);
      const x = d3.scaleLinear().domain([0,d3.max(rows,r=>r.points)||1]).range([left,415]);
      const y = tech => positions.get(tech);
      const barY = r => y(r.tech)+28+(rowLines(r).length-1)*22;
      const labels=svg.selectAll('.label').data(rows).join('text').attr('x',0).attr('y',r=>y(r.tech)+16);
      labels.each(function(r) {
        const lines=rowLines(r);
        d3.select(this).selectAll('tspan').data(lines).join('tspan').attr('x',0).attr('dy',(d,i)=>i?22:0).text(d=>d);
      });
      const bars=svg.selectAll('rect').data(rows).join('rect').attr('x',left).attr('y',barY).attr('width',r=>Math.max(1,x(r.points)-left)).attr('height',12).attr('fill',r=>colors[r.tech.split('_')[0]]);
      inspect(bars,r=>`${r.tech}: ${fmt(r.points)} points · ${fmt(r.devices)} devices`);
      svg.selectAll('.count').data(rows).join('text').attr('x',r=>x(r.points)+7).attr('y',r=>barY(r)+13).text(r=>fmt(r.points));
      svg.append('g').attr('transform',`translate(0,${height-24})`).call(d3.axisBottom(x).ticks(4).tickSize(3));
      const bsvg=d3.select('#dataset-boroughs'); bsvg.selectAll('*').remove(); bsvg.attr('viewBox','0 0 495 310');
      const boroughs=['Bronx','Brooklyn','Manhattan','Queens','Staten Island'];
      const values=boroughs.map(b=>({borough:b,...Object.fromEntries(sources.map(s=>[s,pts.filter(p=>p.borough===b&&p.source===s).length]))}));
      const bx=d3.scaleBand().domain(boroughs).range([62,490]).padding(.35);
      const by=d3.scaleLinear().domain([0,d3.max(values,r=>d3.sum(sources,s=>r[s]))||1]).nice().range([230,10]);
      bsvg.append('g').attr('transform','translate(62,0)').call(d3.axisLeft(by).ticks(4).tickSize(-428)).call(g=>g.selectAll('.tick line').attr('stroke-opacity',.45));
      bsvg.append('g').attr('transform','translate(0,230)').call(d3.axisBottom(bx).tickSize(0)).selectAll('text').attr('dy','1em').attr('transform','rotate(-28)').attr('text-anchor','end');
      const series=d3.stack().keys(sources.filter(s=>active.has(s)))(values);
      const segments=bsvg.selectAll('.series').data(series).join('g').attr('fill',s=>colors[s.key]).selectAll('rect').data(s=>s.map(v=>({v,source:s.key}))).join('rect').attr('x',r=>bx(r.v.data.borough)).attr('y',r=>by(r.v[1])).attr('width',bx.bandwidth()).attr('height',r=>by(r.v[0])-by(r.v[1]));
      inspect(segments,r=>`${r.v.data.borough} · ${r.source}: ${fmt(r.v[1]-r.v[0])} points`);
      if(!pts.length) svg.append('text').attr('x',0).attr('y',25).text('Select a source to explore its data.');
    }
    const r=data.raster, [x0,y0,x1,y1]=r.bounds, W=495, H=W*(y1-y0)/(x1-x0);
    const projection=d3.geoIdentity().reflectY(true).scale(W/(x1-x0)).translate([-x0*W/(x1-x0),y1*W/(x1-x0)]);
    const map=d3.select('#dataset-map').attr('viewBox',`0 0 ${W} ${H}`).attr('width',W).attr('height',H).style('aspect-ratio',`${W} / ${H}`);
    const raster=map.append('image').attr('width',W).attr('height',H).attr('preserveAspectRatio','none');
    map.append('path').datum(data.land).attr('d',d3.geoPath(projection)).attr('fill','none').attr('stroke','#ddd').attr('stroke-width',.6);
    const layer=map.append('g');
    function renderField() {
      const mode=document.querySelector('#dataset-mode').value;
      const canvas=document.createElement('canvas'); canvas.width=canvas.height=r.size;
      const ctx=canvas.getContext('2d'), image=ctx.createImageData(r.size,r.size);
      r[mode].forEach((v,i)=>{if(v<0)return;const c=d3.rgb(d3.interpolateInferno(mode==='canopy'?1-v/200:v/200));image.data.set([c.r,c.g,c.b,255],i*4);});
      ctx.putImageData(image,0,0); raster.attr('href',canvas.toDataURL());
      document.querySelector('.dataset-scale').style.background=mode==='canopy'?'linear-gradient(to right,#fcffa4,#fca50a,#bc3754,#57106e,#000004)':'linear-gradient(to right,#000004,#57106e,#bc3754,#fca50a,#fcffa4)';
    }
    function renderPoints() {
      const pts=data.points.filter(p=>active.has(p.source)&&p.x>=x0&&p.x<=x1&&p.y>=y0&&p.y<=y1);
      const marks=layer.selectAll('circle').data(pts).join('circle').attr('cx',p=>projection([p.x,p.y])[0]).attr('cy',p=>projection([p.x,p.y])[1]).attr('r',p=>p.source==='DOT'?2.3:1.7).attr('fill',p=>colors[p.source]);
      inspect(marks,p=>`${p.source} · ${p.type} · ${p.name} · ${fmt(p.n)} reported device(s)`);
    }
    document.querySelector('#dataset-mode').addEventListener('change',renderField);
    renderCharts(); renderField(); renderPoints();
  } catch (error) {
    root.replaceChildren(Object.assign(document.createElement('p'),{textContent:`Dataset could not load. ${error.message} Serve this folder with a local HTTP server, then reload.`}));
    console.error(error);
  }
})();

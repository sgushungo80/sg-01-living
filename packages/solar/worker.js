export default {
  async fetch(request) {
    const url = new URL(request.url);
    if (url.pathname === "/api/calc") {
      const panelW = parseFloat(url.searchParams.get("panel") || "400");
      const panels = parseFloat(url.searchParams.get("panels") || "2");
      const batteryWh = parseFloat(url.searchParams.get("battery") || "2000");
      const loadWh = parseFloat(url.searchParams.get("load") || "1500");
      const sunHours = 5.5; const eff = 0.8;
      const dailyWh = panelW * panels * sunHours * eff;
      const usableBattery = batteryWh * 0.8;
      const daysAutonomy = usableBattery / Math.max(loadWh,1);
      const surplus = dailyWh - loadWh;
      const sovereign = dailyWh >= loadWh ? "YES - Sun covers load" : "NO - Add panel or cut load";
      return Response.json({ok:true,location:"Harare",sunHours,eff, panelW,panels,totalPanelW:panelW*panels,dailyWh:Math.round(dailyWh),loadWh, surplusWh:Math.round(surplus), batteryWh, usableBatteryWh:Math.round(usableBattery), daysAutonomy: Number(daysAutonomy.toFixed(2)), sovereign});
    }
    const html = `<!DOCTYPE html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><title>SG-01 Solar</title><style>body{font-family:sans-serif;padding:20px;background:#111;color:#fff}input{padding:10px;margin:5px;width:120px}button{padding:12px}pre{background:#222;padding:10px;white-space:pre-wrap}</style></head><body><h1>☀️ SG-01 Solar - Harare</h1><p>Panel Watts <input id="panel" value="400"> x Panels <input id="panels" value="2"></p><p>Battery Wh <input id="battery" value="2000"> Daily Load Wh <input id="load" value="1500"></p><button onclick="calc()">Calculate</button><pre id="out">Click Calculate...</pre><script>async function calc(){let p=document.getElementById('panel').value, n=document.getElementById('panels').value, b=document.getElementById('battery').value, l=document.getElementById('load').value; let r=await fetch('/api/calc?panel='+p+'&panels='+n+'&battery='+b+'&load='+l); document.getElementById('out').textContent=await r.text();}calc();</script></body></html>`;
    return new Response(html, {headers:{"Content-Type":"text/html"}});
  }
};

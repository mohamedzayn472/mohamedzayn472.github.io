const fs=require('fs'),read=p=>fs.readFileSync(p,'utf8'),base=p=>fs.readFileSync(p).toString('base64');
const fonts=[['Archivo','@fontsource-variable/archivo','archivo-latin-wght','100 900'],['Space Grotesk','@fontsource-variable/space-grotesk','space-grotesk-latin-wght','300 700'],['IBM','@fontsource/ibm-plex-mono','ibm-plex-mono-latin-400','400']];
const css=fonts.map(([n,d,s,w])=>'@font-face{font-family:"'+n+'";font-weight:'+w+';font-display:swap;src:url(data:font/woff2;base64,'+base('node_modules/'+d+'/files/'+s+'-normal.woff2')+') format("woff2")}').join('\n');
const license=[...fonts.map(f=>f[1]),'three'].map(d=>d+'\n'+read('node_modules/'+d+'/LICENSE')).join('\n');
const js=require('esbuild').buildSync({entryPoints:['main.js'],bundle:true,format:'iife',minify:true,write:false}).outputFiles[0].text;
const data='const log='+JSON.stringify(JSON.parse(read('tests.json')))+';'
const [coords,img]=fs.existsSync('fallback.json')?JSON.parse(read('fallback.json')):[null,null];
let doc=read('layout.html').replace('__CSS__',()=>css+'html{--fallback:url('+img+')}'+read('style.css')).replace('__DATA__',()=>data+'window.backupKeys='+JSON.stringify(coords)).replace('__JS__',()=>js.replaceAll('</script','<\\/script')).replace('__PDF__',()=>fs.existsSync('Zayn-Resume.pdf')?'data:application/pdf;base64,'+base('Zayn-Resume.pdf'):'#').replace('</html>','<!--'+license.replaceAll('--','—')+'--></html>');
fs.writeFileSync('index.html',doc)


// Génère docs/INVENTAIRE.md depuis le registre réel de la bibliothèque (node tools/gen_inventory.js)
const fs=require('fs'),path=require('path');global.window=undefined;require('../dist/animpy.js');const A=globalThis.AnimPy;
let o='# Inventaire des animations (généré automatiquement)\n\nVersion '+A.version+' — chaque ligne correspond à une animation réellement implémentée et testée.\n\n';
const L=A.list();
const cats={};L.solo.forEach(a=>{(cats[a.category]=cats[a.category]||[]).push(a)});
const dur=(d)=>typeof d==='function'?'variable':d;
for(const c of Object.keys(cats)){o+='## Solo — '+c+' ('+cats[c].length+')\n\n| Nom | Durée par défaut | Description |\n|---|---|---|\n';cats[c].forEach(a=>{o+='| `'+a.name+'` | '+dur(A.clips[a.name].duration)+' s | '+a.desc.replace(/\|/g,'/')+' |\n'});o+='\n';}
o+='## Duos ('+L.pair.length+')\n\n| Nom | Durée par défaut | Description |\n|---|---|---|\n';L.pair.forEach(a=>{o+='| `'+a.name+'` | '+A.pairs[a.name].duration+' s | '+a.desc.replace(/\|/g,'/')+' |\n'});
o+='\n## Expressions faciales ('+L.expressions.length+')\n\n'+L.expressions.map(e=>'`'+e+'`').join(', ')+'\n\n## Visèmes\n\n'+Object.keys(A.VISEMES).map(e=>'`'+e+'`').join(', ')+'\n\nStyles de parole : '+Object.keys(A.SPEECH_STYLES).map(e=>'`'+e+'`').join(', ')+'\n\nTypes de câlins : '+A.HUG_TYPES.map(e=>'`'+e+'`').join(', ')+'\n';
fs.mkdirSync(path.join(__dirname,'..','docs'),{recursive:true});fs.writeFileSync(path.join(__dirname,'..','docs','INVENTAIRE.md'),o);console.log('inventaire:',L.solo.length,'solo,',L.pair.length,'duos,',L.expressions.length,'expressions');

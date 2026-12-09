// Run in the ChatGPT tab with javascript_tool.
// Takes the last N generated images, bundles them as base64 into one JSON, and triggers a single download.
// Change N and FILE before running.
const N = 3, FILE = 'cover_bundle.json';
const all = [...document.querySelectorAll('main img')].filter(i => i.naturalWidth > 500);
// The same image can be rendered more than once; keep the last occurrence of each size.
const bySize = new Map();
for (const i of all) bySize.set(i.naturalWidth + 'x' + i.naturalHeight + ':' + i.src.length, i);
const picked = [...bySize.values()].slice(-N);
const toB64 = b => new Promise(r => { const fr = new FileReader(); fr.onload = () => r(fr.result.split(',')[1]); fr.readAsDataURL(b); });
const obj = {};
for (const [k, i] of picked.entries()) {
  const b = await (await fetch(i.src)).blob();
  const ext = b.type.includes('png') ? 'png' : b.type.includes('webp') ? 'webp' : 'jpg';
  obj[`img${k}_${i.naturalWidth}x${i.naturalHeight}.${ext}`] = await toB64(b);
}
const a = document.createElement('a');
a.href = URL.createObjectURL(new Blob([JSON.stringify(obj)], {type: 'application/json'}));
a.download = FILE; document.body.appendChild(a); a.click(); a.remove();
Object.keys(obj).join(', ');

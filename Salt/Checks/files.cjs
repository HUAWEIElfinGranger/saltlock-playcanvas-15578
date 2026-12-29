const fs=require('node:fs'),crypto=require('node:crypto'),p=require('node:path'),a=require('node:assert/strict');
const root=p.dirname(__dirname), list=JSON.parse(fs.readFileSync(p.join(root,'files.json'),'utf8'));
for(const [f,h]of Object.entries(list)){
 const file=p.resolve(root,f);
 a.ok(file.startsWith(root+p.sep));
 a.equal(crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex'),h,f);
}
console.log('FILES_OK',Object.keys(list).length);

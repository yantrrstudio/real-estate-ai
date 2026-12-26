import{readFileSync,writeFileSync,mkdirSync,copyFileSync,rmSync}from'node:fs';import{existsSync}from'node:fs';
const read=p=>readFileSync(p,'utf8');
const code='const HTML='+JSON.stringify(read('client/index.html'))+';\nconst CSS='+JSON.stringify(read('client/style.css'))+';\nconst APP='+JSON.stringify(read('client/app.js'))+';\n'+read('worker/handler.js');
mkdirSync('worker',{recursive:true});writeFileSync('worker/index.js',code);
rmSync('dist',{recursive:true,force:true});mkdirSync('dist/server',{recursive:true});writeFileSync('dist/server/index.js',code);
if(existsSync('.openai/hosting.json')){mkdirSync('dist/.openai',{recursive:true});copyFileSync('.openai/hosting.json','dist/.openai/hosting.json')}
console.log('Built Worker bundle');

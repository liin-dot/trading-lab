// The licensed snapshot is input data, never loaded as JS or installed as instructions.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const root=path.join(__dirname,'..','references','jianghe');
const rev='0729b15879bb310cb33c112d2b227e6f75aae2d3';
const manifest=fs.readFileSync(path.join(root,'SHA256SUMS'),'utf8').trim().split(/\r?\n/);
const docs={};
for(const line of manifest){
  const [,expected,file]=line.match(/^([a-f0-9]{64})  (LICENSE|(?:capabilities\/)?[a-z][a-z-]+\.md)$/)||[];
  if(!file)throw Error('资料路径无效');
  const body=fs.readFileSync(path.join(root,file),'utf8').replace(/\r\n/g,'\n');
  if(crypto.createHash('sha256').update(body).digest('hex')!==expected)throw Error('资料校验失败 '+file);
  const id=file.replace(/^capabilities\//,'').replace(/\.md$/,'');
  const title=body.match(/^# (.+)$/m)?.[1]?.trim()||(file==='LICENSE'?'CC BY-NC 4.0 许可原文':'');
  if(!title||docs[id])throw Error('资料缺少标题或编号冲突 '+id);
  docs[id]={title,body,file};
}
if(Object.values(docs).filter(d=>d.file.startsWith('capabilities/')).length!==52||Object.keys(docs).length!==57)throw Error('资料不完整');
module.exports={docs,rev,source:'const jhSource='+JSON.stringify({docs,rev}).replace(/</g,'\\u003c').replace(/>/g,'\\u003e')+';'};

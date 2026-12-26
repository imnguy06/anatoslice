import {copyFile, readdir, stat} from 'node:fs/promises'
import path from 'node:path'
await copyFile('dist/index.html','dist/404.html')
const files=(await readdir('dist',{recursive:true})).sort()
let total=0
for(const name of files){
  const f=await stat(path.join('dist',name))
  if(!f.isFile())continue
  if(f.size>=100_000_000)throw Error('Asset too large: '+name)
  total+=f.size
}
if(total>300_000_000)throw Error('Site exceeds 300 MB')
console.log('Pages assets:',total,'bytes')

const fs=require('fs');let s=fs.readFileSync('assemble.cjs','utf8');
const torah=`if(/^(Genesis|Exodus|Leviticus|Numbers|Deuteronomy)$/.test(BK.src)) for(const [he,en,cap] of [['רמב״ן','Ramban',110],['אבן עזרא','Ibn Ezra',60],['ספורנו','Sforno',60],['אור החיים','Or HaChaim',90],['כלי יקר','Kli Yakar',90],['זרע שמשון','Zera Shimshon',90]]) MEF.splice(1,0,[he,new RegExp('^'+en+'(, \\\\w+)? (on )?'+REF+' '),cap]);\n`;
s=s.replace('const CHAZAL=/^(',()=>torah+'const CHAZAL=/^(Midrash Tanchuma|Mekhilta|Sifra|Sifrei|Shemot Rabbah|Devarim Rabbah|Yalkut Shimoni on Torah|');
fs.writeFileSync('assemble.cjs',s);

# bash covers/rd.sh Book ch CAP : prints pasukim+sources without vowel marks
CAP=${3:-7000} node inline.cjs $1 $2 | node -e 'const t=require("fs").readFileSync(0,"utf8").replace(/[֑-ׇ]/g,"").replace(/־/g," ");const i=t.indexOf("PASUKIM:");console.log(t.slice(i))'

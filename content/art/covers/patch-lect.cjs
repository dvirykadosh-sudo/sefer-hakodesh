const fs=require('fs');let s=fs.readFileSync('oc-lect.sh','utf8');
s=s.replace('timeout 900 opencode run -m opencode/$M <',()=>'timeout 900 opencode run -m $FULL <');
s=s.replace('M=$1; tag=',()=>'M=$1; case $M in */*) FULL=$M;; *) FULL=opencode/$M;; esac; tag=');
// reject answers with stray foreign characters (seen in one free model)
s=s.replace("| tr -d '«»' > lect-$tag.new",()=>"| tr -d '«»' > lect-$tag.new\n    node -e 'process.exit(/[\\u3040-\\u9fff\\u0400-\\u04ff\\uac00-\\ud7af]/.test(require(\"fs\").readFileSync(process.argv[1],\"utf8\"))?0:1)' lect-$tag.new && : > lect-$tag.new");
fs.writeFileSync('oc-lect.new',s);

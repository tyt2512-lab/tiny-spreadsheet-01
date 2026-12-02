import {mkdirSync,readdirSync,readFileSync,writeFileSync} from 'node:fs';
const I=process.env.MAKEFUN_INPUT_DIR??'/input',O=process.env.MAKEFUN_OUTPUT_DIR??'/output';
const E=c=>({e:c}),e=v=>v!=null&&typeof v=='object'&&typeof v.e=='string';
const NUM_RE=/^\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/;
const N=v=>{if(typeof v=='number')return v;if(v==null)return 0;if(e(v))return v;if(typeof v=='boolean')return v?1:0;const m=NUM_RE.exec(v);return m?m[2]?+m[1]/100:+m[1]:E('#VALUE!');};
const Tx=v=>typeof v=='string'?v:v==null?'':e(v)?v:typeof v=='boolean'?(v?'TRUE':'FALSE'):String(Number(v.toPrecision(15)));
const Tb=v=>typeof v=='boolean'?v:e(v)?v:v==null?false:typeof v=='number'?v!=0:(v=v.toUpperCase())=='TRUE'?true:v=='FALSE'?false:E('#VALUE!');
const Wh=v=>e(v)?v:Math.trunc(v);
const Fn=x=>isFinite(x)?x:E('#NUM!');
const Rk=v=>typeof v=='number'?0:typeof v=='string'?1:2;
const Or=(a,b)=>{if(a==null)a=[0,'',false][Rk(b)];if(b==null)b=[0,'',false][Rk(a)];const x=Rk(a),y=Rk(b);if(x!=y)return x<y?-1:1;if(x==1){a=a.toLowerCase();b=b.toLowerCase();}return a<b?-1:a>b?1:0;};
const Lk=(v,l,t)=>{let f=-1;for(let k=0;k<l.length;k++){const x=l[k];if(x==null||e(x)||Rk(x)!=Rk(v))continue;const o=Or(x,v);if(t==0){if(o==0)return k;}else if(o*t<=0)f=k;else break;}return f;};
const Dy=(y,m,d)=>Date.UTC(y,m-1,d)/864e5+25569;
const Cv=s=>{const t=new Date((s-25569)*864e5);return[t.getUTCFullYear(),t.getUTCMonth()+1,t.getUTCDate()];};
const TK=/\s*(?:(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?[1-9]\d{0,2}(?::\$?[A-Z]\$?[1-9]\d{0,2})?)(?![A-Za-z0-9_.(])|([A-Za-z_][A-Za-z0-9_.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y;
const Rc=s=>[s.charCodeAt(0)-64,+s.slice(1)];
const Ct=(a,l,h)=>a.length<l||a.length>h?E('#VALUE!'):0;
function Ps(src,c,r){
const ts=[];let m,sl=false;TK.lastIndex=0;
while(m=TK.exec(src))ts.push(m);
let i=0;
const isOp=v=>ts[i]&&ts[i][5]===v;
const exp=v=>{if(!isOp(v))throw new Error('e');i++;};
const Pc=o=>({'^':5,'*':4,'/':4,'+':3,'-':3,'&':2,'=':1,'<':1,'>':1}[o[0]]||0);
const ex=p=>{let a=pct();while(ts[i]&&ts[i][5]){const o=ts[i][5],q=Pc(o);if(!q||q<p)break;i++;a=['b',o,a,ex(q+1)];}return a;};
const prim=()=>{
const t=ts[i++];
if(!t)throw new Error('e');
if(t[1]!==undefined)return ['l',+t[1]];
if(t[2]!==undefined)return ['l',t[2].slice(1,-1).replaceAll('""','"')];
if(t[3]!==undefined){
const s=t[3].replaceAll('$','').split(':'),p=Rc(s[0]),q=s[1]?Rc(s[1]):p;
const g=[Math.min(p[0],q[0]),Math.min(p[1],q[1]),Math.max(p[0],q[0]),Math.max(p[1],q[1])];
if(c>=g[0]&&c<=g[2]&&r>=g[1]&&r<=g[3])sl=true;
return ['g',g,!s[1]];
}
if(t[4]!==undefined){
const w=t[4].toUpperCase();
if(isOp('(')){i++;const a=[];while(!isOp(')')){a.push(ex(1));if(!isOp(','))break;i++;}exp(')');return ['f',w,a];}
if(w=='TRUE')return ['l',true];
if(w=='FALSE')return ['l',false];
return ['l',E('#NAME?')];
}
if(t[5]==='('){const u=ex(1);exp(')');return u;}
throw new Error('e');
};
const un=()=>isOp('-')?(i++,['n',un()]):isOp('+')?(i++,un()):prim();
const pct=()=>{let a=un();while(isOp('%')){i++;a=['b','/',a,['l',100]];}return a;};
const t=ex(1);
if(ts[i]!==undefined)throw new Error('e');
t.self=sl;
return t;
}
function Wb(text){
const M=new Map(),order=[];
for(const line of text.split('\n')){
if(!line)continue;
const [ref,s]=line.split('\t'),[c,r]=Rc(ref);
const x={ref,c,r,f:0};
if(s[0]=='='){x.f=true;order.push(x);try{x.a=Ps(s.slice(1),c,r);}catch{x.a=null;}}
else x.v=s[0]=="'"?s.slice(1):s=='TRUE'?true:s=='FALSE'?false:/^-?\d+(\.\d+)?$/.test(s)?+s:s;
M.set(r*32+c,x);
}
function Gt(c,r){
const x=M.get(r*32+c);
if(!x)return null;
if(!x.f)return x.v;
if(x.v!==undefined)return x.v;
if(x.b)return E('#CIRC!');
if(x.a==null||x.a.self){x.v=E(x.a==null?'#NAME?':'#CIRC!');return x.v;}
x.b=1;
x.v=Ev(x.a)??0;
x.b=0;
return x.v;
}
const Al=q=>{const o=[];for(let r=q[1];r<=q[3];r++)for(let c=q[0];c<=q[2];c++)o.push(Gt(c,r));return o;};
const Nm=a=>{const o=[];for(const n of a)for(const v of n[0]=='g'?Al(n[1]):[N(Ev(n))]){if(e(v))return v;if(typeof v=='number')o.push(v);}return o;};
const Sm2=a=>{const x=Nm(a);if(e(x))return x;let s=0;for(const v of x)s+=v;return[s,x.length];};
const Ex=(a,h)=>{const x=Nm(a);if(e(x))return x;let m=x.length?x[0]:0;for(const v of x)if(h?v>m:v<m)m=v;return m;};
function Sd(a,left){
const w=Ct(a,1,2);if(w)return w;
const t=Tx(Ev(a[0]));if(e(t))return t;
const n=a.length==2?Wh(N(Ev(a[1]))):1;
if(e(n))return n;
if(n<0)return E('#VALUE!');
return left?t.slice(0,n):n==0?'':t.slice(-n);
}
function Pt(a,k){
const w=Ct(a,1,1);if(w)return w;
let n=N(Ev(a[0]));if(e(n))return n;
n=Math.floor(n);
if(!(n>=61&&n<=2958465))return E('#NUM!');
return Cv(n)[k];
}
const F={
SUM:a=>{const y=Sm2(a);return e(y)?y:Fn(y[0]);},
AVERAGE:a=>{const y=Sm2(a);return e(y)?y:y[1]?Fn(y[0]/y[1]):E('#DIV/0!');},
MIN:a=>Ex(a,0),
MAX:a=>Ex(a,1),
COUNT:a=>{let n=0;for(const x of a){const g=x[0]=='g';for(const v of g?Al(x[1]):[Ev(x)]){if(typeof v=='number')n++;else if(!g&&(typeof v=='boolean'||typeof v=='string'&&!e(N(v))))n++;}}return n;},
IF:a=>{
const w=Ct(a,2,3);if(w)return w;
const c=Tb(Ev(a[0]));if(e(c))return c;
return c?Ev(a[1]):a.length==3?Ev(a[2]):false;
},
VLOOKUP:a=>{
const w=Ct(a,3,4);if(w)return w;
const v=Ev(a[0]);if(e(v))return v;
if(v==null)return E('#N/A');
if(a[1][0]!='g')return E('#VALUE!');
const q=a[1][1];
const col=Wh(N(Ev(a[2])));if(e(col))return col;
const ap=a.length==4?Tb(Ev(a[3])):true;if(e(ap))return ap;
if(col<1)return E('#VALUE!');
if(col>q[2]-q[0]+1)return E('#REF!');
const k=Lk(v,Al([q[0],q[1],q[0],q[3]]),ap?1:0);
if(k<0)return E('#N/A');
return Gt(q[0]+col-1,q[1]+k);
},
INDEX:a=>{
const w=Ct(a,2,3);if(w)return w;
if(a[0][0]!='g')return E('#VALUE!');
const q=a[0][1];
let row=Wh(N(Ev(a[1])));if(e(row))return row;
let col=1;
if(a.length==3){col=Wh(N(Ev(a[2])));if(e(col))return col;}
else if(q[1]==q[3]&&q[2]>q[0]){col=row;row=1;}
if(row<1||col<1)return E('#VALUE!');
if(row>q[3]-q[1]+1||col>q[2]-q[0]+1)return E('#REF!');
return Gt(q[0]+col-1,q[1]+row-1);
},
MATCH:a=>{
const w=Ct(a,2,3);if(w)return w;
const v=Ev(a[0]);if(e(v))return v;
if(v==null)return E('#N/A');
if(a[1][0]!='g')return E('#VALUE!');
const q=a[1][1];
let t=1;
if(a.length==3){t=Wh(N(Ev(a[2])));if(e(t))return t;t=Math.sign(t);}
if(q[1]!=q[3]&&q[0]!=q[2])return E('#N/A');
const k=Lk(v,Al(q),t);
return k<0?E('#N/A'):k+1;
},
CONCAT:a=>{let s='';for(const x of a)for(const v of x[0]=='g'?Al(x[1]):[Ev(x)]){const t=Tx(v);if(e(t))return t;s+=t;}return s;},
LEFT:a=>Sd(a,1),
RIGHT:a=>Sd(a,0),
LEN:a=>{
const w=Ct(a,1,1);if(w)return w;
const t=Tx(Ev(a[0]));return e(t)?t:t.length;
},
DATE:a=>{
const w=Ct(a,3,3);if(w)return w;
const p=a.map(x=>Wh(N(Ev(x))));for(const v of p)if(e(v))return v;
const y=p[0],m=p[1],d=p[2];
if(y<1900||y>9999)return E('#NUM!');
const mo=y*12+(m-1),yy=Math.floor(mo/12);
const s=Dy(yy,mo-yy*12+1,1)+(d-1);
if(!(s>=61&&s<=2958465))return E('#NUM!');
return s;
},
YEAR:a=>Pt(a,0),
MONTH:a=>Pt(a,1),
DAY:a=>Pt(a,2),
};
function Bn(op,a,b){
if(op=='&'){
const s=Tx(a);if(e(s))return s;
const t=Tx(b);return e(t)?t:s+t;
}
if(op[0]=='='||op[0]=='<'||op[0]=='>'){
if(e(a))return a;
if(e(b))return b;
const o=Or(a,b);
return op=='='?o==0:op=='<>'?o!=0:op=='<'?o<0:op=='>'?o>0:op=='<='?o<=0:o>=0;
}
const x=N(a);if(e(x))return x;
const y=N(b);if(e(y))return y;
if(op=='+'||op=='-'||op=='*')return Fn(op=='+'?x+y:op=='-'?x-y:x*y);
if(op=='/')return y==0?E('#DIV/0!'):Fn(x/y);
if(x==0&&y==0)return E('#NUM!');
if(x==0&&y<0)return E('#DIV/0!');
const p=x**y;
return p!=p?E('#NUM!'):Fn(p);
}
function Ev(n){
switch(n[0]){
case 'l':return n[1];
case 'g':return n[2]?Gt(n[1][0],n[1][1]):E('#VALUE!');
case 'f':{const f=F[n[1]];return f?f(n[2]):E('#NAME?');}
case 'n':{const x=N(Ev(n[1]));return e(x)?x:-x;}
case 'b':return Bn(n[1],Ev(n[2]),Ev(n[3]));
}
}
const Fm=v=>e(v)?v.e:typeof v=='boolean'?(v?'TRUE':'FALSE'):typeof v=='string'?JSON.stringify(v):''+v;
return order.map(x=>x.ref+'\t'+Fm(Gt(x.c,x.r))+'\n').join('');
}
for(const id of readdirSync(I)){
mkdirSync(`${O}/${id}`,{recursive:true});
writeFileSync(`${O}/${id}/values.txt`,Wb(readFileSync(`${I}/${id}/workbook.txt`,'utf8')));
}

/* Generador de códigos QR (modo byte, corrección M, versiones 1 a 9).
   Basado en el algoritmo estándar ISO/IEC 18004. Devuelve un SVG. */
(function(){
  var ECC_LEN=[0,10,16,26,18,24,16,18,22,22]; // codewords de corrección por bloque (nivel M)
  var BLOCKS=[0,1,1,1,2,2,4,4,4,5];          // número de bloques (nivel M)

  function rawModules(v){
    var r=(16*v+128)*v+64;
    if(v>=2){var n=Math.floor(v/7)+2;r-=(25*n-10)*n-55;if(v>=7)r-=36;}
    return r;
  }
  function dataCodewords(v){return Math.floor(rawModules(v)/8)-ECC_LEN[v]*BLOCKS[v];}
  function alignPos(v){
    if(v===1)return[];
    var n=Math.floor(v/7)+2,step=Math.ceil((v*4+4)/(n*2-2))*2,res=[6];
    for(var pos=v*4+10;res.length<n;pos-=step)res.splice(1,0,pos);
    return res;
  }
  function mul(x,y){var z=0;for(var i=7;i>=0;i--){z=(z<<1)^((z>>>7)*0x11D);z^=((y>>>i)&1)*x;}return z&255;}
  function rsDivisor(d){
    var r=[];for(var i=0;i<d-1;i++)r.push(0);r.push(1);
    var root=1;
    for(i=0;i<d;i++){
      for(var j=0;j<r.length;j++){r[j]=mul(r[j],root);if(j+1<r.length)r[j]^=r[j+1];}
      root=mul(root,2);
    }
    return r;
  }
  function rsRemainder(data,div){
    var r=div.map(function(){return 0;});
    data.forEach(function(b){
      var f=b^r.shift();r.push(0);
      div.forEach(function(c,i){r[i]^=mul(c,f);});
    });
    return r;
  }
  function bit(x,i){return((x>>>i)&1)!==0;}

  function encode(text,forceMask){
    var bytes=Array.from(new TextEncoder().encode(text)),v;
    for(v=1;v<=9;v++){if(4+8+bytes.length*8<=dataCodewords(v)*8)break;}
    if(v>9)throw new Error('Texto demasiado largo para el QR');
    var cap=dataCodewords(v)*8,bits=[];
    function push(val,len){for(var i=len-1;i>=0;i--)bits.push((val>>>i)&1);}
    push(4,4);push(bytes.length,8);bytes.forEach(function(b){push(b,8);});
    push(0,Math.min(4,cap-bits.length));
    push(0,(8-bits.length%8)%8);
    for(var pad=0xEC;bits.length<cap;pad^=0xEC^0x11)push(pad,8);
    var data=[];for(var i=0;i<bits.length;i+=8){var b=0;for(var j=0;j<8;j++)b=(b<<1)|bits[i+j];data.push(b);}

    // Bloques y corrección de errores, intercalados
    var nb=BLOCKS[v],el=ECC_LEN[v],raw=Math.floor(rawModules(v)/8),nShort=nb-raw%nb,shortLen=Math.floor(raw/nb);
    var blocks=[],div=rsDivisor(el),k=0;
    for(i=0;i<nb;i++){
      var dat=data.slice(k,k+shortLen-el+(i<nShort?0:1));k+=dat.length;
      var ecc=rsRemainder(dat,div);
      if(i<nShort)dat.push(0);
      blocks.push(dat.concat(ecc));
    }
    var all=[];
    for(i=0;i<blocks[0].length;i++)blocks.forEach(function(bl,j){if(i!==shortLen-el||j>=nShort)all.push(bl[i]);});

    // Matriz
    var size=v*4+17,m=[],fn=[];
    for(i=0;i<size;i++){m.push(new Array(size).fill(false));fn.push(new Array(size).fill(false));}
    function setF(x,y,d){m[y][x]=d;fn[y][x]=true;}
    for(i=0;i<size;i++){setF(6,i,i%2===0);setF(i,6,i%2===0);}
    [[3,3],[size-4,3],[3,size-4]].forEach(function(c){
      for(var dy=-4;dy<=4;dy++)for(var dx=-4;dx<=4;dx++){
        var d=Math.max(Math.abs(dx),Math.abs(dy)),x=c[0]+dx,y=c[1]+dy;
        if(x>=0&&x<size&&y>=0&&y<size)setF(x,y,d!==2&&d!==4);
      }
    });
    var ap=alignPos(v),n=ap.length;
    for(i=0;i<n;i++)for(j=0;j<n;j++){
      if((i===0&&j===0)||(i===0&&j===n-1)||(i===n-1&&j===0))continue;
      for(var dy=-2;dy<=2;dy++)for(var dx=-2;dx<=2;dx++)setF(ap[i]+dx,ap[j]+dy,Math.max(Math.abs(dx),Math.abs(dy))!==1);
    }
    function formatBits(mask){
      var d=(0<<3)|mask,rem=d; // nivel M = 00
      for(var i=0;i<10;i++)rem=(rem<<1)^((rem>>>9)*0x537);
      var b=((d<<10)|rem)^0x5412;
      for(i=0;i<=5;i++)setF(8,i,bit(b,i));
      setF(8,7,bit(b,6));setF(8,8,bit(b,7));setF(7,8,bit(b,8));
      for(i=9;i<15;i++)setF(14-i,8,bit(b,i));
      for(i=0;i<8;i++)setF(size-1-i,8,bit(b,i));
      for(i=8;i<15;i++)setF(8,size-15+i,bit(b,i));
      setF(8,size-8,true);
    }
    formatBits(0);
    if(v>=7){
      var rem=v;for(i=0;i<12;i++)rem=(rem<<1)^((rem>>>11)*0x1F25);
      var vb=(v<<12)|rem;
      for(i=0;i<18;i++){var a=size-11+i%3,c=Math.floor(i/3);setF(a,c,bit(vb,i));setF(c,a,bit(vb,i));}
    }
    // Datos en zigzag
    k=0;
    for(var right=size-1;right>=1;right-=2){
      if(right===6)right=5;
      for(var vert=0;vert<size;vert++)for(j=0;j<2;j++){
        var x=right-j,up=((right+1)&2)===0,y=up?size-1-vert:vert;
        if(!fn[y][x]&&k<all.length*8){m[y][x]=bit(all[k>>>3],7-(k&7));k++;}
      }
    }
    function maskFn(mk,x,y){
      switch(mk){
        case 0:return(x+y)%2===0;case 1:return y%2===0;case 2:return x%3===0;case 3:return(x+y)%3===0;
        case 4:return(Math.floor(x/3)+Math.floor(y/2))%2===0;case 5:return x*y%2+x*y%3===0;
        case 6:return(x*y%2+x*y%3)%2===0;default:return((x+y)%2+x*y%3)%2===0;
      }
    }
    function applyMask(mk){for(var y=0;y<size;y++)for(var x=0;x<size;x++)if(!fn[y][x]&&maskFn(mk,x,y))m[y][x]=!m[y][x];}
    function penalty(){
      var p=0,dark=0,x,y,run,c;
      for(y=0;y<size;y++){run=1;for(x=1;x<=size;x++){if(x<size&&m[y][x]===m[y][x-1])run++;else{if(run>=5)p+=run-2;run=1;}}}
      for(x=0;x<size;x++){run=1;for(y=1;y<=size;y++){if(y<size&&m[y][x]===m[y-1][x])run++;else{if(run>=5)p+=run-2;run=1;}}}
      for(y=0;y<size-1;y++)for(x=0;x<size-1;x++){c=m[y][x];if(c===m[y][x+1]&&c===m[y+1][x]&&c===m[y+1][x+1])p+=3;}
      for(y=0;y<size;y++)for(x=0;x<size;x++)if(m[y][x])dark++;
      p+=Math.floor(Math.abs(dark*20-size*size*10)/(size*size))*10;
      return p;
    }
    var best=0,bestP=Infinity;
    for(var mk=0;mk<8;mk++){applyMask(mk);formatBits(mk);var pp=penalty();if(pp<bestP){bestP=pp;best=mk;}applyMask(mk);}
    if(forceMask!=null)best=forceMask;
    applyMask(best);formatBits(best);
    return m;
  }

  window.qrMatrix=encode;
  window.qrSVG=function(text,label){
    var m=encode(text),s=m.length,d='';
    for(var y=0;y<s;y++)for(var x=0;x<s;x++)if(m[y][x])d+='M'+x+' '+y+'h1v1h-1z';
    return '<svg viewBox="-4 -4 '+(s+8)+' '+(s+8)+'" role="img" aria-label="'+(label||'QR')+'" shape-rendering="crispEdges"><rect x="-4" y="-4" width="'+(s+8)+'" height="'+(s+8)+'" fill="#fff"/><path d="'+d+'" fill="#02405A"/></svg>';
  };
})();

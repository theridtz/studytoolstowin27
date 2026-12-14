function art(i){
let c=document.createElement('canvas'); c.width=c.height=32;let g=c.getContext('2d'),D='#172248',W='#fff',Y='#ffcd39',P='#ff88ae',R='#d34c86',B='#437afa',L='#c5ebff'
function b(x,y,w,h,k=D){g.fillStyle=k;g.fillRect(x,y,w,h)}
function shape(x,y,a,k,t=2){for(let [j,w] of a.entries())b(x-w,y+j*t,w*2,t,k)}
function star(x,y,k){b(x-2,y,5,1,k);b(x,y-2,1,5,k);b(x-1,y-1,3,3,k)}
if(i===0){
for(let m=0;m<2;m++){g.save();if(m){g.translate(32,0);g.scale(-1,1)}
shape(11,5,[4,6,7,9,9,10,10,10,9,7,5],D);shape(11,7,[3,5,6,7,7,8,8,7,5],P)
b(14,8,1,16,R);b(6,20,2,3,R);b(8,22,6,2,R);b(4,17,3,2,R);b(7,15,2,3,R);b(9,13,3,2,R);b(11,10,2,4,R);b(10,19,2,3,R);b(5,12,2,3,W);b(7,10,2,2,W);b(10,8,2,1,W);b(14,15,1,3,D);g.restore()}
star(4,6,Y);star(27,27,W);star(25,3,W)
}else if(i===1){shape(16,4,[4,7,9,10,10,10,9,8,6,6,6,5,3],D);shape(16,6,[4,6,8,8,8,7,6,4],Y);shape(16,6,[4,6,7,7,6,5],'#ffe86c');b(10,10,2,4,W);b(12,8,3,2,W);b(12,22,8,2,L);b(12,25,8,1,B);b(14,27,4,1,L);for(let x of [12,18])b(x,14,2,3,'#bd651a');b(14,17,4,2,'#bd651a');b(15,19,2,3,'#bd651a');star(4,6,Y);star(27,22,W);b(27,12,4,2,Y);b(1,14,4,2,Y);b(15,0,2,3,Y)
}else if(i===2){b(5,4,21,25);b(7,3,17,27);b(7,5,17,22,'#ff6147');b(8,25,16,3,W);b(8,24,16,1);b(9,5,1,19,'#b33849');b(12,8,10,8,W);b(14,10,6,1);b(14,13,4,1);for(let y=7;y<23;y+=4)b(3,y,5,2);for(let j=0;j<13;j++){b(17+j,25-j,4,5);if(j>1&&j<11)b(18+j,26-j,2,3,Y)}b(16,28,2,3);star(28,5,Y);star(3,27,W)
}else{b(10,2,12,4);b(12,5,8,10);b(14,4,4,12,W);for(let j=0;j<9;j++){b(11-j,14+j,10+2*j,6);b(13-j,14+j,6+2*j,4,j<3?W:B)}b(5,27,22,2);b(8,21,3,3,W);b(17,19,2,2,L);star(25,9,B);star(6,6,'#14b7cc')}
return '<img alt="" class=sprite src="'+c.toDataURL()+'">'} 

import'#g'
{
let
data={}
const{
  student: {
    age = ''
  } = {}
} = data
eq(age,'')
}
///immutable设置DOM树中的一个值,长写法
let
customer={}
if (customer.details) {
    customer.details.car = { make: 'Toyota' };
} else {
    customer.details = { car: { make: 'Toyota' } };
}
eq(customer.details.car.make,'Toyota')
///短/ logical nullish assignment, the short form of x = x ?? y:
customer={}
,(customer.details ??= {}).car = { make: 'Toyota' }; 
eq(customer.details.car.make,'Toyota')
///It also works nice with chaining, e.g.
customer={}
,((customer.details ??= {}).car ??= {}).make = 'Toyota'; 
eq(customer.details.car.make,'Toyota')


///复合object initializer and destructor
///这种‘对象+数组复合体’会在正则匹配时产生
let a
a=Object.assign('abc'.split(''),{i:1,n:2.3})
eq(inspect(a),`['a','b','c',i:1,n:2.3]`)
eq(a,Object.assign('abc'.split(''),{i:1,n:2.3}))
as(a!=Object.assign('abc'.split(''),{i:1,n:2.3}))
as(a!==Object.assign('abc'.split(''),{i:1,n:2.3}))
const assert=await import('assert')
assert.notEqual(a,Object.assign('abc'.split(''),{i:1,n:2.3}))
assert.notStrictEqual(a,Object.assign('abc'.split(''),{i:1,n:2.3}))
assert.deepEqual(a,Object.assign('abc'.split(''),{i:1,n:2.3}))
///deepStrictEqual allows first level not same reference
assert.deepStrictEqual(a,Object.assign('abc'.split(''),{i:1,n:2.3}))
{
	eq(inspect(a),`['a','b','c',i:1,n:2.3]`)
	let i,n,r,s,t,u
	u={0:r,1:s,2:t,i,n}=a
	eq([r,s,t,i,n],['a','b','c',1,2.3])
	,{...r}=a
	eq(r,{'0':'a','1':'b','2':'c',i:1,n:2.3})
	r=[...a]
	eq(r,['a','b','c'])
	,[...r]=a
	eq(r,['a','b','c'])
}
///Destruct array注意
{
	///使用destruct数组语法时 custom properties会被忽略 会消失
	var{i}=a
	eq(i,1)
	var[...{length,i}]=a
	eq([length,i],[3,undefined])
	
	///数组一直在被隐含重建
	eq(a.length,3)
	var[u,...{length}]=a
	eq([u,length],['a',2])
	var[u,v,...{length}]=a
	eq([u,v,length],['a','b',1])
}
{
	let b,c,d,e,i;0
	,{i,...b}=a
	eq(b,{'0':'a','1':'b','2':'c',n:2.3})
	///注意 此时b已经不是数组
	as(a instanceof Array)
	as(!(b instanceof Array))
	eq(b[0],'a')
	eq([...a],['a','b','c'])
	throws(()=>[...b],/TypeError: b is not iterable/)
}
{
	///用链赋值 (穿透赋值/贯穿赋值)
	let i,n,r,s,t,u,v
	r=[s,t,...u]={i,n,...v}=a
	eq([i,n,r,s,t,u,v],[1,2.3,a,'a','b',['c'],{'0':'a','1':'b','2':'c'}])
}
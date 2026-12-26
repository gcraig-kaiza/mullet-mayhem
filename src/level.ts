export const level = {
 width: 4800, ground: 460,
 platforms: [{x:530,y:380,w:130},{x:745,y:320,w:120},{x:938,y:408,w:86},{x:1160,y:370,w:130},{x:1510,y:340,w:150},{x:1930,y:380,w:140},{x:2300,y:355,w:130},{x:2535,y:380,w:240},{x:2770,y:365,w:140},{x:3180,y:360,w:160},{x:3610,y:380,w:115},{x:4080,y:355,w:140}],
 trenches: [{x:930,w:100},{x:2110,w:110},{x:3410,w:120}],
 items: [
  {id:'clip1',kind:'clipboard',x:310,y:420},{id:'clip2',kind:'clipboard',x:530,y:340},{id:'clip3',kind:'clipboard',x:745,y:280},{id:'clip4',kind:'clipboard',x:1180,y:330},{id:'clip5',kind:'clipboard',x:1510,y:300},{id:'clip6',kind:'clipboard',x:1930,y:340},{id:'clip7',kind:'clipboard',x:2300,y:315},{id:'clip8',kind:'clipboard',x:2770,y:325},{id:'clip9',kind:'clipboard',x:3170,y:320},{id:'clip10',kind:'clipboard',x:3610,y:340},{id:'clip11',kind:'clipboard',x:4070,y:315},{id:'clip12',kind:'clipboard',x:4540,y:420},
  {id:'cert1',kind:'certificate',x:800,y:220},{id:'cert2',kind:'certificate',x:3240,y:245},{id:'coffee1',kind:'coffee',x:1310,y:420},{id:'coffee2',kind:'coffee',x:3800,y:420},{id:'roll1',kind:'roll',x:2530,y:420},{id:'roll2',kind:'roll',x:4240,y:420}
 ] as const,
 defects: [{id:'d1',x:670,kind:'crack'},{id:'d2',x:1400,kind:'bolts'},{id:'d3',x:2040,kind:'rebar'},{id:'d4',x:2960,kind:'misaligned'},{id:'d5',x:3950,kind:'workmanship'}],
 hazards: [{x:1680,kind:'barrier'},{x:2480,kind:'excavator'},{x:3060,kind:'pipe'},{x:3790,kind:'debris'},{x:4325,kind:'barrier'}] as const, checkpoints:[{x:805,spawnX:815},{x:1800,spawnX:1810},{x:3575,spawnX:3585}], finish:4700
};
export const totalClips = level.items.filter(i=>i.kind === 'clipboard').length;

// Shared finite, bounded, step-aligned numeric conversion (HTML step base = min).
export function boundedNumber(value,{min=-Number.MAX_SAFE_INTEGER,max=Number.MAX_SAFE_INTEGER,step=1,fallback=0}={}) {
    let n=typeof value==='number'?value:typeof value==='string'&&value.trim()!==''?Number(value):NaN;
    if(!Number.isFinite(n))n=Number.isFinite(fallback)?fallback:0;
    n=Math.max(min,Math.min(max,n));
    if(Number.isFinite(step)&&step>0){const base=Number.isFinite(min)&&min!==-Number.MAX_SAFE_INTEGER?min:0;n=base+Math.round((n-base)/step)*step;}
    return Math.max(min,Math.min(max,Number(n.toFixed(10))));
}

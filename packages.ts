export const PACKAGES=[{rupees:100,tokens:100},{rupees:250,tokens:260},{rupees:500,tokens:540},{rupees:1000,tokens:1100}] as const;
export function packageFor(amount:number){return PACKAGES.find(p=>p.rupees===amount);}

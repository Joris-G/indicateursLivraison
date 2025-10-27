import { Pipe, PipeTransform } from '@angular/core';


@Pipe({ name: 'revenueSize', pure: true })
export class TailleChiffreAffairePipe implements PipeTransform {
// Map revenue to diameter in rem (min..max)
transform(revenue: number | null | undefined, minRem = 0.4, maxRem = 1.6, maxRevenue = 1000): string {
if (!revenue || revenue <= 0) return `${minRem}rem`;
const capped = Math.min(revenue, maxRevenue);
const t = capped / maxRevenue; // 0..1
const size = minRem + (maxRem - minRem) * t;
return `${Number(size.toFixed(3))}rem`;
}
}
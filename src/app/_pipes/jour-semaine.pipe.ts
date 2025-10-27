import { Pipe, PipeTransform } from '@angular/core';


@Pipe({ name: 'weekday', pure: true })
export class JourSemainePipe implements PipeTransform {
transform(dateIso: string | Date): string {
const d = new Date(dateIso);
return d.toLocaleDateString(undefined, { weekday: 'short' }); // ex: "Mon"
}
}
import { Directive, HostBinding, Input, input, OnInit } from '@angular/core';
import { CaseJour } from '../_components/case-jour/case-jour.component';

@Directive({
  selector: '[appIsWorkday]',
})
export class IsWorkday implements OnInit{
  // day = input.required<CaseJour>({alias:'appIsWorkday'})
  @Input('appIsWorkday') day?: CaseJour;

  @HostBinding('class.notWorkday')
  get isWorkday(): boolean {
    console.log("hello");
    return true;
  }


  ngOnInit() {
    console.log("Directive initialized");
  }
}

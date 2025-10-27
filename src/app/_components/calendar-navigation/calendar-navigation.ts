import { Component, model} from '@angular/core';

@Component({
  selector: 'app-calendar-navigation',
  imports: [],
  templateUrl: './calendar-navigation.html',
  styleUrl: './calendar-navigation.scss'
})
export class CalendarNavigation {
  dateChange = model<Date>();

  previousMonth() {
    this.dateChange.update(date => {
      if(!date)return;
    const newDate = new Date(date);
    newDate.setMonth(newDate.getMonth() - 1);
    return newDate;
    });
  }
  
  nextMonth() {
    this.dateChange.update((date) => {
      if(!date)return;
      const newDate = new Date(date);
      newDate.setMonth(newDate.getMonth() + 1);
      return newDate;
    });
  }
}

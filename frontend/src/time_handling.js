export function getCalenderWeekFromDay(year,month,day){
  let date = new Temporal.PlainDate(year,month,day)
  let calenderWeek = date.weekOfYear
    let new_year = year
  if(calenderWeek == 1 && month==12){
    new_year += 1
  }
  return {
    calenderWeek: calenderWeek,
    year: new_year
  }
}
export function getCalenderWeekStart(year,week){
  //console.log("-------")
  const jan_first = new Temporal.PlainDate(year, 1, 1);
  const first_kw = jan_first.subtract({days: (jan_first.dayOfWeek -1)})
  const current_kw = first_kw.add({days:(week-1)*7})

  const userTimeZone = Temporal.Now.timeZoneId(); // Erkennt autom. die System-Zeitzone
  const zonedDateTime = current_kw.toZonedDateTime(userTimeZone);

  const utcInstant = zonedDateTime.toInstant();
  return utcInstant.epochMilliseconds
}

export function getCurrentCalenderWeek(){
  let date = new Date()
  return getCalenderWeekFromDay(
    date.getFullYear(),
    date.getMonth()+1,
    date.getDate()
  )
}
export function getDateString(timestamp){
  let date = new Date(timestamp)
  return date.toLocaleString(undefined,{
      year:"numeric",
      month:"2-digit",
      day:"2-digit"
  })
}

export function getTimeLengthString(duration){
  let seconds = Math.floor(duration/1000)
  let minutes = Math.floor(seconds/60) % 60
  let hours = Math.floor(seconds/60/60)
  minutes = minutes.toString().padStart(2,"0")
  hours = hours.toString().padStart(2,"0")
  return hours+":"+minutes
}
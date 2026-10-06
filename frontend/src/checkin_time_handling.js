export function geet_work_metrics(checkins){
    if(checkins.length == 0) return {
        start: null,
        end: null,
        break: 0,
        worked: 0
    }
    let last_checkin_entry = checkins.slice(-1)[0]
    let last_checkin_state = last_checkin_entry.Checkin
    
    let timestamp_start = checkins[0].Timestamp

    let timestamp_end = last_checkin_entry.Timestamp

    if(last_checkin_state) timestamp_end = null
    if(!(checkins[0].Checkin)) timestamp_start = null
    let time_worked = 0
    let time_break = 0

    let prev_checkin_state = null
    let prev_timestamp = null
    checkins.forEach(element => {
        if(prev_checkin_state == null){
            prev_checkin_state = element.Checkin
            prev_timestamp = element.Timestamp
            return
        }
        if(prev_checkin_state != element.Checkin){
            let timespan = element.Timestamp-prev_timestamp
            if(element.Checkin){
                time_break += timespan
            }else{
                time_worked += timespan
            }

            prev_checkin_state = element.Checkin
            prev_timestamp = element.Timestamp
        }
    });

    return {
        start: timestamp_start,
        end: timestamp_end,
        break: time_break,
        worked: time_worked
    }
}
export function generate_timeframe(start,end){
    if(start == null && end == null) return "N/A"
    let start_string = ""
    let end_string = ""
    if(start == null){
        start_string = "N/A"
    }else{
        let timestamp_start = new Date(start)
        start_string = timestamp_start.toLocaleString(undefined,{
            hour:"2-digit",
            minute:"2-digit"
        })
    }
    if(end == null){
        end_string = "jetzt"
    }else{
        let timestamp_end = new Date(end)
        end_string = timestamp_end.toLocaleString(undefined,{
            hour:"2-digit",
            minute:"2-digit"
        })
    }
    return start_string + " - " + end_string

    
}
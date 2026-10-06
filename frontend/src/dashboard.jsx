import * as React from 'react';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { LocalizationProvider } from '@mui/x-date-pickers';

import { getJWT } from './state'

import {get_userid, get_checkins} from './api'
import {CalenderWeekUI} from './CalenderWeekUI'

import {StyledTable,StyledTableCell,StyledTableRow} from './StyledTable'

import {getCalenderWeekFromDay, getCalenderWeekStart, getDateString, getCurrentCalenderWeek} from './time_handling'
import {geet_work_metrics,generate_timeframe} from './checkin_time_handling'

async function load_table(setRows,timestamp){
    let JWT = getJWT()
    let uid = await get_userid(JWT)
    let checkins = await get_checkins(JWT,timestamp,uid)
    let row = 0;
    let rows = []
    checkins.forEach(element => {
        let timestamp_obj = new Date(element.Timestamp)
        if(!rows[row]){
            rows[row] = {
                start: "-",
                end: "-"
            }
        }
        if(element.Checkin){
            rows[row]["start"] = timestamp_obj.toLocaleString(undefined,{
                hour:"2-digit",
                minute:"2-digit"
            })
        }else{
            rows[row]["end"] = timestamp_obj.toLocaleString(undefined,{
                hour:"2-digit",
                minute:"2-digit"
            })
            row++;
        }
    })
    setRows(rows)
}

async function loadWeekOverview(year,calenderWeek,setWeekOverviewRows){
  let calenderweek_start = getCalenderWeekStart(year,calenderWeek)
  const weekdays = ["Montag","Dienstag","Mittwoch","Donnerstag","Freitag"]
  const day = 24 * 60 * 60 * 1000
  let temp_weekOverviewRows = []
  let JWT = getJWT()
  let user_ID = await get_userid(JWT)
  for(let i=0;i<5;i++){
    let checkins = await get_checkins(JWT,calenderweek_start+day*i,user_ID)
    let metrics = geet_work_metrics(checkins)
    temp_weekOverviewRows.push({
      day: weekdays[i],
      timeframe: generate_timeframe(metrics.start,metrics.end),
      break: Math.round(metrics.break / 1000 / 60) + " min",
      worked: Math.round(metrics.worked / 1000 / 60 / 60) + " h",
    })
  }
  setWeekOverviewRows(temp_weekOverviewRows)
}

export function Dashboard(){
    
    const [date, setDate] = React.useState(null);
    const [rows, setRows] = React.useState([])

    const [weekOverviewRows, setWeekOverviewRows] = React.useState([])
    React.useEffect(()=>{
        let calenderweek = getCurrentCalenderWeek()
        loadWeekOverview(calenderweek.year,calenderweek.calenderWeek,setWeekOverviewRows)
        //let current_date = new Date()
        //let date = new Date(current_date.getFullYear(),current_date.getMonth(),current_date.getDate(),0,0,0,0)
        //load_table(setRows,calenderweek_start);
    },[])
    return <>
    <LocalizationProvider dateAdapter={AdapterDayjs}>
        <CalenderWeekUI onChange={(year,week)=>{
          loadWeekOverview(year,week,setWeekOverviewRows)
        }}></CalenderWeekUI>
    </LocalizationProvider>
    <StyledTable headers={["Tag","Zeitraum","Pause","Arbeit"]}>
      {weekOverviewRows.map((row) => (
        <StyledTableRow key={row.name}>
          <StyledTableCell align="center">{row.day}</StyledTableCell>
          <StyledTableCell align="center">{row.timeframe}</StyledTableCell>
          <StyledTableCell align="center">{row.break}</StyledTableCell>
          <StyledTableCell align="center">{row.worked}</StyledTableCell>
        </StyledTableRow>
      ))}
    </StyledTable>
    {/*
    <StyledTable headers={["kommen","gehen"]}>
      {rows.map((row) => (
        <StyledTableRow key={row.name}>
          <StyledTableCell align="center">{row.start}</StyledTableCell>
          <StyledTableCell align="center">{row.end}</StyledTableCell>
        </StyledTableRow>
      ))}
    </StyledTable>*/}
    </>
    
}
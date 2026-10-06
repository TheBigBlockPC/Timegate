import * as React from 'react';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { LocalizationProvider } from '@mui/x-date-pickers';

import { getJWT } from './state'

import {get_userid, get_checkins} from './api'
import {CalenderWeekUI} from './CalenderWeekUI'

import {StyledTable,StyledTableCell,StyledTableRow} from './StyledTable'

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

export function Dashboard(){
    
    const [date, setDate] = React.useState(null);
    const [rows, setRows] = React.useState([])
    React.useEffect(()=>{
        let current_date = new Date()
        let date = new Date(current_date.getFullYear(),current_date.getMonth(),current_date.getDate(),0,0,0,0)
        load_table(setRows,date.getTime());
    },[])
    return <>
    <LocalizationProvider dateAdapter={AdapterDayjs}>
        <CalenderWeekUI></CalenderWeekUI>
    </LocalizationProvider>
    <StyledTable headers={["kommen","gehen"]}>
      {rows.map((row) => (
        <StyledTableRow key={row.name}>
          <StyledTableCell align="center">{row.start}</StyledTableCell>
          <StyledTableCell align="center">{row.end}</StyledTableCell>
        </StyledTableRow>
      ))}
    </StyledTable>
    </>
    
}
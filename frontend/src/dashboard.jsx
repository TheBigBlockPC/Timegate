import * as React from 'react';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { LocalizationProvider } from '@mui/x-date-pickers';

import { getJWT } from './state'

import {get_userid, get_checkins} from './api'
import {CalenderWeekUI} from './CalenderWeekUI'

import {StyledTable,StyledTableCell,StyledTableRow} from './StyledTable'

import {getCalenderWeekStart, getCurrentCalenderWeek,getTimeLengthString} from './time_handling'
import {geet_work_metrics,generate_timeframe} from './checkin_time_handling'
import IconButton from '@mui/material/IconButton';
import InfoIcon from '@mui/icons-material/Info';

import {CheckinTimelineComponent} from './Timeline'

import Box from '@mui/material/Box';

import Typography from '@mui/material/Typography';

import Stack from '@mui/material/Stack';
async function loadWeekOverview(year,calenderWeek,setWeekOverviewRows,setTotalTimeWorkedWeekly){
  let calenderweek_start = getCalenderWeekStart(year,calenderWeek)
  const weekdays = ["Montag","Dienstag","Mittwoch","Donnerstag","Freitag"]
  const hour = 60 * 60 * 1000
  const day = 24 * hour
  let temp_weekOverviewRows = []
  let JWT = getJWT()
  let user_ID = await get_userid(JWT)
  let totalTimeWorkedWeekly = 0;
  for(let i=0;i<5;i++){
    let timestamp = calenderweek_start+day*i
    let checkins = await get_checkins(JWT,timestamp,user_ID)
    let metrics = geet_work_metrics(checkins)
    totalTimeWorkedWeekly += metrics.worked// - hour * 8
    temp_weekOverviewRows.push({
      day: weekdays[i],
      timeframe: generate_timeframe(metrics.start,metrics.end),
      break: Math.round(metrics.break / 1000 / 60) + " min",
      worked: Math.round(metrics.worked / 1000 / 60 / 60) + " h",
      timestamp:timestamp
    })
  }
  setWeekOverviewRows(temp_weekOverviewRows)
  setTotalTimeWorkedWeekly(totalTimeWorkedWeekly)
}

export function Dashboard(){

    const [checkins,setCheckins] = React.useState([])
    const [weekdayTitle,setWeekdayTitle] = React.useState(null)

    const [totalTimeWorkedWeekly, setTotalTimeWorkedWeekly] = React.useState(0)
    const [weekOverviewRows, setWeekOverviewRows] = React.useState([])
    React.useEffect(()=>{
        let calenderweek = getCurrentCalenderWeek()
        loadWeekOverview(calenderweek.year,calenderweek.calenderWeek,setWeekOverviewRows,setTotalTimeWorkedWeekly)
    },[])
    return <Stack spacing={2} direction="column">
    <Typography variant="h1" gutterBottom>
      Wochenübersicht
    </Typography>
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <Box
      sx={{
        borderRadius: 1,
        bgcolor: 'action.hover',
      }}
      >
          <CalenderWeekUI onChange={(year,week)=>{
            loadWeekOverview(year,week,setWeekOverviewRows,setTotalTimeWorkedWeekly)
          }}></CalenderWeekUI>
        </Box>
    </LocalizationProvider>
    <StyledTable headers={["Tag","Zeitraum","Pause","Arbeit"]}>
      {weekOverviewRows.map((row) => (
        <StyledTableRow key={row.name}>
          <StyledTableCell align="center">
            {row.day}
            <IconButton 
              aria-label={"Tagesansicht "+row.day}
              variant="contained"
              onClick={async ()=>{
                let JWT = getJWT()
                let user_ID = await get_userid(JWT)
                let checkins_data = await get_checkins(JWT,row.timestamp,user_ID)
                setCheckins(checkins_data)
                setWeekdayTitle(row.day)
                //row.timestamp
              }}>
              <InfoIcon />
            </IconButton>
          </StyledTableCell>
          <StyledTableCell align="center">{row.timeframe}</StyledTableCell>
          <StyledTableCell align="center">{row.break}</StyledTableCell>
          <StyledTableCell align="center">{row.worked}</StyledTableCell>
        </StyledTableRow>
      ))}
    </StyledTable>
    <span>{"Wochenarbeitszeit: "+getTimeLengthString(totalTimeWorkedWeekly)}</span>
    {(weekdayTitle != null) ? <Box
    sx={{
      borderRadius: 1,
      bgcolor: 'action.hover',
    }}
    >
      <Typography variant="h1" gutterBottom align='center'>
        {"Tagesübersicht "+weekdayTitle}
      </Typography>
      <CheckinTimelineComponent checkins={checkins}></CheckinTimelineComponent>
    </Box>:undefined}
    </Stack>
    
}
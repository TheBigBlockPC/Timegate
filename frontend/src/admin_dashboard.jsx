import * as React from 'react';
import { getJWT } from './state'
import CircleIcon from '@mui/icons-material/Circle';
import { get_checkins, get_users } from './api';

import {StyledTable,StyledTableCell,StyledTableRow} from './StyledTable'

import IconButton from '@mui/material/IconButton';
import InfoIcon from '@mui/icons-material/Info';
import Box from '@mui/material/Box';

import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';

import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Alert from '@mui/material/Alert';

import downloadFile from './download';
async function load_table(setRows){
  let JWT = getJWT()
  let users = await get_users(JWT)

  let rows = []

  let current_date = new Date()
  let date = new Date(current_date.getFullYear(),current_date.getMonth(),current_date.getDate(),0,0,0,0)
        
  for(let i=0;i < users.length;i++){
    let user_entry = users[i]
    let checkins = await get_checkins(JWT,date.getTime(),user_entry.UserID)
    if(checkins.length == 0){
      rows.push({
        name: user_entry.Name,
        timeframe: "N/A",
        present:false
      })
      continue
    }
    let last_checkin_entry = checkins.slice(-1)[0]
    let last_checkin_state = last_checkin_entry.Checkin
    
    let timestamp_start = new Date(checkins[0].Timestamp)

    let timestamp_end = new Date(last_checkin_entry.Timestamp)

    let timeframe_start_string = timestamp_start.toLocaleString(undefined,{
        hour:"2-digit",
        minute:"2-digit"
    })
    let timeframe_end_string = timestamp_end.toLocaleString(undefined,{
        hour:"2-digit",
        minute:"2-digit"
    })
    rows.push({
      name: user_entry.Name,
      timeframe: (
        (checkins[0].Checkin ? timeframe_start_string : "N/A") + 
        " - " +
        (last_checkin_state ? "jetzt" : timeframe_end_string)
      ),
      present:last_checkin_state
    })
  }
  setRows(rows)
}
export function AdminDashboard(){
    //const [date, setDate] = React.useState(null);
    const [rows, setRows] = React.useState([])
    React.useEffect(()=>{
      load_table(setRows)
        //let current_date = new Date()
        //let date = new Date(current_date.getFullYear(),current_date.getMonth(),current_date.getDate(),0,0,0,0)
        //load_table(setRows,date.getTime());
    },[])
    return <Stack spacing={2} direction="column">
      <StyledTable headers={["Name","Anwesend","Zeitraum"]}>
        {rows.map((row) => (
          <StyledTableRow key={row.name}>
            <StyledTableCell align="center">
              {row.name}
              
              <IconButton onClick={()=>{}}>
                <InfoIcon />
              </IconButton>
            </StyledTableCell>
            <StyledTableCell align="center">
              <CircleIcon sx={{ color: row.present ? '#00ff00' : '#ff0000' }}/>
            </StyledTableCell>
            <StyledTableCell align="center">{row.timeframe}</StyledTableCell>
          </StyledTableRow>
        ))}
      </StyledTable>
      <Box
      sx={{
        borderRadius: 1,
        bgcolor: 'action.hover',
      }}
      >
        <Stack spacing={2} direction="column">
          <LocalizationProvider dateAdapter={AdapterDayjs}>
            <Stack spacing={2} direction="row">
              <DatePicker label="start" />
              <DatePicker label="ende" />
              <Button variant="outlined" onClick={()=>{
                //downloadFile("http://localhost:5173/")
              }}>Exportieren</Button>
            </Stack>
          </LocalizationProvider>
          {/*<Alert severity="error">
            This is a filled error Alert.
          </Alert>*/}
        </Stack>
      </Box>
    </Stack>
    
}
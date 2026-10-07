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
import Typography from '@mui/material/Typography';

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
        present:false,
        uid: user_entry.UserID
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
      present:last_checkin_state,
      uid: user_entry.UserID
    })
  }
  setRows(rows)
}
function Export({name,uid}){
  const [start, setStart] = React.useState(null)
  const [end, setEnd] = React.useState(null)
  const [error, setError] = React.useState(null)
  return <LocalizationProvider dateAdapter={AdapterDayjs}>
    <Stack spacing={2} direction="column">
      <Typography variant="h1" gutterBottom>
        {"Person: "+name}
      </Typography>
      <Stack spacing={2} direction="row">
        <DatePicker label="start" onChange={(timestamp)=>{ setStart(timestamp.toDate().getTime()) }}/>
        <DatePicker label="ende" onChange={(timestamp)=>{ setEnd(timestamp.toDate().getTime()) }}/>
        <Button variant="outlined" onClick={()=>{
          const second = 1000
          const minute = second * 60
          const hour = minute * 64
          setError(null)
          if(uid == null){
            setError("keine Person gewählt")
            return
          }
          if(start == null){
            setError("kein Startdatum gewählt")
            return
          }
          if(end == null){
            setError("kein Enddatum gewählt")
            return
          }
          if(end < start){
            setError("Enddatum ist vor dem Startdatum")
            return
          }
          let download_URL = new URL("http://192.168.61.92:3000/api/export/download")
          download_URL.searchParams.append("start",start)
          download_URL.searchParams.append("end",end + 23*hour + 59*minute)
          download_URL.searchParams.append("uid",uid)
          downloadFile(download_URL.toString())
        }}>Exportieren</Button>
      </Stack>
      {
        (error != null) ? <Alert severity="error">{error}</Alert> : undefined
      }
    </Stack>
  </LocalizationProvider>
}
export function AdminDashboard(){
    //const [date, setDate] = React.useState(null);
    const [rows, setRows] = React.useState([])
    const [selectedName, setSelectedName] = React.useState(null)
    const [selectedUid, setSelectedUid] = React.useState(null)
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
              
              <IconButton onClick={()=>{
                setSelectedName(row.name)
                setSelectedUid(row.uid)
              }}>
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
          <Export name={selectedName} uid={selectedUid}></Export>
          {/*<Alert severity="error">
            This is a filled error Alert.
          </Alert>*/}
        </Stack>
      </Box>
    </Stack>
    
}
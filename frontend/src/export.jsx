import * as React from 'react';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';

import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Alert from '@mui/material/Alert';
import Typography from '@mui/material/Typography';

import downloadFile from './download';

import { getJWT } from './state'

export function Export({name,uid}){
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
          let JWT = getJWT()
          download_URL.searchParams.append("start",start)
          download_URL.searchParams.append("end",end + 23*hour + 59*minute)
          download_URL.searchParams.append("uid",uid)
          download_URL.searchParams.append("token",JWT)
          downloadFile(download_URL.toString())
        }}>Exportieren</Button>
        
      </Stack>
      {
        (error != null) ? <Alert severity="error">{error}</Alert> : undefined
      }
    </Stack>
  </LocalizationProvider>
}
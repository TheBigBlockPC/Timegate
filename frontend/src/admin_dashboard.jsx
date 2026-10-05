import * as React from 'react';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers';
import { styled } from '@mui/material/styles';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell, { tableCellClasses } from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Paper from '@mui/material/Paper';
import { getJWT } from './state'
import CircleIcon from '@mui/icons-material/Circle';
import Chip from '@mui/material/Chip';
import Icon from '@mui/material/Icon';
import Stack from '@mui/material/Stack';
import { green } from '@mui/material/colors';

const StyledTableCell = styled(TableCell)(({ theme }) => ({
  [`&.${tableCellClasses.head}`]: {
    backgroundColor: theme.palette.common.black,
    color: theme.palette.common.white,
  },
  [`&.${tableCellClasses.body}`]: {
    fontSize: 14,
  },
}));

const StyledTableRow = styled(TableRow)(({ theme }) => ({
  '&:nth-of-type(odd)': {
    backgroundColor: theme.palette.action.hover,
  },
  // hide last border
  '&:last-child td, &:last-child th': {
    border: 0,
  },
}));
/*
let rows = [
    {name: "test", timeframe:"07:00 - Jetzt", present:true},
    {name: "test", timeframe:"07:00 - Jetzt", present:false}
]*/
const API_base = "http://192.168.61.92:3000/api"
async function load_table(setRows){
  let JWT = getJWT()
  let users_res = await fetch(`${API_base}/get_users`, {
      cache: "no-store",
      method: "GET",
      headers: {
          "Content-Type": "application/json",
          'Authorization': 'Bearer '+JWT
      }
  })
  let users = await users_res.json()

  let rows = []

  let current_date = new Date()
  let date = new Date(current_date.getFullYear(),current_date.getMonth(),current_date.getDate(),0,0,0,0)
        
  for(let i=0;i < users.length;i++){
    let user_entry = users[i]
    let checkins_res = await fetch(`${API_base}/checkins`, {
        cache: "no-store",
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            'Authorization': 'Bearer '+JWT
        },
        body: JSON.stringify({
            timestamp: date.getTime(),
            user_id: user_entry.UserID
        })
    })
    let checkins = await checkins_res.json()
    console.log(checkins)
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
    return <>
    <TableContainer component={Paper}>
      <Table sx={{}} aria-label="customized table">
        <TableHead>
          <TableRow>
            <StyledTableCell align="center">Name</StyledTableCell>
            <StyledTableCell align="center">Anwesend</StyledTableCell>
            <StyledTableCell align="center">Zeitraum</StyledTableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {rows.map((row) => (
            <StyledTableRow key={row.name}>
              <StyledTableCell align="center">
                {row.name}
              </StyledTableCell>
              <StyledTableCell align="center">
                <CircleIcon sx={{ color: row.present ? '#00ff00' : '#ff0000' }}/>
              </StyledTableCell>
              <StyledTableCell align="center">{row.timeframe}</StyledTableCell>
            </StyledTableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
    </>
    
}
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

function createData(
    start,
    end,
) {
  return { start, end };
}


/*const rows = [
  createData((new Date()).toLocaleString(undefined,{
    hour:"2-digit",
    minute:"2-digit"
  }),"0:00"),
  createData("0:00","0:00")
];*/
const API_base = "http://192.168.61.92:3000/api"
async function load_table(setRows,timestamp){
    let JWT = getJWT()
    let uid_res = await fetch(`${API_base}/get_userid`, {
        cache: "no-store",
        method: "GET",
        headers: {
            "Content-Type": "application/json",
            'Authorization': 'Bearer '+JWT
        }
    })
    if(!uid_res.ok) return
    let uid = (await uid_res.json())["id"]

    let checkins_res = await fetch(`${API_base}/checkins`, {
        cache: "no-store",
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            'Authorization': 'Bearer '+JWT
        },
        body: JSON.stringify({
            timestamp: timestamp,
            user_id: uid
        })
    })
    let checkins = await checkins_res.json()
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
        <DatePicker
            label="Datum"
            value={date}
            onChange={(newValue) => {
                setDate(newValue);
                const date = newValue?.toDate();
                load_table(setRows,date.getTime());
                //console.log(date)
            }}
        />
    </LocalizationProvider>
    <TableContainer component={Paper}>
      <Table sx={{ minWidth: 700 }} aria-label="customized table">
        <TableHead>
          <TableRow>
            <StyledTableCell align="center">Kommen</StyledTableCell>
            <StyledTableCell align="center">Gehen</StyledTableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {rows.map((row) => (
            <StyledTableRow key={row.name}>
              {/*<StyledTableCell component="th" scope="row">
                {row.name}
              </StyledTableCell>*/}
              <StyledTableCell align="center">{row.start}</StyledTableCell>
              <StyledTableCell align="center">{row.end}</StyledTableCell>
            </StyledTableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
    </>
    
}
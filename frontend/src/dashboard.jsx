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
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';

import dayjs from 'dayjs';
import isBetweenPlugin from 'dayjs/plugin/isBetween';
import { DateCalendar } from '@mui/x-date-pickers/DateCalendar';
import { PickerDay } from '@mui/x-date-pickers/PickerDay';

import Popover from '@mui/material/Popover';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';

import KeyboardArrowLeftIcon from '@mui/icons-material/KeyboardArrowLeft';
import KeyboardArrowRightIcon from '@mui/icons-material/KeyboardArrowRight';

import {getCalenderWeekFromDay,getCalenderWeekStart} from './time_handling'
dayjs.extend(isBetweenPlugin);

const CustomPickerDay = styled(PickerDay, {
  shouldForwardProp: (prop) => prop !== 'isSelected' && prop !== 'isHovered',
})(({ theme, isSelected, isHovered, day }) => ({
  '--PickerDay-horizontalMargin': 0,
  // Ensures the day increases width, accounting for the padding, matching the width of the week number cell
  boxSizing: 'content-box',
  paddingLeft: '2px',
  paddingRight: '2px',
  borderRadius: 0,
  ...(isSelected && {
    backgroundColor: theme.palette.primary.main,
    color: theme.palette.primary.contrastText,
    '&:hover, &:focus': {
      backgroundColor: theme.palette.primary.main,
    },
  }),
  ...(isHovered && {
    backgroundColor: theme.palette.primary.light,
    '&:hover, &:focus': {
      backgroundColor: theme.palette.primary.light,
    },
    ...theme.applyStyles('dark', {
      backgroundColor: theme.palette.primary.dark,
      '&:hover, &:focus': {
        backgroundColor: theme.palette.primary.dark,
      },
    }),
  }),
  ...(day.day() === 0 && {
    borderTopLeftRadius: '50%',
    borderBottomLeftRadius: '50%',
  }),
  ...(day.day() === 6 && {
    borderTopRightRadius: '50%',
    borderBottomRightRadius: '50%',
  }),
}));

const isInSameWeek = (dayA, dayB) => {
  if (dayB == null) {
    return false;
  }

  return dayA.isSame(dayB, 'week');
};

function Day(props) {
  const { day, selectedDay, hoveredDay, ...other } = props;

  return (
    <CustomPickerDay
      {...other}
      day={day}
      selected={false}
      isSelected={isInSameWeek(day, selectedDay)}
      isHovered={isInSameWeek(day, hoveredDay)}
    />
  );
}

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

function WeekPicker({timestamp_value,onChange}){
    const [hoveredDay, setHoveredDay] = React.useState(null);
    const [value, setValue] = React.useState(dayjs(timestamp_value));
    return <DateCalendar
      value={value}
      onChange={(newValue) => {
        setValue(newValue)
        let date = newValue.toDate()
        let calenderWeek = getCalenderWeekFromDay(
          date.getFullYear(),
          date.getMonth()+1,
          date.getDate()
        )
        onChange(calenderWeek.calenderWeek,calenderWeek.year)
      }}
      showDaysOutsideCurrentMonth
      displayWeekNumber
      slots={{ day: Day }}
      slotProps={{
        day: (ownerState) => ({
          selectedDay: value,
          hoveredDay,
          onPointerEnter: () => setHoveredDay(ownerState.day),
          onPointerLeave: () => setHoveredDay(null),
        }),
      }}
    />
}

function IconButtonPopover({ children }){
  const [anchorEl, setAnchorEl] = React.useState(null);

  const handleClick = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const open = Boolean(anchorEl);
  const id = open ? 'icon-popover' : undefined;
  return <span>
      <IconButton aria-describedby={id} variant="contained" onClick={handleClick}>
        <CalendarMonthIcon />
      </IconButton>
      <Popover
        id={id}
        open={open}
        anchorEl={anchorEl}
        onClose={handleClose}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'left',
        }}
      >
        {children}
      </Popover>
    </span>
}

function getCurrentCalenderWeek(){
  let date = new Date()
  return getCalenderWeekFromDay(
    date.getFullYear(),
    date.getMonth()+1,
    date.getDate()
  )
}
function getCurrentYear(){
  let date = new Date()
  return date.getFullYear()
}

function getDateString(timestamp){
  let date = new Date(timestamp)
  return date.toLocaleString(undefined,{
      year:"numeric",
      month:"2-digit",
      day:"2-digit"
  })
}

function CalenderWeekUI(){
  let currentCalenderWeek = getCurrentCalenderWeek()
  const [calenderWeek, setCalenderWeek] = React.useState(currentCalenderWeek.calenderWeek);
  const [year, setYear] = React.useState(currentCalenderWeek.year);
  return <>
    <IconButton aria-label='Vorher' onClick={
      ()=>{
        let calenderWeek_timestamp = new Date(getCalenderWeekStart(year,calenderWeek-1))
        let new_calenderWeek = getCalenderWeekFromDay(
          calenderWeek_timestamp.getFullYear(),
          calenderWeek_timestamp.getMonth()+1,
          calenderWeek_timestamp.getDate()
        )
        setCalenderWeek(new_calenderWeek.calenderWeek)
        setYear(new_calenderWeek.year)
      }
    }>
      <KeyboardArrowLeftIcon />
    </IconButton>
    <span>
      {
        " "+
        getDateString(getCalenderWeekStart(year,calenderWeek))+
        " - "+
        getDateString(getCalenderWeekStart(year,calenderWeek)+4*24*60*60*1000)+
        " "
      }
    </span>
    <IconButton aria-label='Nacher' onClick={
      ()=>{
        let calenderWeek_timestamp = new Date(getCalenderWeekStart(year,calenderWeek+1))
        let new_calenderWeek = getCalenderWeekFromDay(
          calenderWeek_timestamp.getFullYear(),
          calenderWeek_timestamp.getMonth()+1,
          calenderWeek_timestamp.getDate()
        )
        setCalenderWeek(new_calenderWeek.calenderWeek)
        setYear(new_calenderWeek.year)
      }
    }>
      <KeyboardArrowRightIcon />
    </IconButton>
    <IconButtonPopover>
      <WeekPicker timestamp_value={getCalenderWeekStart(year,calenderWeek)} onChange={(calenderWeek,year)=>{
        setCalenderWeek(calenderWeek)
        setYear(year)
      }}></WeekPicker>
    </IconButtonPopover>
  </>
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
        {/*
        <DatePicker
            label="Datum"
            value={date}
            onChange={(newValue) => {
                setDate(newValue);
                const date = newValue?.toDate();
                load_table(setRows,date.getTime());
                //console.log(date)
            }}
        />*/}
        {/*<WeekPicker></WeekPicker>*/}
        <CalenderWeekUI></CalenderWeekUI>
    </LocalizationProvider>
    <TableContainer component={Paper}>
      <Table sx={{}} aria-label="customized table">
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
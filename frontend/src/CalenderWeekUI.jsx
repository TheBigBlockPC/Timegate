import * as React from 'react';
import dayjs from 'dayjs';
import isBetweenPlugin from 'dayjs/plugin/isBetween';
import { DateCalendar } from '@mui/x-date-pickers/DateCalendar';
import { PickerDay } from '@mui/x-date-pickers/PickerDay';
import { styled } from '@mui/material/styles';
import {getCalenderWeekFromDay, getCalenderWeekStart, getDateString, getCurrentCalenderWeek} from './time_handling'
import IconButton from '@mui/material/IconButton';
import KeyboardArrowLeftIcon from '@mui/icons-material/KeyboardArrowLeft';
import KeyboardArrowRightIcon from '@mui/icons-material/KeyboardArrowRight';
import {IconButtonPopover} from './IconButtonPopover'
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

export function CalenderWeekUI({onChange}){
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
        onChange(new_calenderWeek.year,new_calenderWeek.calenderWeek)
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
        onChange(new_calenderWeek.year,new_calenderWeek.calenderWeek)
      }
    }>
      <KeyboardArrowRightIcon />
    </IconButton>
    <IconButtonPopover>
      <WeekPicker timestamp_value={getCalenderWeekStart(year,calenderWeek)} onChange={(calenderWeek,year)=>{
        setCalenderWeek(calenderWeek)
        setYear(year)
        onChange(year,calenderWeek)
      }}></WeekPicker>
    </IconButtonPopover>
  </>
}
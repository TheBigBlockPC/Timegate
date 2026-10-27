import * as React from 'react';
import { getJWT } from './state'
import CircleIcon from '@mui/icons-material/Circle';
import { get_checkins, get_users, delete_checkin, add_checkin, edit_checkin } from './api';

import {StyledTable,StyledTableCell,StyledTableRow} from './StyledTable'

import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import InfoIcon from '@mui/icons-material/Info';
import Box from '@mui/material/Box';
import Modal from '@mui/material/Modal';
import Stack from '@mui/material/Stack';
import EditIcon from '@mui/icons-material/Edit';
import Typography from '@mui/material/Typography';
import DeleteForeverIcon from '@mui/icons-material/DeleteForever';
import { TimeField } from '@mui/x-date-pickers/TimeField';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { LocalizationProvider } from '@mui/x-date-pickers';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import {Export} from "./export"
import dayjs from 'dayjs';

import AddIcon from '@mui/icons-material/Add';
const style = {
  position: 'absolute',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  bgcolor: 'background.paper',
  border: '2px solid #000',
  boxShadow: 24,
  p: 4,
  width: '75%',
  height: '75%'
};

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

async function load_checkins(setCheckins,uid){
  let current_date = new Date()
  let date = new Date(current_date.getFullYear(),current_date.getMonth(),current_date.getDate(),0,0,0,0)
  let JWT = getJWT()
  let checkins = await get_checkins(JWT,date.getTime(),uid)
  setCheckins(checkins)
}

function Edit({open,onClose,uid}){
  const [rows, setRows] = React.useState([])
  const [selectedTime, setSelectedTime] = React.useState(null);
  const [editTime, setEditTime] = React.useState(null);
  const [selectedCheckin, setSelectedCheckin] = React.useState("kommen");
  const [mode, setMode] = React.useState("none")
  React.useEffect(()=>{
    if(open == false) {
      setRows([])
      return
    }
    load_checkins(setRows,uid)
  },[open])

  return <Modal
    open={open}
    onClose={onClose}
    aria-labelledby="modal-modal-title"
    aria-describedby="modal-modal-description"
    >
      <Box sx={style}>
        <Typography id="modal-modal-title" variant="h6" component="h2">
            Buchungen bearbeiten
        </Typography>
        <Stack spacing={2} direction="column">
          <Stack spacing={2} direction="row"
          sx={{
            alignItems: "center",
            justifyContent: "space-between"
          }}>
            Buchungen
            <Button variant="outlined" onClick={()=>{
              setSelectedTime(dayjs(Date.now()))
              setMode("create")
            }}>
              <AddIcon></AddIcon>
              Hinzufügen
            </Button>
          </Stack>
          <StyledTable headers={["Uhrzeit","Typ","Aktionen"]}>
            {rows.map((row)=>{
              let timestamp_obj = new Date(row.Timestamp)
              let timestamp_string = timestamp_obj.toLocaleString(undefined,{
                  hour:"2-digit",
                  minute:"2-digit"
              })
              return <StyledTableRow>
                <StyledTableCell align="center">{timestamp_string}</StyledTableCell>
                <StyledTableCell align="center">{row.Checkin ? "kommen" : "gehen"}</StyledTableCell>
                <StyledTableCell align="center">
                  <IconButton onClick={()=>{
                    setSelectedTime(dayjs(row.Timestamp))
                    setEditTime(row.Timestamp)
                    setMode("edit")
                  }}>
                    <EditIcon/>
                  </IconButton>
                  <IconButton onClick={async ()=>{
                    let JWT = getJWT()
                    await delete_checkin(JWT,uid,row.Timestamp)
                    load_checkins(setRows,uid)
                  }}>
                    <DeleteForeverIcon color='error'/>
                  </IconButton>
                </StyledTableCell>
              </StyledTableRow>
            })}
          </StyledTable>
          { (mode != "none") ? <Box>
            <Stack spacing={2} direction="column">
              {
                (mode == "create") ? "Neue Buchung" : "Buchung bearbeiten"
              }
              
              <Stack spacing={2} direction="row">
                <LocalizationProvider dateAdapter={AdapterDayjs}>
                  <TimeField
                    label="Uhrzeit"
                    format="HH:mm"
                    sx={{
                      width:'100%'
                    }}
                    value={selectedTime}
                    onChange={val => {
                      setSelectedTime(val)
                      console.log(val.toDate())
                    }}
                  />
                  <Select
                  labelId="demo-simple-select-label"
                  id="demo-simple-select"
                  label="Typ"
                  value={selectedCheckin}
                  sx={{
                    width:'100%'
                  }}
                  onChange={event => {setSelectedCheckin(event.target.value)}}
                  >
                    <MenuItem value="kommen">Kommen</MenuItem>
                    <MenuItem value="gehen">Gehen</MenuItem>
                  </Select>
                </LocalizationProvider>
              </Stack>
              <Stack spacing={2} direction="row" sx={{justifyContent:'right'}}>
                <Button variant="outlined" onClick={()=>{
                  setMode("none")
                }}>
                  Abbrechen
                </Button>
                <Button variant="contained" onClick={async ()=>{
                  let JWT = getJWT()
                  let timesstamp = selectedTime.toDate().getTime()
                  let checkin = selectedCheckin == "kommen"
                  if(mode == "create"){
                    await add_checkin(JWT,uid,timesstamp,checkin)
                  }
                  if(mode == "edit"){
                    await edit_checkin(JWT,uid,editTime,timesstamp,checkin)
                  }
                  load_checkins(setRows,uid)
                  setMode("none")
                }}>
                  Übernehmen
                </Button>
              </Stack>
            </Stack>
          </Box>:undefined}
        </Stack>
      </Box>
    </Modal>
}

export function AdminDashboard(){
    //const [date, setDate] = React.useState(null);
    const [rows, setRows] = React.useState([])
    const [selectedName, setSelectedName] = React.useState(null)
    const [selectedUid, setSelectedUid] = React.useState(null)
    const [open, setOpen] = React.useState(false);
    const [selecteEditdUid, setSelectedEditUid] = React.useState(null)
    const handleOpen = () => setOpen(true);
    const handleClose = () => {
      setOpen(false);
    }
    React.useEffect(()=>{
      load_table(setRows)
    },[])
    return <>
    <Stack spacing={2} direction="column">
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
            <StyledTableCell align="center">
              {row.timeframe}
              <IconButton onClick={()=>{
                setSelectedEditUid(row.uid)
                handleOpen()
              }}>
                <EditIcon/>
              </IconButton>
            </StyledTableCell>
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
          {(selectedName != null) ? <Export name={selectedName} uid={selectedUid}></Export> : undefined}
          {/*<Alert severity="error">
            This is a filled error Alert.
          </Alert>*/}
        </Stack>
      </Box>
    </Stack>
    <Edit open={open} onClose={handleClose} uid={selecteEditdUid}></Edit>
    </>
}